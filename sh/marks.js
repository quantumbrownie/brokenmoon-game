// ---------------- light from shots, and marks that stay ----------------
// Hulls, rocks and ground already take light from four lamps (lamps() in the shaders). Explosions used to take turns on them. Now everything that shines asks, shots, guns, hits and missiles too, and the four that matter most from where you look get them
const GLW={L:[],C:[]};
function glowAdd(x,y,z,c,i,k=5){if(GLW.L.length>60)GLW.L.shift();GLW.L.push({x,y,z,c,i,k})}
const shotC=s=>s.team?s.o.ty=='wasp'?[6,.9,4.4]:s.o.ty=='twin'?[7,3,.5]:[1.6,6.6,.8]:[.9,2.8,6.6];
function glowStep(dt){const W=U.Lp.value,K=U.Lc.value;if(!LOOK.glow||G.mode=='home'){GLW.L.length=0;for(const q of W)q.w*=Math.exp(-dt*5);return}
 const C=GLW.C,p=cam.position;let n=0;const put=(x,y,z,c,i)=>{const d=Math.hypot(x-p.x,y-p.y,z-p.z),q=C[n]||(C[n]={});n++;q.x=x;q.y=y;q.z=z;q.c=c;q.i=i;q.s=i*Math.max(c[0],c[1],c[2])/(25+d)};
 for(let i=GLW.L.length;i--;){const g=GLW.L[i];g.i*=Math.exp(-dt*g.k);if(g.i<.06)GLW.L.splice(i,1);else put(g.x,g.y,g.z,g.c,g.i)}
 for(const e of ships)if(e.fl>.05){e.fl*=Math.exp(-dt*16);tv.set(0,1.5,-(e.r+3)).applyQuaternion(e.q);put(e.x+tv.x,e.y+tv.y,e.z+tv.z,e.fc,e.fl*2.2)}
 for(const s of shots)put(s.x,s.y,s.z,s.c||(s.c=shotC(s)),2);
 for(const m of msls)put(m.x,m.y,m.z,m.k>1?[7,1.6,.4]:m.team?GRN:BLU,4.5);
 for(let i=0;i<4;i++){let b=-1;for(let j=0;j<n;j++)if(C[j].s>0&&(b<0||C[j].s>C[b].s))b=j;if(b<0){W[i].w=0;continue}const q=C[b];W[i].set(q.x,q.y,q.z,q.i);K[i].set(...q.c);q.s=0}}
