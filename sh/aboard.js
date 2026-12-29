// ---------------- the ship as home: you wake up aboard her, fly from the pilot's seat, and come back to the crew ----------------
// what the crew say when you're back aboard after each job. The last line is usually why the next one matters. Whoever you're playing never talks to themselves: says() hands their line to somebody else
const WAKE=[['moss','Morning. Well, it’s something. Soup’s on.'],['moss','Odell wants you up in the cockpit. He’s counting raiders again.']],SAID={
 'First contact':[['odell','Four of them, this close to home. They weren’t lost. They were looking for something.'],['moss','The soup convoy’s due through here in an hour. That’s what they were looking for.']],
 Convoy:[['moss','The soup’s safe. I’ve checked. Twice.'],['odell','One freighter broke off and came down on the Brine flats. Somebody has to walk out there, before the raiders do.']],
 'Brine flats':[['jun','They knew the route. All of it. Somebody’s passing them orders.'],['iko','Found it. Five relays, hidden inside the broken moon. I can’t reach them from here. You can.']],
 'Into the moon':[['iko','That’s all five. They can’t hear each other any more.'],['odell','Whoever owned them will send somebody to find out why. Two somebodies, by the look of this.']],
 'The Twins':[['finch','They drifted! Both of them! I’d like lessons.'],['odell','They weren’t on their own. There’s something very large behind them, and it’s slowing down.']],
 'The Leviathan':[['moss','Is everybody all right? Good. The kettle isn’t.'],['moss','It took a hit on that last pass. The part’s gone, and nobody’s made one for forty years.'],['finch','There’s a night market on Long Dusk. If anybody has one, they do.']],
 'Night market':[['moss','No part. But the lamp seller says there’s a pub with the same kettle.'],['saffi','There is. It’s falling into a star. We ought to hurry.'],['finch','Can we drop some post off on the way? It’s only five parcels.']],
 'Second Class Post':[['iko','While we’re stopping for things, there’s a scrapyard with a sale on.']],
 'Twenty Per Cent Off':[['jun','That gun you bought. It was tied down because it was on a grave.'],['iko','It was twenty per cent off.'],['jun','The Salvage Choir want it back. They’re waiting out on the salt.']],
 'Salt sea':[['saffi','Since we’ve stopped again, could somebody hold very still near a star for me?'],['moss','The kettle, Saffi.'],['saffi','It’s on the way. Everything’s on the way.']],
 'Strictly Looking':[['odell','Three letters came while you were out. All for Barty, and all of them are challenges.']],
 'An Affair of Honour':[['teo','I may have told some people we’d race them. Just one lap.'],['odell','The pub goes in at midnight.'],['teo','Then it’s a quick lap.']],
 'Just One Lap':[['moss','That’s her, up ahead. The Last Orders. Her lights are still on.'],['odell','And raiders all over her. Of course there are.']],
 'Last Orders':[['moss','Kettle’s on. Sit down, all of you.'],['odell','The regulars want a favour. There’s an old hauler that has to get past an angry star, and she’d like company.']],
 'The Long Haul':[['jun','Her captain’s seen the raiders’ courier. It carries every address they have.'],['saffi','Hold that thought. There’s a distress call from another big freighter, and nobody aboard will talk to me.']],
 'The Longer Haul':[['saffi','Everyone on that ship is alive. They’ve sent us a tomato.'],['teo','Lovely. Now, the courier. Somebody has to catch something fast, in a ring system? Oh no. How awful.']],
 'Ring Runner':[['iko','I’ve opened the address book. First one on the list is a planet where it rains glass.'],['saffi','Sideways! It rains glass sideways. Also, I’ve lost six probes in there.']],
 'Glass Rain':[['saffi','Look at this. The probes saw raiders at an old glasshouse, loading up the machines.'],['odell','Nobody robs a greenhouse without a reason. Go and find it.']],
 Glasshouse:[['iko','They’ve turned those machines into drills. Big ones.'],['ishaan','Three of them are in one planet. I’m told that’s bad for planets.']],
 'Fault Line':[['iko','She’ll hold. But the metal they dug out isn’t there any more.'],['jun','It went to be melted down. I know where. Bring a hat.']],
 Slag:[['odell','All that metal. What for?'],['iko','Something huge. And now they’re collecting balloons to lift it.'],['finch','The storm shelf’s held up by balloons. People live there!']],
 'Storm shelf':[['finch','They dropped everything and ran. They all ran the same way.'],['odell','That’s our way. They’ve found the Rookery.']],
 Uninvited:[['odell','Still here. All of us. I counted.'],['jun','They left in a hurry, and I followed one. I know where they keep the big one.'],['saffi','It’s next to a black hole. No, sorry. It’s carrying a black hole.']],
 Ultimatum:[['saffi','It ate itself! I got the whole thing on film.'],['moss','Everyone’s home. There’s soup.']]};
