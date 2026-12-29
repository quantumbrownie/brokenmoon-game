# Works out the night market's lamplight, moonlight and snow light, once, so the game only has to look it up.
#   python3 lamps.py <scene folder from scene.js> <out folder> [rays per probe] [rays per ground dot]
# vol.npy: light arriving at points in the air (a grid), and which side it comes from. gnd.npy: light arriving at the snow. Both leave out moonlight that comes
# straight down, because the game draws that itself, with moving shadows.
# Needs numpy, scipy and embreex.
import sys,json,time,numpy as np
from multiprocessing import Pool
S,O=sys.argv[1:3];NP=int(sys.argv[3]) if len(sys.argv)>3 else 96;NG=int(sys.argv[4]) if len(sys.argv)>4 else 48
X0,Z0,DX,DZ=-34.,-294.,70.,332.;NX,NZ,NY=70,332,12;YT=40.;GS=4 # metres; grid; dots of ground per metre. The same box is in market.js
I=json.load(open(S+'/info.json'));L=lambda k,t:np.fromfile(f'{S}/{k}.bin',t)
P=L('P','f4').reshape(-1,3,3);C=L('C','f4').reshape(-1,3);K=L('K','u1');H=L('H','f4').reshape(I['g'][3],I['g'][2])
k=K!=5;P=P[k];C=C[k];K=K[k] # lamps themselves don't block light
A=np.minimum(C*.9,.72);A[K==3]=[.60,.67,.78];A[K==4]=[.20,.29,.38]
MD=np.array(I['s'],'f4');MOON=np.array([.20,.235,.31],'f4');WARM=np.array([1.55,.90,.42],'f4')
Q=np.array([l for l in I['lamps'] if l[3]>0],'f4');POW=np.interp(Q[:,3],[.62,1.1,1.25,1.9,3.2],[2.7,1.9,1.9,2.4,13]).astype('f4');Q=Q[:,:3].copy()
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def env(d):# night sky, with the green curtain over the end of the street
    y=d[:,1];e=np.array([.150,.215,.380])*(.75+.5*np.exp(-np.maximum(y,0)*4))[:,None]*sm(-.12,.02,y)[:,None]
    F=np.array([0,.42,-1.]);F/=np.linalg.norm(F);return e+np.array([.02,.22,.12])*(np.maximum(d@F,0)**4)[:,None]*sm(-.05,.1,y)[:,None]
# the strongest lamps near each 4 m square, to pick from
CS,NL=4.,24;gx=int(DX/CS)+3;gz=int(DZ/CS)+3
_c=np.stack(np.meshgrid(X0-CS+(np.arange(gx)+.5)*CS,Z0-CS+(np.arange(gz)+.5)*CS),-1).reshape(-1,2)
NEAR=np.argsort(-POW/(((_c[:,None]-Q[None,:,[0,2]])**2).sum(2)+(Q[:,1]-1)**2+4),1)[:,:NL]
SC=None;KEEP=[]
def scene(moon=0):
    global SC
    if SC is None:
        from embreex import rtcore_scene as r;from embreex.mesh_construction import TriangleMesh
        SC=[r.EmbreeScene(),r.EmbreeScene()];KEEP.append(TriangleMesh(SC[0],P));KEEP.append(TriangleMesh(SC[1],P[K!=4]))# the game's moonlight isn't blocked by the ice
    return SC[moon]
