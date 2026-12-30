// ---------- how they move ----------
// Steps that keep a foot still on the ground. For a speed u (body lengths of the model, per second): st is the share of a step each foot is down, A how far the body travels over it, cad how many times a second the legs go round.
// These three belong together: cad = u*st/A. Change one without the others and the feet slide. big is Moss, who takes shorter steps
const GAIT=(u,big=0)=>{const K=[[0,.64,.30],[.9,.61,.42],[1.9,.44,.48],[2.9,.33,.56],[4.6,.26,.64],[6,.24,.68]];let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const k=Math.max(0,Math.min(1,(u-K[i][0])/(K[i+1][0]-K[i][0]))),st=K[i][1]+(K[i+1][1]-K[i][1])*k,A=Math.min((K[i][2]+(K[i+1][2]-K[i][2])*k)*(1-.10*big),u*st/.72);return{st,A,cad:A>1e-4?Math.min(2.9,u*st/A):.72}};
function ACTOR(M){const id=M.id,{P0,K}=M.rg,mk=o=>Object.assign({},P0,o),S=Math.sin,C=Math.cos,PI=Math.PI,big=id=='moss'?1:0,FX=M.rg.piv[M.rg.ID.footL].x;// FX: how far out his feet are when he just stands
 const AIM_={barty:1.35,moss:1.35,teo:1.31,vale:1.33};// how far up his arms go to hold the barrel level
 const CARRY={barty:{rax:-.42,ray:0,raz:.46,raw:0,rex:.42,rey:0,rhx:.35,rhy:0,rhz:0},moss:{rax:-.30,ray:0,raz:.48,raw:0,rex:.72,rey:0,rhx:.30,rhy:0,rhz:0}};
 // legs for any direction: dx,dz = local direction of travel, r = 0 walk .. 1 run
 const legs=(p,f,dx,dz,r,k,u_)=>{const fw=k*Math.abs(dz),TW=lp(.036,.022,r)+.012*big;// walking, feet land almost on one line. Any wider and he waddles
  p.lfw-=(.17+.10*big)*fw;p.rfw+=(.17+.10*big)*fw;const{st,A}=GAIT(u_,big),lift=lp(.05,.15,r)*k;for(const[a,q,s]of[['l',0,1],['r',.5,-1]]){const u=(f+q)%1;let z,y=0,pt=0;if(u<st){const j=u/st;z=A*(.5-j);pt=-.28*(1-sm(0,.18,j))*(1-r*.5)+.75*sm(.55,1,j);y=pt>0?.10*S(pt)*k:0}else{const j=(u-st)/(1-st);z=A*(-.5+(j-S(TAU*j)/TAU*.5));y=lift*S(PI*Math.pow(j,.8))+.07*(1-sm(0,.4,j))*k;pt=.75*(1-sm(0,.55,j))+r*.9*S(PI*j)*(1-j)-.24*sm(.6,1,j)}
   p[a+'fz']+=z*dz;p[a+'fx']+=z*dx-s*(FX-TW-(u<st?0:.020*S(PI*(u-st)/(1-st))))*fw;p[a+'fy']+=y;p[a+'fp']+=pt*(dz<-.3?-.35:1)*k*(.4+.6*Math.abs(dz))}
  const a=TAU*(f-.03);p.ry+=(lp(-.024,-.036,r)+lp(.010*C(2*TAU*(f-st/2)),-.026*C(2*TAU*(f-st/2)),r))*k;p.rx+=.008*S(a)*k;const tw=lp(.09,.17,r)*k*dz;p.ryw+=-tw*C(a);p.cy+=tw*1.8*C(a);p.hy-=tw*.7*C(a);p.rr+=.016*S(a)*k;p.sz-=.018*S(a)*k;return a};
 const FEET=['lfx','lfy','lfz','lfp','lfw','rfx','rfy','rfz','rfp','rfw'];let ft={},fo={};// what the steps add to his feet, this frame and last
 // ---- standing: a foot stays where it was put while he turns or drifts over it, and steps back under him once it's too far out ----
 const F={},reset=()=>{Object.assign(F,{on:0,y:null,id:0,res:0,e:{},l:{x:0,z:0,w:0,y:0,p:0,t:1},r:{x:0,z:0,w:0,y:0,p:0,t:1}})};reset();
 const PF={l:M.rg.piv[M.rg.ID.footL],r:M.rg.piv[M.rg.ID.footR]},wrp=a=>Math.atan2(S(a),C(a)),off_=q=>Math.hypot(q.x,q.z)+Math.abs(q.w)*.16;
 const stand=(p,o,dt)=>{const dy=F.y==null?0:wrp(o.yaw-F.y);F.y=o.yaw;const was=F.on;F.on=!o.air&&o.sp<(was?.17:.11)?1:0;
  if(!F.on){if(was){F.res=1;for(const q of FEET)F.e[q]=(fo[q]||0)-ft[q]}if(F.res>0){F.res=Math.max(0,F.res-dt/.15);const k=F.res*F.res*(3-2*F.res)*(1-(o.air||0));for(const q of FEET)ft[q]+=F.e[q]*k}return}
  F.res=0;if(!was)for(const a of['l','r'])Object.assign(F[a],{x:fo[a+'fx']||0,z:fo[a+'fz']||0,w:fo[a+'fw']||0,y:0,p:0,t:1,y0:fo[a+'fy']||0,p0:fo[a+'fp']||0});
  const c=C(dy),n=S(dy),mv=(o.u||0)*dt;for(const a of['l','r']){const q=F[a],b=PF[a];
   if(q.t>=1){const X=b.x+q.x,Z=b.z+q.z;q.x=X*c-Z*n-b.x-mv*o.dx;q.z=X*n+Z*c-b.z-mv*o.dz;q.w=cl(q.w-dy,-1.1,1.1);const l=Math.hypot(q.x,q.z);if(l>.36){q.x*=.36/l;q.z*=.36/l}}
   else{q.t=Math.min(1,q.t+dt/q.d);const j=sm(0,1,q.t);q.x=q.f[0]*(1-j);q.z=q.f[1]*(1-j);q.w=q.f[2]*(1-j);q.y=q.h*S(PI*q.t);q.p=.45*S(PI*Math.min(1,q.t*1.25))*Math.min(1,q.h*16)*(1-q.t)}
   q.y0=damp(q.y0||0,0,22,dt);q.p0=damp(q.p0||0,0,18,dt)}
  F.id=Math.abs(dy)>.004||mv>.002?0:F.id+dt;const A=off_(F.l),B=off_(F.r),a=A>B?'l':'r',q=F[a],e=Math.max(A,B),w=F[a=='l'?'r':'l'];
  if(q.t>=1&&(w.t>=1||w.t>.6)&&(e>.115||e>.03&&F.id>.12)){q.f=[q.x,q.z,q.w];q.t=0;q.h=.018+.035*cl(e/.2,0,1.3);q.d=e>.2?.14:.19}
  for(const a of['l','r']){const q=F[a];ft[a+'fx']=q.x;ft[a+'fz']=q.z;ft[a+'fw']=q.w;ft[a+'fy']=q.y+q.y0;ft[a+'fp']=q.p+q.p0}
  const tw=(F.l.w+F.r.w)*.25;p.ryw+=tw;p.cy-=tw*.9;p.rx+=.35*(F.r.y-F.l.y);p.ry-=.10*cl(e,0,.3)};
 // ---- weight: his body leans into a start and back against a stop, rocks away from a hit, and dips before a jump. All springs, laid over the pose at the very end ----
 const W_={x:0,z:0,vx:0,vz:0},H_={x:0,z:0,vx:0,vz:0};let pv=null,ju=9,jn=0;
 const spring=(q,w,z,dt)=>{const h=Math.min(dt,.05)/3;for(let i=0;i<3;i++)for(const a of['x','z']){q['v'+a]+=(-w*w*q[a]-2*z*w*q['v'+a])*h;q[a]+=q['v'+a]*h}};
 const weigh=(p,o,dt)=>{if(o.yaw==null)return p;const vx=o.vx||0,vz=o.vz||0;if(pv&&!s.m&&!o.air){const dx=vx-pv[0],dz=vz-pv[1],l=Math.hypot(dx,dz),k=l<9?1.05:0;W_.vx+=dx*k;W_.vz+=dz*k}pv=[vx,vz];spring(W_,11,.72,dt);spring(H_,13,.42,dt);
  const c=C(o.yaw),n=S(o.yaw),q=1-.6*(o.air||0),x=cl(W_.x*c-W_.z*n,-.5,.5)*q,z=cl(W_.x*n+W_.z*c,-.5,.5)*q,m=Math.hypot(x,z)*(z<0?1.4:1),b=Math.max(0,-z)*(1-o.aim),p0=p.rp+p.sx+p.cx;p={...p};
  p.rp+=.55*z;p.sx+=.30*z;p.hx-=.65*z;p.rr-=.55*x;p.sz-=.25*x;p.hz+=.5*x;p.rz+=(z<0?.22:.10)*z;p.rx+=.08*x;p.ry-=.16*m;p.laz+=.9*b;p.lax+=.5*b;p.raz+=.45*b;
  const hx=H_.x*c-H_.z*n,hz=H_.x*n+H_.z*c,ux=H_.vx*c-H_.vz*n,uz=H_.vx*n+H_.vz*c;p.sx+=.50*hz;p.cx+=.50*hz;p.sz-=.45*hx;p.cz-=.35*hx;p.rp+=.18*hz;p.rr-=.15*hx;p.hx+=.30*hz-.055*uz;p.hz-=.30*hx-.055*ux;p.cy+=.35*hx;p.ry-=.12*Math.hypot(hx,hz);
  const t=(p.rp+p.sx+p.cx-p0)*o.aim;p.lax+=t;if(id=='teo')p.rax+=t;
  // his feet push off from the ground he's leaving, so the jump itself starts at once
  if(ju<.3){ju+=dt;const d=sm(0,.02,ju)*(1-sm(.03,.13,ju));p.ry-=.12*d;p.rp+=.22*d;p.sx+=.12*d;p.lax-=.6*d;p.rax-=.6*d*(o.mh?0:1);if(jn<2){const g=1-sm(.07,.17,ju);for(const a of['l','r']){p[a+'fy']=lp(p[a+'fy'],-(o.h||0),g);p[a+'fp']=lp(p[a+'fp'],1.0*sm(.02,.08,ju),g)}}}
  return p};
 const base=(o,dt)=>{// o: t, sp(0..1.4), dx,dz, air, aim(0..1), pit, lean
  const p=mk({}),t=o.t,k=sm(.02,.35,o.sp),r=sm(.30,1,o.sp),b=S(t*1.7);p.lfx+=.022*(1-k);p.rfx-=.022*(1-k);p.lfw=.12;p.rfw=-.12;
  p.cx-=.012*b;p.ry+=.0015*b-.010*(1-k)*o.hot;p.lfz+=.055*(1-k)*o.hot;p.rfz-=.055*(1-k)*o.hot;const fe={...p},a=legs(p,o.ph,o.dx,o.dz,r,k,o.u||0);ft={};for(const q of FEET)ft[q]=(p[q]-fe[q])*(1-(o.air||0));if(o.yaw!=null)stand(p,o,dt);
  // arms: free swing, elbows bent when running
  const sw=lp(.40,.85,r)*k*(o.dz>=-.2?1:-.6);p.lax=.06-sw*C(a);p.rax=.06+sw*C(a);p.lex=lp(.24,1.45,r*k)-.12*C(a);p.rex=lp(.24,1.45,r*k)+.12*C(a);p.laz=.08+.05*k+.06*big;p.raz=.08+.05*k+.06*big;p.lhy=0;
  p.rp+=(.06+.20*r)*k*o.dz;p.rr-=(.05+.12*r)*k*o.dx;p.sx+=.06*r*k*o.dz;p.hx-=(.05+.18*r)*k*o.dz;p.rr+=o.lean*.16*k;p.hz-=o.lean*.10*k;p.vel=(.5+1.4*r)*k*Math.max(-.4,o.dz);
  if(o.hot){const mh=o.mh==null?1:o.mh,h=o.hot*(1-.75*r*k)*(id=='teo'?1:mh);// weapons out
   if(id=='barty'&&o.up)for(const q in o.up)p[q]=lp(p[q],o.up[q],h);
   if(big){p.rax=lp(p.rax,.55,h);p.raz=lp(p.raz,.42,h);p.rex=lp(p.rex,2.0,h);p.rhx=lp(p.rhx,.35,h)}
   if(id=='teo'){p.rax=lp(p.rax,.35,h);p.rex=lp(p.rex,1.25,h);p.raz=lp(p.raz,.20,h);p.lax=lp(p.lax,.35,h);p.lex=lp(p.lex,1.25,h);p.laz=lp(p.laz,.20,h)}}
  if(o.mh>0&&CARRY[id]){const h=o.mh*k*(1-(o.air||0)*.6),b=S(2*a)*.05*k;for(const q in CARRY[id])p[q]=lp(p[q],CARRY[id][q],h);p.rax+=b*h;p.rex+=b*h}// running with the blade out: held low and steady, only the other arm swings
  if(o.dr>0&&id!='teo'&&id!='vale')for(const[q,v]of Object.entries(big?{rax:2.75,ray:-.1,raz:.35,rex:2.1,rhx:0,cy:-.12}:{rax:.75,ray:-1.0,raz:.10,rex:1.25,rhx:0,cy:.22}))p[q]=lp(p[q],v,o.dr);// reaching for it, or putting it away
  if(o.air){const j=o.air,u=cl(o.vy*.12,-1,1);p.lfy=lp(p.lfy,.13+.11*u,j);p.rfy=lp(p.rfy,u>0?.06-.09*u:.06-.03*u,j);p.lfz=lp(p.lfz,.09,j);p.rfz=lp(p.rfz,-.14-.07*Math.max(0,u),j);p.lfp=lp(p.lfp,.35,j);p.rfp=lp(p.rfp,.8,j);p.ry=lp(p.ry,.01,j);p.rp=lp(p.rp,.10-.10*u,j);p.laz=lp(p.laz,.65-.2*u,j);p.raz=lp(p.raz,.65-.2*u,j);p.lex=lp(p.lex,.8,j);p.rex=lp(p.rex,.8,j)}
  if(o.land>0){const j=o.land,d=j*j*j;p.ry-=.10*j+.12*d;p.rp+=.16*j+.14*d;p.laz+=.5*d;p.lax-=.3*d;if(!o.mh)p.raz+=.5*d;p.lfz+=.03*j;p.rfz-=.05*j;p.hx-=.1*j}
  if(o.aim){const j=o.aim,rc=o.rc*(id=='teo'?.45:1),tip=p.rp+p.sx+p.cx;/* leaning doesn't move the barrel */const L=(a,s,q)=>{p[a+'ax']=lp(p[a+'ax'],AIM_[id]+o.pit*.98+.10*rc+tip,q);p[a+'ay']=lp(p[a+'ay'],-.04+(o.ay||0)*s,q);p[a+'az']=lp(p[a+'az'],.04,q);p[a+'aw']=lp(p[a+'aw'],0,q);p[a+'ex']=lp(p[a+'ex'],.10+.30*rc,q);p[a+'ey']=lp(p[a+'ey'],0,q);p[a+'hx']=lp(p[a+'hx'],-.02+.18*rc,q)};
   L('l',1,j);if(id=='teo')L('r',-1,j);else{p.cy+=-.38*j;p.lay+=.38*j;p.hy+=.32*j}if(id=='vale')p.lhx=lp(p.lhx,VPL-.10*rc,j);p.hx=lp(p.hx,-o.pit*.6,j);p.cx-=.05*rc*j;p.sx+=.02*j}
  return p};
 // moves: k = [time, {numbers}] keys; w = blend in/out; hit = when it lands; go = forward push
 const Q=(d,o,...k)=>({d,k,wi:.05,wo:.16,...o}),R=(o)=>o;
 const FT=(l,lz,r_,rz,lw=.1,rw=-.3)=>({lfx:l,lfz:lz,rfx:r_,rfz:rz,lfw:lw,rfw:rw,lfy:0,rfy:0,lfp:0,rfp:0});
 const DOWN=Q=>{const E=(o,...t)=>Q(1.5,{wi:.05,wo:.01},...t.map((q,i)=>[q,o[i]]));
  if(big)return E([{sx:.1,cx:.1,hx:.2},{ry:-.20,rp:.10,sx:.10,cx:.10,hx:.2,lfz:-.12,rfz:-.10,lfp:.9,rfp:.9,lfy:.05,rfy:.05,lax:.2,rax:.2,laz:.5,raz:.5,lex:.4,rex:.4},{ry:-.36,rp:.06,sx:.26,cx:.28,hx:.55,lfx:.05,rfx:-.05,lfz:-.27,rfz:-.27,lfp:1.35,rfp:1.35,lfy:.04,rfy:.04,lax:.35,rax:.35,laz:.22,raz:.22,lex:.5,rex:.5},{ry:-.35,rp:.05,sx:.24,cx:.26,hx:.6,lfx:.05,rfx:-.05,lfz:-.27,rfz:-.27,lfp:1.35,rfp:1.35,lfy:.04,rfy:.04,lax:.32,rax:.32,laz:.2,raz:.2,lex:.5,rex:.5}],0,.22,.5,1.5);// both knees at once, like a tree
  if(id=='teo')return E([{sx:-.1,cx:-.1,hx:-.1,laz:.7,raz:.7},{ry:-.22,rz:-.16,rp:-.35,sx:.05,cx:.1,hx:.1,lfz:.12,rfz:.02,lfy:.02,lax:-.5,rax:-.5,laz:.8,raz:.8,lex:.3,rex:.3},{ry:-.50,rz:-.26,rp:-.42,sx:.12,cx:.12,hx:.35,lfz:.16,rfz:.04,lfx:.06,rfx:-.05,lfp:-.05,lax:-.75,rax:-.75,laz:.45,raz:.45,lex:.15,rex:.15},{ry:-.50,rz:-.26,rp:-.36,sx:.22,cx:.2,hx:.5,lfz:.16,rfz:.04,lfx:.06,rfx:-.05,lax:-.7,rax:.5,laz:.45,raz:.2,lex:.15,rex:.6}],0,.2,.42,1.5);// off his feet and onto the seat of his trousers
  return E([{sx:.2,cx:.2,hx:.3,rp:.1},{ry:-.24,rp:.35,sx:.25,cx:.25,hx:.45,lfz:.10,rfz:-.20,rfp:.9,rfy:.05,lax:.6,rax:.7,lex:.3,rex:.3},{ry:-.30,rp:.16,sx:.14,cx:.16,hx:.5,lfz:.12,rfz:-.24,rfp:1.1,rfy:.05,lax:.75,laz:.12,lex:.45,rax:.8,rex:.2},{ry:-.30,rp:.10,sx:.06,cx:.06,hx:.42,lfz:.12,rfz:-.24,rfp:1.1,rfy:.05,lax:.72,laz:.12,lex:.5,rax:.7,rex:.3}],0,.25,.55,1.5)};// down on one knee, back straight, an arm across the other
 const MV={
  dash:Q(.34,{wi:.03,wo:.14},[0,{rp:.45,ry:-.12,...FT(.03,.20,-.03,-.26,.1,-.2),rfp:.7,rfy:.07,hx:-.35,lax:-.7,rax:-.7,laz:.35,raz:.35,lex:.4,rex:.4,sx:.15}],[.34,{rp:.32,ry:-.09,...FT(.03,.16,-.03,-.22,.1,-.2),rfp:.6,rfy:.05,hx:-.25,lax:-.5,rax:-.5,laz:.3,raz:.3,lex:.5,rex:.5}]),
  hurt:Q(.36,{wi:.02,wo:.2},[0,{lax:.5,rax:.5,laz:.5,raz:.5,lex:.9,rex:.9}],[.12,{lax:.3,rax:.3,laz:.3,raz:.3,lex:1.1,rex:1.1}],[.36,{}]),
  down:DOWN(Q)};
 if(big)Object.assign(MV,{
  c1:Q(.52,{hit:.22,go:3.0,r:3.1,arc:3.2,dm:44,tr:1},[0,{ryw:-.4,cy:-.5,rax:.6,raz:.9,rex:1.2}],[.14,{ryw:-.55,cy:-.85,rax:.4,raz:1.35,ray:.8,rex:.6,rhx:.1,hy:1.0,...FT(.08,.14,-.08,-.14)}],[.26,{ryw:.40,cy:.85,rax:1.35,raz:.4,ray:-.75,rex:.15,rhx:-.1,hy:-.7,ry:-.07,rz:.04,lax:-.4,laz:.6,lex:.7,...FT(.09,-.08,-.08,.18)}],[.36,{ryw:.5,cy:1.0,rax:1.2,raz:.3,ray:-1.1,rex:.4,hy:-.9,ry:-.07,lax:-.4,laz:.6,lex:.7,...FT(.09,-.08,-.08,.18)}],[.52,{ryw:.2,cy:.4,rax:.8,raz:.3,ray:-.5,rex:1.2,hy:-.3}]),
  c2:Q(.52,{hit:.20,go:2.6,r:3.1,arc:3.4,dm:46,tr:1},[0,{ryw:.4,cy:.7,rax:1.2,ray:-1.0,rex:.6}],[.12,{ryw:.5,cy:1.05,rax:1.2,ray:-1.2,rex:.9,hy:-.9,...FT(.08,-.12,-.08,.14)}],[.24,{ryw:-.45,cy:-.8,rax:.9,raz:1.2,ray:.5,rex:.1,rhx:-.2,hy:.7,ry:-.07,lax:.2,laz:.8,lex:.5,...FT(.09,.18,-.08,-.10)}],[.35,{ryw:-.55,cy:-.95,rax:.6,raz:1.35,ray:.8,rex:.2,hy:.9,ry:-.07,lax:.2,laz:.8,lex:.5,...FT(.09,.18,-.08,-.10)}],[.52,{ryw:-.2,cy:-.4,rax:.6,raz:.8,rex:1.2,hy:.3}]),
  c3:Q(.78,{hit:.40,go:3.4,r:3.6,arc:6.3,dm:80,tr:1,big:1,slam:4.2},[0,{rax:1.6,raz:.6,rex:1.2}],[.24,{sx:-.16,cx:-.22,hx:.1,ry:.03,rax:2.9,raz:.25,rex:.9,rhx:.2,lax:2.7,laz:.25,lex:1.0,lfp:.4,rfp:.4,...{lfx:.07,rfx:-.07,lfz:.08,rfz:-.10}}],[.40,{sx:.35,cx:.35,hx:-.2,rp:.30,ry:-.16,rax:1.25,raz:.05,ray:-.15,rex:.05,rhx:-.1,lax:1.0,laz:.1,lex:.6,...FT(.10,.16,-.10,-.18)}],[.56,{sx:.35,cx:.35,hx:-.2,rp:.30,ry:-.17,rax:1.2,raz:.05,ray:-.15,rex:.05,rhx:-.1,lax:1.0,laz:.1,lex:.6,...FT(.10,.16,-.10,-.18)}],[.78,{rax:.6,raz:.4,rex:1.4}]),
  fin:Q(1.10,{hit:.52,go:0,fin:1,tr:1,slam:3},[0,{ryw:-.4,cy:-.5,rax:.5,raz:1.0,rex:1.0}],[.34,{ryw:-.6,cy:-.9,sz:.1,rax:.0,raz:1.2,ray:.9,rex:.5,hy:1.1,ry:-.10,...FT(.09,.18,-.09,-.20)}],[.50,{ryw:.45,cy:.7,sx:-.15,rax:2.3,raz:.5,ray:-.6,rex:.1,hy:-.4,hx:-.3,ry:.02,rz:.06,lax:-.5,laz:.9,lex:.4,...FT(.09,-.10,-.08,.16),lfp:.5}],[.74,{ryw:.45,cy:.7,sx:-.15,rax:2.6,raz:.6,ray:-.6,rex:.3,hy:-.4,hx:-.35,ry:.02,rz:.06,lax:-.5,laz:.9,lex:.4,...FT(.09,-.10,-.08,.16),lfp:.5}],[1.10,{rax:.6,raz:.4,rex:1.9}]),
  sp:Q(.95,{wi:.05,wo:.2,tr:1},[0,{sx:-.1,cx:-.2,rax:2.8,raz:.3,rex:1.0,lax:2.6,laz:.3,lex:1.0,hx:.1,lfy:.12,rfy:.08,lfz:.05,rfz:-.12,lfp:.5,rfp:.8}],[.42,{sx:-.16,cx:-.25,rax:3.0,raz:.3,rex:1.0,lax:2.8,laz:.3,lex:1.0,hx:.2,lfy:.16,rfy:.12,lfz:.05,rfz:-.14,lfp:.5,rfp:.9}],[.54,{sx:.4,cx:.4,rp:.35,ry:-.20,rax:1.2,raz:.05,rex:.05,lax:1.0,laz:.1,lex:.4,hx:-.2,...FT(.12,.18,-.12,-.20)}],[.80,{sx:.4,cx:.4,rp:.35,ry:-.20,rax:1.2,raz:.05,rex:.05,lax:1.0,laz:.1,lex:.4,hx:-.2,...FT(.12,.18,-.12,-.20)}],[.95,{}])});
 if(id=='teo')Object.assign(MV,{
  c1:Q(.32,{hit:.11,go:4.4,r:2.2,arc:1.8,dm:20},[0,{ryw:.2,rfy:.10,rfz:.05,rfp:.3}],[.06,{ryw:.35,rz:-.02,rfy:.26,rfz:.12,rfp:.2,sx:-.05,lax:.6,rax:.4,lex:1.5,rex:1.5,laz:.3,raz:.3}],[.12,{ryw:.55,ry:.0,rz:.03,rp:-.18,sx:-.12,rfy:.50,rfz:.50,rfx:.02,rfp:-.5,rfw:.1,lfw:.8,hx:.15,lax:.2,rax:-.5,lex:1.5,rex:1.2,laz:.5,raz:.6}],[.20,{ryw:.55,ry:.0,rz:.03,rp:-.18,sx:-.12,rfy:.48,rfz:.48,rfx:.02,rfp:-.5,rfw:.1,lfw:.8,hx:.15,lax:.2,rax:-.5,lex:1.5,rex:1.2,laz:.5,raz:.6}],[.32,{rfz:.10,rfy:.04}]),
  c2:Q(.38,{hit:.16,go:3.6,r:2.4,arc:3.0,dm:26},[0,{ryw:-.5,cy:-.3}],[.08,{ryw:-1.2,cy:-.5,lfy:.15,lfx:.10,lfz:-.10,lfp:.5,hy:.8,lex:1.5,rex:1.5,laz:.4,raz:.4}],[.17,{ryw:-1.5,cy:-.4,ry:.0,rr:.34,sz:.16,lfy:.52,lfx:.32,lfz:.40,lfp:.3,lfw:-1.2,rfw:-1.4,hy:1.1,hz:-.2,lax:-.3,laz:.9,lex:.5,rax:.5,raz:.4,rex:1.4}],[.24,{ryw:-1.7,cy:-.4,ry:.0,rr:.34,sz:.16,lfy:.48,lfx:.10,lfz:.48,lfp:.3,lfw:-1.2,rfw:-1.5,hy:1.2,hz:-.2,lax:-.3,laz:.9,lex:.5,rax:.5,raz:.4,rex:1.4}],[.38,{ryw:-.6,lfy:.05}]),
  c3:Q(.52,{hit:.24,go:4.6,r:2.7,arc:6.3,dm:44,big:1,shots:6,spin:TAU},[0,{ry:-.10,lex:1.2,rex:1.2}],[.10,{ry:-.12,cx:.1,lax:.4,rax:.4,laz:.3,raz:.3,lex:1.6,rex:1.6,...FT(.05,.08,-.05,-.08)}],[.22,{ry:.03,lax:.6,rax:.6,laz:1.5,raz:1.5,lex:.05,rex:.05,lfy:.10,rfy:.30,rfz:.30,rfx:-.15,lfp:.5,rfp:.1}],[.38,{ry:.02,lax:.6,rax:.6,laz:1.5,raz:1.5,lex:.05,rex:.05,lfy:.06,rfy:.24,rfz:.24,rfx:-.18,lfp:.4,rfp:.1}],[.52,{ry:-.06}]),
  fin:Q(1.0,{hit:.50,go:0,fin:1,shots:2},[0,{lfy:.1,lfz:.1}],[.20,{rp:-.10,sx:-.1,lfy:.42,lfz:.36,lfp:-.4,lax:.4,rax:.4,lex:1.6,rex:1.6}],[.34,{rp:.05,sx:.12,cx:.12,hx:.25,lfy:.30,lfz:.32,lfp:-.1,ry:-.02,lax:1.45,rax:1.45,lay:-.25,ray:-.25,lex:.1,rex:.1}],[.72,{rp:.03,sx:.05,cx:.05,hx:.2,lfy:.30,lfz:.32,lfp:-.1,ry:-.02,lax:1.6,rax:1.6,lay:-.25,ray:-.25,lex:.4,rex:.4,lhx:.4,rhx:.4}],[1.0,{lex:1.5,rex:1.5}]),
  sp:Q(1.1,{wi:.06,wo:.2,spin:TAU*2,shots:1},[0,{laz:.8,raz:.8,lex:.8,rex:.8,ry:-.05}],[.2,{lax:.5,rax:.5,laz:1.5,raz:1.5,lex:.05,rex:.05,ry:.02,lfp:.4,rfp:.5,lfy:.06,rfy:.10,rfz:-.06}],[.95,{lax:.9,rax:.9,laz:1.4,raz:1.4,lex:.05,rex:.05,ry:.02,lfp:.4,rfp:.5,lfy:.06,rfy:.12,rfz:-.06}],[1.1,{}])});
 if(id=='vale')Object.assign(MV,valeMoves(Q,FT).main);
 Object.assign(MV,bladeMoves(id,Q,FT));
 const s={ph:0,m:null,t:0,last:mk({}),bl:0,nb:2,spin:0,mo:0,talk:0},key=(m,t)=>{const k=m.k;let i=0;while(i<k.length-2&&t>k[i+1][0])i++;const a=k[i],b=k[i+1],u=cl((t-a[0])/Math.max(.001,b[0]-a[0]),0,1),e=u*u*(3-2*u);return[a[1],b[1],e]};
 // a move with fl runs through its keys without stopping at each one, and starts from wherever he already is, so one cut becomes the next
 const flow=(p,m,t)=>{const k=m.k,n=k.length-1;let i=0;while(i<n-1&&t>k[i+1][0])i++;const T0=k[i][0],d=k[i+1][0]-T0,u=cl((t-T0)/d,0,1),u2=u*u,u3=u2*u,a=sm(0,m.wi,t),w=m.wo>.02?1-sm(m.d-m.wo,m.d,t):1,sl=(q,j)=>{// how fast this number is changing at key j. Flat where it turns back, so nothing overshoots
   if(j<=0||j>=n)return 0;const h0=k[j][0]-k[j-1][0],h1=k[j+1][0]-k[j][0],d0=(k[j][1][q]-k[j-1][1][q])/h0,d1=(k[j+1][1][q]-k[j][1][q])/h1;return d0*d1<=0?0:3*(h0+h1)/((2*h1+h0)/d0+(h1+2*h0)/d1)};
  for(const q in k[i][1]){const v=(2*u3-3*u2+1)*k[i][1][q]+(u3-2*u2+u)*d*sl(q,i)+(3*u2-2*u3)*k[i+1][1][q]+(u3-u2)*d*sl(q,i+1);p[q]=lp(p[q],lp(s.fr[q],v,a),w)}return w};
 return{MV,s,reset(){reset();pv=null;ju=9;ft={};fo={};for(const q of[W_,H_])q.x=q.z=q.vx=q.vz=0},
  hit(x,z,m){H_.vx+=x*m*13;H_.vz+=z*m*13},// knocked towards x,z in the world. m is about 1 for a heavy blow
  hop(n){ju=0;jn=n},cad:u=>GAIT(u,big).cad,play(n){s.m=MV[n];s.n=n;s.t=0;if(s.m&&s.m.fl)s.fr={...s.last};return s.m},stop(){s.m=null},
  step(dt,o){let p=base(o,dt);const own={};let w=0;s.spin=0;if(s.m){s.t+=dt;const m=s.m;if(s.t>=m.d&&!m.hold){s.m=null}else{const t=Math.min(s.t,m.d);if(m.fl){w=flow(p,m,t);for(const q of FEET)if(q in m.k[0][1])own[q]=w}else{const [A,B,e]=key(m,t);w=Math.min(sm(0,m.wi,t),m.wo>.02?1-sm(m.d-m.wo,m.d,t):1);const ks=new Set([...Object.keys(A),...Object.keys(B)]);for(const q of ks){const a=q in A?A[q]:p[q],b=q in B?B[q]:p[q];p[q]=lp(p[q],lp(a,b,e),w);own[q]=w}}if(m.spin)s.spin=m.spin*(m.sw?sm(...m.sw,t):sm(.08,.9,t/m.d))}}
   // steps are carried straight over, or the easing below would drag his feet along the ground
   for(const q of FEET){s.last[q]+=(ft[q]-(fo[q]||0))*(1-(own[q]||0));fo[q]=ft[q]}
   // ease between frames so nothing snaps
   const kk=1-Math.exp(-dt*(s.m?s.m.fl?90:34:20));for(const q of K){const d=p[q]-s.last[q];p[q]=s.last[q]+d*(s.m&&s.t<.02?.5:kk)}
   s.nb-=dt;if(s.nb<0){s.bl=1;s.nb=2+Math.random()*3}if(s.bl>0)s.bl=Math.max(0,s.bl-dt/.17);s.mo=damp(s.mo,s.talk>0?Math.max(0,S(o.t*13)*.6+S(o.t*8.3)*.5):0,20,dt);s.talk-=dt;M.U.bk.value=s.bl>0?S(PI*(1-s.bl)):0;M.U.mo.value=s.mo;
   Object.assign(s.last,p);p=weigh(p,o,dt);M.rg.solve(p,Math.min(dt,.05),p.vel||0);return p}}}
