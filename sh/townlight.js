// ---------------- stored light on Long Street: worked out once by sh/homelight/town.py for day and for night, looked up here ----------------
// tA, tB: light by day (and how much sun, in the fourth part) and where it comes from; tC, tD: the same by night. tF, tG: the ground by day and by night. tS: cracked render, brick and worn grass
const HTU={tA:{value:null},tB:{value:null},tC:{value:null},tD:{value:null},tF:{value:null},tG:{value:null},tS:{value:null},tM:{value:new T.Vector4(1,1,1,1)},tH:{value:21},tO:{value:0}},HTS={id:0,want:0};
const TLT_=`uniform highp sampler3D tA,tB,tC,tD;uniform sampler2D tF,tG,tS;uniform vec4 tM;uniform float tH,tO;
uniform float bend;
vec3 mirB(vec3 r,vec3 w,float ro,float ca,float sa){if(bend>.5)r=vec3(r.x*ca-r.y*sa,r.x*sa+r.y*ca,r.z);return mirr(r,w,ro);}
float leant(vec3 D,vec3 n){float l=min(length(D),.95),q=.5+.5*dot(D,n)/max(l,1e-3),p=1.+2.*l,a=(1.-l)/(1.+l);return a+(1.-a)*(p+1.)*pow(max(q,0.),p);}
`,TLB_=`
#ifdef STO
if(tO>.5){float up=abs(N.y),fl=step(.5,gnd),gs=smoothstep(.45,.6,gn);
 // a surface close up: render on the walls, courses of tile on the roofs, stone and grass underfoot
 vec3 T1=up>.6?vec3(1.,0.,0.):abs(N.x)>abs(N.z)?vec3(0.,0.,1.):vec3(1.,0.,0.),T2=up>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);float rf=step(.45,N.y)*step(N.y,.95)*step(3.,f.y)*(1.-gs);
 vec3 kd=gs>.5?vec3(0.,0.,1.):fl>.5?vec3(.45,0.,.55):rf>.5?vec3(0.,1.,0.):vec3(.85,0.,.15);vec2 uv=rf>.5?(abs(N.x)>abs(N.z)?f.zy:f.xy)*vec2(.42,.75):q*(fl>.5?.31:.37);
 float h=dot(texture2D(tS,uv).rgb,kd),h1=dot(texture2D(tS,uv+vec2(.0035,0.)).rgb,kd),h2=dot(texture2D(tS,uv+vec2(0.,.0035)).rgb,kd),nr=smoothstep(34.,5.,t)*step(abs(g),.3);
 vec3 M=normalize(N-(T1*(h1-h)+T2*(h2-h))*mix(1.9,2.6,fl)*nr);al*=mix(1.,.38+1.24*h,.85*step(abs(g),.3));al=mix(al,al*vec3(.80,.74,.66),(1.-fl)*step(up,.5)*smoothstep(1.6,.0,f.y+h*1.2-.5)*.6);
 vec3 o=vec3(.9/377.,.9/tH,.9/148.),p=vec3(mu.x,f.y/tH,mu.y)+N*o;vec3 L=normalize(vec3(.42,1.,.34)),Dd=texture(tB,p).rgb*2.-1.,Dn=texture(tD,p).rgb*2.-1.,E;
 if(fl>.5){vec3 a=texture2D(tF,mu).rgb,b=texture2D(tG,mu).rgb;E=mix(b*b*tM.w*clamp(leant(Dn,M)/max(leant(Dn,N),.05),.4,1.7),a*a*tM.z*mix(1.,clamp(dot(M,L)/L.y,.3,1.5),.7),day);}
 else{vec4 a=texture(tA,p);vec3 b=texture(tC,p).rgb;E=mix(b*b*tM.y*leant(Dn,M),a.rgb*a.rgb*tM.x*leant(Dd,M),day)+mix(vec3(.030,.046,.105),vec3(2.5,2.1,1.62),day)*a.a*max(dot(M,L),0.);}
 E=mix(E*vec3(.78,.67,.57)/(1.+E*.8)+vec3(.004,.013,.050),E*1.08,day);vec3 k=al*E;float ca=cos(f.x/60.),sa=sin(f.x/60.);vec3 V_=V/t;if(bend>.5)V_=vec3(V_.x*ca+V_.y*sa,V_.y*ca-V_.x*sa,V_.z);vec3 Q=normalize(mix(N,M,.35));vec3 r=reflect(-V_,Q);float fr=(.02+.5*pow(1.-max(dot(V_,Q),0.),5.))*mix(.35,1.,fl);vec3 p2=p+r*o*6.;vec3 gA=texture(tA,p2).rgb,gC=texture(tC,p2).rgb;k+=mix(gC*gC*tM.y*leant(Dn,-r)*.28,gA*gA*tM.x*.8,day)*fr*(1.-gs*.8)*(.4+h);
 float e=g>8.?mix(.30,2.7,day):g>=0.?g:-g*(1.-day*.80);if(g<-3.5&&g>-3.7){float id=fract(sin(dot(floor(f.xz*.25),vec2(12.98,78.2)))*43758.5);if(id>.82)e*=1.-.75*(1.-day)*step(.86,fract(sin(floor(tm*11.+id*50.)*7.13)*917.))*step(.55,sin(tm*.7+id*40.));}if(g<-4.01)e*=.86+.22*sin(tm*1.9+f.x*2.3+f.z);vec3 ec=g>8.?mix(vec3(.55,.68,1.),vec3(1.,.93,.80),day):c;k+=ec*e;
 if(g<0.&&c.r>c.b*1.15&&abs(N.y)<.3){float gl_=.5+.5*sin(f.y*2.1+(f.x+f.z)*1.7);vec3 W0=mix(vec3(.13,.20,.27),vec3(.52,.62,.68),gl_*gl_);if(cuP.w>.5)W0=W0*.55+mirB(reflect(-V_,N),w,.08,ca,sa)*(.35+1.3*pow(1.-max(dot(V_,N),0.),3.));k=mix(k,W0+c*.10,day*.86);}
 if(cuP.w>.5&&tO>.5){float po=fl*step(max(al.r*1.8,.01),al.b)*step(al.g,al.b*1.2),dk=(1.-fl)*step(-.001,g)*step(g,.001)*step(c.r*1.35,c.b)*step(c.b,.12)*step(up,.3);vec2 rv=texture2D(NZ,f.xz*.09+vec2(tm*.011,tm*.007)).rg+texture2D(NZ,f.xz*.21-vec2(tm*.013,-tm*.009)).gb-1.;vec3 rp=reflect(-V_,normalize(N+vec3(rv.x,0.,rv.y)*.22*po));k*=1.+po*(rv.x+rv.y)*.55;float q0=max(po,dk);if(q0>.5)k=k*mix(.75,.6,dk)+mirB(rp,w,po>.5?.04:.08,ca,sa)*(.05+.6*pow(1.-max(dot(V_,N),0.),5.));}
 vec3 hz=mix(vec3(.018,.026,.060),vec3(.60,.62,.62),day);k=mix(k,hz,(1.-exp(-t*mix(.0030,.0046,day)))*(g>8.?.2:1.));gl_FragColor=vec4(k,1.);return;}
#endif
`.replace(/gl_=/g,'gz=').replace(/gl_\*gl_/g,'gz*gz');
function townLight(){const on=isTown();if(!on){if(HTS.id||HTS.want)townFree();return}HTU.tO.value=HTS.id&&LOOK.light?1:0;if(HTS.id||HTS.want)return;const me=HTS.want={};
 new Promise((ok,no)=>{const s=document.createElement('script');s.src='light_rookdrum.js';s.onload=()=>{s.remove();ok()};s.onerror=no;document.head.append(s)}).then(()=>{const D=HLY.rookdrum;delete HLY.rookdrum;return Promise.all('edEDvfFs'.split('').map(k=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=D[k]}))).then(I=>[D,I])}).then(([D,I])=>{if(HTS.want!=me)return;const[X,Y,Z]=D.n,c=document.createElement('canvas');c.width=X*2;c.height=Z*(Y/2);const q=c.getContext('2d',{willReadFrequently:true}),px=i=>{q.drawImage(i,0,0);return q.getImageData(0,0,c.width,c.height).data},
  vol=(i,a)=>{const p=px(i),s=a&&px(a),o=new Uint8Array(X*Y*Z*4);let j=0;for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0,k=(((y>>1)*Z+z)*c.width+(y&1)*X)*4;x<X;x++,j+=4,k+=4){o[j]=p[k];o[j+1]=p[k+1];o[j+2]=p[k+2];o[j+3]=s?s[k]:255}const t=new T.Data3DTexture(o,X,Y,Z);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t},
  pic=(i,m)=>{const t=new T.Texture(i);t.flipY=false;t.wrapS=T.RepeatWrapping;if(m){t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter}else{t.generateMipmaps=false;t.minFilter=T.LinearFilter}t.needsUpdate=true;return t};
  HTU.tA.value=vol(I[0],I[4]);HTU.tB.value=vol(I[1]);HTU.tC.value=vol(I[2]);HTU.tD.value=vol(I[3]);HTU.tF.value=pic(I[5]);HTU.tG.value=pic(I[6]);HTU.tS.value=pic(I[7],1);HTU.tM.value.set(...D.m);HTU.tH.value=D.h;HTS.id=1;HTS.want=0;HTU.tO.value=LOOK.light?1:0}).catch(e=>{console.error(e)})}
function townFree(){for(const k of'ABCDFGS'){const t=HTU['t'+k].value;if(t)t.dispose();HTU['t'+k].value=null}HTU.tO.value=0;HTS.id=HTS.want=0}
