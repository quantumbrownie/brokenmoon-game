// ---------------- inside the ship: the galley, the engine room and the cockpit. Built in metres in galley_geo.js, engine_geo.js and cockpit_geo.js, shown GSC times as big to match the crew ----------------
// The light was worked out beforehand (sh/galley/) and comes in galleylight.js and enginelight.js, loaded the first time somebody steps in, and cockpitlight.js, loaded the first time somebody climbs the ladder.
// The cockpit is the deck above, and sits right over the ladder, so you can see through the open hatch from either side. The deck you're on is always drawn at floor height; the other moves to fit.
const GSC=1.36,GLS={g:null,wait:null,m:null,cube:null,fog:null,door:0,eng:null,ck:null,deck:0};// eng: the engine room, once it has loaded; door: how far open the door to it is; ck: the cockpit, once it has loaded; deck: 1 while you're up there
const galVS_=`attribute vec2 lm,kg;varying vec3 f,n,c;varying vec2 q,l;varying vec2 k;void main(){f=position;n=normal;c=color;q=uv;l=lm;k=kg;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const galFS_=`precision highp float;varying vec3 f,n,c;varying vec2 q,l,k;uniform sampler2D lA,lD,tP,tW,NZ;
#ifdef FIRE
uniform sampler2D lF;
#endif
uniform samplerCube cb;uniform vec3 cp,sd,bh,bc,up;uniform vec4 rw;uniform float lm_,on,tm,pu,dr;
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
// what a shiny thing sees: the room, photographed once from the middle, put back where its walls really are
vec3 see(vec3 p,vec3 r,float ro){vec3 a=abs((bh*sign(r)-(p-bc))/(abs(r)+1e-4));float t=min(a.x,min(a.y,a.z));return textureLod(cb,p+r*t-vec3(0.,1.45,bc.z),ro*6.).rgb;}
// the view outside: stars, and the edge of a blue world
#ifdef COCKPIT
// the broken moon: one ball split down a ragged line, its halves drifting apart, with the crumbs between them
vec4 moon(vec3 d){vec3 m=normalize(vec3(.03,.055,-.99)),x=normalize(cross(vec3(.25,1.,0.),m)),y=cross(m,x);float z=dot(d,m);if(z<.5)return vec4(0.);vec2 p=vec2(dot(d,x),dot(d,y))/z;const float R=.145;vec3 sn=normalize(vec3(.58,.36,.73));vec4 o=vec4(0.);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 q=p-vec2(s*.030,s*.012);float a=s*(.03+s*.07);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;float j=(texture2D(NZ,vec2(q.y*.9,.3)).r-.5)*.12+(texture2D(NZ,vec2(q.y*4.,.7)).g-.5)*.03+q.y*.18,e=s*(q.x-j),l=length(q);if(l>R+.004||e<(i==0?-.017:0.))continue;
  float zz=sqrt(max(R*R-l*l,0.))/R;vec3 n=vec3(q/R,zz);vec2 w=q*(1.3-.3*zz)/max(R,.01);float g=texture2D(NZ,w*.16+.2).r*.6+texture2D(NZ,w*.5).g*.4;vec2 b=vec2(texture2D(NZ,w*.5+vec2(.012,0.)).g,texture2D(NZ,w*.5+vec2(0.,.012)).g)-texture2D(NZ,w*.5).g;n=normalize(n-vec3(b*2.2,0.));
  vec3 c=mix(vec3(.30,.29,.30),vec3(.86,.83,.78),smoothstep(.36,.62,g))*(max(dot(n,sn),0.)*1.9+.035);
  if(e<0.)c=mix(vec3(.030,.022,.024),vec3(.15,.095,.08),texture2D(NZ,q*7.).r*.7+texture2D(NZ,q*vec2(2.,19.)).g*.5)*(1.+e*26.)+vec3(.9,.26,.06)*.35*smoothstep(.60,.80,texture2D(NZ,q*2.6+.4).r);// the raw inside, still warm in places
  o=mix(o,vec4(c,1.),smoothstep(R+.003,R-.002,l));}
 vec2 g=p*60.,id=floor(g);float h=h1(vec3(id,4.)),band=exp(-pow((p.x-p.y*.18)/.034,2.))*smoothstep(.30,.14,abs(p.y))+.05*smoothstep(.45,.15,length(p));vec2 k=fract(g)-.5-(vec2(h1(vec3(id,5.)),h1(vec3(id,6.)))-.5)*.5;float z2=.10+.20*h1(vec3(id,7.));if(h<band*.75){float v=length(k*vec2(1.,1.3));o=mix(o,vec4(vec3(.62,.59,.55)*(.12+1.3*max(dot(normalize(vec3(k/z2,.6)),sn),0.)),1.),smoothstep(z2,z2*.75,v));}
 return o;}
