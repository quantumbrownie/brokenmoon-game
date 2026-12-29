// ======== a ring with a real hole through it, drawn first and then measured off its four-view sheet ========
// plan coordinates: [X,o] is how far back from the nose and how far out from the middle, in thirds of a pixel on the sheet's top view. The hole is centred on X=834
S.undertow=(A)=>{const k=new Kit(),B='#517ea6',B2='#476f95',B3='#5b89b0',BD='#3a5c7e',W='#d6d2c6',W2='#c6c1b3',C='#4a4c50',C2='#26282c',X='#66686b',LN='#22303d',GS='#1b3f50',G=[],E=[],u=.00567,CX=834,Z=x=>(x-CX)*u,TIP=733,
 mixn=(a,b,t)=>a+(b-a)*t,st=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},
 LE=fine([[31,0],[34,52],[45,105],[66,157],[100,208],[150,258],[222,303],[330,352],[450,392],[525,420],[605,462],[665,507],[735,569],[800,647],[868,737],[890,762]],4),TE=[...fine([[1170,762],[1182,733],[1210,630],[1250,515],[1268,477],[1292,443],[1340,395],[1415,333],[1480,298],[1548,267]],4),[1550,240],[1550,0]],OUT=[...LE,...TE],
 HOLE=Array.from({length:61},(_,i)=>{const a=i/60*PI,p=v=>Math.sign(v)*Math.pow(Math.abs(v),2/2.25);return[CX-516*p(Math.cos(a)),Math.max(0,230*p(Math.sin(a)))]}),
 BF=fine([[115,0],[119,55],[140,110],[175,155],[245,215],[320,255],[400,287],[482,320],[585,372],[690,440],[760,507],[815,572],[870,645],[925,733]],3),BR=fine([[1090,733],[1110,645],[1130,535],[1165,445],[1225,365],[1300,315],[1368,283]],3),
 BAY=[[712,230],[712,298],[736,320],[1013,320],[1037,298],[1037,230]],ang=p=>Math.atan2(p[1],CX-p[0]),
 // how far out a line of points sits, seen from the middle of the hole at angle a (0 is the nose)
 ray=(L,a)=>{const c=-Math.cos(a),s=Math.sin(a);for(let i=0;i<L.length-1;i++){const p=L[i],q=L[i+1],A0=ang(p),A1=ang(q);if(a>=A0-2e-5&&a<=A1+2e-5){const dx=q[0]-p[0],dy=q[1]-p[1],d=c*dy-s*dx;if(Math.abs(d)>1e-9)return((p[0]-CX)*dy-p[1]*dx)/d}}return null},
 at=(a,r)=>[CX-Math.cos(a)*r,Math.max(0,Math.sin(a)*r)],
 // half thickness of the hull at a point on the plan: full round the hole, thin at the wingtips, rolled down to a lip at the edges
 seg=[LE,TE].flatMap(L=>L.slice(1).map((q,i)=>[...L[i],q[0]-L[i][0],q[1]-L[i][1]])),T_=o=>o<250?84:mixn(84,24,Math.min(1,(o-250)/512)),lip=(x,o)=>mixn(18,60,st(1390,1550,x)*(1-Math.min(1,o/330)*.55))*(o>560?mixn(1,.72,(o-560)/200):1),
 seen=new Map(),H=(x,o)=>{o=Math.abs(o);const id=Math.round(x*16)*65536+Math.round(o*16);let y=seen.get(id);if(y==null)seen.set(id,y=H_(x,o));return y},
 H_=(x,o)=>{let d=1e9;for(const s of seg){if(d<1e9&&(Math.min(s[0],s[0]+s[2])-x>d||x-Math.max(s[0],s[0]+s[2])>d))continue;const t=Math.min(1,Math.max(0,((x-s[0])*s[2]+(o-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]))),e=Math.hypot(x-s[0]-s[2]*t,o-s[1]-s[3]*t);if(e<d)d=e}const D=mixn(230,95,st(120,620,o))*(1-.62*st(1300,1500,x)),e=lip(x,o);return e+(Math.max(e,T_(o))-e)*(1-Math.pow(1-Math.min(1,d/D),1.8))},
 nrm=(x,o,m,y)=>{const h=H(x,o),q=Math.max(0,o),a=(H(x+3,q)-H(x-3,q))/6,b=(H(x,q+3)-H(x,Math.max(0,q-3)))/(q<3?3+q:6),n=[-b*m,1,-a],l=Math.hypot(...n);return[n[0]/l,y*n[1]/l,n[2]/l]},
 // a patch of n by m small faces; f(s,t) gives a point and the way it faces
 patch=(n,m,f,c,g=0)=>{const P=[],N=[],V=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)V.push(f(i/n,j/m));const t=(...q)=>{const[a,b,d]=q.map(i=>V[i][0]),e=[0,1,2].map(i=>b[i]-a[i]),h=[0,1,2].map(i=>d[i]-a[i]),w=V[q[0]][1],s=(e[1]*h[2]-e[2]*h[1])*w[0]+(e[2]*h[0]-e[0]*h[2])*w[1]+(e[0]*h[1]-e[1]*h[0])*w[2];if(s<0)q=[q[0],q[2],q[1]];for(const i of q){P.push(...V[i][0]);N.push(...V[i][1])}};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;t(a,a+1,a+m+2);t(a,a+m+2,a+m+1)}const G_=new T.BufferGeometry();G_.setAttribute('position',new T.Float32BufferAttribute(P,3));G_.setAttribute('normal',new T.Float32BufferAttribute(N,3));k.add(G_,c,g)},
 // something lying on the hull: four corners on the plan, how proud it stands, top (y=1) or belly (y=-1)
 lay=(m,q,h,c,y=1,g=0)=>{const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.max(1,Math.min(8,Math.ceil(Math.max(L(q[0],q[1]),L(q[3],q[2]))/55))),w=Math.max(1,Math.min(8,Math.ceil(Math.max(L(q[1],q[2]),L(q[0],q[3]))/55))),P=(s,t)=>[0,1].map(i=>mixn(mixn(q[0][i],q[1][i],s),mixn(q[3][i],q[2][i],s),t)),V=(p,e)=>[p[1]*m*u,y*(H(...p)*u+e),Z(p[0])];
  patch(n,w,(s,t)=>{const p=P(s,t);return[V(p,h),nrm(p[0],p[1],m,y)]},c,g);
  if(h>.014){const o=P(.5,.5);for(const[f,l]of[[s=>P(s,0),n],[s=>P(s,1),n],[s=>P(0,s),w],[s=>P(1,s),w]]){const a=f(0),b=f(1);let nx=b[1]-a[1],no=-(b[0]-a[0]);const z=Math.hypot(nx,no)||1,d=Math.sign(nx*(a[0]-o[0])+no*(a[1]-o[1]))||1;nx*=d/z;no*=d/z;patch(l,1,(s,t)=>[V(f(s),t?h:-.02),[no*m,0,nx]],c)}}},
 bar=(m,p,q,w,c=LN,h=.005,y=1)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,a=-(q[1]-p[1])/l*w/2,b=(q[0]-p[0])/l*w/2;lay(m,[[p[0]+a,p[1]+b],[q[0]+a,q[1]+b],[q[0]-a,q[1]-b],[p[0]-a,p[1]-b]],h,c,y)},
 rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],frame=(m,q,w=2.3,y=1)=>q.forEach((p,i)=>bar(m,p,q[(i+1)%q.length],w,LN,.006,y));
 // ---- the hull, wedge by wedge round the hole ----
 const key=[...OUT.filter((_,i)=>i%2==0&&i<OUT.length-1),[868,737],[890,762],[1170,762],[1182,733],[1548,267],[925,733],[1090,733],[1368,283],...BAY,[0,0],[1550,0],[655,497]].map(ang),an=[...key,...Array.from({length:91},(_,i)=>i/90*PI).filter(a=>!key.some(q=>Math.abs(q-a)<.006))].sort((a,b)=>a-b).filter((a,i,l)=>!i||a-l[i-1]>1e-5);
 const bay=[ang(BAY[0]),ang(BAY[5])],band=[ang([925,733]),ang([1090,733]),ang([1368,283])],GRV=ang([655,497]);
 const row=(a,mid)=>{const o=ray(OUT,a),h=ray(HOLE,a),inb=mid>bay[0]&&mid<bay[1],r0=inb?ray(BAY,a):h,r1=inb?r0:h+31,cap=Math.min(o,TIP/Math.max(1e-6,Math.sin(a))),b=mid<band[0]?ray(BF,a):mid>band[1]&&mid<band[2]?ray(BR,a):null;return{o,h,r0,r1,cap,b:Math.max(r1,Math.min(cap,b??cap))}};
 for(const m of[-1,1]){
  for(let i=0;i<an.length-1;i++){const a=an[i],b=an[i+1],c=(a+b)/2,p=row(a,c),q=row(b,c),inb=c>bay[0]&&c<bay[1];
   for(const y of[1,-1]){const strip=(e,f,n,col)=>{if(p[f]-p[e]<.5&&q[f]-q[e]<.5)return;patch(1,n,(s,t)=>{const v=s?q:p,w=at(s?b:a,mixn(v[e],v[f],t));return[[w[1]*m*u,y*H(...w)*u,Z(w[0])],nrm(w[0],w[1],m,y)]},col)};
    if(y<0&&inb){const v={...p,r0:p.h},w={...q,r0:q.h};patch(1,3,(s,t)=>{const g=s?w:v,z=at(s?b:a,mixn(g.r0,g.r1,t));return[[z[1]*m*u,-H(...z)*u,Z(z[0])],nrm(z[0],z[1],m,-1)]},B)}else strip('r0','r1',1,W);
    strip('r1','b',p.b-p.r1>260?6:4,B);strip('b','cap',3,W);strip('cap','o',1,BD)}
   // outer edge, with the long slot round the nose
   const P0=at(a,p.o),P1=at(b,q.o),e0=lip(...P0),e1=lip(...P1),tip=P0[1]>761&&P1[1]>761,f0=tip?T_(762):e0,f1=tip?T_(762):e1;let nx=-(P1[1]-P0[1]),no=P1[0]-P0[0];const l=Math.hypot(nx,no)||1;nx/=l;no/=l;const N=[no*m,0,nx],pt=(v,y,d=0)=>{const w=v==P0?at(a,p.o-d):at(b,q.o-d);return[w[1]*m*u,y*u,Z(w[0])]};
   const col=c<band[0]||(c>band[1]&&c<band[2])?(P0[1]>TIP-2?BD:W):P0[1]>TIP-2?BD:B;
   if(c<GRV){const g=11,d=26;for(const y of[1,-1]){patch(1,1,(s,t)=>[pt(s?P1:P0,y*(t?g:s?e1:e0)),N],W2);patch(1,1,(s,t)=>[pt(s?P1:P0,y*g,t*d),[0,-y,0]],C2)}patch(1,1,(s,t)=>[pt(s?P1:P0,t?g:-g,d),N],IN);if(b>=GRV-1e-9)patch(1,1,(s,t)=>[pt(P1,s?g:-g,t*d),[Math.sin(b)*m*-.3,0,-1]],C2);if(i%2)k.B(.03,g*2*u,.05,...pt(P0,0,15),X,0,0,m*-Math.atan2(nx,no)+PI/2)}
   else patch(1,1,(s,t)=>[pt(s?P1:P0,(t?1:-1)*(s?f1:f0)),N],col);
   // wall of the hole, set back under the rim, with a frame of struts across it
   const J0=at(a,p.h),J1=at(b,q.h);let ix=J1[1]-J0[1],io=-(J1[0]-J0[0]);const il=Math.hypot(ix,io)||1;ix/=il;io/=il;const M=[io*m,0,ix],jt=(v,y,d=0)=>{const w=v==J0?at(a,p.h+d):at(b,q.h+d);return[w[1]*m*u,y*u,Z(w[0])]},hh=H(...J0),h2=H(...J1);
   for(const y of[1,-1]){if(y>0&&inb)continue;patch(1,1,(s,t)=>[jt(s?J1:J0,y*((s?h2:hh)-(t?17:0))),M],W2);patch(1,1,(s,t)=>[jt(s?J1:J0,y*((s?h2:hh)-17),t*30),[0,-y,0]],C2)}
   if(!inb)patch(1,1,(s,t)=>[jt(s?J1:J0,(t?1:-1)*(s?h2:hh)*.98,30),M],C2)}
  // struts: uprights, crossed braces and pipes that follow the wall
  const ring=(a,d)=>{const h=ray(HOLE,a);return at(a,h+d)},rod=(p,q,y0,y1,w,c)=>{const a=v3(p[1]*m*u,y0*u,Z(p[0])),b=v3(q[1]*m*u,y1*u,Z(q[0])),d=b.clone().sub(a),g=new T.BoxGeometry(w,d.length(),w);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0,1,0),d.normalize()));k.add(g,c,0,...a.add(b).multiplyScalar(.5).toArray())};
  // evenly spaced along the wall, not by angle, so the long sides aren't bare
  const run=(a0,a1,n)=>{const F=200,L=[0];for(let i=1;i<=F;i++){const p=ring(mixn(a0,a1,(i-1)/F),0),q=ring(mixn(a0,a1,i/F),0);L.push(L[i-1]+Math.hypot(p[0]-q[0],p[1]-q[1]))}const o=[];for(let j=0;j<=n;j++){let i=0;while(i<F&&L[i]<L[F]*j/n)i++;o.push(mixn(a0,a1,i/F))}return o};
  for(const[a0,a1,n]of[[.10,bay[0]-.02,8],[bay[1]+.02,PI,9]]){const q=run(a0,a1,n);q.forEach((a,i)=>{const p=ring(a,17);rod(p,p,-66,66,.055,X);if(i<n){const z=ring(q[i+1],17);i%2?rod(p,z,-62,62,.036,X):rod(p,z,62,-62,.036,X);if(i%3==1){const c=ring((a+q[i+1])/2,22);k.B(.20,.34,.26,c[1]*m*u,-.08,Z(c[0]),C,0,0,m*((a+q[i+1])/2))}}});for(const[y,c,r]of[[40,ST,.022],[-34,'#8a6a4c',.026],[-48,ST,.020]])k.pipe(run(a0,a1,14).map(a=>{const p=ring(a,20);return[p[1]*m*u,y*u,Z(p[0])]}),r,c,0,36)}
  // ---- the open bay on each side of the hole: walls, floor, ribs and plumbing ----
  {const T0=84,fl=4;for(let i=0;i<BAY.length-1;i++){const p=BAY[i],q=BAY[i+1];let nx=-(q[1]-p[1]),no=q[0]-p[0];const l=Math.hypot(nx,no);nx/=-l;no/=-l;patch(1,1,(s,t)=>{const v=s?q:p;return[[v[1]*m*u,(t?H(...v):-60)*u,Z(v[0])],[no*m,0,nx]]},C2);bar(m,p,q,7,LN,.012)}
   k.B(110*u,8*u,325*u,275*m*u,fl*u,0+Z(874.5),IN);k.B(20*u,130*u,325*u,262*m*u,-20*u,Z(874.5),C2);
   for(const[o,y,r,c]of[[304,48,.055,X],[283,34,.040,'#8a6a4c'],[262,46,.075,ST],[240,30,.060,X],[252,60,.030,'#a87a50']])k.C(r,r,318*u,o*m*u,y*u,Z(874.5),c,0,12);
   for(const x of[748,776,808,980,1004,1024])k.C(.10,.10,.05,262*m*u,46*u,Z(x),C,0,14);for(const[x,o,w,d]of[[760,292,40,34],[812,288,26,40],[990,290,34,30],[776,244,44,24],[1000,246,40,26]])k.B(d*u,34*u,w*u,o*m*u,40*u,Z(x),R()<.5?C:X);
   for(const x of[850,940]){k.B(124*u,22*u,17*u,262*m*u,76*u,Z(x),W2);k.B(18*u,90*u,17*u,212*m*u,34*u,Z(x),W2);for(const o of[232,290])k.C(.02,.02,.02,o*m*u,88*u,Z(x),C2,0,8,0)}
   k.B(52*u,40*u,62*u,284*m*u,58*u,Z(895),X);k.B(36*u,8*u,44*u,284*m*u,80*u,Z(895),C);k.B(8*u,6*u,40*u,268*m*u,85*u,Z(895),C2);k.B(34*u,30*u,60*u,236*m*u,58*u,Z(895),C);for(let i=0;i<4;i++)k.B(26*u,4*u,6*u,236*m*u,75*u,Z(875+i*13),X);
   k.pipe([[300*m*u,52*u,Z(730)],[286*m*u,64*u,Z(768)],[300*m*u,60*u,Z(800)],[280*m*u,56*u,Z(838)]],.018,'#c4703a');k.pipe([[298*m*u,52*u,Z(960)],[280*m*u,66*u,Z(985)],[292*m*u,58*u,Z(1022)]],.018,'#c4703a');
   // the blue cover that hangs down the wall of the hole and out through the belly
   const cov=(x0,x1,o,w,y0,y1,c,r=14)=>k.W([[x0,y0+r],[x0+r,y0],[x1-r,y0],[x1,y0+r],[x1,y1-r],[x1-r,y1],[x0+r,y1],[x0,y1-r]].map(p=>[p[0]*u,p[1]*u]),w*u,0,0,0,c,0,1,.02);
   const slabv=(x0,x1,o,w,y0,y1,c)=>{const r=13,q=[[o-w/2,y0+r],[o-w/2+r,y0],[o+w/2-r,y0],[o+w/2,y0+r],[o+w/2,y1-r],[o+w/2-r,y1],[o-w/2+r,y1],[o-w/2,y1-r]].map(p=>[p[0]*m*u,p[1]*u]);if(m<0)q.reverse();k.skin([x0,x1].map(x=>q.map(p=>[p[0],p[1],Z(x)])),c,0,1)};
   slabv(797,971,210,46,-6,95,BD);slabv(803,965,196,12,8,80,B2);for(const x of[840,928])slabv(x-2,x+2,209,49,-8,97,LN);
   slabv(812,1100-140,222,52,-92,-14,C);slabv(858,1010,224,64,-104,-58,BD);slabv(826,858,236,60,-98,-60,C2);slabv(1010,1046,236,60,-98,-60,C2);for(const x of[885,983])slabv(x-2,x+2,224,67,-106,-56,LN);
   lay(m,[[832,320],[958,320],[936,358],[866,358]],.022,W);for(const[a,b]of[[650,710],[1039,1096]])lay(m,rect(a,246,b,276),.020,W);for(const x of[637,1108]){lay(m,rect(x-13,246,x+13,276),.026,BD);lay(m,rect(x-6,254,x+6,268),.032,'#dfeef5',1,1.6)}}
  // ---- plates of slightly different blue, then the seams between them ----
  for(const y of[1,-1]){lay(m,rect(757,472,1024,500),.003,B3,y);lay(m,[[757,500],[1024,500],[1024,556],[806,556]],.003,B3,y);lay(m,rect(1030,330,1126,470),.003,B2,y);lay(m,[[970,622],[1112,622],[1092,730],[970,730]],.003,B3,y);
   const sg=[[[46,108],[285,76]],[[222,300],[285,230]],[[285,230],[355,158]],[[450,390],[530,245]],[[525,412],[597,329]],[[597,329],[712,329]],[[755,325],[755,488]],[[808,558],[1022,557]],[[1026,330],[1026,552]],[[738,480],[1262,471]],[[970,560],[970,731]],[[635,405],[635,330]],[[1228,360],[1145,254]],[[1370,284],[1272,176]],[[1425,320],[1548,268]],[[1380,120],[1550,118]],[[1205,330],[1332,257]],[[1505,0],[1505,262]]];for(const[p,q]of sg)bar(m,p,q,2.4,LN,.006,y);
   const rim=[];for(let i=0;i<=26;i++){const a=mixn(.12,PI,i/26);if(a<bay[0]-.16||a>bay[1]+.16)rim.push(a);else rim.push(null)}for(let i=0;i<rim.length-1;i++)if(rim[i]!=null&&rim[i+1]!=null)bar(m,at(rim[i],ray(HOLE,rim[i])+50),at(rim[i+1],ray(HOLE,rim[i+1])+50),2.2,LN,.006,y);
   for(let i=0;i<12;i++){const a=i/12*PI*.97+.14;if(a<bay[0]||a>bay[1]){const h=ray(HOLE,a);bar(m,at(a,h+1),at(a,h+30),3,'#8d897d',.004,y)}}
   // long panels let into the white
   for(const[a0,a1,d0,d1]of[[.42,.60,12,40],[.70,.86,12,36],[1.36,1.60,14,40],[ang([1192,694]),ang([1246,516]),12,46],[ang([1290,430]),ang([1405,334]),14,40]]){const n=6,P=(i,d)=>{const a=mixn(a0,a1,i/n);return at(a,ray(OUT,a)-d*(a>1.2&&a<1.75?.75:1))};for(let i=0;i<n;i++)for(const d of[d0,d1])bar(m,P(i,d),P(i+1,d),2.2,LN,.006,y);for(const i of[0,n])bar(m,P(i,d0),P(i,d1),2.2,LN,.006,y)}}
  // hatches and small dark slots on top
  frame(m,rect(947,408,1009,458));for(const[a,b]of[[953,414],[1003,414],[953,452],[1003,452]])k.C(.012,.012,.02,b*m*u,H(a,b)*u,Z(a),C2,0,8,0);frame(m,[[772,448],[806,448],[800,458],[772,458]]);frame(m,rect(650,340,682,358));frame(m,rect(940,700,962,716));frame(m,rect(1380,124,1418,148));frame(m,[[184,152],[206,134],[238,164],[210,182]]);
  for(const q of[[[486,290],[498,298],[514,268],[502,262]],[[194,90],[236,82],[238,90],[197,98]],[[1496,76],[1512,76],[1512,106],[1496,106]],[[770,476],[798,476],[798,480],[770,480]],[[768,336],[786,336],[786,342],[768,342]],[[1000,545],[1014,545],[1012,552],[1002,552]]])lay(m,q,.012,C2);
  bar(m,[974,614],[1128,614],8,BD,.022);lay(m,rect(1056,572,1138,592),.050,BD);lay(m,rect(1066,577,1124,587),.058,B2);bar(m,[1036,470],[1034,505],4,C2,.01);
  for(const[a,b,o]of[[1420,1512,198],[1456,1530,153]]){k.hull([[Z(a),.004,.004,.004,83*u,2,o*m*u],[Z(mixn(a,b,.35)),.045,.045,.03,83*u,2,o*m*u],[Z(b-14),.055,.055,.03,80*u,2,o*m*u],[Z(b),.02,.02,.02,78*u,2,o*m*u]],B3,0,{k:3,n:14})}
   // wear: uneven stains by the seams, in colours close to what they lie on
  for(const[a,b,w,d,c]of[[738,440,17,13,'#4b7496'],[755,385,5,48,'#4b7496'],[1000,722,34,5,'#4b7496'],[870,551,34,4,'#4b7496'],[1176,473,26,4,'#4b7496'],[1030,365,4,36,'#4b7496'],[290,96,9,14,'#4b7496'],[330,155,12,8,'#4b7496'],[700,300,16,6,'#4b7496'],[900,470,40,5,'#4a6f90'],[1180,300,30,9,'#4a6f90'],[560,300,30,8,'#4a6f90']])lay(m,[[a-w*R(.6,1.1),b-d*R(.3,.9)],[a+w*R(.5,1.1),b-d*R(.6,1.1)],[a+w*R(.4,1),b+d*R(.3,1)],[a-w*R(.3,1),b+d*R(.6,1.1)]],.004,c);
  for(let i=0;i<14;i++){const a=R(.15,2.9),o=ray(OUT,a),r=o-R(8,40),p=at(a,r);if(p[1]<715&&p[1]>10)bar(m,p,at(a+R(-.01,.03),r-R(6,24)),R(2,5),pk(['#b9b09f','#bdb6a8','#aba08d']),.004)}for(let i=0;i<12;i++){const x=R(840,1080),o=R(340,700);bar(m,[x,o],[x+R(-4,4),o-R(20,70)],R(1.5,5),pk(['#6189ab','#678fb0',B2]),.004)}
  // wingtip: a dark slot with a light in it
  const ty=T_(762)*u;k.hull([[Z(912),.03,.012,.012,0,2,762*m*u],[Z(950),.045,ty*.62,ty*.62,0,2,762*m*u],[Z(1110),.045,ty*.62,ty*.62,0,2,762*m*u],[Z(1148),.03,.012,.012,0,2,762*m*u]],IN,0,{k:3,n:18});k.hull([[Z(955),.05,.01,.01,0,2,763*m*u],[Z(975),.062,.045,.045,0,2,763*m*u],[Z(1035),.062,.045,.045,0,2,763*m*u],[Z(1055),.05,.01,.01,0,2,763*m*u]],A,2.6,{k:2,n:14});lamp(k,755*m*u,ty+.01,Z(905),m>0?'#30ff70':'#ff3030',.04);
  // guns in the nose slot, twin barrels just showing
  for(const d of[-13,13]){const o=182+d,x=82+d*1.05;k.C(.030,.034,.55,o*m*u,0,Z(x)+.14,C,0,12).C(.042,.042,.08,o*m*u,0,Z(x)-.10,X,0,12);k.C(.018,.018,.02,o*m*u,0,Z(x)-.142,A,2.4,8);G.push([o*m*u,0,Z(x)-.18])}
  // ---- one engine each side: oval, in a dark oval recess ----
  const ex=172*u,OV=(x,w,h,c,g=0,x2=x,w2=w,h2=h)=>k.hull([[Z(x),w*u,h*u,h*u,0,2.3,ex*m],[Z(x2),w2*u,h2*u,h2*u,0,2.3,ex*m]],c,g,{k:1,n:36});
  OV(1520,66,41,C2,0,1556);OV(1552,57,35,C,0,1606,56,34);OV(1606,50,30,X,0,1640,46,27);for(const x of[1560,1600])OV(x,59.5,37.5,C2,0,x+5);for(let i=0;i<22;i++){const a=(i+.5)/22*TAU,x=Math.cos(a),y=Math.sin(a);k.B(.05,.022,42*u,ex*m+x*57*u,y*35*u,Z(1581),i%2?X:C2,0,0,0,Math.atan2(y/35,x/57)-PI/2);k.B(.045,.02,30*u,ex*m+x*48.5*u,y*29*u,Z(1625),C2,0,0,0,Math.atan2(y/29,x/48)-PI/2)}
  OV(1638,41,23,IN,0,1641.5);k.hull([[Z(1641),36*u,18*u,18*u,0,2.2,ex*m],[Z(1643.5),30*u,14*u,14*u,0,2.2,ex*m]],A,3.4,{k:1,n:30});E.push([ex*m,0,Z(1644),.40]);
  // belly: skids at the back, seams are laid above
  k.hull([[Z(1180),.10,.02,.05,-82*u,4,225*m*u],[Z(1215),.20,.02,.13,-82*u,4,225*m*u],[Z(1400),.20,.02,.13,-80*u,4,225*m*u],[Z(1450),.10,.02,.05,-76*u,4,225*m*u]],BD,0,{k:1,n:20});slat(k,225*m*u,-.62,Z(1310),.26,.7,8,C2)}
 // ---- across the middle: engine recess and the block between the engines ----
 k.hull([[Z(1530),262*u,50*u,50*u,0,2.5],[Z(1553),256*u,47*u,47*u,0,2.5]],C2,0,{k:1,n:44});k.hull([[Z(1545),270*u,54*u,54*u,0,2.5],[Z(1551),270*u,54*u,54*u,0,2.5]],BD,0,{k:1,n:44});
 k.B(216*u,66*u,70*u,0,0,Z(1585),C);k.B(196*u,54*u,14*u,0,0,Z(1624),X);k.B(70*u,40*u,8*u,0,0,Z(1632),C2);for(let i=0;i<4;i++)k.B((58-i*6)*u,3*u,5*u,0,(-14+i*9)*u,Z(1636),X);for(const m of[-1,1]){k.O(20*u,.018,74*m*u,0,Z(1633),ST,0,0,20,6);k.C(17*u,17*u,.05,74*m*u,0,Z(1630),C2,0,18);k.C(8*u,8*u,.06,74*m*u,0,Z(1632),ST,0,12);for(const y of[-1,1]){k.C(12*u,14*u,60*u,100*m*u,y*36*u,Z(1590),X,0,12);k.B(150*u,9*u,56*u,0,y*36*u,Z(1592),C2)}for(let i=0;i<5;i++)k.B(6*u,70*u,8*u,(-80+i*40)*u,0,Z(1562+i%2*20),X)}
 lay(1,[[1374,0],[1442,0],[1442,46],[1374,46]],.022,W);lay(-1,[[1374,0],[1442,0],[1442,46],[1374,46]],.022,W);for(const m of[-1,1])bar(m,[1374,46],[1442,46],3,LN,.026);
 k.hull([[Z(190),.06,.02,.02,-72*u,2],[Z(240),.30,.02,.11,-76*u,2.4],[Z(330),.38,.02,.14,-80*u,2.4],[Z(400),.30,.02,.10,-82*u,2.4],[Z(430),.06,.02,.02,-82*u,2]],W2,0,{k:3,n:28});k.S(.06,0,-.60,Z(262),'#dff2ff',2.6,[1.6,.6,1],8);
 // ---- cockpit: a white pod sitting up on the front of the ring, its tail out over the hole ----
 // rows: X, half width at the sill, sill height, half width up top, height of the top
 {const D=x=>H(Math.min(x,318),0),CK=[[150,22,2,10,8],[182,44,6,24,31],[232,57,9,33,58],[288,62,11,36,72],[338,62,12,35,75],[398,56,12,30,66],[446,40,14,20,47],[470,24,18,11,33]],base=x=>x>318?84:D(x),sec=q=>{const y=base(q[0]),z=Z(q[0]),L=[[q[1]*.92,y-12+(q[0]>400?6:0)],[q[1],y+q[2]],[mixn(q[1],q[3],.42),y+mixn(q[2],q[4],.62)],[q[3],y+q[4]],[q[3]*.35,y+q[4]]];return[...L,...L.slice().reverse().map(p=>[-p[0],p[1]])].map(p=>[p[0]*u,p[1]*u,z])};
  const r=CK.map(sec);k.skin(r,W,0,1);
  const glass=(N,f=.84)=>{const o=[0,1,2].map(i=>N.reduce((v,q)=>v+q[i],0)/4),P=N.map(q=>q.map((v,i)=>o[i]+(v-o[i])*f)),a=v3(...P[2]).sub(v3(...P[0])),b=v3(...P[3]).sub(v3(...P[1])),n=a.cross(b).normalize();if(n.dot(v3(o[0],o[1]-84*u,(o[2]-Z(330))*.3))<0)n.negate();const Q=P.map(q=>[q[0]+n.x*.014,q[1]+n.y*.014,q[2]+n.z*.014]);patch(1,1,(s,t)=>[Q[s?(t?2:1):(t?3:0)],[n.x,n.y,n.z]],GS)};
  const mx=(p,q,t)=>p.map((v,i)=>mixn(v,q[i],t));for(let i=0;i<4;i++){for(const s of[0,1]){const j=c=>s?9-c:c;if(i)glass([r[i][j(1)],r[i][j(2)],r[i+1][j(2)],r[i+1][j(1)]].map((p,n,l)=>n==0?mx(p,l[1],.12):n==3?mx(p,l[2],.12):p),.86);glass([r[i][j(2)],r[i][j(3)],r[i+1][j(3)],r[i+1][j(2)]],.86)}glass([r[i][3],r[i][6],r[i+1][6],r[i+1][3]],.86)}
  // collar on the deck, seams, hatch behind the glass, and the brackets that carry the tail
  k.hull([[Z(140),.10,.02,.05,(D(140)+2)*u,4],[Z(180),.33,.05,.06,(D(180)+2)*u,4],[Z(300),.44,.06,.06,86*u,4],[Z(345),.42,.05,.12,86*u,4]],W2,0,{k:2,n:26});for(const m of[-1,1]){k.B(.10,.03,.14,54*m*u,(84+34)*u,Z(366),C,0,0,0,m*-.75);rod2([60*m,80,318],[34*m,76,440],.07);rod2([70*m,30,326],[26*m,74,430],.05)}
  function rod2(p,q,w){const a=v3(p[0]*u,p[1]*u,Z(p[2])),b=v3(q[0]*u,q[1]*u,Z(q[2])),d=b.clone().sub(a),g=new T.BoxGeometry(w,d.length(),w);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v3(0,1,0),d.normalize()));k.add(g,C,0,...a.add(b).multiplyScalar(.5).toArray())}
  k.B(.34,.10,.62,0,(84-14)*u,Z(392),C);k.B(.20,.24,.03,0,(84+17)*u,Z(471.5),C2);for(let i=0;i<4;i++)k.B(.16,.02,.03,0,(84+4+i*8)*u,Z(474),X);k.B(.20,.02,.02,0,(84+68)*u,Z(400),LN);k.C(.007,.007,.30,.09,(84+92)*u,Z(410),ST,0,5,.35)}
 return{k,eng:E,guns:G}};
