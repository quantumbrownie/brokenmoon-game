// ---------------- the story: one order for every job, and what each one opens ----------------
// n is a mission's name. p is a Long Dusk place, fought on foot. u is what comes into the hangar once it's done. The missions page, home, the star map and the ship picker all read this list
const WAY=[
 {c:'The broken moon',n:'First contact'},
 {n:'Convoy',u:['tugger','errand']},
 {p:'dusk',n:'Brine flats',s:'One of the freighters came down here. So did the raiders'},
 {n:'Into the moon',u:['magpie']},
 {n:'The Twins',u:['trident']},
 {n:'The Leviathan',u:['halyard']},
 {c:'Last Orders',n:'Night market',p:'market',s:'Somebody here must sell parts for a kettle'},
 {n:'Second Class Post',u:['petrel']},
 {n:'Twenty Per Cent Off',u:['outrigger']},
 {p:'salt',n:'Salt sea',s:'Iko’s bargain came off a grave, and the Choir want it back'},
 {n:'Strictly Looking',u:['curlew']},
 {n:'An Affair of Honour',u:['basilica']},
 {n:'Just One Lap',u:['lancet']},
 {n:'Last Orders',u:['bowsprit']},
 {c:'The big plan',n:'The Long Haul',u:['gantry']},
 {p:'haul',n:'The Longer Haul',s:'A freighter the size of a town is calling for help. Nobody answers the radio'},
 {n:'Ring Runner',u:['undertow']},
 {n:'Glass Rain'},
 {p:'glass',n:'Glasshouse',s:'The raiders are carting off old machines. Find out why'},
 {n:'Fault Line',u:['slipway']},
 {n:'Slag'},
 {p:'storm',n:'Storm shelf',s:'Old decks, held up by balloons. The raiders want the balloons'},
 {n:'Uninvited'},
 {n:'Ultimatum',u:['manta','rookmant']}];
