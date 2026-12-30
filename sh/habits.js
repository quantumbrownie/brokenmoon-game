// ---- what people do at home when nobody's asking: habits, strolls, and doing things properly with their hands. The poses are in barty_moves.js (HAB)
// each person's own habits, and what he does behind a counter
const HABITS={moss:['fold','stretch','neck','pose'],teo:['hair','bounce','stretch','pose'],odell:['fold','chin','about'],ishaan:['chin','neck','about','nails'],vale:['about','fold','about'],jun:['fold','yawn','about'],finch:['bounce','about','stretch'],iko:['fold','chin','about'],saffi:['about','nails','chin'],barty:['hair','nails','about','pose','pose']},HABST=['tidy','lean','tidy'];
// the next thing to do, after m: always back to standing first, never the same habit twice running
function habit(id,m,st){if(m!='stand'&&m!='pose'||calm)return'stand';const L=[...(HABITS[id]||['about']).filter(h=>!st||h!='pose'),...(st?HABST:[])];let h=L[Math.random()*L.length|0];if(h==habit[id])h=L[(L.indexOf(h)+1)%L.length];habit[id]=h;return h}
// the crew stretch their legs. Out on the floor and aboard they wander near where they were, by the same rules as Barty (blPath), and never while you're close. Aboard they keep to their own side, so nobody ends up in the gangway. Behind a counter there's a step or two to each side
function stroll(L,q,d,dt){const s=L.act.s,g=L.g;if(calm)return 0;if(q.hw!=WG){q.hw=WG;q.hx=q.x;q.hz=q.z;L.to=null;if(s.m=='walk')L.act.go('stand')}L.w=(L.w??3+Math.random()*9)-dt;
 if(q.st){// along the counter. x is from his stool, in the stall's own directions
  if(L.to==null){if(L.w>0||s.m!='stand'||d>40)return 0;const x=g.position.x,k=(Math.random()<.5?-1:1)*(.45+Math.random()*.5);L.to=Math.abs(x+k)>.95?-Math.sign(x)*.5:x+k;L.w=8+Math.random()*12;L.fy=0}
  const dx=L.to-g.position.x,l=Math.abs(dx);if(l<.03){L.to=null;L.act.go('stand');L.t=1+Math.random()*2;L.bk=1;return 0}
  return wander(L,g,Math.sign(dx)*Math.PI/2,l,dt,k=>{g.position.x+=dx*k})}
 const near=d<(L.nr?5.2:4.2);L.nr=near;if(near){if(L.to){L.to=null;L.act.go('stand')}return 0}
 if(!L.to){if(L.w>0||s.m!='stand'&&s.m!='pose'||d>45)return 0;L.w=2;const r=GIN?1:2;for(let i=0;i<14;i++){const a=Math.random()*TAU,b=(.9+Math.random()*1.7)*r,home=Math.hypot(q.x-q.hx,q.z-q.hz)>1.5*r,x=home?q.hx:q.hx+Math.cos(a)*b,z=home?q.hz:q.hz+Math.sin(a)*b*.8;if(Math.hypot(x-q.x,z-q.z)>.8*r&&(!GIN||Math.abs(x)>Math.abs(q.hx)-.45&&x*q.hx>0)&&blPath(q,x,z)){L.to=[x,z];break}}if(!L.to)return 0}
 const dx=L.to[0]-q.x,dz=L.to[1]-q.z,l=Math.hypot(dx,dz);if(l<.12){L.to=null;L.w=7+Math.random()*10;L.t=.8+Math.random()*2;L.act.go('stand');return 0}
 return wander(L,g,Math.atan2(dx,dz),l,dt,k=>{q.x+=dx*k;q.z+=dz*k;blPlace(q)})}