def lampdir(p,N,rg,every=None):
    """light from lamps at points p facing N: one lamp picked at random for each point"""
    n=len(p);c=np.clip(((p[:,2]-Z0)/CS+1).astype(int),0,gz-1)*gx+np.clip(((p[:,0]-X0)/CS+1).astype(int),0,gx-1);J=NEAR[c];d2=((Q[J]-p[:,None])**2).sum(2);w=POW[J]/(d2+.5);cs=np.cumsum(w,1);t=cs[:,-1];i=np.minimum((cs<(rg.random(n)*t)[:,None]).sum(1),NL-1)
    j=J[np.arange(n),i];q=Q[j]+(rg.random((n,3))-.5).astype('f4')*.22;d=q-p;l=np.sqrt((d*d).sum(1));d/=l[:,None];co=np.maximum((d*N).sum(1),0);e=t*co;u=e>1e-3;v=np.zeros(n,'f4')
    if u.any():h=scene().run(p[u].astype('f4'),(d[u]*(l[u]-.05)[:,None]).astype('f4'),query='OCCLUDED',dists=np.ones(u.sum(),'f4'));v[u]=h!=0
    return e*v
def moon(p,N):
    c=np.maximum(N@MD,0);v=np.zeros(len(p),'f4');u=c>0
    if u.any():v[u]=scene(1).run(p[u].astype('f4'),np.broadcast_to(MD,(u.sum(),3)).astype('f4'),query='OCCLUDED')!=0
    return c*v
def look(V,p,n):# light kept from the round before
    x=np.clip((p[:,0]-X0)/DX*NX,0,NX-1).astype(int);z=np.clip((p[:,2]-Z0)/DZ*NZ,0,NZ-1).astype(int);y=np.clip(np.sqrt(np.clip(p[:,1]/YT,0,1))*NY,0,NY-1).astype(int)
    a=V[z,y,x];return np.maximum(a[:,:3]*(1+2*np.sum(a[:,3:]*n,1))[:,None],a[:,:3]*.15)
def rad(o,d,rg,V):
    r=scene().run(o,d,output=1);p=r['primID'];t=r['tfar'];N=r['Ng'];R=np.zeros((len(o),3),'f4');bk=np.zeros(len(o),bool);m=p<0;R[m]=env(d[m]);e=~m;p=p[e];N=N[e];N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None];s=np.sum(N*d[e],1);bk[e]=(s>0)&((K[p]==4)|(K[p]==0)&(t[e]<.6))
    N=np.where((s>0)[:,None],-N,N);q=o[e]+d[e]*t[e][:,None]+N*.02;R[e]=A[p]*(WARM*lampdir(q,N,rg)[:,None]+MOON*moon(q,N)[:,None]+(look(V,q,N) if V is not None else np.array([.06,.08,.12])));return R,bk
def fib(n,rg):
    i=np.arange(n)+.5;z=1-2*i/n;a=i*2.399963+rg.random()*6.283;r=np.sqrt(1-z*z);return np.stack([np.cos(a)*r,z,np.sin(a)*r],1).astype('f4')
def every(p,rg,N=None,soft=.3,n=1):
    """light from all lamps within 24 m: how much, and which way it comes from"""
    j=np.where(np.abs(Q[:,2]-p[:,2].mean())<24)[0];E=np.zeros(len(p),'f4');D=np.zeros((len(p),3),'f4')
    for a in j:
        for _ in range(n):
            q=Q[a]+(rg.random((len(p),3))-.5).astype('f4')*.24;d=q-p;l2=(d*d).sum(1);l=np.sqrt(l2);d/=l[:,None];w=POW[a]/n/(l2+soft)*(.25 if N is None else np.maximum((d*N).sum(1),0));u=w>2e-3
            if not u.any():continue
            v=scene().run(p[u],(d[u]*(l[u]-.05)[:,None]).astype('f4'),query='OCCLUDED',dists=np.ones(u.sum(),'f4'))!=0;w=w[u]*v;E[u]+=w;D[u]+=d[u]*w[:,None]
    return E,D
