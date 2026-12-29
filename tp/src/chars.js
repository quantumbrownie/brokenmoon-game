// ---------- the three men: models, joints and what they carry ----------
const HERO={
 barty:{n:'Barty',f:'barty.js',fine:'barty_fine.js',h:1.90,d:()=>window.B3L,col:0xffd27a,line:'Sabre and duelling pistol',how:'Quick. Charges, ripostes and showing off.'},
 moss:{n:'Moss',f:'moss3d.js',fine:'moss_fine.js',h:1.98,d:()=>(window.C3||{}).moss,col:0x7dffb0,line:'Spanner and rivet cannon',how:'Heavy. One swing clears a crowd.'},
 teo:{n:'Teo',f:'teo3d.js',fine:'teo_fine.js',h:1.88,d:()=>(window.C3||{}).teo,col:0xffb347,line:'Twin pistols and boots',how:'Never stops moving. Best from mid air.'}};
const un64=(s,K)=>{if(typeof s!='string')return s;const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new K(u.buffer)};
const texOf=s=>{const t=new T.Texture(),i=new Image();t.flipY=false;t.anisotropy=4;t.ready=new Promise(ok=>{i.onload=()=>{t.image=i;t.needsUpdate=true;ok()};i.onerror=ok});i.src=s;return t};
const HLIT=SKYC+SHAD+HAZE+LAMP+SHIP.slice(SHIP.indexOf('vec3 ship'))+GI+`uniform float hurt,ghost;uniform float tri;vec3 lit(vec3 c,vec3 N,vec3 w){vec3 V=normalize(cam-w);float nl=dot(N,sd),s=shadow(w+N*.03,.0012),k=smoothstep(-.12,.10,nl)*s;if(tri>0.)k=mix(k,(.55*smoothstep(-.14,-.04,nl)+.45*smoothstep(.36,.46,nl))*s,tri);
if(pw>4.5){vec3 q=ship(w,N);vec3 o=c*(q*(.80+.75*k)+vec3(.11,.11,.14));float r=pow(1.-clamp(dot(N,V),0.,1.),2.6);o+=(ship(w,-V)*.45+vec3(.05,.06,.09))*r;return mix(o,vec3(1.6,.25,.2),hurt*.38);}
if(pw>3.5){vec3 am=mix(vec3(.22,.18,.31),vec3(.38,.32,.50),N.y*.5+.5);if(glK>0.)am=mix(am,max(gi(w+N*.2,N),vec3(.08,.07,.11))*1.1,.85*glK);vec3 o=c*(am+vec3(1.34,.88,.53)*k+vec3(.24,.22,.50)*lfl*(.30+.70*max(0.,-N.z))*(1.-.85*k));float r=pow(1.-clamp(dot(N,V),0.,1.),2.6);o+=mix(vec3(.30,.22,.58)*(1.+lfl*2.),vec3(1.20,.62,.26),smoothstep(-.3,.5,nl)*s)*r*.55;return mix(o,vec3(1.6,.25,.2),hurt*.38);}
if(pw>2.5){vec3 am=mix(vec3(.25,.29,.34),vec3(.43,.50,.52),N.y*.5+.5);if(glK>0.)am=mix(am,max(gi(w+N*.2,N),vec3(.10,.115,.125))*1.15,.75*glK);vec3 o=c*mix(am,vec3(1.66,1.52,1.30),k);float r=pow(1.-clamp(dot(N,V),0.,1.),2.6);o+=mix(vec3(.10,.20,.17),vec3(.95,.92,.75),smoothstep(-.3,.5,nl)*s)*r*.38;return mix(o,vec3(1.6,.25,.2),hurt*.38);}
if(pw>1.5){vec3 am=mix(mix(vec3(.30,.34,.46),vec3(.42,.52,.70),N.y*.5+.5),vec3(.80,.94,1.18),k)+lamps(w,N);if(glK>0.)am=mix(am,max(gi(w+N*.2,N),vec3(.10,.12,.17))*1.25+vec3(.08,.09,.12)+vec3(.36,.42,.54)*k,glK);vec3 o=c*am;float r=pow(1.-clamp(dot(N,V),0.,1.),2.6);o+=(vec3(.10,.26,.24)+lamps(w,-V)*.35)*r*.8;return mix(o,vec3(1.6,.25,.2),hurt*.38);}
if(pw>.5){float n2=dot(N,sd2);k=max(k,smoothstep(-.10,.14,n2)*.55*mix(.4,1.,s));vec3 am=mix(vec3(.66,.62,.66),vec3(.74,.80,.82),N.y*.5+.5);if(glK>0.)am=mix(am,max(gi(w+N*.2,N),vec3(.12,.12,.13)),.8*glK);vec3 o=c*mix(am,vec3(1.62,1.36,1.14),k);float r=pow(1.-clamp(dot(N,V),0.,1.),2.6),b=smoothstep(-.2,.6,dot(-V,sd));o+=vec3(1.25,.92,.72)*r*b*smoothstep(-.6,.3,max(nl,n2))*.75*mix(.4,1.,s);return mix(o,vec3(1.6,.25,.2),hurt*.38);}
vec3 am=mix(vec3(.44,.39,.50),vec3(.66,.52,.54),N.y*.5+.5);if(glK>0.)am=mix(am,max(gi(w+N*.2,N),vec3(.15,.12,.17))*1.12,.75*glK);vec3 o=c*mix(am,vec3(1.36,1.00,.72),k);float r=pow(1.-clamp(dot(N,V),0.,1.),2.4);
float bk=smoothstep(-.35,.5,dot(-V,sd));o+=(vec3(1.5,.62,.24)*bk*smoothstep(-.55,.35,nl)*.9+vec3(.16,.26,.50)*(1.-bk)*.7)*r*mix(.35,1.,s);o=mix(o,vec3(1.6,.25,.2),hurt*.38);return o;}`;
// cloth for the more detailed men: a fine twill or a plain weave, seen only from close by. It isn't in their pictures: it is worked out here, so it needs no memory. CLOTH says where, for each man: tw twill, dk the same on near black, wh plain weave on white. Skin, hair, leather and metal are left alone
const CLOTH={
 barty:'k*=max(step(p.z,.03),smoothstep(.0205,.0225,distance(p.xy,vec2(.079,.887))));tw=smoothstep(.45,.62,(a-b)/max(a,.01))*step(c.g,c.b*1.35+.02);dk=1.-smoothstep(.20,.30,a);wh=smoothstep(.62,.72,b)*step(c.r,c.b+.05);',// all but his red medal
 moss:'tw=smoothstep(.03,.10,c.b-c.r)*step(c.g,c.b+.02)*step(p.y,.95);',// his dungarees
 teo:'float leg=step(.285,p.y)*step(p.y,.605)*step(abs(p.x),.125);dk=leg*(1.-smoothstep(.25,.35,a));wh=smoothstep(.55,.68,b)*step(c.r,c.b+.09)*step(abs(p.x),.075)*step(.0,p.z)*step(p.y,.95);'};// trousers and shirt; the jacket, gloves and boots are leather
