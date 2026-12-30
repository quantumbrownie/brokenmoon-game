// ---------- hand to hand: the second way to fight. Swap any time; guns stay exactly as they were ----------
// what each man's two ways are called, his combo, and his skill
const BL={
 barty:{gun:'Pistol',mel:'Sabre',ch:['c1','c2','c4','c5','c3'],sk:'Charge',cd:6,dive:1},
 moss:{gun:'Cannon',mel:'Spanner',ch:['c1','c2','c4','c3'],sk:'Magnet',cd:9,dive:1.35},
 teo:{gun:'Pistols',mel:'Boots',ch:['c1','c2','c4','c5','c3'],sk:'Updraft',cd:7,dive:1.1},
 vale:{gun:'Light',mel:'Hands',ch:['c1','c2','c4','c5','c3'],sk:'Foresight',cd:11,dive:1.15}},GUNCH=['c1','c2','c3'];
// extra moves. hs = several hits in one move, dms = what each does, nh = the skill does its own hitting. Q and FT come from ACTOR
const mirror=o=>{const r={};for(const k in o){const v=o[k];if(/^[lr](a|e|h|f)[xyzwp]$/.test(k)){const n=(k[0]=='l'?'r':'l')+k.slice(1);r[n]=/f[xw]$/.test(k)?-v:v}else r[k]=/^(ryw|rr|rx|rz|sy|sz|cy|cz|hy|hz)$/.test(k)?-v:v}return r};
function bladeMoves(id,Q,FT){
 if(id=='barty')return sabreMoves(Q);
 if(id=='moss'){const out={rax:.5,raz:1.45,ray:.1,rex:.05,rhx:-.1,lax:.1,laz:1.2,lex:.3,ry:-.07,cy:.25,hy:-.2,...FT(.10,-.06,-.10,.08)},up={sx:-.16,cx:-.22,hx:.1,ry:.03,rax:2.9,raz:.25,rex:.9,rhx:.2,lax:2.7,laz:.25,lex:1.0,lfp:.4,rfp:.4,lfx:.07,rfx:-.07,lfz:.08,rfz:-.10},dn={sx:.35,cx:.35,hx:-.2,rp:.30,ry:-.17,rax:1.2,raz:.05,ray:-.15,rex:.05,rhx:-.1,lax:1.0,laz:.1,lex:.6,...FT(.10,.16,-.10,-.18)};
  return{c4:Q(.54,{hit:.21,go:3.0,r:3.1,arc:2.6,dm:50,tr:1},[0,{ryw:-.4,cy:-.7,rax:.5,raz:1.2,ray:.7,rex:.3}],[.13,{ryw:-.6,cy:-.9,sz:.1,rax:.0,raz:1.0,ray:.9,rex:.5,hy:1.0,ry:-.10,...FT(.09,.18,-.09,-.20)}],[.25,{ryw:.45,cy:.7,sx:-.15,rax:2.3,raz:.5,ray:-.6,rex:.1,hy:-.4,ry:.0,rz:.05,lax:-.5,laz:.9,lex:.4,...FT(.09,-.10,-.08,.16),lfp:.3}],[.36,{ryw:.45,cy:.7,sx:-.15,rax:2.6,raz:.6,ray:-.6,rex:.3,hy:-.4,ry:.0,lax:-.5,laz:.9,lex:.4,...FT(.09,-.10,-.08,.16)}],[.54,{rax:1.6,raz:.6,rex:1.2}]),
   cH:Q(1.05,{hit:.28,hs:[.28,.50,.76],dms:[40,40,76],go:2.6,r:3.7,arc:6.3,dm:40,tr:1,big:1,spin:TAU*2,wi:.10},[0,{ryw:-.4,cy:-.6,rax:.4,raz:1.2,rex:.6}],[.16,out],[.80,out],[1.05,{rax:.6,raz:.4,rex:1.4}]),
   sk:Q(1.0,{hit:.56,nh:1,go:0,r:4,arc:6.3,dm:0,tr:1,wi:.08},[0,up],[.14,up],[.44,{...up,cx:-.28}],[.57,dn],[.80,dn],[1.0,{rax:.6,raz:.4,rex:1.4}]),
   pl:Q(.3,{tr:1,hold:1,wo:0},[0,{...up,lfy:.12,rfy:.08}],[.3,{...up,lfy:.16,rfy:.12,lfz:.05,rfz:-.14,lfp:.5,rfp:.9}]),
   pe:Q(.55,{wi:.02,wo:.22},[0,dn],[.32,dn],[.55,{}])}}
 if(id=='vale')return valeMoves(Q,FT).blade;
 const A={lax:.2,rax:-.4,lex:1.5,rex:1.2,laz:.5,raz:.6},c2=[[0,{ryw:-.5,cy:-.3}],[.07,{ryw:-1.2,cy:-.5,lfy:.15,lfx:.10,lfz:-.10,lfp:.5,hy:.8,lex:1.5,rex:1.5,laz:.4,raz:.4}],[.16,{ryw:-1.5,cy:-.4,rr:.34,sz:.16,lfy:.50,lfx:.32,lfz:.40,lfp:.3,lfw:-1.2,rfw:-1.4,hy:1.1,hz:-.2,lax:-.3,laz:.9,lex:.5,rax:.5,raz:.4,rex:1.4}],[.22,{ryw:-1.7,cy:-.4,rr:.34,sz:.16,lfy:.46,lfx:.10,lfz:.48,lfp:.3,lfw:-1.2,rfw:-1.5,hy:1.2,hz:-.2,lax:-.3,laz:.9,lex:.5,rax:.5,raz:.4,rex:1.4}],[.36,{ryw:-.6,lfy:.05}]].map(([t,o])=>[t,mirror(o)]);
 const wh={ry:.0,sz:-.12,lax:.6,rax:.6,laz:1.2,raz:1.2,lex:.5,rex:.5,rfy:.40,rfz:.34,rfx:-.24,rfp:.1,lfp:.4,lfy:.05};
 return{c4:Q(.36,{hit:.15,go:3.8,r:2.4,arc:3.0,dm:26},...c2),
  c5:Q(.48,{hit:.25,go:3.8,r:2.5,arc:2.2,dm:34},[0,{rfy:.12,rfz:.05}],[.14,{ryw:.3,rp:-.22,sx:-.14,rfy:.66,rfz:.38,rfp:-.3,lfw:.5,...A}],[.19,{ryw:.3,rp:-.22,sx:-.14,rfy:.68,rfz:.36,rfp:-.3,lfw:.5,...A}],[.26,{rp:.14,sx:.22,cx:.12,ry:-.10,rfy:.03,rfz:.36,rfp:-.1,lfz:-.12,lax:-.4,rax:-.4,laz:.6,raz:.6,lex:.6,rex:.6}],[.36,{rp:.12,sx:.18,cx:.1,ry:-.10,rfz:.34,lfz:-.12,laz:.5,raz:.5,lex:.8,rex:.8}],[.48,{}]),
  cH:Q(.82,{hit:.20,hs:[.20,.38,.58],dms:[26,26,50],go:4.4,r:2.8,arc:6.3,dm:26,big:1,spin:TAU*2},[0,{ry:-.08,lex:1.3,rex:1.3}],[.12,wh],[.62,wh],[.82,{ry:-.06}]),
  sk:Q(.70,{hit:.10,hs:[.10,.28,.46],dms:[34,34,44],go:1.5,r:3.4,arc:6.3,dm:34,big:1,spin:TAU*2},[0,{ry:-.14}],[.10,{...wh,rfy:.46}],[.52,{...wh,rfy:.46}],[.70,{}]),
  pl:Q(.3,{hold:1,wo:0,hit:9},[0,{lfy:.2,rfy:.1}],[.10,{rp:-.25,sx:.1,rfy:-.02,rfz:.16,rfp:-.5,lfy:.30,lfz:.14,lfp:.6,lax:-.6,rax:-.6,laz:.9,raz:.9,lex:.4,rex:.4}],[.3,{rp:-.25,sx:.1,rfy:-.02,rfz:.16,rfp:-.5,lfy:.30,lfz:.14,lfp:.6,lax:-.6,rax:-.6,laz:.9,raz:.9,lex:.4,rex:.4}]),
  pe:Q(.38,{wi:.01,wo:.2},[0,{ry:-.26,rp:.3,sx:.2,hx:-.2,lax:.9,laz:.1,lex:.1,rax:-.7,raz:.9,rex:.3,...FT(.05,-.16,-.10,.24),lfp:.9}],[.20,{ry:-.24,rp:.3,sx:.2,hx:-.2,lax:.9,laz:.1,lex:.1,rax:-.7,raz:.9,rex:.3,...FT(.05,-.16,-.10,.24),lfp:.9}],[.38,{}])}}
