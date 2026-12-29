// ======== the second one grown from a bench photo: a tall blade that flies standing up ========
// slab: an outline [z,y] cut from sheet metal and stood on edge. a(y), b(y) are where its two faces sit in x, c0 and c1 how far each face's rim is bevelled
const slab=(k,pts,a,b,col,c0=0,c1=0,gl=0)=>{const n=pts.length,P=[],ar=pts.reduce((s,p,i)=>{const q=pts[(i+1)%n];return s+p[0]*q[1]-q[0]*p[1]},0),L=ar<0?pts.slice().reverse():pts;
 const inset=d=>L.map((p,i)=>{const u=L[(i+n-1)%n],w=L[(i+1)%n],e=(s,t)=>{const x=t[0]-s[0],y=t[1]-s[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]},f=e(u,p),g=e(p,w),r=Math.max(.35,1+f[0]*g[0]+f[1]*g[1]);return[p[0]+(f[0]+g[0])/r*d,p[1]+(f[1]+g[1])/r*d]});
 const rg=(q,x,o=0)=>q.map(p=>[x(p[1])+o,p[1],p[0]]),R4=[];if(c0)R4.push(rg(inset(c0),a));R4.push(rg(L,a,c0));R4.push(rg(L,b,-c1));if(c1)R4.push(rg(inset(c1),b));
 const tr=(p,q,r,x)=>{const nx=(q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]);nx*x<0?P.push(...p,...r,...q):P.push(...p,...q,...r)};
 // rims: L runs anticlockwise in [z,y], so this winding faces out
 for(let j=0;j<R4.length-1;j++)for(let i=0;i<n;i++){const p=R4[j][i],q=R4[j][(i+1)%n],r=R4[j+1][(i+1)%n],s=R4[j+1][i];P.push(...p,...r,...q,...p,...s,...r)}
 for(const[r,x]of[[R4[0],-1],[R4[R4.length-1],1]])for(const f of T.ShapeUtils.triangulateShape(r.map(p=>new T.Vector2(p[2],p[1])),[]))tr(r[f[0]],r[f[1]],r[f[2]],x);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return k.add(g,col,gl)};
