// ---------------- The Mantle from the inside: a hangar on one side, a town on the other, and a roof whose plates don't touch ----------------
const isMant=()=>!GIN&&SAVE.rook=='rookmant',MWALL=[],MPOLE=[],MCAR=[],MSUN=(()=>{const v=[.50,.80,.20],l=Math.hypot(...v);return v.map(x=>x/l)})();let MGRP=null,MMAT=null,MDUST=null;
const MX={z0:-190,z1:56,bw:[15.3,19.5,-122,48],st:[[13.2,15.2,-30,-38],[13.2,15.2,33,41]],by:4.4};
const mlbq_=(z,p,o)=>Math.pow(Math.abs(Math.sin(PI*(z+o)/p)),.72),mtpq_=z=>ss(50,38,z)*ss(-187,-176,z),mceq_=z=>5.5+3.2*Math.sin(z*.031+.8),
 mL3q_=z=>mceq_(z)-(1.6+8.6*mlbq_(z,44,6))*mtpq_(z),mR3q_=z=>mceq_(z)+(1.6+7.8*mlbq_(z,38,24))*mtpq_(z),mwq_=(z,o,p,w)=>w*Math.pow(Math.max(0,Math.sin(PI*(z+o)/p)),.8)*mtpq_(z),
 mRq_=z=>{const c=17.5+2.6*Math.sin(z*.04),w=mwq_(z,14,58,2.5);return[Math.max(mR3q_(z)+1.2,c-w),c+w]},mLcq_=z=>{const c=-14.5+2*Math.sin(z*.05+1),w=mwq_(z,52,66,2.1);return[c-w,Math.min(mL3q_(z)-1.2,c+w)]};