// Vale fights with open hands and wastes nothing: straight arms, a quiet head, and his weight behind each palm. VPL is a hand bent back so the palm faces front
const VPL=1.15;
function valeMoves(Q,FT){
 const wind={ryw:-.32,cy:-.50,rax:.35,raz:.22,rex:1.95,rhx:.3,hy:.65,lax:1.15,laz:.05,lex:.55,lhx:.5,ry:-.05,...FT(.06,.10,-.07,-.12)},out={ryw:.34,cy:.52,rax:1.42,raz:.04,rex:.04,rhx:VPL,hy:-.70,hx:-.05,ry:-.08,rp:.10,sx:.05,lax:-.25,laz:.28,lex:1.55,...FT(.05,-.16,-.06,.22),lfp:.5},M=k=>k.map(([t,o])=>[t,mirror(o)]),jab=[[0,{}],[.06,wind],[.13,out],[.22,out],[.34,{rax:.5,rex:1.2,lax:.4,lex:1.2}]],
  arms={lax:.75,rax:.75,laz:1.35,raz:1.35,lex:.05,rex:.05,lhx:.5,rhx:.5},pull={ry:-.12,rp:.10,sx:-.10,cx:-.10,lax:.55,rax:.55,laz:.30,raz:.30,lex:2.05,rex:2.05,lhx:.5,rhx:.5,...FT(.07,.02,-.07,-.18)},push={ry:-.12,rp:.20,sx:.12,cx:.06,hx:-.28,lax:1.38,rax:1.38,lay:-.12,ray:-.12,laz:.02,raz:.02,lex:.04,rex:.04,lhx:VPL,rhx:VPL,...FT(.08,.24,-.09,-.24),rfp:.5},
  high={sx:-.12,cx:-.14,ry:.02,lax:2.75,rax:2.75,laz:.20,raz:.20,lex:.35,rex:.35,hx:.05,...FT(.06,.04,-.06,-.08)},down={ry:-.24,rp:.34,sx:.22,cx:.18,hx:-.30,lax:.95,rax:.95,laz:.10,raz:.10,lex:.05,rex:.05,lhx:VPL,rhx:VPL,...FT(.10,.16,-.10,-.20),rfp:.7};
 return{main:{
  c1:Q(.34,{hit:.12,go:4.2,r:2.4,arc:1.9,dm:23,tr:1},...jab),c2:Q(.34,{hit:.12,go:4.0,r:2.4,arc:1.9,dm:23,tr:1},...M(jab)),
  c3:Q(.62,{hit:.27,go:4.6,r:3.0,arc:2.4,dm:64,big:1,tr:1},[0,{}],[.17,pull],[.26,push],[.44,push],[.62,{lax:.5,rax:.5,lex:1.1,rex:1.1}]),
  fin:Q(1.05,{hit:.54,go:0,fin:1,tr:1},[0,{}],[.26,{ryw:-.25,cy:-.35,rax:.5,raz:.3,rex:1.9,lax:.05,lex:.2,hy:.4,...FT(.05,.06,-.06,-.08)}],[.50,{ryw:.22,cy:.35,rax:1.55,raz:.02,rex:.12,rhx:VPL,hy:-.45,hx:.04,lax:.02,laz:.10,lex:.15,...FT(.05,-.08,-.05,.14)}],[.84,{ryw:.22,cy:.35,rax:1.50,raz:.02,rex:.18,rhx:VPL,hy:-.45,hx:.16,lax:.02,laz:.10,lex:.15,...FT(.05,-.08,-.05,.14)}],[1.05,{}]),// one hand laid on it, like checking for a fever
  sp:Q(1.35,{wi:.08,wo:.2},[0,{}],[.34,{ry:-.05,sx:.10,cx:.10,hx:.35,lax:.95,rax:.95,laz:.05,raz:.05,lex:1.75,rex:1.75}],[.50,{...arms,sx:-.12,cx:-.12,hx:-.28,ry:.02,lfp:.5,rfp:.6,lfy:.05,rfy:.09,rfz:-.05}],[1.10,{...arms,sx:-.12,cx:-.12,hx:-.28,ry:.02,lfp:.5,rfp:.6,lfy:.05,rfy:.09,rfz:-.05}],[1.35,{}])},
 blade:{
  c4:Q(.48,{hit:.22,go:3.6,r:2.7,arc:6.3,dm:32,tr:1,spin:TAU},[0,{}],[.10,{ry:-.10,cy:-.4,rax:.6,raz:.2,rex:1.7,lax:.6,laz:.2,lex:1.7}],[.20,{...arms,ry:-.05,cy:.3}],[.34,{...arms,ry:-.05,cy:.3}],[.48,{}]),
  c5:Q(.44,{hit:.19,go:3.8,r:2.5,arc:2.0,dm:36,tr:1},[0,{}],[.09,{ry:-.20,rp:.18,ryw:-.3,cy:-.4,rax:-.2,raz:.2,rex:.9,lax:.9,lex:1.0,...FT(.07,.12,-.07,-.14)}],[.19,{ry:.03,ryw:.30,cy:.42,sx:-.10,cx:-.10,hx:-.2,rax:2.15,raz:.02,rex:.22,rhx:VPL,lax:-.2,laz:.3,lex:1.3,...FT(.06,-.10,-.06,.16),lfp:.7}],[.30,{ry:.03,ryw:.30,cy:.42,sx:-.10,cx:-.10,hx:-.2,rax:2.15,raz:.02,rex:.22,rhx:VPL,lax:-.2,laz:.3,lex:1.3,...FT(.06,-.10,-.06,.16),lfp:.7}],[.44,{}]),
  cH:Q(.92,{hit:.24,hs:[.24,.52],dms:[34,72],go:3.0,r:3.6,arc:6.3,dm:34,big:1,tr:1},[0,{}],[.14,pull],[.24,push],[.34,high],[.44,high],[.53,down],[.72,down],[.92,{}]),
  sk:Q(.46,{hit:9,nh:1,go:0,r:1,arc:1,dm:0},[0,{}],[.14,{hx:.12,rax:1.55,ray:-.35,raz:.25,rex:2.15,lax:.05,lex:.15,ry:-.02}],[.32,{hx:.02,rax:1.55,ray:-.35,raz:.25,rex:2.15,lax:.05,lex:.15,ry:-.02}],[.46,{}]),// two fingers to his temple
  pl:Q(.3,{tr:1,hold:1,wo:0},[0,{...high,lfy:.12,rfy:.08}],[.3,{...high,lfy:.16,rfy:.12,lfz:.05,rfz:-.14,lfp:.5,rfp:.9}]),
  pe:Q(.46,{wi:.02,wo:.2},[0,down],[.26,down],[.46,{}])}}}
