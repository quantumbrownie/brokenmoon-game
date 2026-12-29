// ---------- light thrown by shots and blasts, and marks that stay: footprints and scorch marks ----------
// Anything that sparks already goes through FXs, so this listens there: a flash, a big burst or an enemy's shot in the air also lights what is near it. The light itself is added in haze() (core.js), which everything solid goes through
const FXO={glow:1,marks:1};// switches, to compare
const GLOW=(()=>{const L=[],MAX=PHONE?3:6,cand=[];
 const add=(x,y,z,c,s,l)=>{if(!FXO.glow)return;if(L.length>40)L.shift();L.push({x,y,z,c,s,l,t:0})};
 const{flash,burst}=FXs;
 FXs.flash=(x,y,z,s,c,l=.09)=>{flash(x,y,z,s,c,l);add(x,y,z,c,s*s*6,l*1.7+.03)};
 // small bursts are only sparks. From 9 sparks up it is a blow or a blast
 FXs.burst=(x,y,z,n,pw,c,s,l)=>{burst(x,y,z,n,pw,c,s,l);if(n>8)add(x,y,z,c,n*.19,.10+n*.006)};
 return{L,add,step(dt){cand.length=0;const D=GU.dl.value,C=GU.dc.value,cx=CAM.position.x,cy=CAM.position.y,cz=CAM.position.z;
  const put=(x,y,z,c,s)=>{const d=Math.hypot(x-cx,y-cy,z-cz);if(d<70)cand.push({x,y,z,c,s,k:s*(c[0]+c[1]+c[2])/(6+d)})};
  for(let i=L.length;i--;){const g=L[i];g.t+=dt;if(g.t>=g.l){L.splice(i,1);continue}const f=1-g.t/g.l;put(g.x,g.y,g.z,g.c,g.s*f*f)}
  if(FXO.glow)for(const s of SH_)put(s.p.x,s.p.y,s.p.z,s.mine?[1.6,1.1,.5]:s.n?[1.2,.6,2.2]:[2,.6,1.5],1.5*s.s);
  cand.sort((a,b)=>b.k-a.k);const n=GU.dln.value=Math.min(MAX,cand.length);for(let i=0;i<n;i++){const q=cand[i];D[i].set(q.x,q.y,q.z,q.s);C[i].set(...q.c)}}}})();
