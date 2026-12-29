// ---- Ring Road's stored light, scanned surfaces, rooms and wet road. Loaded only when somebody is there; until then the plain look stands in.
const RLV_=`
#ifdef RL
attribute vec2 lm;attribute vec4 vl,qd;varying vec2 vlm;varying vec4 vvl,vqd;uniform float cap,zc;uniform vec2 mp;
#endif
`,RLV2_=`
#ifdef RL
vlm=lm;vvl=vl;vqd=qd/500.;if(abs(cap)>.5){p=position;p.x+=sx;f=p;vf=vec3(0.,0.,-cap);w=p;gl_Position=vec4((p.x-mp.x)/mp.y*2.-1.,p.y/27.*2.-1.,(cap*(p.z-zc)-5.6)/16.*2.-1.,1.);}
#endif
`,RLF_=`
#ifdef RL
varying vec2 vlm;varying vec4 vvl,vqd;uniform float cap,zc,lh,jt;uniform sampler2D lA,lG,tR,tP,tM,tC,cpT;
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
// what the street looks like in a mirror: both rows of houses stand ready as pictures, with how far off each spot is
vec3 rfl(vec3 p,vec3 r,float ro,float jn){if(abs(r.z)<.02)r.z=r.z<0.?-.02:.02;float s=sign(r.z),t0=max((s*5.7-p.z)/r.z,.12),t1=(s*18.-p.z)/r.z;if(t1<=.1)return vec3(0.);float tp=t0,t=t0,hit=0.;vec2 q;
 // walk along the ray until it is behind what the picture says stands there, then close in on the spot
 for(int i=0;i<14;i++){float k=min((float(i)+(i>0?jn-.5:0.))/12.5,1.);t=mix(t0,t1,k*k*.6+k*.4);vec3 o=p+r*t;if(o.y>26.)break;q=vec2((o.x-mp.x)/mp.y,clamp(o.y/27.,.006,.99)*.5+(s<0.?.5:0.));float dz=s*o.z-texture2DLodEXT(cpT,q,0.).a;if(dz>=-.05&&dz<abs(r.z)*(t-tp)+2.4){hit=1.;break;}tp=t;}
 if(hit<.5)return vec3(0.);for(int i=0;i<5;i++){float m=.5*(tp+t);vec3 o=p+r*m;q=vec2((o.x-mp.x)/mp.y,clamp(o.y/27.,.006,.99)*.5+(s<0.?.5:0.));if(s*o.z>=texture2DLodEXT(cpT,q,0.).a-.05)t=m;else tp=m;}
 vec3 o=p+r*t;float l=clamp(log2(1.+ro*t*2.6+t*.05),0.,5.),e=.7*exp2(l)/256.;float y=clamp(o.y/27.,e,1.-e);vec3 k=vec3(0.);// a rough road draws every light out into a streak
 float sp=ro*(.35+.09*t)*.06;for(int i=0;i<5;i++){float g=float(i)-2.;k+=min(texture2DLodEXT(cpT,vec2((o.x-mp.x)/mp.y,clamp(y+g*sp,e,1.-e)*.5+(s<0.?.5:0.)),l).rgb,vec3(6.))*(i==2?.30:i==1||i==3?.22:.13);}
 return k*smoothstep(27.,20.,o.y)*exp(-t*.010);}
// a room behind the glass. h, v: place in the window, S: its size, d: way of the look (across, up, in)
vec3 room(vec2 h,vec2 S,vec3 d,vec3 id,vec3 tint){float a=h1(id),b=h1(id+3.1),c2=h1(id+7.7);float W=max(S.x*.5+.35,1.25),F=-1.35,C=1.2,D=2.3+b*2.2;vec3 p=vec3(h,0.);d.z=max(d.z,.03);float tz=D/d.z,tx=((d.x>0.?W:-W)-h.x)/(abs(d.x)<1e-4?1e-4:d.x),ty=((d.y>0.?C:F)-h.y)/(abs(d.y)<1e-4?1e-4:d.y),t=min(tz,min(tx,ty));vec3 q=p+d*t;vec3 k;vec3 wall=mix(vec3(.62,.58,.54),mix(vec3(.75,.5,.4),vec3(.4,.55,.6),b),.5);
 float lamp=exp(-1.1*length(q-vec3((a-.5)*W,C-.15,D*.5)));
 if(t==ty){if(d.y>0.){vec2 e=abs(q.xz-vec2((a-.5)*W*.6,D*.5));k=vec3(.55)+4.5*step(e.x,.62)*step(e.y,.13);}else k=mix(vec3(.30,.22,.16),vec3(.25,.27,.30),step(.5,c2))*(.55+.2*step(.5,fract(q.x*2.5)));}
 else{k=wall*(.55+.45*smoothstep(F,C,q.y));vec2 g=t==tz?q.xy:vec2(q.z-1.,q.y);
  if(c2<.45){vec2 r=vec2(g.x*2.2,(g.y-F)*3.1),i=floor(r),e=fract(r);float n=h1(vec3(i,a*9.));if(r.y<5.5)k*=e.y<.12?.35:e.x<.15+n*.3?.4:mix(.35,1.5,n);k=r.y<5.5&&e.y>.12?mix(k,k*(.5+vec3(h1(vec3(i,1.)),h1(vec3(i,2.)),h1(vec3(i,3.)))),.8):k;}
  else if(c2<.8){vec2 e=abs(g-vec2((b-.5)*W,.15));if(e.x<.62&&e.y<.42)k=e.x>.56||e.y>.36?vec3(.08):mix(vec3(.2,.5,.7),vec3(.9,.45,.3),h1(vec3(floor(g*4.),a)))*1.3;}
  if(q.y<F+.75+.2*b&&t==tz)k=vec3(.20,.13,.11)*(1.+b);}
 k*=.38+2.3*lamp;
 if(a>.62){float tp=(D*.55)/d.z;vec2 o=h+d.xy*tp-vec2((b-.5)*W*1.1,0.);float hd=length((o-vec2(0.,.28))*vec2(1.,.82))-.13,bd=max(abs(o.x)-.25+.10*smoothstep(-.1,.12,o.y),o.y-.10);if(tp<t&&min(hd,bd)<0.)k*=.10;}
 float bl=h1(id+1.7);if(bl>.70){float cut=mix(-1.3,.7,fract(bl*17.)),y=h.y/S.y*2.;if(y>cut){float sl=smoothstep(.2,.45,abs(fract(h.y*13.)-.5));k=mix(k,vec3(.72,.66,.58)*(.42+.58*sl),.86);}}
 return k*tint;}
#endif
`,RLF2_=`
#ifdef RL
 if(f.y>-.6){vec3 Vf=normalize(vf);float zr=f.z-zc,G_=step(.5,gnd),wl=1.-G_;vec3 T1=abs(N.y)>.6?vec3(1.,0.,0.):abs(N.x)>abs(N.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),T2=abs(N.y)>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);
 float lx=abs(mod(f.x-mp.x,mp.y/6.)-mp.y/12.),road=smoothstep(4.52,4.40,abs(zr))*smoothstep(13.3,13.5,lx),bg=smoothstep(.35,1.5,min(vqd.z,vqd.w));
 vec3 a1=texture2D(tR,f.xz*.31).rgb,a2=texture2D(tP,f.xz*.34).rgb,a3=texture2D(tM,q*.27).rgb,a4=texture2D(tC,q*.46).rgb;float kd=step(.60,fract(dot(c,vec3(917.,473.,231.))));vec3 tx=G_>.5?mix(a2,a1,road):mix(a3,a4,kd*step(abs(N.y),.5));tx=mix(vec3(.5,.5,.431),tx,G_>.5?1.:bg);float lum=tx.b/.431;
 al=G_>.5?pow(texture2D(map,vec2(mu.x,1.-mu.y)).rgb,vec3(2.2)):c;al*=mix(1.,lum,G_>.5?.95:.9)*(.72+.5*gr);if(wl>.5)al*=mix(.60,1.,smoothstep(.0,1.5,f.y+gr*.8));
 vec3 bm=(tx.r-.5)*T1+(tx.g-.5)*T2;float fd=clamp(1.-t*.012,.15,1.);
 vec4 L=vec4(vvl);if(G_>.5){vec2 u2=vec2(mu.x,clamp(mu.y,.005,.995)*.5);L=vec4(texture2D(lG,vec2(u2.x,u2.y)).rgb,texture2D(lG,vec2(u2.x,u2.y+.5)).r);}else if(vlm.x<65000.){vec2 u2=vlm/32./vec2(2048.,lh*2.);L=vec4(texture2D(lA,u2).rgb,texture2D(lA,u2+vec2(0.,.5)).r);}L*=L;
 vec3 E=L.rgb*4.*mix(12.,8.5,day)+vec3(.93,1.,1.12)*L.a*.7*mix(.7,9.,day);
 // puddles where the ground dips
 float pn=texture2D(NZ,f.xz*.033).r*.8+texture2D(NZ,f.xz*.11+.4).g*.2,pud=G_*smoothstep(.49,.63,pn+(.5-lum*.5)*.10),ro=G_>.5?mix(mix(.34,.20,road),.012,pud):mix(.5,.30,smoothstep(1.2,.7,lum));al*=1.-.62*pud;al*=G_>.5?.78:1.;
 vec3 M=normalize(N+bm*mix(G_>.5?.42:1.7,.03,pud)*fd);
 vec3 k=al*E*1.35*clamp(1.+dot(bm,G_>.5?vec3(.5,0.,.35):vec3(.2,1.1,.2))*2.2,.2,2.);
 float n1=fract(52.9829189*fract(dot(gl_FragCoord.xy+jt*5.588,vec2(.06711056,.00583715)))),n2=fract(n1*7.31+jt*.618);
 vec3 rn=(n1-.5)*T1+(n2-.5)*T2;bool win=false,gls=false;
 if(wl>.5&&abs(N.y)<.3){float mn=min(vqd.z,vqd.w);win=g>.38&&g<2.05&&mn>.62&&vqd.z*vqd.w<14.;gls=g==0.&&mn>.45&&c.b>c.r*1.9&&c.b<.05&&c.r<.02;}
 if(win||gls){bool sx_=abs(N.x)>.6;vec2 hh=sx_?vqd.yx:vqd.xy,S=sx_?vqd.wz:vqd.zw;vec3 ce=f;ce.y-=hh.y;if(sx_)ce.z-=hh.x;else ce.x-=hh.x;vec3 id=floor(ce*3.+.5);vec3 d=vec3(sx_?-Vf.z:-Vf.x,-Vf.y,abs(dot(Vf,N)));vec3 rm=t<110.||abs(cap)>.5?room(hh,S,d,mod(id,97.),win?mix(c,vec3(dot(c,vec3(.3,.6,.1))),.15)*min(g,1.5)*mix(.86,.66,day):vec3(.030,.040,.055)):c*g*.8;
  float mu_=step(abs(hh.x),.035)*step(1.25,S.x);rm*=1.-.9*mu_;k=rm*(1.-.12*gr);ro=.015;M=normalize(N+((texture2D(NZ,q*.23).r-.5)*T1+(texture2D(NZ,q*.21+.3).g-.5)*T2)*.05);}
 else if(g>8.)k+=c*mix(.35,3.,day);
 else if(g>5.){vec2 s=abs(N.x)>.6?f.zy:f.xy;float row=floor(s.y*2.2-tm*.55),h=fract(sin(row*17.3+floor(f.x*.3))*91.7),b=step(fract(s.x*.8+h),.30+.6*h)*step(.18,fract(s.y*2.2-tm*.55));k=mix(c,vec3(1.),.25*b)*(.30+2.7*b)*(.92+.08*sin(tm*31.+f.x))*(.75+.25*step(.25,fract(s.y*17.)));}
 else if(g>0.)k+=c*g*mix(1.25,1.,day);
 if(abs(cap)>.5){gl_FragColor=vec4(min(k,vec3(8.)),abs(zr));return;}
 {vec3 mm=normalize(M+rn*ro*.05);float cs=max(dot(Vf,mm),0.),fr=.04+.96*pow(1.-cs,5.);vec3 r=reflect(-Vf,mm);if(G_>.5)r.y=abs(r.y);float w=win||gls?fr*1.1+.02:G_>.5?mix(fr*1.5*(1.-ro)+.035,fr*1.45+.10,pud):N.y>.6?0.:fr*.6*(1.-ro)+.02*bg;
  if(w>.004&&g<5.){vec3 R=rfl(vec3(f.x,f.y,zr),r,ro,n1);if(r.y>.03){float hx=(f.x+r.x/r.y*max(26.-f.y,1.))/18.85,hz_=zr+r.z/r.y*max(26.-f.y,1.);R+=vec3(.85,.95,1.1)*smoothstep(.05+ro*.25,.0,abs(fract(hx)-.5))*smoothstep(16.,6.,abs(hz_))*mix(.35,2.6,day)/(1.+ro*5.);}R+=mix(vec3(.010,.014,.026),vec3(.05,.065,.085),day);k=k*(1.-min(w,.9))+R*w*mix(1.15,1.,day);}}
 // haze that takes the colour of the lights round it
 vec3 hz=mix(vec3(.010,.012,.028),vec3(.10,.135,.18),day),vo=vec3(0.);float te=min(t,64.);for(int i=0;i<5;i++){float s=(float(i)+n1)/5.*te;vec3 o=vec3(f.x,f.y,zr)+Vf*(t-s);vec2 m2=vec2((o.x-mp.x)/mp.y,1.-clamp((o.z+22.)/44.,.02,.98));vo+=texture2DLodEXT(pool,m2,2.5).rgb*exp(-max(o.y,0.)*.16);}
 float fg=1.-exp(-t*.0042);k=mix(k,hz,fg)+vo/5.*te*mix(.0052,.0036,day);gl_FragColor=vec4(k,1.);return;}
#endif
`;
const RLS={d:null,st:0,mesh:null,gnd:null,rt:null,cd:-9,t:0,U:null};
function ringLight(mesh,gnd){RLS.mesh=mesh;RLS.gnd=gnd;RLS.cd=-9;if(RLS.d){ringLit();return}if(RLS.st)return;RLS.st=1;const s=document.createElement('script');s.src='ringlight.js';s.onload=()=>{s.remove();ringDecode().catch(e=>{RLS.st=0;console.warn(e)})};s.onerror=()=>{RLS.st=0};document.head.append(s)}
// let go of it all once you live somewhere else: it is about 200 MB, and phones close pages that grow too big
function ringFree(){if(NMATr_)for(const q of['map','pool']){const t=NMATr_.uniforms[q].value;if(t)t.dispose()}const D=RLS.d;if(!D)return;for(const t of[D.a,D.g,...D.s])t.dispose();if(RLS.rt)RLS.rt.dispose();Object.assign(RLS,{d:null,st:0,mesh:null,gnd:null,rt:null,on:null,U:null})}
async function ringDecode(){const D=window.RLX;window.RLX=null;const im=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),tx=(i,rep)=>{const t=new T.Texture(i);t.flipY=false;t.generateMipmaps=!!rep;t.minFilter=rep?T.LinearMipmapLinearFilter:T.LinearFilter;t.wrapS=T.RepeatWrapping;t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=rep?8:1;t.needsUpdate=true;return t};
 const[a,g,c,...s]=await Promise.all([D.a,D.g,D.c,...D.t].map(im)),W=1024,k=document.createElement('canvas');k.width=W;k.height=D.ch*2;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const p=x.getImageData(0,0,W,D.ch*2).data,v=new Uint8Array(D.nc*4),o=W*D.ch*4;for(let i=0;i<D.nc;i++){const j=i*4;v[j]=p[j];v[j+1]=p[j+1];v[j+2]=p[j+2];v[j+3]=p[o+j]}
 RLS.d={v,n:D.n,nc:D.nc,a:tx(a),g:tx(g),s:s.map(i=>tx(i,1)),lh:a.height/2};if(isRing()&&RLS.mesh)ringLit()}
