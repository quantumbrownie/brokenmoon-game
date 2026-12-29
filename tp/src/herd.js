// ---------- the wildlife. Baskers graze with their leaves turned to the sun. Loud noises frighten them, and they all run from wherever the noise was.
// The old one doesn't run from a noise: it runs at it. None of them can be killed, and nobody has to fight them
const HERD=[],HC={b:0x8f8290,d:0x4c4152,p:0xdcc4b4,l:0x3f8f7c,t:0xa8e6c0,v:0xffb45a,s:0xe6dcd0};
{const n0=PL.length,d=(n,b)=>{PL.push(PT[n]={g:b.done(),n:0,i:Object.keys(PT).length})};
 // body, nose towards +z
 const B=Build().add(SP(1,16,10),HC.b,0,0,0,0,0,0,0,.52,.42,1.02).add(SP(1,14,7),HC.p,0,0,-.10,.02,0,0,0,.46,.38,.94).add(SP(1,16,9),HC.d,0,0,.075,-.06,0,0,0,.40,.375,.88).add(new T.ConeGeometry(.17,.62,9),HC.b,0,0,.02,-1.12,-1.75);for(let i=0;i<6;i++)B.add(BX(.40-.05*Math.abs(i-2),.09,.23,.35),HC.p,0,0,.45-.032*(i-2)*(i-2),.62-i*.27,-.10*(i-2));d('hbo',B);
 // a flat spade of a face for sifting the ground, a row of small lights each side, and two feelers
 const F=Build().add(SP(1,14,9),HC.b,0,0,0,.16,0,0,0,.27,.20,.40).add(SP(1,14,6),HC.d,0,0,-.10,.42,.16,0,0,.34,.055,.24).add(SP(1,12,5),HC.p,0,0,-.135,.38,.16,0,0,.28,.05,.20).add(SP(1,12,6),HC.d,0,0,.07,.08,.12,0,0,.18,.16,.30);for(const s of[1,-1]){for(let i=0;i<3;i++)F.add(SP(.034-.006*i,6,4),HC.v,1,s*(.215-.02*i),.05,.30-.12*i);F.add(new T.ConeGeometry(.018,.62,6),HC.t,.25,s*.17,.26,.52,1.0,0,s*-.35)}d('hhe',F);
 d('hne',Build().add(CY(.19,.24,1,12),HC.b,0,0,-.5,0).add(CY(.20,.25,.14,12),HC.d,0,0,-.55,0));
 d('hli',Build().add(CY(.115,.075,1,8),HC.b,0,0,-.5,0).add(SP(.125,8,5),HC.d,0));
 d('hsh',Build().add(CY(.075,.042,1,7),HC.d,0,0,-.5,0).add(SP(.085,7,5),HC.b,0));
 d('hfo',Build().add(CY(.13,.19,.07,9),HC.p,0,0,.035,0).add(SP(.07,6,4),HC.d,0,0,.08,0));
 // one leaf, standing up from its stalk, and the bright rib in it
 const S=new T.Shape();S.moveTo(-.03,0);S.bezierCurveTo(-.42,.28,-.46,.92,0,1.36);S.bezierCurveTo(.46,.92,.42,.28,.03,0);const S2=new T.Shape();S2.moveTo(-.02,.86);S2.bezierCurveTo(-.25,.90,-.20,1.12,0,1.39);S2.bezierCurveTo(.20,1.12,.25,.90,.02,.86);const X=(s,z)=>new T.ExtrudeGeometry(s,{depth:z,bevelEnabled:false,curveSegments:6}).translate(0,0,-z/2);
 d('hle',Build().add(X(S,.034),HC.l,0).add(X(S2,.046),HC.t,0));
 const V=Build().add(new T.BoxGeometry(.030,1.02,.056),HC.v,1,0,.56,0);for(const s of[1,-1])for(let i=0;i<3;i++)V.add(new T.BoxGeometry(.020,.30,.054),HC.v,1,s*.115,.38+i*.24,0,0,0,s*-.95);d('hve',V);
 // years of salt on the old one's back
 const K=Build();for(const[x,y,z,r]of[[.22,.36,.34,.17],[-.27,.32,.08,.21],[.14,.40,-.32,.15],[.36,.22,-.08,.14],[-.18,.36,-.50,.15],[-.33,.22,.46,.12],[.30,.28,-.56,.12]])K.add(CY(r*.45,r,r*.95,7),HC.s,0,x,y,z,0,0,-x*1.6).add(CY(r*.28,r*.28,.03,7),HC.d,0,x*1.10,y+r*.45,z,0,0,-x*1.6);d('hcr',K)}