// marks lie on the ground as small cloths of 4 x 4 points that follow its shape. The oldest makes way for the newest
const MARKS=(()=>{const N=PHONE?120:260,V=16,P=new Float32Array(N*V*3),A=new Float32Array(N*V*4),B=new Float32Array(N*V*4),ix=[];let k=-1;
 for(let n=0;n<N;n++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=n*V+i*4+j;ix.push(a,a+1,a+4,a+4,a+1,a+5)}
 const g=new T.BufferGeometry(),at=(n,a,s)=>{const b=new T.BufferAttribute(a,s);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b},pa=at('position',P,3),qa=at('mq',A,4),ka=at('mk',B,4);g.setIndex(ix);
 // mq: where in the mark, which sort (0 left foot, 1 right foot, 2 scorch, 4 and 5 a foot in a film of water) and when it was made. mk: the way it faces, how strong, and a number of its own
 const m=new T.ShaderMaterial({uniforms:GU,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:'attribute vec4 mq,mk;varying vec4 q,k;varying vec3 w;void main(){q=mq;k=mk;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float tm;'+NOISE+SKYC+`uniform vec3 cam;varying vec4 q,k;varying vec3 w;
// a boot: sole and heel. Below 0 is inside
float boot(vec2 p){vec2 a=(p-vec2(.03,.30))/vec2(.31,.50),b=(p-vec2(-.01,-.56))/vec2(.25,.27);return min(length(a)-1.,(length(b)-1.)*.9);}
void main(){float L=length(w-cam),fd=(1.-smoothstep(26.,44.,L))*k.z;if(fd<.01)discard;vec2 p=q.xy;float ag=tm-q.w,z=q.z;if(z>3.5){z-=4.;fd*=smoothstep(14.,3.,ag);if(fd<.01)discard;}
 if(z<1.5){p.x*=z<.5?-1.:1.;float d=boot(p),e=.10;vec2 g=vec2(boot(p+vec2(e,0.))-d,boot(p+vec2(0.,e))-d)/e;g.x*=z<.5?-1.:1.;vec2 s=vec2(k.y,-k.x)*g.x+k.xy*g.y;
  float in_=smoothstep(.10,-.10,d),wl=exp(-pow((d+.02)*5.,2.)),lp_=exp(-pow((d-.17)*7.,2.)),l=dot(s,normalize(sd.xz));
  float tr=smoothstep(.35,.5,abs(fract(p.y*5.5+abs(p.x)*1.3)-.5)*2.)*in_;
  float a=in_*.46+tr*.12+wl*max(l,0.)*.42+lp_*max(-l,0.)*.16;float hi=wl*max(-l,0.)*.5+lp_*max(l,0.)*.45;vec3 sc=skyc(normalize(vec3(sd.x,.35,sd.z)));
  gl_FragColor=vec4((sc*.30+.02)*hi*fd,clamp(a+hi*.25,0.,.8)*fd);}
 else{float r=length(p),an=atan(p.y,p.x),n=fb(p*2.6+k.w*7.),st=vn(vec2(an*5.+k.w*9.,1.))*.5+vn(vec2(an*13.,k.w*5.))*.3;
  float a=smoothstep(.95,.25,r+(n-.5)*.7)*.86+smoothstep(1.,.3,r/(.55+st*.7))*.25;float h=exp(-ag*.9)*smoothstep(.62,.05,r+(n-.5)*.5),cr=smoothstep(.10,.0,abs(vn(p*7.+k.w*3.)-.5));
  gl_FragColor=vec4(vec3(3.2,.85,.12)*h*h*(.35+cr*1.5)*fd,clamp(a,0.,.88)*fd);}}`});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;B.fill(0);
 const put=(x,z,r,rl,yaw,kind,st)=>{if(!FXO.marks)return;k=(k+1)%N;const s=Math.sin(yaw),c=Math.cos(yaw),id=Math.random();for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=k*V+i*4+j,a=j/1.5-1,b=i/1.5-1,X=x+c*a*r+s*b*rl,Z=z-s*a*r+c*b*rl;P[v*3]=X;P[v*3+1]=Math.max(hgt(X,Z),PLACE.film?0:-9)+.012;P[v*3+2]=Z;A[v*4]=a;A[v*4+1]=b;A[v*4+2]=kind;A[v*4+3]=G.t;B[v*4]=s;B[v*4+1]=c;B[v*4+2]=st;B[v*4+3]=id}
  for(const[b,q]of[[pa,3],[qa,4],[ka,4]])b.needsUpdate=true};
 // only ground that would take a print: wet sand, salt and snow
 const soft=()=>PLACE.prints||0,dry=(x,z)=>hgt(x,z)>.03,film=(x,z)=>PLACE.film&&hgt(x,z)>-.12;// film: water so thin that a boot reaches the salt under it, where a print shows and then fills in again
 let side=0;
 return{o,put,foot(x,z,yaw,v=1,sd=null){const s=soft(),w=!dry(x,z);if(!s||w&&!film(x,z))return;side=sd==null?side^1:sd;const d=side?.13:-.13;put(x+Math.cos(yaw)*d,z-Math.sin(yaw)*d,.125,.235,yaw,side+(w?4:0),s*Math.min(1,.7+v*.05))},
  // a robot's foot: rounder and deeper
  pad(x,z,yaw,r){const s=soft();if(s&&dry(x,z))put(x,z,r,r*1.15,yaw,0,s)},
  scorch(x,z,r,k=1){if(dry(x,z))put(x,z,r,r,rnd(TAU),2,k)},
  clear(){B.fill(0);ka.needsUpdate=true}}})();
// what leaves a scorch: blasts close to the ground, and shots that end in it
{const{burst,clear}=FXs;FXs.burst=(x,y,z,n,pw,c,s,l)=>{burst(x,y,z,n,pw,c,s,l);const h=y-hgt(x,z);if(n>24&&h<2.4)MARKS.scorch(x,z,Math.min(2.6,.5+n*.026),1);else if(n<7&&h<.18&&h>-.3)MARKS.scorch(x,z,rnd(.10,.17),.85)};
 FXs.clear=()=>{clear();MARKS.clear();GLOW.L.length=0}}
function marksStep(dt){GLOW.step(dt);MARKS.o.visible=!!FXO.marks;
 for(const b of BOTS){if(b.dead||b.d.fly||b.fy>0||b.d.boss)continue;const d=Math.hypot(b.x-(b.mkx??1e9),b.z-(b.mkz??1e9));if(d>.62+b.d.r*.5){b.mkx=b.x;b.mkz=b.z;b.mks=!b.mks;const s=(b.mks?1:-1)*b.d.r*.45,y=b.yaw;MARKS.pad(b.x+Math.cos(y)*s,b.z-Math.sin(y)*s,y,.10+b.d.r*.10)}}}
