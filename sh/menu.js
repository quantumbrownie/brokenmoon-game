// ---------------- one menu, one pause menu and one settings page for the whole game. The Hangar keeps its own pages ----------------
if(!GAL){
const B=document.body,NV=$('nav'),TABS={home:'Aboard',missions:'Missions',map:'Map',ships:'Ships',crew:'Crew',workshop:'Workshop',settings:'Settings'};B.classList.add('one');
// ---- the menu opens over wherever you are and closes back to it. BACK: where that was, for the pages that have to leave the ship to draw something else
let BACK=null;keeps=t=>t!='ships'&&t in TABS;
{const b=el('button');b.dataset.t='settings';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.700"/><circle cx="8" cy="17" r="2.700"/></svg><span></span>';NV.querySelector('.sc').before(b);NV.setAttribute('aria-label','Menu');
 for(const q of NV.querySelectorAll('button')){const t=q.dataset.t;q.querySelector('span').textContent=TABS[t];q.setAttribute('aria-label',TABS[t]);q.onclick=()=>{snd.init();if(G.go||ABD)return;if(t=='ships'){page('');hangar()}else if(G.mode!='home')home(t);else page(t)}}
 const x=el('button','mx','✕');x.setAttribute('aria-label','Close the menu');x.onclick=()=>menuOff();NV.append(x)}
{const W0=walkOff;walkOff=function(){BACK=spot();W0()}}
{const P0=page;page=function(t){const W=WALK;if(W&&(ABD||W.mv_)&&t!='walk'&&keeps(t))return;const open=W&&!W.menu&&keeps(t);P0(t);B.dataset.tab=t;if(!WALK){if(keeps(t))NV.classList.remove('off');return}
 WALK.menu=keeps(t);WALK.near=0;NV.classList.toggle('off',!WALK.menu);if(open){if(document.pointerLockElement)document.exitPointerLock();Object.assign(W,{mv:null,lk:null,sx:0,sy:0,gx:0,gz:0});RAD.clear()}for(const k in key)key[k]=0}}
{const H=hangar;hangar=function(){H();B.dataset.tab='ships'}}
menuOff=()=>{if(ABD||G.go)return;if(!WALK){aboard(BACK||'galley');return}page('walk');clearTimeout(wnote.h);if(wlegs()!=WALK.me){wearAs();if(GIN){galFolk();WSP=galSpots()}}};
const bring=(t,why)=>aboard(t).then(()=>{if(why)wnote(why)});
// ---- the first page: where you are, what's next, and the short ways back to work
const where=()=>SAVE.at?`Parked at ${SAVE.at.pn||SAVE.at.n}, ${atLy(Math.hypot(SAVE.at.x,SAVE.at.y,SAVE.at.z))} light-years from Earth.`:loDone()?'Home, for now. The kettle’s on.':SAVE.all||LO().at||jPast(wayOf('The Leviathan'))?'Home, for now. The kettle’s broken.':'Home, for now. The soup’s on.';
PAGES.home=h=>{const b=el('div','box'),r=el('div','row'),j=nextJ(),W=WALK,inn=W?!!GIN:BACK&&(BACK.in||typeof BACK=='string'),pi=W?W.sit&&W.sit.pi:BACK&&BACK.sit&&BACK.sit.pi;b.append(el('h2','',inn?'Aboard':'The hangar'),el('p','sub',where()));
 if(j)b.append(el('p','lab','Next job'),el('p','nj',(j.p?'On foot: ':'')+j.n),el('p','sub',(j.s||MS[j.i].s||'').replace(/([^.?!])$/,'$1.')));
 r.append(btn('Carry on',()=>menuOff()));if(!pi)r.append(btn('Take the pilot’s seat',()=>bring('seat'),'q'));if(!inn)r.append(btn('Back aboard',()=>bring('galley'),'q'));b.append(r);h.append(b)};
// ---- settings: the same page from the menu, from a pause in space, on foot, and in Ringfall. Whatever's running is told straight away
const post=(k,d)=>{const f=LDF||RGF;if(f&&f.contentWindow)f.contentWindow.postMessage({one:k,...d},'*')},coarse=()=>matchMedia('(pointer:coarse)').matches;
autoFire=()=>LDB().auto==null?coarse():!!LDB().auto;
const quiet=v=>{SAVE.mute=v?1:0;save();snd.on=!v;if(snd.g)snd.g.gain.value=v?0:.5;$('mute').style.opacity=v?.45:1;post('set',{set:{mute:SAVE.mute}})};snd.on=!SAVE.mute;$('mute').style.opacity=SAVE.mute?.45:1;$('mute').onclick=()=>quiet(snd.on);
const foot_=(k,v)=>{LDB()[k]=v;save();if(k=='auto'&&G.mode=='play')inp.auto=!!v;post('set',{set:{[k]:v}})};
const seg=(name,L,get,set)=>{const d=el('div','sg');d.setAttribute('role','group');d.setAttribute('aria-label',name);const say=()=>[...d.children].forEach((b,i)=>b.setAttribute('aria-pressed',L[i][0]===get()));for(const[v,t]of L)d.append(btn(t,()=>{snd.init();set(v);say()}));say();return d},onoff=(n,get,set)=>seg(n,[[1,'On'],[0,'Off']],()=>get()?1:0,set);
function sets(h){const busy=LDF||RGF||G.mode=='play',row=(t,s,c)=>{const d=el('div','sr'),x=el('div','sl');x.append(el('b','',t));if(s)x.append(el('small','',s));d.append(x,c);h.append(d);return d};
 row('Sound','',onoff('Sound',()=>snd.on,v=>quiet(!v)));
 row('Music','In space and aboard.',seg('Music',[[0,'Changes as you go'],...Object.keys(MUS.TR).map(k=>[k,MUS.TR[k].n])],()=>SAVE.mus&&MUS.TR[SAVE.mus]?SAVE.mus:0,v=>{SAVE.mus=v;save()})).classList.add('wd');
 row('Tunes','Old ones are how they first were. Everything else you hear stays new.',seg('Tunes',[[0,'New'],[1,'Old']],()=>SAVE.oldTunes?1:0,v=>{SAVE.oldTunes=v;save();post('set',{set:{old:v}})}));
 row('Fights on foot','How hard they hit.',seg('Fights on foot',[[0,'Gentle'],[1,'Proper'],[2,'Rude']],()=>LDB().diff??1,v=>foot_('diff',v)));
 row('Auto fire','Guns fire when you’re on target.',onoff('Auto fire',autoFire,v=>foot_('auto',v)));
 const s=el('input');s.type='range';s.min=15;s.max=110;s.value=(LDB().sens||1)*50;s.setAttribute('aria-label','Look speed');s.oninput=()=>foot_('sens',s.value/50);row('Look speed','When you’re walking about.',s);
 row('Flip look','Up looks down.',onoff('Flip look',()=>LDB().inv,v=>foot_('inv',v)));
 const g=el('button'),q=el('div','sg'),two=[btn('On',()=>{if(!DRAW.used)g.onclick();gs()}),btn('Off',()=>{if(DRAW.used)g.onclick();gs()})],gs=()=>{const t=g.textContent,w=/^(on|off)$/.test(t);two.forEach((b,i)=>{b.hidden=!w;b.setAttribute('aria-pressed',(i==0)==!!DRAW.used)});g.hidden=w};DRAW.button(g,busy?'Leaves this job. Tap again':'',null,'');{const k=g.onclick;g.onclick=()=>{k();gs();setTimeout(gs,4100)}}q.setAttribute('role','group');q.setAttribute('aria-label','Better graphics');q.append(...two,g);gs();row('Better graphics','Can be slower on some devices. The game starts again when you change it.',q);
 if(!GAL)row('Progress',kpText(),el('span')).querySelector('small').className='kp';
 h.append(el('p','lab','For testing'));row('Unlock everything','Opens every job and ship. You keep all you’ve earned, on or off.',onoff('Unlock everything',()=>SAVE.all,v=>{if(!v&&SAVE.all)keepShips();SAVE.all=v;save()}));
 row('Test tools','On the ships page: the design classes, the archive, and jumping in and out.',onoff('Test tools',()=>SAVE.tools,v=>{SAVE.tools=v;save();tools()}))}
// ---- the test tools, put away unless they're asked for. Without them the ships come in three plain groups, and the archive only hides ships the story doesn't use
const mineOr=s=>s==ST||s==VS||s.id==SAVE.rook||FIRST.includes(s.id)||!!shipJ(s.id)||(SAVE.keep||[]).includes(s.id),plain=s=>ARC.has(s.id)&&!mineOr(s)?'':s.s=='rook'?'rook':s.big?'big':'ship';
{const g=(k,n)=>{const b=el('button','',n);b.dataset.s=k;b.onclick=()=>pickShip(FLEET.list.findIndex(q=>keyOf(q)==k));return b},c=$('hc');c.prepend(g('ship','Ships'));c.append(g('big','Big ships'))}
function tools(){tidy=SAVE.tools?null:plain;B.classList.toggle('plain',!SAVE.tools);filePanel('');jBack();arcRev++;chips()}tools();
PAGES.settings=h=>{const b=el('div','box wide'),l=el('div','sts');b.append(el('h2','','Settings'),l);sets(l);h.append(b)};
// ---- pause. PC: which game is paused, '' for this one
const PZ=$('pz'),PH_=$('ph'),hd=PZ.querySelector('h2'),nm=el('p','pn'),L=el('div','pl'),S=el('div','ps');let PC=null;
{const mk=(id,t,f)=>{const b=btn(t,f,'q');b.id=id;return b},pm=$('pmu');if(pm)pm.remove();$('pr').textContent='Carry on';$('pq').textContent='Back aboard';
 L.append($('pr'),mk('pck','Back to checkpoint',()=>off('back')),$('ps'),mk('pst','Settings',()=>show(1)),$('pp'),mk('pwh','Play as someone else',()=>off('who')),$('pq'));PZ.append(nm,L,S)}
function show(s){PZ.classList.toggle('set',!!s);hd.textContent=s?'Settings':'Paused';S.innerHTML='';if(s){const l=el('div','sts'),b=btn('Back',()=>{show(0);$('pst').focus({preventScroll:true})});b.className='bk';sets(l);S.append(l,b);l.scrollTop=0}}
const off=k=>{PZ.classList.add('off');B.classList.remove('over');PC=null;if(k)post(k);const f=LDF||RGF;if(f)f.focus()};
const open=k=>{PC=k;show(0);nm.textContent=k=='foot'?(WAY.find(j=>j.p==LDB().place)||{n:''}).n:k=='ring'?'Ringfall':MS[G.ms]?MS[G.ms].n:'';$('pck').hidden=$('pwh').hidden=k!='foot';B.classList.toggle('over',!!k);PZ.classList.remove('off');$('pr').focus({preventScroll:true})};
{const P0=pause;pause=function(v){P0(v);if(PAUSE)open('');else if(!v)PC=null}}
const own={};for(const i of['pr','ps','pp','pd'])own[i]=$(i).onclick;
$('pr').onclick=()=>PC?off('on'):own.pr();$('ps').onclick=()=>PC?off('over'):own.ps();
$('pp').onclick=()=>{if(!PC){own.pp();return}post('photo');PZ.classList.add('off');PH_.classList.remove('off');(LDF||RGF).focus()};
$('pd').onclick=()=>{if(!PC){own.pd();return}post('shot');PH_.classList.add('off');open(PC)};
$('pq').onclick=()=>{const k=PC;off();if(k=='foot')duskOff();else if(k=='ring')ringOff();else{pause(0);G.res=null;bring('seat')}};
addEventListener('message',e=>{const d=e.data;if(!d)return;if(LDF&&e.source===LDF.contentWindow&&d.longdusk=='pause')open('foot');else if(RGF&&e.source===RGF.contentWindow&&d.ringfall=='pause')open('ring')});
// Esc goes back one step, whatever's open
addEventListener('keydown',e=>{const p=e.key=='p'||e.key=='P';if(e.key!='Escape'&&!p||e.target.tagName=='INPUT'&&e.target.type!='range')return;let f=0;if(PC&&!PH_.classList.contains('off'))f=$('pd').onclick;else if(!PZ.classList.contains('off')){if(PZ.classList.contains('set'))f=()=>show(0);else if(PC)f=()=>off('on')}else if(!p&&(WALK?WALK.menu:!NV.classList.contains('off')&&(TAB=='ships'||keeps(TAB))))f=()=>menuOff();if(f){e.preventDefault();e.stopImmediatePropagation();f()}},true);
// ---- every way home is the way back aboard
{const R0=ringOff;ringOff=function(why){const r=G.res;if(r&&r.ring){R0(why);return}$('fade').style.opacity=1;R0();bring('seat',why)}}
{const K=PAGES.stuck;PAGES.stuck=h=>{K(h);const b=h.querySelectorAll('.row button')[1],f=b&&b.onclick;if(STUCK)b.onclick=()=>{f();bring('seat')}}}
{const D=PAGES.done;PAGES.done=h=>{D(h);for(const b of h.querySelectorAll('.row button')){if(/^(Look around|Put your feet up)$/.test(b.textContent)){b.textContent='Back aboard';b.onclick=()=>bring('seat')}else if(/^(Go again|Another night)$/.test(b.textContent))b.textContent='Start over'}}}
{const A=PAGES.arrive;PAGES.arrive=h=>{A(h);const b=h.querySelector('.row button');b.textContent='Back aboard';b.onclick=()=>bring(BACK||'galley')}}
{const R=PAGES.brief;PAGES.brief=h=>{R(h);const b=h.querySelectorAll('.row button')[1],n=h.querySelector('.row button');const fix=()=>{if(b.textContent=='Not now')b.onclick=()=>bring('seat')};fix();for(const q of[b,n]){q.addEventListener('click',fix)}}}
// ---- ships: looking is free, and the button makes one yours. The Rookeries are chosen here too
{const S0=showShip,f=$('hf');showShip=function(){S0();const s=VS,op=shipOpen(s.id),rk=s.s=='rook',mine=rk?SAVE.rook==s.id:MINE&&MINE[0]==s.id;f.style.display=s.big&&!rk&&op?'none':'';if(op)f.textContent=mine?'Carry on':rk?'Live here':'Fly this one';if(mine)$('ht').textContent=(rk?'Your home. ':'Your ship. ')+$('ht').textContent};
 f.onclick=()=>{const s=VS,rk=s.s=='rook';if(rk?SAVE.rook==s.id:MINE&&MINE[0]==s.id){menuOff();return}if(rk){SAVE.rook=s.id;save()}else setShip(s.id,VC_);snd.skill();showShip()}}
{const c=el('style');c.textContent=`
.one #nav{padding-right:max(14px,env(safe-area-inset-right));background:linear-gradient(#04070df5,#04070dc0)}.one #nav button span,.one #nav button:not([aria-current=true]) span{position:static;transform:none;opacity:1;padding:0;background:none;border:0;color:inherit;font-size:16px;display:inline}.one #nav .mx{margin-left:18px;font-size:21px;justify-content:center;color:#fff}
.one[data-tab=done] #nav,.one[data-tab=stuck] #nav,.one[data-tab=brief] #nav,.one[data-tab=arrive] #nav{display:none}.one:has(#nav:not(.off)):not([data-tab=done],[data-tab=stuck],[data-tab=brief],[data-tab=arrive]) #mute{display:none}
#hm.p-settings{background:#060a10d9}.one #hm.p-home{background:linear-gradient(90deg,#060a10d0,#060a1090 30%,#0000 62%)}#hm .nj{font-family:var(--h);font-size:30px;line-height:1.05;margin:0 0 6px;color:var(--am)}#hm.p-home .lab{margin-top:4px}
.sts{display:grid;max-width:760px}.sr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 24px;align-items:center;padding:11px 0;border-top:1px solid var(--ln)}.sr:first-child,.sts .lab+.sr{border-top:0}.sts .lab{margin:18px 0 0;font-size:17px;color:var(--am)}.plain :is(#hj,#ha2,#hm2,#hu,#hq,#hq2){display:none!important}.sl b{display:block;font-size:20px;font-weight:600;line-height:1.15}.sl small{display:block;font-size:15.5px;line-height:1.3;opacity:.78;margin-top:2px}.sr.wd{grid-template-columns:1fr}.sr input{width:min(280px,40vw);height:44px;margin:0;accent-color:var(--am);pointer-events:auto}
.sg{display:flex;gap:7px;flex-wrap:wrap}.sg button,#pz .sg button{--bg:var(--pn);--ck:8px;min-width:58px;min-height:44px;padding:0 14px;font-size:16px;font-weight:500;text-align:center;color:#cbd9e8;border:1px solid var(--ln);clip-path:polygon(var(--ck) 0,100% 0,100% calc(100% - var(--ck)),calc(100% - var(--ck)) 100%,0 100%,0 var(--ck));background:linear-gradient(135deg,var(--ln) calc(var(--ck)*.7071 + .6px),#0000 0) 0 0/50% 100% no-repeat,linear-gradient(-45deg,var(--ln) calc(var(--ck)*.7071 + .6px),#0000 0) 100% 0/50% 100% no-repeat,var(--bg);background-origin:border-box}.sg button[aria-pressed=true],#pz .sg button[aria-pressed=true]{--bg:#3a2a10;--ln:var(--am);color:var(--am);font-weight:600}.sg button[hidden]{display:none}.sg button::first-letter{text-transform:uppercase}
.one #pz{background:#060a10d0}.over #pz,.over #ph{z-index:25}#pz h2{margin:0}#pz .pn{margin:0 0 10px;font-size:20px;color:var(--am);font-weight:600}#pz .pl{display:grid;gap:9px;width:min(330px,100%)}#pz .pl button{width:100%}#pz .ps{display:none;width:min(760px,100%);min-height:0}#pz.set .pl,#pz.set .pn{display:none}#pz.set .ps{display:flex;flex-direction:column;flex:0 1 auto}#pz .ps .sts{overflow-y:auto;min-height:0;padding-right:4px;scrollbar-width:thin}#pz.set{justify-content:flex-start;padding-top:max(18px,env(safe-area-inset-top));padding-bottom:max(16px,env(safe-area-inset-bottom))}#pz.set h2{font-size:clamp(38px,4.6vw,62px)}#pz .bk{background:var(--am);color:#1b1003;margin-top:12px;flex:none;align-self:flex-start;min-width:150px;text-align:center;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}
@media(min-aspect-ratio:1/1) and (max-height:960px){.one #hq,.one #hq2{display:none}}@media(min-aspect-ratio:1/1) and (max-height:820px){.one #hg h2{font-size:42px}}@media(max-aspect-ratio:1/1) and (max-height:700px){.one #hq2{display:none}.one #hg h2{font-size:38px}.one #hd{font-size:15.5px;line-height:1.3;margin-bottom:8px}}
@media(max-width:1000px),(max-aspect-ratio:1/1){.one #nav{padding-left:4px;padding-right:4px;justify-content:space-between}.one #nav button{flex:1 1 auto;flex-direction:column;justify-content:center;gap:1px;padding:0 3px;min-width:38px}.one #nav svg{width:22px;height:22px}.one #nav button span,.one #nav button:not([aria-current=true]) span{font-size:12.5px;line-height:15px}.one #nav .mx{margin-left:0;flex:0 0 42px;font-size:20px}.one #nav .sc{display:none}}
@media(min-width:600px) and (max-width:1000px){.one #nav button span,.one #nav button:not([aria-current=true]) span{font-size:14.5px;line-height:17px}}
@media(max-width:600px){.sr{grid-template-columns:1fr;gap:8px;padding:12px 0}.sr input{width:100%}#pz{padding-left:20px;padding-right:20px}}
@media(max-aspect-ratio:1/1){.one #hm.p-home{background:linear-gradient(#0000 12%,#060a10b8 40%,#060a10ee 72%)}}
@media(max-aspect-ratio:1/1) and (min-width:600px){.one #hm.p-home{background:linear-gradient(#0000 40%,#060a10cc 66%,#060a10ee)}}
@media(max-height:480px){.one #hn,.one #ht{order:-2}.one #hk{order:-1;margin-bottom:12px}.one #hm.p-home h2{font-size:34px;margin:0}.one #hm.p-home .sub{margin:0 0 4px;font-size:16px}.one #hm.p-home .lab{margin:0;font-size:14px}.one #hm.p-home .nj{font-size:25px;margin:0 0 2px}.one #hm.p-home .row{margin-top:8px}#pz .pl{grid-template-columns:1fr 1fr;width:min(620px,100%)}#pz .pn{margin:0 0 2px;font-size:17px}#pz .pl button{min-height:44px;min-width:0}#pz.set h2{font-size:30px}}`;document.head.append(c)}
}