// their steps, so no foot slides: how long each is down, how far the body goes over it, and how fast the legs go round
const herdGait=a=>{const v=a.v/a.s,k=sm(2.6,8,v),st=lp(.60,.30,k),A0=lp(.62,1.02,k),A=Math.min(A0,v*st/.5);return{st,A,cad:A>1e-3?v*st/A:.5,k:A/A0}};
const herdDraw=a=>{const s=a.s,k=a.v>3?1:0,cb=Math.sin(a.ph*2),R0=mat(a.x,a.y,a.z,0,a.yaw,0,s),w=(x,y,z,M=R0)=>V3(x,y,z).applyMatrix4(M),dir=(x,y,z)=>V3(x,y,z).transformDirection(R0);
 const B=mul(R0,mat(0,1.0+.035*cb*cl(a.v,0,1)+.10*k*Math.sin(a.ph)-.10*a.low,0,-.05*a.pit+.07*k*Math.cos(a.ph)+.10*a.low,0,.03*Math.sin(a.ph)*cl(a.v,0,1)+(a.sh||0)*.06*Math.sin(G.t*40)));put('hbo',B,a.fl);if(a.old)put('hcr',B,a.fl);
 // neck and face: down to feed, up to listen
 const g=a.gz,N=w(0,.10,.82,B),h=w(.10*Math.sin(G.t*.7+a.id),lp(.42,-.42,g)-.18*a.low,lp(1.34,1.44,g),B);seg('hne',N,h,dir(0,1,0),.9*s,a.fl);put('hhe',mul(MX().makeTranslation(h.x,h.y,h.z),mat(0,0,0,lp(.02,.62,g)+.05*Math.sin(G.t*3.1+a.id)*g,a.yaw+.18*Math.sin(G.t*.7+a.id)*(1-k),0,s)),a.fl);
 const ga=herdGait(a);for(let i=0;i<6;i++){const q=i%2?1:-1,r=i>>1,f=[.62,0,-.62][r],c=a.ph+((i%2)^(r&1)?Math.PI:0)+(k?r*.5:0),[fz,fy]=botFoot(c,ga),A=w(q*.36,-.10,f,B),t=w(q*(.62-.10*k),0,f*1.12+fz*ga.A);t.y=Math.max(hgt(t.x,t.z),a.y-.3)+fy*(.18+.16*k)*ga.k*s;if(i<2&&a.paw&&q>0){t.y+=Math.max(0,Math.sin(a.t*13))*.35*s;t.add(dir(0,0,.3*Math.cos(a.t*13)).multiplyScalar(s))}const K=ik(A,t,.60*s,.66*s,dir(q*.9,.9,(1-r)*.35),V3()),pl=dir(q,0,.2);seg('hli',A,K,pl,s,a.fl);seg('hsh',K,t,pl,s,a.fl);put('hfo',mat(t.x,t.y,t.z,0,a.yaw,0,s),a.fl)}
 // leaves: square on to the sun when all is well, clamped flat when it isn't
 const o=1-a.cl;let y=wrap(Math.atan2(SUN.x,SUN.z)-a.yaw);if(y>1.571)y-=Math.PI;if(y<-1.571)y+=Math.PI;const vn=.4+a.cl*(.55+.4*Math.sin(G.t*(9+10*a.cl)));for(let i=0;i<4;i++){const L=mul(B,mat((i%2?.10:-.10),.36-.03*Math.abs(i-1.5),.50-i*.34,lp(-1.42,-.12+.05*Math.sin(G.t*1.3+i+a.id),o),y*o,(i%2?-1:1)*lp(.16,.30,o),[.86,1.06,1.0,.78][i]*(a.old&&i==2?.55:1)));put('hle',L,a.fl);put('hve',mul(L,MX().makeScale(Math.max(.4,vn),1,1)),0)}};