function ringLit(){const D=RLS.d,G_=RLS.mesh.geometry,A=G_.attributes,P=A.position.array,N=A.normal.array,n=A.position.count;if(n!=D.n){console.warn('stored light does not fit',n,D.n);return}
 if(!D.lm){const k=ringPack(P,N,n);D.lm=new Uint16Array(n*2);D.vl=new Uint8Array(n*4);D.qd=new Int16Array(n*4);for(let i=0;i<n*2;i++)D.lm[i]=k.lm[i]<0?65535:Math.round(k.lm[i]*32);for(let i=0;i<n*4;i++)D.qd[i]=Math.max(-32000,Math.min(32000,Math.round(k.qd[i]*500)));let c=0;const cp=(i,j)=>{for(let q=0;q<4;q++)D.vl[i*4+q]=D.v[j*4+q]};for(let i=0;i<n;){if(k.qd[i*4+2]>0){if(k.lm[i*2]<0){cp(i,c);cp(i+1,c+1);cp(i+2,c+2);cp(i+3,c);cp(i+4,c+2);cp(i+5,c+3);c+=4}i+=6}else{cp(i,c);cp(i+1,c+1);cp(i+2,c+2);c+=3;i+=3}}if(c!=D.nc)console.warn('light corners',c,D.nc);D.v=null}
 G_.setAttribute('lm',new T.BufferAttribute(D.lm,2));G_.setAttribute('vl',new T.BufferAttribute(D.vl,4,true));G_.setAttribute('qd',new T.BufferAttribute(D.qd,4));
 if(!RLS.rt){const r=new T.WebGLRenderTarget(4096,512,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,wrapS:T.RepeatWrapping});RLS.rt=r;RLS.sc=new T.Scene();RLS.cm=new T.Camera()}
 const u=RLS.U=RLS.U||{lA:{value:D.a},lG:{value:D.g},tR:{value:D.s[0]},tP:{value:D.s[1]},tM:{value:D.s[2]},tC:{value:D.s[3]},cpT:{value:RLS.rt.texture},cap:{value:0},zc:{value:NZr_},lh:{value:D.lh},jt:{value:0}};
 for(const m of[RLS.mesh.material,RLS.gnd.material]){Object.assign(m.uniforms,u);m.defines.RL=1;m.needsUpdate=true}RLS.cd=-9;RLS.on=RLS.mesh}
// photograph both rows of houses, for the wet road and the windows
function ringCap(){if(RLS.on!=RLS.mesh||!RLS.mesh||Math.abs(RLS.cd-NDAYr_)<.03)return;RLS.cd=NDAYr_;const u=RLS.U,m=RLS.mesh,p=m.parent,sx=m.material.uniforms.sx,r=RLS.rt,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha();u.cpT.value=null;RLS.sc.add(m);ren.setRenderTarget(r);r.viewport.set(0,0,4096,512);r.scissorTest=false;ren.setRenderTarget(r);ren.setClearColor(0x000000,1);ren.clear();r.texture.generateMipmaps=false;for(const s of[1,-1]){r.viewport.set(0,s>0?0:256,4096,256);r.scissor.set(0,s>0?0:256,4096,256);r.scissorTest=true;ren.setRenderTarget(r);u.cap.value=s;for(const o of[0,-NCr_]){sx.value=o;r.texture.generateMipmaps=s<0&&o!=0;ren.render(RLS.sc,RLS.cm)}}
 u.cap.value=0;sx.value=0;r.scissorTest=false;r.viewport.set(0,0,4096,512);ren.setRenderTarget(null);ren.setClearColor(cc,ca);u.cpT.value=r.texture;p.add(m)}
