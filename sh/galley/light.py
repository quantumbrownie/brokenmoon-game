# Works out the light in one of the ship's rooms once, so the game only has to look it up.
#   python3 light.py <folder from scene.js> [rays per dot] [bounces]
# Writes light.npy (light arriving at every dot of the light picture), side.npy (which way most of it comes from)
# and, in the engine room, fire.npy (how much of it is the reactor's).
# Needs numpy, scipy and embreex.
import sys,json,time,numpy as np
from multiprocessing import Pool
S=sys.argv[1];NR=int(sys.argv[2]) if len(sys.argv)>2 else 256;NB=int(sys.argv[3]) if len(sys.argv)>3 else 4
J=json.load(open(S+'/info.json'));W,H=J['W'],J['H'];L=lambda k,t='f4':np.fromfile(f'{S}/{k}.bin',t)
P=L('P').reshape(-1,3);N=L('N').reshape(-1,3);LM=L('LM').reshape(-1,2);C=L('C').reshape(-1,3);K=L('K').reshape(-1,2);I=L('I','i4').reshape(-1,3)
SUN=np.array(J['sun'],'f4');SUN/=np.linalg.norm(SUN);SUNC=np.array([10.5,10.2,9.6],'f4')*J['sunw'];COL={'warm':np.array([1.,.70,.42],'f4'),'cool':np.array([.78,.90,1.],'f4'),'fire':np.array([1.,.46,.15],'f4')};LAMPS=J['lights']
KI=K[I[:,0],0].astype(int);GI=K[I[:,0],1];isbulb=(KI==6)&(GI>8.5);glass=KI==7;emit=(KI==6)&~isbulb
A=np.minimum(C*.92,.80);A[K[:,0]==1]*=.75;A[K[:,0]==7]=.03;A[K[:,0]==6]=.02
keep=~isbulb;P3=P[I[keep]];I3=I[keep];KK=KI[keep];GG=GI[keep]
# every dot's place and facing, read off its patch
pos=np.zeros((H,W,3),'f4');nor=np.zeros((H,W,3),'f4');own=np.full((H,W),-1)
for ci,c in enumerate(J['charts']):
    nu,nv,w,h,b=c['nu'],c['nv'],c['w'],c['h'],c['b'];k=K[b,0]
    if k==6 or k==7:continue
    G=np.arange(b,b+(nu+1)*(nv+1)).reshape(nv+1,nu+1);u=np.linspace(0,1,w)*nu;rv=np.array(c['rv']) if 'rv' in c else np.linspace(0,1,nv+1);t=np.linspace(0,1,h)
    j=np.clip(np.searchsorted(rv,t,'right')-1,0,nv-1);fv=np.clip((t-rv[j])/np.maximum(rv[j+1]-rv[j],1e-6),0,1)[:,None,None];i=np.clip(u.astype(int),0,nu-1);fu=(u-i)[None,:,None];j=j[:,None];i=i[None]
    q=lambda X:(X[G[j,i]]*(1-fu)+X[G[j,i+1]]*fu)*(1-fv)+(X[G[j+1,i]]*(1-fu)+X[G[j+1,i+1]]*fu)*fv
    s=np.s_[c['y']:c['y']+h,c['x']:c['x']+w]
    # dots on the rim of a patch are pulled in a little, so they don't start inside the thing next door
    p=q(P);m=p.mean((0,1));pos[s]=p+(m-p)*np.minimum(.004/np.maximum(np.linalg.norm(m-p,axis=2,keepdims=True),1e-6),.3);nor[s]=q(N);own[s]=ci
nor/=np.maximum(np.linalg.norm(nor,axis=2,keepdims=True),1e-6)
ok=own>=0;PX=pos[ok]+nor[ok]*.004;NX=nor[ok];M=len(PX)
SC=None;KP=[]
def cast(o,d,**k):
    global SC
    if SC is None:
        from embreex import rtcore_scene as r;from embreex.mesh_construction import TriangleMesh
        SC=r.EmbreeScene();KP.append(TriangleMesh(SC,P3.astype('f4')))
    return SC.run(o.astype('f4'),d.astype('f4'),**k)
def sky(d):# what comes in at a window: a bright blue world low down, dark above
    e=np.array([.16,.27,.46],'f4')*np.clip(.55-d[:,1:2]*.9,.3,1.3);return e*2.4
def direct(o,n,rg,ns,gr):
    E=np.zeros((len(o),3),'f4');D=np.zeros((len(o),3),'f4')
    def put(d,l,w,col):
        nonlocal E,D
        u=w>1e-4
        if not u.any():return
        v=cast(o[u],d[u]*l[u,None],query='OCCLUDED',dists=np.ones(u.sum(),'f4'))!=0;x=(w[u]*v)[:,None];E[u]+=x*col;D[u]+=x*d[u]*float(np.dot(col,[.3,.6,.1]))
    for b in LAMPS:
        if b.get('g',0)!=gr:continue
        for _ in range(ns):
            q=np.array(b['p'],'f4')+(rg.random((len(o),3))-.5).astype('f4')*b['r'];d=q-o;l2=(d*d).sum(1);l=np.sqrt(l2);d/=l[:,None];put(d,l-.02,b['w']/ns/(l2+.01)*np.maximum((d*n).sum(1),0),COL[b['c']])
    # sunshine, through whichever windows it lines up with
    for _ in range(0 if gr else ns*2):
        d=SUN+(rg.random((len(o),3))-.5).astype('f4')*.03;d/=np.linalg.norm(d,axis=1)[:,None];c=np.maximum((d*n).sum(1),0);u=c>0
        if u.any():
            r=cast(o[u],d[u],output=1)['primID'];v=(r>=0)&(KK[np.maximum(r,0)]==7);x=(c[u]*v/(ns*2))[:,None];E[u]+=x*SUNC;D[u]+=x*d[u]*13
    return E,D