const MSTALL=[['odell',-17.6,14,1,'Deck chief'],['iko',-17.6,-30,1,'Repairs'],['ishaan',17.9,24,-1,'Sick bay'],['finch',17.9,4,-1,'Parcels'],['teo',17.9,-47,-1,'Fast lane'],['jun',17.9,-68,-1,'Bounties'],['saffi',17.9,-96,-1,'Stars'],['vale',-17.6,-68,1,'Toast']];
function mantBay(){let sd=6151;const R=(a=1,b)=>{sd=sd*16807%2147483647;const v=sd/2147483647;return b==null?v*a:a+v*(b-a)},pk=a=>a[R()*a.length|0],k=new FLEET.Kit(),cc={};MWALL.length=MPOLE.length=0;MCAR.length=0;
 const LN=c=>cc[c]||(cc[c]=(q=>[q.r,q.g,q.b])(lin(c))),FN=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],FV=[[1,2],[1,2],[0,2],[0,2],[0,1],[0,1]],PL=-1,WD=-2,CO=-3,CL=-4,FL=-5,RF=-6;
 const tri=(a,b,c,n,col,g)=>{const l=LN(col);for(const q of[a,b,c]){k.p.push(q[0],q[1],q[2]);k.n.push(n[0],n[1],n[2]);k.c.push(l[0],l[1],l[2]);k.g.push(g)}},quad=(a,b,c,d,n,col,g=0)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];if((u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]<0){const q=b;b=d;d=q}tri(a,b,c,n,col,g);tri(a,c,d,n,col,g)};
 const bx=(w,h,d,x,y,z,c,g=0,sk=0)=>{const s=[w/2,h/2,d/2],o=[x,y,z];for(let i=0;i<6;i++){if(sk&1&&i==3||y-h/2<.02&&i==3)continue;const n=FN[i],[a,b]=FV[i],e=i>>1;quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{const q=[...o];q[e]+=n[e]*s[e];q[a]+=u*s[a];q[b]+=v*s[b];return q}),n,c,g)}};
 const rod=(a,b,r,c,g=0,n=6)=>k.rod(a,b,r,c,g,n),wall=(x0,x1,z0,z1)=>MWALL.push([Math.min(x0,x1)-.4,Math.max(x0,x1)+.4,Math.min(z0,z1)-.4,Math.max(z0,z1)+.4]),pole=(x,z,r)=>MPOLE.push([x,z,(r+.4)**2]);
 // a shape drawn in x,y and pulled along z
 const prism=(P,z0,z1,c,g=0)=>{let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1,O=P.reduce((o,p)=>[o[0]+p[0]/P.length,o[1]+p[1]/P.length],[0,0]);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);quad([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1],[s*(b[1]-a[1])/l,-s*(b[0]-a[0])/l,0],c,g)}for(const[z,n]of[[z1,1],[z0,-1]])for(let i=1;i<P.length-1;i++)tri([...P[0],z],[...P[i],z],[...P[i+1],z],[0,0,n],c,g)};
 const RU='#8a6a50',ST='#6f706c',DK='#2b2c2c',IV='#a89f8d',TE='#3f6a70',YE='#c98f2c',WL=['#ffc57a','#ffd79a','#ffb45e','#ffe2b0'],TW=['#a8763e','#8f4f34','#b58a52','#6f7a68','#94633f','#b7a382','#7a5140','#5f7472','#a35a3a','#c0a070'];
 const rail=(x0,z0,x1,z1,y,c='#5d564c')=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/1.5)),al=Math.abs(z1-z0)>Math.abs(x1-x0),cx=(x0+x1)/2,cz=(z0+z1)/2;for(const h of[1.05,.55])bx(al?.06:l,.06,al?l:.06,cx,y+h,cz,c);for(let i=0;i<=n;i++)bx(.07,1.08,.07,x0+(x1-x0)*i/n,y+.54,z0+(z1-z0)*i/n,c)};
 const lantern=(x,y,z,r=.27)=>{const c=pk(['#ff8a3c','#ffb050','#ff5a34','#ffc870','#ff9a48']);k.add(new T.SphereGeometry(r,12,8),c,2.6,x,y,z,0,0,0,[1,1.18,1]);bx(r*.9,.07,r*.9,x,y+r*1.2,z,DK);bx(r*.8,.06,r*.8,x,y-r*1.2,z,DK);rod([x,y+r*1.2,z],[x,y+r*1.2+.35,z],.015,DK,0,4)};
 const string=(a,b,n,s=.6)=>{let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*PI)*s,a[2]+(b[2]-a[2])*t];rod(p,q,.014,DK,0,4);if(i<n)k.add(new T.IcosahedronGeometry(.075,0),pk(WL),4.4,q[0],q[1]-.09,q[2]);p=q}};
 const crate=(x,y,z,s,c)=>{bx(s,s,s,x,y+s/2,z,c||pk(['#8f6f46','#6f5a3c','#a07a48','#59646d','#7a4a34']),R()<.6?WD:0);for(const e of[-1,1]){bx(s*1.04,s*.10,s*1.04,x,y+s*(.5+e*.42),z,DK)}};
 const barrel=(x,z,c)=>{k.C(.34,.34,.95,x,.48,z,c||pk(['#3a5a80','#8f3f2c','#5a5f5a','#b07a2c']),0,16,0);for(const y of[.2,.76])k.O(.345,.022,x,y,z,DK,0,PI/2,18,5);pole(x,z,.34)};
 // ---- floor
 for(let x=-46;x<34;x+=20)for(let z=-190;z<56;z+=20.5)quad([x,0,z],[x+20,0,z],[x+20,0,z+20.5],[x,0,z+20.5],[0,1,0],'#8f8a80',FL);
 // ---- the roof: four plates at four heights, cut in curves
 {const dz=2,sh=[[z=>-46,z=>mLcq_(z)[0],24.6],[z=>mLcq_(z)[1],mL3q_,26.6],[mR3q_,z=>mRq_(z)[0],27.2],[z=>mRq_(z)[1],z=>36,25.0]],th=1.5;for(const[A,B,y]of sh){for(let z=MX.z1;z>MX.z0;z-=dz){const a=z-dz,n=9;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,X=(t,q)=>A(q)+(B(q)-A(q))*t,dn=(i%3==2||Math.round(z/dz)%6==0)?.0:.22;quad([X(u,z),y+dn,z],[X(v,z),y+dn,z],[X(v,a),y+dn,a],[X(u,a),y+dn,a],[0,-1,0],dn?'#6d675c':'#59554d',RF);quad([X(u,z),y+th,z],[X(v,z),y+th,z],[X(v,a),y+th,a],[X(u,a),y+th,a],[0,1,0],IV)}
   for(const[E,s]of[[A,-1],[B,1]]){const p=E(z),q=E(a);if(Math.abs(p)>35)continue;const l=Math.hypot(q-p,dz),N=[s*dz/l,0,s*(q-p)/l];for(const[h0,h1,o,c,g]of[[-.35,.45,.10,TE,0],[.45,.62,.02,'#ffcf86',2.4],[.62,1.25,.0,IV,0],[1.25,1.65,.12,TE,0]])quad([p+N[0]*o,y+h0,z+N[2]*o],[q+N[0]*o,y+h0,a+N[2]*o],[q+N[0]*o,y+h1,a+N[2]*o],[p+N[0]*o,y+h1,z+N[2]*o],N,c,g);quad([p+N[0]*.1,y-.35,z],[q+N[0]*.1,y-.35,a],[q-N[0]*.9,y-.35,a],[p-N[0]*.9,y-.35,z],[0,-1,0],TE)}}}
  // girders under the outer plates
  for(let i=0;i<11;i++){const z=45-22*i;for(const s of[-1,1]){const x0=s<0?-44:20,x1=s<0?mLcq_(z)[0]-.6:34;if(x1-x0>3)bx(x1-x0,1.0,.9,(x0+x1)/2,23.9,z,'#5c564b')}}}
 // ---- hangar side
 const ZP=[...Array(11)].map((_,i)=>45-22*i);
 for(const z of ZP){prism([[-24.5,0],[-16.6,0],[-16.9,1.3],[-19.0,7.2],[-19.0,15.5],[-12.6,22.6],[-11.0,24.6],[-24.5,24.6]],z-1.25,z+1.25,'#7b7466');prism([[-23.6,.02],[-16.2,.02],[-16.5,1.0],[-18.6,6.8],[-19.6,6.8]],z-1.9,z+1.9,'#5f594f');for(const e of[-1,1]){bx(1.3,3.2,.12,-20.4,4.2,z+e*1.3,DK);bx(.9,2.6,.16,-20.4,4.2,z+e*1.31,'#4c5250');for(let i=0;i<4;i++)bx(.75,.18,.2,-20.4,3.3+i*.6,z+e*1.32,i?'#8a7f6c':YE);bx(.12,5.6,.3,-18.86,11.2,z+e*.9,'#5a5348');bx(1.6,.14,.2,-20.6,8.3,z+e*1.31,'#ffd79a',2.2)}bx(.10,.5,1.6,-18.93,14.4,z,'#e8dcc0',PL);bx(.12,.3,2.2,-18.95,9.6,z,YE);wall(-24.5,-16.3,z-1.9,z+1.9);
  rod([-19.4,24.0,z+1.7],[-19.2,8,z+1.8],.10,'#6b5a48');rod([-19.9,24.0,z+1.7],[-19.7,3,z+1.8],.07,'#8f4a2e');bx(8.6,24,.5,-39.8,12,z,'#58544c');for(let i=0;i<3;i++)bx(.5,24,.8,-36-i*3.6,12,z,'#4c4840');bx(12,1.3,1.1,-30,22.6,z,'#5c564b');bx(12,.9,1.0,-30,8.7,z,'#5c564b');rod([-25,8,z],[-34,14.5,z],.22,'#6b5a48');rod([-25,22,z],[-35,10,z],.22,'#6b5a48')}
 for(let i=0;i<10;i++){const zc=ZP[i]-11;// back wall, upper floor, tubes
  bx(.6,24.5,22,-44.2,12.2,zc,'#605b51',i%2?CO:0);for(let j=0;j<4;j++)rod([-43.6,2+j*4.6+R(2),zc-11],[-43.6,2+j*4.6+R(1),zc+11],R(.12,.3),pk(['#6b5a48','#8f4a2e','#59646d','#a08a5c']),0,8);for(let j=0;j<4;j++){bx(.7,R(1.2,2.8),R(1.2,2.6),-43.6,R(1,1.5),zc-8+j*5.2,pk(['#59646d','#7a6a4c','#4c5a5c',YE]))}
  bx(23.5,.5,19,-32.2,9.35,zc,'#55514a');bx(.4,1.1,19,-20.4,9.0,zc,'#6b5a48');for(let j=0;j<9;j++){rod([-20.35,8.5,zc-9.2+j*2.1],[-20.35,9.5,zc-8.2+j*2.1],.05,'#8a7a62');rod([-20.35,9.5,zc-8.2+j*2.1],[-20.35,8.5,zc-7.1+j*2.1],.05,'#8a7a62')}bx(.35,.16,19,-20.4,8.4,zc,'#8a7a62');rail(-20.6,zc-9.4,-20.6,zc+9.4,9.6);
  for(const y of[8.95,23.4])for(const x of[-26,-32.5,-39])for(const e of[-4.8,4.8]){bx(.34,.2,5.6,x,y,zc+e,DK);bx(.2,.08,5.2,x,y-.13,zc+e,'#e6f2ff',4.8)}
  bx(17,.5,.5,-31,21.2,zc+R(-6,6),YE);bx(1.2,.9,1.2,R(-36,-26),20.6,zc,'#7a5a20');
  // things along the back and by the pillars
  for(let j=0;j<5;j++){const s=R(.8,1.5);crate(-41.6+R(-.6,.8),0,zc-8+j*3.6+R(-.6,.6),s);if(R()<.4)crate(-41.6,s,zc-8+j*3.6,s*.7)}wall(-44,-40.4,zc-10,zc+10);for(let j=0;j<3;j++)crate(-42,9.6,zc-7+j*6,R(1,1.8));
  if(i%2)for(let j=0;j<4;j++)barrel(-22.6-j*.8,zc+7.2+(j%2)*.7);else{const x=-22.6,z=zc-6.8;bx(1.1,1.0,2.4,x,.62,z,'#8f3324');for(let q=0;q<4;q++)bx(.06,.18,2.2,x+.56,.32+q*.22,z,'#c9c2b0');bx(1.2,.06,2.5,x,1.15,z,DK);wall(x-.6,x+.6,z-1.2,z+1.2)}
  // yellow ladder
  {const z=zc+R(-3,3);for(const e of[-.3,.3])bx(.07,9.4,.07,-20.9,4.7,z+e,YE);for(let q=0;q<22;q++)bx(.05,.05,.6,-20.9,.4+q*.42,z,YE);pole(-20.9,z,.3)}}
 // ---- both ends
 bx(82,28,2,-5,14,57,'#59544b');for(let i=0;i<9;i++)bx(.7,22,.7,-24+i*6,11,55.8,'#6f695e');for(let i=0;i<5;i++)bx(50,.5,.5,0,3+i*4.4,55.7,'#4a463f');bx(26,1.1,.3,0,20.6,55.5,YE);for(let i=0;i<13;i++)bx(1,1.1,.34,-12+i*2,20.6,55.5,DK);for(const x of[-15,15])bx(1.2,.5,.3,x,21,55.4,'#ff5a34',3);wall(-46,36,55,58);
 for(const s of[-1,1])prism(s<0?[[-46,0],[-17,0],[-22,8],[-23,19],[-12,27],[-46,27]]:[[36,0],[17,0],[21,8],[22,19],[15,28],[36,28]],-190,-184,'#6a6458');prism([[-24,24],[22,24],[14,21.2],[-14,21.2]],-189,-185,'#5a554b');for(let i=0;i<12;i++)for(const s of[-1,1])bx(.3,.3,.8,s*(16.2+(s>0?.2:0)),.3,-20-i*13.5+R(0),YE);
 // ---- town
 const WIN=(x,y,z,w,h,o={})=>{bx(.14,h+.26,w+.26,x-.02,y,z,o.fr||pk(['#4a3524','#5d564c','#2f3a3a']),WD);const on=o.on??R()<.74;bx(.14,h,w,x-.08,y,z,on?pk(WL):'#0a1a22',on?R(.75,1.6):0);if(R()<.4)for(const e of[-1,1])bx(.10,h+.1,w*.42,x-.12,y,z+e*(w*.74),o.sh||pk(['#4f6f66','#7a3f2c','#5a6a78']),WD);bx(.34,.08,w+.4,x-.16,y-h/2-.16,z,'#5d564c')};
 const DOOR=(x,y,z,c)=>{bx(.16,2.35,1.25,x-.03,y+1.18,z,'#4a3524',WD);bx(.16,2.15,1.0,x-.09,y+1.08,z,c||pk(['#7a3b2c','#2f5d58','#8a6a34','#33496b']),WD);bx(.12,.5,.6,x-.13,y+1.7,z,pk(WL),1.1);bx(.1,.08,.08,x-.2,y+1.05,z+.38,YE)};
 // whatever hangs below y is free to move in the draught
 const loose=y=>{const P=k.p,g=k.g;for(let i=g.length-6;i<g.length;i++)if(P[i*3+1]<y-.05)g[i]=CL-.2};
 const cloth=(x,y,z,w,h,c)=>quad([x,y,z-w/2],[x,y,z+w/2],[x+R(-.12,.12),y-h,z+w/2],[x+R(-.12,.12),y-h,z-w/2],[-1,0,0],c,CL)||loose(y),CLC=['#b8473a','#d8c8a8','#4f7a86','#c98f3c','#8a5a78','#e8dcc4','#5f8a5c'];
 const line=(x,y,z0,z1)=>{rod([x,y,z0],[x,y,z1],.015,'#cfc4ae',0,4);for(let z=z0+.5;z<z1-.6;z+=R(.8,1.3))if(R()<.85)cloth(x,y,z,R(.5,.85),R(.6,1.1),pk(CLC))};
 const awn=(x,y,z,w,d,c)=>{const n=Math.round(w/.7);for(let i=0;i<n;i++){const a=z-w/2+i*w/n,b=a+w/n,q=i%2?'#d8c8a8':c;quad([x,y,a],[x,y,b],[x-d,y-.75,b],[x-d,y-.75,a],[-.55,.83,0],q,CL);quad([x-d,y-.75,a],[x-d,y-.75,b],[x-d,y-1.05,b],[x-d,y-1.05,a],[-1,0,0],q,CL);loose(y-.75)}for(const e of[-1,1])rod([x,y-.9,z+e*w*.48],[x-d,y-.75,z+e*w*.48],.03,DK,0,5)};
 // an open-fronted shop: back wall, shelves, counter, lamps over it
 const shop=(z,w,ty)=>{const X=19.9,D=27.5;bx(.4,4.3,w,D,2.15,z,'#8a5a34',WD);for(const e of[-1,1])bx(D-X,4.3,.3,(X+D)/2,2.15,z+e*(w/2-.15),'#7a4f30',WD);bx(D-X,.2,w,(X+D)/2,4.3,z,'#4a3524',WD);bx(.5,.5,w,X+.1,4.15,z,'#3a2a1e',WD);
  for(let j=0;j<4;j++){bx(.7,.08,w-1.2,D-.6,1.1+j*.72,z,'#5a3a22',WD);for(let i=0;i<(w-1.6)/.34;i++)if(R()<.8){const y=1.14+j*.72,h=R(.2,.5),q=z-w/2+.9+i*.34;R()<.5?k.C(.07,.08,h,D-.65+R(-.1,.1),y+h/2,q,pk(['#6f8a4a','#c98f3c','#8f3f2c','#d8c8a8','#3f6a70']),0,8,0):bx(.26,h,.26,D-.65,y+h/2,q,pk(['#c98f3c','#8f3f2c','#d8c8a8','#5f7472','#e0b86a']))}}
  if(ty<2){bx(.9,1.12,w-2.4,X+.5,.56,z,'#6a4428',WD);bx(1.3,.10,w-2.0,X+.35,1.17,z,'#a8763e',WD);wall(X-.4,X+1,z-w/2+1,z+w/2-1);for(let i=0;i<(w-3)/1.25;i++){const q=z-w/2+1.9+i*1.25;k.C(.24,.22,.07,X-.85,.78,q,'#8f3f2c',0,14,0).C(.035,.035,.75,X-.85,.38,q,DK,0,6,0).C(.2,.22,.04,X-.85,.03,q,DK,0,12,0);pole(X-.85,q,.16);if(R()<.7)k.C(.13,.08,.10,X+.1,1.27,q+.2,pk(['#e8dcc4','#8f3f2c']),0,12,0)}
   for(let i=0;i<3;i++){const q=z-w*.25+i*w*.25;k.C(.36,.30,.5,X+2.2,1.4,q,'#8d949b',0,18,0);k.C(.33,.33,.03,X+2.2,1.62,q,'#e0a860',.5,16,0)}bx(1.3,1.15,w-3,X+2.3,.57,z,'#8d8a80');bx(1.6,.5,w-3,X+2.3,3.4,z,'#8d8a80');bx(1.2,.05,w-3.4,X+2.3,3.13,z,'#ffd79a',3.2);for(let i=0;i<(w-2)/1.5;i++)lantern(X-.5,3.3+R(-.15,.15),z-w/2+1.4+i*1.5,.24);for(let i=0;i<4;i++)bx(.06,.8,.5,D-.25-.9,3.75,z-2+i*1.2,'#e8dcc4',CL)}
  else{for(let i=0;i<5;i++){const q=z-w/2+1.2+i*(w-2.4)/4;bx(1.5,.8,1.2,X-.4,.4,q,'#6a4428',WD);for(let j=0;j<10;j++)k.add(new T.IcosahedronGeometry(R(.12,.17),1),pk([['#c43c30','#d8522c'],['#e0a83a','#d88a2a'],['#5f8a3c','#7aa04a'],['#8a4a78','#b8503c'],['#c98f3c','#e8c860']][i]),0,X-.9+j%4*.33,.88+R(.06),q-.35+(j/4|0)*.34)}wall(X-1.2,X+.5,z-w/2+.6,z+w/2-.6);for(let i=0;i<4;i++)lantern(X-.2,3.4,z-w/2+1.4+i*(w-2.8)/3,.24);bx(4,.06,1,X+3.5,4.15,z,'#ffd79a',2.6)}
  awn(X-.1,4.15,z,w-.4,1.9,pk(['#8f3f2c','#3f6a60','#a8762c']));wall(X+.2,D+1,z-w/2,z+w/2)};
 const SHOPS=[[-20,13,0],[-57.5,9,2],[-81,11,1],[13.5,8,2],[-106,10,2],[38,7,1]],SL=MSTALL.filter(s=>s[1]>0).map(s=>s[2]);let z=48;const UN=[];while(z>-168){let w=R(5.8,8.6);const sp=SHOPS.find(q=>Math.abs(q[0]-(z-q[1]/2))<4.2&&!q[3]);if(sp){sp[3]=1;w=sp[1]}UN.push([z-w/2,w,sp]);if(sp)sp[0]=z-w/2;z-=w}
 for(const[zc,w,sp]of UN){const fl=3+(R()*3|0),far=zc<-124;if(sp)shop(zc,w,sp[2]);else{const g=pk(TW);bx(13,4.4,w-.1,26.4,2.2,zc,g,pk([PL,CO,WD]));if(!SL.some(q=>Math.abs(q-zc)<w/2+2.2)){DOOR(19.9,0,zc+w*.25);WIN(19.9,1.9,zc-w*.2,w*.36,1.5,{on:1});if(R()<.5)awn(19.8,3.7,zc-w*.15,w*.5,1.4,pk(['#8f3f2c','#3f6a60','#a8762c','#5a4a78']))}}
  let y=4.4,px=19.9;for(let l=1;l<fl+1;l++){const h=R(3.2,3.7),xf=l==1?19.9:px+R(-.9,1.1),c=pk(TW),m=pk([PL,PL,CO,WD]),W=w-R(.05,.7);px=Math.max(18.4,xf);bx(33-px,h,W,(px+33)/2,y+h/2,zc,c,m);bx(33-px+.2,.22,W+.16,(px+33)/2-.05,y+h-.1,zc,'#4a3d30',WD);for(const e of[-1,1])bx(.22,h,.22,px,y+h/2,zc+e*(W/2-.05),'#4a3d30',WD);const n=W>6.6?3:2,dr=l==1?R()*n|0:-1;for(let i=0;i<n;i++){const q=zc-W/2+W*(i+.5)/n;i==dr?DOOR(px,y,q):WIN(px,y+h*.55,q,R(.95,1.45),R(1.1,1.5))}
   if(l>1&&R()<.62){const bw=W*R(.6,.95),bz=zc+R(-.3,.3);bx(1.5,.14,bw,px-.75,y+.02,bz,'#5a4634',WD);rail(px-1.45,bz-bw/2,px-1.45,bz+bw/2,y+.08,'#4a4a44');for(const e of[-1,1]){rail(px-1.45,bz+e*bw/2,px,bz+e*bw/2,y+.08,'#4a4a44');rod([px,y-1.1,bz+e*bw*.4],[px-1.3,y,bz+e*bw*.4],.05,DK,0,5)}if(R()<.7)line(px-1.3,y+2.4,bz-bw/2,bz+bw/2);for(let i=0;i<3;i++)if(R()<.6){const q=bz-bw*.35+i*bw*.3;bx(.4,.35,.6,px-1.15,y+.26,q,'#8a4a30');for(let j=0;j<5;j++)k.add(new T.IcosahedronGeometry(R(.14,.26),0),pk(['#4f7a3c','#6a9448','#3f6a3c','#c8503c']),0,px-1.15+R(-.12,.12),y+.55+R(.2),q+R(-.25,.25))}if(R()<.5)lantern(px-1.2,y+h-.7,bz+bw*.3)}
   else if(l>1&&R()<.5){bx(.7,.6,.95,px-.35,y+.9,zc+R(-1.5,1.5),'#8d8a80');bx(.05,.42,.7,px-.72,y+.9,zc,DK)}
   if(R()<.35)rod([px-.1,y-.2,zc-W/2+.3],[px-.1,y+h+.4,zc-W/2+.3],.08,'#8f4a2e',0,6);y+=h}
  bx(33-px+.6,.25,w,(px+33)/2-.2,y+.1,zc,'#5a5348',CO);if(R()<.55){k.C(.8,.8,1.5,px+2,y+1,zc+R(-1,1),pk(['#6f706c','#8a5a3c','#5f7472']),0,16,0)}if(R()<.5)rod([px+1,y,zc],[px+1,y+3,zc],.03,DK,0,5);if(R()<.4)awn(px+.2,y+2.2,zc,w*.5,1.8,pk(CLC));
  if(R()<.6)string([px-.4,y-.3,zc-w/2],[px-.4,y-.6,zc+w/2],10,.5)}
 bx(1,27,240,33.6,13.5,-66,'#4c4840');
 // boardwalk over the shop fronts, with two flights of real stairs
 {const[a,b,c,d]=MX.bw;for(let q=c;q<d;q+=4){const s=Math.min(4,d-q);bx(b-a,.18,s-.04,(a+b)/2,MX.by-.09,q+s/2,'#8a6a48',WD);bx(b-a+.2,.24,.24,(a+b)/2,MX.by-.30,q,'#4a3d30',WD);const pz=q;if(!SL.some(v=>Math.abs(v-pz)<2.4)||1){bx(.24,MX.by-.3,.24,a+.2,(MX.by-.3)/2,pz,'#4a3d30',WD);pole(a+.2,pz,.14);rod([a+.2,3.0,pz],[a+.2,4.1,pz+1.1],.06,'#4a3d30',0,5);rod([a+.2,3.0,pz],[a+.2,4.1,pz-1.1],.06,'#4a3d30',0,5)}}
  const op=MX.st.map(s=>[Math.min(s[3],s[3]+Math.sign(s[3]-s[2])*2.2),Math.max(s[3],s[3]+Math.sign(s[3]-s[2])*2.2)]);let q=c;const segs=[...op].sort((a,b)=>a[0]-b[0]);for(const o of[...segs,[d,d]]){if(o[0]-q>.4)rail(a+.08,q,a+.08,o[0],MX.by);q=o[1]}rail(a,c,b,c,MX.by);rail(a,d,b,d,MX.by);
  for(const[x0,x1,za,zb]of MX.st){const s=Math.sign(zb-za),n=22,L=Math.abs(zb-za);for(let i=0;i<n;i++){const y=(i+1)/n*MX.by,q=za+s*(i+.5)*L/n;bx(x1-x0,.07,L/n+.06,(x0+x1)/2,y-.04,q,'#7a6a58');}for(const x of[x0+.05,x1-.05]){for(let i=0;i<8;i++){const t=i/8,u=(i+1)/8;rod([x,t*MX.by-.1,za+(zb-za)*t],[x,u*MX.by-.1,za+(zb-za)*u],.10,'#5a4a38',0,6);if(x<(x0+x1)/2||1){rod([x,t*MX.by+1,za+(zb-za)*t],[x,u*MX.by+1,za+(zb-za)*u],.035,'#5d564c',0,6);rod([x,t*MX.by,za+(zb-za)*t],[x,t*MX.by+1,za+(zb-za)*t],.03,'#5d564c',0,5)}}}
   const y=MX.by,z2=zb+s*2.2;bx(x1-x0+.3,.16,2.2,(x0+x1)/2,y-.08,zb+s*1.1,'#7a6a58');rail(x0,Math.min(zb,z2),x0,Math.max(zb,z2),y);rail(x0,z2,x1,z2,y);for(const e of[.2,2]){bx(.16,y-.1,.16,x0+.1,(y-.1)/2,zb+s*e,'#4a3d30');pole(x0+.1,zb+s*e,.1)}}
  for(let i=0;i<34;i++){const q=c+2+i*5;if(q>d-1)break;lantern(MX.st.some(v=>q<Math.max(v[2],v[3])+.8&&q>Math.min(v[2],v[3])-.8)?a+1.5:a-.15,3.55+R(-.12,.12),q);string([a,7.2,q],[a,7.2,Math.min(d,q+5)],8,.45);bx(.09,3.0,.09,a+.06,MX.by+1.5,q,'#4a3d30');if(i%3==1)string([a,7.2,q],[19.6,8.4,q+1],7,.5)}
  for(let i=0;i<14;i++){const q=c+6+i*11.6+R(-2,2);if(R()<.5){bx(.5,.45,1.5,b-.7,MX.by+.23,q,'#8a5a34',WD)}else{bx(.6,.5,.6,b-.7,MX.by+.25,q,'#8a4a30');for(let j=0;j<6;j++)k.add(new T.IcosahedronGeometry(R(.16,.32),0),pk(['#4f7a3c','#6a9448','#3f6a3c']),0,b-.7+R(-.2,.2),MX.by+.75+R(.4),q+R(-.2,.2))}}}
 // tables outside the bar
 {const zb=(SHOPS.find(s=>s[2]==0)||[-20])[0];MX.bar=zb;for(const[x,q]of[[11.6,zb+4],[10.2,zb-.6],[12.2,zb-4.6],[9.0,zb+7.6],[11.4,zb-9.4]]){k.C(.62,.62,.06,x,.98,q,'#a8763e',0,22,0).C(.05,.05,.95,x,.48,q,DK,0,7,0).C(.34,.36,.05,x,.03,q,DK,0,14,0);pole(x,q,.6);for(let i=0;i<4;i++){const a=i*PI/2+R(.6),X=x+Math.cos(a)*1.1,Z=q+Math.sin(a)*1.1;bx(.42,.05,.42,X,.58,Z,'#8f5a34',WD);for(const e of[-.16,.16])for(const f of[-.16,.16])bx(.045,.57,.045,X+e,.28,Z+f,'#5a3a22');bx(Math.abs(Math.cos(a))>.7?.05:.42,.55,Math.abs(Math.cos(a))>.7?.42:.05,X+Math.cos(a)*.19,.88,Z+Math.sin(a)*.19,'#8f5a34',WD)}if(R()<.8)k.C(.12,.07,.1,x+.2,1.06,q,'#e8dcc4',0,12,0);k.C(.05,.05,.16,x-.12,1.09,q+.1,'#ffb050',3.4,8,0)}
  for(let i=0;i<4;i++)string([15.3,7.0,zb+7-i*4.6],[7.6,5.2,zb+6-i*4.6],11,.7);for(let i=0;i<5;i++){const q=zb+7-i*4.0;if(i==0||i==4){bx(.12,5.3,.12,7.6,2.65,q-1,'#4a3d30',WD);pole(7.6,q-1,.1)}}rod([7.6,5.25,zb+6],[7.6,5.25,zb-10],.03,DK,0,5);
  // Barty's sofa has followed him here
  {const x=10.6,q=zb+13.4;bx(5,.85,1.8,x,.6,q,'#7a2430',CL);bx(5,1.5,.55,x,1.2,q+.8,'#8a2a38',CL);for(const e of[-1,1])bx(.7,1.25,2.0,x+e*2.7,.63,q,'#6a1e2a',CL);bx(1.2,.95,.35,x-1.4,1.4,q+.42,'#c98f3c',CL);wall(x-3,x+3,q-.6,q+1);MX.sofa=[x,q]}}
 // carts, crates and cables out on the floor
 const cart=(x,z,ry,c)=>{const e=new FLEET.Kit();e.B(1.7,.5,3.4,0,.75,0,c,0).B(1.5,.9,.9,0,1.3,-1.1,c,0).B(1.36,.5,.06,0,1.5,-1.56,'#0a1a22',0).B(1.6,.08,2.2,0,1.04,.55,DK,0);for(const m of[-1,1])for(const f of[-1.05,1.05])e.C(.36,.36,.26,m*.8,.38,f,'#1c1c1c',0,16,0,PI/2).C(.17,.17,.28,m*.8,.38,f,'#8d8a80',0,10,0,PI/2);for(let i=0;i<5;i++)e.B(.62,R(.5,.95),.62,-.4+i%2*.75,1.42,-.05+(i>>1)*.66,pk(['#c98f2c','#59646d','#8a5a34','#3a5a80']),0);for(const m of[-1,1])e.B(.22,.12,.05,m*.55,.95,-1.58,'#fff2d8',5).B(.2,.1,.05,m*.6,.8,1.72,'#ff3a20',3);const s=Math.sin(ry),q=Math.cos(ry),l=k.p.length;for(let i=0;i<e.p.length;i+=3){k.p.push(e.p[i]*q+e.p[i+2]*s+x,e.p[i+1],-e.p[i]*s+e.p[i+2]*q+z);k.n.push(e.n[i]*q+e.n[i+2]*s,e.n[i+1],-e.n[i]*s+e.n[i+2]*q)}k.c.push(...e.c);k.g.push(...e.g);pole(x,z,1.7)};
 cart(-12.5,22,.2,'#b07a2c');cart(9.5,-38,-.15,'#59646d');cart(-13.2,-46,.1,'#8a5a34');cart(-11.5,-80,2.9,'#b07a2c');cart(11.0,-90,.2,'#5f7472');cart(10.5,10,3.3,'#b07a2c');
 for(const[x,q]of[[-14.2,33],[-15,2],[-14,-14],[-14.6,-58],[-14.2,-101],[12.4,-60],[12.6,-76],[-14,-124],[12,-112]]){const n=2+(R()*3|0);for(let i=0;i<n;i++)crate(x+R(-.9,.9),0,q-1.2+i*1.25,R(.7,1.15));wall(x-1.3,x+1.3,q-1.8,q-1.2+n*1.25)}
 for(const[x,q]of[[12.8,-9],[13.4,-9.6],[13.6,18.4],[-14.4,-36],[-15.1,-36.6],[12.9,-52],[13.6,-51.4]])barrel(x,q);
 // your pad, and jacks under the parked ships
 k.C(7.3,7.5,.12,0,.06,0,'#3c3b38',0,64,0).O(7.0,.09,0,.16,0,'#ffc870',2.4,PI/2,80,8).O(5.2,.05,0,.14,0,'#e8dcc4',0,PI/2,64,6);const LEG=(x,z,r,h)=>{for(let i=0;i<4;i++){const a=i*TAU/4+PI/4,c=Math.cos(a),s=Math.sin(a);rod([x+c*r,.15,z+s*r],[x+c*r*.45,h,z+s*r*.45],.11,'#8d8a80',0,8);k.C(.45,.55,.18,x+c*r,.12,z+s*r,YE,0,14,0)}};LEG(0,0,3,1.5);for(const[x,z,h,y]of MSHIP){if(!y)LEG(x,z,2.4,h);if(!y)pole(x,z,3.6)}
 return mantDone(k)}