// ---- the real Longshore: four times the size of the one you fly, big enough for the rooms inside her. She stands on her own legs, with a ramp down to the floor. When she's the ship you fly she has the middle of the hangar; otherwise she waits at the back
const LSC=4,LSH={g:null,k:''},lsHas=()=>!isTown()&&!isRing()&&!isMant(),lsPad=()=>lsHas()&&SID=='longshore',lsAt=()=>[0,lsPad()?-3:-51],LSR=8.7;// LSR: how far behind her middle the foot of the ramp is
function lsBuild(){const own=SID=='longshore'&&COL,m=shipM('longshore',own||null),lit=hasLight(),p=m.geometry.attributes.position.array;lsRig(m,own||FLEET.list.find(s=>s.id=='longshore').c);let lo=0;for(let i=1;i<p.length;i+=3)lo=Math.min(lo,p[i]);const g=new T.Group(),H=2.95-lo*LSC;m.scale.setScalar(LSC);m.position.y=H;m.material.uniforms.ps.value=.55;g.add(m);
 // legs, ramp and lights, built full size. y 0 is the floor
 const k=new FLEET.Kit(),D='#2e3338',S_='#8d959c',Y='#c9962e',leg=(x,z,top,w)=>{k.C(w*1.5,w*1.8,.22,x,.11,z,D,0,24,0).C(w*1.1,w*1.35,.18,x,.30,z,S_,0,24,0).rod([x,.35,z],[x,1.7,z],w*.46,S_,0,14).rod([x,1.5,z],[x,top,z],w*.72,D,0,14).O(w*.74,.05,x,1.52,z,Y,0,PI/2,20,6);k.rod([x,1.75,z],[x,top-.2,z-1.5],w*.26,S_,0,10).rod([x+w*.62,.9,z+w*.3],[x+w*.62,2.1,z+w*.3],.05,'#b0713a',0,8);k.B(w*1.9,.5,w*2.6,x,top-.1,z,D)};
 for(const s of[-1,1]){leg(s*5.7,7.4,3.7,.62);leg(s*4.2,-13.4,5.0,.48)}
 // the ramp comes down towards the back, from a lit doorway in her belly
 const z0=1.6,z1=LSR-.9,y1=3.55,L=Math.hypot(z1-z0,y1),a=Math.atan2(y1,z1-z0),zm=(z0+z1)/2;k.B(2.5,.16,L,0,y1/2-.02,zm,'#59626b',0,a);for(let i=1;i<15;i++){const t=i/15;k.B(2.2,.05,.09,0,y1*(1-t)+.09,mix(z0,z1,t),S_,0,a)}
 for(const s of[-1,1]){k.B(.07,.10,L,s*1.27,y1/2+.10,zm,Y,0,a);k.rod([s*1.22,1.05,z1-.1],[s*1.22,y1+.6,z0+.7],.04,Y,0,8);for(let i=0;i<4;i++){const t=(i+.35)/4.4;k.rod([s*1.22,y1*t+.02,mix(z1,z0,t)],[s*1.22,y1*t+1.02,mix(z1,z0,t)],.03,S_,0,6)}for(let i=0;i<7;i++){const t=(i+.5)/7;k.S(.055,s*1.12,y1*(1-t)+.13,mix(z0,z1,t),'#ffd9a0',3,null,8)}k.B(.14,.6,2.3,s*1.4,y1+.05,z0-.3,D)}
 k.B(2.9,.5,.18,0,y1+.1,z0-1.5,D).B(2.6,.05,2.1,0,y1+.42,z0-.4,'#ffd9a0',1.7).B(2.9,.2,.2,0,y1+.28,z0+.95,Y);
 // soup crates by the foot of it, and a cable from the wall
 for(const[x,z,h,r]of[[2.9,LSR-1.1,.9,.1],[3.9,LSR-.5,.8,-.3],[3.0,LSR-.95,.62,.5]]){const y=h==.62?1.21:h/2;k.B(1,h,.9,x,y,z,'#8a6a3a',0,0,r).B(1.03,.08,.93,x,y+h*.3,z,D,0,0,r)}
 if(lit)storeOn(m.material);const d=new T.Mesh(k.done(),(lit?hullS:hull)(0,.55));d.frustumCulled=false;d.fla=1;g.add(d);
 // her name along both arms
 const c=document.createElement('canvas');c.width=1024;c.height=128;const q=c.getContext('2d');q.fillStyle='#e9e6da';q.font='700 104px Inter,system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('LONGSHORE',512,70,980);const t=new T.CanvasTexture(c);t.anisotropy=8;
 for(const v of[-1,1]){const n=new T.Mesh(new T.PlaneGeometry(4.6,.575),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,color:0xf2efe4}));n.position.set(v*1.335*LSC,.095*LSC,-17.7);n.rotation.y=v*(PI/2+.10);n.scale.setScalar(1/LSC);n.position.divideScalar(LSC);n.renderOrder=2;m.add(n)}
 g.sh=patches([[0,2,11,27,3.6,.62,0,.04],[0,-13,9,14,3,.5,0,.045]]);g.add(g.sh);LSH.y=H;LSH.m=m;LSH.d=d;LSH.g=g;LSH.k=SID+(own||'')}