let HF={},HTOLD=0;
function herdReset(){HERD.length=0;HF={};for(const[z,n,old]of PLACE.herds||[]){const Z_=PATH[z];HF[z]={z,f:0,st:'calm',t:0,q:9,nx:0,nz:0,nw:0,dx:0,dz:1,call:rnd(3,8),n:0};let hx=Z_[0],hz=Z_[1];for(let k=0;k<n+(old?1:0);k++){let x,q,i=0;const big=k==n,sp=big?Z_[2]*.6:7;if(k==0)for(let j=0;j<60;j++){const a=rnd(TAU),r=rnd(3,Z_[2]*.4);hx=Z_[0]+Math.cos(a)*r;hz=Z_[1]+Math.sin(a)*r;if(field(hx,hz)<-7&&!COL.some(c=>Math.hypot(c.x-hx,c.z-hz)<c.r+4))break}
   do{const a=rnd(TAU),r=sp*Math.sqrt(Math.random());x=(big?Z_[0]:hx)+Math.cos(a)*r;q=(big?Z_[1]:hz)+Math.sin(a)*r;i++}while(i<90&&(field(x,q)>-2.5||COL.some(c=>Math.hypot(c.x-x,c.z-q)<c.r+1.8)||HERD.some(b=>Math.hypot(b.x-x,b.z-q)<(big?4.5:2.6))));
   HERD.push({id:HERD.length,h:HF[z],old:big?1:0,s:big?1.62:rnd(.86,1.08),r:big?1.45:.86,x,z:q,y:hgt(x,q),hx:x,hz:q,tx:x,tz:q,yaw:rnd(TAU),v:0,ph:rnd(9),gz:1,cl:0,low:0,pit:0,fl:0,t:0,w:rnd(1,6),st:'calm',f:0,cd:0,mad:null,solo:0})}}}
// something loud happened: how loud, who did it. Blades, steps and dashes never call this
function noise(x,z,k,src=null,R_=28){for(const i in HF){const H=HF[i];if(H.st!='calm')continue;let d=1e9;for(const a of HERD)if(a.h==H&&!a.old)d=Math.min(d,Math.hypot(a.x-x,a.z-z));const p=k*sm(R_,R_*.35,d);if(p>0){H.f=Math.min(1,H.f+p);H.q=0;const e=p/(H.nw+=p);H.nx+=(x-H.nx)*e;H.nz+=(z-H.nz)*e}}
 for(const a of HERD)if(a.old&&a.st=='calm'&&a.cd<=0){const p=k*.85*sm(R_,R_*.35,Math.hypot(a.x-x,a.z-z));if(p>0){a.f=Math.min(1,a.f+p);a.q=0;const m=a.mad||(a.mad=new Map());m.set(src,(m.get(src)||0)+p)}}}