def probes(a):
    k,V=a;rg=np.random.default_rng(k);x=X0+(np.arange(NX)+.5)/NX*DX;y=YT*((np.arange(NY)+.5)/NY)**2;z=Z0+(k+.5)/NZ*DZ
    o=np.stack(np.meshgrid(y,x,[z],indexing='ij'),-1).reshape(-1,3)[:,[1,0,2]].astype('f4');o[:,1]=np.maximum(o[:,1],.3);out=np.zeros((len(o),10),'f4');n=len(o);D=np.concatenate([fib(NP,rg) for _ in range(n)]);r,b=rad(np.repeat(o,NP,0),D,rg,V)
    r=np.minimum(r,3).reshape(n,NP,3);D=D.reshape(n,NP,3);m=r.mean(1);l=r.mean(2);out[:,:3]=m;out[:,3:6]=(l[...,None]*D).mean(1);E,F=every(o,rg,soft=.6);out[:,6]=E;out[:,7:]=F
    return k,out.reshape(NY,NX,10),(b.reshape(n,NP).mean(1)<.25).reshape(NY,NX)
def ground(a):
    k,V=a;rg=np.random.default_rng(9000+k);n=int(DX*GS);x=X0+(np.arange(n)+.5)/GS;z=np.full(n,Z0+(k+.5)/GS);x=x+(rg.random(n)-.5)/GS*.8
    def hg(x,z):
        u=np.clip(x-I['g'][0],0,I['g'][2]-1.001);v=np.clip(z-I['g'][1],0,I['g'][3]-1.001);i=u.astype(int);j=v.astype(int);f=u-i;g=v-j;return (H[j,i]*(1-f)+H[j,i+1]*f)*(1-g)+(H[j+1,i]*(1-f)+H[j+1,i+1]*f)*g
    N=np.stack([hg(x-.4,z)-hg(x+.4,z),np.full(n,.8),hg(x,z-.4)-hg(x,z+.4)],1);N/=np.linalg.norm(N,axis=1)[:,None];o=np.stack([x,hg(x,z)+.05,z],1).astype('f4')
    d=np.concatenate([fib(NG,rg) for _ in range(n)])*.999+np.repeat(N,NG,0);d=(d/np.linalg.norm(d,axis=1)[:,None]).astype('f4');r,b=rad(np.repeat(o,NG,0),d,rg,V);r=np.minimum(r,3);r[b]=0
    return k,r.reshape(n,NG,3).mean(1)+WARM*every(o,rg,N,.3,2)[0][:,None]
def fill(V,ok):
    from scipy.ndimage import gaussian_filter as G
    W=ok.astype('f4');o=np.where(ok[...,None],V,0);out=o.copy();done=ok.copy()
    for s in(.6,1,2,4,8):
        w=G(W,s);f=(w>.02)&~done
        for c in range(V.shape[-1]):out[...,c]=np.where(f,G(o[...,c],s)/np.maximum(w,1e-6),out[...,c])
        done|=f
    return out
if __name__=='__main__':
    t=time.time();V=None;unit=lambda v:np.concatenate([v[...,:3],v[...,3:6]/np.maximum(v[...,:3].mean(-1,keepdims=True),1e-4)],-1)
    with Pool(4) as p:
        for b in range(3):
            v=np.zeros((NZ,NY,NX,10),'f4');ok=np.zeros((NZ,NY,NX),bool)
            for k,a,o in p.imap_unordered(probes,[(k,V) for k in range(NZ)],2):v[k]=a;ok[k]=o
            f=fill(v,ok);V=unit(f);print('round',b,'bounced',V[...,:3].mean((0,2)).round(3).tolist(),'usable',ok.mean().round(2),round(time.time()-t),'s',flush=True)
        T=np.concatenate([f[...,:3]+WARM*f[...,6:7],f[...,3:6]+WARM.mean()*f[...,7:]],-1);np.save(O+'/vol.npy',unit(T))
        n=int(DZ*GS);g=np.zeros((n,int(DX*GS),3),'f4')
        for k,a in p.imap_unordered(ground,[(k,V) for k in range(n)],4):g[k]=a
    np.save(O+'/gnd.npy',g);print('ground',np.percentile(g.mean(2),[5,25,50,75,95]).round(3),round(time.time()-t),'s')