// turn, then walk, at the pace the steps in MOVES.walk really cover
function wander(L,g,face,l,dt,mv){const s=L.act.s,d=wrapA(face-g.rotation.y);if(Math.abs(d)<.5||s.m=='walk'){if(s.m!='walk')L.act.go('walk');const v=.40/.61*.95*g.scale.x*clamp((s.t-.05)/.4,0,1)*Math.max(.2,Math.cos(d));mv(Math.min(l,v*dt)/l)}g.rotation.y+=clamp(d*(1-Math.exp(-dt*5)),-3.6*dt,3.6*dt);return 1}
// ---- your own hands: tasting the soup, feeding the reactor, the bench, the plant. t is 0 to 1
const HANDS={soup:[3.0,t=>{const a=ss(0,.16,t),st=a*(1-ss(.50,.60,t)),sip=ss(.56,.70,t)*(1-ss(.84,.97,t)),w=t*TAU*4;return{rax:mix(mix(.05,.80+.10*Math.sin(w),st),.96,sip),ray:mix(-.35*st+.16*Math.cos(w)*st,-.30,sip),raz:mix(.12,.54,sip),raw:-.54*sip,rex:mix(mix(.22,.55-.16*Math.sin(w),st),1.45,sip),rey:1.05*sip,rhx:mix(.4*st,.15,sip),lax:mix(.05,.62,a*(1-ss(.85,1,t))),laz:.30,lex:.40,sx:.10*st,cx:.10*st-.05*sip,hx:.24*st-.12*sip,hy:0,hz:.05*sip}}],
 feed:[2.4,t=>{const g=ss(0,.22,t)*(1-ss(.26,.42,t)),b=ss(.22,.40,t)*(1-ss(.42,.54,t)),th=ss(.44,.58,t)*(1-ss(.70,.95,t));return{sx:.42*g-.06*b+.16*th,cx:.34*g-.08*b+.12*th,rp:.28*g+.06*th,ry:-.12*g-.02*th,rax:.35+.55*g+.05*b+1.05*th,lax:.35+.55*g+.05*b+1.05*th,raz:.16,laz:.16,ray:-.18,lay:-.18,rex:.30+.15*g+1.05*b-.12*th,lex:.30+.15*g+1.05*b-.12*th,hx:.25*g-.1*th,cy:.30*g-.15*b,lfz:.10*(g+th),rfz:-.12*(g+th)}}],
 bench:[3.4,t=>{const a=ss(0,.14,t)*(1-ss(.86,1,t)),w=t*TAU*3;return{sx:.14*a,cx:.16*a,hx:.34*a,hy:.14*Math.sin(w*.5)*a,rax:mix(.05,.98+.10*Math.sin(w),a),lax:mix(.05,.92-.10*Math.sin(w+.8),a),ray:-.25*a,lay:-.25*a,raz:.12,laz:.12,rex:mix(.22,.85-.16*Math.sin(w),a),lex:mix(.22,.90+.12*Math.sin(w+.8),a),rey:.7*Math.sin(w*1.5)*a,rhx:.2*a}}],
 water:[2.4,t=>{const a=ss(0,.22,t)*(1-ss(.80,1,t)),p=ss(.26,.40,t)*(1-ss(.72,.82,t));return{rax:mix(.05,1.25,a),ray:0,raz:.10,rex:mix(.22,.45,a),rey:-.9*p,rhz:.35*p,cx:.05*a,hx:.14*a,hz:-.08*p}}]};
