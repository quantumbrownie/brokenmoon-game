// ---------- the Salvage Choir. They believe dead ships should stay dead, and they come up through the salt to say so.
// They attack in time, and always sing first. The tune is the warning: up, down, tolling, or one long note, each with its own answer.
// Beaten, they leave their kit and go back under. A cantor can also wake what the raiders left lying about (HUSK) as turrets, which fall when it does
const CQ={c:0x7a7166,d:0x4a4048,r:0x3b1c15,b:0x6b4a1f,g:0x2c5049,k:0x17131b,v:0x8a4dff,s:0xbdb7b8},CGL=[.95,.45,2.0];
{const d=(n,b)=>{PL.push(PT[n]={g:b.done(),n:0,i:Object.keys(PT).length})};
 // sailcloth: a turned shape, pushed into folds that open out towards the hem
 const cloth=(L,k,n=35)=>{const g=new T.LatheGeometry(L.map(([r,y])=>new T.Vector2(r,y)),n),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+k*Math.sin(Math.atan2(x,z)*7+y*.8)*cl(1.15-y/1.3,0,1);p.setXYZ(i,x*f,y,z*f*.86)}g.computeVertexNormals();return g};
 d('cco',Build().add(cloth([[.43,.02],[.36,.16],[.27,.55],[.205,.95],[.25,1.18],[.21,1.33],[.09,1.41]],.17),CQ.c,0).add(cloth([[.445,0],[.375,.17]],.17),CQ.r,0).add(cloth([[.385,.96],[.33,1.12],[.24,1.31],[.10,1.41]],.42),CQ.d,0).add(TO(.215,.026,6,18),CQ.k,0,0,.90,0,Math.PI/2,0,0,1,.88,1)
  .add(BX(.17,.24,.02,.1),CQ.d,0,.15,.56,.225,-.17,.52,.12).add(BX(.13,.17,.02,.1),CQ.g,0,-.18,.36,.255,-.20,-.56,-.2));
 // a cowl, and a ship's horn where the face would be
 d('chd',Build().add(SP(.20,14,10),CQ.d,0,0,.13,-.03,0,0,0,.92,1.08,1.05).add(new T.ConeGeometry(.12,.34,10),CQ.d,0,0,.25,-.17,-1.0).add(TO(.168,.024,6,18),CQ.r,0,0,.13,.085).add(CY(.165,.05,.24,16),CQ.b,0,0,.10,.20,Math.PI/2).add(TO(.163,.016,6,18),CQ.b,0,0,.10,.32).add(CY(.142,.142,.01,16),CQ.k,0,0,.10,.314,Math.PI/2).add(SP(.021,6,5),CQ.v,1,.07,.232,.135).add(SP(.021,6,5),CQ.v,1,-.07,.232,.135));
 d('cmo',Build().add(CY(.125,.125,.012,16),CQ.v,1,0,0,0,Math.PI/2));
 d('csl',Build().add(CY(.07,.118,.94,9),CQ.c,0,0,-.47,0).add(CY(.112,.124,.10,9),CQ.r,0,0,-.88,0).add(SP(.066,7,5),CQ.k,0,0,-.98,0));
 // what each of them carries
 {const b=Build().add(BX(.34,.42,.16,.3),CQ.g,0,0,1.08,-.27);[[-.12,.95],[0,1.2],[.12,.8]].forEach(([x,h])=>b.add(CY(.045,.045,h,9),CQ.b,0,x,1.0+h/2,-.36).add(CY(.05,.05,.05,9),CQ.k,0,x,1.0+h,-.36));d('cpi',b)}
 {const b=Build();for(const s of[1,-1])for(let i=0;i<3;i++)b.add(BX(.035,.62-.12*i,.09,.3),i?CQ.g:CQ.r,0,s*(.16+.10*i),1.34-.17*i,-.27-.04*i,-.55,0,s*-(.35+.28*i));d('cri',b)}
 {const b=Build().add(BX(.30,.36,.14,.3),CQ.r,0,0,1.10,-.27);for(let i=0;i<9;i++){const a=(i-4)*.27,h=.86-.045*Math.abs(i-4)*(i%2?1.5:1);b.add(CY(.036,.030,h,8),i%2?CQ.g:CQ.b,0,Math.sin(a)*(.26+h/2),1.16+Math.cos(a)*(.26+h/2),-.34,0,0,-a).add(CY(.041,.041,.045,8),CQ.k,0,Math.sin(a)*(.26+h),1.16+Math.cos(a)*(.26+h),-.34,0,0,-a)}d('cfa',b)}
 d('cyo',Build().add(BX(.09,.80,.09,.3),CQ.r,0,.44,1.42,-.30).add(BX(.09,.80,.09,.3),CQ.r,0,-.44,1.42,-.30).add(BX(1.04,.10,.12,.3),CQ.r,0,0,1.82,-.30).add(BX(.80,.12,.12,.3),CQ.k,0,0,1.06,-.26));
 d('cbe',Build().add(new T.LatheGeometry([[0,0],[.12,-.01],[.19,-.08],[.22,-.30],[.27,-.44],[.36,-.55],[.33,-.55]].map(([r,y])=>new T.Vector2(r,y)),18),CQ.b,0).add(TO(.23,.018,6,18),CQ.g,0,0,-.32,0,Math.PI/2).add(SP(.075,8,6),CQ.k,0,0,-.55,0));
 // hand tools, all pointing along +z from the grip
 d('chk',Build().add(CY(.021,.021,1.35,7),CQ.r,0,0,0,.25,Math.PI/2).add(TO(.17,.028,6,14,Math.PI*1.25),CQ.g,0,0,-.17,.94,0,Math.PI/2,0).add(CY(.035,.035,.10,8),CQ.b,0,0,0,.88,Math.PI/2));
 d('chn',Build().add(CY(.055,.026,1.0,10),CQ.b,0,0,0,.42,Math.PI/2).add(CY(.17,.055,.26,14),CQ.b,0,0,0,1.04,Math.PI/2).add(TO(.168,.016,6,16),CQ.g,0,0,0,1.17).add(CY(.13,.13,.02,14),CQ.v,.8,0,0,1.12,Math.PI/2).add(CY(.065,.065,.07,8),CQ.k,0,0,0,.30,Math.PI/2));
 d('can',Build().add(BX(.10,.10,1.55,.3),CQ.r,0,0,0,.45).add(BX(.72,.09,.09,.3),CQ.k,0,0,0,-.10).add(TO(.46,.065,7,16,Math.PI),CQ.r,0,0,0,.86,Math.PI/2,0,0).add(new T.ConeGeometry(.13,.30,6),CQ.k,0,.47,0,.84,-Math.PI/2).add(new T.ConeGeometry(.13,.30,6),CQ.k,0,-.47,0,.84,-Math.PI/2).add(TO(.10,.025,6,12),CQ.b,0,0,0,-.40));
 d('cst',Build().add(CY(.024,.030,1.9,8),CQ.r,0,0,0,0,Math.PI/2).add(TO(.13,.026,6,12,Math.PI),CQ.b,0,0,0,1.08,-Math.PI/2,0,0).add(CY(.026,.026,.46,8),CQ.b,0,.13,0,1.31,Math.PI/2).add(CY(.026,.026,.46,8),CQ.b,0,-.13,0,1.31,Math.PI/2).add(SP(.05,8,6),CQ.v,1,0,0,1.20));
 // salt thrown up from below, the heap a woken wreck stands in, and a shot
 {const b=Build();for(const[x,z,r,h,a,c]of[[0,0,.34,2.2,0,.03],[.42,.12,.24,1.45,.30,.2],[-.38,.22,.22,1.55,-.28,-.2],[.10,-.46,.24,1.30,.1,-.35],[-.22,-.34,.18,.95,-.35,-.3],[.30,.46,.17,.90,.25,.4]])b.add(new T.ConeGeometry(r,h,6),CQ.s,0,x,h/2-.1,z,c,0,-a);d('csp',b.add(TO(.62,.05,6,20),CQ.v,.8,0,.06,0,Math.PI/2))}
 d('ctb',Build().add(CY(.42,.80,.50,8),CQ.s,0,0,.18,0).add(BX(.24,1.0,.24,.3),CQ.r,0,0,.62,0,.06,.3,.05).add(BX(.62,.16,.20,.3),CQ.g,0,.12,.52,.16,.1,.5,.3).add(BX(.16,.70,.12,.3),CQ.r,0,-.30,.42,.10,.1,0,.55).add(TO(.22,.035,6,14),CQ.v,.7,0,1.06,0,Math.PI/2));
 d('cbo',Build().add(TO(.17,.045,7,18),CQ.v,1).add(SP(.07,8,6),CQ.s,1))}
