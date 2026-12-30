// Barty's skeleton: 27 joints, legs planted by solving hip-knee-ankle, coat tails that lag and swing. Shared by his page and the games.
window.RIG=function(T,BONES){
const V=(x,y,z)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),n=BONES.length,ID={};BONES.forEach((b,i)=>ID[b[0]]=i);
const piv=BONES.map(b=>V(...b[2])),off=BONES.map((b,i)=>b[1]<0?piv[i].clone():piv[i].clone().sub(piv[b[1]])),gp=BONES.map(()=>V()),gq=BONES.map(()=>Q()),lq=BONES.map(()=>Q()),mats=new Float32Array(n*12+4),E=new T.Euler(),t1=V(),t2=V(),t3=V(),q1=Q(),q2=Q();
const set=(b,x,y,z,o='YXZ')=>{E.set(x,y,z,o);lq[ID[b]].setFromEuler(E)};
const LEG=['L','R'].map(k=>{const h=ID['thigh'+k],s=ID['shin'+k],f=ID['foot'+k];return{k,h,s,f,s1:k=='L'?1:-1,d1:off[s].clone().normalize(),d2:off[f].clone().normalize(),l1:off[s].length(),l2:off[f].length()}});
const fk=i=>{const p=BONES[i][1];if(p<0){gp[i].copy(off[i]).add(ROOT);gq[i].copy(lq[i])}else{gp[i].copy(off[i]).applyQuaternion(gq[p]).add(gp[p]);gq[i].multiplyQuaternions(gq[p],lq[i])}},ROOT=V();
// pose: every number is an angle in radians or a distance in his own units (he stands 1.146 tall)
const P0={rx:0,ry:0,rz:0,rp:0,ryw:0,rr:0,sx:0,sy:0,sz:0,cx:0,cy:0,cz:0,hx:0,hy:0,hz:0,
 lax:0,lay:0,laz:0,law:0,lex:0,ley:0,lhx:0,lhy:0,lhz:0,rax:0,ray:0,raz:0,raw:0,rex:0,rey:0,rhx:0,rhy:0,rhz:0,
 lfx:0,lfy:0,lfz:0,lfp:0,lfw:0,rfx:0,rfy:0,rfz:0,rfp:0,rfw:0,blink:0,talk:0,swd:0};
const K=Object.keys(P0),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const tl={v:[0,0,0,0,0,0,0,0],a:[0,0,0,0,0,0,0,0]};// coat springs: tail L/R fwd-back, side L/R fwd-back, tail sway, side sway
// loose hair: how far the tips are from where they'd hang, on a spring, in the world. It lags behind the head, swings past when the head stops, and stirs in the breeze. Which bits are loose is worked out in faces.js (looseHair) and kept in the last joint number, from 128 up. rig.at is the model, so walking and turning count too
const HD=ID.head,HC=[0,piv[HD].y+.075,piv[HD].z-.005],hr={p:V(),v:V(),x:V(),xv:V(),w:V(),q:Q(),t:0,on:0},h1=V(),h2=V();
function hair(dt){const at=api.at,h=Math.min(dt||0,.05),o=n*12;h1.set(0,.12,0).applyQuaternion(gq[HD]).add(gp[HD]);const sc=at?at.scale.x:1;if(at){at.updateMatrixWorld();h1.applyMatrix4(at.matrixWorld)}
 if(!h||!hr.on||h1.distanceTo(hr.p)>.6){hr.p.copy(h1);hr.v.set(0,0,0);hr.x.set(0,0,0);hr.xv.set(0,0,0);hr.on=1}else{hr.t+=h;h2.copy(h1).sub(hr.p).divideScalar(h);hr.p.copy(h1);hr.v.lerp(h2,1-Math.exp(-h*30));
  h2.copy(hr.v).multiplyScalar(-.0075);h2.y*=.6;h2.x+=.0016*Math.sin(hr.t*.9)+.0010*Math.sin(hr.t*2.3);h2.z+=.0014*Math.sin(hr.t*.7+1);
  for(let i=0;i<2;i++){hr.xv.addScaledVector(h1.copy(h2).sub(hr.x),130*h/2).multiplyScalar(Math.exp(-h*4.5));hr.x.addScaledVector(hr.xv,h/2)}if(hr.x.length()>.028)hr.x.setLength(.028)}
 q1.copy(gq[HD]);if(at)q1.premultiply(at.getWorldQuaternion(q2));h1.copy(hr.x).applyQuaternion(q1.invert());mats[o]=h1.x;mats[o+1]=h1.y;mats[o+2]=h1.z;mats[o+3]=hr.t}
