# Works out the light in a home once, so the game only has to look it up:  python3 light.py <folder from scene.js>/<home> <out .js> [rays]
# Two things come out. A grid of spots a metre apart through the whole space, each with how much light passes there and which way it mostly comes from:
# anything standing in the home can look itself up in it. And a picture of the floor, four dots to the metre, for the pools and shadows you walk through.
# Needs numpy, embreex and pillow.
import sys,json,time,io,base64,os,numpy as np
from multiprocessing import Pool
from PIL import Image
S,OUT=sys.argv[1:3];NR=int(sys.argv[3]) if len(sys.argv)>3 else 256;ID=os.path.basename(S.rstrip('/'));L=lambda k:np.fromfile(f'{S}/0{k}.bin','f4')
P=L('P').reshape(-1,3,3);C=L('C').reshape(-1,3,3)[:,0];G=L('G').reshape(-1,3)[:,0]
A=np.clip(C,.02,.72)**.8*.9;EM=C*G[:,None]*1.0  # a touch lighter than the paint, since worn metal scatters more than its colour says
O=np.array([-34.5,-2.55,-76.],'f4');CELL=np.array([1.,1.,1.],'f4');DIM=(69,28,124);FY=-2.7;FM=(276,496)# grid; and the floor picture, over the same x and z
SPACE=np.array([.05,.095,.19],'f4')
SC=None;UP=np.array([0,1,0],'f4')
def cast(o,d,**k):
    global SC
    if SC is None:
        from embreex import rtcore_scene as r;from embreex.mesh_construction import TriangleMesh
        s=r.EmbreeScene();SC=(s,TriangleMesh(s,P.astype('f4')))
    return SC[0].run(o.astype('f4'),d.astype('f4'),**k)
def look(g,p,n):# the light falling on a surface at p facing n, out of the grid
    q=(p+n*.6-O)/CELL-.5;q=np.clip(q,0,np.array(DIM)-1.001);i=q.astype(int);f=q-i;E=np.zeros((len(p),3),'f4');D=np.zeros((len(p),3),'f4')
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(abs(1-a-f[:,0])*abs(1-b-f[:,1])*abs(1-c-f[:,2]))[:,None];v=g[i[:,0]+a,i[:,1]+b,i[:,2]+c];E+=w*v[:,:3];D+=w*v[:,3:]
    return E*bend(D,n)
def bend(D,n):
    l=np.minimum(np.linalg.norm(D,axis=1,keepdims=True),.95);q=.5+.5*(D*n).sum(1,keepdims=True)/np.maximum(l,1e-4);p=1+2*l;a=(1-l)/(1+l);return a+(1-a)*(p+1)*np.maximum(q,0)**p