// slapped with the flat of a blade: that one bolts the way he was facing, on its own
function herdSlap(m){let n=0;for(const a of HERD){const dx=a.x-P.p.x,dz=a.z-P.p.z,d=Math.hypot(dx,dz)-a.r;if(d>m.r||P.p.y-a.y>2.6||Math.abs(wrap(Math.atan2(dx,dz)-P.face))>m.arc*.5+.25&&d>.5)continue;if(a.old){if(a.st=='calm'){a.fl=.35;a.f=Math.min(1,a.f+.5);a.q=0;(a.mad||(a.mad=new Map())).set(null,9);n++}}else if(a.solo<=0&&a.h.st!='run'){a.solo=1.7;a.fl=.35;a.dx=Math.sin(P.face);a.dz=Math.cos(P.face);n++;SN.at(a).spook();FXs.dust(a.x,a.y,a.z,8,3);style('slap',16,'Giddy up')}}return n}
// a shot that lands on one stops there, and it won't be happy
const herdStops=p=>{for(const a of HERD)if(Math.hypot(p.x-a.x,p.z-a.z)<a.r*.85&&p.y>a.y+.3*a.s&&p.y<a.y+1.55*a.s){a.fl=.4;return a}return null};
// whatever is in the way of a running one
function herdHit(a){const bw=a.old;for(const b of[...BOTS]){if(b.dead||b.d.boss||b.d.fly||b.st=='drop'||(b.trT||0)>G.t||Math.hypot(b.x-a.x,b.z-a.z)>b.d.r+a.r+.15)continue;b.trT=G.t+.9;const c=bc(b,V3()),x=Math.sin(a.yaw),z=Math.cos(a.yaw),sd=(b.x-a.x)*z-(b.z-a.z)*x>0?1:-1;b.kx+=(x*9+z*sd*5)/(b.d.big?bw?1.3:3:1);b.kz+=(z*9-x*sd*5)/(b.d.big?bw?1.3:3:1);FXs.burst(c.x,c.y,c.z,18,8,[1.6,1.1,.6],.09,.4);FXs.dust(b.x,b.y,b.z,8,4);SN.at(c).clang();SN.at(b).stomp();G.shake=Math.max(G.shake,.4);hurtBot({b,p:c,r:1,part:null},bw?170:b.d.big?52:64,{id:'herd',pierce:1,big:1});if(!b.dead){if(bw||!b.d.big)stag(b)}style('tr'+b.ty,bw?80:45,bw?'Flattened':'Trampled')}
 const d=Math.hypot(P.p.x-a.x,P.p.z-a.z);if(d<a.r+.34&&P.p.y-a.y<1.15*a.s&&P.hp>0&&!(a.hit>G.t)){a.hit=G.t+.9;if(P.dash>0)perfect();else if(!(P.inv>0)){hurtMe(bw?24:12,a,{kb:bw?13:9})}}}