// ch: one of theirs. v: who leads the singing. cy: how high its middle is
Object.assign(BOT,{cso:{n:'Soprano',hp:60,r:.42,h:1.6,sp:5.6,pts:80,ch:1,v:1,cy:1.15,s:1.02},cte:{n:'Tenor',hp:105,r:.46,h:1.7,sp:2.9,pts:110,ch:1,v:2,cy:1.2,s:1.12},cba:{n:'Bass',hp:330,r:.85,h:2.3,sp:2.2,pts:320,ch:1,v:3,cy:1.5,s:1.42,big:1},cca:{n:'Cantor',hp:230,r:.5,h:2.1,sp:3.1,pts:220,ch:1,v:4,cy:1.5,s:1.34},ctu:{n:'Woken wreck',hp:75,r:.6,h:1.5,sp:0,pts:60,ch:1,v:0,cy:1.15,s:1}});
const aimM=(A,D,s=1)=>{_z.copy(D).normalize();_x.set(0,1,0).cross(_z);if(_x.lengthSq()<1e-4)_x.set(1,0,0);_x.normalize();_y.crossVectors(_z,_x);const m=MX().makeBasis(_x.clone().multiplyScalar(s),_y.clone().multiplyScalar(s),_z.clone().multiplyScalar(s));m.setPosition(A);return m};
// with C given only the kit is handed over: the coat goes under with whoever is in it
function choirDraw(b,tm,C,fl=0){if(b.ph0==null)b.ph0=b.id*1.7;const P=C||put,ty=b.ty,s=b.d.s,up=b.up==null?1:b.up,R0=mat(b.x,b.y-(1-up)*(b.d.h+.5),b.z,0,b.yaw,0,s),w=(x,y,z,M=R0)=>V3(x,y,z).applyMatrix4(M),v=Math.hypot(b.vx,b.vz),k=cl(v/3,0,1),st=b.open>0?1:0,sg=st?0:b.sg||0;
 if(ty=='ctu'){P('ctb',mul(R0,mat(0,0,0,0,b.ph)),fl);const G_=mul(R0,mat(0,1.18,0,(b.gp||0)+.5*st+.35*(1-up),st*.5*Math.sin(tm*8)));P('tur',G_,fl);b.eye=w(0,0,1.25,G_);return}
 const wu=b.st=='wind'?sm(0,.45,b.t):0,sl=b.st=='slam'||b.st=='lunge'?1:0,big=ty=='cba',B=mul(R0,mat(0,.03+.03*Math.sin(tm*2.2+b.ph0)+(b.air||0),0,.13*k*(b.fw||1)+.22*st+.20*sl-.14*wu-.06*sg+b.tilt,0,.05*Math.sin(tm*2.7+b.ph0)*(1-k)-.10*cl((b.sv||0)/4,-1,1)+st*.12*Math.sin(tm*8)));
 if(!C)P('cco',big?mul(B,MX().makeScale(1.22,1,1.2)):ty=='cso'?mul(B,MX().makeScale(.88,1,.9)):B,fl);
 const H=mul(B,mat(0,1.36,.03,-.38*sg+.45*st-.25*wu+.05*Math.sin(tm*1.3+b.ph0),st*.4*Math.sin(tm*6)));P('chd',H,fl);b.eye=w(0,.10,.45,H);if(!C&&sg>.04)put('cmo',mul(H,mat(0,.10,.326,0,0,0,.35+.75*sg)),0);
 P(ty=='cso'?'cri':ty=='cte'?'cpi':ty=='cba'?'cyo':'cfa',B,fl);if(big)P('cbe',mul(B,mat(0,1.77,-.30,b.bs?.75*Math.sin(b.bs*9)*Math.min(1,b.bs):.06*Math.sin(tm*2))),fl);
 const dn=V3(0,-1,-.4),x=big?.34:.25,arm=(q,h)=>{if(C)return;const A=w(q*x,1.20,.02,B),K=ik(A,h,.34*s,.36*s,V3(q*.5,-.8,-.4).transformDirection(R0),V3());seg('csl',A,K,dn,s*(big?1.35:1),fl);seg('csl',K,h,dn,s*(big?1.15:.85),fl)},dr=(X,Y,Z_)=>V3(X,Y,Z_).transformDirection(B);
 if(ty=='cso'){const m=Math.max(wu,sl),h=w(lp(.34,.30,m),lp(.92,lp(1.42,1.02,sl),m),lp(.22,lp(-.12,.50,sl),m),B);P('chk',aimM(h,dr(.1,lp(.35,lp(.9,-.15,sl),m),lp(1,lp(-.3,1,sl),m)),s),fl);arm(1,h);arm(-1,w(-.32,.86+.35*sg,.18+.1*sg,B))}
 else if(ty=='cte'){const a=Math.max(b.aim||0,sg)*(1-st),h=w(.08,lp(.86,1.18,a),lp(.26,.34,a),B);P('chn',aimM(h,dr(lp(.35,0,a),lp(-.75,.02+.35*sg-(b.gp||0)*(1-sg),a),1),s),fl);arm(1,h);arm(-1,w(-.10,lp(.74,1.16,a),lp(.44,.56,a),B))}
 else if(big){const m=Math.max(wu,sl),h=w(.12,lp(.98,lp(1.72,.62,sl),m),lp(.40,lp(.02,.60,sl),m),B);P('can',aimM(h,dr(lp(.55,0,m),lp(.75,lp(.95,-.55,sl),m),lp(.45,lp(-.45,1,sl),m)),.9*s),fl);arm(1,h);arm(-1,w(-.06,lp(.86,lp(1.62,.60,sl),m),lp(.44,lp(.10,.48,sl),m),B))}
 else{const h=w(.42,1.02+.38*sg,.30,B);P('cst',aimM(h,dr(.05*Math.sin(tm*3)*sg,1,.10),s*.92),fl);arm(1,h);arm(-1,w(-.40-.06*sg,.90+.62*sg+.10*sg*Math.sin(tm*6),.28,B))}}
