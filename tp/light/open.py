# Works out the bounced light of a place under an open sky, once, so the game only has to look it up.
#   python3 open.py <place: dusk, salt or storm> <scene folder from scene.js> <out folder> [rays per probe] [rays per ground dot]
# vol.npy: light arriving at points in the air (a grid), and which side it comes from. gnd.npy: light arriving at the ground. Both leave out light that comes
# straight from the sun, because the game draws that itself, with moving shadows.
# Needs numpy, scipy and embreex.
import sys,json,time,numpy as np
from multiprocessing import Pool
ID,S,O=sys.argv[1:4];NP=int(sys.argv[4]) if len(sys.argv)>4 else 128;NG=int(sys.argv[5]) if len(sys.argv)>5 else 64
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));mix=lambda a,b,k:np.asarray(a)*(1-k)[:,None]+np.asarray(b)*k[:,None]
I=json.load(open(S+'/info.json'));L=lambda k,t:np.fromfile(f'{S}/{k}.bin',t);SD=np.array(I['s'],'f4');S2=np.array(I['s2'],'f4')
def dusk(d):# skyc() in core.js
    h=d[:,[0,2]]/np.maximum(np.hypot(d[:,0],d[:,2]),1e-5)[:,None];s=SD[[0,2]]/np.hypot(SD[0],SD[2]);k=h@s*.5+.5;y=np.maximum(d[:,1],0);g=k**2.2
    c=mix(mix([.075,.125,.26],[.95,.29,.10],g),mix([.045,.075,.19],[.50,.145,.17],k**1.7),sm(0,.2,y));c=mix(c,mix([.018,.03,.09],[.085,.055,.155],k),sm(.12,.72,y))
    a=np.maximum(d@SD,0);return c+np.array([1,.36,.1])*(a**7*.2+a**48*.24)[:,None]+np.array([1,.62,.32])*(np.exp(-y*17)*g*.16)[:,None]
def salt(d):# saltc() in core.js
    h=d[:,[0,2]]/np.maximum(np.hypot(d[:,0],d[:,2]),1e-5)[:,None];s=SD[[0,2]]+S2[[0,2]];s=s/np.hypot(*s);k=(h@s*.5+.5)**2;y=np.maximum(d[:,1],0)
    c=mix(mix([.80,.60,.62],[1.34,.80,.63],k),mix([.66,.50,.52],[1.,.53,.41],k),sm(0,.13,y));c=mix(c,mix([.44,.45,.48],[.56,.475,.415],k),sm(.10,.29,y));c=mix(c,[[.325,.465,.435]],sm(.24,.46,y));return mix(c,[[.23,.39,.40]],sm(.45,1,y))
def storm(d):# stormc() in core.js
    y=np.maximum(d[:,1],0);h=d[:,[0,2]]/np.maximum(np.hypot(d[:,0],d[:,2]),1e-5)[:,None];k=h@(SD[[0,2]]/np.hypot(SD[0],SD[2]));w=np.maximum(sm(0,1,k),.55*sm(.35,1,-k))
    return mix(mix(mix([.300,.215,.330],[.70,.350,.185],w),mix([.155,.103,.225],[.36,.165,.135],w),sm(0,.16,y)),[[.060,.040,.098]],sm(.12,.55,y))
# box: x, z, width, length, the same as in the place's own file. up: how bright flat open ground is under this sky alone, so the place keeps its look.
# sun: how bright a surface facing it is, and sun2 the same for a second sun. gnd, rock, leaf, rust, under: colour of flat ground, steep ground, leaves, and what lies under the water. shine: how much of the sky the water gives back when you look straight down. deep: how bright the cloud far below is, where there is no ground
# high: 1 where the sun is high enough that light falls off the plain way
PL={'dusk':dict(box=(-64,-310,128,364),sky=dusk,up=(.60,.50,.64),sun=(1.9,1.0,.55),gnd=(.44,.31,.27),rock=(.055,.035,.04),leaf=(.34,.09,.07),under=(.03,.022,.035),shine=.04),
 'salt':dict(box=(-60,-320,150,370),sky=salt,up=(.74,.80,.82),sun=(.95,.70,.44),sun2=(.52,.38,.24),gnd=(.80,.78,.79),rock=(.75,.72,.73),leaf=(0,0,0),rust=(.13,.085,.075),under=(.42,.44,.46),shine=.5),
 'storm':dict(box=(-64,-326,128,370),sky=storm,up=(.34,.28,.45),sun=(2.05,1.25,.68),high=1,gnd=(.17,.105,.06),rock=(.20,.12,.08),leaf=(0,0,0),rust=(.30,.19,.13),under=(0,0,0),shine=0,deep=(.33,.24,.29))}
