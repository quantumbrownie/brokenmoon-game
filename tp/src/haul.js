// ---------- inside the Longer Haul: a stretch of one of her living rings, answering a distress call ----------
// The floor is the inside of a wheel: the further along you look, the more it climbs. Everything is laid out flat (x across, h up from the floor, z along) and bent by at().
// Rooms, doors, cover and robots are plain lists, so another station can be made from the same parts. Who attacks is only in the z list at the end
const HAUL_=(()=>{const{NZ_,noiseTex}=SALT_.kit,RR_=170,Y0=.5;
// rooms: middle x and z, half width, half length, height. Doors: where along the ring. Tall things in a room: x, z, half width, half length
const RM=[[0,48,8,12,6],[0,19,9,14,6.4],[0,-12,12,14,8.6],[0,-43,10,14,7.4]],DR=[34.5,3.5,-27.5,-58.5],DW=2.4,DHH=3.7;
const TALL=[];for(const s of[-1,1]){for(const z of[26,19,12])TALL.push([s*7.3,z,1.7,.35]);for(const z of[-5,-19])TALL.push([s*5.2,z,.75,.75]);for(const z of[-36,-50])TALL.push([s*4.6,z,.65,.65])}
// beds, which stand in the way but have their own shape
const BED=[];for(const s of[-1,1])for(const z of[29.5,22.5,15.5,8.5])BED.push([s*8.15,z,.85,1.35]);
const PT_=[[0,48,13],[0,19,16],[0,-12,16],[0,-43,16]],LOCK=[10,-43,2.1],PAD=[-7.4,-43];
// hatches in the ceiling that the robots drop from
const VENT=[[[-5,39.5],[2,40.2],[0,43.4],[-5.5,45],[5.5,45]],[[-2.6,8],[2.6,8],[0,12],[-2.8,16],[2.8,16],[0,20],[-2.8,24],[2.8,24]],[[-8.5,-23],[8.5,-23],[0,-22],[-9,-12],[9,-12],[0,-14],[-8.5,-3],[8.5,-3]],[[-7,-54],[0,-54],[7,-54],[-2,-48],[4,-46],[0,-40],[7,-36],[-7,-35]]];
const door=DR.map(()=>({k:0,open:false})),gy=z=>Y0+RR_-Math.sqrt(RR_*RR_-z*z);
const sbox=(x,z,b)=>{const X=x-b[0],Z=z-b[1],u=Math.abs(X)-b[2],v=Math.abs(Z)-b[3],sx=X<0?-1:1,sz=Z<0?-1:1;if(u>0&&v>0){const q=Math.hypot(u,v);return[q,u/q*sx,v/q*sz]}return u>v?[u,sx,0]:[v,0,sz]};
function fieldH(x,z){let b=null;for(const r of RM){const q=sbox(x,z,r);if(!b||q[0]<b[0])b=q}for(let i=0;i<4;i++)if(door[i].open){const q=sbox(x,z,[0,DR[i]-(i>2?1.2:0),DW,i>2?5.2:4]);if(q[0]<b[0])b=q}for(const t of z>5&&z<33?[...TALL,...BED]:TALL){const q=sbox(x,z,t);if(-q[0]>b[0])b=[-q[0],-q[1],-q[2]]}fq.d=b[0];fq.x=b[1];fq.z=b[2];return b[0]}
const roomAt=z=>{let k=0;RM.forEach((r,i)=>{if(Math.abs(z-r[1])<Math.abs(z-RM[k][1]))k=i});return k},roof=z=>Math.abs(z-DR[0])<1.5||Math.abs(z-DR[1])<1.5||Math.abs(z-DR[2])<1.5?DHH:RM[roomAt(z)][4];
// from the flat plan to the wheel
const at=(x,h,z)=>{const c=Math.sqrt(1-z*z/RR_/RR_);return V3(x,gy(z)+c*h,z-z/RR_*h)},turn=z=>new T.Quaternion().setFromAxisAngle(V3(1,0,0),-Math.asin(z/RR_)),frame_=(x,h,z)=>new T.Matrix4().compose(at(x,h,z),turn(z),V3(1,1,1));
const CREAM=0xdcd3c0,CRM2=0xc4b9a4,TEAL=0x3f6b70,GOLD=0xc8902f,RUST=0xa9502f,DARK=0x35343a,MID=0x6d6a6c,WOOD=0x9a6a40,WOOD2=0x7a5030,LEAF=[0x4f8a3c,0x76a548,0x35704a,0x9ab84e],CLOTH=[0xc8553a,0x3f7f8a,0xd8a544,0x7a5a90,0xd8cdb8];
const PANEL=0,FLOOR=1,TIMBER=2,SOFT=3,PLANT=4;
// collects shapes on the flat plan. sh: 1 while what is added should cast a shadow
function kit(){const P=[],N=[],C=[],F=[],G_=[],S=[],c=new T.Color(),e=new T.Euler(),q=new T.Quaternion(),m=new T.Matrix4();const k={sh:0,
 add(g,col,kind=PANEL,gl=0,x=0,h=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;g.applyMatrix4(m.compose(V3(x,h,z),q.setFromEuler(e.set(rx,ry,rz)),V3(1,1,1)));const p=g.attributes.position,n=g.attributes.normal;c.set(col);for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),d=p.getZ(i),s=d/RR_,o=Math.sqrt(1-s*s),u=n.getY(i),v=n.getZ(i),w=at(a,b,d);if(k.sh)S.push(P.length/3);P.push(w.x,w.y,w.z);N.push(n.getX(i),u*o+v*s,v*o-u*s);C.push(c.r,c.g,c.b,gl);F.push(a,b,d,kind);G_.push(n.getX(i),u,v)}return k},
 // a box standing on h
 box(x,h,z,w,t,d,col,kind,gl,ry=0,rx=0,rz=0){return k.add(new T.BoxGeometry(w,t,d,1,1,ry?1:Math.max(1,Math.ceil(d/2.5))),col,kind,gl,x,h+t/2,z,rx,ry,rz)},
 geo(){const g=new T.BufferGeometry();for(const[n,a,s]of[['position',P,3],['normal',N,3],['col',C,4],['fp',F,4],['fn',G_,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.computeBoundingSphere();return g},
 shade(){const g=new T.BufferGeometry(),A=[];for(const i of S)A.push(P[i*3],P[i*3+1],P[i*3+2]);g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.computeBoundingSphere();return g}};return k}
const mat=()=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:GU,vertexShader:'attribute vec4 col,fp;attribute vec3 fn;varying vec4 c,f;varying vec3 w,n,m;void main(){c=col;f=fp;m=fn;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',
fragmentShader:SKYC+SHAD+HAZE+SHIP+NZ_+CTC+`varying vec4 c,f;varying vec3 w,n,m;void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),A=abs(m),V=normalize(cam-w);float L=length(w-cam),e=1.-smoothstep(12.,46.,L);vec2 u=A.x>A.z?f.zy:f.xy;if(A.y>.7)u=f.xz;vec4 a=nz(u*.07),b=nz(u*.31+.3),d=nz(u*1.1);vec3 k=c.rgb*c.rgb;float gl=.05,ao=1.;
if(f.w<.5){k*=.86+.28*b.r;vec2 q=abs(fract(u/vec2(1.6,1.25))-.5)*vec2(1.6,1.25);float s=min(.8-q.x,.625-q.y);k*=1.-.62*smoothstep(.022,.006,s)*e;k*=1.+.18*smoothstep(.05,.03,s)*smoothstep(.02,.03,s)*e;vec2 r=vec2(.8,.625)-q-.09;k*=1.-.45*smoothstep(.026,.014,length(r))*e;float ch=smoothstep(.73,.78,a.g*.45+d.r*.55);k=mix(k,vec3(.13,.115,.105),ch*.4);k*=mix(.70,1.,smoothstep(.0,.5,f.y+a.r*.5-.2));gl=.10;}
else if(f.w<1.5){vec2 q=abs(fract(u/1.2)-.5)*1.2;float s=.6-max(q.x,q.y);k*=.80+.40*b.g;k*=1.-.5*smoothstep(.02,.006,s)*e;vec2 g=fract(u*6.6667)-.5;k*=1.+(.20*smoothstep(.26,.14,length(g))-.05)*e*smoothstep(.05,.09,s);k*=1.-.30*smoothstep(.50,.64,a.r*.6+d.g*.4);gl=.34*(.5+b.b);ao=contact(w.xz,L);}
else if(f.w<2.5){vec2 q=A.y>.7||A.x>A.z?u.yx:u;float g=nz(vec2(q.x*.9,q.y*.07)).r;k*=.62+.75*g;k*=1.-.4*smoothstep(.03,.01,abs(fract(q.x*3.)-.5)*.33)*e*0.;gl=.10;}
else if(f.w<3.5){k*=.80+.30*d.r;k*=1.-.16*step(.5,fract(u.x*28.))*step(.5,fract(u.y*28.))*(1.-smoothstep(3.,9.,L));gl=0.;}
else{k*=.65+.8*d.g;gl=.06;}
float s=shadow(w+N*.04,.0014),kd=smoothstep(-.05,.8,dot(N,sd))*s;vec3 l=ship(w,N);if(f.w>3.5)l=max(l,ship(w,-N)*.8);
// corners are darker: near the floor, and on it near walls (that part is in the picture of the lamps)
if(A.y<.7)ao*=mix(.62,1.,smoothstep(0.,.9,f.y));if(m.y<-.7)ao*=.80;
vec3 o=k*(l*(.62+.75*kd)*ao+vec3(.030,.032,.042));vec3 Rf=reflect(-V,N);o+=ship(w+Rf*1.6,vec3(0.))*gl*(.10+.90*pow(1.-clamp(dot(N,V),0.,1.),4.))*ao*(.35+.65*s);
vec3 gw=c.rgb*c.rgb*c.a*3.2;gw*=mix(1.,.10,lfl*step(.4,c.g));o+=gw;gl_FragColor=vec4(haze(o,w),1.);}`});
function build(S){const W=new T.Group();S.add(W);const g0=HG;SEED=9091;GU.nzT=GU.nzT||{value:null};GU.nzT.value=GU.nzT.value||noiseTex();
 const g={x0:-24,z0:-76,w:48,l:152};g.W=g.w+1;g.L=g.l+1;g.a=new Float32Array(g.W*g.L);for(let j=0;j<g.L;j++)for(let i=0;i<g.W;i++)g.a[j*g.W+i]=gy(g.z0+j);const H=HG=g;COL=[];
 const M=mat(),K=RM.map(()=>kit()),HULL=kit(),LL=[],lamp=(x,z,k,r,t)=>LL.push([x,z,k,r,t]);
 // something to get behind: a row of round spots standing in for its shape
 const hide=(x,z,w,d,h)=>{const r=Math.min(w,d)/2,l=Math.max(w,d)/2-r,n=Math.max(1,Math.ceil(l*2/(r*1.1))+1);for(let i=0;i<n;i++){const t=n>1?(i/(n-1)*2-1)*l:0;COL.push({x:x+(w>=d?t:0),z:z+(w>=d?0:t),r:r*1.08,h})}};
 // ---- the shell of each room: floor, walls, ceiling, ribs and lights
 RM.forEach(([cx,cz,w,d,h],i)=>{const b=K[i],z0=cz-d,z1=cz+d,run=[[RUST,TEAL],[TEAL,RUST],[0x5f7a4e,GOLD],[GOLD,TEAL]][i];
  for(let z=z0;z<z1-.01;z+=2)b.box(cx,-.2,z+1,w*2,.2,2,[0x8d877f,0x86796a,0x8b8a80,0x7f7f84][i],FLOOR);
  if(i!=2)b.box(0,0,cz,3.0,.02,d*2,i==1?0xa04a3a:0x5f5d62,i==1?SOFT:FLOOR);for(const s of[-1,1])if(i!=1)b.box(s*1.6,0,cz,.14,.024,d*2,run[1],PANEL);
  b.box(0,h,cz,w*2-2.6,.3,d*2,CRM2);
  for(const s of[-1,1]){b.box(s*(w-.72),h-.92,cz,2.1,.18,d*2,CREAM,PANEL,0,0,0,-s*.785);
   // the side walls. Openings are windows on to the stars
   const win=i==1?[[29.5,1.1],[22.5,1.1],[15.5,1.1],[8.5,1.1]]:i==2?[[-1.6,2.9],[-8.6,2.9],[-15.4,2.9],[-22.4,2.9]]:i==3&&s>0?[[LOCK[1],LOCK[2]]]:[],lo=i==1?1.5:i==2?1.05:0,hi=i==1?3.1:i==2?6.2:4.2,X=s*(w+.2);
   if(lo)b.box(X,0,cz,.4,lo,d*2,run[0]);b.box(X,hi,cz,.4,h-hi,d*2,CREAM);let z=z1;for(const[a,r]of[...win,[z0-9,9]]){const n=Math.max(z0,a+r);if(z-n>.05)b.box(X,lo,(z+n)/2,.4,hi-lo,z-n,CREAM);z=a-r}
   if(!lo)b.box(X-s*.23,0,cz+(win.length?(d+LOCK[2])/2+.0:0),.08,1.15,win.length?d-LOCK[2]:d*2,run[0]);if(win.length&&!lo)b.box(X-s*.23,0,cz-(d+LOCK[2])/2,.08,1.15,d-LOCK[2],run[0]);
   if(!win.length)b.box(X-s*.25,1.15,cz,.1,.12,d*2,run[1]);
   for(const[a,r]of i<3?win:[]){b.box(X-s*.2,lo-.08,a,.3,.08,r*2+.2,WOOD,TIMBER);if(r>2)b.box(X,lo,a,.12,hi-lo,.12,MID)}
   // pipes along the top
   for(const[q,y,r,c]of[[.55,h-1.75,.10,GOLD],[.42,h-1.98,.07,TEAL]])b.add(new T.CylinderGeometry(r,r,d*2,8,Math.ceil(d)),c,PANEL,0,s*(w-q),y,cz,Math.PI/2)}
  for(let z=z0+2;z<z1;z+=4){for(const s of[-1,1]){b.box(s*(w-.12),0,z,.36,h-1.5,.42,CRM2);b.box(s*(w-.85),h-1.12,z,2.5,.32,.42,CRM2,PANEL,0,0,0,-s*.785)}b.box(0,h-.28,z,w*2-3,.3,.42,CRM2)}
  // light strips. The dead ones are grey
  const g_=i==2;for(let z=z0+4,j=0;z<z1-1;z+=4,j++)for(const s of[-1,1]){const dead=(j*3+(s>0?1:0)+i*2)%5==0,x=s*w*.46;b.box(x,h-.16,z,.5,.12,2.3,DARK);b.box(x,h-.2,z,.34,.06,2.1,dead?0x55534f:g_?0xf4e4ff:0xffe2b0,PANEL,dead?0:1);if(!dead)lamp(x,z,g_?1.12:1.05,g_?10:8.5,g_?1:.5)}
  for(const[x,z]of VENT[i]){for(const s of[-1,1]){b.box(x+s*.85,h-.14,z,.16,.2,1.86,GOLD);b.box(x,h-.14,z+s*.85,1.86,.2,.16,GOLD)}b.box(x,h-.02,z,1.6,.04,1.6,0x0c0b0d)}});
 // ---- the thick walls between rooms, each with a doorway, and the doors in them
 W.door=DR.map((z,i)=>{const w=13,h=9.4;for(const s of[-1,1])HULL.box(s*(DW+(w-DW)/2),0,z,w-DW,h,3,CREAM);HULL.box(0,DHH,z,DW*2,h-DHH,3,CREAM);for(let q=-1;q<2;q+=1)HULL.box(0,-.2,z+q,DW*2,.2,1,0x5a585c,FLOOR);
  for(const f of[-1,1]){const Z=z+f*1.53;for(const s of[-1,1])HULL.box(s*(DW+.2),0,Z,.4,DHH+.4,.16,GOLD);HULL.box(0,DHH,Z,DW*2,.4,.16,GOLD);for(const s of[-1,1])HULL.box(s*(DW+.40+(w-DW)/2),0,Z-f*.03,w-DW,1.15,.06,[TEAL,0x5f7a4e,GOLD,RUST][i])}
  const G_=new T.Group(),L=[-1,1].map(s=>{const b=Build();b.add(BX(DW+.05,DHH,.34,.06),RUST,0,s*DW/2,DHH/2,0);for(const f of[-1,1]){b.add(new T.BoxGeometry(DW-.5,.16,.05),0xe8dcc4,0,s*DW/2,1.0,f*.19).add(new T.BoxGeometry(DW-.5,.5,.05),DARK,0,s*DW/2,2.35,f*.19).add(new T.BoxGeometry(.12,DHH-.3,.06),GOLD,0,s*.10,DHH/2,f*.19)}const o=holdMesh(b.done());o.matrixAutoUpdate=true;G_.add(o);return o});
  const lt=[0xff4a30,0x7dffb0].map(c=>{const b=Build();for(const f of[-1,1])b.add(new T.BoxGeometry(1.7,.14,.10),c,1,0,DHH+.72,f*1.58);const o=holdMesh(b.done());o.matrixAutoUpdate=true;G_.add(o);return o});G_.applyMatrix4(frame_(0,0,z));W.add(G_);return{L,lt}});
 // ---- pillars and cabin walls
 for(const[x,z,w,d]of TALL){const i=roomAt(z),b=K[i],h=RM[i][4];b.sh=1;if(i==1){b.box(x,0,z,w*2,h-.6,d*2,CREAM);b.box(x,0,z,w*2+.04,1.15,d*2+.04,TEAL);b.box(x-Math.sign(x)*w,0,z,.16,h-.6,d*2+.1,WOOD,TIMBER)}else{b.add(new T.CylinderGeometry(w*.98,w*.98,h,8),i==2?0x8a9a68:CREAM,PANEL,0,x,h/2,z,0,Math.PI/8);b.add(new T.CylinderGeometry(w*1.16,w*1.16,.5,8),DARK,PANEL,0,x,.25,z,0,Math.PI/8);if(i==3)for(const y of[1.3,1.7])b.add(new T.CylinderGeometry(w*1.01,w*1.01,.2,8),GOLD,PANEL,0,x,y,z,0,Math.PI/8)}b.sh=0}
 const leaf=(b,x,h,z,s,c)=>{const g=new T.PlaneGeometry(.16*s,.95*s,1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/(.95*s)+.5;p.setXYZ(i,p.getX(i)*(t<.02?.3:t>.98?.1:1.25),t*.9*s*(1-.25*t),t*t*.55*s)}g.computeVertexNormals();b.add(g,c,PLANT,0,x,h,z,sr()*.5,sr()*TAU,0)};
 const bush=(b,x,h,z,w,d,n,s)=>{for(let i=0;i<n;i++)leaf(b,x+(sr()-.5)*w,h,z+(sr()-.5)*d,s*(.6+.7*sr()),LEAF[sr()*4|0])};
 const crate=(b,x,h,z,w,t,d,c)=>{b.box(x,h,z,w-.08,t-.04,d-.08,c);for(const s of[-1,1])for(const q of[-1,1])b.box(x+s*(w/2-.07),h,z+q*(d/2-.07),.16,t,.16,DARK);b.box(x,h+t*.42,z,w,.12,d,CREAM)};
 // ---- 1: where you dock. A welcome desk, benches and other people's luggage
 {const b=K[0];b.sh=1;b.box(-3.6,0,44.5,3.4,1.05,1.0,WOOD2,TIMBER);b.box(-3.6,1.05,44.5,3.7,.09,1.25,CREAM);b.box(-4.3,1.14,44.6,.7,.5,.08,DARK,PANEL,0,.2);hide(-3.6,44.5,3.6,1.2,1.14);
  for(const[x,z]of[[4.2,50],[-5.4,54]]){b.box(x,.38,z,.9,.12,3.0,WOOD,TIMBER);b.box(x+.42*Math.sign(x),.4,z,.1,.8,3.0,WOOD,TIMBER);for(const q of[-1.2,1.2])b.box(x,0,z+q,.7,.4,.12,DARK);hide(x,z,.95,3,.55)}
  for(const[x,z,h,w,t,d,c]of[[3.6,43.6,0,1.6,.9,1.2,TEAL],[3.4,43.5,.9,1.1,.7,.9,RUST],[5.1,43.9,0,1.1,.75,1.2,GOLD],[-5.9,39.2,0,1.5,1.1,1.5,RUST],[4.6,38.6,0,1.5,.8,1.1,GOLD],[4.7,38.6,.8,.9,.6,.8,TEAL]])crate(b,x,h,z,w,t,d,c);hide(4.2,43.7,2.7,1.3,1.4);hide(-5.9,39.2,1.5,1.5,1.1);hide(4.6,38.6,1.6,1.2,1.2);b.sh=0;
  // the lock you came in by
  b.add(new T.CylinderGeometry(2.0,2.0,.3,28),TEAL,PANEL,0,0,2.1,60.1,Math.PI/2);b.add(new T.TorusGeometry(2.05,.22,8,32),GOLD,PANEL,0,0,2.1,59.9);b.box(0,0,60.4,17,6.4,.5,CREAM);b.box(0,4.6,60.0,2.4,.16,.12,0x7dffb0,PANEL,1);lamp(0,58.5,.6,6,.5)}
 // ---- 2: the street of cabins. Beds, lockers, washing, and a table somebody left in a hurry
 {const b=K[1];for(const s of[-1,1])[29.5,22.5,15.5,8.5].forEach((z,j)=>{b.sh=1;const c=CLOTH[(j*2+(s>0?1:0))%5],c2=CLOTH[(j*2+3+(s>0?1:0))%5];for(const y of[.35,2.0]){b.box(s*8.1,y,z,1.6,.14,2.6,WOOD,TIMBER);b.box(s*8.1,y+.14,z,1.5,.16,2.5,0xe0d8c8,SOFT);b.box(s*8.1,y+.2,z+.35,1.56,.14,1.7,y>1?c:c2,SOFT);b.box(s*8.1,y+.28,z-1.0,.9,.14,.45,0xf0eadc,SOFT)}for(const q of[-1.25,1.25])b.box(s*7.35,0,z+q,.12,2.5,.12,WOOD2,TIMBER);b.sh=0;
   lamp(s*7.4,z,.62,4.2,.42);b.add(new T.SphereGeometry(.14,10,8),0xffcf8a,PANEL,1,s*8.7,3.5,z);if((j+(s>0))%2)b.box(s*6.2,.0,z+1.9,1.4,.03,1.8,c,SOFT)});
  // curtains half pulled
  for(const[s,z,c]of[[-1,24.2,0],[1,17.3,2],[-1,10,1],[1,10.4,3]])for(let i=0;i<7;i++)b.box(s*(5.7+.05*(i%2)),.12,z-i*.17,.05,2.9,.19,CLOTH[c],SOFT);
  b.sh=1;b.box(-2.2,.72,12.6,1.3,.08,2.4,WOOD,TIMBER);for(const q of[-1,1])b.box(-2.2,0,12.6+q*.95,1.0,.72,.1,WOOD2,TIMBER);b.box(-2.0,.8,12.2,.24,.16,.24,CREAM);b.box(-2.5,.8,13,.24,.16,.24,RUST);hide(-2.2,12.6,1.3,2.4,.85);crate(b,2.7,0,21.8,1.5,1.15,1.3,TEAL);crate(b,2.8,1.15,21.8,1.0,.6,.9,GOLD);hide(2.75,21.8,1.5,1.4,1.6);crate(b,-3.2,0,28,1.3,1.1,1.3,RUST);hide(-3.2,28,1.3,1.3,1.1);
  b.box(3.1,0,9.4,.7,1.3,1.9,TEAL);b.box(3.1,1.3,9.4,.8,.08,2,CREAM);hide(3.1,9.4,.9,1.9,1.38);b.sh=0;
  for(const[z,j]of[[25.4,0],[18,2],[10.6,4]]){b.box(0,4.35,z,14,.03,.03,DARK);for(let i=0;i<8;i++)if((i*7+j)%5){const h=.7+.5*sr(),x=-5.2+i*1.45+.4*sr();b.box(x,4.35-h,z,.85+.3*sr(),h,.03,CLOTH[(i+j)%5],SOFT,0,0,(sr()-.5)*.12)}}}
 // ---- 3: the long garden, windows down both sides
 {const b=K[2],bed=(x,z,w,d,n)=>{b.sh=1;b.box(x,0,z,w,.82,d,WOOD,TIMBER);for(const y of[.08,.62])b.box(x,y,z,w+.08,.12,d+.08,WOOD2,TIMBER);b.box(x,.78,z,w-.16,.06,d-.16,0x3a281e,SOFT);b.sh=0;bush(b,x,.8,z,w-.4,d-.4,n,.85);hide(x,z,w,d,1.05)};
  bed(-8.4,-8,1.7,4.2,80);bed(8.4,-16,1.7,4.2,80);bed(-2.6,-9.6,3.6,1.5,65);bed(2.8,-16.4,3.6,1.5,65);bed(-8.2,-19,1.7,3.4,60);bed(8.4,-5.4,1.7,3.4,60);bed(-1.6,-21.6,3.2,1.4,50);
  for(const[x,z]of[[-5.2,-5],[5.2,-5],[-5.2,-19],[5.2,-19]]){b.add(new T.CylinderGeometry(1.15,1.0,.6,12),WOOD2,TIMBER,0,x,.3,z);for(let i=0;i<70;i++){const a=sr()*TAU,h=1.4+5.6*sr();leaf(b,x+Math.cos(a)*.75,h,z+Math.sin(a)*.75,.55+.4*sr(),LEAF[sr()*4|0])}bush(b,x,.55,z,1.9,1.9,26,.6)}
  // hanging baskets
  for(const[x,z]of[[-2.4,-3],[2.4,-10],[-2.6,-16],[2.2,-23]]){b.box(x,5.9,z,.02,2.5,.02,DARK);b.add(new T.CylinderGeometry(.42,.28,.36,10),RUST,PANEL,0,x,5.8,z);for(let i=0;i<34;i++){const a=sr()*TAU,g=new T.PlaneGeometry(.13,.5+.8*sr()).translate(0,-.3,0);b.add(g,LEAF[sr()*4|0],PLANT,0,x+Math.cos(a)*.42,5.8,z+Math.sin(a)*.42,.25,a,0)}}
  b.box(0,0,-12,2.6,.02,28,0xb09a78,TIMBER)}
 // ---- 4: the airlock hall. Suits on their hooks, freight, and a very large button
 {const b=K[3];b.sh=1;for(const[x,h,z,w,t,d,c]of[[-3.2,0,-44.4,1.9,1.2,1.4,TEAL],[1.2,0,-39,1.5,1.1,1.5,GOLD],[1.2,1.1,-39,1.0,.7,1.0,RUST],[3.4,0,-51.6,2.3,1.2,1.4,RUST],[-7.6,0,-51,1.6,1.4,2.2,TEAL],[7.6,0,-35,1.5,1.2,2.0,GOLD],[-2.8,0,-53.6,1.5,1.0,1.5,GOLD],[3.0,0,-45.2,1.4,1.0,1.4,TEAL]]){crate(b,x,h,z,w,t,d,c);if(!h)hide(x,z,w,d,t+(x==1.2?.6:0))}b.sh=0;
  for(let i=0;i<4;i++){const z=-33.2-i*1.3;b.box(-9.6,0,z,.7,2.9,1.2,MID);b.box(-9.22,.35,z,.1,1.3,.62,CREAM,SOFT);b.box(-9.2,1.0,z,.12,.2,.64,[RUST,GOLD,TEAL,RUST][i],SOFT);b.add(new T.SphereGeometry(.26,14,10),CREAM,PANEL,0,-9.2,2.0,z).add(new T.SphereGeometry(.2,12,8),0x2a3a48,PANEL,0,-9.08,2.0,z)}
  const[X,Z,r]=LOCK;for(const s of[-1,1])b.box(X-.12,0,Z+s*(r+.22),.5,4.6,.44,GOLD);b.box(X-.12,4.2,Z,.5,.44,r*2+.8,GOLD);for(let i=0;i<9;i++)b.box(X-1.5,.0,Z-2.4+i*.6,.9,.026,.3,i%2?DARK:GOLD,PANEL,0,.0);
  // the lock itself, open to space at its far end
  for(const y of[-.2,4.2])b.box(X+2,y,Z,3.6,.2,r*2+.4,MID);for(const s of[-1,1])b.box(X+2,0,Z+s*(r+.1),3.6,4.2,.2,MID);
  b.box(PAD[0],0,PAD[1],1.9,.05,1.9,GOLD);b.box(PAD[0],.05,PAD[1],1.6,.03,1.6,DARK);b.box(-9.3,0,PAD[1],.7,1.05,1.5,RUST);b.box(-9.2,1.05,PAD[1],.8,.1,1.6,CREAM,PANEL,0,0,0,-.25);b.box(-9.75,2.0,PAD[1],.1,1.0,2.4,DARK);for(let i=0;i<3;i++)b.box(-9.68,2.2,PAD[1]-.7+i*.7,.06,.6,.45,0xffb84a,PANEL,.6);lamp(-8,PAD[1],.7,5,.35)}
 // ---- past the last door: the inner hatch the crew have shut themselves behind, with the lamps lit on their side
 {const b=HULL;for(const s of[-1,1])b.box(s*3.1,0,-62.4,.4,4.6,5,CREAM);b.box(0,4.4,-62.4,6.6,.3,5,CRM2);b.box(0,-.2,-62.4,6.4,.2,5,0x5a585c,FLOOR);b.box(0,0,-64.6,6.4,4.6,.5,CREAM);b.box(0,0,-64.3,3.4,3.5,.2,GOLD);b.box(0,.12,-64.2,3.0,3.25,.2,TEAL);b.add(new T.CylinderGeometry(.62,.62,.1,28),0xffc070,PANEL,1,0,2.35,-64.08,Math.PI/2);b.add(new T.TorusGeometry(.68,.11,8,28),GOLD,PANEL,0,0,2.35,-64.04);for(const s of[-1,1]){b.box(s*2.2,0,-63.6,.9,.7,.8,WOOD,TIMBER);b.box(s*2.2,.7,-63.6,1,.12,.9,CLOTH[s>0?0:1],SOFT)}b.box(2.2,.82,-63.6,.5,.34,.24,DARK);b.box(2.34,.98,-63.46,.1,.1,.06,0xff5a34,PANEL,1);lamp(0,-62.6,1.3,7,.42)}
 const hatch=Build();hatch.add(BX(LOCK[2]*2+.1,4.25,.3,.05),0xd8d0bc,0,0,2.12,0).add(new T.BoxGeometry(LOCK[2]*2-.4,.5,.05),GOLD,0,0,.9,.17).add(new T.CylinderGeometry(.55,.55,.08,20),0x16222e,0,0,2.9,.15,Math.PI/2).add(new T.TorusGeometry(.58,.09,6,20),GOLD,0,0,2.9,.19);
 {const o=holdMesh(hatch.done()),q=new T.Group();o.matrixAutoUpdate=true;q.add(o);q.applyMatrix4(frame_(LOCK[0]+.2,0,LOCK[1]).multiply(new T.Matrix4().makeRotationY(-Math.PI/2)));W.add(q);W.hatch=o}
 // the pad lights up when it's ready
 {const b=Build().add(new T.CylinderGeometry(.55,.55,.10,24),0xff5a34,1,0,.10,0),o=holdMesh(b.done());o.matrixAutoUpdate=true;const q=new T.Group();q.add(o);q.applyMatrix4(frame_(PAD[0],0,PAD[1]));W.add(q);W.pad=o}
 // ---- loose things in the garden, which lift off when the ring slows
 {const b=Build();b.add(new T.CylinderGeometry(.2,.14,.3,10),RUST,0,0,.15,0);for(let i=0;i<7;i++)b.add(new T.ConeGeometry(.05,.5,4),LEAF[i%4],0,Math.cos(i)*.08,.5,Math.sin(i)*.08,Math.sin(i*2)*.5,0,Math.cos(i*2)*.5);W.loose=[[-6.6,-2],[6.8,-9],[-6.2,-13.5],[6,-22.5],[-1,-5],[1.4,-12.6],[3.4,-3],[-4,-24]].map(([x,z],i)=>{const o=holdMesh(b.done());o.matrixAutoUpdate=true;W.add(o);return{o,x,z,i,h:0}})}
 // ---- put it all in, a group for each room so shut doors save drawing what's behind them
 const mesh=(b,to)=>{to.add(new T.Mesh(b.geo(),M));const s=b.shade();if(s.attributes.position.count){const o=new T.Mesh(s,partSD);o.layers.set(LAY.S);to.add(o)}};W.room=K.map(b=>{const G_=new T.Group();mesh(b,G_);W.add(G_);return G_});mesh(HULL,W);
 {// where the lamplight falls, stopped by walls. The last number is its colour: 0 red, half warm, 1 like daylight
  const x0=-14,z0=-66,s=4,w=28*s,h=128*s,D=new Uint8Array(w*h*4),keep=door.map(q=>q.open);door.forEach(q=>q.open=true);const at_=(i,j)=>[x0+(i+.5)/s,z0+(j+.5)/s];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const[x,z]=at_(i,j),f=fieldH(x,z);let v=.05,X=0,Z=0,C=.05*.4;if(f<.6)for(const[a,c,k,r,t]of LL){const dx=a-x,dz=c-z,d=Math.hypot(dx,dz);if(d>r)continue;let o=1;for(let q=1;q<6&&o>0;q++){const p=q/6;if(fieldH(x+dx*p,z+dz*p)>.05)o-=.45}if(o<=0)continue;const e=o*k*Math.pow(1-d*d/(r*r),2)/(1+d*d*.045);v+=e;C+=e*t;X+=e*dx/(d+1.5);Z+=e*dz/(d+1.5)}
   const q=(j*w+i)*4;D[q]=255*Math.sqrt(Math.min(1,v*.30*lp(.45,1,sm(.1,-1.3,f))));D[q+1]=127.5+127*X/v;D[q+2]=127.5+127*Z/v;D[q+3]=255*cl(C/v,0,1)}
  door.forEach((q,i)=>q.open=keep[i]);const t=new T.DataTexture(D,w,h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;W.lm=t;W.lb=[x0,z0,1/28,1/128]}
 {// outside: the stars go round, because we do. A small red sun, and the ship's other rings
  const o=new T.Mesh(new T.IcosahedronGeometry(1,3),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:GU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:'uniform float tm;'+NOISE+NZ_+`varying vec3 d;void main(){vec3 v=normalize(d);float a=tm*.07,s=sin(a),k=cos(a);v.yz=vec2(v.y*k-v.z*s,v.y*s+v.z*k);vec3 A=abs(v);vec2 q=A.x>A.y&&A.x>A.z?v.yz/A.x:A.y>A.z?v.xz/A.y+7.:v.xy/A.z+13.;vec3 c=vec3(.006,.007,.014);vec4 n=nz(q*.22),m=nz(q*.7+.2);float b=smoothstep(.42,.75,n.r*.7+m.g*.3)*exp(-pow(v.y*1.2+v.x*.5,2.)*3.);c+=mix(vec3(.05,.03,.07),vec3(.12,.075,.05),m.b)*b;
for(int i=0;i<2;i++){float z=i==0?34.:80.;vec2 g=q*z,j=floor(g),f=fract(g)-.5;float h=h1(j+float(i)*31.);c+=mix(vec3(1.2,.8,.55),vec3(.7,.9,1.4),h1(j+3.))*step(i==0?.93:.90,h)*smoothstep(.13,.0,length(f-(vec2(h1(j+5.),h1(j+9.))-.5)*.6))*(i==0?1.5:.6);}
float r=acos(clamp(dot(v,normalize(vec3(.80,.38,.46))),-1.,1.));c+=vec3(3.2,.85,.30)*smoothstep(.062,.055,r)+vec3(.9,.20,.07)*exp(-max(r-.055,0.)*13.)*.6;gl_FragColor=vec4(c,1.);}`}));o.frustumCulled=false;o.renderOrder=-5;W.add(o);
  const m=new T.ShaderMaterial({uniforms:GU,vertexShader:'varying vec3 p,n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NZ_+'varying vec3 p,n;void main(){float a=atan(p.y,p.x)*170.,k=.5+.5*dot(normalize(n),normalize(vec3(.3,.5,.8)));vec4 b=nz(vec2(a*.02,p.z*.05));vec3 c=vec3(.20,.19,.175)*k*k*(.7+.6*b.r);c*=1.-.5*step(.94,fract(a/9.));float w=step(.35,fract(a/3.))*step(abs(p.z-1.2),.9)*step(.42,nz(vec2(floor(a/3.)*.13,.3)).g);c+=vec3(1.5,1.05,.6)*w*.9;gl_FragColor=vec4(c,1.);}'});
  for(const x of[-46,46]){const q=new T.Mesh(new T.TorusGeometry(RR_,6.5,10,150),m);q.position.set(x,Y0+RR_,0);q.rotation.y=Math.PI/2;W.add(q)}}
 HG=g0;return{W,HG:H,COL}}
// ---- what moves: doors, the airlock and the spin of the ring
let last=0,V_={t:0,on:0,cd:0},gv=1,told=0;
const reset=()=>{V_={t:0,on:0,cd:0};gv=1};
function step(){const w=this.w&&this.w.W;if(!w)return;const dt=cl(G.rt-last,0,.1);last=G.rt;GU.lmT.value=w.lm;GU.lmB.value.set(...w.lb);const play=P&&G.st!='menu';if(!play)reset();if(play&&G.zone==4&&!told){told=1;say('Crew','Is that a knock? A friendly knock? All right. Everybody up, somebody came for us!');}else if(!play||G.zone<4)told=0;
 door.forEach((d,i)=>{const o=play?G.zone>i&&!(G.act&&G.zone==i+1):i<3,k=d.k;d.k=cl(d.k+(o?dt*1.5:-dt*2.6),0,1);d.open=d.k>.55;if(play&&(o&&k==0||!o&&k==1))SN.stomp();const e=sm(0,1,d.k),q=w.door[i];q.L.forEach((m,j)=>m.position.x=(j?1:-1)*e*(DW+.05));q.lt[0].visible=!o;q.lt[1].visible=o});
 // draw only the rooms you could see into
 {const r=roomAt(CAM.position.z),see=[0,0,0,0];see[r]=1;for(let i=r;i<3&&door[i].k>.01;i++)see[i+1]=1;for(let i=r;i>0&&door[i-1].k>.01;i--)see[i-1]=1;if(play)see[roomAt(P.p.z)]=1;w.room.forEach((g,i)=>g.visible=!!see[i])}
 // stand on the pad and the airlock opens. Whatever isn't holding on goes out
 V_.cd=Math.max(0,V_.cd-dt);const fight=play&&G.st=='play'&&G.act&&G.zone==3;if(fight&&!V_.on&&V_.cd<=0){V_.t=Math.hypot(P.p.x-PAD[0],P.p.z-PAD[1])<1.05&&P.air<=0?V_.t+dt:Math.max(0,V_.t-dt*2);if(V_.t>.45){V_.on=.01;V_.t=0;V_.n=0;SN.warn();say('Finch','Airlock\'s opening. Hold on to something!',2.2)}}
 if(V_.on&&G.st!='pause'){V_.on+=dt;const s=V_.on,suck=sm(.9,1.3,s)*(1-sm(3.6,4.1,s));if(s-dt<.9&&s>=.9){SN.boom(1.1);G.shake=Math.max(G.shake,.8)}if(suck>0&&fight){const[X,Z]=LOCK;if(Math.random()<dt*50){const x=rnd(-8,8),z=Z+rnd(-9,9);if(fieldH(x,z)<-.3){const a=at(x,rnd(.3,3),z),b=a.clone().lerp(at(X,2,Z),.22);FXs.tracer(a,b,[.35,.42,.5],.02,.2)}}
   for(const b of[...BOTS]){if(b.dead||b.st=='drop')continue;const dx=X-b.x,dz=Z-b.z,d=Math.hypot(dx,dz)||1,f=suck*(b.d.big?5:10)*dt;b.x+=dx/d*f;b.z+=dz/d*f;b.tilt=.3;if(d<1.5+b.d.r){V_.n++;const c=at(X,1.6,Z);FXs.burst(c.x,c.y,c.z,16,7,[.8,1,1.3],.07,.4);killBot(b,{id:'vent'});style('out',70,'Shown the door')}}
   const dx=X-P.p.x,dz=Z-P.p.z,d=Math.hypot(dx,dz)||1;if(!G.fi&&!P.spL&&d>2.4){P.p.x+=dx/d*suck*2.4*dt;P.p.z+=dz/d*suck*2.4*dt;clampIn(P.p)}}
  if(s>4.4){V_.on=0;V_.cd=14}}
 w.hatch.position.y=4.1*sm(.8,1.1,V_.on)*(1-sm(3.7,4.3,V_.on));w.pad.position.y=V_.t>0||V_.on?-.06:0;w.pad.visible=V_.cd<=0&&(V_.on?Math.sin(G.rt*18)>0:!fight||Math.sin(G.rt*5)>-.4);
 // the ring slows down in the garden's second wave, and so does everything's weight
 const low=play&&G.act&&G.zone==2&&G.wave>=2;if(low&&gv==1){banner('Low gravity');say('Moss','The ring\'s slowing down. Everything\'s about to get very light, you included.');SN.warn()}gv=low?Math.max(.36,gv-dt*.6):Math.min(1,gv+dt*.8);
 for(const o of w.loose){o.h=damp(o.h,(1-gv)*(2.2+(o.i*7%5)*.7),gv<1?.8:3,dt);const y=o.h+.12*Math.sin(G.rt*.9+o.i)*Math.min(1,o.h),t=G.rt*.3*Math.min(1,o.h);o.o.position.copy(at(o.x,y,o.z));o.o.rotation.set(-Math.asin(o.z/RR_)+t*.7*Math.min(1,o.h),o.i,t*.4*Math.min(1,o.h))}
 GU.lfl.value=damp(GU.lfl.value,V_.on?.55+.45*Math.sin(G.rt*9):G.act&&BOTS.length?.10:0,8,dt)}
return{n:5,br:0,build,step,reset,field:fieldH,path:PT_,sun:V3(.22,.94,.26).normalize(),sun2:V3(0,1,0),best:'_haul',dust:[.55,.50,.45],rooms:1,edge:-.35,exit:()=>P.p.z<-57.6,won:'The door opens from the other side. Everyone aboard is alive, and somebody has put the kettle on.',door,at,turn,text:'A freighter the size of a town is calling for help, and nobody is answering the radio.',
 // indoors: how high the ceiling is above the floor, what stops a shot, and when a fight begins
 top:(x,z)=>gy(z)+roof(z),wall:(x,y,z)=>fieldH(x,z)>-.18||y>gy(z)+roof(z)-.3,solid:(x,y,z)=>fieldH(x,z)>.05||y>gy(z)+roof(z),grav:()=>gv,begin:i=>{const r=RM[i];return Math.abs(P.p.z-r[1])<r[3]-(i?2.2:0)},
 vent(i){const L=VENT[i].filter(v=>Math.hypot(v[0]-P.p.x,v[1]-P.p.z)>5),v=L[Math.random()*L.length|0]||VENT[i][0];return[v[0]+rnd(-.5,.5),v[1]+rnd(-.5,.5),RM[i][4]+1]},
 z:[{w:[[['skit',3]],[['troo',2],['skit',2]]],say:[['Saffi','You\'re aboard the Longer Haul. The distress call is still going, but nobody will talk to me.'],['Finch','Lights are on. Luggage is out. No people. I don\'t love it.']]},
 {w:[[['skit',4],['troo',1]],[['troo',3],['kite',1]]],say:[['Saffi','This is where the crew sleep. The beds are still warm, so they left in a hurry.','This is where the crew sleep.']]},
 {w:[[['kite',3],['troo',2]],[['skit',4],['kite',3],['troo',1]]],say:[['Finch','They have a garden! Try not to shoot the tomatoes.']]},
 {w:[[['troo',3],['skit',3]],[['bulk',1],['skit',5]],[['bulk',2],['troo',3],['kite',1]]],say:[['Saffi','The signal is coming from just past that last door. Somebody is alive in there.'],['Finch','See the orange pad? It works the airlock. I\'m only mentioning it.']]}]}})();