const WEAVE=id=>`uniform float wv;vec3 weave(vec3 c,vec3 p,vec3 n){vec2 q=vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y)/.0021;float e=length(fwidth(p))/.0021,k=wv*(1.-smoothstep(.16,.42,e));if(k<.01)return c;float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),tw=0.,dk=0.,wh=0.;${CLOTH[id]}
float t=.62*sin(6.2832*(q.x+q.y))+.38*sin(6.2832*(q.x-q.y)*.5)*sin(6.2832*(q.x+q.y)),l=.5*(sin(6.2832*q.x)+sin(6.2832*q.y));return c*(1.+k*(tw*.13*t+wh*.022*l))+k*dk*.020*t;}`;
// faces.js in this game's light: the glint and the hair answer to the sun, and skin glows a little where the sun leaves it and where it shines through from behind
const LIVE='uniform float bk,mo;'+FXG+`vec3 live3(vec3 c,vec3 p,vec3 N,vec3 w,out float k,out vec3 e){e=vec3(0.);k=skinM(c);c=lips(c,p);if(p.y>1.){vec3 V=normalize(cam-w),H=normalize(V+normalize(sd+V*.55+vec3(0.,.35,0.))),r=normalize(cross(vec3(0.,1.,0.),V));float h=hairM(c,p);k*=1.-h;float s=pw>4.5?.6:.35+.65*shadow(w+N*.05,.0012);e=(c*c*1.9+.03)*hairS(c,p,N,H)*h*1.25*s*(pw>.5&&pw<4.5?vec3(1.):vec3(1.25,.95,.75));c=eyes(c,p,H,r,cross(V,r));}return c;}
vec3 skin3(vec3 o,vec3 c,vec3 N,vec3 w,float k){float nl=dot(N,sd),g=exp(-pow((nl-.03)*4.2,2.)),b=pow(max(dot(normalize(w-cam),sd),0.),2.)*pow(1.-min(abs(dot(N,normalize(cam-w))),1.),1.6);return o+c.r*c.r*vec3(.24,.055,.022)*k*(g*(.35+.65*shadow(w+N*.05,.0012))+b*1.4);}
`;
function heroModel(id){const B=HERO[id].d(),RG=RIG(T,B.b),G=new T.Group(),U={...GU,tri:GU.triH,bn:{value:RG.mats},bk:{value:0},mo:{value:0},...eyeU(T,id),hurt:{value:0},ghost:{value:0},...(B.fine?{wv:{value:1}}:{})},FN=B.fine?WEAVE(id):'',wv=B.fine?'c=weave(c,p,normalize(n));':'',H=HERO[id].h;let top=B.top||0;const texs=[];
 const geo=(s,ix,I=Uint32Array)=>{const g=new T.BufferGeometry(),A=un64(s.p,Int16Array),q=new Float32Array(A.length),N=un64(s.n,Int8Array),n=new Float32Array(N.length);for(let i=0;i<q.length;i++){q[i]=A[i]/26000;n[i]=N[i]/127;if(i%3==1)top=Math.max(top,q[i])}
  for(const[k,a,c,z]of[['position',q,3],['normal',n,3],['uv',un64(s.u,Uint16Array),2,true],['si',un64(s.si,Uint8Array),4],['sw',un64(s.sw,Uint8Array),4,true]])g.setAttribute(k,new T.BufferAttribute(a,c,!!z));if(s.a)g.setAttribute('ax',new T.BufferAttribute(un64(s.a,Uint8Array),2,true));g.setIndex(new T.BufferAttribute(ix||un64(s.i,I),1));return g};
 const VS=(d='')=>RG.GLSL+`${d}varying vec2 u;varying vec3 p,n,vn,w,fw,fh;void main(){u=uv;p=position;n=normal;${d?'x=ax;':''}rig();${FXV(v=>`normalize(mat3(modelMatrix)*rn(${v}))`)}vec4 q=modelMatrix*vec4(rp(position),1.);w=q.xyz;vn=normalize(mat3(modelMatrix)*rn(normal));gl_Position=projectionMatrix*viewMatrix*q;}`;
 // the ink outline. On heads (every man's chin is at about .93) it thins out as they get smaller, or it covers brows and eyes from far off, and in front it sits a little further back, so small creases in the face don't draw frown lines
 const OL=new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:RG.GLSL+'uniform float px;void main(){rig();vec4 v=modelViewMatrix*vec4(rp(position),1.);float w=px*clamp(-v.z,1.,14.),h=smoothstep(.93,.95,position.y);w=mix(w,w/(1.+w/.006),h);v.xyz+=normalize(normalMatrix*rn(normal))*w;v.xyz*=1.+.016*h*smoothstep(.0,.03,position.z)/max(.1,-v.z);gl_Position=projectionMatrix*v;}',fragmentShader:'void main(){gl_FragColor=vec4(.030,.014,.030,1.);}'});
 const SD=depthMat(RG.GLSL+'void main(){rig();gl_Position=projectionMatrix*modelViewMatrix*vec4(rp(position),1.);}',U);
 const add=(g,m)=>{for(const[M,l]of[[m,LAY.M],[OL,LAY.M],[SD,LAY.S]]){const o=new T.Mesh(g,M);o.frustumCulled=false;o.layers.set(l);if(M==m)o.layers.enable(LAY.R);G.add(o)}};
 const HF='uniform sampler2D t;varying vec2 u;varying vec3 p,n,vn,w;';const mat=(tx,fs,d)=>{const t=texOf(tx);texs.push(t.ready);return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,t:{value:t}},vertexShader:VS(d),fragmentShader:fs})};
 const END='thin=.3;vec3 N=normalize(vn)*(gl_FrontFacing?1.:-1.),e=vec3(0.);float k=0.;if(fx>.5)c=live3(c,p,N,w,k,e);vec3 q=lit(pow(c,vec3(2.))*1.05,N,w);if(fx>.5)q=skin3(q,c,N,w,k)+e;gl_FragColor=vec4(haze(q,w),1.);';
 let ix=un64(B.i,Uint32Array);if(B.s&&B.s.hl||B.h&&B.h.d){const h=B.s&&un64(B.s.hl,Uint8Array),hd=B.h&&un64(B.h.d,Uint8Array),o=[];for(let i=0,k=0;i<ix.length;i+=3,k++)if(!(h&&h[k>>3]>>(k&7)&1)&&!(hd&&hd[k>>3]>>(k&7)&1))o.push(ix[i],ix[i+1],ix[i+2]);ix=new Uint32Array(o)}
 add(geo(B,ix),B.a?mat(B.t,HF+HLIT+LIVE+'varying vec2 x;void main(){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.3,.59,.11));vec3 sk=mix(vec3(.70,.49,.42),vec3(.985,.87,.785),smoothstep(.5,.93,l));c=mix(c,sk,smoothstep(.35,.65,x.x));'+END+'}','attribute vec2 ax;varying vec2 x;'):mat(B.t,HF+HLIT+LIVE+FN+'void main(){vec3 c=texture2D(t,u).rgb;'+wv+END+'}'));
 if(B.s)add(geo(B.s,null,Uint16Array),mat(B.s.t,HF+HLIT+LIVE+FN+'void main(){vec3 c=texture2D(t,u).rgb;'+wv+END+'}'));
 if(B.h)add(geo(B.h),mat(B.h.t,HF+HLIT+FACE_+HEAD_+LIVE.replace('uniform float bk,mo;','')+'void main(){vec3 c=hface(texture2D(t,u).rgb,p,normalize(n));c*=mix(vec3(1.),vec3(.96,.90,.86),step(.10,c.r-c.b)+.0);'+END+'}'));
 G.scale.setScalar(H/top);const wp=WEAPONS[id](RG,U);for(const w of wp.all)G.add(w.o);
 return{id,g:G,rg:RG,U,sc:H/top,wp,ready:Promise.all(texs)}}