// ---- the songs. n: the tune. The shape of it is also drawn on screen, for anyone with the sound off
const SONGS={rise:{n:[62,65,67,69,74],tip:'Going up: salt bursts out under you. Keep moving'},fall:{n:[74,72,69,65,62],tip:'Coming down: they all fire together. Dash'},toll:{n:[62,50,62,50],tip:'Tolling: a ring spreads along the ground. Jump'},wake:{n:[57,57,57,57],tip:'One long note: a wreck wakes. Knock the cantor over'}};
const CS={k:null,ph:0,t:0,i:0,cd:3,lead:null,last:'',n:0,met:0,sp:[],wv:[],gone:[]},HUSK=[];
function choirReset(){Object.assign(CS,{k:null,ph:0,t:0,i:0,cd:1.5,lead:null,last:'',n:0,met:0});CS.sp.length=CS.wv.length=CS.gone.length=HUSK.length=0;songUI(null)}
const voices=()=>BOTS.filter(b=>b.d.ch&&b.d.v&&!b.dead&&b.st!='drop');
function songUI(k,i=-1){const e=$('sg');if(!e)return;if(!k){e.classList.remove('on');return}if(i<0){const N=SONGS[k].n,lo=Math.min(...N),hi=Math.max(...N),h=SV.sg||(SV.sg={});e.replaceChildren();const r=document.createElement('div');for(const n of N){const u=document.createElement('u');u.style.top=(hi>lo?(hi-n)/(hi-lo):.5)*26+'px';r.append(u)}e.append(r);h[k]=(h[k]||0)+1;if(h[k]<4){const p=document.createElement('p');p.textContent=SONGS[k].tip;e.append(p);save()}e.classList.remove('go');e.classList.add('on')}else{const u=e.querySelectorAll('u')[i];u&&u.classList.add('on')}}
function songStart(k){CS.k=CS.last=k;CS.ph=0;CS.t=0;CS.i=0;CS.n++;songUI(k)}
function songEnd(cd){CS.k=null;CS.cd=cd;songUI(null)}
function choirStep(dt){
 for(let i=CS.gone.length-1;i>=0;i--){const g=CS.gone[i];g.t+=dt;if(g.t>.95)CS.gone.splice(i,1)}
 // salt that's about to come up, and salt that has
 for(let i=CS.sp.length-1;i>=0;i--){const q=CS.sp[i],o=q.t;q.t+=dt;const y=hgt(q.x,q.z);if(q.t<.72){if((q.r-=dt)<0){q.r=.13;FXs.ring(q.x,y+.10,q.z,1.5,1.35,.22,[1.5,.6,3])}if(Math.random()<dt*24)FXs.dust(q.x+rnd(-.8,.8),y,q.z+rnd(-.8,.8),1,.6)}else if(o<.72){SN.at({x:q.x,y,z:q.z}).spike();FXs.dust(q.x,y,q.z,14,3.4);FXs.burst(q.x,y+.3,q.z,14,7,[1.2,1.1,1.2],.07,.5);if(rip(q.x,q.z,1.2))FXs.splash(q.x,0,q.z,16);G.shake=Math.max(G.shake,.3);if(Math.hypot(q.x-P.p.x,q.z-P.p.z)<1.5&&P.p.y-y<1.7){if(P.dash>0)perfect();else hurtMe(15,V3(q.x+.01,0,q.z),{kb:6})}}if(q.t>2)CS.sp.splice(i,1)}
 // rings along the ground
 for(let i=CS.wv.length-1;i>=0;i--){const q=CS.wv[i];q.t+=dt;const e=q.t/1.6,R_=lp(.5,20,1-Math.pow(1-cl(e,0,1),2.4)),d=Math.hypot(q.x-P.p.x,q.z-P.p.z);if(!q.h&&e<.8&&Math.abs(d-R_)<.75&&P.p.y-hgt(P.p.x,P.p.z)<.45){q.h=1;if(P.dash>0)perfect();else hurtMe(14,V3(q.x,0,q.z),{kb:7})}if(e>1)CS.wv.splice(i,1)}
 const V=voices(),can=V.filter(b=>!b.open);for(const b of V)b.sg=damp(b.sg||0,CS.k&&!CS.ph&&!b.open?.55+.45*Math.sin(Math.min(1,CS.nt/.3)*Math.PI):0,14,dt);
 for(const b of BOTS)if(b.bs)b.bs=Math.max(0,b.bs-dt);
 // woken wrecks only stand while there's a cantor to hold them up
 if(!V.some(b=>b.ty=='cca'))for(const b of[...BOTS])if(b.ty=='ctu'&&!b.dead&&(b.fa=(b.fa||0)+dt)>.5+b.id%3*.25)killBot(b,{id:'cantor'});
 if(!V.length){if(CS.k)songEnd(1);CS.cd=1.5;return}if(!CS.met){CS.met=1;say('Saffi',ONE?'That singing is the Salvage Choir. They\'re here for Iko\'s gun, and you\'ve been making a racket.':'That singing is the Salvage Choir. They think dead ships should stay dead, and you\'ve been making a racket.');say('Finch','Listen to the tune. It tells you what\'s coming.')}
 if(G.st!='play')return;const S=SONGS[CS.k];
 if(!S){CS.cd-=dt;if(CS.cd<0&&can.length){const L=['rise','fall'],ld=can.reduce((a,b)=>b.d.v>a.d.v?b:a);if(ld.d.v>2&&CS.n>1)L.push('toll');if(ld.d.v==4&&CS.n>0&&BOTS.filter(b=>b.ty=='ctu').length<2&&huskNear())L.push('wake','wake');const c=CS.n<2?[L[CS.n]]:L.filter(k=>k!=CS.last);CS.lead=ld;songStart(c[Math.random()*c.length|0])}return}
 CS.t+=dt;CS.nt=(CS.nt||0)+dt;const ld=CS.lead;
 if(!CS.ph){// still singing. Knock over whoever's leading and nobody knows where they were up to
  if(ld.dead||ld.open>0){SN.at(ld).offkey();style('offkey',75,'Off key');for(const b of V)b.cd=Math.max(b.cd,1.4);songEnd(2.8);return}
  const g=ld.d.v==4?.34:.40;while(CS.i<S.n.length&&CS.t>CS.i*g){SN.at(ld).sing(S.n[CS.i],CS.k=='wake'?g*1.15:g*.95,Math.min(4,V.length),CS.k);songUI(CS.k,CS.i);CS.i++;CS.nt=0;for(const b of V)if(b.eye&&!b.open)FXs.ring(b.eye.x,b.eye.y,b.eye.z,.1,.55,.35,CGL,Math.sin(b.yaw),.3,Math.cos(b.yaw))}
  if(CS.t>S.n.length*g+.22){CS.ph=1;CS.t=0;CS.i=0;const e=$('sg');e&&e.classList.add('go')}return}
 const at=(k,g)=>CS.t>k*g&&CS.i==k&&(CS.i++,true);let end=0;
 if(CS.k=='rise'){const n=4+SV.diff;if(CS.i<n&&at(CS.i,.46)){const x=P.p.x+P.v.x*.42,z=P.p.z+P.v.z*.42;CS.sp.push({x,z,t:0,r:0})}end=n*.46+.5}
 else if(CS.k=='fall'){if(CS.i<3&&at(CS.i,.62)){let n=0;for(const b of BOTS)if(b.d.ch&&b.eye&&!b.open&&b.st!='drop'&&n<7){n++;t2.copy(P.p).y+=1.1;t2.x+=P.v.x*.2;t2.z+=P.v.z*.2;bolt(b,b.eye,t2,15.5,7,{sp:n>1?.05:.01,r:.18,s:1.25,n:'cbo'})}if(n)SN.blare()}end=1.9}
 else if(CS.k=='toll'){if(CS.i<2&&at(CS.i,.85)){const L=can.filter(b=>b.ty=='cba'),b=L.length?L[CS.i%L.length]:ld;if(!b.dead){b.bs=1.4;SN.at(b).toll();CS.wv.push({x:b.x,z:b.z,t:0});FXs.ring(b.x,hgt(b.x,b.z)+.14,b.z,.5,20,1.6,[2.0,.8,3.6]);FXs.dust(b.x,b.y,b.z,10,4);if(rip(b.x,b.z,1.6))FXs.splash(b.x,0,b.z,14);G.shake=Math.max(G.shake,.35)}}end=2.2}
 else{if(CS.i<1){CS.i=1;const n=1+(can.length<3?1:0);for(let i=0;i<n;i++){const h=huskNear();if(!h)break;HUSK.splice(HUSK.indexOf(h),1);const b=spawn('ctu',h.x,h.z,{up:0,dl:0,pods:0});b.hx=h.x;b.hz=h.z;b.cd=1.2;b.up=0;b.fy=2}}end=1}
 if(CS.t>end)songEnd(rnd(2.8,4)-(ld.d.v==4?.6:0))}