// put her where she belongs in this Rookery. True if she's moved, because then the map of what's solid is out of date
function lsPut(){const on=lsHas(),k=SID+(SID=='longshore'&&COL||'');if(!on){if(LSH.g)LSH.g.visible=false;return}if(!LSH.g||LSH.k!=k&&(lsPad()||LSH.k.startsWith('longshore'))){if(LSH.g){LSH.g.parent&&LSH.g.parent.remove(LSH.g);LSH.d.geometry.dispose()}lsBuild()}const[x,z]=lsAt();LSH.g.visible=true;LSH.g.position.set(x,WKF,z);LSH.m.position.y=LSH.y;LSH.m.quaternion.set(0,0,0,1);LSH.d.position.y=0;LSH.d.visible=LSH.g.sh.visible=true;BAYG.add(LSH.g)}
// where she is, for the map of what's solid
const lsKey=()=>lsHas()?lsPad()?'pad':'back':'',lsSolid=ms=>{if(!lsHas()||!LSH.g)return;for(const m of[LSH.m,LSH.d]){m.updateMatrix();ms.push([m.geometry,new T.Matrix4().makeTranslation(LSH.g.position.x,WKF,LSH.g.position.z).multiply(m.matrix)])}};
// flying her out: the whole ship lifts, folds her legs and goes. Any other ship has to climb over her first
function lsFly(t){const D=me.z-HBP.z;if(lsPad()){LSH.g.position.z=lsAt()[1]+D;const u=ss(.05,1.1,t);LSH.m.position.y=LSH.y+u*1.6+(me.y-HBP.y-me.lo-1.4*u)*2;lsLive();LSH.d.position.y=u*2.4;LSH.d.visible=t<1.15;LSH.g.sh.visible=t<.5}else if(lsHas())me.y=HBP.y+me.lo+13*ss(.1,1.45,t)}
const lsHide=()=>{me.m.visible=!lsPad()};