function solve(p,dt,vel){
 ROOT.set(p.rx,p.ry,p.rz);set('hips',p.rp,p.ryw,p.rr);set('spine',p.sx,p.sy,p.sz);set('chest',p.cx,p.cy,p.cz);set('neck',p.hx*.25,p.hy*.28,p.hz*.25);set('head',p.hx*.75,p.hy*.72,p.hz*.75);
 for(const[k,s,a]of[['L',1,'l'],['R',-1,'r']]){const X=p[a+'ax'],Y=p[a+'ay'],Z=p[a+'az'];// Z lifts the arm out to the side, X swings it forward (+)
  const up=cl(Math.max(Math.abs(Z),Math.abs(X)*.6)-.1,0,1.6);set('clav'+k,-X*.10,s*Math.max(0,X)*-.06,s*(up*.20),'YZX');E.set(-X*.92,s*Y,s*Z*.82,'YZX');lq[ID['arm'+k]].setFromEuler(E).multiply(q1.setFromAxisAngle(t3.set(0,1,0),s*p[a+'aw']));set('fore'+k,-p[a+'ex'],s*p[a+'ey'],0,'XYZ');set('hand'+k,-p[a+'hx'],s*p[a+'hy'],s*p[a+'hz'])}
 for(const b of['hips','spine','chest','neck','head','clavL','armL','foreL','handL','clavR','armR','foreR','handR'])fk(ID[b]);
 for(const L of LEG){const a=L.s1>0?'l':'r';gp[L.h].copy(off[L.h]).applyQuaternion(gq[0]).add(gp[0]);const A=t1.set(piv[L.f].x+p[a+'fx'],piv[L.f].y+p[a+'fy'],piv[L.f].z+p[a+'fz']),D=t2.copy(A).sub(gp[L.h]);let d=D.length();const m=(L.l1+L.l2)*.9995;if(d>m){D.multiplyScalar(m/d);d=m}D.normalize();
  const c=cl((L.l1*L.l1+d*d-L.l2*L.l2)/(2*L.l1*d),-1,1),an=Math.acos(c),yw=p[a+'fw']*.55+p.ryw*.45,pole=t3.set(Math.sin(yw),0,Math.cos(yw));pole.addScaledVector(D,-pole.dot(D)).normalize();
  const u=V().copy(D).multiplyScalar(Math.cos(an)).addScaledVector(pole,Math.sin(an));
  q1.setFromAxisAngle(t3.set(0,1,0),yw);const r1=L.d1.clone().applyQuaternion(q1);q2.setFromUnitVectors(r1,u);gq[L.h].multiplyQuaternions(q2,q1);gp[L.s].copy(off[L.s]).applyQuaternion(gq[L.h]).add(gp[L.h]);
  const an2=gp[L.h].clone().addScaledVector(D,d),u2=an2.clone().sub(gp[L.s]).normalize();q1.setFromAxisAngle(t3.set(0,1,0),yw*.8+p[a+'fw']*.2);const r2=L.d2.clone().applyQuaternion(q1);q2.setFromUnitVectors(r2,u2);gq[L.s].multiplyQuaternions(q2,q1);gp[L.f].copy(an2);E.set(p[a+'fp'],p[a+'fw'],0,'YXZ');gq[L.f].setFromEuler(E);L.sw=Math.atan2(u.z,-u.y);L.out=Math.atan2(u.x*L.s1,-u.y)}
 // the coat: pushed out by whichever leg is behind or beside it, then left to hang and lag
 const hp=p.rp,bk=LEG.map(L=>L.sw),rest=LEG.map(L=>Math.atan2(L.d1.z,-L.d1.y)),lag=vel||0,tg=[0,0,0,0,0,0];
 LEG.forEach((L,i)=>{const s=bk[i]-rest[i];tg[i]=cl(Math.min(s*.9,0)-.0+hp*.55-lag*.10+cl(s,0,.5)*.18,-1.2,.5);tg[2+i]=cl(s*.62+hp*.2-lag*.05,-.9,1.3);tg[4+i]=cl((L.out-Math.atan2(L.d1.x*L.s1,-L.d1.y))*.75+Math.abs(s)*.10+.012,-.05,.8)});
 const h=Math.min(dt||0,.05),kk=70,cd=9;for(let i=0;i<6;i++){if(!dt){tl.a[i]=tg[i];tl.v[i]=0;continue}for(let j=0;j<2;j++){tl.v[i]+=((tg[i]-tl.a[i])*kk-tl.v[i]*cd)*h/2;tl.a[i]+=tl.v[i]*h/2}}
 LEG.forEach((L,i)=>{const s=L.s1,T_=tl.a[i],S_=tl.a[2+i],O_=tl.a[4+i],vt=cl(tl.v[i]*.10,-.3,.3),vs=cl(tl.v[2+i]*.08,-.3,.3);
  // the coat hangs from the hips but gravity keeps it upright, so undo most of the pelvis tilt
  set('tail'+L.k,-(T_)-0,0,s*O_*.35);set('tailb'+L.k,vt+T_*.12,0,s*O_*.1);set('side'+L.k,-S_,0,s*O_);set('sideb'+L.k,vs+S_*.12,0,-s*O_*.25);for(const b of['tail','tailb','side','sideb'])fk(ID[b+L.k]);
  // softer coats may have more joints: a third link at the hem (tailc, sidec), and a panel between tail and side (tailm, tailmb). A coat without them is moved as before
  const on=n=>ID[n+L.k]!=null,M_=(T_+S_)/2,vm=(vt+vs)/2,wv=.05*Math.sin((tl.t||0)*1.3+i*1.7);
  if(on('tailc')){set('tailc'+L.k,vt*1.5+T_*.10+wv,0,s*O_*.08);fk(ID['tailc'+L.k])}if(on('sidec')){set('sidec'+L.k,vs*1.5+S_*.10-wv,0,-s*O_*.15);fk(ID['sidec'+L.k])}
  if(on('tailm')){set('tailm'+L.k,-M_,0,s*O_*.7);fk(ID['tailm'+L.k]);if(on('tailmb')){set('tailmb'+L.k,vm*2.5+M_*.22+wv,0,-s*O_*.1);fk(ID['tailmb'+L.k])}}});tl.t=(tl.t||0)+(dt||0);
 for(let i=0,o=0;i<n;i++){const q=gq[i],x=q.x,y=q.y,z=q.z,w=q.w,a=1-2*(y*y+z*z),b=2*(x*y-z*w),c=2*(x*z+y*w),d=2*(x*y+z*w),e=1-2*(x*x+z*z),f=2*(y*z-x*w),g=2*(x*z-y*w),h_=2*(y*z+x*w),k=1-2*(x*x+y*y),v=piv[i],p_=gp[i];
  mats[o++]=a;mats[o++]=b;mats[o++]=c;mats[o++]=p_.x-(a*v.x+b*v.y+c*v.z);mats[o++]=d;mats[o++]=e;mats[o++]=f;mats[o++]=p_.y-(d*v.x+e*v.y+f*v.z);mats[o++]=g;mats[o++]=h_;mats[o++]=k;mats[o++]=p_.z-(g*v.x+h_*v.y+k*v.z)}
 hair(dt);return mats}
