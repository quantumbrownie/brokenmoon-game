// ---------------- ships that lift off, turn and break up ----------------
// The parts of a ship that move: nozzles that swing as you steer, the way it leaves the ground, and the pieces it leaves when it explodes. None of it changes how a ship flies or how much it can take
// part of a ship's shape, without copying it: the numbers stay where they are, and only the range that gets drawn is new
const view=(g,st,n,ix)=>{const q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);if(ix)q.setIndex(new T.BufferAttribute(ix,1));else q.setDrawRange(st,n);return q};
// one turning point per engine (e.nz, made in add with its plume). A ship built with eng() in ships.src.js has its nozzles kept at the end of its shape (noz), so they can be drawn apart from the hull and turn too
function nozzles(e,f){if(!f.noz||!f.noz.length)return;const V=f._vw||(f._vw={b:view(f.g,0,f.nb),n:f.noz.map(q=>view(f.g,q[0],q[1]))});e.m.geometry=V.b;e.m.full=f.g;const L=e.nz.slice();
 f.noz.forEach((q,i)=>{let b=null,d=1;for(const g of L){const p=g.position,k=Math.hypot(p.x-q[2],p.y-q[3])+Math.abs(p.z-q[4])*.2;if(k<d){d=k;b=g}}
  if(!b){b=new T.Group();b.position.set(q[2],q[3],q[4]);e.m.add(b);e.nz.push(b)}else{L.splice(L.indexOf(b),1);const z=b.position.z-q[4];b.position.z=q[4];for(const c of b.children)c.position.z=z}
  const m=new T.Mesh(V.n[i],e.m.material);m.frustumCulled=false;m.position.copy(b.position).negate();b.add(m)})}
// where the exhaust has to go to turn the ship: out to the side you're turning to, up to lift the nose, and up on one side and down on the other to roll. e.lift swings them all down
const SWV=.38;function swivel(dt){const h=Math.min(dt,1/30);for(const e of lsPad()&&LSH.s?[...ships,LSH.s]:ships){if(!e.nz||!e.nz.length||e.gone)continue;const R=e.d.tr||1,w=dt>0?clamp((e.bk-(e.bk0??e.bk))/dt*.05,-.24,.24):0,s=e.sv||(e.sv=[0,0,0,0,0,0]),to=[-clamp(e.pr/R,-1,1)*SWV+(e.lift||0),clamp(e.yr/R,-1,1)*SWV,w];e.bk0=e.bk;
 for(let i=0;i<3;i++){s[i+3]+=((to[i]-s[i])*170-s[i+3]*19)*h;s[i]+=s[i+3]*h}
 for(const g of e.nz){const x=g.position.x;g.rotation.set(s[0]+(Math.abs(x)>.3?s[2]*Math.sign(x):0),s[1],0)}}}
// leaving the ground: the nozzles swing down and it wobbles up, the nose tips, the engines light, and then it goes
const LFT=1.5,LEND=2.75;function liftOff(e,t){const u=ss(0,1.15,t),big=lsPad()?.4:1,w=Math.exp(-t*1.25)*ss(0,.22,t)*big,go=Math.max(0,t-LFT),tip=ss(.95,1.42,t)*(1-ss(1.75,2.35,t));
 e.y=HBP.y+e.lo+1.4*u+.10*Math.sin(t*5.2)*w;e.z=HBP.z+.7*ss(1.05,LFT,t)-Math.pow(go,2.4)*78;e.x=HBP.x+.16*Math.sin(t*3.9)*w;
 e.q.setFromAxisAngle(AX,.17*tip*(big<1?.6:1)+.06*Math.sin(t*6.1+.6)*w);e.bk=.13*Math.sin(t*4.6)*w;e.bo=t>LFT;e.lift=.62*ss(0,.3,t)*(1-ss(1.05,1.4,t));e.th=.12+.5*ss(.02,.25,t)-.3*ss(.9,1.1,t)+.95*ss(1.2,1.42,t);
 if(t<1.1&&big==1)for(const g of e.nz||[])if(Math.random()<.5){const v=rsp(1);P(e.x+g.position.x+v[0]*.4,e.y+g.position.y-.9,e.z+g.position.z+.8,v[0]*5,-2-Math.random()*3,2+v[2]*5,rnd(.5,1.1),rnd(.5,1.1),DST,2,{dr:1.6,gr:3.2,a:.22})}}