WAY.forEach((j,k)=>{j.k=k;j.i=j.p?-1:MS.findIndex(m=>m.n==j.n);if(!j.p&&j.i<0)console.error('No mission is called '+j.n)});
const FIRST=['longshore','kestrel','rookery'],XTRA={'The Long Night':'The Leviathan',Ringfall:'Just One Lap'},wayOf=n=>WAY.find(j=>j.n==n),wayAt=i=>WAY.find(j=>!j.p&&j.i==i),wayFoot=p=>WAY.find(j=>j.p==p);
const medals=i=>(i<SI?SAVE.md[i]:LO().md[i-SI])||[0,0,0],footBest=p=>['barty','moss','teo','vale'].reduce((a,h)=>Math.max(a,((LDB().best||{})[h+(p=='dusk'?'':'_'+p)]||{s:-1}).s),-1);
// a job is past once it's won, or once the story has been moved on without it. The first one that isn't is next. Everything past stays open
const jDone=j=>j.p?footBest(j.p)>=0:!!medals(j.i)[0],jPast=j=>jDone(j)||!!(SAVE.skip||{})[j.n],nextJ=()=>WAY.find(j=>!jPast(j)),jOpen=j=>!!SAVE.all||jPast(j)||j==nextJ(),afterJ=j=>{const m=WAY[j.k+1];return m&&jOpen(m)?m:nextJ()};
const xOpen=n=>!!SAVE.all||jPast(wayOf(XTRA[n]))||(n=='Ringfall'?RGB().best:SAVE.best)>0,feetOpen=()=>WAY.filter(j=>j.p&&jOpen(j)).map(j=>j.p);
function goJ(j){COVER=0;if(j.p)dusk(j.p);else if(j.i>=SI)storyGo(j.i-SI);else fly2(j.i)}
const goNext=()=>{const j=nextJ();j?goJ(j):fly2(0)};
// ---- ships. The one you were flying when the switch went off stays yours
const shipJ=id=>WAY.find(j=>(j.u||[]).includes(id));
shipOpen=id=>{const j=shipJ(id);return!!SAVE.all||FIRST.includes(id)||(SAVE.keep||[]).includes(id)||!!j&&jPast(j)};shipSeen=id=>shipOpen(id)||!!shipJ(id);shipWhy=id=>`Finish ${shipJ(id).n} first`;
const keepShips=()=>{SAVE.keep=[...new Set([...(SAVE.keep||[]),SID,SAVE.rook])]};
if(!SAVE.keep&&!SAVE.all&&!location.hash)setShip('longshore');/* a new game starts in the ship you wake up in */if(!SAVE.keep&&location.hash.slice(1)!=SID)keepShips();if(!FLEET.list.some(s=>s.id==SAVE.rook&&s.s=='rook')||!shipOpen(SAVE.rook))SAVE.rook='rookery';if(!shipOpen(SID))setShip('longshore');
const unlockBtn=()=>{const b=btn('Unlock everything: '+(SAVE.all?'on':'off'),()=>{if(SAVE.all)keepShips();SAVE.all=SAVE.all?0:1;save();page('home')},'link');b.setAttribute('aria-pressed',!!SAVE.all);return b};
// ---- lose the next job three times and the story offers to move on
let STUCK=null;const lost=j=>{if(!j||SAVE.all||jPast(j))return false;const L=SAVE.lost||(SAVE.lost={});L[j.n]=(L[j.n]||0)+1;save();if(L[j.n]%3)return false;STUCK=j;return true};
stuck=()=>{if(!lost(wayAt(G.ms)))return false;const q=G.run_;setTimeout(()=>{if(q==G.run_)$('fade').style.opacity=1},1700);setTimeout(()=>{if(q!=G.run_)return;G.res=null;home('stuck');$('fade').style.opacity=0},2500);return true};
PAGES.stuck=h=>{const j=STUCK;if(!j){PAGES.home(h);return}h.classList.add('p-done');const b=el('div','box'),r=el('div','row');b.append(el('h2','',j.n),el('p','sub','This one’s putting up a fight. Have another go, or move the story on and come back to it whenever you like.'));r.append(btn('Try again',()=>goJ(j)),btn('Move the story on',()=>{(SAVE.skip||(SAVE.skip={}))[j.n]=1;save();page('home')},'q'));b.append(r);h.append(b)};
// ---- what a win brings
{const c0=clear;clear=function(){const j=G.mode=='play'&&wayAt(G.ms),nu=j&&(j.u||[]).filter(id=>!shipOpen(id)),nx=j&&Object.keys(XTRA).filter(n=>XTRA[n]==j.n&&!xOpen(n));c0();if(j&&G.res)Object.assign(G.res,{nu,nx})}}
{const D=PAGES.done;PAGES.done=h=>{D(h);const r=G.res,j=r&&!r.night&&!r.ring&&(r.dusk?wayFoot(r.p):wayAt(r.i));if(!j)return;const w=h.querySelector('.row'),n=afterJ(j),L=btn('Look around',()=>page('home'),'q');if(!GAL){if(r.dusk)h.querySelector('h2').textContent=j.n;w.innerHTML='';w.append(btn('Back aboard',()=>aboard(j.p?'galley':'seat',j)));if(n)w.append(btn('Next: '+n.n,()=>goJ(n),'q'));else w.append(btn('Look around',()=>page('home'),'q'))}else if(r.dusk){h.querySelector('h2').textContent=j.n;w.firstChild.onclick=()=>goJ(j);w.lastChild.remove();if(n){w.firstChild.className='q';w.prepend(btn('Next: '+n.n,()=>goJ(n)))}w.append(L)}else{w.innerHTML='';w.append(n?btn('Next: '+n.n,()=>goJ(n)):btn('Put your feet up',()=>home('home')),L)}
 for(const n of r.nx||[])w.before(el('p','new',`New under Missions: ${n}.`));
 if((r.nu||[]).length){const N=r.nu.map(id=>FLEET.list.find(s=>s.id==id)),big=N.filter(s=>s.big).map(s=>s.n),t=N.filter(s=>!s.big).map(s=>s.n);w.before(el('p','new',(t.length?`New in the hangar: ${t.join(' and ')}.`:'')+(big.length?` New Rookery: ${big.join(' and ')}.`:'')))}}}