// ---- swapping ----
function bladeUI(){const b=BL[P.id];document.body.classList.toggle('blade',!!P.bl);$('swb').textContent=P.bl?b.gun:b.mel;$('skb').textContent=b.sk;$('stm').textContent=P.bl?b.mel:b.gun;$('skn').textContent=b.sk}
function swap(to){if(P.hp<=0||G.fi||P.spL||P.swc>0||to===P.bl)return;P.bl=P.bl?0:1;P.swc=.2;P.swT=1.8;P.twl=.42;P.q=0;P.cb=0;P.aim=P.aimT=0;P.tgt=null;P.cd=Math.max(P.cd,.12);SV.mode=P.bl?'blade':'gun';save();bladeUI();SN.swap(P.bl);const c=HCOL[P.id];FXs.ring(P.p.x,P.p.y+1,P.p.z,.2,1.3,.28,c,CAM.position.x-P.p.x,.2,CAM.position.z-P.p.z);if(P.bl&&(SV.blh=(SV.blh||0)+1)<=2){save();tip('bl')}}
function swapHit(){if(P.swT>0){P.swT=0;if(G.act)style('swp',34,'Quick change')}}
// who a blow would go to: nearest, favouring the way he's heading
function bladePick(w){P.tgt=near(8.5,w.lengthSq()>.05?Math.atan2(w.x,w.z):P.face);return P.tgt}
const nearGo=(t,r,h)=>cl((Math.hypot(t.p.x-P.p.x,t.p.z-P.p.z)-t.b.d.r*.7*(t.b.d.boss?.2:1)-r)/h,0,19);
const canAct=()=>P.hp>0&&!G.fi&&!P.spL&&!(P.mv&&P.mn=='pl');
// ---- hold for the heavy one ----
function heavy(){if(!canAct()||P.air>0||P.mn=='cH'&&P.mv)return;const w=wish(),t=near(6,w.lengthSq()>.05?Math.atan2(w.x,w.z):P.face),m=move('cH');P.dash=0;P.q=0;P.cb=0;P.cbT=0;P.aim=0;if(t)P.face=Math.atan2(t.p.x-P.p.x,t.p.z-P.p.z);else if(w.lengthSq()>.05)P.face=Math.atan2(w.x,w.z);P.go=t?nearGo(t,m.r*.5,m.hit):m.go;SN.swing(1);VO.say('effort',.9)}
// ---- hit it from the air: straight down ----
function dive(){const h=P.p.y-floorAt(P.p.x,P.p.z,P.p.y);move('pl');P.plh=h;P.vy=-9;P.inv=Math.max(P.inv,.25);P.q=0;P.dash=0;SN.swing(1);VO.say('effort',.8)}
function diveLand(){const k=BL[P.id].dive,m=Math.min(P.plh||1,6);P.mv=null;move('pe');P.inv=Math.max(P.inv,.2);slam(P.p.x+Math.sin(P.face)*.5,P.p.z+Math.cos(P.face)*.5,2.8+m*.3,(38+m*12)*k);G.hitst=.06;swapHit();if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){}}
// ---- each man's skill ----
function skill(){if(!P.bl){special();return}if(!canAct()||P.skc>0)return;const id=P.id,w=wish(),t=near(id=='barty'?11:9,w.lengthSq()>.05?Math.atan2(w.x,w.z):P.face);P.skc=BL[id].cd;P.q=0;P.dash=0;P.aim=0;P.cb=0;if(t)P.face=Math.atan2(t.p.x-P.p.x,t.p.z-P.p.z);else if(w.lengthSq()>.05)P.face=Math.atan2(w.x,w.z);const m=move('sk');P.sk={t:0,s:new Set(),hit:0};SN.swing(1);VO.say('effort',.8);G.shake=Math.max(G.shake,.15);
 if(id=='barty'){P.go=31;P.inv=Math.max(P.inv,.45);SN.dash()}
 else if(id=='moss'){P.go=0;P.inv=Math.max(P.inv,.3);SN.warn();P.sk.x=P.p.x+Math.sin(P.face)*2;P.sk.z=P.p.z+Math.cos(P.face)*2}
 else if(id=='vale'){// he has already seen the next three seconds, so everything else is slow
  P.go=0;G.slowT=Math.max(G.slowT,2.9);P.inv=Math.max(P.inv,.3);P.heat=0;P.over=0;SN.perfect();SN.slow(1);for(let i=0;i<3;i++)FXs.ring(P.p.x,P.p.y+.4+i*.6,P.p.z,.3,3.2+i,.55,HCOL.vale)}
 else{P.go=t?nearGo(t,1.2,.3)*.6:2;P.vy=10.5;P.air=Math.max(P.air,.01);P.jn=1;P.inv=Math.max(P.inv,.4);FXs.ring(P.p.x,P.p.y+.1,P.p.z,.3,3.6,.4,HCOL.teo);FXs.dust(P.p.x,P.p.y,P.p.z,14,4)}}