#endif
vec3 sky(vec3 d){
#ifdef COCKPIT
float a=dot(d,normalize(vec3(.62,-.95,-.20)));
#elif defined(FIRE)
float a=dot(d,normalize(vec3(.50,-.62,-.60)));
#else
float a=dot(d,normalize(vec3(.42,-.90,-.18)));
#endif
vec3 k=vec3(.006,.010,.026)+vec3(.05,.06,.12)*pow(texture2D(NZ,d.xy*.31+d.z*.2).r,3.);
 vec2 g2=vec2(d.x+d.z*.6,d.z-d.y*.4)*(1.6-a);float cl=texture2D(NZ,g2*.55).r*.65+texture2D(NZ,g2*1.7+.3).g*.35;vec3 w=mix(vec3(.05,.22,.62),vec3(.95,1.,1.05),smoothstep(.46,.68,cl))*(.35+1.5*smoothstep(.40,.95,a));
 
#ifdef COCKPIT
w=mix(vec3(.05,.22,.62),vec3(.95,1.,1.05),smoothstep(.50,.78,cl*.8+texture2D(NZ,g2*5.).g*.2))*(.35+1.5*smoothstep(.40,.95,a))*.62;
#endif
k+=vec3(.10,.32,.85)*exp(-max(.42-a,0.)*16.)*1.3;k=mix(k,w,smoothstep(.415,.425,a));k+=vec3(.4,.75,1.2)*exp(-pow((a-.425)/.016,2.));
 if(a<.415)for(int i=0;i<2;i++){float s=i==0?38.:80.;vec3 g=d*s,id=floor(g);float h=h1(id);vec3 o=fract(g)-.5-(vec3(h1(id+1.),h1(id+2.),h1(id+3.))-.5)*.6;k+=step(i==0?.93:.90,h)*smoothstep(i==0?.12:.17,.0,length(o))*mix(vec3(.7,.85,1.),vec3(1.,.85,.65),h1(id+5.))*(i==0?3.2:1.2);}
#ifdef COCKPIT
vec4 m=moon(d);k=mix(k,m.rgb,m.a);
#endif
return k;}
void main(){vec3 N=normalize(n),V=cp-f;float t=length(V);V/=t;if(!gl_FrontFacing&&k.x!=5.)N=-N;
 float K=floor(k.x+.5);
 if(K==6.){gl_FragColor=vec4(c*k.y*(k.y>8.?1.4:1.),1.);return;}
 // the open hatch between the galley and the cockpit: a round hole through ceiling and floor
#ifdef GALLEY
if(K==8.&&f.y>2.4&&distance(f.xz,up.xy)<up.z)discard;
#endif
#ifdef COCKPIT
if(K==3.&&distance(f.xz,vec2(0.,2.75))<up.z)discard;
#endif
 vec3 L=texture2D(lA,l).rgb;L*=L*lm_;
#ifdef FIRE
L*=1.+texture2D(lF,l).r*(pu-1.);
#endif
vec3 D=texture2D(lD,l*vec2(1.,1.)).rgb*2.-1.;float dl=length(D);D/=max(dl,1e-3);
 if(K==7.){vec3 d=refract(-V,N,.97);vec3 s=sky(normalize(d));float fr=.03+.6*pow(1.-max(dot(V,N),0.),5.);if(on>.5)s=mix(s,see(f,reflect(-V,N),.05),fr);gl_FragColor=vec4(s,1.);return;}
 // directions along the surface, for bumps
 vec3 dx=dFdx(f),dy=dFdy(f);vec2 ux=dFdx(q),uy=dFdy(q);float dt=ux.x*uy.y-uy.x*ux.y;vec3 T1=(dx*uy.y-dy*ux.y)*sign(dt),T2=(dy*ux.x-dx*uy.x)*sign(dt);T1/=max(length(T1),1e-8);T2/=max(length(T2),1e-8);
 float fw=max(length(ux),length(uy));vec2 bm=vec2(0.);vec3 al=c,F0=vec3(.04);float ro=.5,oc=1.,met=0.;
 if(K==0.||K==8.){// paint over steel: scuffed, chipped, a little rust
  vec2 u=K==8.?(abs(n.z)>.7?vec2(f.x,-f.y):vec2(q.y,-q.x))*.62:q*.9;vec4 p=texture2D(tP,u);float e=.004;vec2 g=vec2(texture2D(tP,u+vec2(e,0.)).b,texture2D(tP,u+vec2(0.,e)).b)-p.b;if(K==8.)g=vec2(-g.y,g.x);bm-=g*1.3*smoothstep(.02,.003,fw);
  float big=texture2D(NZ,q*.13).r,wr=K==8.?1.:.8;al*=mix(1.,p.r*2.,.85)*mix(.86,1.10,big);float low=K==8.?smoothstep(.55,.0,f.y):0.;float ru=clamp(p.g*wr*(.75+.6*low),0.,1.);al=mix(al,vec3(.17,.075,.035)*(.6+p.r),ru);al*=1.-.30*low*texture2D(NZ,q*.7).g;ro=mix(.42,.8,ru)+(.5-p.r)*.3;
  if(K==8.){float w=abs(fract(f.z/1.1+.5)-.5)*1.1;if(abs(N.z)<.7){// seams beside each hoop, with rivets
    vec2 r=vec2((fract(q.x/.12)-.5)*.12,abs(w-.095));float d=length(r),s=smoothstep(.0135,.011,d),aa=clamp(.02/max(fw,1e-4)-.6,0.,1.);bm+=vec2(r.x,(w-.095)*sign(fract(f.z/1.1+.5)-.5))*s*70.*aa;oc*=1.-.40*smoothstep(.024,.012,d)*(1.-s)*aa;al*=mix(1.,.82+.3*p.r,s*aa);float sm=smoothstep(.0,.0035+fw,abs(w-.135));oc*=mix(.45,1.,mix(1.,sm,clamp(.006/fw,0.,1.)));}}
 }else if(K==1.){float b=texture2D(tW,q*vec2(1.6,.8)).g*2.,m=texture2D(NZ,q*1.3).r;met=1.;F0=c*mix(.8,1.12,b*.5);al=c*.22;ro=.26+.22*m+(b-1.)*.4;bm+=vec2(0.,(b-1.)*.25)*smoothstep(.01,.002,fw);}
 else if(K==2.){vec2 u=(k.y>.5?q.yx:q);float g=texture2D(tW,u*vec2(.55,1.1)).r*2.,g2=texture2D(tW,u*vec2(1.7,3.1)+.3).r*2.,m=texture2D(NZ,u*vec2(.5,1.7)).r;al*=mix(1.,g,.95)*mix(1.,g2,.35)*mix(.78,1.12,m);al=mix(al,al*vec3(.45,.40,.38),smoothstep(.62,.85,texture2D(NZ,q*2.3+.2).g)*.5);ro=.50-.12*(g-1.);bm+=vec2(0.,(g-1.)*.5)*smoothstep(.01,.002,fw);}
 else if(K==3.){// ribbed deck, polished down the middle by boots
  float p=.052,x=f.x/p,e=(fract(x)-.5)*2.,a=clamp(p*.30/max(length(vec2(dFdx(f.x),dFdy(f.x))),1e-5)-.35,0.,1.);float s=smoothstep(.95,.62,abs(e));vec4 w=texture2D(tW,f.xz*.7);float wr=exp(-f.x*f.x*1.7)*(.55+.45*texture2D(NZ,f.xz*.6).r);vec4 pt=texture2D(tP,f.xz*.5+.2);
  bm=vec2(0.);vec3 b=vec3(sign(e)*smoothstep(.62,.80,abs(e))*smoothstep(1.,.86,abs(e))*.9*a,0.,0.);N=normalize(N+b);oc*=mix(.72,mix(.30,1.,s),a);al=mix(c*.75,vec3(.27,.275,.285),wr*.6*mix(1.,s,a))*mix(1.,w.b*2.,.8)*(.8+.4*pt.r);float gr=smoothstep(.45,.8,texture2D(NZ,f.xz*1.1+.6).r);al*=1.-.35*gr;F0=vec3(mix(.05,.34,wr*mix(.6,s,a)));ro=mix(.52,.30,wr)+.14*gr+(w.b-.5)*.3;T1=vec3(1.,0.,0.);T2=vec3(0.,0.,1.);}
 else if(K==4.){vec4 w=texture2D(tW,q*.9),p=texture2D(tP,q*.7+.5);al*=mix(1.,w.b*2.,.9)*(.72+.56*p.r);F0=vec3(.16);ro=.34+.25*texture2D(NZ,q*1.7).r+(w.b-.5)*.5;}
 else{al*=.88+.24*texture2D(NZ,q*3.).r;ro=.8;}
 vec3 M=normalize(N+T1*bm.x+T2*bm.y);
 // stored light, turned a little by the bumps
 float a0=max(dot(N,D),0.)*dl+.25,a1=max(dot(M,D),0.)*dl+.25;vec3 E=L*clamp(a1/a0,.3,2.2)*oc;
#ifdef GALLEY
if(dr>0.&&f.z<-3.4){vec3 q=vec3(.2,1.2,-6.3)-f;float d2=dot(q,q);E+=vec3(1.,.50,.19)*pu*dr*1.5*max(dot(M,q)/sqrt(d2)+.1,0.)/(d2+.3);}
#endif
vec3 o=al*E*(1.-met*.4);
 if(on>.5){vec3 r=reflect(-V,M);float fr=pow(1.-max(dot(V,M),0.),5.);vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*fr;float so=clamp(dot(L,vec3(.4,.5,.1))*2.2+.12,0.,1.)*oc;vec3 R=min(see(f,r,ro),vec3(9.));o+=F*R*so*(1.-.4*ro);
  // the main light, as a highlight
  vec3 h=normalize(V+D);float a=ro*ro+.02,nh=max(dot(M,h),0.),d=nh*nh*(a*a-1.)+1.;o+=F*L*dl*min(a*a/(3.14159*d*d),14.)*.16*max(dot(M,D),0.)*oc;
#ifdef GALLEY
  // sunshine hanging in the air under the roof window
  vec3 v=-V;vec2 s=sd.xz/sd.y;vec2 A=(cp.xz-rw.xz+s*(rw.w-cp.y))/vec2(.46,.70),B=(v.xz-s*v.y)/vec2(.46,.70);float qa=dot(B,B),qb=dot(A,B),qc=dot(A,A)-1.,ds=qb*qb-qa*qc;if(ds>0.){ds=sqrt(ds);float t0=max((-qb-ds)/qa,0.),t1=min((-qb+ds)/qa,t);o+=vec3(1.,.96,.88)*max(t1-t0,0.)*.030;}
#endif
 }
 gl_FragColor=vec4(o,1.);}`;
// one room's surfaces. Its sliding door is a second mesh over the same points, so it can move
function shipMesh(G,Q,half,mid,kind){const g=new T.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),s));A('position',G.P,3);A('normal',G.N,3);A('color',G.C,3);A('uv',G.UV,2);A('lm',G.LM,2);A('kg',G.K,2);
 const s=GLR.sun,l=Math.hypot(...s),N=v=>({value:v}),[a,n]=Q.door,mt=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,defines:{[kind]:1},uniforms:{lA:N(null),lD:N(null),lF:N(null),tP:N(null),tW:N(null),NZ:N(NZ),cb:N(null),cp:N(v3()),sd:N(v3(s[0]/l,s[1]/l,s[2]/l)),rw:N(new T.Vector4(GLR.roof[0],0,GLR.roof[2],GLR.roof[1])),bh:N(half),bc:N(mid),up:N(v3(...GLR.up)),lm_:N(12),on:N(0),tm:U.tm,pu:N(1),dr:N(0)},vertexShader:galVS_,fragmentShader:galFS_}),
  part=(g,ix)=>{g.setIndex(new T.BufferAttribute(new Uint32Array(ix),1));const m=new T.Mesh(g,mt);m.frustumCulled=false;m.layers.set(1);return m},d=new T.BufferGeometry();for(const k in g.attributes)d.setAttribute(k,g.attributes[k]);
 const m=part(g,G.I.slice(0,a).concat(G.I.slice(a+n)));m.dr=part(d,G.I.slice(a,a+n));return m}
// words and pictures in the frames
function shipSign(g,[x,y,z],W,H,ry,b,w,h,dr,rx=0){const c=document.createElement('canvas');c.width=w;c.height=h;dr(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(W,H),new T.ShaderMaterial({uniforms:{t:{value:t},b:{value:b}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float b;void main(){vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(c*c*vec3(1.,.82,.62)*b,1.);}'}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.layers.set(1);g.add(m)}
const signF=(q,s,w=600)=>q.font=`${w} ${s}px Inter,system-ui,sans-serif`;
function galSigns(g){const f=signF,put=(k,w,h,dr)=>{const[x,y,W,H,z]=GLR.frames[k];shipSign(g,[x,y,z+(z>0?-.030:.001)],W,H,z>0?PI:0,k=='up'?1.2:k=='d'?.55:.42,w,h,dr)};
 put('d',512,400,(q,w,h)=>{q.fillStyle='#1d2622';q.fillRect(0,0,w,h);q.fillStyle='#e8e4d6';f(q,44);q.fillText('Soup rota',34,66);f(q,29,500);[['Mon','Moss'],['Tue','Moss'],['Wed','Moss (Barty swapped)'],['Thu','Ishaan'],['Fri','Finch, supervised'],['Sat','Moss']].forEach(([a,b],i)=>{q.globalAlpha=.75;q.fillText(a,34,122+i*43);q.globalAlpha=1;q.fillText(b,120,122+i*43)})});
 put('up',420,136,(q,w,h)=>{q.fillStyle='#e8e2d2';q.fillRect(0,0,w,h);q.fillStyle='#a92a24';q.textAlign='center';q.textBaseline='middle';f(q,66,700);q.fillText('↑ Cockpit',w/2,h/2+4)});
 put('c',320,140,(q,w,h)=>{q.fillStyle='#d9d3c2';q.fillRect(0,0,w,h);q.fillStyle='#2f4a6c';q.textAlign='center';f(q,52);q.fillText('Longshore',w/2,68);f(q,25,500);q.fillStyle='#a92a24';q.fillText('mind your head',w/2,108)});
 put('a',300,190,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b2540');g.addColorStop(1,'#c9784a');q.fillStyle=g;q.fillRect(0,0,w,h);q.fillStyle='#e8dcc0';q.beginPath();q.arc(205,70,34,0,7);q.fill();q.fillStyle=g;q.beginPath();q.moveTo(196,20);q.lineTo(212,66);q.lineTo(200,84);q.lineTo(216,120);q.lineTo(190,120);q.closePath();q.fill();q.fillStyle='#141a26';q.beginPath();q.moveTo(0,190);q.lineTo(0,150);q.lineTo(90,120);q.lineTo(170,160);q.lineTo(300,130);q.lineTo(300,190);q.fill()});
 put('b',250,316,(q,w,h)=>{q.fillStyle='#e4dcc6';q.fillRect(0,0,w,h);q.strokeStyle='#33475e';q.lineWidth=3;for(const m of[-1,1]){q.beginPath();q.moveTo(w/2+m*34,30);q.lineTo(w/2+m*46,150);q.lineTo(w/2+m*92,190);q.lineTo(w/2+m*88,250);q.lineTo(w/2+m*30,280);q.stroke()}q.beginPath();q.moveTo(w/2-26,90);q.lineTo(w/2,76);q.lineTo(w/2+26,90);q.lineTo(w/2+30,270);q.lineTo(w/2-30,270);q.closePath();q.stroke();q.fillStyle='#a92a24';q.fillRect(w/2-52,120,16,9)})}
function engSigns(g){const F=ENG.frames,f=signF,put=(k,b,w,h,dr)=>{const[x,y,z,W,H,ry]=F[k];shipSign(g,[x,y,z],W,H,ry,b,w,h,dr)};
 put('sign',.5,420,300,(q,w,h)=>{q.fillStyle='#e8e2d2';q.fillRect(0,0,w,h);q.fillStyle='#a92a24';q.fillRect(0,0,w,76);q.fillStyle='#f4efe2';q.textAlign='center';f(q,44);q.fillText('Engine room',w/2,54);q.fillStyle='#26323f';f(q,29,500);['Ears on. Sleeves up.','No soup past this point.','If it goes quiet, run.'].forEach((t,i)=>q.fillText(t,w/2,128+i*48));f(q,21,500);q.fillStyle='#6a7480';q.fillText('Days since last incident: 2',w/2,280)});
 put('note',.6,240,300,(q,w,h)=>{q.fillStyle='#efe2b8';q.fillRect(0,0,w,h);q.fillStyle='#2f4a6c';q.textAlign='center';f(q,31,600);['Iko’s bench.','Touch nothing.','','Yes, Teo,','you.'].forEach((t,i)=>q.fillText(t,w/2,62+i*46))})}
// the reactor's burning face: three sheets of fire at different depths, so it has some depth as you walk past
function engFire(g){const[x,y,z,R]=ENG.heart,m=GLS.fire=new T.Mesh(new T.CircleGeometry(R,64),new T.ShaderMaterial({uniforms:{NZ:{value:NZ},tm:U.tm,cp:{value:v3()},pu:{value:1},c:{value:v3(x,y,z)},R:{value:R}},
 vertexShader:'varying vec3 f;void main(){vec4 w=modelMatrix*vec4(position,1.);f=(w.xyz-vec3('+[HBP.x,HBP.y+WKF,HBP.z].map(v=>v.toFixed(4)).join(',')+'))/'+GSC+';gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`precision highp float;varying vec3 f;uniform sampler2D NZ;uniform float tm,pu,R;uniform vec3 cp,c;