// ---- hard-surface shader for anything made of simple shapes, coloured per vertex. Alpha of col = glow
const PVS=`attribute vec4 col;varying vec4 c;varying vec3 vn,w;varying float fl;
#ifdef USE_INSTANCING
attribute vec4 ic;
#endif
void main(){c=col;fl=0.;vec4 q=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;fl=ic.x;c.rgb=mix(c.rgb,ic.yzw,step(1.5,c.a)*.0);
#endif
q=modelMatrix*q;w=q.xyz;vn=normalize(mat3(modelMatrix)*m);gl_Position=projectionMatrix*viewMatrix*q;}`;
const PFS=HLIT.replace('uniform float hurt,ghost;','const float hurt=0.;')+ENV+`varying vec4 c;varying vec3 vn,w;varying float fl;void main(){vec3 N=normalize(vn)*(gl_FrontFacing?1.:-1.);vec3 V=normalize(cam-w);vec3 a=c.rgb*c.rgb;vec3 o=lit(a,N,w);float s=pow(max(dot(reflect(-V,N),sd),0.),26.);o+=vec3(1.4,.8,.45)*s*.55*(1.-c.a);if(enK>0.&&c.a<.02){vec3 R=reflect(-V,N);float f=.22+.70*pow(1.-clamp(dot(N,V),0.,1.),3.);o=mix(o,mirror(R,.7)*mix(vec3(1.),a,.3),f*enK*smoothstep(.18,.50,max(a.r,max(a.g,a.b))));}o+=a*c.a*4.2;o=mix(o,vec3(2.2,2.0,1.9),clamp(fl,0.,1.)*.45);if(fl<-.01)o=mix(o*.55,vec3(2.6,.55,1.7)*(.4+.6*pow(1.-clamp(dot(N,V),0.,1.),1.5)),-fl);thin=.3;gl_FragColor=vec4(haze(o,w),1.);}`;
const partMat=new T.ShaderMaterial({uniforms:GU,vertexShader:PVS,fragmentShader:PFS,side:T.DoubleSide}),partOL=new T.ShaderMaterial({side:T.BackSide,uniforms:GU,vertexShader:`uniform float px;void main(){vec4 q=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;
#endif
vec4 v=modelViewMatrix*q;v.xyz+=normalize(normalMatrix*m)*px*clamp(-v.z,1.,16.);gl_Position=projectionMatrix*v;}`,fragmentShader:'void main(){gl_FragColor=vec4(.030,.014,.030,1.);}'}),partSD=depthMat(`void main(){vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
gl_Position=projectionMatrix*modelViewMatrix*q;}`,GU);
// shape builder: sh(geometry, colour, glow, x,y,z, rx,ry,rz, sx,sy,sz)
function Build(){const P=[],N=[],C=[],c=new T.Color(),e=new T.Euler(),m=new T.Matrix4(),q=new T.Quaternion();const b={add(g,col,gl=0,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){g=g.index?g.toNonIndexed():g.clone();m.compose(V3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),V3(sx,sy,sz));g.applyMatrix4(m);g.computeVertexNormals&&0;const p=g.attributes.position,n=g.attributes.normal;c.set(col);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c.r,c.g,c.b,gl)}return b},
 done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('col',new T.Float32BufferAttribute(C,4));g.computeBoundingSphere();return g}};return b}