const huskNear=()=>{let h=null,m=26;for(const q of HUSK){const d=Math.hypot(q.x-P.p.x,q.z-P.p.z);if(d>3&&d<m){m=d;h=q}}return h};
// up through the salt
function choirRise(b,dt){if(b.dl>0){b.dl-=dt;b.up=0;b.fy=30;return}if(!b.up){SN.at(b).surface();FXs.ring(b.x,b.y+.12,b.z,.3,2.2,.7,CGL);if(rip(b.x,b.z,1.2))FXs.splash(b.x,0,b.z,12)}b.up=Math.min(1,(b.up||0)+dt/(b.d.v?1.05:1.7));b.fy=b.up<.45?2:0;if(Math.random()<dt*26)FXs.dust(b.x+rnd(-.5,.5),b.y,b.z+rnd(-.5,.5),2,1.4);if(b.up>=1){b.st='go';b.t=0;b.fy=0;b.cd=rnd(1,2.4)}}
// what one of them does between songs. Returns which way to go, how fast, and where to look
const CM={x:0,z:0,s:0,f:0};
function choirMind(b,dt,D,ta,tk){let gx=0,gz=0,s=b.d.sp,f=ta;const sing=CS.k&&!CS.ph,ty=b.ty,orb=(R_,k)=>{gx=Math.sin(ta)*cl((D-R_)*.35,-1,1)+Math.cos(ta)*b.side*k;gz=Math.cos(ta)*cl((D-R_)*.35,-1,1)-Math.sin(ta)*b.side*k;if(Math.random()<dt*.35)b.side*=-1};b.gp=Math.atan2(P.p.y+1.1-(b.y+b.d.cy+.3),D);
 if(ty=='ctu'){b.kx=b.kz=0;b.x=b.hx;b.z=b.hz;b.gp=-b.gp;if(b.cd<0&&D<32){t1.set(b.x,b.y+1.3,b.z);t2.copy(P.p).y+=1.1;if(!block(t1,t2)){b.st='shoot';b.t=0;b.sh=0;b.cd=9;SN.at(b).warn('shot')}else b.cd=.6}if(b.st=='shoot'){if(b.t<.6)b.fl=Math.max(b.fl,.25*(.5+.5*Math.sin(b.t*40)));else if(b.t>.6+b.sh*.22){b.sh++;t2.copy(P.p).y+=1.1;b.eye&&bolt(b,b.eye,t2,16,7,{sp:.02,n:'cbo'});b.tilt=-.15}if(b.sh>=2){b.st='go';b.cd=rnd(2.6,3.8)}}}
 else if(ty=='cso'){if(b.st=='go'){if(sing){orb(6,.3);s*=.3}else{const R_=3.8;if(D>R_){const a=ta+Math.sin(b.ph*.3+b.id*2.1)*.6*(D>6?1:.3);gx=Math.sin(a);gz=Math.cos(a)}else orb(3.8,.7);if(D<5&&b.cd<0&&tk[0]<2+SV.diff){b.st='wind';b.t=0;tk[0]++;SN.at(b).warn('hit')}}}else if(b.st=='wind'){s=0;if(b.t>.56){b.st='lunge';b.t=0;b.hitd=0;b.mx_=Math.sin(ta)*Math.min(13,D*2.4+3);b.mz_=Math.cos(ta)*Math.min(13,D*2.4+3);SN.at(b).swing(0)}}else if(b.st=='lunge'){s=0;b.air=Math.sin(Math.PI*cl(b.t/.42,0,1))*.35;b.x+=b.mx_*dt;b.z+=b.mz_*dt;f=Math.atan2(b.mx_,b.mz_);if(!b.hitd&&D<1.35&&P.p.y-b.y<1.8){b.hitd=1;hurtMe(12,b,{kb:5})}if(b.t>.42){b.st='go';b.air=0;b.cd=rnd(1.8,3.2);b.side*=-1}}}
 else if(ty=='cte'){orb(b.rg||(b.rg=rnd(8,13)),.5);if(sing)s*=.25;b.aim=damp(b.aim||0,b.st=='shoot'||D<24?1:0,4,dt);if(b.st=='go'&&!CS.k&&b.cd<0&&D<30&&tk[1]<2+SV.diff){t1.set(b.x,b.y+1.5,b.z);t2.copy(P.p).y+=1.1;if(!block(t1,t2)){b.st='shoot';b.t=0;b.sh=0;tk[1]++;SN.at(b).warn('shot')}else b.cd=.5}if(b.st=='shoot'){s*=.2;if(b.t>.65){t2.copy(P.p).y+=1.1;t2.x+=P.v.x*.2;t2.z+=P.v.z*.2;b.eye&&bolt(b,b.eye,t2,17,9,{r:.2,s:1.4,n:'cbo'});b.tilt=-.2;b.st='go';b.cd=rnd(2.4,4)}}}
 else if(ty=='cba'){if(b.st=='go'){if(D>2.9){gx=Math.sin(ta);gz=Math.cos(ta);if(sing)s*=.25}else if(!sing&&b.cd<0&&tk[0]<3){b.st='wind';b.t=0;tk[0]++;SN.at(b).warn('hit')}}else if(b.st=='wind'){s=.3;gx=Math.sin(ta);gz=Math.cos(ta);if(b.t>.85){b.st='slam';b.t=0;b.hitd=0;SN.at(b).swing(1)}}else if(b.st=='slam'){s=0;f=b.yaw;if(!b.hitd&&b.t>.10){b.hitd=1;const x=b.x+Math.sin(b.yaw)*2,z=b.z+Math.cos(b.yaw)*2;FXs.ring(x,b.y+.12,z,.4,4.2,.45,[2,.8,3.4]);FXs.dust(x,b.y,z,16,5);if(rip(x,z,1.2))FXs.splash(x,0,z,18);SN.at(b).stomp();G.shake=Math.max(G.shake,.5);if(Math.hypot(P.p.x-x,P.p.z-z)<2.9&&P.p.y-b.y<1.1)hurtMe(23,b,{kb:9})}if(b.t>.8){b.st='go';b.cd=rnd(1.5,2.6)}}}
 else{orb(15,.45);if(sing)s*=.15;if(D<9)s*=1.5}
 CM.x=gx;CM.z=gz;CM.s=s;CM.f=f;return CM}
