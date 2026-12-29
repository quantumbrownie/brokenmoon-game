# Packs the glasshouse's bounced light and its surfaces into the one file the game loads when you go there.
#   python3 pack.py <folder with vol.npy and gnd.npy> <folder of surface pictures> <out file, normally ../out/glasslight.js>
# Surface pictures (all CC0, free to use for anything, no credit needed; credited in README.md here anyway):
#   rock_05_diff_2k.jpg rock_05_nor_2k.jpg rock_05_disp_2k.jpg, aerial_grass_rock_diff_2k.jpg aerial_grass_rock_nor_2k.jpg aerial_grass_rock_ao_2k.jpg, concrete_wall_003_diff_1k.jpg
import sys,io,json,base64,numpy as np
from PIL import Image
B,S,O=sys.argv[1:4];V=np.load(B+'/vol.npy');G=np.load(B+'/gnd.npy');out={};size={}
def put(k,a,**o):
    b=io.BytesIO();Image.fromarray(np.clip(a+.5,0,255).astype('u1')).save(b,'webp',method=6,**o);b=b.getvalue();size[k]=len(b);out[k]='data:image/webp;base64,'+base64.b64encode(b).decode()
# light in the air: height slices laid out four across. Square roots, so the dark end keeps its steps
def sheet(a):
    z,y,x,c=a.shape;t=np.zeros((z*3,x*4,c),'f4')
    for k in range(y):t[k//4*z:k//4*z+z,k%4*x:k%4*x+x]=a[:,k]
    return t
M=float(np.percentile(V[...,:3],99.95));m=float(np.percentile(G,99.95))
put('v',sheet(np.sqrt(np.clip(V[...,:3]/M,0,1))*255),quality=94);put('d',sheet(V[...,3:]*127.5+127.5),quality=92);put('g',np.sqrt(np.clip(G/m,0,1))*255,quality=88)
lin=lambda f,n:(lambda a:(a*a))(np.asarray(Image.open(S+'/'+f).convert('RGB').resize((n,n),3)).astype('f4')/255)
# colour: stored as how much lighter or darker than its own average each spot is (128 = average), so the game's colours stay in charge
def col(k,f,n,q,wide=0):
    a=lin(f,n)
    if wide:# take out big light and dark areas that would show as it repeats
        h=np.fft.rfft2(a.mean(2));y=np.fft.fftfreq(n)[:,None]*n;x=np.fft.rfftfreq(n)*n;b=np.fft.irfft2(h*np.exp(-(x*x+y*y)/wide**2),(n,n));a=a*(a.mean()/np.maximum(b,.02))[...,None]**.7
    a=a/a.mean((0,1));put(k,np.sqrt(a/4)*255,quality=q)
# bumps: slope in red and green, height or shade in blue
def bump(k,xy,h,q):put(k,np.dstack([(xy-xy.mean((0,1)))*127.5+127.5,h*255]),quality=q)
def nor(f,n):a=np.asarray(Image.open(S+'/'+f).convert('RGB').resize((n,n),3)).astype('f4')/127.5-1;return np.dstack([a[...,0],-a[...,1]])# +y in the picture runs down
g8=lambda f,n:(lambda a:(a-a.min())/(np.ptp(a)+1e-6))(np.asarray(Image.open(S+'/'+f).convert('L').resize((n,n),3)).astype('f4'))
col('sc','rock_05_diff_2k.jpg',1024,72,3);bump('sn',nor('rock_05_nor_2k.jpg',1024),g8('rock_05_disp_2k.jpg',1024),76)
col('mc','aerial_grass_rock_diff_2k.jpg',1024,72,2);bump('mn',nor('aerial_grass_rock_nor_2k.jpg',1024),g8('aerial_grass_rock_ao_2k.jpg',1024),74)
col('cc','concrete_wall_003_diff_1k.jpg',1024,72)
l=np.sqrt(lin('concrete_wall_003_diff_1k.jpg',1024).mean(2));e=lambda a:(a+np.roll(a,1,0)+np.roll(a,1,1)+np.roll(a,(1,1),(0,1)))/4;l=e(l)
bump('cn',np.clip(np.dstack([np.roll(l,1,1)-np.roll(l,-1,1),np.roll(l,1,0)-np.roll(l,-1,0)])*3,-1,1),l,70)# no bump scan for this one, so it's read off the picture
open(O,'w').write('window.GLX='+json.dumps({'m':[round(M,4),round(m,4)],**out},separators=(',',':'))+';')
print({k:v//1024 for k,v in size.items()},'KB, file',sum(map(len,out.values()))//1024,'KB')
