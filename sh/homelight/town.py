# Works out the light on Long Street once, by day and by night:  python3 town.py <folder from scene.js>/rookdrum <folder of surface pictures> <out .js> [rays]
# The street is built flat and bent round into a drum by the shader, so spots are kept in street coordinates (x along the bend, y up, z along the axis) and the rays run through the bent town.
# Out come a grid of spots a metre and a half apart (light and where it comes from, for day and for night, and how much sun gets there), two pictures of the ground, three dots to the metre, and three worn surfaces.
# Surface pictures, all CC0 (credited in README.md): sandstone_cracks_diff_2k.jpg, brick_4_diff_1k.jpg, aerial_grass_rock_diff_2k.jpg
# Needs numpy, embreex and pillow.
import sys,json,time,io,base64,os,numpy as np
from multiprocessing import Pool
from PIL import Image,ImageFilter
S,TX,OUT=sys.argv[1:4];NR=int(sys.argv[4]) if len(sys.argv)>4 else 96;f4=np.float32
R=60.;TC=2*np.pi*R;TQ=TC/4;TZ=74.;info=json.load(open(S+'/info.json'));LUM=np.array([.3,.6,.1],f4)
def ld(i,k):return np.fromfile(f'{S}/{i}{k}.bin','f4')
def bend(p):a=p[...,0]/R;r=R-p[...,1];return np.stack([r*np.sin(a),R-r*np.cos(a),p[...,2]],-1).astype(f4)
def flat(w):d=w[...,1]-R;return np.stack([np.arctan2(w[...,0],-d)*R,R-np.hypot(w[...,0],d),w[...,2]],-1).astype(f4)
def turn(v,x,s):a=s*x/R;c,n=np.cos(a),np.sin(a);return np.stack([v[...,0]*c-v[...,1]*n,v[...,0]*n+v[...,1]*c,v[...,2]],-1).astype(f4)# a direction, from the street (s=1) into the bent town, or back (s=-1)
# the unbent parts are drawn round an axis 60 m over the deck, which is WKF high; the street's own y is measured from the deck
P=[];C=[];G=[];GR=[]
WKF=None
for i,m in enumerate(info):
    if i in(3,4):continue# the train and the birds move
    p=ld(i,'P').reshape(-1,3,3);c=ld(i,'C').reshape(-1,3,3)[:,0];g=ld(i,'G').reshape(-1,3)[:,0]
    if m['bend']:p=bend(p)
    else:
        lo=p[...,1].min();hi=p[...,1].max();p=p.copy();p[...,1]+=R-(lo+hi)/2
    P.append(p);C.append(c);G.append(g);GR.append(np.full(len(p),i==1))
P=np.concatenate(P);C=np.concatenate(C);G=np.concatenate(G);GR=np.concatenate(GR)
MAP=(np.asarray(Image.open(S+'/map.png').convert('RGB').resize((1536,600),Image.BOX),f4)/255)**2.2
A=np.clip(C,.02,.75)*.9
SKY=(np.array([.80,.92,1.14],f4),np.array([.030,.042,.095],f4));SUN=(np.array([2.5,2.1,1.62],f4),np.array([.030,.046,.105],f4));L=np.array([.42,1.,.34],f4);L/=np.linalg.norm(L)
# lights at night: lamps are tiny and seen from close by, so they're worth far more than their size says
gn=-G;k=np.where(gn>3.8,60,np.where(gn>3.3,100,np.where(gn>0,4.5,0)))*np.maximum(gn,0);EN=C*k[:,None]+C*np.where((G>.3)&(G<8),G,0)[:,None]*1.5
E1,E2=P[:,1]-P[:,0],P[:,2]-P[:,0];_X=np.cross(E1,E2);AR=np.linalg.norm(_X,axis=1)/2;TN=_X/np.maximum(AR*2,1e-9)[:,None];CEN=P.mean(1);CF=flat(CEN)
LI=np.flatnonzero((EN.max(1)>.02)&(AR>1e-7)&(CF[:,1]<30)&(np.abs(CEN[:,2])<TZ+3))
CE=1.5;DIM=(252,14,99);CX,CZ=TC/DIM[0],2*TZ/DIM[2];O=np.array([-TQ/2,0,-TZ],f4);CELL=np.array([CX,CE,CZ],f4);FM=(1132,444)
SC=None
def cast(o,d,**k):
    global SC
    if SC is None:
        from embreex import rtcore_scene as r;from embreex.mesh_construction import TriangleMesh
        s=r.EmbreeScene();SC=(s,TriangleMesh(s,P.astype('f4')))
    return SC[0].run(o.astype('f4'),d.astype('f4'),**k)