// ---- going aboard. at: 'wake' on the stool with the soup on, 'seat' in the pilot's seat, 'galley' just inside, or exactly where spot() says you were. j is the job you've come back from
let ABD=0,ABL=null;const says_=L=>{RAD.clear();if(L)says(...L)},bodyIn=W=>new Promise(r=>{const e=performance.now()+8000,k=()=>WALK!=W||C3G[W.me]||performance.now()>e?r():setTimeout(k,60);k()});
const spot=()=>{const W=WALK;if(!W||W.climb||W.lift)return W&&GIN?GLS.deck?'seat':'galley':null;return{in:!!GIN,deck:GIN?GLS.deck:0,rook:SAVE.rook,pad:lsKey(),dk:W.dk,x:W.x,z:W.z,f:W.f,y:W.y,p:W.p,F:W.F,sit:W.sit?{...W.sit,on:null}:null}};
function aboard(at='galley',j){const S=typeof at=='object'&&at;if(ABD||G.go||RGF||LDF)return Promise.resolve();ABD=1;snd.init();const f=$('fade'),B=document.body,q=calm||window.__hold?0:420;f.style.opacity=1;const slow=setTimeout(()=>{f.textContent=at=='wake'?'Somebody’s making soup…':'Climbing aboard…'},1600);
 return new Promise(ok=>setTimeout(async()=>{let W=null;try{B.classList.add('abd');$('card').classList.add('off');$('hb').style.display='';if(G.mode!='home')home('home');G.res=null;if(!WALK)walkOn();else if(TAB!='walk')page('walk');W=WALK;W.mv_=1;const[x,z]=lsAt();if(lsHas())Object.assign(W,{x,z:z+LSR+1,f:WKF,sf:WKF,y:PI,F:0,dk:0});
   if(S&&!S.in){await bodyIn(W);if(WALK!=W)return;const ok=S.rook==SAVE.rook&&S.pad==lsKey()&&(S.sit||foot(S.x,S.z,S.f)!=null);if(ok)Object.assign(W,{x:S.x,z:S.z,f:S.f,sf:S.f,y:S.y,p:S.p,F:S.F,dk:S.dk,sit:S.sit})}
   else if(!GIN){await Promise.all([galLoad(),bodyIn(W)]);if(WALK!=W)return;galOn()}
   if(S&&S.in){if(GLS.ck&&GLS.deck!=S.deck)galDeck(S.deck);if(GLS.deck==S.deck)Object.assign(W,{x:S.x,z:S.z,y:S.y,p:S.p,F:S.F,sit:S.sit,cd:null,cs:null});G.fresh=1}
   if(at=='wake'){galSit(GLR.stools[2],[.62,-.20],PI/2,.64,-2.62,-.08);says_(WAKE)}else if(at=='seat'&&GLS.ck){if(!GLS.deck)galDeck(1);galPilot(0)}if(at!='wake'&&!S)says_(j&&(SAVE.all||(WAY[j.k+1]||0)==(nextJ()||0))&&SAID[j.n]);/* an old job flown again isn't news */
   if(at=='galley'){W.z-=1.5*GSC;W.cd=null;G.fresh=1}/* a few steps in from the hatch, so the view behind you has room */if(j||S||at=='wake')clearTimeout(wnote.h);W.near=0;page0Hint(at)
  }catch(e){console.error(e);if(W&&WALK==W)wnote('The hatch is stuck. Try again in a moment')}finally{clearTimeout(slow);if(W)W.mv_=0;ABD=0;B.classList.remove('abd');f.style.opacity=0;f.textContent='';ok()}},q))}