p=PL[ID];X0,Z0,DX,DZ=map(float,p['box']);NX,NZ,NY=int(DX/2),int(DZ/2),12;YT=40.;GS=4 # metres; grid; dots of ground per metre
P=L('P','f4').reshape(-1,3,3);C=L('C','f4').reshape(-1,3);K=L('K','u1');H=L('H','f4').reshape(I['g'][3],I['g'][2]);N_=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);N_/=np.maximum(np.linalg.norm(N_,axis=1),1e-9)[:,None]
A=np.minimum(C,.7);g=K==3;A[g]=mix(p['rock'],p['gnd'],sm(.62,.86,np.abs(N_[g,1])));A[K==1]=p['leaf'];A[K==6]=p.get('rust',(0,0,0));SUN=np.array(p['sun'],'f4')
def fib(n,rg):
    i=np.arange(n)+.5;z=1-2*i/n;a=i*2.399963+rg.random()*6.283;r=np.sqrt(1-z*z);return np.stack([np.cos(a)*r,z,np.sin(a)*r],1).astype('f4')
_d=fib(40000,np.random.default_rng(1));GAIN=np.array(p['up'])/(p['sky'](_d)*(np.maximum(_d[:,1],0)*4)[:,None]).mean(0)
env=lambda d:p['sky'](d)*GAIN*(.35+.65*sm(-.25,.0,d[:,1]))[:,None] if 'deep' not in p else mix(p['sky'](d)*GAIN,p['deep'],1-sm(-.18,.02,d[:,1]))
SC=None;KEEP=[]
def scene(sun=0):
    global SC
    if SC is None:
        from embreex import rtcore_scene as r;from embreex.mesh_construction import TriangleMesh
        SC=[r.EmbreeScene(),r.EmbreeScene()];KEEP.append(TriangleMesh(SC[0],P));KEEP.append(TriangleMesh(SC[1],P[K!=4]))
    return SC[sun]
def sun(q,N,SD=SD):
    c=np.maximum(N@SD,0) if 'high' in p else sm(-.03,.39,N@SD);v=np.zeros(len(q),'f4');u=c>0
    if u.any():v[u]=scene(1).run(q[u].astype('f4'),np.broadcast_to(SD,(u.sum(),3)).astype('f4'),query='OCCLUDED')!=0
    return c*v
def look(V,p,n):# light kept from the round before
    x=np.clip((p[:,0]-X0)/DX*NX,0,NX-1).astype(int);z=np.clip((p[:,2]-Z0)/DZ*NZ,0,NZ-1).astype(int);y=np.clip(np.sqrt(np.clip(p[:,1]/YT,0,1))*NY,0,NY-1).astype(int)
    a=V[z,y,x];return np.maximum(a[:,:3]*(1+2*np.sum(a[:,3:]*n,1))[:,None],a[:,:3]*.15)