const GLSL=`uniform vec4 bn[${n*3+1}];attribute vec4 si,sw;vec4 b0,b1,b2;void rig(){b0=b1=b2=vec4(0.);for(int j=0;j<4;j++){int k=int(j==0?si.x:j==1?si.y:j==2?si.z:si.w>127.?0.:si.w)*3;float w=j==0?sw.x:j==1?sw.y:j==2?sw.z:sw.w;b0+=bn[k]*w;b1+=bn[k+1]*w;b2+=bn[k+2]*w;}}vec3 rp(vec3 p){vec4 q=vec4(p,1.);if(si.w>127.){vec4 h=bn[${n*3}];float k=(si.w-127.)/128.;vec3 d=normalize(p-vec3(${[0,1,2].map(i=>(HC[i]).toFixed(4))})),o=h.xyz+(.0016+.10*length(h.xyz))*sin(h.w*vec3(2.3,1.9,2.6)+p.yzx*vec3(95.,70.,85.)+d*5.);q.xyz+=(o-d*min(dot(o,d),0.))*k;}return vec3(dot(b0,q),dot(b1,q),dot(b2,q));}vec3 rn(vec3 v){return normalize(vec3(dot(b0.xyz,v),dot(b1.xyz,v),dot(b2.xyz,v)));}`;
const api={solve,P0,K,ID,gp,gq,piv,mats,GLSL,n,at:null,hair:hr,HC};return api};
// blink and speech, painted on in his face's own flat coordinates (q runs 0-1 over a 410 x 470 patch)
window.FACE_=`uniform float bk,mo;vec2 fshift(vec2 q){vec2 a=vec2(q.x*410.,(1.-q.y)*470.);float w=smoothstep(352.,360.,a.y)*(1.-smoothstep(396.,436.,a.y))*(1.-smoothstep(50.,95.,abs(a.x-203.)));q.y+=w*mo*11./470.;return q;}
vec4 fpaint(vec4 d,vec2 q){vec2 a=vec2(q.x*410.,(1.-q.y)*470.);if(mo>.02){vec2 e=vec2((a.x-203.)/(36.+6.*mo),(a.y-355.-9.5*mo)/(1.5+12.5*mo));float r=length(e),m=1.-smoothstep(.82,1.,r);vec3 k=mix(vec3(.24,.06,.08),vec3(.62,.24,.24),smoothstep(.1,.75,e.y)*.8);k=mix(k,vec3(.93,.90,.87),(1.-smoothstep(-.52,-.40,e.y))*step(.25,mo));k=mix(vec3(.20,.08,.09),k,1.-smoothstep(.78,.92,r));d.rgb=mix(d.rgb,k,m*smoothstep(.02,.12,mo));}
 if(bk>.01){float s=a.x<200.?(a.x-55.)/95.:(343.-a.x)/96.;if(s>0.&&s<1.){float up=153.5+21.*pow(s,4.5),lo=163.+13.*pow(s,.6)+13.*sin(3.1416*pow(s,.85)),y=mix(up,lo-2.,bk);float in_=step(up-1.,a.y)*(1.-smoothstep(y-1.,y+.5,a.y));d.rgb=mix(d.rgb,vec3(.93,.80,.71)*(1.-.10*smoothstep(up+7.,up,a.y)),in_*smoothstep(.0,.35,bk));float w=mix(5.,2.3,s)*smoothstep(0.,.10,s)*smoothstep(1.02,.92,s);d.rgb=mix(d.rgb,vec3(.09,.05,.07),(1.-smoothstep(w*.7,w+1.,abs(a.y-y)))*smoothstep(.05,.4,bk));
  float und=step(lo-1.,a.y)*(1.-smoothstep(lo+2.,lo+7.,a.y));d.rgb=mix(d.rgb,vec3(.945,.835,.745),und*bk*.85);}}return d;}`;
