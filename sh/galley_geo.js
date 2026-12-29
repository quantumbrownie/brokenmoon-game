// ---------------- the ship's galley, in metres: every surface and where its light is stored ----------------
// Plain sums (ship_geo.js), so sh/galley/ can run the same code to work the light out. If anything here moves, the light has to be worked out again (see README).
// The boarding hatch is at +z, the passage to the rest of the ship at -z. The cooker is on the left as you come in, the table on the right.
const GLR={// the way up to the cockpit: the middle of the hole in the ceiling and how wide it is, and how high the cockpit's floor is
 up:[1.12,-2.86,.42],DY:3.2,L:3.3,W:2.3,H:2.9,PZ:-5.7,sun:[.36,.90,-.26],
 // what you can't walk through: x0,x1,z0,z1 and how tall it is
 solid:[[-2.4,-1.40,-3.3,1.27,.98],[-2.4,-.72,-3.3,-2.62,.98],[-2.4,-1.45,1.42,2.32,1.92],[1.42,2.4,-2.95,.35,.95],[1.60,2.4,1.62,2.92,.52]],
 stools:[[1.22,-1.72],[1.25,-.98],[1.21,-.22]],
 // the same for your feet: plain shapes with no nooks to catch on. The stools and the table count as one
 walk:[[-2.4,-1.44,-3.3,2.32],[-2.4,-.80,-3.3,-2.66],[1.12,2.4,-2.10,.35],[1.42,2.4,-2.95,-2.10],[.86,1.40,-3.3,-3.08],[1.66,2.4,1.62,3.3],[-2.4,-.56,-3.5,-3.3],[.56,2.4,-3.5,-3.3],[-2.4,-.80,-5.7,-3.5],[.80,2.4,-5.7,-3.5],[-2.4,-.56,-5.94,-5.7],[.56,2.4,-5.94,-5.7]],
 // light coming down from the cockpit
 extra:[{p:[1.12,2.95,-2.86],w:.30,c:'warm',r:.25},{p:[1.12,2.40,-2.80],w:1.5,c:'cool',r:.3}],
 bulbs:[],cool:[[0,2.24,-3.85],[0,2.24,-4.62],[0,2.24,-5.35]],frames:{}};