// beaten: the horn goes one way, the coat goes down
function choirGone(b,c){CS.gone.push({b,t:0,y:b.y});FXs.dust(b.x,b.y,b.z,b.d.big?22:12,b.d.big?4:2.6);FXs.burst(c.x,c.y,c.z,b.d.big?36:20,b.d.big?8:6,[.9,.6,1.8],.08,.6);FXs.ring(c.x,b.y+.12,c.z,.3,b.d.big?5:2.8,.5,CGL);if(rip(b.x,b.z,1.4))FXs.splash(b.x,0,b.z,b.d.big?26:14);SN.at(b).gone(b.d.v);G.shake=Math.max(G.shake,b.d.big?.5:.2)}
const huskLeave=b=>{if(!PLACE.choir||b.d.fly||b.d.boss||b.d.ch)return;if(HUSK.length>7)HUSK.shift();HUSK.push({x:b.x,z:b.z,y:hgt(b.x,b.z),ty:b.ty,a:rnd(TAU),t:0})};
function choirShow(){for(const g of CS.gone){const k=sm(0,.95,g.t),b=g.b,R0=mat(b.x,g.y-1.5*k*b.d.s,b.z,.35*k,b.yaw+k*1.6,.2*k,b.d.s*(1-.25*k));put(b.ty=='ctu'?'ctb':'cco',R0,0)}
 for(const q of CS.sp)if(q.t>.72){const k=sm(.72,.80,q.t)*(1-sm(1.5,2,q.t));if(k>.02)put('csp',mul(mat(q.x,hgt(q.x,q.z)-.05,q.z,0,q.x*3),MX().makeScale(1,k,1)),0)}
 for(const h of HUSK){h.t=Math.min(1,h.t+.02);if(Math.hypot(h.x-CAM.position.x,h.z-CAM.position.z)>70)continue;const R0=mat(h.x,h.y-.5*(1-h.t),h.z,0,h.a),p=(n,...a)=>put(n,mul(R0,mat(...a)),0);if(h.ty=='bulk'){p('bto',0,.05,0,.5,0,.35);p('bfi',.95,.18,.3,.3,.4,.2);p('bpl',-.8,.08,.5,-1.4,.3,0)}else if(h.ty=='troo'){p('tor',0,.02,0,-.9,0,.5);p('limb',.5,.20,.1,.3,0,1.35);p('gun',-.45,.10,.2,.05,1.1,.4)}else{p('sk',0,.16,0,.35,0,.5);p('limb',.42,.14,.2,0,.5,1.4)}}}