// sit: where the seat is, where you stand up again, which way you face, how high it is, and where you look
function galSit([x,z],[X,Z],F,h,y,p,o){const W=WALK,S=GSC;W.sit={x:X*S,z:Z*S,F,h:h*S,d:0,...o};W.x=x*S;W.z=z*S;W.y=y;W.p=p;W.vx=W.vz=0;G.fresh=1}
function galPilot(i){const[x,z]=COK.seats[i];galSit([x,z-.02],[x,-.35],PI,.49,i?-.38:.30,-.07,{pi:!i});if(i)wnote('Barty will want this back')}
// what you can do from the pilot's seat
const flyNow=()=>{const j=nextJ();return j?(j.p?'On foot: ':'Fly: ')+j.n:'Fly again'},seatDo=()=>WALK.sit&&WALK.sit.pi?[[flyNow(),goNext],['All jobs',()=>page('missions')]]:[];
const page0Hint=at=>{clearTimeout(page0Hint.t);if(at=='wake')page0Hint.t=setTimeout(()=>{if(WALK)wnote(wTouch()?'Left thumb moves, right thumb looks':'WASD to move, mouse to look, E to talk or use')},6500)};
// ---- a job on foot opens straight from the seat, with the reason you're going, and brings you back to the crew. The Hangar keeps the plain menu
let FJ=null;function footJob(p){const j=!GAL&&typeof p=='string'&&wayFoot(p);FJ=j?{j,in:FJI}:null;if(!j)return;const b=WAY[j.k-1],L=b&&SAID[b.n],l=L&&L[L.length-1];return{n:j.n,by:l?PIL.C[l[0]].n:'',t:l?l[1]:j.s}}
// two games at once is a lot for a phone, so while you're out there this one gives back the memory its pictures use. They load again by themselves when they're next drawn
function restPics(){if(ren.isGPU)return 0;const S=new Set(),see=v=>{if(!v)return;if(v.isTexture){if(!v.isRenderTargetTexture&&v.image)S.add(v)}else if(Array.isArray(v))v.forEach(see)},walk=o=>o&&o.traverse(m=>{for(const M of m.material?[].concat(m.material):[]){for(const k in M)if(M[k]&&M[k].isTexture)see(M[k]);for(const k in M.uniforms||{})see(M.uniforms[k].value)}});[SC,BAYG,GLS.g,GLS.eng&&GLS.eng.g,GLS.ck&&GLS.ck.g,...Object.values(C3G)].forEach(walk);S.forEach(t=>t.dispose());return S.size}
let FJI=0;{const D=dusk;dusk=p=>{if(G.go||RGF||LDF)return;FJI=!GAL||!!(WALK&&GIN);const f=$('fade');clearTimeout(dusk.t);dusk.t=setTimeout(()=>{if(LDF)f.textContent='On the way down…'},1600);D(p);restPics.t=setTimeout(()=>{if(LDF)restPics()},700)}}
{const D=duskOff;duskOff=why=>{const r=G.res,w=FJ,won=r&&r.dusk;FJ=null;$('fade').textContent='';if(!w||STUCK||!won&&!w.in){D(why);return}D();$('fade').style.opacity=1;aboard(won?'galley':'seat',won?w.j:null).then(()=>wnote(won?`${w.j.n}: ${r.score.toLocaleString('en')} points, ${r.scrap} scrap`:why||''))}}
// what the people aboard say first while you haven't flown yet
const tkFirst={moss:'The ladder’s at the front, past the table. Mind your head. Everybody forgets.',odell:'There you are. Four raiders by the broken moon. That’s your seat. The other one’s for show.'},tkOf=(id,L)=>!GAL&&!SAVE.all&&nextJ()==WAY[0]&&tkFirst[id]?[tkFirst[id],...L]:L;
// one line saying what's next, and, until you've flown once, a mark on the way there
function aim(){const o=$('wo'),m=$('wm');if(!o)return;const j=nextJ(),W=WALK,on=!GAL&&GIN&&j&&!(W.sit&&W.sit.pi)&&!W.climb,first=j==WAY[0]&&!SAVE.all,t=!on?'':GLS.deck?'Take the pilot’s seat':first?'Climb up to the cockpit':`Next: ${j.n}. The cockpit’s up the ladder`;if(o.textContent!=t){o.textContent=t;o.style.opacity=t?1:0}
 const v=on&&first&&!W.sit;if(v){const p=GLS.deck?[COK.seats[0][0],1.35,COK.seats[0][1]]:[GLR.up[0],1.75,GLR.up[1]],q=ABP.set(...p).multiplyScalar(GSC).add(HBP);q.y+=WKF;q.project(cam);let x=q.x,y=q.y;if(q.z>1){x=-x;y=-.9}const k=Math.max(1,Math.abs(x)/.86,Math.abs(y)/.72);m.style.transform=`translate(${(x/k*.5+.5)*innerWidth}px,${(.5-y/k*.5)*innerHeight}px)`}m.style.opacity=v?1:0}
const ABP=v3();
function abStep(){aim();if(RAD.cur!=ABL){ABL=RAD.cur;if(ABL){const L=ABL.id=='barty'?BLV:LIV[ABL.id];if(L)L.tk=Math.max(1.6,ABL.d-.6)}}}
{const W0=PAGES.walk;PAGES.walk=h=>{W0(h);const o=el('p','wo'),m=el('i','wm');o.id='wo';m.id='wm';h.append(o,m)}}
{const c=el('style');c.textContent='.abd #hm,.abd #nav{visibility:hidden}#fade{display:flex;align-items:center;justify-content:center;color:#cdd6e2;font-size:19px}#wo{position:absolute;left:max(16px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));min-height:44px;display:flex;align-items:center;margin:0;max-width:min(420px,calc(100vw - 200px));font-size:17px;line-height:1.2;font-weight:600;color:#ffd98a;text-shadow:0 1px 8px #000,0 0 2px #000;transition:opacity .4s;opacity:0}#wm{position:absolute;left:-9px;top:-9px;width:18px;height:18px;opacity:0;transition:opacity .4s;pointer-events:none}#wm:before{content:"";display:block;width:14px;height:14px;margin:2px;background:#ffd98a;rotate:45deg;box-shadow:0 0 14px #ffb84a,0 0 0 2px #0a101caa}';document.head.append(c)}
if(!GAL)setTimeout(()=>{galLoad().catch(()=>{});crewIn(wlegs())},900);
// ---- the title: one button. Home is a tap on Menu away once you're aboard
if(!GAL){const j=nextJ(),on=SAVE.all||WAY.some(jPast);$('t').textContent='Raiders have moved into the wreck of a moon. You have an old ship, good company and a pot of soup.';$('go').textContent=on?'Carry on':'Start';if(on&&j&&!SAVE.all)$('t').textContent=`Next: ${j.n}. Everyone’s aboard.`;$('hb').style.display='none'}