def lean(D,n):l=np.minimum(np.linalg.norm(D,axis=1,keepdims=True),.95);q=.5+.5*(D*n).sum(1,keepdims=True)/np.maximum(l,1e-4);p=1+2*l;a=(1-l)/(1+l);return a+(1-a)*(p+1)*np.maximum(q,0)**p
def look(g,p,n):# p and n in street coordinates; the street joins up with itself
    q=(p+n*.9-O)/CELL-.5;i=np.floor(q).astype(int);f=q-i;v=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):v=v+(abs(1-a-f[:,0])*abs(1-b-f[:,1])*abs(1-c-f[:,2]))[:,None]*g[(i[:,0]+a)%DIM[0],np.clip(i[:,1]+b,0,DIM[1]-1),np.clip(i[:,2]+c,0,DIM[2]-1)]
    return v
def sunny(o,x,rg,ns):# how much of the sun gets to a spot
    v=np.zeros(len(o),f4)
    for _ in range(ns):
        d=turn(L+rg.normal(0,.035,(len(o),3)).astype(f4),x,1);d/=np.linalg.norm(d,axis=1,keepdims=True);v+=cast(o+d*.05,d*np.clip((TZ-2-o[:,2])/np.maximum(d[:,2],.05),.5,45)[:,None],query='OCCLUDED',dists=np.ones(len(o),'f4'))!=0
    return v/ns