const BX=(x,y,z,r=.18)=>{// box with cut corners
 const s=new T.Shape(),a=x/2,b=y/2,k=Math.min(x,y)*r;s.moveTo(-a+k,-b);s.lineTo(a-k,-b);s.lineTo(a,-b+k);s.lineTo(a,b-k);s.lineTo(a-k,b);s.lineTo(-a+k,b);s.lineTo(-a,b-k);s.lineTo(-a,-b+k);s.closePath();const bv=Math.min(z,k)*.5,g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,z-bv*2),bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.6,bevelOffset:-bv*.6,bevelSegments:1,curveSegments:1});g.translate(0,0,-z/2+bv);return g},CY=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),SP=(r,a=16,b=11)=>new T.SphereGeometry(r,a,b),TO=(r,t,a=8,b=22,arc=TAU)=>new T.TorusGeometry(r,t,a,b,arc);
function holdMesh(geo){const o=new T.Group();for(const[m,l]of[[partMat,LAY.M],[partOL,LAY.M],[partSD,LAY.S]]){const k=new T.Mesh(geo,m);k.frustumCulled=false;k.layers.set(l);if(m==partMat)k.layers.enable(LAY.R);o.add(k)}o.matrixAutoUpdate=false;return o}
// a thing held in a hand (side L or R), or worn on any other joint. Built pointing along +y with its top towards +z
const TW=new T.Matrix4();
function held(RG,side,geo,off,dir,up=[0,0,1]){const o=holdMesh(geo),i=RG.ID[side.length>1?side:'hand'+side],D=V3(...dir).normalize(),X=V3(...up).cross(D).negate().normalize().negate(),Z=X.clone().cross(D),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,D,Z)),A=new T.Matrix4(),L=new T.Matrix4(),one=V3(1,1,1),p=V3(...off),tip=V3();
 return{o,side,tip,k:1,len:0,put(k=1){o.visible=k>.02;L.compose(p,q,one.setScalar(k));if(this.tw)L.multiply(TW.makeRotationX(this.tw));A.compose(RG.gp[i],RG.gq[i],one.setScalar(1));o.matrix.multiplyMatrices(A,L);tip.set(0,this.len,this.tz||0).applyMatrix4(o.matrix)}}}