// keys for ACTOR.play out of a pose that's a sum: 24 steps are plenty, it eases between them
function asMove(d,f,o){const k=[];for(let i=0;i<=24;i++)k.push([i/24*d,f(i/24)]);return{k,d,wi:.22,wo:.25,...o}}
// turn to x,z and do it
function wDo(n,x,z){const W=WALK,A=W&&WAK[W.me];if(!A||calm||W.sit||W.climb)return;const[d,f]=HANDS[n];A.MV.hands=asMove(d,f);A.play('hands');W.face=[Math.atan2(x-W.x,z-W.z),d];W.vx=W.vz=0}
// you have habits too, if you leave yourself standing for a while. Any step stops it
function wIdle(dt,A,v){const W=WALK,n=A.s.m&&A.s.n,mine=n=='idle'||n=='hands';if(W.face){W.F+=wrapA(W.face[0]-W.F)*(1-Math.exp(-dt*7));if((W.face[1]-=dt)<0||v>.5)W.face=null}
 if(v>.5||W.air||W.dash>0||W.sit||W.lift||W.climb||calm){if(mine&&!W.sit&&!W.climb)A.stop();W.idle=7+Math.random()*5;return}if(A.s.m||W.face)return;W.idle=(W.idle??8)-dt;if(W.idle>0)return;W.idle=9+Math.random()*8;
 const L=W.me=='barty'?BLV:LIV[W.me],M=L.mv||(L.mv=MOVES(L.rg)),pick=()=>{let h,n=0;do h=habit(W.me,'stand');while(!M.HAB[h]&&n++<9);return h},h=pick(),d=M.HAB[h];if(!d)return;const skip=/^[lr]f|^r[xyzrp]$|^ryw$/;A.MV.idle=asMove(d,t=>{const p=M.F[h](t*d),o={};for(const q in p)if(h=='bounce'||!skip.test(q))o[q]=p[q];return o},{wi:.35,wo:.35});A.play('idle')}
// ---- sitting down and getting up: walk to the front of the seat, turn round, and lower yourself. o is where you were
function sitDown(o){const W=WALK,S=W.sit;if(calm||!C3G[W.me]||!WAK[W.me])return;wSeat();if(!S.pose)return;const f=S.F,r=(S.d||0)+.42*C3G[W.me].scale.x,to=[W.x+Math.sin(f)*r,W.z+Math.cos(f)*r],path=wayTo([o.x,o.z],to,W.f);if(!path)return;// no way round: then it's a cut, as it used to be
 S.in={x:W.x,z:W.z,y:W.y,p:W.p};S.o={y:o.y,p:o.p};S.path=path;S.l=path[path.length-1][2];S.t1=clamp(S.l/(3.6*WS),.25,2.4);S.go=1;S.t=0;S.k=0;S.x=o.x;S.z=o.z;Object.assign(W,{x:o.x,z:o.z,y:o.y,p:o.p,F:o.F});G.fresh=0;WAK[W.me].stop()}
// a way across the floor from a to b, as corners [x,z,how far along]. It goes round tables and chairs. b may be up to 2.2 from anywhere you can stand, because nobody stands clear of a seat he's about to sit on
function wayTo(a,b,f){const s=.35,R=17,ok=(x,z)=>foot(x,z,f)!=null,see=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.2);for(let i=1;i<n;i++)if(!ok(mix(p[0],q[0],i/n),mix(p[1],q[1],i/n)))return 0;return 1},N=2*R+1,at=new Map([[R*N+R,-1]]),Q=[[R,R]],pt=(i,j)=>[a[0]+(i-R)*s,a[1]+(j-R)*s];let end=-1,bd=2.2;
 for(let h=0;h<Q.length;h++){const[i,j]=Q[h],k=i*N+j,[x,z]=pt(i,j),d=Math.hypot(x-b[0],z-b[1]);if(d<bd-.01){bd=d;end=k}for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const I=i+u,J=j+v,K=I*N+J;if(I<0||J<0||I>=N||J>=N||at.has(K))continue;if(!ok(...pt(I,J))||u&&v&&(!ok(...pt(I,j))||!ok(...pt(i,J))))continue;at.set(K,k);Q.push([I,J])}}
 if(end<0)return null;const L=[];for(let k=end;k>=0;k=at.get(k))L.unshift(pt(k/N|0,k%N));const P=[a];for(let i=0;i<L.length-1;){let j=L.length-1;while(j>i+1&&!see(L[i],L[j]))j--;P.push(L[j]);i=j}P.push(b);let l=0;return P.map((q,i)=>[q[0],q[1],l+=i?Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]):0])}