// A mark is a box laid through the place that was hit, along the way the shot flew. Whatever surface lies inside it, seen from the shot's side, is scorched. So one mark fits a hull, a rock or the ground, and rides along on whatever it sits on
const SCN=56,SCR=[],scP=new Float32Array(SCN*24),scA_=new Float32Array(SCN*32),scB_=new Float32Array(SCN*32),scC_=new Float32Array(SCN*32),scG=new T.BufferGeometry(),scO=new T.Scene();
{const ix=[];for(let i=0;i<SCN;i++)for(const v of[0,2,1,1,2,3,4,5,6,5,7,6,0,1,4,1,5,4,2,6,3,3,6,7,0,4,2,2,4,6,1,3,5,3,7,5])ix.push(i*8+v);scG.setIndex(ix);for(const[n,a,s]of[['position',scP,3],['ca',scA_,4],['cb',scB_,4],['cc',scC_,4]]){const b=new T.BufferAttribute(a,s);b.setUsage(T.DynamicDrawUsage);scG.setAttribute(n,b)}}
const scM=new T.ShaderMaterial({uniforms:{D:CV.D,nf:CV.nf,NZ:U.NZ,ro:CV.ro,px:{value:new T.Vector2()}},transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:'attribute vec4 ca,cb,cc;varying vec4 a,b,c;varying vec3 w;varying float vz;void main(){a=ca;b=cb;c=cc;w=position;vec4 v=viewMatrix*vec4(position,1.);vz=-v.z;gl_Position=projectionMatrix*v;}',
 fragmentShader:`precision highp float;uniform sampler2D D,NZ;uniform vec2 nf,px;uniform vec3 ro;varying vec4 a,b,c;varying vec3 w;varying float vz;
float lz(vec2 q){float z=texture2D(D,q).r;return 2.*nf.x*nf.y/(nf.y+nf.x-(z*2.-1.)*(nf.y-nf.x));}
vec3 back(vec3 v){return v+2.*cross(-b.xyz,cross(-b.xyz,v)+b.w*v);}
void main(){vec3 r=(w-ro)/vz;float z=lz(gl_FragCoord.xy*px);vec3 q=ro+r*z,X=dFdx(q),Y=dFdy(q);vec3 p=back(q-a.xyz)/vec3(a.w,a.w,c.x);if(abs(p.z)>1.||dot(p.xy,p.xy)>1.)discard;
 vec3 n=cross(X,Y);n/=length(n)+1e-12;if(dot(n,r)>0.)n=-n;float f=smoothstep(.05,.45,back(n).z);
 float R=length(p.xy),k=c.z,n1=texture2D(NZ,p.xy*.19+k).r,n2=texture2D(NZ,p.xy*.55+k*3.1).r,st=texture2D(NZ,vec2(atan(p.y,p.x)*.16+k,k*5.)).r;
 float e=R+(n1-.5)*.75,s=smoothstep(.85,.18,e)*.88;s=max(s,smoothstep(1.,.25,R/(.35+st*.95))*.6);s*=.75+.5*n2;
 float h=c.y*smoothstep(.55,.0,e+(n2-.5)*.3),cr=smoothstep(.13,.0,abs(n2-.5));
 gl_FragColor=vec4((vec3(7.,1.7,.22)*h*h*(.3+cr*1.8)+vec3(1.2,.16,.02)*h*.5)*f*c.w,clamp(s,0.,.92)*f*c.w);}`});
{const m=new T.Mesh(scG,scM);m.frustumCulled=false;scO.add(m)}
const sq1=new T.Quaternion(),sq2=new T.Quaternion(),sv1=v3(),sv2=v3(),sAZ=v3(0,0,1);
// x,y,z: where; u: the way the shot flew; r: how wide; d: how far in to look for a surface; o: what it sits on, if that moves
function scorch(x,y,z,ux,uy,uz,r,d,o){if(!LOOK.marks)return;if(o){let n=0,f=-1;for(let i=0;i<SCR.length;i++)if(SCR[i].o==o&&(n++,f<0))f=i;if(n>(o==me?6:12))SCR.splice(f,1)}if(SCR.length>=SCN)SCR.shift();
 sq1.setFromUnitVectors(sAZ,sv1.set(-ux,-uy,-uz).normalize());sv2.set(x,y,z);if(o){const p=o.p||o;sq2.copy(o.q).invert();sv2.sub(sv1.set(p.x,p.y,p.z)).applyQuaternion(sq2);sq1.premultiply(sq2)}SCR.push({p:sv2.clone(),q:sq1.clone(),r,d,o,t:clock,k:Math.random()})}