// the same blink and speech, laid onto the new head's own eyes and mouth
window.HEAD_=`vec3 hface(vec3 c,vec3 p,vec3 n){if(p.z>.02&&n.z>.05&&(bk>.01||mo>.02)){vec2 a=vec2(203.+p.x*4067.,168.+(1.0515-p.y+.0027*smoothstep(.010,.034,1.0515-p.y))*4310.);if(a.y<175.)a.y=175.-(175.-a.y)*.86;vec4 d=fpaint(vec4(c,1.),vec2(a.x/410.,1.-a.y/470.));c=mix(c,d.rgb,smoothstep(.05,.25,n.z));}return c;}`;
// his sabre. Built pointing up y, edge towards -z, curving back towards +z. at, dir and edge say how it sits in his right hand
window.SABRE_={at:[.010,-.067,.014],dir:[-.02,-.80,.60],edge:[0,-.60,-.80],len:.60,tz:.056,
 bend:y=>.056*Math.pow(Math.max(0,y-.05)/.55,2),
 // a shape swept along that curve: rings = [[y, how thick, how deep]], section = [[x,z]] going round, edge first
 sweep(T,rings,sec){const P=[],pt=([y,a,b],[x,z])=>[x*a,y,this.bend(y)+z*b],n=sec.length;for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=pt(rings[i],sec[j]),b=pt(rings[i],sec[(j+1)%n]),c=pt(rings[i+1],sec[j]),d=pt(rings[i+1],sec[(j+1)%n]);P.push(...a,...c,...b,...b,...c,...d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g},
 // every part as [shape, colour, glow]
 parts(T){const G=0xd8a94a,D=0x2a1a22,L=[],cy=(a,b,h,y,n=12)=>new T.CylinderGeometry(a,b,h,n).translate(0,y,0),W=[[0,-.5],[.42,.08],[.34,.5],[-.34,.5],[-.42,.08]],R=[];
  for(let i=0;i<=18;i++){const u=i/18,y=.05+.55*u,k=u<.84?1-.22*u:(1-.22*.84)*Math.sqrt(Math.max(0,1-Math.pow((u-.84)/.16,2)))+.0;R.push([y,.0085*(1-.45*u)*Math.max(.05,k),.0265*Math.max(.02,k)])}
  L.push([this.sweep(T,R,W),0xeef2fb,.20]);
  L.push([cy(.0072,.0066,.088,.000),D,0],[new T.SphereGeometry(.0105,12,8).scale(1,.9,1.15).translate(0,-.048,.001),G,0]);for(let i=0;i<7;i++)L.push([new T.TorusGeometry(.0074,.0012,5,12).rotateX(Math.PI/2).translate(0,-.034+i*.011,0),G,0]);
  L.push([new T.CylinderGeometry(.021,.024,.0055,18).scale(.82,1,1.45).translate(0,.047,-.006),G,0]);// the plate
  {const c=new T.CatmullRomCurve3([[0,.046,-.036],[0,.030,-.046],[0,.000,-.047],[0,-.030,-.036],[0,-.050,-.006]].map(p=>new T.Vector3(...p)));L.push([new T.TubeGeometry(c,18,.0036,7),G,0])}// the bow over his knuckles
  {const c=new T.CatmullRomCurve3([[.013,.046,-.028],[.021,.026,-.036],[.018,.000,-.040],[.006,-.022,-.041]].map(p=>new T.Vector3(...p)));L.push([new T.TubeGeometry(c,12,.0026,6),G,0])}
  L.push([new T.CylinderGeometry(.0034,.0040,.026,8).rotateX(Math.PI/2).translate(0,.047,.036),G,0],[new T.SphereGeometry(.0066,10,8).translate(0,.047,.050),G,0]);return L},
 sheath(T){const E=Array.from({length:10},(_,i)=>[Math.sin(i/10*6.2832),-Math.cos(i/10*6.2832)]),G=0xd8a94a,s=(a,b,r,z,n=1)=>this.sweep(T,Array.from({length:n+1},(_,i)=>[a+(b-a)*i/n,r,z]),E);
  return[[s(.068,.615,.0088,.0172,14),0x1c1420,0],[s(.060,.095,.0112,.0200),G,0],[s(.165,.180,.0108,.0194),G,0],[s(.300,.315,.0106,.0190),G,0],[this.sweep(T,[[.545,.0100,.0186],[.590,.0106,.0192],[.625,.0086,.0150],[.640,.0030,.0050]],E),G,0]]}};
// the same sabre as one object, for the Hangar
window.SABRE=function(T,rg,game){const P=[],N=[],C=[],c_=new T.Color(),A_=SABRE_;for(let[g,c]of A_.parts(T)){g=g.index?g.toNonIndexed():g;c_.set(c);const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c_.r,c_.g,c_.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('col',new T.Float32BufferAttribute(C,3));
 const m=new T.Mesh(g,new T.ShaderMaterial({side:2,vertexShader:'attribute vec3 col;varying vec3 c,n;void main(){c=col;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c,n;void main(){vec3 N=normalize(n);float l=dot(N,normalize(vec3(.4,.7,.6)));vec3 k=c*(l>.15?1.:.66)+vec3(.35)*smoothstep(.90,.96,l);'+(game?'k=pow(k,vec3(2.))*1.3;':'')+'gl_FragColor=vec4(k,1.);}'}));
 const o=new T.Mesh(g,new T.ShaderMaterial({side:1,uniforms:{px:{value:.001}},vertexShader:'uniform float px;void main(){vec4 v=modelViewMatrix*vec4(position,1.);v.xyz+=normalize(normalMatrix*normal)*px*-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:'void main(){gl_FragColor=vec4('+(game?'.012,.006,.01':'.10,.05,.09')+',1.);}'}));
 const h=new T.Group();h.add(m,o);h.matrixAutoUpdate=false;m.frustumCulled=o.frustumCulled=false;const L=new T.Matrix4(),A=new T.Matrix4(),B=new T.Matrix4(),dir=new T.Vector3(...A_.dir).normalize(),ed=new T.Vector3(...A_.edge),bk=ed.addScaledVector(dir,-ed.dot(dir)).normalize().negate(),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(dir,bk),dir,bk)),one=new T.Vector3();let k=0;
 const i=rg.ID.handR,loc=new T.Vector3(...A_.at);h.put=s=>{h.visible=s>.02;if(!h.visible)return;L.compose(loc,q,one.setScalar(s));A.compose(rg.gp[i],rg.gq[i],one.setScalar(1));h.matrix.multiplyMatrices(A,L)};h.ol=o;return h};