// other ships in the bays: x, z, height of the jacks, floor, which, turn
const MSHIP=[[-28,34,1.9,0,'manta',1.35],[-28,-10,1.9,0,'redacted',1.75],[-28,-54,1.9,0,'skate',1.5],[-26,12,1.4,9.6,'kestrel',1.5],[-26,-32,1.4,9.6,'petrel',1.7],[-28,-76,1.9,0,'trident',1.4]];
function mantFoot(x,z,f){const st=MX.st,by=MX.by;const on=f>.02;
 for(const[x0,x1,za,zb]of st){const s=Math.sign(zb-za),t=(z-za)/(zb-za);if(x>x0-.05&&x<x1+.05){if(t>=-.03&&t<=1){const y=clamp(t,0,1)*by;if(Math.abs(y-f)<.6)return x>x0+.28&&x<x1-.28||y<.5?y:null;if(f<.1&&y<2.7)return null}const u=(z-zb)*s;if(u>=-.02&&u<2.0&&f>by-.6&&x>x0+.3)return by}}
 if(f>by-.6){const[a,b,c,d]=MX.bw;if(x>a+.38-(st.some(([,x1,,zb,],i)=>{const s=Math.sign(zb-st[i][2]),u=(z-zb)*s;return u>.1&&u<1.95})?.7:0)&&x<b-.35&&z>c+.4&&z<d-.4)return by;return null}
 if(f>.6)return null;if(z>54.6||z<-181||x<-43.4||x>19.4)return null;for(const w of MWALL)if(x>w[0]&&x<w[1]&&z>w[2]&&z<w[3])return null;for(const q of MPOLE)if((x-q[0])**2+(z-q[1])**2<q[2])return null;if(x*x+z*z<4.6*4.6)return null;for(const q of FOLK)if(q.on&&(x-q.x)**2+(z-q.z)**2<.8)return null;return 0}
