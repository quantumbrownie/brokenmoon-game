# Packs a room's stored light into the one file the game loads when you step inside. The galley's file also carries the surfaces all the rooms wear.
#   python3 pack.py <folder from light.py> <folder of surface pictures, or - for none> <out file: ../out/galleylight.js ../out/enginelight.js or ../out/cockpitlight.js>
# Surface pictures, all CC0 (credited in README.md): green_metal_rust_diff_1k.jpg, Wood027_2K_Color.jpg, Metal009_2K_Color.jpg, concrete_floor_worn_001_diff_1k.jpg
import sys,io,os,json,base64,numpy as np
from PIL import Image
B,S,O=sys.argv[1:4];V=np.load(B+'/light.npy');D=np.load(B+'/side.npy');out={}
def put(k,a,q):
    b=io.BytesIO();Image.fromarray(np.clip(a+.5,0,255).astype('u1')).save(b,'webp',method=6,quality=q);out[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
M=30. if os.path.exists(B+'/fire.npy') else 12.;V=V/np.maximum(V.max(2,keepdims=True)/M,1);put('l',np.sqrt(np.clip(V/M,0,1))*255,93)# too bright to keep: dimmed, but the same colour
h,w=D.shape[:2];put('d',D.reshape(h//2,2,w//2,2,3).mean((1,3))*127.5+127.5,88)
if os.path.exists(B+'/fire.npy'):f=np.load(B+'/fire.npy');put('f',f.reshape(h//2,2,w//2,2).mean((1,3))*255,85)
im=lambda f,n=1024:np.asarray(Image.open(S+'/'+f).convert('RGB').resize((n,n),3)).astype('f4')/255
def even(a,wide):# take out big light and dark areas that would show as it repeats
    n=len(a);f=np.fft.rfft2(a);y=np.fft.fftfreq(n)[:,None]*n;x=np.fft.rfftfreq(n)*n;b=np.fft.irfft2(f*np.exp(-(x*x+y*y)/wide**2),(n,n));return a*a.mean()/np.maximum(b,.02)
if S!='-':
    # paint: how light each spot is beside its average (128 = average), where the rust is, and the height, so any colour of paint can wear it
    p=im('green_metal_rust_diff_1k.jpg');g=p.mean(2);r=np.clip((p[...,0]-p[...,1])/np.maximum(p.max(2),.05)*3.2+.35,0,1);r=np.where(r<.12,0,r);l=even(g,2.5);put('p',np.dstack([l/l.mean()*127.5,r*255,np.clip((g/np.median(g)-.5)*170,0,255)]),82)
    c=[even(im(f).mean(2),k) for f,k in(('Wood027_2K_Color.jpg',2),('Metal009_2K_Color.jpg',3),('concrete_floor_worn_001_diff_1k.jpg',3))];put('w',np.dstack([a/a.mean()*127.5 for a in c]),82)
open(O,'w').write(('window.%s='%('ENY' if 'f' in out else 'GLY' if 'p' in out else 'CKY'))+json.dumps({'m':M,**out},separators=(',',':'))+';');print({k:len(v)*3//4096 for k,v in out.items()},'KB, file',sum(map(len,out.values()))//1024,'KB')
