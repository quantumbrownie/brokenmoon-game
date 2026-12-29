// ---------- what a camera does to the picture: shade in the corners, brightness that settles by itself, and glare from the sun ----------
// All of it needs to know how far away each dot is, so the depth of the picture is kept as well (RT.depthTexture, view.js). Phones leave it out
const LENS={on:!PHONE,D:{value:null},nf:{value:new T.Vector2()},tn:{value:new T.Vector2()},ao:null,ab:null,ex:null,ei:0,fresh:9,
 // how bright each place usually is (measured), so that settling to it leaves the usual view as it was. And how strong the sun's glare is there, and its colour
 usual:[.154,.343,.265,.107,.151,.137],glare:[[1,.62,.34,.9],[1,.80,.62,.6],[0,0,0,0],[1,.93,.74,.5],[1,.72,.62,.6],[0,0,0,0]],
 size(w,h){for(const r of[this.ao,this.ab])r&&r.dispose();const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};this.ao=new T.WebGLRenderTarget(w>>1||1,h>>1||1,o);this.ab=new T.WebGLRenderTarget(w>>1||1,h>>1||1,o);if(!this.ex)this.ex=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{...o,type:T.HalfFloatType}))},
 step(){const t=Math.tan(CAM.fov*Math.PI/360),u=exM.uniforms;this.D.value=RT.depthTexture;this.nf.value.set(CAM.near,CAM.far);this.tn.value.set(t*CAM.aspect,t);aoM.uniforms.px.value.set(1/this.ao.width,1/this.ao.height);abM.uniforms.px.value.copy(aoM.uniforms.px.value);
  pass(aoM,this.ao);abM.uniforms.S.value=this.ao.texture;pass(abM,this.ab);
  // where the sun is in the picture
  const s=ls_.copy(SUN).multiplyScalar(500).add(CAM.position).project(CAM),G=this.glare[GU.pw.value],front=CAM.getWorldDirection(lt_).dot(SUN)>0,e=Math.max(Math.abs(s.x),Math.abs(s.y));
  u.S.value=RT.texture;u.P.value=this.ex[this.ei].texture;u.at.value.set(s.x*.5+.5,s.y*.5+.5,front?cl((1.25-e)*5,0,1):0,CAM.aspect);u.us.value=this.usual[GU.pw.value];u.k.value=this.fresh>0?1:.045;if(this.fresh>0)this.fresh--;this.ei^=1;pass(exM,this.ex[this.ei]);
  FX_.ao.value=this.ab.texture;FX_.ex.value=this.ex[this.ei].texture;FX_.at.value.copy(u.at.value);FX_.gc.value.set(G[0],G[1],G[2],G[3])}},ls_=V3(),lt_=V3();