// where the sun gets past the plates, seen from straight below and a little soft at the rims
let MSK_=null;function mantMask(){if(MSK_)return MSK_;const W=328,H=984,d=new Uint8Array(W*H*4),sf=.35,hs=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};for(let j=0;j<H;j++){const z=MX.z0+(j+.5)/4,A=[mLcq_(z),[mL3q_(z),mR3q_(z)],mRq_(z)];for(let i=0;i<W;i++){const x=-46+(i+.5)/4;let v=0;for(const[a,b]of A)v=Math.max(v,Math.min(clamp((x-a)/sf*.5+.5,0,1),clamp((b-x)/sf*.5+.5,0,1))*(b-a>.3?1:0));if(z<MX.z0+3)v=1;d[(j*W+i)*4]=v*255;d[(j*W+i)*4+1]=255*clamp(vn(x/7+90,z/11)*.55+vn(x/2.6,z/3.4+40)*.3+vn(x/.9,z/1.1)*.15+.10*ss(2,14,x),0,1);d[(j*W+i)*4+3]=255}}const t=new T.DataTexture(d,W,H,T.RGBAFormat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return MSK_=t}
const MVS_=`attribute float gl;varying vec3 f,n,c;varying float g;
#ifdef RL
attribute vec2 lm;attribute vec4 vl;attribute float vv;attribute vec4 qd;varying vec2 vlm;varying vec4 vvl,vqd;varying float vv_;
#endif
uniform float tm,wv;
void main(){f=position;n=normal;c=color;g=gl;vec3 p=position;if(g<-4.1&&g>-4.3)p.x+=wv*(.10*sin(tm*1.3+p.z*.9+p.y*.6)+.045*sin(tm*3.1+p.z*2.7)-.05);
#ifdef RL
vlm=lm;vvl=vl;vv_=vv;vqd=qd/500.;
#endif
gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const MROOM_=RLF_.slice(RLF_.indexOf('// a room behind'),RLF_.lastIndexOf('#endif'));
const MFS_=`precision highp float;uniform sampler2D NZ,msk,mrf;uniform float tm,mir,jt,ho;uniform vec3 off,sd;uniform mat4 mpv;uniform vec2 rs;varying vec3 f,n,c;varying float g;
#ifdef RL
varying vec2 vlm;varying vec4 vvl,vqd;varying float vv_;uniform sampler2D lA,tM,tP,tW,tC,tR,tF;uniform float lh;
#endif
float h1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
`+MROOM_+`
float gap(vec3 p,float b){vec2 q=p.xz+sd.xz/sd.y*(25.8-p.y);return texture2DLodEXT(msk,vec2((q.x+46.)/82.,(q.y+190.)/246.),b).r;}
const vec3 SUN=vec3(6.6,5.1,3.45),SKY=vec3(1.10,.99,.86);
void main(){vec3 N=normalize(n),V=cameraPosition-off-f;float t=length(V);V/=t;if(mir>.5&&f.y<.02)discard;
 vec3 a=abs(N),T1=a.y>.6?vec3(1.,0.,0.):a.x>a.z?vec3(0.,0.,1.):vec3(1.,0.,0.),T2=a.y>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);vec2 q=vec2(dot(f,T1),dot(f,T2));
 float k_=g<0.?-g:0.;bool fl=k_>4.5&&k_<5.5,rf=k_>5.5,met=k_<.5&&g==0.,wd=k_>1.5&&k_<2.5,co=k_>2.5&&k_<3.5,pl=k_>.5&&k_<1.5,cl=k_>3.5&&k_<4.5;
 float n1=fract(52.9829189*fract(dot(gl_FragCoord.xy+jt*5.588,vec2(.06711056,.00583715))));
 vec4 z1=texture2D(NZ,q*.043+c.rg*3.),z2=texture2D(NZ,q*.31+.4);vec3 al=c;vec3 tx=vec3(.5,.5,.43);
 vec4 L=vec4(.10,.07,.04,.16);float vs=.8;float big=1.;