function herdStep(dt){for(const i in HF){const H=HF[i],A=HERD.filter(a=>a.h==H&&!a.old);H.t+=dt;H.q+=dt;if(H.st=='calm'){if(H.q>1.1){H.f=Math.max(0,H.f-dt*.16);if(H.f<=0)H.nw=0}
   const nr=A.some(a=>Math.hypot(a.x-P.p.x,a.z-P.p.z)<34);if(nr&&(H.call-=dt)<0){H.call=rnd(6,13);SN.at(A[0]).graze()}if(H.f>.55&&!H.wn){H.wn=1;SN.spook()}if(H.f<.35)H.wn=0;
   if(H.f>=1&&A.length){let x=0,z=0;for(const a of A){x+=a.x/A.length;z+=a.z/A.length}let g=Math.atan2(x-H.nx,z-H.nz);if(Math.hypot(x-H.nx,z-H.nz)<1)g=rnd(TAU);// they lean a little towards a clear run at some raiders
    let bs=.62,to=g;for(const b of BOTS)if(!b.dead&&!b.d.fly&&b.st!='drop'){const e=wrap(Math.atan2(b.x-x,b.z-z)-g);if(Math.abs(e)<bs&&Math.hypot(b.x-x,b.z-z)<30){bs=Math.abs(e);to=g+e*.75}}H.dx=Math.sin(to);H.dz=Math.cos(to);H.st='turn';H.t=0;H.n++;SN.bolted()}}
  else if(H.st=='turn'){if(H.t>.62){H.st='run';H.t=0}}else if(H.st=='run'){if(nearMe(A,24))G.shake=Math.max(G.shake,.16);if((H.hf=(H.hf||0)-dt)<0){H.hf=.11;if(nearMe(A,30))SN.at(A[0]).hoof()}if(H.t>3.3){H.st='rest';H.t=0;for(const a of A){a.tx=a.x;a.tz=a.z;a.w=rnd(1,3)}}}else if(H.st=='rest'&&H.t>4){H.st='calm';H.f=0;H.nw=0;H.wn=0}}
 const px=P.p.x,pz=P.p.z;for(const a of HERD){const H=a.h,Z_=PATH[H.z];a.t+=dt;a.fl=damp(a.fl,0,8,dt);a.cd-=dt;a.solo-=dt;let gx=0,gz=0,sp=.7,run=0,want=null,fear=a.old?a.f:H.f;const D=Math.hypot(px-a.x,pz-a.z);
  if(a.old){a.paw=0;if(a.st=='calm'){a.q=(a.q||0)+dt;if(a.q>1.4){a.f=Math.max(0,a.f-dt*.2);if(a.f<=0)a.mad=null}if(a.f>=1){let s=null,w=-1;for(const[k,v]of a.mad||[])if(v>w&&!(k&&k.dead)){w=v;s=k}a.aim=s;a.st='paw';a.t=0;SN.at(a).bellow()}}
   if(a.st=='paw'){const q=a.aim&&!a.aim.dead?a.aim:null,X=q?q.x:px,Y=q?q.z:pz;want=Math.atan2(X-a.x,Y-a.z);a.paw=1;sp=0;fear=1;if(a.t<.85)a.ca=want;else want=a.ca;if(Math.random()<dt*14)FXs.dust(a.x+Math.sin(a.yaw)*1.6,a.y,a.z+Math.cos(a.yaw)*1.6,3,2.4);if(a.t>1.1){a.st='go';a.t=0;a.yaw=a.ca}}
   else if(a.st=='go'){run=1;sp=14.5;gx=Math.sin(a.ca);gz=Math.cos(a.ca);want=a.ca;fear=1;G.shake=Math.max(G.shake,.3*cl(14/(D+1),0,1));if((a.hf=(a.hf||0)-dt)<0){a.hf=.13;if(D<34)SN.at(a).hoof(1)}if(a.t>1.35){a.st='calm';a.f=0;a.mad=null;a.cd=3.5;a.tx=a.x;a.tz=a.z;a.w=2}}
   else if(a.st=='daze'){sp=0;a.sh=1;if(a.t>2.6){a.st='calm';a.sh=0;a.f=0;a.mad=null;a.cd=3.5}}}
  else if(a.solo>0){run=1;sp=11.5;gx=a.dx;gz=a.dz;fear=1}
  else if(H.st=='turn'){sp=0;want=Math.atan2(H.dx,H.dz);fear=1}
  else if(H.st=='run'){run=1;sp=10.8;const j=.22*Math.sin(a.id*2.4+H.t*2.2);if(a.rn!=H.n){a.rn=H.n;a.dx=H.dx;a.dz=H.dz}gx=a.dx+a.dz*j;gz=a.dz-a.dx*j;fear=1}
  if(!run&&sp>0){// grazing, or wandering to the next good spot
   a.w-=dt;const X=a.tx-a.x,Y=a.tz-a.z,l=Math.hypot(X,Y);if(l>.6&&a.w<0){gx=X/l;gz=Y/l;if(a.w<-9)a.tx=a.x,a.tz=a.z}else if(a.w<0){a.w=rnd(3,9);const h=rnd(TAU),r=rnd(1.5,4.5);a.tx=a.hx+Math.cos(h)*r;a.tz=a.hz+Math.sin(h)*r}if(H.st=='rest'&&!a.old){sp=2.4;if(H.t>1.2){a.w=-.1;a.tx=a.hx;a.tz=a.hz}}
   // they step aside for anyone who walks up quietly
   if(D<a.r+1.5&&!a.old){gx+=(a.x-px)/(D||1)*1.6;gz+=(a.z-pz)/(D||1)*1.6;sp=Math.max(sp,1.7)}}
  // each other, the edge of their patch, and the rocks
  for(const o of HERD)if(o!=a){const X=a.x-o.x,Y=a.z-o.z,l=Math.hypot(X,Y),r=a.r+o.r+(run?.25:.5);if(l<r&&l>.01){const k=(1-l/r)*(run?1.6:2.4);gx+=X/l*k;gz+=Y/l*k;if(l<r*.8){a.x+=X/l*(r*.8-l)*.5;a.z+=Y/l*(r*.8-l)*.5}}}
  {const f=field(a.x,a.z)-(PLACE.edge||0)+a.r,nx=fq.x,nz=fq.z,X=a.x-Z_[0],Y=a.z-Z_[1],l=Math.hypot(X,Y)||1,o=l-(ringR(Z_)-a.r-.6);const turn=(x,z)=>{const k=gx*x+gz*z;if(k>0){gx-=2*k*x;gz-=2*k*z;if(run&&!a.old){const m=Math.hypot(gx,gz)||1;a.dx=gx/m;a.dz=gz/m}if(a.old&&a.st=='go'&&a.t>.15){a.st='daze';a.t=0;SN.at(a).stomp();G.shake=Math.max(G.shake,.6);FXs.dust(a.x,a.y,a.z,16,4)}}};if(f>-.4){turn(nx,nz);if(f>0){a.x-=nx*f;a.z-=nz*f}}if(o>-.3){turn(X/l,Y/l);if(o>0){a.x-=X/l*o;a.z-=Y/l*o}}
   for(const c of COL){const U=a.x-c.x,V=a.z-c.z,m=Math.hypot(U,V)||1,r=c.r+a.r*.85;if(m<r){a.x=c.x+U/m*r;a.z=c.z+V/m*r;turn(-U/m,-V/m);gx+=V/m*.6;gz-=U/m*.6}}}
  const l=Math.hypot(gx,gz);if(l>1||run&&l>.01){gx/=l;gz/=l}a.vx=damp(a.vx||0,gx*sp,run?5:3,dt);a.vz=damp(a.vz||0,gz*sp,run?5:3,dt);a.x+=a.vx*dt;a.z+=a.vz*dt;a.v=Math.hypot(a.vx,a.vz);if(want==null&&a.v>.25)want=Math.atan2(a.vx,a.vz);if(want!=null)a.yaw+=wrap(want-a.yaw)*(1-Math.exp(-dt*(run?9:H.st=='turn'?8:a.old?4.5:2.6)));
  a.ph+=dt*TAU*herdGait(a).cad;a.y=damp(a.y,Math.max(hgt(a.x,a.z),-.25),12,dt);a.cl=damp(a.cl,run||fear>=1?1:cl(fear*1.15-.12,0,.85),run?10:5,dt);a.low=damp(a.low,run?.6:a.paw?1:0,7,dt);a.gz=damp(a.gz,fear>.22||run||a.v>.45||H.st=='rest'||a.paw?0:1,4,dt);
  if(run){if(Math.random()<dt*16){if(rip(a.x,a.z,.9))FXs.splash(a.x,0,a.z,5);else FXs.dust(a.x-Math.sin(a.yaw)*a.r,a.y,a.z-Math.cos(a.yaw)*a.r,2,2.2)}herdHit(a)}
  else{// solid to walk into, for everyone
   if(P.hp>0&&P.dash<=0&&P.p.y-a.y<1.3*a.s){const X=px-a.x,Y=pz-a.z,m=Math.hypot(X,Y)||1,r=a.r*.9+.28;if(m<r){P.p.x=a.x+X/m*r;P.p.z=a.z+Y/m*r}}for(const b of BOTS)if(!b.d.fly&&!b.d.boss&&b.st!='drop'){const X=b.x-a.x,Y=b.z-a.z,m=Math.hypot(X,Y)||1,r=a.r*.9+b.d.r;if(m<r){b.x=a.x+X/m*r;b.z=a.z+Y/m*r}}}}}
const nearMe=(A,r)=>A.some(a=>Math.hypot(a.x-P.p.x,a.z-P.p.z)<r);
function herdShow(){for(const a of HERD)if(Math.hypot(a.x-CAM.position.x,a.z-CAM.position.z)<80)herdDraw(a)}
// what to know about them, the first couple of times he's near some
function herdTip(){if(HTOLD||hq>0||G.rt-bnT<2.2||(SV.hbh||0)>=3||!HERD.some(a=>Math.hypot(a.x-P.p.x,a.z-P.p.z)<24))return;HTOLD=1;SV.hbh=(SV.hbh||0)+1;save();const h=$('ht');h.textContent='Gunfire makes baskers bolt away from you. Get behind them to send them at the raiders. Blades don\'t bother them';h.classList.add('on');hq=8}