const LZ_='uniform sampler2D D;uniform vec2 nf,tn;float lz(vec2 q){float z=texture2D(D,q).r;return 2.*nf.x*nf.y/(nf.y+nf.x-(z*2.-1.)*(nf.y-nf.x));}';
// corners: looks at 12 dots round about, and counts those that stand in front of the surface
const aoM=qm(LZ_+`uniform vec2 px;vec3 vp(vec2 q){float z=lz(q);return vec3((q*2.-1.)*tn*z,-z);}
float ao1(float i,vec2 u,vec3 p,vec3 n,float R,float rs,float an){float f=(i+.6)/12.,t=an+i*2.39996;vec3 v=vp(u+vec2(cos(t)*tn.y/tn.x,sin(t))*rs*f)-p;float d=dot(v,v);return max(dot(v,n)-R*.05,0.)/(d+R*R*.02)*R*pow(max(1.-d/(R*R),0.),1.5);}
void main(){vec3 p=vp(u);float o=0.,k=1.;if(-p.z<60.){vec3 a=vp(u+vec2(px.x,0.))-p,b=p-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-p,d=p-vp(u-vec2(0.,px.y)),n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float R=clamp(-p.z*.075,.30,1.6),rs=min(R/(-p.z*tn.y)*.5,.12),an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
for(int i=0;i<12;i++)o+=ao1(float(i),u,p,n,R,rs,an);k=mix(clamp(1.-o*.17,0.,1.),1.,smoothstep(28.,60.,-p.z));}gl_FragColor=vec4(k,k,k,1.);}`,{D:LENS.D,nf:LENS.nf,tn:LENS.tn,px:{value:new T.Vector2()}}),
 // smooths the grain away without smearing over edges
 abM=qm(LZ_+`uniform sampler2D S;uniform vec2 px;vec2 ab1(vec2 q,float z){float k=1./(.02+abs(lz(q)-z)/z);return vec2(texture2D(S,q).r*k,k);}void main(){float z=lz(u);vec2 o=vec2(0.);for(int i=0;i<16;i++)o+=ab1(u+(vec2(mod(float(i),4.),floor(float(i)*.25))-1.5)*px,z);gl_FragColor=vec4(vec3(o.x/o.y),1.);}`,{D:LENS.D,nf:LENS.nf,tn:LENS.tn,S:{value:null},px:{value:new T.Vector2()}}),
 // one dot that remembers. Red: how much to brighten or darken the picture. Green: how much of the sun can be seen
 exM=qm(`uniform sampler2D S,P,D;uniform vec4 at;uniform float us,k;float ex1(float i){vec3 c=texture2D(S,(vec2(mod(i,5.),floor(i*.2))+.5)*.2).rgb;return log(clamp(dot(c,vec3(.3,.59,.11)),.004,4.)+.02);}float su1(float i){float t=i*2.39996,r=sqrt((i+.5)/9.)*.018;vec2 q=at.xy+vec2(cos(t)*r/at.w,sin(t)*r);return q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.?step(.99999,texture2D(D,q).r):0.;}
void main(){float a=0.,s=0.;for(int i=0;i<25;i++)a+=ex1(float(i));a=exp(a*.04)-.02;if(at.z>0.)for(int i=0;i<9;i++)s+=su1(float(i));vec2 o=texture2D(P,vec2(.5)).rg;gl_FragColor=vec4(mix(o.r,clamp(pow(us/max(a,.002),.30),.80,1.28),k),mix(o.g,s/9.*at.z,max(k,.22)),a,1.);}`,{S:{value:null},P:{value:null},D:LENS.D,at:{value:new T.Vector4()},us:{value:.2},k:{value:1}});
// ---- the stored picture shiny things reflect: the place seen all round from where you are, taken when a stretch begins and again, one side a frame, once you've walked on
const BALL={on:!PHONE,rt:null,cam:null,want:0,side:0,at:V3(1e9,0,0),
 step(){if(!this.on){GU.enK.value=0;return}if(!this.rt){this.rt=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});this.cam=new T.CubeCamera(.4,260,this.rt);this.cam.traverse(o=>o.layers.set(LAY.R))}
  const M=P?HR:MH,p=M?M.g.position:CAM.position;if(!this.want&&!this.side&&Math.hypot(p.x-this.at.x,p.z-this.at.z)>16)this.side=6;if(!this.want&&!this.side)return;
  if(this.want||this.side==6){this.at.set(p.x,p.y+1.5,p.z);this.cam.position.copy(this.at);this.cam.updateMatrixWorld()}
  const v=M&&M.g.visible,k=GU.enK.value;if(v)M.g.visible=false;GU.enK.value=0;GU.env.value=null;R.setClearColor(0,0);const one=i=>{R.setRenderTarget(this.rt,i);R.clear();R.render(SC,this.cam.children[i])};if(this.want){for(let i=0;i<6;i++)one(i);this.want=this.side=0}else one(--this.side);R.setRenderTarget(null);if(v)M.g.visible=true;GU.env.value=this.rt.texture;GU.enK.value=1}};
// ---- a slash of ink from one place to the next. go() keeps the last picture, just before anything changes. Those who ask for less movement get none of it
const INK={rt:null,st:0,t0:0,n:0,now:()=>performance.now(),
 go(){if(calm||!fr||!RT||this.st==1)return;const w=cv.width,h=cv.height;if(!this.rt)this.rt=new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});if(this.rt.width!=w||this.rt.height!=h)this.rt.setSize(w,h);FX_.it.value=-1;FX_.sT.value=null;pass(fiM,this.rt);R.setRenderTarget(null);FX_.sT.value=this.rt.texture;this.st=1;this.t0=0;this.n=0},
 // getting a place ready can hold everything up, so the clock starts with the first picture after the change, and the new place shows once it is ready and has been drawn a few times
 step(){if(!this.st){FX_.it.value=-1;return}const n=this.now();if(!this.t0)this.t0=n;const t=(n-this.t0)/1e3;if(this.st==1){FX_.i0.value=1e4;if(!(G.st=='menu'&&$('go').disabled&&t<8)&&!WARM&&++this.n>3&&t>INK_OUT+.06){this.st=2;FX_.i0.value=t}}
  if(this.st==2&&t>=FX_.i0.value+INK_IN){this.st=0;FX_.it.value=-1;FX_.sT.value=null;this.rt.dispose();this.rt=null;return}FX_.it.value=t}};