# what gives light: every glowing face, picked in step with how much it gives, and a few lamps: floods high in the roof that make pools on the deck, and warm ones under the galleries
E1,E2=P[:,1]-P[:,0],P[:,2]-P[:,0];_X=np.nan_to_num(np.cross(E1,E2));AR=np.linalg.norm(_X,axis=1)/2;TN=_X/np.maximum(AR*2,1e-9)[:,None];LI=np.flatnonzero(G>.05);LW=AR[LI]*EM[LI].max(1);LQ=np.cumsum(LW)/LW.sum();LP=LW/LW.sum()/np.maximum(AR[LI],1e-9)
WARM=(1.,.58,.27);COOL=(.30,.58,1.)
LAMPS=[((x,21.,z),(1.,.86,.68),50.,.83,1) for z in(24,0,-24,-48) for x in(-6,6)]+[((x,3.95,z),WARM,9.,.12,1) for x in(-28.5,28.5) for z in(-60,-47,-34,-21,-8,5,18,31)]+[((x,3.95,z),WARM,7.,.2,1) for x in(-25.,25.) for z in(-14,12)]
LAMPS+=[((x,10.2,z),WARM,5.,.12,1) for x in(-29.,29.) for z in(-54,-28,-2,24)]+[((x,12.2,z),COOL,34.,.25,-1) for x in(-24.5,24.5) for z in(-62,-44,-26,-8,10,28)]# the last ones shine up and wash the roof blue
LAMPS+=[((x,.9,z),(1.,.74,.48),1.3,-1.2,1) for x,z in((-15.3,-2),(-15.3,-14),(-15.3,-45),(15.3,18),(15.3,-20),(15.3,-52),(0,37.3))]# one over each stall's counter (STALL in sh/walk.js)
LPS=np.array([l[4] for l in LAMPS],'f4')
LPP=np.array([l[0] for l in LAMPS],'f4');LPC=np.array([l[1] for l in LAMPS],'f4')*np.array([l[2] for l in LAMPS],'f4')[:,None];LPK=np.array([l[3] for l in LAMPS],'f4')
def straight(o,ns,rg,n=None):# light that arrives without touching anything on the way
    m=len(o);E=np.zeros((m,3),'f4');D=np.zeros((m,3),'f4')
    def put(d,l,c,k):
        nonlocal E,D
        if n is not None:c=c*np.maximum(d@n,0)[:,None]*4# floor facing up; the grid counts light from every side, over a whole ball
        u=c.max(1)>1e-5
        if not u.any():return
        v=(cast(o[u]+d[u]*.02,d[u]*(l[u]-.06)[:,None],query='OCCLUDED',dists=np.ones(u.sum(),'f4'))!=0)[:,None];E[u]+=c[u]*v*k;D[u]+=(c[u]@np.array([.3,.6,.1],'f4'))[:,None]*v*d[u]*k
    for _ in range(ns):
        j=np.minimum(np.searchsorted(LQ,rg.random(m)),len(LI)-1);t=LI[j];a,b=rg.random(m),rg.random(m);w=a+b>1;a[w],b[w]=1-a[w],1-b[w];d=(P[t,0]+E1[t]*a[:,None]+E2[t]*b[:,None]-o).astype('f4');l=np.linalg.norm(d,axis=1);d/=np.maximum(l,1e-4)[:,None]
        c=EM[t]*(np.abs((d*TN[t]).sum(1))/(np.maximum(l*l,.05)*LP[j])/12.566)[:,None];put(d,l,c*np.minimum(1,5/np.maximum(c.max(1),1e-6))[:,None],1/ns)# a spot that happens to land beside a tiny lamp doesn't get to blaze
    for i in range(len(LAMPS)):
        for _ in range(2):
            d=LPP[i]+(rg.random((m,3))-.5).astype('f4')*.7-o;l=np.linalg.norm(d,axis=1);d/=l[:,None];c=d[:,1]*LPS[i];k=LPK[i];put(d,l,LPC[i]*(np.clip((c-k)/(1-k)*1.25,0,1)**1.7/np.maximum(l*l,.3))[:,None],.5)
    return E,D
def gather(o,ns,rg,g,n=None):
    m=len(o);i=np.tile(np.arange(ns)+.5,m);j=np.repeat(rg.random(m),ns);t=i*2.399963+np.repeat(rg.random(m),ns)*6.283;u=(i+j*ns)%ns/ns
    if n is None:z=1-2*u;r=np.sqrt(np.maximum(1-z*z,0));d=np.stack([np.cos(t)*r,z,np.sin(t)*r],1)
    else:r=np.sqrt(u);d=np.stack([np.cos(t)*r,np.sqrt(1-u),np.sin(t)*r],1)# floor: more rays where they count
    h=cast(np.repeat(o,ns,0),d,output=1);p=h['primID'];e=p>=0;p=np.maximum(p,0);N=h['Ng'];N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);N=N*-np.sign((N*d).sum(1))[:,None]
    c=np.zeros((len(p),3),'f4')
    if g is not None:c=A[p]*look(g,np.repeat(o,ns,0)+d*np.minimum(h['tfar'],500)[:,None],N)
    c=np.where(e[:,None],c,SPACE);near=(h['tfar'].reshape(m,ns)<.22).mean(1);l=c@np.array([.3,.6,.1],'f4')
    E,D=straight(o,48 if n is None else 96,rg,UP if n is not None else None);E+=c.reshape(m,ns,3).mean(1);D+=(l[:,None]*d).reshape(m,ns,3).mean(1);return E,D/np.maximum(E@np.array([.3,.6,.1],'f4'),1e-5)[:,None],near