const along=(P,l)=>{let i=1;while(i<P.length-1&&P[i][2]<l)i++;const a=P[i-1],b=P[i],k=clamp((l-a[2])/Math.max(1e-4,b[2]-a[2]),0,1);return[mix(a[0],b[0],k),mix(a[1],b[1],k),Math.atan2(b[0]-a[0],b[1]-a[1])]};
function standUp(){const W=WALK,S=W.sit;if(!S||S.go<0)return;if(S.path&&!calm){if(S.go>0&&S.k==0){W.sit=null;WAK[W.me].stop();if(foot(W.x,W.z,W.f)==null){W.x=S.x;W.z=S.z}return}S.go=-1;S.t=Math.min(S.t,S.t1+.8);return}W.x=S.x;W.z=S.z;W.sit=null;G.fresh=1}
function sitMove(dt){const W=WALK,S=W.sit,A=WAK[W.me],a=S.t1,b=.8,up=S.go<0,u0=clamp(S.t/(a+b),0,1);S.t+=up?-dt*1.25:dt;const t=S.t,m=clamp(t/a,0,1),k=S.k=ss(a,a+b,t),x0=W.x,z0=W.z,[X,Z,way]=along(S.path,S.l*(m<.12?m*m/.24:m>.88?.88-(1-m)*(1-m)/.24:m-.06)/.88),E=S.path[S.path.length-1];
 W.x=mix(X,S.in.x,k);W.z=mix(Z,S.in.z,k);W.vx=W.vz=W.air=W.dash=W.jn=0;W.sf=W.f;W.lean=0;
 // steps for as far as he really went, and none once he's lowering himself
 const v=k>0?0:Math.hypot(W.x-x0,W.z-z0)/Math.max(dt,1e-3)/WS;W.v=wdamp(W.v,v,18,dt);if(k==0&&v>.3){W.vx=(W.x-x0)/dt;W.vz=(W.z-z0)/dt}W.ph=(W.ph+dt*A.cad(W.v*WS/C3G[W.me].scale.x))%1;
 const left=S.l*(1-m);W.F+=wrapA((left<.5||S.l<.5?S.F:up?way+PI:way)-W.F)*(1-Math.exp(-dt*10));
 if(!up){const u=clamp(S.t/(a+b),0,1),d=ss(0,1,u)-ss(0,1,u0);W.y+=wrapA(S.in.y-S.o.y)*d;W.p+=(S.in.p-S.o.p)*d}
 // on the way he leans out over his feet, so his weight stays above them
 if(k>0){const p={...S.pose},n=Math.sin(PI*k);for(const q in p)p[q]*=k;p.sx+=.34*n;p.cx+=.20*n;p.rp+=.20*n;p.hx=-.30*n;p.lax=mix(.10,S.pose.lax,k)+.30*n;p.rax=mix(.10,S.pose.rax,k)+.30*n;p.lfy=S.pose.lfy*ss(.55,1,k);p.rfy=S.pose.rfy*ss(.55,1,k);A.MV.sit={k:[[0,p],[1,p]],d:1,wi:.12,wo:0,hold:1};if(A.s.n!='sit'||!A.s.m)A.play('sit');else A.s.m=A.MV.sit}else if(A.s.m&&A.s.n=='sit')A.stop();
 if(!up&&t>=a+b){S.go=0;S.k=1;W.x=S.in.x;W.z=S.in.z;W.F=S.F;const p=S.pose;A.MV.sit={k:[[0,p],[1,p]],d:1,wi:.12,wo:0,hold:1};A.s.m=A.MV.sit;S.on=W.me}
 // up again: he's yours as soon as he's somewhere he can stand
 if(up&&t<=a&&(foot(W.x,W.z,W.f)!=null||t<=0)){if(t<=0){W.x=S.x;W.z=S.z}W.sit=null;W.near=null;A.stop()}}