// everything he carries: guns this much there, the blade this much in his hand and the rest of it put away
const carry=(w,gun,mel)=>{for(const g of w.gun)g.put(gun);if(w.mel){w.mel.put(mel);w.away.put(1-mel);if(w.sheath)w.sheath.put()}};
const worn=(RG,bone,geo,at,dir,up)=>{const p=RG.piv[RG.ID[bone]];return held(RG,bone,geo,[at[0]-p.x,at[1]-p.y,at[2]-p.z],dir,up)};
const WEAPONS={
 barty(RG){const g=Build(),G=0xd8a94a,I=0xf2e6d2,D=0x2a1a22;g.add(BX(.020,.120,.022,.3),I,0,0,.050,.006).add(CY(.0072,.0085,.150,10),0x8b8fa3,0,0,.085,.012).add(CY(.0105,.0105,.016,12),G,0,0,.152,.012).add(CY(.0105,.0105,.010,12),G,0,0,.095,.012).add(SP(.0085,12,8),0xff4a58,1,0,.158,.012).add(BX(.016,.030,.058,.3),0x6b2430,0,0,-.004,-.018,.35).add(SP(.0125,12,8),G,0,0,-.013,-.046).add(TO(.013,.0022,6,16),G,0,0,.022,-.014,0,Math.PI/2).add(BX(.024,.040,.012,.3),G,0,0,.020,.016);
  const gun=held(RG,'L',g.done(),[-.006,-.058,.010],[0,-1,.06]);gun.len=.16;const S=SABRE_,put=L=>{const b=Build();for(const[g,c,k]of L)b.add(g,c,k);return b.done()},sg=put(S.parts(T)),sw=held(RG,'R',sg,S.at,S.dir,S.edge);sw.len=S.len;sw.tz=S.tz;
  // the scabbard on his left hip, outside the coat, edge down. The blade in it is the same shape, so it fits
  const at=[.160,.650,.055],di=[.10,-.80,-.60],ed=[0,-.60,.80],aw=worn(RG,'hips',sg,at,di,ed),sc=worn(RG,'hips',put(S.sheath(T)),at,di,ed);return{all:[gun,sw,aw,sc],gun:[gun],mel:sw,away:aw,sheath:sc}},
 moss(RG){const g=Build(),A=0x2f6f5c,S=0x9aa3ad,Y=0xf0b53a;g.add(CY(.030,.034,.115,12),A,0,0,.055,.012).add(CY(.022,.022,.105,12),S,0,0,.150,.012).add(TO(.0225,.0055,7,18),Y,0,0,.196,.012,Math.PI/2).add(CY(.015,.015,.012,12),0x7dffb0,1,0,.198,.012).add(BX(.050,.052,.050,.25),S,0,0,.020,.040).add(CY(.024,.024,.034,12),Y,0,0,.075,.056,0,0,Math.PI/2).add(BX(.022,.034,.075,.3),0x3a2a20,0,0,-.006,-.028,.3).add(CY(.007,.007,.10,8),S,0,.030,.095,.012).add(CY(.007,.007,.10,8),S,0,-.030,.095,.012);
  const gun=held(RG,'L',g.done(),[-.004,-.058,.012],[0,-1,.05]);gun.len=.21;const s=Build(),R=0xb63a2c,K=0xc4ccd4;// a spanner nearly as long as he is
  s.add(BX(.030,.62,.020,.35),K,0,0,.20,0).add(BX(.018,.50,.024,.3),R,0,0,.20,0).add(CY(.050,.050,.030,6),K,0,0,-.135,0,Math.PI/2).add(CY(.028,.028,.034,6),0x1a1420,0,0,-.135,0,Math.PI/2).add(BX(.115,.075,.040,.35),K,0,0,.545,0).add(BX(.040,.115,.040,.3),K,0,-.052,.612,0,0,0,.16).add(BX(.040,.095,.040,.3),K,0,.054,.604,0,0,0,-.22).add(BX(.030,.020,.044,.3),0x7dffb0,1,0,.575,0);for(const y of[-.03,.0,.03])s.add(CY(.021,.021,.012,10),0x2a1a18,0,0,y,0);
  const sg=s.done(),sw=held(RG,'R',sg,[.006,-.060,.012],[0,-.80,.60],[1,0,0]);sw.len=.66;
  // across his back, handle up by his right shoulder
  const aw=worn(RG,'chest',sg,[-.150,.985,-.122],[.50,-.86,.02],[0,0,1]);return{all:[gun,sw,aw],gun:[gun],mel:sw,away:aw}},
 teo(RG){const mk=()=>{const g=Build(),Y=0xf0b53a,K=0x23252e,S=0x8d95a6;g.add(BX(.021,.112,.030,.25),K,0,0,.048,.010).add(BX(.017,.120,.012,.3),Y,0,0,.052,.028).add(CY(.0062,.0062,.05,10),S,0,0,.118,.012).add(CY(.0088,.0088,.012,10),0xffb347,1,0,.140,.012).add(BX(.016,.028,.060,.3),0x3b2a22,0,0,-.006,-.022,.28).add(BX(.012,.022,.042,.2),S,0,0,.050,-.020).add(BX(.006,.018,.010,.2),Y,0,0,-.002,.034);return g.done()};
  const L=held(RG,'L',mk(),[-.004,-.055,.012],[0,-1,.05]),R=held(RG,'R',mk(),[.004,-.055,.012],[0,-1,.05]);L.len=R.len=.145;return{all:[L,R],gun:[L,R],mel:null}}};