#ifdef RL
 L=vvl;vs=vv_;big=smoothstep(.12,.9,min(vqd.z,vqd.w));if(vlm.x<65000.){vec2 u=vlm/32./vec2(2048.,lh*3.);L=vec4(texture2D(lA,u).rgb,texture2D(lA,u+vec2(0.,1./3.)).r);vs=texture2D(lA,u+vec2(0.,2./3.)).r;}L*=L;L.rgb*=4.;L.a*=1.5;vs*=vs;
 if(mir<.5){if(fl)tx=texture2D(tF,q*.13).rgb;else if(pl)tx=texture2D(tP,q*.30).rgb;else if(wd)tx=texture2D(tW,(vqd.z>vqd.w?q.yx:q)*.42).rgb;else if(co)tx=texture2D(tC,q*.36).rgb;else if(cl)tx=vec3(.5,.5,.43);else tx=texture2D(tM,q*.21).rgb;}
#endif
 float lum=tx.b/.43,b0=mix(.35,1.,max(big,float(fl||rf||pl||co)));al*=mix(1.,lum,b0);
 // rust runs down from seams; grime sits low and in corners
 float seam=1.,ru=0.,wet=0.;
 if(met||rf||co){vec2 pc=rf?vec2(2.6,3.):vec2(2.2,2.7);vec2 e=abs(fract(q/pc+vec2(0.,.18))-.5)*pc;float fw=max(fwidth(q.x),fwidth(q.y))*1.2;vec2 id=floor(q/pc+vec2(0.,.18));if(!co&&big>.6)seam=mix(1.,smoothstep(0.,.05+fw,pc.x*.5-e.x)*smoothstep(0.,.05+fw,pc.y*.5-e.y),clamp(.10/fw,0.,1.)*.75);if(big>.6)al*=.86+.28*h1(vec3(id,c.r*9.));
  ru=smoothstep(.50,.78,z1.r*.75+z2.g*.35+(co?.10:rf?.02:-.02));al=mix(al,vec3(.25,.115,.055)*(.55+.9*z2.r)*lum,ru*(rf?.55:.62)*b0);al*=.5+.5*seam;}
 if(pl)al*=mix(vec3(1.),vec3(.52,.44,.38),smoothstep(.42,.75,z1.g*.8+z2.r*.3));
 if(!fl&&a.y<.6)al*=mix(.58,1.,smoothstep(0.,1.7,f.y+z2.r*.9))*(.82+.36*texture2D(NZ,vec2(q.x*.5,q.y*.045)).r);
 vec3 bm=(tx.r-.5)*T1+(tx.g-.5)*T2;float ro=met||rf?.42:.7;
 if(fl){vec2 pc=vec2(4.1,5.1);vec2 e=abs(fract(q/pc)-.5)*pc;float fw=fwidth(q.x)+fwidth(q.y);float s=smoothstep(.0,.035+fw,pc.x*.5-e.x)*smoothstep(.0,.035+fw,pc.y*.5-e.y);al*=(.78+.34*h1(vec3(floor(q/pc),2.)))*mix(1.,.45+.55*s,clamp(.16/fw,0.,1.));
  float x=f.x,wr=smoothstep(.62,.40,z2.r+z1.g*.25);float ln=(1.-smoothstep(.14,.17+fw*.5,abs(abs(x)-8.8)))*step(-178.,f.z);al=mix(al,vec3(.62,.36,.07),ln*(.35+.6*wr));float ds=step(.5,fract(f.z*.16))*(1.-smoothstep(.09,.12+fw*.5,abs(x)));al=mix(al,vec3(.6,.57,.5),ds*.5*wr*step(8.,abs(f.z)));
  float rl=min(min(abs(x-6.3),abs(x-6.9)),min(abs(x+6.3),abs(x+6.9)));al*=mix(.25,1.,smoothstep(.05,.09+fw*.5,rl));if(x<-16.&&x>-20.){float hz=step(.5,fract((x+f.z)*.42));al=mix(al,mix(vec3(.5,.29,.05),vec3(.03),hz),.55*wr*smoothstep(1.2,1.1,abs(x+18.)*1.)*step(.9,1.-0.*x));}
  al=mix(al,al*vec3(.42,.36,.32),smoothstep(.50,.75,z1.g*.9+z2.g*.2));float pn=texture2D(msk,vec2((f.x+46.)/82.,(f.z+190.)/246.)).g;wet=smoothstep(.45,.62,pn-(lum-1.)*.06);ro=mix(.30,.03,wet);al*=1.-.50*wet;}
 vec3 M=normalize(N+bm*(fl?mix(.55,.03,wet):1.5)*clamp(1.-t*.014,.1,1.)*b0);
 // sun through the plates
 float nl=max(dot(M,sd),0.),sn=nl>0.?gap(f+N*.05,t*.012)*vs*nl:0.;
 float ao=1.;if(fl){float d=dot(f.xz*vec2(.24,.13),f.xz*vec2(.24,.13));ao=1.-.62*exp(-d*1.6);sn*=1.-.9*smoothstep(1.5,.7,length((f.xz-vec2(-1.,0.))*vec2(.30,.145)));}
 float bl=clamp(1.+dot(bm,vec3(.3,.9,.25))*2.4,.25,1.9);vec3 E=(L.rgb*15.0+SKY*L.a*5.6)*bl*ao+SUN*sn*1.15;vec3 k=al*E;
 if(cl)k+=al*SUN*(gap(f,0.)*vs)*max(-dot(N,sd),0.)*.5;
 bool win=false;
