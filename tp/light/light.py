# Works out the glasshouse's bounced light, once, so the game only has to look it up.
#   python3 light.py <scene folder from scene.js> <out folder> [rays per probe] [rays per ground dot]
# vol.npy: light arriving at points in the air (a grid), and which side it comes from. gnd.npy: light arriving at the ground.
# Needs numpy, scipy and embreex.
import sys,json,time,numpy as np
from multiprocessing import Pool
S,O=sys.argv[1:3];NP=int(sys.argv[3]) if len(sys.argv)>3 else 128;NG=int(sys.argv[4]) if len(sys.argv)>4 else 64
X0,Z0,DX_,DZ_=-44.,-302.,96.,344.;NX,NZ,NY=48,172,12;YT=40.;GS=4 # metres; grid; dots of ground per metre
I=json.load(open(S+'/info.json'));L=lambda k,t:np.fromfile(f'{S}/{k}.bin',t)
P=L('P','f4').reshape(-1,3,3);C=L('C','f4').reshape(-1,3);K=L('K','u1');Q=L('Q','f4').reshape(-1,3);H=L('H','f4').reshape(I['g'][3],I['g'][2])
SD=np.array(I['s'],'f4');SUN=np.array([2.10,1.86,1.50],'f4')
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
A=C.copy();A[K==0]*=.68
g=K==3;t=sm(.55,.15,Q[g,0]+.3)[:,None] if g.any() else 0;A[g]=t*np.array([.27,.235,.205])+(1-t)*np.array([.045,.062,.024])
h=lambda x,y:np.modf(np.abs(np.sin(x*41.3+y*289.1)*4375.5))[0]
gone=np.clip(Q[:,2],0,1)
def env(d):
    y=d[:,1];e=np.array([.150,.180,.225])*(.62+.5*np.exp(-np.maximum(y,0)*4))[:,None]*sm(-.12,.02,y)[:,None]
    F=np.array([.115,.275,-1.]);F/=np.linalg.norm(F);return e+np.array([.10,.46,.27])*(np.maximum(d@F,0)**7)[:,None]*sm(-.1,.05,y)[:,None]
SC=None;SC_m=[]
def scene():
    global SC
    if SC is None:
        from embreex import rtcore_scene as r;from embreex.mesh_construction import TriangleMesh
        SC=r.EmbreeScene();SC_m.append(TriangleMesh(SC,P))
    return SC
def cast(o,d):
    r=scene().run(o.astype('f4'),d.astype('f4'),output=1);return r['primID'],r['tfar'],r['Ng']
def sun(o,rg):# how much sunlight gets to these points, through what's left of the roof
    n=len(o);T=np.ones(n,'f4');i=np.arange(n);o=o.copy()
    for _ in range(5):
        if not len(i):break
        p,t,_n=cast(o[i],np.broadcast_to(SD,(len(i),3)));hit=p>=0;i=i[hit];p=p[hit];t=t[hit];gl=K[p]==2;T[i[~gl]]=0
        i=i[gl];p=p[gl];t=t[gl];w=gone[p];T[i]*=w+(1-w)*.40;o[i]+=SD*(t+.02)[:,None]
    return T
def look(V,p,n):# light kept from the round before
    x=np.clip((p[:,0]-X0)/DX_*NX-.5,0,NX-1.001);z=np.clip((p[:,2]-Z0)/DZ_*NZ-.5,0,NZ-1.001);y=np.clip(np.sqrt(np.clip(p[:,1]/YT,0,1))*NY-.5,0,NY-1.001)
    a=V[np.rint(z).astype(int),np.rint(y).astype(int),np.rint(x).astype(int)];return np.maximum(a[:,:3]*(1+2*np.sum(a[:,3:]*n,1))[:,None],a[:,:3]*.15)
def rad(o,d,rg,V):
    n=len(o);R=np.zeros((n,3),'f4');bk=np.zeros(n,bool);i=np.arange(n);o=o.copy()
    for k in range(5):
        if not len(i):break
        p,t,N=cast(o[i],d[i]);m=p<0;R[i[m]]=env(d[i[m]]);m=~m;i=i[m];p=p[m];t=t[m];N=N[m];gl=(K[p]==2);th=gl&(rg.random(len(p))<gone[p]*.97+.02)
        q=o[i]+d[i]*t[:,None];N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None];s=np.sum(N*d[i],1);
        if k==0:bk[i]=(s>0)&((K[p]==0)|(K[p]==3))
        N=np.where((s>0)[:,None],-N,N);e=~th;j=i[e];pe=p[e];Ne=N[e];qe=q[e]+Ne*.02;kd=K[pe];c=Ne@SD
        k_=np.where(kd==2,np.abs(c)*.9,np.where(kd==1,np.maximum(c,-.8*c),np.maximum(c,0)));sd=np.where((c<0)[:,None],q[e]-Ne*.02,qe);v=np.zeros(len(j),'f4');u=k_>0
        if u.any():v[u]=sun(sd[u],rg)
        al=np.where((kd==2)[:,None],np.array([.27,.31,.32]),A[pe]);R[j]=al*(SUN*(k_*v)[:,None]+(look(V,qe,Ne) if V is not None else .22))
        i=i[th];o[i]=q[th]+d[i]*.02
    return R,bk
