// ---------------- stored light in the hangars you live in: worked out once by sh/homelight/light.py, looked up here ----------------
// hE, hD: a grid of spots a metre apart, how much light passes each and which way it comes from. hF: the light on the floor. hP, hW: real worn paint, metal and concrete
const HLU={hE:{value:null},hD:{value:null},hF:{value:null},hP:{value:null},hW:{value:null},hO:{value:v3()},hN:{value:v3(1,1,1)},hM:{value:v3(1,1,0)}},HLS={id:null,want:null};
const BAYL=['rookery','rookwheel','rooktower','rooknest','rookbay','rookcross','rookrock'],hasLight=()=>!GIN&&BAYL.includes(SAVE.rook);
let GLYP=null;const glyFile=()=>GLYP||(GLYP=shipFile('galleylight.js','GLY').catch(e=>{GLYP=null;throw e}));
const STO_=`uniform highp sampler3D hE,hD;uniform sampler2D hF,hP,hW;uniform vec3 hO,hN,hM;
float lean(vec3 D,vec3 n){float l=min(length(D),.95),q=.5+.5*dot(D,n)/max(l,1e-3),p=1.+2.*l,a=(1.-l)/(1.+l);return a+(1.-a)*(p+1.)*pow(max(q,0.),p);}
vec3 sq2(vec3 v){return v*v;}
// light arriving at a spot from the side a surface faces, bent a little by its bumps
vec3 stored(vec3 w,vec3 N,vec3 M,out vec3 D){vec3 p=(w+N*.7-hO)/hN;D=texture(hD,p).rgb*2.-1.;vec3 E=sq2(texture(hE,p).rgb)*hM.x;float b=lean(D,M);if(N.y>.8&&w.y<hO.y+.35){vec3 F=sq2(texture2D(hF,vec2(p.x,p.z)).rgb)*hM.y;return F*clamp(b/max(lean(D,N),.05),.5,1.6);}return E*b;}
vec3 glow(vec3 w,vec3 r,float ro){vec3 a=(w+r*2.-hO)/hN,b=(w+r*mix(9.,5.,ro)-hO)/hN;return sq2(texture(hE,a).rgb)*hM.x*lean(texture(hD,a).rgb*2.-1.,-r)*.5+sq2(texture(hE,b).rgb)*hM.x*lean(texture(hD,b).rgb*2.-1.,r)*.7;}
`;
// the hull material again, with the stored light in place of the made-up lamps
const storeOn=m=>{Object.assign(m.uniforms,HLU);m.defines={STO:1};return m},hullS=(rk,ps)=>storeOn(hull(rk,ps));
function homeLight(){const id=hasLight()?SAVE.rook:null;HLU.hM.value.z=id&&HLS.id==id&&LOOK.light?1:0;if(HLS.id&&HLS.id!=id)lightFree();if(!id||HLS.id==id||HLS.want==id)return;HLS.want=id;
 Promise.all([new Promise((ok,no)=>{const s=document.createElement('script');s.src='light_'+id+'.js';s.onload=ok;s.onerror=no;document.head.append(s)}).then(()=>{const D=HLY[id];delete HLY[id];return Promise.all(['l','d','g'].map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=D[k]}))).then(I=>[D,...I])}),glyFile()]).then(([[D,l,d,g],s])=>{if(HLS.want!=id)return;const[X,Y,Z]=D.n,c=document.createElement('canvas');c.width=X*7;c.height=Z*(Y/7);const q=c.getContext('2d',{willReadFrequently:true}),vol=i=>{q.drawImage(i,0,0);const p=q.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(X*Y*Z*4);for(let y=0;y<Y;y++){const ox=(y%7)*X,oz=(y/7|0)*Z;for(let z=0;z<Z;z++){const a=((oz+z)*c.width+ox)*4;o.set(p.subarray(a,a+X*4),(z*Y+y)*X*4)}}const t=new T.Data3DTexture(o,X,Y,Z);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t};
  HLU.hE.value=vol(l);HLU.hD.value=vol(d);const f=HLU.hF.value=new T.Texture(g);f.flipY=false;f.generateMipmaps=false;f.minFilter=T.LinearFilter;f.needsUpdate=true;HLU.hP.value=s.p;HLU.hW.value=s.w;HLU.hO.value.set(HBP.x+D.o[0],HBP.y+D.o[1],HBP.z+D.o[2]);HLU.hN.value.set(X,Y,Z);HLU.hM.value.set(D.m,D.f,1);HLS.id=id;HLS.want=null}).catch(e=>{console.error(e)})}
function lightFree(){for(const k of['hE','hD','hF']){const t=HLU[k].value;if(t)t.dispose();HLU[k].value=null}HLU.hM.value.z=0;HLS.id=HLS.want=null}