gx=np.stack(np.meshgrid(*[O[i]+(np.arange(DIM[i])+.5)*CELL[i] for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype('f4')
fx=np.stack(np.meshgrid(O[0]+(np.arange(FM[0])+.5)*DIM[0]/FM[0],[FY+.10],O[2]+(np.arange(FM[1])+.5)*DIM[2]/FM[1],indexing='ij'),-1).reshape(-1,3).astype('f4')
def part(a):
    k,X,ns,g,fl=a;rg=np.random.default_rng(k+ns);X=gx if X==0 else fx;R=[gather(o,ns,rg,g,fl) for o in np.array_split(X[k::64],max(1,len(X)//64*ns//400000+1))];return k,[np.concatenate(q) for q in zip(*R)]
def spread(V,bad):# spots inside walls take the light of their neighbours
    V=V.copy();g=~bad
    for _ in range(12):
        if g.all():break
        n=np.zeros(g.shape,'f4');s=np.zeros_like(V)
        for ax in range(g.ndim):
            for d in(1,-1):
                q=np.roll(g,d,ax);n+=q;s+=np.roll(V,d,ax)*q[...,None]
        f=~g&(n>0);V[f]=s[f]/n[f][:,None];g=g|f
    return V
if __name__=='__main__':
    t=time.time()
    with Pool(4) as p:
        def run(X,ns,g,fl=None):
            m=len(gx if X==0 else fx);E=np.zeros((m,6),'f4');b=np.zeros(m,'f4')
            for k,(e,d,n) in p.imap_unordered(part,[(k,X,ns,g,fl) for k in range(64)]):E[k::64,:3]=e;E[k::64,3:]=d;b[k::64]=n
            return E,b
        g=None
        for ns in(16,32,32,NR):
            E,b=run(0,ns,g);V=E.reshape(*DIM,6);g=spread(V,b.reshape(DIM)>.45);print(ID,ns,g[...,:3].mean().round(4),round(time.time()-t),'s',flush=True)
        # and the grid's grain, the same way
        q=g*2.;n=np.full(DIM,2.,'f4');bd=b.reshape(DIM)>.45
        for a in range(3):
            for d in(1,-1):v=np.roll(g,d,a);w=np.where(np.roll(bd,d,a),0,np.exp(-np.abs(v-g)[...,:3].mean(-1)/np.maximum(g[...,:3].mean(-1)*.4,.004)));q+=v*w[...,None];n+=w
        g=q/n[...,None];F,b=run(1,NR*2,g,1);F=F[:,:3].reshape(*FM,3)
    # soften the grain a little, across neighbours that are alike
    s=F*2.;n=np.full(FM,2.,'f4')
    for a in(-1,0,1):
        for c in(-1,0,1):
            if a or c:q=np.roll(F,(a,c),(0,1));w=np.exp(-np.abs(q-F).mean(2)/np.maximum(F.mean(2)*.25,.004));s+=q*w[...,None];n+=w
    F=s/n[...,None];M=float(np.percentile(g[...,:3].max(-1),99.8));MF=float(np.percentile(F.max(-1),99.9))
    def put(a,q):b=io.BytesIO();Image.fromarray(np.clip(a+.5,0,255).astype('u1')).save(b,'webp',method=6,quality=q);return'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    tile=lambda v:np.concatenate([np.concatenate([v[:,y] for y in range(r*7,r*7+7)],0) for r in range(4)],1).transpose(1,0,2)# 7 by 4 floors, x across and z down
    o={'o':O.tolist(),'n':DIM,'m':M,'f':MF,'l':put(tile(np.sqrt(np.clip(g[...,:3]/M,0,1))*255),92),'d':put(tile(g[...,3:]*127.5+127.5),90),'g':put(np.sqrt(np.clip(F/MF,0,1)).transpose(1,0,2)*255,90)}
    open(OUT,'w').write('(window.HLY=window.HLY||{}).%s='%ID+json.dumps(o,separators=(',',':'))+';');print(ID,'max',round(M,2),round(MF,2),'KB',os.path.getsize(OUT)//1024,round(time.time()-t),'s')
    Image.fromarray((np.clip(F/MF,0,1)**.45*255).astype('u1')).save('/tmp/hl/floor_%s.png'%ID);Image.fromarray((np.clip(g[:,2,:,:3]/M,0,1)**.45*255).astype('u1')).resize((496,276)).save('/tmp/hl/grid_%s.png'%ID)