const scarClear=()=>{SCR.length=GLW.L.length=0};
// is this spot on that big ship?
function onBig(q,x,y,z){if(q.gone)return false;sv1.set(x,y,z).sub(q.p).applyQuaternion(sq1.copy(q.q).invert());if(q.vox)return sv1.length()<q.L*1.3+3&&!!q.vox(sv1.x,sv1.y,sv1.z,3);return(q.box||[]).some(b=>Math.abs(sv1.x-b[0])<b[3]+3&&Math.abs(sv1.y-b[1])<b[4]+3&&Math.abs(sv1.z-b[2])<b[5]+3)}
// a shot ends: s the shot, e the ship it hit, if it was one
function struck(s,x,y,z,e){const v=Math.hypot(s.vx,s.vy,s.vz)||1,a=s.vx/v,b=s.vy/v,c=s.vz/v,C=s.c||shotC(s);
 if(LOOK.glow)glowAdd(x-a*2,y-b*2,z-c*2,[C[0]*.6+3,C[1]*.6+1.6,C[2]*.6+.6],2.3,11);if(!LOOK.marks)return;
 if(e)return scorch(e.x+(x-e.x)*.35,e.y+(y-e.y)*.35,e.z+(z-e.z)*.35,a,b,c,e==me?rnd(.9,1.4):rnd(1.2,1.9)*Math.max(1,e.r/6),e.r*1.3,e);
 // step back to where it went in
 let lo=0,hi=12;for(let i=0;i<5;i++){const m=(lo+hi)/2;solid(x-a*m,y-b*m,z-c*m,0,s.o&&s.o.own)?lo=m:hi=m}x-=a*lo;y-=b*lo;z-=c*lo;let o=null,d=14;
 // a rock is lumpier than the ball that stops the shots, so look further for its surface
 const R=RKS.find(r=>{const R=r.r*1.08+2;return Math.abs(r.p.x-x)<R&&Math.abs(r.p.y-y)<R&&Math.hypot(r.p.x-x,r.p.y-y,r.p.z-z)<R});if(R)d=Math.max(5,R.r*.6);else if(o=BIG.find(q=>onBig(q,x,y,z)))d=9;
 if(s.o)d=Math.min(d,Math.max(4,D3(s.o,{x,y,z})*.7));scorch(x,y,z,a,b,c,rnd(2.4,4)*(s.k||1),d,o)}
function scars(){if(!LOOK.marks||!SCR.length||G.mode=='home')return;let n=0;
 for(let i=SCR.length;i--;){const s=SCR[i],o=s.o;if(o&&(o.gone||!o.p&&!ships.includes(o))){SCR.splice(i,1);continue}const A=clock-s.t;let f=ss(0,.12,A);if(o==me)f*=.8-.8*ss(14,20,A);if(f<=0&&A>1){SCR.splice(i,1);continue}
  sv1.copy(s.p);sq1.copy(s.q);if(o){const p=o.p||o;sv1.applyQuaternion(o.q);sv1.x+=p.x;sv1.y+=p.y;sv1.z+=p.z;sq1.premultiply(o.q)}const D=sv1.distanceTo(cam.position);f*=1-ss(420,620,D);if(f<=0)continue;
  const h=Math.exp(-A*.85);for(let j=0;j<8;j++){const v=n*8+j;sv2.set(j&1?s.r:-s.r,j&2?s.r:-s.r,j&4?s.d:-s.d).applyQuaternion(sq1).add(sv1).toArray(scP,v*3);scA_[v*4]=sv1.x;scA_[v*4+1]=sv1.y;scA_[v*4+2]=sv1.z;scA_[v*4+3]=s.r;scB_[v*4]=sq1.x;scB_[v*4+1]=sq1.y;scB_[v*4+2]=sq1.z;scB_[v*4+3]=sq1.w;scC_[v*4]=s.d;scC_[v*4+1]=h;scC_[v*4+2]=s.k;scC_[v*4+3]=f}n++}
 if(!n)return;for(const k in scG.attributes)scG.attributes[k].needsUpdate=true;scG.setDrawRange(0,n*36);scM.uniforms.px.value.set(1/RM.width,1/RM.height);ren.setRenderTarget(RM);ren.render(scO,cam)}

// one mark too small to see, so the device has it ready before the first shot (sh/ready.js)
function scarReady(){const l=SCR.splice(0),m=LOOK.marks,g=G.mode;LOOK.marks=1;G.mode='play';const p=cam.position;SCR.push({p:sv2.set(p.x,p.y,p.z-3).clone(),q:new T.Quaternion(),r:1e-4,d:1e-4,o:null,t:clock-.5,k:0});scars();LOOK.marks=m;G.mode=g;SCR.length=0;SCR.push(...l)}