UVT=LM[I3]
def part(a):
    k,bn,ns,R,gr=a;rg=np.random.default_rng(k*77+bn);s=np.s_[k::PARTS];o=PX[s];n=NX[s];m=len(o)
    if bn==0:E,D=direct(o,n,rg,ns,gr);return k,E,D,None
    E=np.zeros((m,3),'f4');D=np.zeros((m,3),'f4');bk=np.zeros(m,'f4');step=32
    for q in range(0,ns,step):
        i=np.tile(np.arange(q,q+step),m)+.5;i=(i+np.repeat(rg.random(m),step)*ns)%ns;z=1-2*i/ns;t=i*2.399963+np.repeat(rg.random(m),step)*6.283;r=np.sqrt(np.maximum(1-z*z,0));d=np.stack([np.cos(t)*r,z,np.sin(t)*r],1)*.999+np.repeat(n,step,0);d/=np.linalg.norm(d,axis=1)[:,None]
        h=cast(np.repeat(o,step,0),d,output=1);p=h['primID'];e=p>=0;p=np.maximum(p,0);u,v=h['u'][:,None],h['v'][:,None];T=UVT[p];uv=T[:,0]*(1-u-v)+T[:,1]*u+T[:,2]*v;x=np.clip((uv[:,0]*W).astype(int),0,W-1);y=np.clip((uv[:,1]*H).astype(int),0,H-1)
        g=h['Ng'];back=((g*d).sum(1)>0)&e;c=A[I3[p,0]]*R[y,x];kk=KK[p];w=kk==6;c[w]=0 if gr else C[I3[p[w],0]]*GG[p[w],None];w=kk==7;c[w]=0 if gr else sky(d[w]);c[back|~e]=0
        E+=c.reshape(m,step,3).sum(1);D+=((c@np.array([.3,.6,.1],'f4'))[:,None]*d).reshape(m,step,3).sum(1);bk+=(back&(h['tfar']<.5)).reshape(m,step).sum(1)
    return k,E/ns,D/ns,bk/ns
PARTS=64
def spread(V,good):# dots hidden inside things take the light of their neighbours, and patches are padded by a dot
    V=V.copy();g=good.copy()
    for _ in range(14):
        n=np.zeros(g.shape,'f4');s=np.zeros_like(V)
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            G=np.roll(g,(a,b),(0,1));O=np.roll(own,(a,b),(0,1));G=G&((O==own)|(own<0));n+=G;s+=np.roll(V,(a,b),(0,1))*G[...,None]
        f=(~g)&(n>0);V[f]=s[f]/n[f][:,None];g|=f
    return V
if __name__=='__main__':
    t=time.time();print(M,'dots',flush=True)
    def run(p,bn,ns,R,gr):
        E=np.zeros((M,3),'f4');D=np.zeros((M,3),'f4');bk=np.zeros(M,'f4')
        for k,e,d,b in p.imap_unordered(part,[(k,bn,ns,R,gr) for k in range(PARTS)]):
            E[k::PARTS]=e;D[k::PARTS]=d
            if b is not None:bk[k::PARTS]=b
        return E,D,bk
    im=lambda E:(lambda z:(z.__setitem__(ok,E),z)[1])(np.zeros((H,W,3),'f4'));sol=[]
    with Pool(4) as p:
        for gr in sorted({b.get('g',0) for b in LAMPS}):
            E0,D0,_=run(p,0,4,None,gr);print('reactor' if gr else 'lamps and sun',E0.mean(0).round(3),round(time.time()-t),'s',flush=True)
            good=ok.copy();cur=im(E0)
            for b in range(1,NB+1):
                E,D,bk=run(p,b,NR if b==NB else max(64,NR//4),cur,gr);good[ok]=bk<.30;T=E0+E;cur=spread(np.where(good[...,None],im(T),0),good);print('bounce',b,T.mean(0).round(3),'hidden',round(float((bk>=.30).mean()),3),round(time.time()-t),'s',flush=True)
            sol.append((cur,D0+D))
    # smooth out what is left of the grain, inside each patch only
    def smooth(V):
        s=V*2.;n=np.full((H,W),2.,'f4')
        for a in(-1,0,1):
            for b in(-1,0,1):
                if a or b:q=np.roll(V,(a,b),(0,1));w=(np.roll(own,(a,b),(0,1))==own)*np.exp(-np.abs(q.mean(2)-V.mean(2))/np.maximum(V.mean(2)*.25,.01))*(.6 if a and b else 1);s+=q*w[...,None];n+=w
        return s/n[...,None]
    V=smooth(sum(q[0] for q in sol));Dm=spread(np.where(good[...,None],im(sum(q[1] for q in sol)),0),good);l=np.maximum((V@np.array([.3,.6,.1]))[...,None],1e-4)
    if len(sol)>1:np.save(S+'/fire.npy',np.clip(smooth(sol[1][0]).mean(2)/np.maximum(V.mean(2),1e-4),0,1))
    np.save(S+'/light.npy',V);np.save(S+'/side.npy',smooth(Dm)/l);print('light',np.percentile(V[ok].mean(1),[1,25,50,75,99]).round(3),round(time.time()-t),'s')