def fib(n,rg):
    i=np.arange(n)+.5;z=1-2*i/n;a=i*2.399963+rg.random()*6.283;r=np.sqrt(1-z*z);return np.stack([np.cos(a)*r,z,np.sin(a)*r],1).astype('f4')
def probes(a):
    k,V=a;rg=np.random.default_rng(k);x=X0+(np.arange(NX)+.5)/NX*DX_;y=YT*((np.arange(NY)+.5)/NY)**2;z=Z0+(k+.5)/NZ*DZ_
    o=np.stack(np.meshgrid(y,x,[z],indexing='ij'),-1).reshape(-1,3)[:,[1,0,2]].astype('f4');out=np.zeros((len(o),6),'f4');n=len(o);D=np.concatenate([fib(NP,rg) for _ in range(n)]);r,b=rad(np.repeat(o,NP,0),D,rg,V)
    r=np.minimum(r,2.5).reshape(n,NP,3);D=D.reshape(n,NP,3);m=r.mean(1);l=r.mean(2);out[:,:3]=m;out[:,3:]=(l[...,None]*D).mean(1)/np.maximum(l.mean(1),1e-4)[:,None];return k,out.reshape(NY,NX,6),(b.reshape(n,NP).mean(1)<.22).reshape(NY,NX)
def ground(a):
    k,V=a;rg=np.random.default_rng(9000+k);n=int(DX_*GS);x=X0+(np.arange(n)+.5)/GS;z=np.full(n,Z0+(k+.5)/GS);x=x+(rg.random(n)-.5)/GS*.8
    def hg(x,z):
        u=np.clip(x-I['g'][0],0,I['g'][2]-1.001);v=np.clip(z-I['g'][1],0,I['g'][3]-1.001);i=u.astype(int);j=v.astype(int);f=u-i;g=v-j;return (H[j,i]*(1-f)+H[j,i+1]*f)*(1-g)+(H[j+1,i]*(1-f)+H[j+1,i+1]*f)*g
    y=hg(x,z);N=np.stack([hg(x-.4,z)-hg(x+.4,z),np.full(n,.8),hg(x,z-.4)-hg(x,z+.4)],1);N/=np.linalg.norm(N,axis=1)[:,None]
    d=np.concatenate([fib(NG,rg) for _ in range(n)])*.999+np.repeat(N,NG,0);d/=np.linalg.norm(d,axis=1)[:,None];o=np.stack([x,np.maximum(y,0)+.05,z],1);r,b=rad(np.repeat(o,NG,0),d,rg,V);r=np.minimum(r,2.5);r[b]=0
    return k,r.reshape(n,NG,3).mean(1)
def fill(V,ok):
    from scipy.ndimage import gaussian_filter as G
    W=ok.astype('f4');o=np.where(ok[...,None],V,0);out=o.copy();done=ok.copy()
    for s in(.6,1,2,4,8):
        w=G(W,s);f=(w>.02)&~done
        for c in range(6):out[...,c]=np.where(f,G(o[...,c],s)/np.maximum(w,1e-6),out[...,c])
        done|=f
    return out
if __name__=='__main__':
    t=time.time();V=None
    with Pool(4) as p:
        for b in range(2):
            v=np.zeros((NZ,NY,NX,6),'f4');ok=np.zeros((NZ,NY,NX),bool)
            for k,a,o in p.imap_unordered(probes,[(k,V) for k in range(NZ)],2):v[k]=a;ok[k]=o
            V=fill(v,ok);print('round',b,'in the air',V[...,:3].mean((0,2)).round(3).tolist(),'usable',ok.mean().round(2),round(time.time()-t),'s',flush=True);np.save(O+'/vol.npy',V)
        n=int(DZ_*GS);g=np.zeros((n,int(DX_*GS),3),'f4')
        for k,a in p.imap_unordered(ground,[(k,V) for k in range(n)],4):g[k]=a
    np.save(O+'/gnd.npy',g);print('ground',np.percentile(g.mean(2),[5,25,50,75,95]).round(3),round(time.time()-t),'s')