S.halyard=(A)=>{const k=new Kit(),U='#6d7074',V='#7c7f83',W='#5a5d62',X='#55565a',C='#3a3b3e',C2='#26272a',RU='#6f665e',AM='#ffa030',G=[],E=[],s=.017,Z=p=>(p-270)*s,Y=p=>(349-p)*s,pz=q=>q.map(p=>[Z(p[0]),Y(p[1])]),fl=q=>q.map(p=>[p[0],698-p[1]]),
 // half thickness: thin at the tips, thicker where the hull sits
 t=y=>(20.5-7.5*Math.min(1,Math.abs(y)/(297*s)))*s,up=(o)=>y=>t(y)+o,dn=(o)=>y=>-t(y)-o;
 // a plate on one face of the blade
 const on=(m,q,h,c,bv=.012,g=0)=>m>0?slab(k,pz(q),up(-.02),up(h),c,0,bv,g):slab(k,pz(q),dn(h),dn(-.02),c,bv,0,g);
 const line=(m,x0,y0,x1,y1,w=1.1,c=C2)=>{const l=Math.hypot(x1-x0,y1-y0),a=-(y1-y0)/l*w/2,b=(x1-x0)/l*w/2;on(m,[[x0+a,y0+b],[x1+a,y1+b],[x1-a,y1-b],[x0-a,y0-b]],.004,c,0)};
 const HALF=[[160,349],[160,302],[246,125],[272,125],[284,97],[258,97],[277,53],[388,53],[388,90],[366,90],[354,101],[354,131],[388,131],[388,237],[377,237],[356,222],[356,243],[388,263],[388,349]];
 for(const f of[q=>q,fl]){const e=f([[0,0]])[0][1]?-1:1,yy=p=>Y(f([[0,p]])[0][1]),lo=e<0;
  slab(k,pz(f(HALF)),dn(0),up(0),U,.05,.05);
  // dark core showing in the slot behind, and in the notches
  k.B(t(yy(232))*1.3,.50,.50,0,yy(234),Z(366),C2);k.B(.20,.16,.34,0,yy(226),Z(368),X);k.B(.20,.05,.36,0,yy(236),Z(370),X);k.B(.24,.50,.16,0,yy(112),Z(355),C2);k.B(.24,.42,.14,0,yy(111),Z(279),C2);
  // leading edge: a groove with panels set into it
  const ED=(u,v,w,h,c,g=0)=>{const a=[160,302],b=[246,125],r=q=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],p=r((u+v)/2),L=Math.hypot(b[0]-a[0],b[1]-a[1])*s*(v-u),an=Math.atan2(86,177);k.B(w,L,h,0,yy(p[1]),Z(p[0]),c,g,e*an)};
  ED(lo?.03:.42,.97,.30,.03,C2);for(const[u,v]of lo?[[.05,.22],[.25,.31],[.34,.58],[.62,.72],[.75,.95]]:[[.44,.53],[.56,.62],[.65,.80],[.83,.95]])ED(u,v,.17,.07,X);for(const u of lo?[.235,.60,.735]:[.545,.635,.815])ED(u-.006,u+.006,.24,.075,V);
  // tip cap, with its long inlay
  k.B(.27,.03,1.5,0,yy(52.6),Z(334),C2);for(const[a,b]of[[293,322],[326,352],[356,374]])k.B(.16,.05,(b-a)*s,0,yy(52.6),Z((a+b)/2),X);
  // thrusters in the notches, two forward and two aft
  for(const[z,d]of[[272,-1],[373,1]]){const y=yy(108);k.C(.165,.165,.36,0,y,Z(z),C,0,20).C(.195,.195,.10,0,y,Z(z)+d*.13,X,0,20).C(.185,.185,.05,0,y,Z(z)-d*.04,X,0,20);k.O(.15,.035,0,y,Z(z)+d*.19,ST,0,0,20,6);k.C(.125,.125,.03,0,y,Z(z)+d*.185,IN,0,16);k.C(.05,.05,.04,0,y,Z(z)+d*.187,X,0,10)}
  for(const m of[-1,1]){
   on(m,f([[270,146],[325,146],[333,154],[333,284],[237,284],[237,232]]),.022,V);on(m,f([[357,134],[385.5,134],[385.5,234],[378,234],[357,219]]),.030,V,.016);on(m,f([[314,57],[384,57],[384,87],[364,87],[351,98],[351,128],[285,128]]),.012,U);on(m,f([[281,57],[309,57],[290,94],[264,94]]),.012,V);
   on(m,f([[205,222],[231,238],[231,284],[196,284],[178,268]].map((p,i)=>i==0?[204,224]:p)),.012,W);on(m,f([[338,236],[352,244],[384,265],[384,286],[338,286]]),.022,U);on(m,f([[338,138],[349,138],[349,178],[338,178]]),.014,W);
   line(m,...f([[258,197]])[0],...f([[333,197]])[0]);line(m,...f([[237,261]])[0],...f([[333,261]])[0]);line(m,...f([[228,188]])[0],...f([[250,188]])[0]);line(m,...f([[336,180]])[0],...f([[354,180]])[0]);line(m,...f([[313,66]])[0],...f([[243,212]])[0]);line(m,...f([[298,101]])[0],...f([[350,101]])[0]);line(m,...f([[200,239]])[0],...f([[236,239]])[0]);
   const bx=(a,b,c,d,h,co,g=0)=>on(m,f([[a,b],[c,b],[c,d],[a,d]]),h,co,.006,g);
   bx(310,202,330,210,.034,X);bx(312,203.5,328,204.5,.04,C2);bx(312,206.5,328,207.5,.04,C2);bx(239,236,243,246,.034,X);bx(239,249,243,258,.034,X);on(m,f([[266,280],[307,280],[313,289],[260,289]]),.05,W);bx(272,283,302,286,.056,C2);
   for(const[a,b]of[[325,152],[277,152],[363,139],[380,139],[363,229.5-14],[381,229],[184,287]])k.C(.022,.022,.05,m*(t(yy(b))+.02),yy(b),Z(a),C2,0,8,0,PI/2);
   // wear: stained strips where the drawing has rust
   for(const[a,b,c,d]of[[303,147,309,172],[371,138,377,170],[338,262,352,284]])bx(a,b,c,d,.026,RU);
   bx(328,255,335,267,.05,C2);bx(329.5,256.5,333.5,265.5,.085,AM,3.2)}}
 // the hull block, a wedge standing out equally on both sides
 const HB=[[178,20.5,21,304,310,386,393],[222,21,49,291,310,381,405],[332,21,49,291,310,381,405],[388,20,25,292,322,372,403]];
 k.skin(HB.map(q=>{const r=[[q[1],q[3]],[q[2],q[4]],[q[2],q[5]],[q[1],q[6]]].map(p=>[p[0]*s,Y(p[1]),Z(q[0])]);return[...r,...r.slice().reverse().map(p=>[-p[0],p[1],p[2]])]}).reverse(),V,0,1);
 for(const m of[-1,1]){const fx=m*49*s,sd=(a,b,c,d,h,co,cc=5,bv=.012)=>{const q=pz([[a+cc,b],[c-cc,b],[c,b+cc],[c,d-cc],[c-cc,d],[a+cc,d],[a,d-cc],[a,b+cc]]);m>0?slab(k,q,()=>fx-.02,()=>fx+h,co,0,bv):slab(k,q,()=>fx-h,()=>fx+.02,co,bv,0)};
  sd(246,323,316,371,.012,C2);sd(248,325,314,369,.05,U,6,.02);for(const[a,b]of[[256,332],[307,332],[307,362],[256,362]])k.C(.025,.025,.03,fx+m*.05,Y(b),Z(a),C2,0,8,0,PI/2);
  for(const z of[236,322])sd(z-.5,311,z+.5,380,.006,C2,.2,0);sd(326,345,332,346,.006,C2,.2,0);sd(255,329,258,336,.056,C2,.5,0);
  // hatch on the forward slope, lying along it; vents on the slope behind
  const an=Math.atan2(28,44),cz=201,cx=35.5;k.B(.03,.52,.42,m*(cx*s+.01),Y(348),Z(cz),U,0,0,m*(an),0);k.B(.03,.10,.03,m*(cx+3)*s,Y(348),Z(207),C2,0,0,m*an,0);
  const a2=-Math.atan2(24,56);for(let i=0;i<5;i++)k.B(.04,.42,.05,m*(45.5-i*3.45)*s,Y(346),Z(342+i*8),C2,0,0,m*a2,0);
  // latches by the guns
  for(const y of[320,375.5]){k.B(.10,.11,.30,m*.375,Y(y),Z(177),X);k.B(.04,.07,.10,m*.44,Y(y),Z(173),V)}
  k.pipe([[m*.36,Y(286),Z(196)],[m*.42,Y(287),Z(240)],[m*.42,Y(287),Z(256)]],.025,ST);k.pipe([[m*.36,Y(411),Z(230)],[m*.40,Y(411),Z(280)],[m*.38,Y(411),Z(330)]],.028,'#7d5c42');
  // stained strip under the block
  k.B(.03,.06,1.5,m*.60,Y(397),Z(278),RU,0,0,0,m*.86)}
 // nose plate and the two long guns
 k.B(.46,1.62,.10,0,Y(349),Z(159),W);k.B(.24,.46,.10,0,Y(347),Z(157),C2);k.B(.12,.10,.06,0,Y(340),Z(154.5),X);k.B(.07,.05,.05,0,Y(348),Z(154),AM,2.4);k.B(.12,.08,.06,0,Y(356),Z(154.5),X);
 for(const y of[320.5,373.5]){const q=Y(y);k.C(.21,.23,.16,0,q,Z(155),X,0,20).C(.18,.18,.10,0,q,Z(148),C,0,20).C(.140,.140,1.36,0,q,Z(108),V,0,20).C(.150,.150,.05,0,q,Z(98),X,0,20).C(.150,.150,.03,0,q,Z(124),X,0,20).C(.165,.165,.13,0,q,Z(69),W,0,20);k.O(.125,.03,0,q,Z(65),ST,0,0,20,6);k.C(.10,.10,.02,0,q,Z(65.2),IN,0,16);k.C(.045,.045,.03,0,q,Z(65),A,2.2,10);G.push([0,q,Z(62)])}
 // engines, one above the other, faired into the block
 for(const y of[317,375]){k.hull([[Z(350),.10,.06,.06,Y(y),2],[Z(362),.32,.20,.20,Y(y),2],[Z(380),.44,.31,.31,Y(y),2],[Z(398),.42,.34,.34,Y(y),2],[Z(412),.35,.33,.33,Y(y),2],[Z(415),.30,.29,.29,Y(y),2]],V,0,{k:3,n:30});k.O(.335,.022,0,Y(y),Z(409),C2,0,0,28,6);E.push(eng(k,0,Y(y),Z(431),.30,.44,W,A,{n:14,b:X}))}
 k.B(.34,.24,.30,0,Y(346),Z(388),C2);k.B(.22,.16,.10,0,Y(346),Z(398),X);for(const e of[-1,1]){k.B(.30,.44,.05,0,Y(349+e*68),Z(388),X);k.B(.22,.30,.06,0,Y(349+e*68),Z(389),W)}
 // cockpit on the leading edge. rows of [distance up the edge, half width at the sill, half width on top, height off the edge]
 {const a=Math.atan2(86,177),cy=Y(259),cz=Z(181),pt=(x,h,u)=>[x,cy+u*Math.cos(a)+h*Math.sin(a),cz+u*Math.sin(a)-h*Math.cos(a)],CK=[[-.60,.20,.10,.02],[-.44,.24,.13,.17],[-.10,.25,.14,.27],[.24,.24,.13,.23],[.52,.20,.10,.10],[.74,.16,.07,.01]],r=CK.map(q=>[[q[1],-.10],[q[1],Math.min(.03,q[3])],[q[2],q[3]],[-q[2],q[3]],[-q[1],Math.min(.03,q[3])],[-q[1],-.10]].map(p=>pt(p[0],p[1],q[0])));
  k.skin(r,W,0,1);const mid=pt(0,-.05,0);
  const glass=(...N)=>{const o=[0,1,2].map(i=>N.reduce((v,q)=>v+q[i],0)/4),P=N.map(q=>q.map((v,i)=>o[i]+(v-o[i])*.82)),u=v3(...P[1]).sub(v3(...P[0])),w=v3(...P[3]).sub(v3(...P[0])),n=u.cross(w).normalize(),out=n.dot(v3(...o).sub(v3(...mid)))>0;if(!out)n.negate();const Q=P.map(q=>[q[0]+n.x*.012,q[1]+n.y*.012,q[2]+n.z*.012]),F=[Q[0],Q[1],Q[2],Q[0],Q[2],Q[3]],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute((out?F:F.reverse()).flat(),3));g.computeVertexNormals();k.add(g,GL)};
  for(let i=0;i<4;i++)for(const[p,q]of[[1,2],[2,3],[3,4]])if(i||p==2)glass(r[i][p],r[i][q],r[i+1][q],r[i+1][p]);
  const q=pt(0,.03,.86);k.B(.24,.20,.08,...q,X,0,a);k.C(.008,.008,.5,.05,Y(243),Z(196)-.30,ST,0,5,.35)}
 lamp(k,.0,Y(50),Z(384),'#30ff70',.045);lamp(k,.0,Y(648),Z(384),'#ff3030',.045);
 return{k,eng:E,guns:G}};