function bladeStep(dt,rd){P.swc-=rd;P.swT-=dt;P.skc=Math.max(0,P.skc-dt);P.bk=damp(P.bk,P.bl,P.bl?16:20,rd);
 // Barty's charge leaves the cuts hanging for a moment
 for(let i=P.cuts.length-1;i>=0;i--){const q=P.cuts[i];q.t-=dt;if(q.t<=0){P.cuts.splice(i,1);if(q.g.b.dead)continue;const c=q.g.b.d.boss?q.g.p:bc(q.g.b,V3()),n=V3(rnd(-1.6,1.6),rnd(.4,1.4),rnd(-1.6,1.6));FXs.tracer(t1.copy(c).add(n),t2.copy(c).sub(n),[2.2,1.8,1.2],.10,.22);FXs.burst(c.x,c.y,c.z,12,8,HCOL.barty,.08,.35);SN.cut(0);G.hitst=Math.max(G.hitst,.03);hurtBot({...q.g,p:c.clone()},46,{mel:1,id:'sk2',kb:3,big:1,pierce:1})}}
 if(!P.bl){P.sk=null;return}
 if(IN.hold){P.hT+=rd;if(P.hT>.30&&!P.hdn&&(!P.mv||/^c/.test(P.mn)&&P.mt>P.mv.hit+.03)){P.hdn=1;heavy()}}
 const S=P.sk,on_=P.mv&&P.mn=='sk';if(S&&!on_){P.sk=null}else if(S){S.t+=dt;const id=P.id;
  if(id=='barty'){if(S.t<.29){for(let i=0;i<2;i++)FXs.tracer(t1.copy(P.p).setY(P.p.y+rnd(.4,1.5)),t2.copy(P.p).addScaledVector(fwd(P.face,_y),-2.4).setY(t1.y),[1.3,.75,.35],.06,.25);for(const t of targets())if(t.part!='hull'&&!S.s.has(t.b)&&Math.hypot(t.p.x-P.p.x,t.p.z-P.p.z)<t.b.d.r*(t.b.d.boss?.4:1)+1.25&&t.p.y-P.p.y<4){S.s.add(t.b);swapHit();hurtBot(t,42,{mel:1,id:'sk',kb:2,big:1});P.cuts.push({g:t,t:.34+S.s.size*.05});G.hitst=.03;SN.hit(1.2);FXs.flash(t.p.x,t.p.y,t.p.z,.7,[2,1.6,1],.07)}}}
  else if(id=='moss'){if(S.t<.55){if(Math.random()<dt*26){const a=rnd(TAU),r=rnd(5,9);FXs.tracer(t1.set(S.x+Math.cos(a)*r,P.p.y+rnd(.3,2.4),S.z+Math.sin(a)*r),t2.set(S.x+Math.cos(a)*r*.6,P.p.y+1.4,S.z+Math.sin(a)*r*.6),[.4,1.3,.75],.05,.18)}
    for(const b of BOTS){if(b.d.boss||b.dead||b.st=='drop')continue;const X=S.x-b.x,Z_=S.z-b.z,l=Math.hypot(X,Z_);if(l>9.5)continue;const g=Math.min(Math.max(0,l-.9),(b.d.big?6:19)*dt);b.x+=X/(l||1)*g;b.z+=Z_/(l||1)*g;b.tilt=-.3;if(b.d.fly)b.hov=damp(b.hov,1.1,7,dt);if(!b.d.big&&!b.open){b.st='go';b.t=0;b.air=0;b.cd=Math.max(b.cd,.9)}}}
   else if(!S.hit){S.hit=1;swapHit();slam(S.x,S.z,4.8,84);SN.clang();FXs.burst(S.x,P.p.y+.3,S.z,34,10,HCOL.moss,.11,.6);G.hitst=.09}}}
 // on a phone the view drifts round to whoever he's hitting, unless the right thumb is on it
 if(TOUCH&&P.tgt&&P.mv&&IN.lk<=0){const t=P.tgt;P.yaw+=wrap(Math.atan2(t.p.x-P.p.x,t.p.z-P.p.z)-P.yaw)*(1-Math.exp(-dt*1.5))}}
// ---- a lesson that also reaches people who have played before ----
const TIP={bl:()=>TOUCH?'Tap Strike for a combo and hold it for a heavy hit. Jump, then Strike, to dive':'Click for a combo and hold for a heavy hit. Jump, then click, to dive. E is '+BL[P.id].sk,sw:()=>TOUCH?'New: tap '+BL[P.id].mel+' to swap to close combat, any time':'New: press R to swap to close combat, any time'};
function tip(k){const h=$('ht');h.textContent=TIP[k]();h.classList.add('on');hq=6}
function bladeHud(){const b=BL[P.id],k=1-P.skc/b.cd;if(!P.swTip&&!P.bl&&G.act&&G.time>(SV.hints>3?2.5:27)&&hq<0){P.swTip=1;if((SV.swh=(SV.swh||0)+1)<=3){save();tip('sw')}}$('skb').style.setProperty('--k',k);$('skb').classList.toggle('rdy',k>=1);$('skf').style.transform=`scaleX(${k})`;$('stn').classList.toggle('rdy',k>=1)}