def rad(o,d,V):
    r=scene().run(o,d,output=1);p_=r['primID'];t=r['tfar'];N=r['Ng'];R=np.zeros((len(o),3),'f4');bk=np.zeros(len(o),bool);m=p_<0;R[m]=env(d[m]);i=np.where(~m)[0];q=p_[i];N=N[i];N=N/np.maximum(np.linalg.norm(N,axis=1),1e-9)[:,None];s=np.sum(N*d[i],1);k=K[q]
    bk[i]=(s>0)&((k==0)|(k==3))&(ID!='salt')|(k==4)&(o[i][:,1]<0);N=np.where((s>0)[:,None],-N,N);x=o[i]+d[i]*t[i][:,None]+N*.02;w=k==4;e=~w;b=np.array([.2]*3) if V is None else 0
    v=A[q[e]]*(SUN*sun(x[e],N[e])[:,None]+(np.array(p['sun2'])*sun(x[e],N[e],S2)[:,None] if 'sun2' in p else 0)+(look(V,x[e],N[e]) if V is not None else .3))
    lf=k[e]==1
    if lf.any():v[lf]+=A[q[e][lf]]*SUN*(.8*sun(x[e][lf]-N[e][lf]*.04,-N[e][lf]))[:,None]# leaves glow when the sun is behind them
    R[i[e]]=v
    if w.any():# water: the sky in it, more of it the lower you look
        D=d[i[w]].copy();f=p['shine']+(1-p['shine'])*(1-np.clip(np.abs(D[:,1]),0,1))**3.2;D[:,1]=np.abs(D[:,1]);R[i[w]]=env(D)*f[:,None]+np.array(p['under'])*(1-f)[:,None]
    return R,bk
def probes(a):
    k,V=a;rg=np.random.default_rng(k);x=X0+(np.arange(NX)+.5)/NX*DX;y=YT*((np.arange(NY)+.5)/NY)**2;z=Z0+(k+.5)/NZ*DZ
    o=np.stack(np.meshgrid(y,x,[z],indexing='ij'),-1).reshape(-1,3)[:,[1,0,2]].astype('f4');n=len(o);out=np.zeros((n,6),'f4');D=np.concatenate([fib(NP,rg) for _ in range(n)]);r,b=rad(np.repeat(o,NP,0),D,V)
    r=np.minimum(r,3).reshape(n,NP,3);D=D.reshape(n,NP,3);l=r.mean(2);out[:,:3]=r.mean(1);out[:,3:]=(l[...,None]*D).mean(1)/np.maximum(l.mean(1),1e-4)[:,None];return k,out.reshape(NY,NX,6),(b.reshape(n,NP).mean(1)<.25).reshape(NY,NX)
def hg(x,z):
    u=np.clip(x-I['g'][0],0,I['g'][2]-1.001);v=np.clip(z-I['g'][1],0,I['g'][3]-1.001);i=u.astype(int);j=v.astype(int);f=u-i;g=v-j;return (H[j,i]*(1-f)+H[j,i+1]*f)*(1-g)+(H[j+1,i]*(1-f)+H[j+1,i+1]*f)*g
def ground(a):
    k,V=a;rg=np.random.default_rng(9000+k);n=int(DX*GS);x=X0+(np.arange(n)+.5)/GS;z=np.full(n,Z0+(k+.5)/GS);x=x+(rg.random(n)-.5)/GS*.8
    N=np.stack([hg(x-.4,z)-hg(x+.4,z),np.full(n,.8),hg(x,z-.4)-hg(x,z+.4)],1);N/=np.linalg.norm(N,axis=1)[:,None];o=np.stack([x,np.maximum(hg(x,z),0)+.05,z],1).astype('f4')
    d=np.concatenate([fib(NG,rg) for _ in range(n)])*.999+np.repeat(N,NG,0);d=(d/np.linalg.norm(d,axis=1)[:,None]).astype('f4');r,b=rad(np.repeat(o,NG,0),d,V);r=np.minimum(r,3);r[b]=0;return k,r.reshape(n,NG,3).mean(1)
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
    with Pool(4) as pool:
        for b in range(2):
            v=np.zeros((NZ,NY,NX,6),'f4');ok=np.zeros((NZ,NY,NX),bool)
            for k,a,o in pool.imap_unordered(probes,[(k,V) for k in range(NZ)],2):v[k]=a;ok[k]=o
            V=fill(v,ok);print('round',b,'in the air',V[...,:3].mean((0,2)).round(3).tolist(),'usable',ok.mean().round(2),round(time.time()-t),'s',flush=True)
        n=int(DZ*GS);g=np.zeros((n,int(DX*GS),3),'f4')
        for k,a in pool.imap_unordered(ground,[(k,V) for k in range(n)],4):g[k]=a
    np.save(O+'/vol.npy',V);np.save(O+'/gnd.npy',g);print('ground',np.percentile(g.mean(2),[5,25,50,75,95]).round(3),round(time.time()-t),'s')