vec3 lay(vec2 p,float s,float t){float r=length(p)/R;vec2 q=p*s;vec2 w=vec2(texture2D(NZ,q*.45+vec2(t*.020,-t*.013)).r,texture2D(NZ,q*.45+vec2(-t*.016,t*.022)+.37).r)-.5;float a=texture2D(NZ,q*.55+w*.55+vec2(0.,t*.012)).r,b=texture2D(NZ,q*1.5+w*.9-vec2(t*.03,0.)).g;
 float v=pow(max(1.-abs(a-.5)*7.,0.),3.)+.45*pow(max(1.-abs(b-.5)*7.,0.),3.);float core=exp(-r*r*16.);return vec3(1.,.27,.045)*(.10+.55*smoothstep(1.1,.2,r))*(.1+a*a*2.6)+vec3(1.,.40,.09)*v*(2.0*smoothstep(1.05,.35,r)+.25)+vec3(1.,.62,.26)*core*(.8+3.4*v);}
void main(){vec3 v=normalize(f-cp);vec2 k=v.zy/max(v.x,.25),p=f.zy-c.zy;vec3 o=lay(p,1.,tm)*.55+lay(p+k*.12,1.35,tm*1.3+9.)*.45+lay(p+k*.26,1.8,tm*.8+31.)*.35;float r=length(p)/R;o*=smoothstep(1.02,.82,r)*.75+.25;gl_FragColor=vec4(o*pu*1.1,1.);}`}));m.position.set(x,y,z);m.rotation.y=-PI/2;m.layers.set(1);m.frustumCulled=false;g.add(m)}
// steam off the soup
function galSteam(g){const m=GLS.fog=new T.Mesh(new T.PlaneGeometry(.30,.55),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{NZ:{value:NZ},tm:U.tm},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D NZ;uniform float tm;void main(){float n=texture2D(NZ,vec2(u.x*.22+.02*sin(u.y*5.+tm*.7),u.y*.20-tm*.045)).r*texture2D(NZ,vec2(u.x*.5,u.y*.35-tm*.08)).g;float a=smoothstep(.12,.5,n)*smoothstep(0.,.12,u.y)*pow(1.-u.y,1.4)*smoothstep(.5,.1,abs(u.x-.5));gl_FragColor=vec4(vec3(.9,.8,.68),a*.38);}'}));m.position.set(GLR.soup[0],GLR.soup[1]+.24,GLR.soup[2]);m.renderOrder=6;m.layers.set(1);g.add(m)}
// fetch a room's stored light, then build the room
const shipFile=(f,k)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=no;document.head.append(s)}).then(async()=>{const D=window[k];window[k]=null;const o={m:D.m};await Promise.all(['l','d','f','p','w'].filter(n=>D[n]).map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const t=o[n]=new T.Texture(i),wide=n=='p'||n=='w';t.flipY=false;t.minFilter=wide?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=wide;if(wide){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}t.needsUpdate=true;ok()};i.onerror=no;i.src=D[n]})));return o});
function shipRoom(m,t,p,w){const g=new T.Group(),u=m.material.uniforms;g.scale.setScalar(GSC);g.position.y=WKF;u.lA.value=t.l;u.lD.value=t.d;u.lF.value=t.f||null;u.tP.value=p;u.tW.value=w;u.lm_.value=t.m;g.add(m,m.dr);return g}
function galLoad(){return GLS.wait||(GLS.wait=Promise.all([glyFile(),shipFile('enginelight.js','ENY').catch(e=>{console.error(e)}),shipFile('cockpitlight.js','CKY').catch(e=>{console.error(e)})]).then(([a,b,k])=>{GLS.m=shipMesh(galleyGeo(),GLR,v3(2.25,1.425,3.3),v3(0,1.425,0),'GALLEY');GLS.g=shipRoom(GLS.m,a,a.p,a.w);galSigns(GLS.g);galSteam(GLS.g);
 // without the engine room its door just stays shut
 if(b){const m=shipMesh(engineGeo(),ENG,v3(2.0,1.55,(ENG.E0-ENG.E1)/2),v3(0,1.55,(ENG.E0+ENG.E1)/2),'FIRE');GLS.eng={m,g:shipRoom(m,b,a.p,a.w)};engSigns(GLS.eng.g);engFire(GLS.eng.g)}
 // nor the cockpit: then its hatch won't let you up
 if(k)cokRoom(k,a.p,a.w)}).catch(e=>{GLS.wait=null;throw e}))}
// the star chart and the names on the backs of the seats
function cokSigns(g){const F=COK.frames,f=signF,put=(k,b,w,h,dr)=>{const[x,y,z,W,H,ry,rx]=F[k];shipSign(g,[x,y,z],W,H,ry,b,w,h,dr,rx)};
 put('chart',2.4,900,620,(q,w,h)=>{q.fillStyle='#17233a';q.fillRect(0,0,w,h);q.strokeStyle='#5f7ba3';q.lineWidth=1.5;q.globalAlpha=.55;for(let i=1;i<7;i++){q.beginPath();q.ellipse(w*.46,h*.52,i*66,i*42,-.18,0,7);q.stroke()}for(let i=0;i<12;i++){const a=i/12*PI*2;q.beginPath();q.moveTo(w*.46,h*.52);q.lineTo(w*.46+Math.cos(a)*420,h*.52+Math.sin(a)*270);q.stroke()}q.globalAlpha=1;let n=7;const R=()=>(n=n*16807%2147483647)/2147483647;q.fillStyle='#dfe6f2';for(let i=0;i<170;i++){q.globalAlpha=.3+.7*R();q.beginPath();q.arc(R()*w,R()*h,R()*2.2+.5,0,7);q.fill()}q.globalAlpha=1;q.fillStyle='#ffd27a';q.beginPath();q.arc(w*.46,h*.52,13,0,7);q.fill();
  q.strokeStyle='#d8463a';q.lineWidth=5;q.setLineDash([16,11]);q.beginPath();q.moveTo(150,500);q.bezierCurveTo(260,330,420,470,560,300);q.bezierCurveTo(640,200,700,210,770,130);q.stroke();q.setLineDash([]);q.fillStyle='#f2ead6';f(q,27);[['Here',96,540],['The Rookery',470,268],['Soup',590,395],['Don’t',760,440]].forEach(([t,x,y])=>q.fillText(t,x,y));q.fillStyle='#d8463a';f(q,46,700);q.fillText('×',752,146);f(q,24,600);q.fillText('Iko says no',728,96);q.strokeStyle='#b9a878';q.lineWidth=10;q.strokeRect(5,5,w-10,h-10)});
 const nm=t=>(q,w,h)=>{q.fillStyle='#ddd5c4';q.fillRect(0,0,w,h);q.fillStyle='#26323f';q.textAlign='center';q.textBaseline='middle';f(q,46,700);q.fillText(t,w/2,h/2+3)};put('down',.75,470,210,(q,w,h)=>{q.fillStyle='#d5d2c8';q.fillRect(0,0,w,h);q.fillStyle='#a92a24';q.textAlign='center';q.textBaseline='middle';f(q,84,700);q.fillText('↓ Galley',w/2,h*.40);q.fillStyle='#26323f';f(q,32,600);q.fillText('mind who’s below',w/2,h*.76)});put('seatA',.5,300,128,nm('Pilot'));put('seatB',.5,300,128,nm('Barty’s'))}
// the instrument panel: lit dials and screens, with a radar that sweeps round
function cokPanel(){const n=48,P=[],V=[],I=[];for(let i=0;i<=n;i++)for(let j=0;j<=2;j++){P.push(...COK.panel(i/n,j/2));V.push(i/n,j/2);if(i<n&&j<2){const a=i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I);
 const w=2048,h=232,c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),f=signF;q.fillStyle='#07090c';q.fillRect(0,0,w,h);let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647,scr=(x,y,W,H,b='#0b1a20')=>{q.fillStyle='#2b3138';q.beginPath();q.roundRect(x-6,y-6,W+12,H+12,12);q.fill();q.fillStyle=b;q.beginPath();q.roundRect(x,y,W,H,7);q.fill()};
 const dial=(x,y,r,a,col='#ffb65c',t='')=>{q.fillStyle='#343b43';q.beginPath();q.arc(x,y,r+6,0,7);q.fill();q.fillStyle='#0d0f12';q.beginPath();q.arc(x,y,r,0,7);q.fill();q.strokeStyle=col;q.lineWidth=2.5;for(let i=0;i<=10;i++){const t=PI*.75+i/10*PI*1.5,k=i%5?.86:.76;q.beginPath();q.moveTo(x+Math.cos(t)*r*k,y+Math.sin(t)*r*k);q.lineTo(x+Math.cos(t)*r*.96,y+Math.sin(t)*r*.96);q.stroke()}const u=PI*.75+a*PI*1.5;q.strokeStyle='#ff5a3c';q.lineWidth=4;q.beginPath();q.moveTo(x-Math.cos(u)*r*.15,y-Math.sin(u)*r*.15);q.lineTo(x+Math.cos(u)*r*.72,y+Math.sin(u)*r*.72);q.stroke();q.fillStyle=col;f(q,14,600);q.textAlign='center';q.fillText(t,x,y+r*.62);q.textAlign='left'};
 const lamps=(x,y,nx,ny,sp)=>{const C=['#ffb347','#8dffa8','#e8e2d2','#4b5560','#4b5560','#ff5a48','#7fd8ff'];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){q.fillStyle=C[Math.floor(R()*R()*7)];q.beginPath();q.roundRect(x+i*sp,y+j*sp,sp*.6,sp*.42,3);q.fill()}};
 for(const m of[0,1]){const X=m?1310:300;scr(X,24,430,150);q.save();q.beginPath();q.rect(X,24,430,150);q.clip();q.translate(X+215,99);q.rotate(m?-.05:.04);q.fillStyle='#1d4d7c';q.fillRect(-300,-200,600,200);q.fillStyle='#5b3b22';q.fillRect(-300,0,600,200);q.strokeStyle='#dff3ff';q.lineWidth=3;q.beginPath();q.moveTo(-300,0);q.lineTo(300,0);q.stroke();q.lineWidth=2;for(let i=-3;i<4;i++)if(i){q.beginPath();q.moveTo(-34-(i%2?0:22),i*22);q.lineTo(34+(i%2?0:22),i*22);q.stroke()}q.restore();q.strokeStyle='#ffcf5a';q.lineWidth=6;q.beginPath();q.moveTo(X+125,99);q.lineTo(X+185,99);q.lineTo(X+215,118);q.lineTo(X+245,99);q.lineTo(X+305,99);q.stroke();q.fillStyle='#9ef7ff';f(q,20,600);q.fillText(m?'HDG 041':'SPD 212',X+12,50);q.fillText(m?'ALT —':'FUEL 71%',X+320,50);lamps(X+6,190,13,1,33);dial(m?X+505:X-75,82,54,m?.62:.38,'#ffb65c',m?'TEMP':'AIR');dial(m?X+622:X-192,96,44,m?.3:.72,'#9fe8ff',m?'SOUP':'HULL')}
 scr(806,18,196,196,'#04140d');q.strokeStyle='#2fae6b';q.lineWidth=2;for(const r of[30,60,90]){q.beginPath();q.arc(904,116,r,0,7);q.stroke()}q.beginPath();q.moveTo(814,116);q.lineTo(994,116);q.moveTo(904,26);q.lineTo(904,206);q.stroke();q.fillStyle='#8dffb5';for(const[a,b]of[[30,-44],[42,-30],[-52,20],[14,56],[36,-52]]){q.beginPath();q.arc(904+a,116+b,4.5,0,7);q.fill()}
 scr(1026,18,226,104,'#0a1622');q.fillStyle='#8fd0ff';f(q,19,600);['ENGINE  OK','CARGO   ODD','GALLEY  WARM','DOORS   MOSTLY'].forEach((t,i)=>q.fillText(t,1040,44+i*23));lamps(1026,140,7,3,33);lamps(24,60,2,4,32);lamps(1966,60,2,4,32);
 const t=new T.CanvasTexture(c);t.anisotropy=8;const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:t},tm:U.tm},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float tm;void main(){vec3 c=texture2D(t,u).rgb;c=c*c*1.5+.004;vec2 p=vec2(u.x*2048.-904.,(1.-u.y)*232.-116.);float r=length(p);if(r<92.){float a=fract((atan(p.y,p.x)-tm*1.3)/6.2832);c+=vec3(.10,.9,.42)*pow(a,9.)*.55*smoothstep(92.,88.,r);}gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.layers.set(1);return m}
// shapes the cockpit from its stored light, and hangs it over the ladder. a: its file, p and w: the surfaces it wears
function cokRoom(a,p,w){const m=shipMesh(cockpitGeo(),COK,v3(1.95,1.35,2.95),v3(0,1.35,.65),'COCKPIT'),g=shipRoom(m,a,p,w),n=cokPanel();cokSigns(g);g.add(n);GLS.ck={m,g,n}}
// one photograph of each room from its middle, for everything shiny
function shipShoot(m,x){const r=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),c=new T.CubeCamera(.05,30,r),s=new T.Scene(),p=m.parent,u=m.material.uniforms;c.position.set(0,1.45,u.bc.value.z);c.traverse(o=>o.layers.enable(1));u.cp.value.copy(c.position);s.add(m,m.dr,c);if(x)s.add(x);const cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha();ren.setClearColor(0,1);const ac=ren.autoClear;ren.autoClear=true;c.update(ren,s);ren.autoClear=ac;ren.setClearColor(cc,ca);ren.setRenderTarget(null);p.add(m,m.dr);if(x)p.add(x);u.cb.value=r.texture;u.on.value=1}
function galShoot(){if(GLS.cube)return;GLS.cube=1;shipShoot(GLS.m);if(GLS.eng)shipShoot(GLS.eng.m,GLS.fire);if(GLS.ck)shipShoot(GLS.ck.m,GLS.ck.n)}
// who is aboard: places in metres, and who may stand there. Whoever you're playing is skipped
const GPLACE=[[1.56,.99,0],[-1.10,-2.32,0],[-1.18,-13.05,1],[-1.46,2.95,2]],GWHO=[['moss','ishaan','jun'],['teo','odell'],['barty','odell']];// last number: 0 galley, 1 engine room, 2 cockpit
const CTALK={barty:['I’m not in your seat. I’m near your seat.','That moon owes me a holiday.','I only touched the one button. The other one was already like that.'],odell:['The dial marked soup is not a joke. Mind it.','Barty says that chair is his. It is not in the paperwork.','Two moons for the price of one. Shame about the one.']};// up in the cockpit
const GTALK={teo:['She purrs when you’re nice to her. I’m very nice to her.','That’s Iko’s bench. I’m only looking at it.','Stand there a minute. Best heating on the ship.'],odell:['Somebody has been overfeeding this. I have a list, and it’s one name.','If a light goes red, don’t touch it. Fetch me.','I’ve seen cleaner engine rooms. Not on this ship, mind.'],moss:['It’s my turn. It’s always my turn.','Sit. Eat. Then we’ll talk about your landing.','Mind the third stool. It minds back.'],ishaan:['There are vegetables in it. I watched them go in.','Somebody has been playing cards with my prescription pad.','Wash your hands. The other tap. That one’s decorative.'],jun:['Barty deals. That’s all I’m saying.','I’m not hiding. It’s warm in here.','…It’s good soup. Don’t tell him I said so.']};
// slide clear of whatever you've walked into: every solid thing pushes you straight out, so you glide along it and round its corners
const GR=.17,SHIPW=[...GLR.walk,...ENG.walk];function galPush(x,z){const ck=GLS.deck;for(let n=0;n<4;n++){const x0=x,z0=z;const open=GLS.door>.75,inE=z<ENG.E0-.02,w=inE?1.78:2.12;if(ck){x=clamp(x,-1.36,1.36);z=clamp(z,-.6,2.74)/* far enough off the walls for the camera to fit in behind you */}else{x=clamp(x,GR-w,w-GR);z=clamp(z,open||inE?ENG.E1+GR+.06:GLR.PZ+.24,open||!inE?GLR.L-GR-.06:ENG.E0-.24)}
  for(const q of ck?COK.walk:inE||z<-5?SHIPW:GLR.walk){const a=clamp(x,q[0],q[1]),b=clamp(z,q[2],q[3]),dx=x-a,dz=z-b,d=Math.hypot(dx,dz);if(d>=GR)continue;if(d>1e-5){x=a+dx/d*GR;z=b+dz/d*GR}else{const e=[x-q[0],q[1]-x,z-q[2],q[3]-z],i=e.indexOf(Math.min(...e));if(i==0)x=q[0]-GR;if(i==1)x=q[1]+GR;if(i==2)z=q[2]-GR;if(i==3)z=q[3]+GR}}
  for(const q of FOLK){if(!q.on)continue;const dx=x-q.x/GSC,dz=z-q.z/GSC,d=Math.hypot(dx,dz)||1e-3,r=.17+GR;if(d<r){x+=dx/d*(r-d);z+=dz/d*(r-d)}}
  if(Math.abs(x-x0)+Math.abs(z-z0)<1e-5)break}return[x,z]}
function galFoot(x,z){x/=GSC;z/=GSC;const p=galPush(x,z);return Math.hypot(p[0]-x,p[1]-z)>.02?null:WKF}
function galMove(dt){const W=WALK,S=GSC,n=Math.max(1,Math.ceil(Math.hypot(W.vx,W.vz)*dt/.1)),x0=W.x,z0=W.z;for(let i=0;i<n;i++){const p=galPush((W.x+W.vx*dt/n)/S,(W.z+W.vz*dt/n)/S);W.x=p[0]*S;W.z=p[1]*S}W.f=WKF;
 // your speed becomes what you really managed, so your legs match and nothing is left pushing into a wall
 if(dt>0){W.vx=(W.x-x0)/dt;W.vz=(W.z-z0)/dt}}
function galSpots(){const S=GSC,L=[];for(const q of FOLK)L.push({x:q.x,z:q.z,dk:0,y:WKF,r:1.5*S,q,w:q.du&&q.du.k?.1:1,a:()=>q.on?[...(q.du&&q.du.k?[[q.du.say,()=>duStart(q.du.k)]]:[]),['Talk to '+PIL.C[q.id].n,()=>tkNext(q)]]:[]});
 if(GLS.deck){for(const[i,[x,z]]of COK.seats.entries())L.push({x:x*S,z:-.35*S,y:WKF,r:.72*S,a:()=>WALK.sit?[]:[['Take the '+(i?'other seat':'pilot’s seat'),()=>galPilot(i)]]});
  L.push({x:0,z:2.35*S,y:WKF,r:1.02*S,a:()=>[['Climb down to the galley',()=>galClimb(0)]]});L.push({x:1.25*S,z:-.28*S,y:WKF,r:.60*S,a:()=>[['Water the plant',()=>{wDo('water',1.62*S,-.28*S);snd.skill();wnote(['It perks up','It has had plenty','Odell waters it too. And Moss. It’s mostly water now'][GLS.wet=((GLS.wet??-1)+1)%3])}]]});
  L.push({x:.85*S,z:2.8*S,y:WKF,r:.50*S,a:()=>[['Read the star chart',()=>wnote(['Somebody has drawn a red line to somewhere Iko says no to','‘Soup’ is a real place. It’s on here','The bit marked ‘Don’t’ has been circled twice'][GLS.map=((GLS.map??-1)+1)%3])]]});L.push({x:-1.15*S,z:.8*S,y:WKF,r:.62*S,a:()=>WALK.sit?[]:[['Sit down',()=>{const W=WALK;W.sit={x:W.x,z:W.z,F:PI/2,h:.49*S,d:0};W.x=-1.62*S;W.z=.98*S;W.y=-PI/2+.7;W.p=-.12;W.vx=W.vz=0;G.fresh=1}]]});return L}
 L.push({x:0,z:3.0*S,y:WKF,r:.95*S,a:()=>[['Step out to the hangar',()=>galGo(0)]]});
 L.push({x:.9*S,z:-1.35*S,y:WKF,r:.95*S,a:()=>WALK.sit?[]:[['Sit down',()=>{const W=WALK,q=GLR.stools[0];W.sit={x:W.x,z:W.z,F:PI/2,h:.64*S,d:0};W.x=q[0]*S;W.z=q[1]*S;W.y=-PI/2+.75;W.p=-.16;W.vx=W.vz=0;G.fresh=1}]]});
 L.push({x:-1.1*S,z:.55*S,y:WKF,r:.62*S,a:()=>[['Taste the soup',()=>{wDo('soup',-1.62*S,.55*S);snd.skill();wnote(['Needs salt','Now it’s too salty','Perfect. Tell nobody'][GLS.soup=((GLS.soup??-1)+1)%3])}]]});
 if(GLS.eng){L.push({x:.95*S,z:-11.45*S,y:WKF,r:.75*S,a:()=>[['Feed the reactor',()=>{wDo('feed',1.7*S,-11.45*S);snd.skill();setTimeout(()=>GLS.surge=1,calm?0:900);wnote(['It likes that','It likes that a lot','That’s enough now'][GLS.fed=((GLS.fed??-1)+1)%3])}]]});L.push({x:-.75*S,z:-9.3*S,y:WKF,r:.75*S,a:()=>[['Look over the bench',()=>{wDo('bench',-1.6*S,-9.3*S);wnote(['A pump, in eleven pieces','Twelve pieces. There were eleven a minute ago','You put it all back exactly where it was. Iko will know'][GLS.pump=((GLS.pump??-1)+1)%3])}]]});
  L.push({x:0,z:-15.6*S,y:WKF,r:.8*S,a:()=>WALK.sit?[]:[['Sit down',()=>{const W=WALK;W.sit={x:W.x,z:W.z,F:0,h:.53*S,d:0};W.x=.15*S;W.z=-16.18*S;W.y=.30;W.p=-.08;W.vx=W.vz=0;G.fresh=1}]]})}
 L.push({x:GLR.up[0]*S,z:-2.75*S,y:WKF,r:.75*S,a:()=>[['Climb to the cockpit',()=>galClimb(1)]]});return L}
// step in or out, behind a fade
function galGo(on){const W=WALK,f=$('fade');if(!W||W.mv_)return;W.mv_=1;W.vx=W.vz=W.sx=W.sy=0;f.style.opacity=1;snd.skill&&snd.skill();const t0=new Promise(r=>setTimeout(r,calm||window.__hold?0:420));// your own body has to be there before the picture comes back, or you'd seem to be looking out of your own eyes. After 8 seconds it can turn up late
 const me=!on||C3G[W.me]?0:new Promise(r=>{const e=performance.now()+8000,k=()=>WALK!=W||C3G[W.me]||performance.now()>e?r():setTimeout(k,60);k()});Promise.all([on?galLoad():0,t0,me]).then(()=>{if(WALK==W){on?galOn():galOff(1)}},e=>{console.error(e);if(WALK==W)wnote('The hatch is stuck. Try again in a moment')}).then(()=>{W.mv_=0;f.style.opacity=0},e=>{W.mv_=0;f.style.opacity=0;console.error(e)})}
// up or down the ladder. You're seen climbing all the way: the picture changes deck as your head goes through the hatch.
// One set of times serves both ways, and coming down runs it backwards: to the foot of the ladder, up the rungs, then forward off the top
const CLT=[.35,2.55,3.05],HATZ=COK.hatch[1]-GLR.up[1];
function galClimb(up){const W=WALK;if(!W||W.mv_||W.climb||!GIN)return;if(!GLS.ck){wnote('The hatch is stuck. Try again next time');return}
 W.climb={up,t:0,x:W.x,z:W.z,F:W.F,h:0};W.mv_=1;W.vx=W.vz=W.vy=W.sx=W.sy=W.air=W.jn=0;W.sf=W.f;W.dash=0;W.near=0;const A=WAK[W.me];if(A){A.MV.climb={k:[[0,{}],[1,{}]],d:1,wi:.2,wo:0,hold:1};A.play('climb')}}
function galDeck(d){const W=WALK,S=GSC,q=d?1:-1;GLS.deck=d;W.x-=q*GLR.up[0]*S;W.z+=q*HATZ*S;W.cd=W.cs=null;galFolk();WSP=galSpots();G.fresh=1}
function galRungs(dt){const W=WALK,L=W.climb,S=GSC,[a,b,c]=CLT;L.t+=dt*(calm?1.8:1);const t=L.up?Math.min(c,L.t):Math.max(0,c-L.t),h=L.h=GLR.DY*clamp((t-a)/(b-a),0,1),n=h>1.55?1:0;if(n!=GLS.deck)galDeck(n);
 // where the ladder is, on this deck
 const X=n?0:GLR.up[0]*S,Z=(n?COK.hatch[1]:GLR.up[1])*S,first=clamp(L.t/a,0,1),e=first*first*(3-2*first),off=ss(b,c,t),foot=1-ss(0,a,t);
 if(L.up?t<a:t>b){const x=X,z=L.up?Z:1.72*S+(Z-1.72*S)*(1-off);W.x=L.up?mix(L.x,x,e):mix(L.x,x,clamp(L.t/(c-b),0,1));W.z=L.up?mix(L.z,z,e):mix(L.z,Z,1-off)}else{W.x=X;W.z=n?mix(Z,1.72*S,off):Z+foot*.14*S}
 W.F=L.F+wrapA(PI-L.F)*e;W.y+=wrapA((n||L.up?0:-.55)-W.y)*(1-Math.exp(-dt*6));W.p+=(-.10-W.p)*(1-Math.exp(-dt*6));W.f=WKF;W.sf=WKF+(h-n*GLR.DY)*S;W.v=0;
 // hand over hand, a foot to each rung: opposite hand and foot move together
 const A=WAK[W.me],on=ss(0,.25,h)*(1-ss(GLR.DY-.9,GLR.DY-.1,h)*.85),u=h/.56,limb=q=>{q=((q%1)+1)%1;return q<.5?1-q*2:ss(.5,1,q)};if(A&&A.MV.climb){const l=limb(u),r=limb(u+.5),st=(1-on)*Math.max(0,Math.sin(L.t*9))*.08;const p={rp:.06*on,sx:.04*on,hx:-.30*on,ry:-.03*on,lfx:.02,rfx:-.02,lfz:.20*on,rfz:.20*on,lfy:(.04+.30*l)*on+st,rfy:(.04+.30*r)*on,lfp:.1,rfp:.1,lax:mix(.2,1.35+.85*r,on),rax:mix(.2,1.35+.85*l,on),laz:.10,raz:.10,lex:mix(.3,1.15-.55*r,on),rex:mix(.3,1.15-.55*l,on)};A.MV.climb.k=[[0,p],[1,p]]}
 const k=Math.floor(h/.28);if(k!=L.k){L.k=k;if(h>0&&h<GLR.DY)wsnd(.05,.045,1500,700)}
 if(L.up?t>=c:t<=0){W.climb=null;W.mv_=0;W.sf=W.f;if(A)A.stop()}}
// where you're watched from as you climb: across the galley, then from behind the hatch with the big window ahead
function galClimbCam(){const W=WALK,L=W.climb,S=GSC,c=CLT[2],up=GLS.deck,p=GLS.kp||(GLS.kp=v3()),q=GLS.kq||(GLS.kq=new T.Object3D()),h=L.h,por=cam.aspect<1;q.up.set(0,1,0);if(up)p.set(por?.62:.95,2.05,3.30);else p.set(.30,1.25+h*.10,-.10);const at=up?v3(-.12,.95+(h-GLR.DY)*.8,por?1.5:1.3):v3(GLR.up[0]-.05,1.15+h*.62,GLR.up[1]);
 const w=m=>m.multiplyScalar(S).add(HBP),P=w(p),Q=w(at);P.y+=WKF;Q.y+=WKF;const M=new T.Matrix4().lookAt(P,Q,q.up);q.quaternion.setFromRotationMatrix(M);const T_=calm?1.8:1,k=ss(0,.5,L.t/T_)*(1-ss(c-.55,c,L.t));cam.position.lerp(P,k);cam.quaternion.slerp(q.quaternion,k);cam.updateMatrixWorld()}
// the cockpit's walls are the same distance in from the widest line all the way round, so one sum does for the sides and the round nose
function cokHit(x,y,z,m){const a=Math.abs(x),C=COK;if(y<.05||y>2.32-m||z>C.ZB-.10-m)return true;const w=C.k(y);if(z>C.ZA?a>C.W*w-m-.04:Math.hypot(x/C.W,(z-C.ZA)/C.D)>w-(m+.04)/C.D)return true;for(const[x0,x1,z0,z1,h]of C.solid)if(x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m&&y<h+m)return true;return false}
// what the camera has to stay clear of, measured the way WALK is
function galHit(x,y,z,m=.13){const S=GSC;x/=S;y=(y-WKF)/S;z/=S;if(GLS.deck)return cokHit(x,y,z,m);const a=Math.abs(x);const e=m>.045?m+.07:m;/* a little more room at the sliding door's frame, as the camera swings through it */if(y<.05)return true;if(z<ENG.E0+m){// the engine room, and the doorway into it
  if(z>ENG.E0-m){if(GLS.door<.6)return true;const q=y-(2.14-.56);return q>0?a*a+q*q>(.56-e)**2:a>.56-e}if(z<ENG.E1+m)return true;const u=y-ENG.CY,d=Math.hypot(x,u);if(d>ENG.R-m-(u>.9?.26:.05))return true;const[,hy,hz]=ENG.heart;if(x>.80-m&&Math.hypot(y-hy,z-hz)<1.04+m)return true;for(const[x0,x1,z0,z1,h]of ENG.solid)if(x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m&&y<h+m)return true;return false}
 if(z<-GLR.L+m){if(z<GLR.PZ+e&&(GLS.door<.6||a>.56-e))return true;const w=z>-3.55?.56:.78,h=z>-3.55?2.14:2.36,q=y-(h-w);return q>0?a*a+q*q>(w-m)**2:a>w-m}
 if(z>GLR.L-m||y>GLR.H-.1||a>GLR.wx(Math.max(.02,y))-m||a>1.02&&a<1.46&&y>2.22)return true;for(const[x0,x1,z0,z1,h]of GLR.solid)if(x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m&&y<h+m)return true;return x<-1.75&&y>1.62&&y<2.25&&z>-2.45&&z<1.25}
// the same camera and speed as everywhere else. Only how near it may come is different, and while a doorway stands between you and it, it stays behind your back instead of over your shoulder, or the door frame would push it up against you
const galDoors=()=>{if(GLS.deck)return false;const W=WALK,a=W.z/GSC,b=a+Math.cos(W.y)*4.4;return[-3.4,-5.82].some(d=>(a+.3-d)*(b-d)<0||Math.abs(a-d)<.5)};
WCAM.galley={mn:.30,get pull(){return GLS.deck?400:60}/* the cockpit is small, so there it never lags behind a wall */,hit:galHit,get sh(){return galDoors()?.18:.70},get tk(){return galDoors()?.18:1.02}};
// the crew on the deck you're on, each with a soft shadow
function galFolk(){const W=WALK,S=GSC,I=GIN;for(const q of FOLK)if(q.g3)WG.remove(q.g3);FOLK.length=0;if(I.sh)WG.remove(I.sh);WG.add(I.sh=new T.Group());const used={},put=(id,x,z,rm,du)=>{used[id]=1;if((rm==2)!=!!GLS.deck||rm==1&&!GLS.eng)return;const L=(rm==2?CTALK:GTALK)[id]||GTALK[id],q=FOLK[FOLK.push({id,...duLines(id,tkOf(id,L)),p:null,x:x*S,z:z*S,on:1,sx:x*S,sz:z*S,hi:du&&du.k?1:0,du})-1];if(C3G[id])modelIn(id);const o=new T.Mesh(GLS.bg||(GLS.bg=new T.PlaneGeometry(1.7,1.7).rotateX(-PI/2)),GLS.bm||(GLS.bm=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=1.-min(1.,length(u));gl_FragColor=vec4(0.,0.,0.,r*r*(3.-2.*r)*.62);}'})));o.position.set(x*S,WKF+.02,z*S);o.layers.set(1);I.sh.add(o);q.shd=o};
 // whoever is waiting for you, or sitting at the table, has his place first (duo.js). Everybody else fills in round them
 for(const d of duFolk())put(d.id,d.x,d.z,d.rm,d);GPLACE.forEach(([x,z,rm],i)=>{if(rm&&FOLK.some(q=>q.du&&q.du.k&&q.du.rm==rm))return;const id=GWHO[rm].find(id=>id!=W.me&&CREW3[id]&&!used[id]);if(id)put(id,x,z,rm)});}
function galOn(){const W=WALK,S=GSC;galShoot();GIN={W:{x:W.x,z:W.z,f:W.f,y:W.y,p:W.p,dk:W.dk},WG,k:WGK,folk:FOLK.splice(0),hid:[],near:cam.near};SC.remove(WG);for(const o of SC.children)if(o.visible&&!o.isCamera){o.visible=false;GIN.hid.push(o)}
 WG=GIN.g=new T.Group();WG.position.copy(HBP);WG.add(GLS.g);if(GLS.eng)WG.add(GLS.eng.g);SC.add(WG);cam.near=.1;WGK='galley';GLS.door=0;if(GLS.ck)WG.add(GLS.ck.g);GLS.deck=0;galFolk();
 Object.assign(W,{dk:0,x:-.30*S,z:1.95*S,f:WKF,sf:WKF,y:0,p:-.10,F:PI,cd:null,cs:null,...GSTILL});wearIn();WSP=galSpots();G.fresh=1}
const GSTILL={vx:0,vz:0,vy:0,air:0,jn:0,dash:0,sit:null,climb:null,near:0};// near: 0 makes walkUi put up fresh buttons
function galOff(back){const g=GIN,W=WALK;if(!g)return;duOff();SC.remove(WG);WG=g.WG;WGK=g.k;GIN=null;const b=W&&C3G[W.me];if(b)b.visible=true;for(const o of g.hid)o.visible=true;cam.near=g.near;FOLK.length=0;FOLK.push(...g.folk);for(const q of FOLK){if(q.g3)modelIn(q.id);q.hi=q.hi||0}if(W)wearIn();if(back){SC.add(WG);Object.assign(W,g.W,{sf:g.W.f,F:g.W.y+PI,cd:null,cs:null,...GSTILL});WSP=spots()}G.fresh=1}
// each frame: the door slides, the reactor breathes, and only the rooms that can be seen are drawn
// can the open hatch be seen from here? Only then is the deck on the far side of it drawn too
const galSee=()=>{const p=GLS.sv||(GLS.sv=v3()),d=GLS.deck,q=d?[0,0,COK.hatch[1]]:[GLR.up[0],2.7,GLR.up[1]];p.set(q[0],q[1],q[2]).multiplyScalar(GSC).add(HBP);p.y+=WKF;const l=p.distanceTo(cam.position)/GSC;if(l<1.4)return true;p.project(cam);const m=1+.9/l;return l<7&&p.z<1&&Math.abs(p.x)<m/Math.min(1,cam.aspect)&&Math.abs(p.y)<m*1.2};
function galStep(){if(!GIN)return;const W=WALK,b=C3G[W.me],E=GLS.eng,S=GSC,Z=GLR.PZ-.12;if(W.climb)galClimbCam();if(DU.on)duCam();if(b)b.visible=!!DU.on||!!W.climb||W.cd>(GLS.deck?.45:.62)*WS;const c=GLS.cp||(GLS.cp=v3());c.copy(cam.position).sub(HBP);c.y-=WKF;c.divideScalar(S);
 // the deck you're on stays put, and the other is moved to line up with it at the hatch
 const K=GLS.ck,D=GLS.deck,o=[GLR.up[0],GLR.DY,-HATZ],see=K&&galSee();GLS.g.position.set(-D*o[0]*S,WKF-D*o[1]*S,-D*o[2]*S);
 if(K){K.g.visible=!!D||see&&c.z>GLR.PZ;K.g.position.set((1-D)*o[0]*S,WKF+(1-D)*o[1]*S,(1-D)*o[2]*S);const u=K.m.material.uniforms.cp.value.copy(c);if(!D)u.set(c.x-o[0],c.y-o[1],c.z-o[2])}
 if(D){GLS.g.visible=see;GLS.m.material.uniforms.cp.value.set(c.x+o[0],c.y+o[1],c.z+o[2]);if(E)E.g.visible=false;for(const q of FOLK)if(q.g3)q.g3.visible=!!q.on;return}
 if(GLS.fog)GLS.fog.rotation.y=Math.atan2(c.x-GLR.soup[0],c.z-GLR.soup[2]);const dt=clamp(U.tm.value-(GLS.t0??0),0,.1);GLS.t0=U.tm.value;
 // it opens as you walk up to it, and stays open while you or the camera are in the way
 if(E){const z=W.z/S,want=z<Z+1.25&&z>Z-1.0||(z<Z)!=(c.z<Z)||Math.abs(c.z-Z)<.5,d0=GLS.door;GLS.door=clamp(d0+(want?dt:-dt)*2.6,0,1);if(want&&!d0&&GLS.door)snd.skill();}
 const k=GLS.door,x=1.24*k*k*(3-2*k);GLS.m.dr.position.x=x;if(E)E.m.dr.position.x=x;
 GLS.g.visible=k>0||c.z>Z;GLS.surge=Math.max(0,(GLS.surge||0)-dt*.45);const t=U.tm.value,pu=duSick()?.34+.22*Math.max(0,Math.sin(t*3.1)*Math.sin(t*1.3))**2+.5*(Math.sin(t*.9)>.96?1:0):.92+.07*Math.sin(t*2.1)+.05*Math.sin(t*5.3+1)+.03*Math.sin(t*13.7)+1.1*GLS.surge**2;
 if(E){E.g.visible=k>0||c.z<Z;const u=E.m.material.uniforms;u.pu.value=pu;u.cp.value.copy(c);const f=GLS.fire.material.uniforms;f.pu.value=pu;f.cp.value.copy(c)}
 const u=GLS.m.material.uniforms;u.cp.value.copy(c);u.pu.value=pu;u.dr.value=E?k:0;
 // the crew in the other room aren't drawn while the door is shut
 for(const q of FOLK)if(q.g3&&q.on)q.g3.visible=q.z/S<Z?!!E&&E.g.visible:GLS.g.visible}