// the same for the walk-in Longshore, which is a model of its own, four times the size (sh/aboard.js): it copies what your ship does
function lsRig(m,col){const f=FLEET.make('longshore',col),e=LSH.s={m,nz:[],pl:[],d:{tr:1},yr:0,pr:0,bk:0};for(const g of f.eng){const N=new T.Group();N.position.set(g[0],g[1],g[2]);m.add(N);e.nz.push(N);for(const r of[0,1]){const p=new T.Mesh(engG,plumeM);p.rotation.set(-PI/2,r*PI/2,0);p.scale.set(g[3]*1.26,.01,1);p.k=g[3]/1.2;p.renderOrder=5;p.layers.set(1);p.visible=false;N.add(p);e.pl.push(p)}}nozzles(e,f)}
function lsLive(){const e=LSH.s;if(!e)return;e.lift=me.lift;e.m.quaternion.copy(me.q).multiply(Q1.setFromAxisAngle(AZ,me.bk));for(const c of e.pl){c.visible=!!G.go;c.scale.y+=(G.go?(me.bo?11:6.4)*c.k*me.th-c.scale.y:0)*.2}}
function leave(then){page('');G.go={t:0};HMC.i=0;snd.whoosh(430,me);setTimeout(()=>snd.jump(1,0,60),(LFT-.3)*1e3);setTimeout(()=>$('fade').style.opacity=1,(LEND-.6)*1e3);setTimeout(then,LEND*1e3)}
// real pieces: the ship's own shape cut into nose, middle, tail and two sides, along a ragged line. Cut once for each kind of ship and kept with its shape
function cuts(g){if(g._cut)return g._cut;const p=g.attributes.position.array,n=p.length/9|0,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<p.length;i++){const k=i%3;lo[k]=Math.min(lo[k],p[i]);hi[k]=Math.max(hi[k],p[i])}
 const W=(hi[0]-lo[0])/2||1,cx=(hi[0]+lo[0])/2,D=hi[2]-lo[2]||1,L=[[],[],[],[],[]],C=L.map(()=>[0,0,0]);
 for(let t=0;t<n;t++){const o=t*9,x=(p[o]+p[o+3]+p[o+6])/3,y=(p[o+1]+p[o+4]+p[o+7])/3,z=(p[o+2]+p[o+5]+p[o+8])/3,r=Math.sin(y*7.3+z*2.9)*.05,u=(x-cx)/W+Math.sin(z*5.1+y*3.7)*.05,v=(z-lo[2])/D+r,k=u<-.34?3:u>.34?4:v<.34?0:v<.68?1:2;L[k].push(t*3,t*3+1,t*3+2);C[k][0]+=x;C[k][1]+=y;C[k][2]+=z}
 return g._cut=L.map((q,k)=>q.length>30&&{g:view(g,0,0,new Uint32Array(q)),c:C[k].map(a=>a/(q.length/3))}).filter(Boolean)}
const BITS=[];let bitsOf=null;const bitOff=b=>SC.remove(b.o);
function breakUp(e){const g=e.m.full||e.m.geometry;if(!g||!g.attributes.position||e.hid)return;const mt=e.m.material,far=me?D3(e,me):0;if(far>1100)return;const k=e==me?.1:.6;// your own come apart where you can see them
 for(const c of cuts(g)){const o=new T.Group(),m=new T.Mesh(c.g,mt);m.frustumCulled=false;m.position.set(-c.c[0],-c.c[1],-c.c[2]);o.add(m);const a=v3(...c.c).applyQuaternion(e.m.quaternion);o.position.set(e.x+a.x,e.y+a.y,e.z+a.z);o.quaternion.copy(e.m.quaternion);
  const d=a.clone().normalize().multiplyScalar(rnd(6,11)).add(sdir2().multiplyScalar(rnd(2,5)));BITS.push({o,mt,v:[e.vx*k+d.x,e.vy*k+d.y,e.vz*k+d.z],ax:sdir2(),w:rnd(1.8,5.5),t:0,T:rnd(2.6,4.2)});SC.add(o)}
 while(BITS.length>30)bitOff(BITS.shift())}
function bits(dt){if(bitsOf!=me){bitsOf=me;BITS.forEach(bitOff);BITS.length=0}
 for(let i=BITS.length;i--;){const b=BITS[i],p=b.o.position,v=b.v;b.t+=dt;const k=Math.max(0,1-dt*.35);for(let j=0;j<3;j++)v[j]*=k;p.x+=v[0]*dt;p.y+=v[1]*dt;p.z+=v[2]*dt;b.o.quaternion.premultiply(Q1.setFromAxisAngle(b.ax,b.w*dt));b.mt.uniforms.fla.value=.3*Math.max(0,1-b.t*2);b.o.scale.setScalar(Math.max(.001,1-ss(b.T-.45,b.T,b.t)));
  if(b.t<b.T-.5&&Math.random()<dt*24*(1-b.t/b.T))P(p.x,p.y,p.z,v[0]*.3+rnd(-1.5,1.5),v[1]*.3+rnd(-1.5,1.5),v[2]*.3+rnd(-1.5,1.5),rnd(.35,.9),rnd(.8,1.6),b.t<1.3&&Math.random()<.55?FIR:BLK,b.t<1.3&&Math.random()<.55?0:2,{gr:1.6});
  const hit=(b.n=(b.n||0)+1)%4==0&&b.t>.3&&solid(p.x,p.y,p.z,.6);if(hit)for(let j=0;j<7;j++){const q=rsp(rnd(5,16));P(p.x,p.y,p.z,q[0]+HN.x*8,q[1]+HN.y*8,q[2]+HN.z*8,rnd(.3,.8),rnd(1.4,3),j%3?DST:HOT,j%3?2:1,{gr:4})}
  if(hit||b.t>=b.T){bitOff(b);BITS.splice(i,1)}}}