const galleyGeo=()=>shipGeo(({PAINT,METAL,WOOD,FLOOR,TOP,MATTE,GLOW,GLASS,SHELL,I,R,pk,lin,sub,cross,len,nrm,dot,mixv,SLATE,SLATE2,CHAR,CHAR2,OFF,RED,STEEL,STEEL2,OAK,OAK2,PALE,COPPER,WARM,grid,box,lathe,cyl,tube,ring,disc,arch,DW,DH,wall,door,hatch,port,mug})=>{const G=GLR;
 // ---- the room's outline: up the right wall, over the ceiling, down the left
 const half=[];for(let i=0;i<=20;i++){const y=1.05*i/20;half.push([G.W-.2*((1.05-y)/1.05)**2,y])}for(let i=1;i<=60;i++){const a=i/60*Math.PI/2,e=2/2.7;half.push([G.W*Math.pow(Math.cos(a),e),1.05+(G.H-1.05)*Math.pow(Math.sin(a),e)])}half[80]=[0,G.H];
 const HL=[0];for(let i=1;i<half.length;i++)HL.push(HL[i-1]+Math.hypot(half[i][0]-half[i-1][0],half[i][1]-half[i-1][1]));const HT=HL[80],hp=s=>{s=Math.max(0,Math.min(HT,s));let i=0;while(i<79&&HL[i+1]<s)i++;const t=(s-HL[i])/(HL[i+1]-HL[i]);return[half[i][0]+(half[i+1][0]-half[i][0])*t,half[i][1]+(half[i+1][1]-half[i][1])*t]},sy=y=>{let i=0;while(i<79&&half[i+1][1]<y)i++;return HL[i]+(y-half[i][1])/(half[i+1][1]-half[i][1])*(HL[i+1]-HL[i])},sx=x=>{let i=79;while(i&&half[i][0]<x)i--;return HL[i]+(x-half[i][0])/(half[i+1][0]-half[i][0])*(HL[i+1]-HL[i])};
 G.half=half;const wx=y=>hp(sy(y))[0];G.wx=wx;const outl=t=>{const s=t*2*HT;const[x,y]=hp(s<HT?s:2*HT-s);return[s<HT?x:-x,y]},mid=[0,1.4,0];
 const s1=sy(1.0),s2=sy(1.07),s3=sx(.66);
 for(const m of[-1,1]){const w=(a,b,o)=>grid((u,v)=>{const[x,y]=hp(a+(b-a)*u);return[m*x-(o.of||0)*m,y,G.L-2*G.L*v]},Math.max(2,Math.round((b-a)/.12)),1,{o:mid,inn:1,k:SHELL,...o});w(0,s1,{c:OFF});w(s1,s2,{c:RED,k:PAINT,of:.004});w(s2,s3,{c:SLATE});
  // skirting and the ledge the two paints meet at
  box(.05,.12,6.6,m*(G.W-.215),.06,0,CHAR,PAINT,{skip:'yzZ'+(m>0?'X':'x')})}
 grid((u,v)=>{const x=.66-1.32*u,s=sx(Math.max(1e-4,Math.abs(x)));return[x,hp(s)[1],G.L-2*G.L*v]},8,1,{o:mid,inn:1,k:SHELL,c:'#aeb8c2'});
 for(const m of[-1,1])box(.05,.018,6.58,m*.66,hp(s3)[1]-.008,0,CHAR,PAINT,{skip:'YzZ',rz:-m*.10});
 // hoops
 for(const z of[2.2,1.1,0,-1.1,-2.2])grid((u,v)=>{const[x,y]=outl(v),a=u*Math.PI,q=outl(Math.min(1,v+.002)),r=outl(Math.max(0,v-.002)),t=[q[0]-r[0],q[1]-r[1]],l=Math.hypot(...t);return[x-t[1]/l*Math.sin(a)*.035,y+t[0]/l*Math.sin(a)*.035,z+Math.cos(a)*.05]},5,64,{k:PAINT,c:CHAR,o:mid,inn:1});
 // floor
 grid((u,v)=>[(u*2-1)*2.12,0,G.L-2*G.L*v],1,1,{k:FLOOR,c:'#4a4d52',nf:()=>[0,1,0]});
 // ---- the two end walls, each with a rounded doorway
 wall(-G.L,1,outl);wall(G.L,-1,outl);
 // ---- the boarding hatch, shut behind you
 {const z=G.L+.14;door(z-.02,-1,DW,DH,OFF);grid((u,v)=>[(u*2-1)*(DW-.0),.62+v*.10,z-.028],1,1,{k:PAINT,c:RED,nf:()=>[0,0,-1]});
  ring([0,1.08,z-.09],.19,.19,.016,28,RED,PAINT,[1,0,0],[0,1,0]);for(let i=0;i<3;i++){const a=i*Math.PI/3+.3;tube([[Math.cos(a)*.19,1.08+Math.sin(a)*.19,z-.09],[-Math.cos(a)*.19,1.08-Math.sin(a)*.19,z-.09]],.010,STEEL2)}lathe([[.05,0],[.05,-.07],[.03,-.09],[0,-.095]].map(p=>[p[0],p[1]]).reverse(),0,1.08,z-.01,STEEL2,METAL,{ax:'z'});
  ring([0,1.62,z-.035],.15,.15,.022,26,CHAR,PAINT,[1,0,0],[0,1,0]);disc([0,1.62,z-.03],.15,.15,[1,0,0],[0,1,0],'#ffffff',GLASS,{s:-1});for(const y of[.35,1.9])for(const m of[-1,1])box(.10,.05,.05,m*.47,y,z-.04,STEEL2,METAL)}
 // ---- the passage: white below, slate above, as far as the engine room hatch
 {const w=.78,h=2.36,z0=-G.L-.20,z1=G.PZ,Lr=2*(h-w)+Math.PI*w,t1=1.0/Lr,t2=1.05/Lr,o=[0,1.2,-4.5],q=(a,b,c,k=PAINT)=>grid((u,v)=>{const p=arch(a+(b-a)*u,w,h);return[p[0],p[1],z0+(z1-z0)*v]},Math.max(1,Math.round((b-a)*40)),1,{k,c,o,inn:1});q(0,t1,OFF);q(t1,t2,RED);q(t2,1-t2,SLATE);q(1-t2,1-t1,RED);q(1-t1,1,OFF);grid((u,v)=>[(u*2-1)*w,0,-G.L+(z1+G.L)*v],1,1,{k:FLOOR,c:'#4a4d52',nf:()=>[0,1,0]});
  grid((u,v)=>{const a=arch(u,DW,DH),b=arch(u,w,h);return[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,z0]},40,4,{k:PAINT,c:CHAR,nf:()=>[0,0,-1]});
  for(const z of[-4.2,-5.0])tube([...Array(41)].map((_,i)=>{const p=arch(i/40,w,h);return[p[0],p[1],z]}),.035,CHAR,PAINT,{n:6});
  // the end of it: a doorway, and the sliding door of the engine room set back inside. The door is drawn on its own, so it can move
  grid((u,v)=>{const a=arch(u,DW,DH),b=arch(u,w,h);return[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,z1]},40,4,{k:PAINT,c:SLATE2,nf:()=>[0,0,1]});tube([...Array(41)].map((_,i)=>{const p=arch(i/40,DW+.045,DH+.045);return[p[0],p[1],z1+.01]}),.04,CHAR,PAINT);
  G.door=[I.length];hatch(z1-.10,1,'#ff9a48',1.6);G.door[1]=I.length-G.door[0]
  // the lights along it
  for(const z of[-3.85,-4.62,-5.35]){box(.34,.03,.13,0,h-.028,z,CHAR,PAINT);box(.29,.012,.09,0,h-.050,z,'#dcebff',GLOW,{g:8.4})}}
 // ---- the long pipes and their collars
 for(const m of[-1,1]){const x=m*1.24,y=2.42;tube(m>0?[[x,y,G.L],[x,y,2.0],[x,y,1],[x,y,0],[x,y,-1],[x,y,-1.75],[x+.03,y,-1.95],[x+.15,y,-2.08],[x+.35,y,-2.11],[1.95,y,-2.11]]:[[x,y,G.L],[x,y,2.0],[x,y,1],[x,y,0],[x,y,-1],[x,y,-2],[x,y,-G.L]],.115,'#8b9198',METAL,{n:20});for(const z of[3.2,1.65,.55,-.55,-1.65,...m>0?[]:[-3.2]]){lathe([[.115,-.05],[.135,-.05],[.138,-.045],[.138,.045],[.135,.05],[.115,.05]],x,y,z,CHAR,PAINT,{n:24,ax:'z'})}for(const z of[1.1,-1.1])box(.03,.30,.05,x+m*.05,2.62,z,CHAR,PAINT);
  tube([[x-m*.24,2.60,G.L],[x-m*.24,2.60,0],...m>0?[[x-.24,2.60,-1.8],[x-.20,2.60,-1.92],[x-.08,2.60,-1.96],[1.72,2.60,-1.96]]:[[x+.24,2.60,-G.L]]],.032,m>0?'#8c2620':COPPER,m>0?PAINT:METAL,{n:12})}
 // ---- windows. The panes stand just proud of the wall inside a deep frame
 port(wx,1,-1.65,1.66,.30);port(wx,1,.55,1.66,.30);port(wx,-1,2.72,1.66,.26);
 {const y=G.H-.055,L2=[[.09,.05],[.09,-.0],[.07,-.03],[.015,-.035],[0,-.02],[-.012,.02]],o=[0,y,-.55];G.roof=[0,y+.02,-.55,.46,.70];grid((u,v)=>{const s=L2[Math.round(v*5)],t=u*Math.PI*2;return[Math.cos(t)*(.46+s[0]),y+s[1],o[2]+Math.sin(t)*(.70+s[0])]},44,5,{k:PAINT,c:'#7d848b',o:[0,y+.5,o[2]]});disc([0,y+.02,o[2]],.46,.70,[1,0,0],[0,0,1],'#ffffff',GLASS,{s:1})}
 // ---- galley side: cooker, cupboards, sink, worktop
 const X0=-2.13,cup=(z,w,dr,dir)=>{// one cupboard front: drawer over door
   const t=dir?(a,b,c,d,o={})=>box(a,b,c,d[0],d[1],d[2],...o):0;const x=-1.515;const f=(h,y)=>{box(.022,h,w-.02,x+.011,y,z,OAK,WOOD,{b:.004,skip:'x'});box(.012,h-.13,w-.15,x+.026,y,z,OAK2,WOOD,{b:.005,skip:'x'})};if(dr){f(.15,.765);tube([[x+.022,.765,z-.05],[x+.055,.765,z-.045],[x+.055,.765,z+.045],[x+.022,.765,z+.05]],.006,STEEL,METAL,{n:6});f(.52,.41)}else f(.69,.495);lathe([[0,0],[.006,0],[.006,.012],[.015,.018],[.013,.028],[0,.031]],x+.03,dr?.60:.76,z+w*.5-.055,STEEL,METAL,{n:10,ax:'x'})};
 box(.60,.78,3.52,-1.815,.45,-1.53,OAK2,WOOD,{skip:'xyzY'});box(.52,.10,3.5,-1.83,.05,-1.53,CHAR2,MATTE,{skip:'xyzYZ'});
 for(const[z,w,d]of[[-.03,.50,1],[-.55,.50,0],[-1.07,.50,0],[-1.59,.50,0],[-2.11,.50,1]])cup(z,w,d);
 // round the corner along the end wall
 box(.66,.78,.56,-1.18,.45,-2.99,OAK2,WOOD,{skip:'xyzY'});box(.60,.10,.5,-1.18,.05,-3.0,CHAR2,MATTE,{skip:'xyzY'});box(.52,.69,.022,-1.18,.495,-2.70,OAK,WOOD,{b:.004,skip:'z'});box(.38,.55,.012,-1.18,.495,-2.686,OAK2,WOOD,{b:.005,skip:'z'});lathe([[0,0],[.006,0],[.006,.012],[.015,.018],[.013,.028],[0,.031]],-.97,.76,-2.69,STEEL,METAL,{n:10,ax:'z'});
 // worktop, in pieces round the sink
 const T_=.875,th=.05,WT='#8e9499',top=(x0,x1,z0,z1,sk='')=>box(x1-x0,th,z1-z0,(x0+x1)/2,T_+th/2,(z0+z1)/2,WT,TOP,{b:.007,skip:sk});top(-2.22,-1.47,-.78,.24,'xz');top(-2.22,-1.47,-3.28,-1.52,'xzZ');top(-2.22,-2.02,-1.52,-.78,'xzZ');top(-1.60,-1.47,-1.52,-.78,'zZ');top(-1.47,-.80,-3.28,-2.66,'xz');
 grid((u,v)=>{const a=u*Math.PI*2,s=[[1,0],[.97,-.02],[.93,-.17],[.80,-.19],[0,-.19]][Math.round(v*4)],pw=q=>Math.sign(q)*Math.pow(Math.abs(q),.38);return[-1.81+pw(Math.cos(a))*.212*s[0],T_+th+s[1],-1.15+pw(Math.sin(a))*.372*s[0]]},36,4,{k:METAL,c:STEEL,o:[-1.81,.55,-1.15],inn:0});
 tube([[-2.08,.925,-1.15],[-2.08,1.20,-1.15],[-2.07,1.26,-1.15],[-2.03,1.31,-1.15],[-1.97,1.33,-1.15],[-1.91,1.31,-1.15],[-1.88,1.26,-1.15],[-1.875,1.21,-1.15]],.013,STEEL,METAL,{n:12});cyl(.028,.03,-2.08,.94,-1.15,STEEL,METAL);for(const e of[-.12,.12]){cyl(.016,.05,-2.08,.95,-1.15+e,STEEL,METAL);box(.05,.012,.014,-2.07,.98,-1.15+e,e<0?'#3a68a8':RED,PAINT)}
 // splashback rail
 box(.02,.10,3.4,-2.235,.98,-1.55,WT,TOP,{skip:'xy'});
 // cooker
 {const x=-1.83,z=.75,W='#b9bec3';box(.66,.82,.80,x,.47,z,W,METAL,{b:.012,skip:'xy'});box(.58,.06,.74,x,.03,z,CHAR2,MATTE,{skip:'xyY'});box(.69,.035,.82,x+.005,.897,z,'#5a5f65',METAL,{b:.01,skip:'xy'});box(.10,.24,.80,-2.14,1.03,z,W,METAL,{b:.02,skip:'xy'});box(.012,.09,.22,-2.088,1.06,z,CHAR2,MATTE,{b:.003});box(.006,.045,.12,-2.081,1.06,z,'#ff7a3a',GLOW,{g:1.3,b:0});
  box(.022,.44,.66,x+.336,.47,z,W,METAL,{b:.01,skip:'x'});box(.010,.24,.44,x+.347,.49,z,'#0c0e10',GLOW,{g:.02,b:.003,skip:'x'});tube([[x+.34,.735,z-.30],[x+.39,.735,z-.295],[x+.39,.735,z],[x+.39,.735,z+.295],[x+.34,.735,z+.30]],.012,STEEL,METAL,{n:10});box(.02,.12,.70,x+.334,.15,z,W,METAL,{b:.008,skip:'x'});
  for(let i=0;i<5;i++)lathe([[0,0],[.026,0],[.026,.018],[.020,.030],[0,.031]],x+.33,.825,z-.28+i*.14,CHAR2,PAINT,{n:14,ax:'x'});
  for(const a of[-.15,.15])for(const b of[-.19,.19]){const cx=x+a+.02,cz=z+b;lathe([[0,0],[.045,0],[.045,.012],[.03,.018],[0,.018]],cx,.915,cz,CHAR2,MATTE,{n:16});ring([cx,.945,cz],.085,.085,.006,18,'#202326',PAINT,[1,0,0],[0,0,1],{n:6,res:30});for(let i=0;i<4;i++){const t=i*Math.PI/2+.785;tube([[cx+Math.cos(t)*.03,.945,cz+Math.sin(t)*.03],[cx+Math.cos(t)*.12,.945,cz+Math.sin(t)*.12],[cx+Math.cos(t)*.125,.918,cz+Math.sin(t)*.125]],.006,'#202326',PAINT,{n:5,res:20})}}
  // tonight's soup, and the kettle
  lathe([[0,.0],[.135,0],[.145,.008],[.147,.17],[.153,.175],[.153,.182],[.141,.182],[.139,.13],[0,.13]],x-.13,.952,z+.19,COPPER,METAL,{n:30});disc([x-.13,1.084,z+.19],.138,.138,[1,0,0],[0,0,1],'#b8622a',MATTE,{s:-1});for(const m of[-1,1])tube([[x-.13,1.09,z+.19+m*.15],[x-.13,1.105,z+.19+m*.185],[x-.09,1.105,z+.19+m*.19],[x-.09,1.09,z+.19+m*.15]],.006,STEEL2,METAL,{n:6,res:20});tube([[x-.10,1.07,z+.16],[x-.02,1.22,z+.09],[x+.02,1.30,z+.06]],.006,STEEL,METAL,{n:6});G.soup=[x-.13,1.10,z+.19];
  lathe([[0,0],[.095,0],[.108,.02],[.108,.06],[.085,.12],[.045,.145],[.04,.150],[.012,.155],[.012,.165],[.018,.175],[.012,.186],[0,.187]],x+.17,.952,z-.19,RED,PAINT,{n:26});tube([[x+.26,1.00,z-.19],[x+.31,1.04,z-.19],[x+.335,1.09,z-.19]],.014,RED,PAINT,{n:10});tube([[x+.10,1.07,z-.19],[x+.09,1.15,z-.19],[x+.13,1.19,z-.19],[x+.21,1.19,z-.19],[x+.25,1.15,z-.19],[x+.24,1.07,z-.19]],.008,CHAR2,MATTE,{n:8});G.kettle=[x+.335,1.10,z-.19]}
 // ---- the shelf: pots above, pans below, the plant that gets everywhere
 {const y=1.78,x=-2.0,z0=-2.35,z1=1.15;box(.30,.035,z1-z0,x-.03,y,(z0+z1)/2,OAK,WOOD,{b:.005});for(const z of[-2.05,-.75,.55]){box(.26,.03,.03,x-.03,y-.033,z,CHAR2,PAINT);tube([[x+.08,y-.04,z],[x-.02,y-.10,z],[x-.13,y-.23,z],[-2.235,y-.27,z]],.012,CHAR2,PAINT,{n:6})}
  tube([[x+.06,y-.085,-1.98],[x+.06,y-.085,.48]],.009,STEEL,METAL,{n:8});for(const z of[-1.98,.48])tube([[x+.06,y-.085,z],[x+.06,y-.018,z]],.007,STEEL,METAL,{n:6});
  const can=(z,r,h,c)=>{const Y=y+.018;lathe([[0,0],[r,0],[r*1.01,.006],[r,.02],[r,h*.45],[r*1.025,h*.47],[r*1.025,h*.52],[r,h*.54],[r,h],[r*1.05,h+.004],[r*1.05,h+.02],[r*.9,h+.034],[.012,h+.05],[.014,h+.068],[0,h+.072]],x-.03,Y,z,c,METAL,{n:30});ring([x-.03,Y+h*.78,z],r*1.03,r*1.03,.004,24,CHAR2,PAINT,[1,0,0],[0,0,1],{n:5,res:20})};
  can(.55,.095,.27,'#9aa0a6');can(.28,.105,.29,COPPER);can(-.12,.10,.24,'#9aa0a6');can(-.45,.085,.13,COPPER);can(-1.62,.08,.20,OFF);can(-1.84,.08,.15,'#4d6a90');
  for(let i=0;i<4;i++)lathe([[0,0],[.028,0],[.042,.05],[.044,.055],[.040,.055],[.026,.006],[0,.006]].map(p=>[p[0]*1.6,p[1]*1.3]),x-.03,y+.018+i*.022,-.80,pk([OFF,'#d8d2c4','#7f97b4']),MATTE,{n:22});for(let i=0;i<6;i++){const h=R(.10,.17);cyl(.034,h,x-.05+R(-.03,.05),y+.018+h/2,-1.05-i*.085,pk(['#8f5a34','#5f7a4a','#b8862f','#7a3a2a','#c9b79a']),MATTE,{n:14});cyl(.036,.018,x-.05,y+.018+h+.009,-1.05-i*.085,STEEL2,METAL,{n:14})}
  const pan=(z,r,c,l)=>{const Y=y-.10-l,X=x+.062;tube([[X,y-.085,z],[X+.004,y-.11,z],[X,Y+.02,z]],.007,CHAR2,METAL,{n:6});lathe([[0,0],[r*.82,0],[r,.045],[r*1.03,.047],[r*1.0,.050],[r*.80,.007],[0,.006]],X-.02,Y-r,z,c,METAL,{n:28,ax:'x'})};
  pan(.36,.13,STEEL,.15);pan(.06,.10,'#3a3e43',.16);pan(-.18,.095,COPPER,.14);pan(-.42,.11,STEEL2,.16);pan(-.67,.08,'#3a3e43',.13);pan(-1.35,.10,COPPER,.15);
  // plant
  lathe([[0,0],[.075,0],[.10,.15],[.108,.152],[.108,.17],[.09,.17],[.085,.14],[0,.14]],x-.03,y+.018,.92,'#a8573a',MATTE,{n:22});for(let i=0;i<120;i++){const a=R(6.283),dn=i<62,h=dn?R(-.62,.12):R(.1,.42),r=dn?.10+.05*R()+.03*Math.sin(h*9):R(.05,.24)*(1-.4*(h-.1)),X=dn?x+.10+R(.06):x-.03+Math.cos(a)*r*.7,Z=.92+(dn?R(-.15,.15)*(1+h*.4):Math.sin(a)*r),Y=y+.18+h,s=R(.030,.058),yw=R(6.283),t=R(-.7,.5),U=[Math.cos(yw)*s,0,Math.sin(yw)*s],V=[-Math.sin(yw)*Math.cos(t)*s*1.7,Math.sin(t)*s*1.7,Math.cos(yw)*Math.cos(t)*s*1.7];grid((u,v)=>{const w=Math.sin(Math.min(1,v*1.02)*Math.PI*.96+.06)*(u-.5);return[X+U[0]*w+V[0]*v,Y+U[1]*w+V[1]*v-.3*s*v*v+Math.abs(w)*s*.5,Z+U[2]*w+V[2]*v]},2,3,{k:MATTE,c:pk(['#4d7a3a','#5f8f45','#3f6a34','#73a050']),res:14})}
  tube([[x+.05,y+.16,.92],[x+.12,y+.12,.90],[x+.13,y-.1,.88],[x+.13,y-.40,.90]],.005,'#4a6a34',MATTE,{n:5});tube([[x+.04,y+.16,.97],[x+.11,y+.10,1.0],[x+.12,y-.2,1.02]],.005,'#4a6a34',MATTE,{n:5})}
 // on the worktop: board and loaf, jars, mugs
 box(.26,.02,.40,-1.80,.937,-2.02,PALE,WOOD,{ry:.12});grid((u,v)=>{const a=u*Math.PI*2,h=v*Math.PI/2;return[-1.80+Math.cos(a)*Math.cos(h)*.075,.945+Math.sin(h)*.085,-2.02+Math.sin(a)*Math.cos(h)*.15]},18,6,{k:MATTE,c:'#a8683a',o:[-1.8,.94,-2.02]});box(.02,.004,.22,-1.68,.95,-1.98,STEEL,METAL,{ry:.4,b:.001});box(.022,.018,.10,-1.735,.954,-2.12,OAK2,WOOD,{ry:.4});
 
 mug(-1.72,.925,-.36,OFF,.6);mug(-1.80,.925,-.47,RED,2.2);mug(-1.70,.925,-.56,'#4d6a90',4);for(let i=0;i<3;i++){cyl(.05,.16-.02*i,-2.10,1.005-.01*i,-.22-i*.125,['#c9b79a','#8f5a34','#5f7a4a'][i],MATTE,{n:18});cyl(.052,.02,-2.10,1.095-.02*i,-.22-i*.125,PALE,WOOD,{n:18})}
 for(let i=0;i<4;i++)lathe([[0,0],[.06,0],[.115,.012],[.12,.015],[.06,.006],[0,.006]],-1.15,.926+i*.012,-3.0,pk([OFF,'#d8d2c4']),MATTE,{n:26});box(.20,.24,.18,-1.62,1.045,-3.06,OFF,PAINT,{b:.02});box(.13,.012,.012,-1.62,1.10,-2.965,CHAR2,PAINT);// bread bin
 // ---- the tall locker by the hatch
 {const x=-1.83,z=1.87;box(.62,1.62,.84,x,.83,z,SLATE,PAINT,{b:.02,skip:'xy'});box(.022,1.44,.76,x+.318,.85,z,OFF,PAINT,{b:.014,skip:'x'});box(.010,.09,.76,x+.330,1.12,z,RED,PAINT,{b:.002,skip:'x'});tube([[x+.33,.78,z-.30],[x+.375,.79,z-.30],[x+.375,1.00,z-.30],[x+.33,1.01,z-.30]],.010,STEEL,METAL,{n:8});for(let i=0;i<4;i++)box(.006,.012,.30,x+.332,1.38+i*.03,z,CHAR2,MATTE,{b:0});
  box(.40,.24,.34,x-.02,1.76,z+.17,'#b98a55',MATTE,{ry:.1,b:.004});box(.41,.012,.06,x-.02,1.881,z+.17,'#d8c39a',MATTE,{ry:.1,b:0,skip:'y'});box(.30,.16,.24,x+.02,1.72,z-.23,'#a8783f',MATTE,{ry:-.15,b:.004})}
 // ---- table and stools
 {const x0=1.45,x1=2.20,z0=-2.90,z1=.30,y=.90,n=5;for(let i=0;i<n;i++){const w=(x1-x0)/n;box(w-.002,.055,z1-z0+R(-.01,.01),x0+w*(i+.5),y,(z0+z1)/2,pk([OAK,PALE,'#b28450',OAK]),WOOD,{b:.006})}for(const z of[z0+.18,z1-.18]){box(.07,.86,.07,x0+.10,.435,z,CHAR,PAINT);box(.07,.86,.07,x1-.12,.435,z,CHAR,PAINT);box(.60,.05,.05,(x0+x1)/2,.85,z,CHAR,PAINT);box(.60,.04,.04,(x0+x1)/2,.18,z,CHAR,PAINT)}box(.05,.06,z1-z0-.3,x0+.10,.845,(z0+z1)/2,CHAR,PAINT);box(.04,.04,z1-z0-.3,(x0+x1)/2,.18,(z0+z1)/2,CHAR,PAINT);
  const Y=y+.0275;mug(1.62,Y,-2.32,'#4d6a90',3.6);mug(1.74,Y,-1.30,OFF,.8);mug(1.60,Y,-.42,RED,2.8);
  // cards mid-game: four hands and a pile, plus one card up a sleeve's distance away
  const card=(x,z,a,c,l=0)=>box(.060,.0015,.088,x,Y+.0012+l,z,c,MATTE,{ry:a,b:0,skip:'y',res:30});for(let i=0;i<9;i++)card(1.84+R(-.05,.05),-1.42+R(-.05,.05),R(6),i%2?'#efe9dc':'#f4f0e6',i*.0016);for(const z of[-2.42,-1.70,-.96,-.20])for(let i=0;i<4;i++)card(1.58+i*.012,z+.10+i*.030,(i-1.5)*.16+1.57,'#8f2a26',i*.0016);card(1.52,-.62,.7,'#efe9dc');for(let i=0;i<7;i++)lathe([[0,0],[.017,0],[.017,.004],[0,.004]],1.98+R(-.06,.06),Y+(i%3)*.004,-1.12+R(-.07,.07),pk([RED,'#d8b04a','#4d6a90']),PAINT,{n:12,res:20});
  lathe([[0,0],[.06,0],[.125,.055],[.128,.06],[.12,.06],[.058,.008],[0,.008]],1.92,Y,-.45,'#d8d2c4',MATTE,{n:28});for(const[a,b,c]of[[0,.01,'#c4442e'],[.055,.05,'#d88a2a'],[-.05,.05,'#b8392c'],[.0,-.06,'#8aa03c']])grid((u,v)=>{const p=u*6.2832,t=v*Math.PI;return[1.92+a+Math.sin(t)*Math.cos(p)*.040,Y+.055-Math.cos(t)*.037,-.45+b+Math.sin(t)*Math.sin(p)*.040]},14,8,{k:PAINT,c,o:[1.92+a,Y+.055,-.45+b]});
  box(.15,.035,.21,2.03,Y+.018,-2.60,'#6a2a2a',MATTE,{ry:.2});box(.14,.03,.20,2.03,Y+.051,-2.60,'#33506e',MATTE,{ry:-.1});box(.14,.025,.20,2.02,Y+.079,-2.59,'#c0a060',MATTE,{ry:.35});
  for(const[X,Z]of G.stools){const a0=R(6);lathe([[0,.60],[.150,.60],[.160,.607],[.160,.628],[.150,.638],[0,.640]],X,0,Z,pk([PALE,OAK]),WOOD,{n:26});for(let i=0;i<4;i++){const a=a0+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);tube([[X+c*.09,.605,Z+s*.09],[X+c*.165,0,Z+s*.165]],.016,OAK2,WOOD,{n:8});const b=a+Math.PI/2,h=i%2?.24:.32,r=.10+(.605-h)/.605*.065;tube([[X+c*r,h,Z+s*r],[X+Math.cos(b)*r,h,Z+Math.sin(b)*r]],.009,OAK2,WOOD,{n:6,res:24})}}}
 // ---- bench and hooks by the hatch
 box(.48,.05,1.26,1.90,.46,2.27,OAK,WOOD,{b:.008});for(const z of[1.74,2.80])box(.42,.44,.05,1.90,.22,z,CHAR,PAINT,{skip:'y'});box(.44,.30,.40,1.90,.17,2.02,'#5a6b4a',MATTE,{b:.03,skip:'y'});box(.03,.12,1.30,wx(1.62)-.02,1.62,2.27,OAK,WOOD,{b:.006});
 for(let i=0;i<5;i++){const z=1.76+i*.255,x=wx(1.6)-.04;tube([[x,1.63,z],[x-.05,1.60,z],[x-.075,1.62,z],[x-.08,1.65,z]],.007,STEEL2,METAL,{n:6})}
 for(const[i,c,l]of[[0,'#8a5a34',.62],[2,'#33506e',.56],[3,'#9a3a2c',.36]]){const z=1.76+i*.255,x=wx(1.55)-.10;grid((u,v)=>{const a=(u-.5)*Math.PI,w=.055+.085*Math.pow(v,.6)+.012*Math.sin(u*19+v*3)*v,d=.045+.055*Math.sqrt(v);return[x+.05-Math.cos(a)*d-.010*Math.sin(u*25)*v,1.625-v*l,z+Math.sin(a)*w]},24,8,{k:MATTE,c,o:[x+.3,1.4,z]})}
 // ---- pictures, dials and notices beside the passage door
 const fr=(x,y,w,h,z,c,key)=>{box(w,h,.022,x,y,z,c,WOOD,{skip:'z',b:.004});G.frames[key]=[x,y,w-.045,h-.045,z+.0125]};fr(1.70,1.90,.30,.21,-3.285,CHAR2,'a');fr(1.70,1.57,.27,.33,-3.285,OAK2,'b');fr(1.69,2.19,.56,.22,-3.285,RED,'up');fr(0,2.42,.34,.16,-3.285,CHAR2,'c');
 box(.15,.30,.06,.78,1.72,-3.27,RED,PAINT,{b:.01,skip:'z'});disc([.78,1.79,-3.238],.045,.045,[1,0,0],[0,1,0],'#ff5a2a',GLOW,{g:2.2});box(.09,.05,.01,.78,1.66,-3.236,OFF,PAINT,{b:.002});for(const y of[1.42,1.28]){lathe([[.055,0],[.055,.03],[.046,.036],[.044,.028]],.76,y,-3.295,STEEL2,METAL,{n:22,ax:'z'});disc([.76,y,-3.270],.046,.046,[1,0,0],[0,1,0],'#e8e4d6',MATTE);box(.004,.036,.003,.766,y+.010,-3.267,RED,PAINT,{rz:-.6-y,b:0})}
 tube([[.78,1.87,-3.28],[.78,2.2,-3.27],[.76,2.5,-3.27],[.74,2.84,-3.27]],.012,CHAR2,MATTE,{n:6});for(const m of[-1,1])tube([[m*.98,.92+(m<0?.12:0),3.27],[m*1.0,1.0,3.24],[m*1.04,1.35,3.23],[m*1.0,1.72,3.24],[m*.98,1.78,3.27]],.030,STEEL2,METAL,{n:12});
 fr(1.35,1.62,.52,.42,3.285,OAK2,'d');
 // ---- strings of bulbs, hooked up along both pipes
 for(const m of[-1,1]){const hk=[3.1,1.65,.55,-.55,-1.65,...m>0?[]:[-3.1]],x=m*1.42,y=2.26,pts=[];for(let i=0;i<hk.length-1;i++)for(let j=0;j<(i<hk.length-2?8:9);j++){const t=j/8;pts.push([x+m*.05*Math.sin(t*Math.PI),y-.17*Math.sin(t*Math.PI)*(1+.25*((i+(m>0?1:0))%2)),hk[i]+(hk[i+1]-hk[i])*t])}tube(pts,.005,CHAR2,MATTE,{n:5,res:12});for(const z of hk)tube([[x,y,z],[x-m*.02,y+.07,z],[m*1.31,y+.09,z]],.004,CHAR2,MATTE,{n:4,res:12});
  for(let i=0;i<pts.length;i++){if(i%8!=3&&i%8!=6)continue;const[a,b,c]=pts[i];cyl(.014,.036,a,b-.022,c,CHAR2,MATTE,{n:8,res:16});G.bulbs.push([a,b-.074,c]);lathe([[0,-.036],[.014,-.034],[.026,-.020],[.028,-.006],[.022,.014],[.012,.030],[0,.034]],a,b-.072,c,WARM,GLOW,{n:12,g:9,res:10})}}
 // ---- the ladder to the cockpit, and the open hatch it goes up through. The hole in the ceiling is cut when it's drawn (galley.js)
 {const[x,z,r]=G.up,H=G.DY,zl=z-.34;for(const m of[-1,1]){tube([[x+m*.21,0,zl],[x+m*.21,H*.5,zl],[x+m*.21,H-.01,zl]],.023,'#d8dcdf',PAINT,{n:10});for(const y of[.45,1.55,2.40])box(.03,.03,.10,x+m*.21,y,zl-.05,CHAR,PAINT);box(.07,.02,.09,x+m*.21,.01,zl,CHAR,PAINT)}for(let i=0;i<11;i++)tube([[x-.21,.27+i*.28,zl],[x+.21,.27+i*.28,zl]],.017,RED,PAINT,{n:9});
  lathe([[r,H],[r,2.95],[r,2.75],[r,2.50],[r+.015,2.475],[r+.075,2.475],[r+.09,2.49],[r+.09,2.62],[r+.09,2.90]],x,0,z,OFF,PAINT,{n:48});ring([x,2.478,z],r+.045,r+.045,.026,48,RED,PAINT,[1,0,0],[0,0,1]);ring([x,2.80,z],r-.006,r-.006,.012,40,WARM,GLOW,[1,0,0],[0,0,1],{g:3.2})}
 // a shaded lamp over the table
 {const x=1.72,z=-1.35;tube([[x,2.40,z],[x,1.98,z]],.005,CHAR2,MATTE,{n:5,res:12});lathe([[.150,0],[.146,.012],[.10,.075],[.045,.115],[.03,.15],[0,.152]].map(p=>[p[0]*1.05,p[1]]),x,1.84,z,RED,PAINT,{n:30});lathe([[0,.10],[.09,.072],[.14,.010],[.150,0]].map(p=>[p[0]*1.03,p[1]-.001]).reverse().map(p=>p),x,1.84,z,OFF,PAINT,{n:30});lathe([[0,-.03],[.022,-.022],[.03,0],[.022,.022],[0,.03]],x,1.885,z,WARM,GLOW,{n:14,g:12,res:10});G.lamp=[x,1.875,z]}
});
