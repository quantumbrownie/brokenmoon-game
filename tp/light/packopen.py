# Packs the bounced light from open.py and the place's surfaces into the one file the game loads when you go there.
#   python3 packopen.py <place: dusk, salt or storm> <folder with vol.npy and gnd.npy> <folder of surface pictures> <out file, normally ../out/dusklight.js>
# Surface pictures are all CC0 (credited in README.md): _diff_2k, _nor_2k and _ao_2k (or _AO_2k) .jpg of each one named below
import sys,io,json,base64,numpy as np
from PIL import Image
ID,B,S,O=sys.argv[1:5];V=np.load(B+'/vol.npy');G=np.load(B+'/gnd.npy');out={}
# the name the file gives itself; then for each surface: the shaders' letter, the scan, and how much of its big light and dark areas to take out, so repeats don't show
PL={'dusk':('DKX',[('m','sandstone_cracks','AO',3),('s','rock_05','ao',3)]),'salt':('SAX',[('s','rock_05','ao',3),('m','Snow003','',0)]),'storm':('TOX',[('s','rock_05','ao',3),('m','aerial_grass_rock','ao',2)])}
KEY,TX=PL[ID]
def put(k,a,q):
    b=io.BytesIO();Image.fromarray(np.clip(a+.5,0,255).astype('u1')).save(b,'webp',method=6,quality=q);out[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def sheet(a):# height slices laid out four across
    z,y,x,c=a.shape;t=np.zeros((z*3,x*4,c),'f4')
    for k in range(y):t[k//4*z:k//4*z+z,k%4*x:k%4*x+x]=a[:,k]
    return t
M=float(np.percentile(V[...,:3],99.9));m=float(np.percentile(G,99.9))
put('v',sheet(np.sqrt(np.clip(V[...,:3]/M,0,1))*255),92);put('d',sheet(V[...,3:]*127.5+127.5),90);put('g',np.sqrt(np.clip(G/m,0,1))*255,86)
N=1024;im=lambda f,m='RGB':np.asarray(Image.open(S+'/'+f).convert(m).resize((N,N),3)).astype('f4')/255
for k,f,ao,w in TX:
    if f=='Snow003':# only its bumps: snow is white enough already
        n=im(f+'_2K_Normal.jpg')*2-1;h=im(f+'_2K_Displacement.jpg','L');put('mn',np.dstack([n[...,0]*127.5+127.5,-n[...,1]*127.5+127.5,(h-h.min())/np.ptp(h)*255]),76);continue
    # colour: how much lighter or darker than its own average each spot is (128 = average), so the game's colours stay in charge
    a=im(f+'_diff_2k.jpg')**2;h=np.fft.rfft2(a.mean(2));y=np.fft.fftfreq(N)[:,None]*N;x=np.fft.rfftfreq(N)*N;b=np.fft.irfft2(h*np.exp(-(x*x+y*y)/w**2),(N,N));a=a*(a.mean()/np.maximum(b,.02))[...,None]**.8;put(k+'c',np.sqrt(a/a.mean((0,1))/4)*255,70)
    # bumps: slope in red and green (down the picture is +), dark hollows in blue
    n=im(f+'_nor_2k.jpg')*2-1;o=im(f+'_'+ao+'_2k.jpg','L');xy=np.dstack([n[...,0],-n[...,1]]);put(k+'n',np.dstack([(xy-xy.mean((0,1)))*127.5+127.5,np.clip(o/np.percentile(o,90),0,1)*255]),72)
open(O,'w').write('window.'+KEY+'='+json.dumps({'m':[round(M/2.3,4),round(m/2.3,4)],**out},separators=(',',':'))+';')# the shaders multiply by 2.3
print({k:len(v)*3//4096 for k,v in out.items()},'KB, file',sum(map(len,out.values()))//1024,'KB',M,m)