def spot(a):# a tile of spots: their light by day and by night
    seed,p,n,ns,g=a;rg=np.random.default_rng(seed+ns);m=len(p);o=bend(p);x=p[:,0];out=np.zeros((m,13),f4)
    i=np.tile(np.arange(ns)+.5,m);u=((np.arange(ns)+rg.random((m,ns)))/ns).ravel();t=i*2.399963+np.repeat(rg.random(m),ns)*6.283
    if n is None:z=1-2*u;r=np.sqrt(np.maximum(1-z*z,0));d=np.stack([np.cos(t)*r,z,np.sin(t)*r],1)
    else:r=np.sqrt(u);d=np.stack([np.cos(t)*r,np.sqrt(1-u),np.sin(t)*r],1)
    d=d.astype(f4);xr=np.repeat(x,ns);dw=turn(d,xr,1);oo=np.repeat(o,ns,0);h=cast(oo,dw,output=1);e=h['primID']>=0;q=np.maximum(h['primID'],0);far=np.minimum(h['tfar'],500)
    sky=(~e|(far>40)|(G[q]>8));w=oo+dw*far[:,None];f=flat(w);N=h['Ng'];N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);N=N*-np.sign((N*dw).sum(1))[:,None];N=turn(N,f[:,0],-1)
    al=A[q].copy();gr=GR[q]&~sky
    if gr.any():
        F=f[gr];al[gr]=MAP[np.clip(((F[:,2]+TZ)/(2*TZ)*600).astype(int),0,599),(((F[:,0]+TQ/2)/TC%1)*1536).astype(int)%1536]
    V=look(g,f,N) if g is not None else np.zeros((len(f),13),f4);res=[]
    for k in(0,1):
        c=al*(V[:,k*6:k*6+3]*lean(V[:,k*6+3:k*6+6],N)+SUN[k]*(np.maximum(N@L,0)*V[:,12])[:,None]);c=np.where(sky[:,None],SKY[k],c)
        E=c.reshape(m,ns,3).mean(1);D=((c@LUM)[:,None]*d).reshape(m,ns,3).mean(1)
        if k==1:
            c0,c1=p.min(0),p.max(0);mid=(c0+c1)/2;q0=CF[LI];dx=np.abs((q0[:,0]-mid[0]+TC/2)%TC-TC/2)-(c1[0]-c0[0])/2;dz=np.abs(q0[:,2]-mid[2])-(c1[2]-c0[2])/2;D2=np.maximum(dx,0)**2+np.maximum(dz,0)**2;s=np.flatnonzero(D2<34**2)
            if len(s):
                li=LI[s];W=AR[li]*EN[li].max(1)/(D2[s]+9);Q=np.cumsum(W)/W.sum();pr=W/W.sum()/AR[li];nl=64 if n is None else 96
                for _ in range(nl):
                    j=np.minimum(np.searchsorted(Q,rg.random(m)),len(li)-1);T=li[j];a_,b=rg.random(m),rg.random(m);ww=a_+b>1;a_[ww],b[ww]=1-a_[ww],1-b[ww];dd=(P[T,0]+E1[T]*a_[:,None]+E2[T]*b[:,None]-o).astype(f4);l=np.linalg.norm(dd,axis=1);dd/=np.maximum(l,1e-4)[:,None]
                    cc=EN[T]*(np.abs((dd*TN[T]).sum(1))/(np.maximum(l*l,.12)*pr[j])/12.566)[:,None];dl=turn(dd,x,-1)
                    if n is not None:cc=cc*np.maximum(dl@np.array([0,1,0],f4),0)[:,None]*4
                    cc=cc*np.minimum(1,16/np.maximum(cc.max(1),1e-6))[:,None];u_=cc.max(1)>1e-4
                    if not u_.any():continue
                    v=(cast(o[u_]+dd[u_]*.02,dd[u_]*np.maximum(l[u_]-.08,.01)[:,None],query='OCCLUDED',dists=np.ones(u_.sum(),'f4'))!=0)[:,None];E[u_]+=cc[u_]*v/nl;D[u_]+=(cc[u_]@LUM)[:,None]*v*dl[u_]/nl
        res+=[E,D/np.maximum(E@LUM,1e-6)[:,None]]
    out[:,:12]=np.concatenate(res,1);out[:,12]=sunny(o,x,rg,8 if n is None else 24);return out,((far.reshape(m,ns)<.3)&~sky.reshape(m,ns)).mean(1)
def axis(o,c,n):return(o+(np.arange(n)+.5)*c).astype(f4)
GX=np.stack(np.meshgrid(*[axis(O[i],CELL[i],DIM[i]) for i in range(3)],indexing='ij'),-1).astype(f4);GX[:,0,:,1]=.6
FX=np.stack(np.meshgrid(axis(O[0],TC/FM[0],FM[0]),[.07],axis(O[2],2*TZ/FM[1],FM[1]),indexing='ij'),-1).astype(f4)
_g=None
def job(a):k,(a0,a1,b0,b1),fl,ns,gf=a;X=(FX if fl else GX)[a0:a1,:,b0:b1];g=np.load(gf) if gf else None;r,n=spot((k,X.reshape(-1,3),1 if fl else None,ns,g));return(a0,a1,b0,b1),r.reshape(*X.shape[:3],13),n.reshape(X.shape[:3])
def run(pool,fl,ns,gf):
    X=FX if fl else GX;q=38 if fl else 12;T=[(a,min(a+q,X.shape[0]),b,min(b+q,X.shape[2])) for a in range(0,X.shape[0],q) for b in range(0,X.shape[2],q)];r=np.zeros((*X.shape[:3],13),f4);n=np.zeros(X.shape[:3],f4)
    for(a,b,c,d),e,m in pool.imap_unordered(job,[(i,t,fl,ns,gf) for i,t in enumerate(T)]):r[a:b,:,c:d]=e;n[a:b,:,c:d]=m
    return r,n
def spread(V,bad):# spots inside walls take the light of their neighbours
    V=V.copy();g=~bad
    for _ in range(10):
        if g.all():break
        n=np.zeros(g.shape,'f4');s=np.zeros_like(V)
        for ax in range(3):
            for d in(1,-1):q=np.roll(g,d,ax);n+=q;s+=np.roll(V,d,ax)*q[...,None]
        f=~g&(n>0);V[f]=s[f]/n[f][:,None];g=g|f
    return V
