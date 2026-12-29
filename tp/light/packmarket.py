# Packs the night market's stored light and its surfaces into the one file the game loads when you go there.
#   python3 packmarket.py <folder with vol.npy and gnd.npy> <folder of surface pictures> <out file, normally ../out/marketlight.js> [brightness]
# Surface pictures, all CC0 (credited in README.md): weathered_brown_planks_diff_1k.jpg, Snow003_2K_Normal.jpg, Snow003_2K_Displacement.jpg
import sys,io,json,base64,numpy as np
from PIL import Image
B,S,O=sys.argv[1:4];E=(float(sys.argv[4]) if len(sys.argv)>4 else 1.)/2.3;V=np.load(B+'/vol.npy');G=np.load(B+'/gnd.npy');out={} # the shaders multiply by 2.3
def put(k,a,q):
    b=io.BytesIO();Image.fromarray(np.clip(a+.5,0,255).astype('u1')).save(b,'webp',method=6,quality=q);out[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def sheet(a):# height slices laid out four across
    z,y,x,c=a.shape;t=np.zeros((z*3,x*4,c),'f4')
    for k in range(y):t[k//4*z:k//4*z+z,k%4*x:k%4*x+x]=a[:,k]
    return t
M=float(np.percentile(V[...,:3],99.7));m=float(np.percentile(G,99.9))
put('v',sheet(np.sqrt(np.clip(V[...,:3]/M,0,1))*255),90);put('d',sheet(V[...,3:]*127.5+127.5),88);put('g',np.sqrt(np.clip(G/m,0,1))*255,88)
im=lambda f,m='RGB':np.asarray(Image.open(S+'/'+f).convert(m).resize((1024,1024),3)).astype('f4')/255
# colour: how much lighter or darker than its own average each spot is (128 = average). Bumps: slope in red and green, height in blue
a=im('weathered_brown_planks_diff_1k.jpg')**2;put('wc',np.sqrt(a/a.mean((0,1))/4)*255,76)
bump=lambda k,xy,h,q:put(k,np.dstack([(xy-xy.mean((0,1)))*127.5+127.5,h*255]),q)
l=np.sqrt(a.mean(2));l=(l+np.roll(l,1,0)+np.roll(l,1,1)+np.roll(l,(1,1),(0,1)))/4;bump('wn',np.clip(np.dstack([np.roll(l,1,1)-np.roll(l,-1,1),np.roll(l,1,0)-np.roll(l,-1,0)])*3,-1,1),np.clip(l/np.percentile(l,90),0,1),70)# no bump scan for the planks, so it's read off the picture
n=im('Snow003_2K_Normal.jpg')*2-1;h=im('Snow003_2K_Displacement.jpg','L');bump('mn',np.dstack([n[...,0],-n[...,1]]),(h-h.min())/np.ptp(h),78)
open(O,'w').write('window.MKX='+json.dumps({'m':[round(M*E,4),round(m*E,4)],**out},separators=(',',':'))+';')
print({k:len(v)*3//4096 for k,v in out.items()},'KB, file',sum(map(len,out.values()))//1024,'KB',M,m)