// ---- the missions page
PAGES.missions=h=>{const b=el('div','box wide');b.append(el('h2','','Missions'));h.append(b);const nx=nextJ();let g=null,now=null;
 const card=(ic,at,n,s,md,op,go)=>{const c=el('button','ms'),t=el('span','tx');t.append(el('em','at',at),el('b','',n),el('small','',s));if(md){const d=el('i','dots');d.setAttribute('aria-label',md.filter(Boolean).length+' of 3 medals');md.forEach(v=>d.append(el('u',v?'on':'')));t.append(d)}c.append(ico(ic),t);c.disabled=!op;if(!op)c.style.opacity=.5;c.onclick=go;g.append(c);return c},where=n=>{const p=PLACES.find(p=>p.ms.includes(n));return p?p.n:''};
 for(const j of WAY){if(j.c){const L=WAY.slice(j.k,(WAY.slice(j.k+1).find(q=>q.c)||{k:99}).k),op=L.some(jOpen);g=sect(h,j.c);if(j.k<1)g.previousSibling.style.marginTop='4px';const say=!op?`Opens after ${WAY[j.k-1].n}.`:j.c=='Last Orders'?loDone()?'The pub is saved, and so is the kettle.':'The kettle’s broken. The only part that fits is in a pub that’s falling into a star.':'';if(say){const p=el('p','note',say);p.style.margin='0 0 14px';g.before(p)}g.shut=!op}
  if(g.shut)continue;const op=jOpen(j),M=MS[j.i],b_=j.p?footBest(j.p):0,sk=op&&!jDone(j)&&jPast(j);const c=card(picOf(j),(j.p?'On foot, ':'')+where(j.n),j.n,!op?`Finish ${WAY[j.k-1].n} first`:(b_>0?`Best: ${b_.toLocaleString('en')}`:j.s||M.s),j.p?null:medals(j.i),op,()=>goJ(j));if(sk)c.querySelector('.at').after(el('i','sk_','Skipped for now'));if(j==nx&&!SAVE.all){c.classList.add('nx');now=c}}
 b.append(el('p','note','Medals are for finishing, for not losing a ship, and for being quick.'));
 g=sect(h,'Extras');for(const n in XTRA){const R=n=='Ringfall',op=xOpen(n),s=RGB();card(R?12:4,where(n),n,!op?`Finish ${XTRA[n]} first`:R?s.best?`Arcade run. Best: ${s.best.toLocaleString('en')}`:'Arcade run through a giant planet’s rings':SAVE.best?`Best: wave ${SAVE.best}`:MS[NIGHT].s,R?s.md:null,op,()=>{COVER=0;R?ring():fly2(NIGHT)})}b.append(el('p','note','Ringfall gives one medal for each boss.'));
 if(now)requestAnimationFrame(()=>{const r=now.getBoundingClientRect();if(r.bottom>innerHeight)now.scrollIntoView({block:'center'})})};
{const c=el('style');c.textContent='#hm .ms.nx{box-shadow:inset 0 0 0 2px #ffd98a}#hm .new{margin:0 0 16px;font-size:18px;color:#ffd98a}#hm .ms .sk_{display:inline-block;font-style:normal;font-size:14px;line-height:1.3;padding:1px 8px;margin:2px 0;border:1px solid currentColor;border-radius:3px;opacity:.85}#hf:disabled{opacity:.55}#hl .lk{opacity:.5}#hm .lab.set{margin-top:20px}';document.head.append(c)}