def smooth(V,ax,k):# take out the grain, across neighbours that are alike
    s=V*2.;n=np.full(V.shape[:-1],2.,'f4');l=V[...,[0,1,2,6,7,8]].mean(-1)
    for a in ax:
        for d in(1,-1):q=np.roll(V,d,a);w=np.exp(-np.abs(np.roll(l,d,a)-l)/np.maximum(l*k,.004));s+=q*w[...,None];n+=w
    return s/n[...,None]
def b64(b):return'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def put(a,q):b=io.BytesIO();Image.fromarray(np.clip(a+.5,0,255).astype('u1')).save(b,'webp',method=6,quality=q);return b64(b)
if __name__=='__main__':
    t=time.time();gf=None
    with Pool(4) as pool:
        for ns in(16,32,NR):
            g,b=run(pool,0,ns,gf);bad=b>.42;g=spread(g,bad);gf=f'/tmp/hl/town_{ns}.npy';np.save(gf,g);print(ns,g[...,:3].mean().round(3),g[...,6:9].mean().round(4),bad.mean().round(3),round(time.time()-t),'s',flush=True)
        g=smooth(g,(0,1,2),.4);np.save(gf,g);F,_=run(pool,1,NR,gf)
    F=smooth(F,(0,2),.22)[:,0];np.save('/tmp/hl/town_floor.npy',F)
    # the ground picture holds everything, the sun as well
    day=F[...,:3]+SUN[0]*(L[1]*F[...,12:]);ngt=F[...,6:9]+SUN[1]*(L[1]*F[...,12:]);top=lambda v,p:float(np.percentile(v.max(-1),p));M=[top(g[...,:3],99.8),top(g[...,6:9],99.7),top(day,99.9),top(ngt,99.8)]
    tile=lambda v:np.concatenate([np.concatenate([v[:,y] for y in range(r*2,r*2+2)],0) for r in range(7)],1).transpose(1,0,2)# 2 by 7 floors
    root=lambda v,m:np.sqrt(np.clip(v/m,0,1))*255
    # three surfaces in one picture, each only its light and dark: cracked render, brick, worn grass
    def tex(f,sz):i=Image.open(f'{TX}/{f}').convert('L').resize((sz,sz),Image.LANCZOS);a=np.asarray(i,f4);T3=Image.fromarray(np.tile(np.asarray(i),(3,3))).filter(ImageFilter.GaussianBlur(sz/7));a=a-np.asarray(T3,f4)[sz:2*sz,sz:2*sz];return np.clip(128+a*34/a.std(),0,255)
    s=np.stack([tex(q,768) for q in('sandstone_cracks_diff_2k.jpg','brick_4_diff_1k.jpg','aerial_grass_rock_diff_2k.jpg')],-1)
    gray=np.repeat(tile(g[...,12:])*255,3,-1)
    o={'n':DIM,'h':DIM[1]*CE,'m':M,'e':put(tile(root(g[...,:3],M[0])),90),'d':put(tile(g[...,3:6]*127.5+127.5),86),'E':put(tile(root(g[...,6:9],M[1])),90),'D':put(tile(g[...,9:12]*127.5+127.5),86),'v':put(gray,86),'f':put(root(day,M[2]).transpose(1,0,2),88),'F':put(root(ngt,M[3]).transpose(1,0,2),88),'s':put(s,78)}
    open(OUT,'w').write('(window.HLY=window.HLY||{}).rookdrum='+json.dumps(o,separators=(',',':'))+';');print('max',np.round(M,2),{k:len(v)//1365 for k,v in o.items() if type(v)==str},'KB',os.path.getsize(OUT)//1024,round(time.time()-t),'s')
    Image.fromarray(np.concatenate([np.clip(root(day,M[2]),0,255),np.clip(root(ngt,M[3]),0,255)],1).astype('u1').transpose(1,0,2)).save('/tmp/hl/town.jpg')