#ifdef RL
 if(mir<.5&&N.x<-.8&&min(vqd.z,vqd.w)>.6&&vqd.z*vqd.w<12.&&(g>.7&&g<1.7||g==0.&&c.b>c.r*3.&&c.b<.02)){win=true;vec2 h=vqd.xy,S=vqd.zw;vec3 ce=f;ce.y-=h.y;ce.z-=h.x;vec3 id=floor(ce*3.+.5),d=vec3(-V.z,-V.y,abs(V.x));bool on=g>.7;k=(t<90.?room(h,S,d,mod(id,97.),on?mix(c,vec3(1.,.55,.24),.6)*g*1.5:vec3(.05,.055,.06)):on?mix(c,vec3(1.,.55,.24),.5)*g*.9:vec3(.01));k*=1.-.9*max(step(abs(h.x),.035),step(abs(h.y-.1),.03));ro=.03;M=N;}
#endif
 if(mir>.5&&g>.7&&g<1.7)k+=mix(c,vec3(1.,.55,.24),.5)*g*.8;else if(!win&&g>0.)k+=mix(c,vec3(1.),g>4.?.25:0.)*g*(g>2.5&&g<2.7?.95+.07*sin(tm*6.3+f.z*3.1)*sin(tm*2.7+f.z*1.7):1.05);
 float fr=pow(1.-max(dot(V,M),0.),5.);
 if(mir<.5){
  if(fl){float fw_=.035+.965*fr;vec4 p=mpv*vec4(f+off,1.);vec2 u=p.xy/p.w*.5+.5;u+=M.xz*vec2(.05,.03)*(1.-wet*.6);float l=clamp(ro*13.*(.35+min(t,40.)*.02),.0,5.);vec3 R=vec3(0.);float sp=ro*.10;for(int i=0;i<5;i++){float w=float(i)-2.+(n1-.5)*.8;R+=min(texture2DLodEXT(mrf,clamp(u+vec2(w*sp*.12,w*sp*.55),.002,.998),l).rgb,vec3(5.))*(i==2?.3:i==1||i==3?.22:.13);}float w=clamp(fw_*mix(1.0,1.25,wet)+mix(.05,.07,wet),0.,.92);k=k*(1.-w)+R*w*(.6+.4*ao);}
  else if(met||rf||win){vec3 r=reflect(-V,M);float up=smoothstep(-.2,.9,r.y);k+=(SKY*L.a*2.2*up+L.rgb*3.)*(.04+.7*fr)*(win?1.5:1.-ru)*b0;vec3 h=normalize(V+sd);k+=SUN*sn*pow(max(dot(M,h),0.),24.)*.5*(1.-ru);}
  // beams: how much sun hangs in the air between here and you
  float te=min(t,130.),s=0.;for(int i=0;i<6;i++){float x=(float(i)+n1)/6.;vec3 o=f+V*(t-te*x*x);float y=o.y+(20.-o.x)*sd.y/max(sd.x,.05);s+=gap(o,1.)*smoothstep(13.,18.,y)*2.*x*step(0.,24.5-o.y);}
  float ph=.6+1.3*pow(max(dot(-V,sd),0.),3.);k+=vec3(1.,.80,.56)*s/6.*te*.0150*ph;
  // haze gathers toward the far end, warm on the town's side
  float fg=1.-exp(-t*.0034);vec3 hz=mix(vec3(.30,.285,.26),vec3(.42,.32,.21),smoothstep(-8.,16.,f.x))*.62;k=mix(k,hz,fg);}
 else k=mix(k,vec3(.20,.18,.15),1.-exp(-t*.0040));
 gl_FragColor=vec4(k,1.);}`;
// the sky beyond the plates: one pale giant and its rings, worked out straight from the direction you look in
const MSKF_=`precision highp float;varying vec3 d_;uniform sampler2D NZ;uniform float tm,dr;uniform vec3 sd;
vec4 ring(vec3 p,float R){float r=length(p)/R;float a=smoothstep(1.34,1.38,r)*smoothstep(2.46,2.40,r);float b=texture2DLodEXT(NZ,vec2(r*.9,.31),0.).r*.55+texture2DLodEXT(NZ,vec2(r*4.7,.77),0.).g*.45;a*=mix(.35,1.,smoothstep(.25,.7,b));a*=1.-.92*smoothstep(.035,.012,abs(r-2.03));a*=smoothstep(1.30,1.62,r)*.5+.5;return vec4(mix(vec3(.58,.50,.41),vec3(.96,.89,.78),b),a);}
void main(){vec3 d=normalize(d_);float a=.10*sin(dr);vec3 dir=normalize(vec3(-.31+a,.60,-.74));float R=.37;vec3 ax=normalize(vec3(.34,.86,.38));vec3 L=normalize(vec3(.72,.42,.55));
 vec3 bg=mix(vec3(.26,.215,.165),vec3(.060,.066,.080),smoothstep(-.12,.62,d.y));bg+=vec3(.20,.16,.11)*pow(max(dot(d,normalize(vec3(.4,.35,-.8))),0.),3.);bg+=(texture2D(NZ,d.xz*.7/(1.+d.y)).r-.5)*.035;
 vec3 k=bg;{vec2 c_=vec2(atan(d.x,-d.z),asin(d.y))*70.;vec2 i=floor(c_),e=fract(c_)-.5;float r=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);bg+=vec3(1.,.95,.85)*step(.965,r)*smoothstep(.16,.02,length(e-(fract(r*vec2(91.7,37.3))-.5)*.6))*(r-.95)*16.;}
 for(int i=0;i<2;i++){vec3 md=normalize(i==0?vec3(.105,.085,-1.):vec3(-.07,.032,-1.));float mr=i==0?.062:.017;float q=dot(d,md);vec3 o=(d-md*q)/mr;float l=dot(o,o);if(q>0.&&l<1.){vec3 n=normalize(o-md*sqrt(1.-l));float cr=texture2D(NZ,n.xy*.8+float(i)*.3).r;bg=mix(bg,vec3(.92,.80,.64)*(.62+.6*cr)*max(dot(n,L),0.)*1.3+bg*.8,smoothstep(1.,.93,l));}}
 k=bg;float b=dot(d,dir),c=1.-R*R,h=b*b-c;float tp=1e9;
 if(h>0.&&b>0.){tp=b-sqrt(h);vec3 p=(d*tp-dir)/R;float la=dot(p,ax);vec3 e=normalize(cross(ax,vec3(0.,0.,1.)));vec3 g_=cross(ax,e);float lo=atan(dot(p,g_),dot(p,e))+dr*.5;float w=texture2D(NZ,vec2(lo*.32,la*1.1)).r-.5,w2=texture2D(NZ,vec2(lo*.9+w*.3,la*3.4)).g-.5;float y=la+w*.030+w2*.012;float s1=texture2D(NZ,vec2(.13+lo*.012,y*.62)).r,s2=texture2D(NZ,vec2(.61+lo*.02,y*2.3)).g;
  vec3 al=mix(vec3(.80,.66,.50),vec3(.97,.91,.80),smoothstep(.25,.75,s1));al=mix(al,vec3(.72,.50,.34),smoothstep(.56,.78,s2)*.55);al=mix(al,vec3(.70,.66,.60),smoothstep(.55,.95,abs(la)));
  float nl=dot(p,L);float li=smoothstep(-.10,1.,nl);float q=-dot(p,ax)/dot(L,ax);if(q>0.){vec4 r=ring(p+L*q,1.);li*=1.-.72*r.a;}
  float rim=pow(1.-max(-dot(p,d),0.),3.);al*=vec3(1.12,.95,.74);k=al*(li*1.5+.03)+bg*(1.-li)*.72+vec3(.95,.80,.60)*rim*li*.35;k=mix(k,bg+vec3(.22,.18,.13)*li,rim*.35);float ed=smoothstep(0.,.012,h);k=mix(bg,k,ed);}
 float dn=dot(d,ax);float tr=dot(dir,ax)/dn;if(tr>0.&&tr<tp){vec3 p=d*tr-dir;vec4 r=ring(p,R);float b2=dot(p/R,L);float per=length(p/R-L*b2);float sh=b2<0.?smoothstep(.93,1.03,per):1.;k=mix(k,r.rgb*(.95*sh+.05),r.a*.93);}
 gl_FragColor=vec4(k*1.5,1.);}`;
let MSKY_=null,MRT_=null,MVC_=null,MJ_=0;const MLS={d:null,st:0,mesh:null};
function mantDone(k){const P=k.p,N=k.n;for(let i=0;i<P.length;i+=9){const a=[P[i+3]-P[i],P[i+4]-P[i+1],P[i+5]-P[i+2]],b=[P[i+6]-P[i],P[i+7]-P[i+1],P[i+8]-P[i+2]],x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0];if(x*(N[i]+N[i+3]+N[i+6])+y*(N[i+1]+N[i+4]+N[i+7])+z*(N[i+2]+N[i+5]+N[i+8])<0)for(const A of[P,N,k.c])for(let j=0;j<3;j++){const t=A[i+3+j];A[i+3+j]=A[i+6+j];A[i+6+j]=t}}
 // cloth is seen from both sides
 {const n=k.g.length;for(let i=0;i<n;i+=3)if(k.g[i]==-4)for(const j of[0,2,1]){const q=(i+j)*3;for(let s=0;s<3;s++){k.p.push(P[q+s]);k.n.push(-N[q+s]);k.c.push(k.c[q+s])}k.g.push(-4)}}
 const g=k.done();MRT_=MRT_||new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});MVC_=MVC_||new T.PerspectiveCamera();
 MMAT=new T.ShaderMaterial({vertexColors:true,vertexShader:MVS_,fragmentShader:MFS_,extensions:{derivatives:true,shaderTextureLOD:true},uniforms:{NZ:U.NZ,tm:U.tm,wv:{value:calm?0:1},msk:{value:mantMask()},mrf:{value:MRT_.texture},mir:{value:0},jt:{value:0},ho:{value:0},off:{value:v3(HBP.x,HBP.y+WKF,HBP.z)},sd:{value:v3(...MSUN)},mpv:{value:new T.Matrix4()},rs:{value:V2()}}});
 const m=new T.Mesh(g,MMAT),G_=new T.Group();m.frustumCulled=false;m.position.y=WKF;G_.add(m);
 const s=new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{NZ:U.NZ,tm:U.tm,dr:{value:0},sd:MMAT.uniforms.sd},vertexShader:'varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',fragmentShader:MSKF_,extensions:{derivatives:true,shaderTextureLOD:true}}));s.frustumCulled=false;s.renderOrder=3;MSKY_=s;G_.add(s);MGRP=G_;MLS.mesh=m;mantLight();return G_}
function mantStep(dt){MJ_=(MJ_+dt)||0;if(!MMAT)return;const u=MMAT.uniforms;u.jt.value=calm?0:(MLS.t=((MLS.t||0)+1)%64);const a=MJ_*.022;u.sd.value.set(MSUN[0]+.11*Math.sin(a),MSUN[1],MSUN[2]+.13*Math.sin(a*.7)).normalize();MSKY_.material.uniforms.dr.value=MJ_*.018+.4}
// the floor's mirror: the hall drawn once more from under the floor, small and simple
let MHID_=[];const mantShow=()=>{for(const o of MHID_)o.visible=true;MHID_=[]};
function mantMir(){if(!isMant()||!MGRP||G.mode!='home'||!BAYG||!BAYG.parent)return;// the moon and its rocks are behind this place's own sky, so leave them out
 for(const o of SC.children){if(!o.visible||o==BAYG||o==WG||me&&o==me.m)continue;const g=o.geometry;if(!g||(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)*(o.isInstancedMesh?o.count:1)>6000){if(g||o.children.some(c=>c.geometry&&c.geometry.attributes.position&&c.geometry.attributes.position.count>3000)){o.visible=false;MHID_.push(o)}}}
 const w=Math.max(256,Math.min(640,RS.width*.42|0)),h=Math.max(256,Math.min(640,RS.height*.42|0)),r=MRT_,v=MVC_,u=MMAT.uniforms,y=HBP.y+WKF;if(r.width!=w||r.height!=h)r.setSize(w,h);cam.updateMatrixWorld();const e=cam.matrixWorld.elements;v.position.set(e[12],2*y-e[13],e[14]);v.up.set(e[4],-e[5],e[6]);v.lookAt(tv.set(e[12]-e[8],2*y-e[13]+e[9],e[14]-e[10]));v.updateMatrixWorld();v.projectionMatrix.copy(cam.projectionMatrix);v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);v.matrixWorldInverse.copy(v.matrixWorld).invert();u.mpv.value.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse);
 u.mir.value=1;u.mrf.value=null;ren.setRenderTarget(r);ren.clear();ren.render(SC,v);u.mir.value=0;u.mrf.value=r.texture}
// stored light, fetched the first time somebody comes here
function mantLight(){if(MLS.d){mantLit();return}if(MLS.st)return;MLS.st=1;const s=document.createElement('script');s.src='mantlight.js';s.onload=()=>{s.remove();mantDecode().catch(e=>{MLS.st=0;console.warn(e)})};s.onerror=()=>{MLS.st=0};document.head.append(s)}
function mantFree(){const D=MLS.d;if(!D)return;for(const t of[D.a,...D.s])t.dispose();Object.assign(MLS,{d:null,st:0,mesh:null,on:null});MMAT=MSKY_=MGRP=null}
async function mantDecode(){const D=window.MLX;window.MLX=null;if(!D)return;const im=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u}),tx=(i,rep)=>{const t=new T.Texture(i);t.flipY=false;t.generateMipmaps=!!rep;t.minFilter=rep?T.LinearMipmapLinearFilter:T.LinearFilter;t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=rep?8:1;t.needsUpdate=true;return t};
 const[a,c,...s]=await Promise.all([D.a,D.c,...D.t].map(im)),W=1024,k=document.createElement('canvas');k.width=W;k.height=D.ch*3;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);const p=x.getImageData(0,0,W,D.ch*3).data,v=new Uint8Array(D.nc*5),o=W*D.ch*4;for(let i=0;i<D.nc;i++){const j=i*4;v[i*5]=p[j];v[i*5+1]=p[j+1];v[i*5+2]=p[j+2];v[i*5+3]=p[o+j];v[i*5+4]=p[2*o+j]}MLS.d={v,n:D.n,nc:D.nc,a:tx(a),s:s.map(i=>tx(i,1)),lh:a.height/3};if(isMant()&&MLS.mesh)mantLit()}
function mantLit(){const D=MLS.d,G_=MLS.mesh.geometry,A=G_.attributes,P=A.position.array,N=A.normal.array,n=A.position.count;if(n!=D.n){console.warn('stored light does not fit',n,D.n);return}
 if(!D.lm){const k=ringPack(P,N,n);D.lm=new Uint16Array(n*2);D.vl=new Uint8Array(n*4);D.vv=new Uint8Array(n);D.qd=new Int16Array(n*4);for(let i=0;i<n*2;i++)D.lm[i]=k.lm[i]<0?65535:Math.round(k.lm[i]*32);for(let i=0;i<n*4;i++)D.qd[i]=Math.max(-32000,Math.min(32000,Math.round(k.qd[i]*500)));let c=0;const cp=(i,j)=>{for(let q=0;q<4;q++)D.vl[i*4+q]=D.v[j*5+q];D.vv[i]=D.v[j*5+4]};for(let i=0;i<n;){if(k.qd[i*4+2]>0){if(k.lm[i*2]<0){cp(i,c);cp(i+1,c+1);cp(i+2,c+2);cp(i+3,c);cp(i+4,c+2);cp(i+5,c+3);c+=4}i+=6}else{cp(i,c);cp(i+1,c+1);cp(i+2,c+2);c+=3;i+=3}}if(c!=D.nc)console.warn('light corners',c,D.nc);D.v=null}
 G_.setAttribute('lm',new T.BufferAttribute(D.lm,2));G_.setAttribute('vl',new T.BufferAttribute(D.vl,4,true));G_.setAttribute('vv',new T.BufferAttribute(D.vv,1,true));G_.setAttribute('qd',new T.BufferAttribute(D.qd,4));Object.assign(MMAT.uniforms,{lA:{value:D.a},lh:{value:D.lh},tM:{value:D.s[0]},tP:{value:D.s[1]},tW:{value:D.s[2]},tC:{value:D.s[3]},tF:{value:D.s[4]},tR:{value:D.s[4]}});MMAT.defines.RL=1;MMAT.needsUpdate=true;MLS.on=MLS.mesh}
// from outside: the same giant lies underneath, rings and all, in place of the moon
let MPC_=null,MOUT_=null,MVO_=0;
function mantOut(){const on=G.mode=='hang'&&!!BO&&VS.id=='rookmant';if(!on){if(MOUT_&&MOUT_.parent)SC.remove(MOUT_);if(MVO_){VO=MVO_;MVO_=0}if(MPC_){U.pc.value.copy(MPC_[0]);if(U.pd)U.pd.value.copy(MPC_[1]);MPC_=null}return}
 if(!MPC_){MPC_=[U.pc.value.clone(),U.pd?U.pd.value.clone():null];U.pc.value.set(.95,.72,.47);if(U.pd)U.pd.value.set(-.2,-.93,-.3).normalize()}
 if(!MOUT_){let f=MSKF_;for(const[a,b]of[['vec3(-.31+a,.60,-.74)','vec3(-.20+a,-.93,-.30)'],['float R=.37','float R=.83'],['vec3(.34,.86,.38)','vec3(.30,.93,-.16)'],['normalize(vec3(.72,.42,.55))','normalize(sd+vec3(0.,1.15,.15))'],['r.rgb*(.95*sh+.05)','r.rgb*vec3(1.08,.93,.76)*(.85*sh+.05)'],['vec3 k=bg;','bg*=.20;vec3 k=bg;'],['al*=vec3(1.12,.95,.74);k=al*(li*1.5+.03)','al=pow(al,vec3(2.3))*vec3(1.10,.92,.70);k=al*(li*.92+.02)'],['mix(vec3(.80,.66,.50),vec3(.97,.91,.80),smoothstep(.25,.75,s1))','mix(vec3(.70,.54,.40),vec3(.96,.89,.77),smoothstep(.36,.62,s1))'],['k*1.5,1.)','k*1.12,1.)']]){if(!f.includes(a))console.warn('sky',a);f=f.replace(a,b)}
  MOUT_=new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{NZ:U.NZ,tm:U.tm,dr:{value:0},sd:U.sun},vertexShader:'varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww*vec4(1.,1.,.99999,1.);}',fragmentShader:f,extensions:{derivatives:true,shaderTextureLOD:true}}));MOUT_.frustumCulled=false;MOUT_.renderOrder=3}
 if(!MOUT_.parent)SC.add(MOUT_);MOUT_.material.uniforms.dr.value=clock*.012;
 for(const o of SC.children)if(o.visible&&o!=BO&&o!=MOUT_&&o.isMesh&&o.geometry&&((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1)>6000)){o.visible=false;MHID_.push(o)}
 if(VO){MVO_=VO;VO=null}const cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha();ren.setRenderTarget(RV);ren.setClearColor(0,1);ren.clear();ren.setClearColor(cc,ca)}
