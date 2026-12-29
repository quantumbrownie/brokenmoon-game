# Lets the Hangar and Broken Moon draw with WebGPU on computers and iPads, with the same drawing code as Long Dusk (tp/src/gpu.js, see README).
# sh/mk.sh runs it last, on the finished pages.
# WebGPU takes a moment to start and the game's script can't wait for it, so the script is kept as text and only run once we know which way to draw
START="""window.HR=null;window.HS=null;
const PHONE=(matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search))&&Math.min(screen.width,screen.height)<600,cv=document.getElementById('g');
if(DRAW.want(PHONE))try{const s=new T.Scene();window.HR=await gpuR(cv,{full:s,file:'hangshaders.js',skip:1});if(HR)window.HS=s}catch(e){console.warn('Drawing with WebGL instead. '+(e&&e.message||e));/* a canvas WebGPU has begun with can't change over: start again */if(cv.getContext('webgpu')){let ok=0;try{sessionStorage.ldgl=1;ok=1}catch(x){}if(ok){location.reload();return}}}
DRAW.used=!!window.HR;const s=document.createElement('script');s.textContent=document.getElementById('game').textContent;document.body.append(s);"""
def go(s):
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,(s.count(a),a)
        s=s.replace(a,b)
    r("ren=new T.WebGLRenderer({canvas:cv,","ren=window.HR||new T.WebGLRenderer({canvas:cv,")
    r("FS=new T.Scene();","FS=window.HS||new T.Scene();")# the one that covers the whole picture
    r("r.depthTexture.minFilter=r.depthTexture.magFilter=T.NearestFilter;return r}","r.depthTexture.minFilter=r.depthTexture.magFilter=T.NearestFilter;r.only=1;return r}")# shadow maps: only the depth is wanted
    k=s.rindex('<script>');e=s.rindex('</script>');g=open('../tp/src/gpu.js').read();assert '</script' not in g+s[k+8:e]
    return s[:k]+'<script type="text/plain" id="game">'+s[k+8:e]+'</script>\n<script>(async()=>{const T=THREE,QS=null;\n'+g+START+'})()</script>'+s[e+9:]
for p in ('src.html','gal.html'):
    q=go(open(p).read());open(p,'w').write(q)
