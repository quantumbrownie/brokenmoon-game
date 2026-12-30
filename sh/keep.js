// ---- keeping your progress. The browser's own storage isn't enough: inside an app the game sits in a frame, and WebKit (iPhone, iPad, Safari) forgets a frame's storage when the app closes.
// Where the page's host offers a store that belongs to the player, the save goes there as well. KP.st says how it's going: look, on, local, late or none
const KP={st:'local',db:null,ready:0,busy:0,due:0,sent:'',n:0,wait:0,tm:0};
// two saves into one: a is the one to go by. Nothing finished, earned or found in either is lost
const kpOr=(a,b)=>{const o={...b,...a};for(const k in o)if(Array.isArray((a||{})[k])&&Array.isArray((b||{})[k]))o[k]=a[k].map((v,i)=>v||b[k][i]?1:0);return o},kpMax=(a,b)=>{const o={...b,...a};for(const k in b||{})o[k]=Math.max(+o[k]||0,+b[k]||0);return o};
const kpWon=s=>[s.md,(s.lo||{}).md,s.xm].reduce((n,m)=>n+Object.values(m||{}).filter(w=>w&&w[0]).length,0)+Object.keys(s.skip||{}).length+Object.values((s.ld||{}).best||{}).filter(b=>b&&b.s>=0).length;
const kpMerge=(a,b)=>{const o={...b,...a},L=(a.ld||{}).best||{},M=(b.ld||{}).best||{},T={...M,...L};for(const k in T)if(L[k]&&M[k]&&M[k].s>L[k].s)T[k]=M[k];o.md=kpOr(a.md,b.md);o.lo={...b.lo,...a.lo,md:kpOr((a.lo||{}).md,(b.lo||{}).md)};if(o.lo.at==null)o.lo.at=0;for(const k of['xm','skip','duo'])if(a[k]||b[k])o[k]=kpOr(a[k],b[k]);o.up=kpMax(a.up,b.up);if(a.keep||b.keep)o.keep=[...new Set([...(a.keep||[]),...(b.keep||[])])];
 if(a.ld||b.ld)o.ld={...b.ld,...a.ld,best:T};if(a.rg||b.rg)o.rg={best:Math.max((a.rg||{}).best||0,(b.rg||{}).best||0),md:[0,1,2].map(i=>((a.rg||{}).md||[])[i]||((b.rg||{}).md||[])[i]?1:0)};o.best=Math.max(a.best||0,b.best||0);o.seen=a.seen||b.seen?1:0;return o};
// which of the two to go by: the newer, unless it's a game with nothing done yet
const kpPick=(a,b)=>{const m=kpWon(a),n=kpWon(b);return!m!=!n?n?b:a:(b.t||0)>(a.t||0)?b:a};
const kpText=()=>({look:'Looking for your saved game.',on:'Saved online, so it’s here whenever you come back.',local:'Saved in this browser only. It may be lost when the app or browser closes.',late:'The last save hasn’t gone through. Still trying, so don’t close the game yet.',none:'Not being saved. Progress will be lost when you close the game.'})[KP.st];
const kpSay=()=>{const s=document.querySelectorAll('.kp');for(const e of s)e.textContent=kpText()},kpSet=s=>{const bad=s=='late'||s=='none';if(KP.st==s)return;KP.st=s;kpSay();if(bad&&G.mode=='home')wnote('Your progress isn’t saving')},kpHere=()=>SAVED?'local':'none';
// a save from elsewhere comes in. first: before you've started, so it can choose the ship, the pilot and the settings too
function kpTake(d,first){const me=JSON.parse(JSON.stringify(SAVE)),a=first?kpPick(me,d):me,o=kpMerge(a,a==me?d:me);for(const k in SAVE)delete SAVE[k];Object.assign(SAVE,o);if(!CREW[SAVE.pilot])SAVE.pilot='barty';if(!FLEET.list.some(s=>s.id==SAVE.rook&&s.s=='rook')||!shipOpen(SAVE.rook))SAVE.rook='rookery';
 try{localStorage.brokenmoon2=JSON.stringify(SAVE)}catch(e){}if(!first||G.mode!='title')return;
 const s=a!=me&&SAVE.ship;if(s&&FLEET.small.some(q=>q.id==s[0])&&shipOpen(s[0]))setShip(s[0],s[1]||null);snd.on=!SAVE.mute;$('mute').style.opacity=SAVE.mute?.45:1;tools();if(SAVE.at)smLoad().then(()=>{if(SAVE.at&&EN.id=='star')atStars(SAVE.at)}).catch(()=>{});titleSay()}
// one write at a time, and only when something has changed. If it doesn't go through, try again, waiting longer each time
async function kpUp(){clearTimeout(KP.tm);if(!KP.db||!KP.ready)return;if(KP.busy){KP.due=1;return}const j=JSON.stringify(SAVE);if(j==KP.sent){kpSet('on');return}KP.busy=1;KP.due=0;let e=null;
 try{await KP.db.set(JSON.parse(j))}catch(x){e=x||{}}KP.busy=0;
 if(!e){KP.sent=j;KP.n=0;kpSet('on');if(KP.due)KP.tm=setTimeout(kpUp,600);return}
 if(['invalid_argument','not_granted','capability_disabled','capability_removed','revoked'].includes(e.code)){KP.db=null;kpSet(kpHere());return}/* this player can't keep things here */
 kpSet('late');KP.tm=setTimeout(kpUp,Math.min(60,2**++KP.n)*1000*(.8+Math.random()*.4))}
onSave=()=>{if(KP.db)kpUp();else if(KP.st!='look')kpSet(kpHere())};
const kpGo=()=>{const b=$('go');if(KP.wait){clearTimeout(KP.wait);KP.wait=0;b.disabled=false;titleSay()}};
async function kpOpen(){const C=window.claude;if(GAL||!C||!C.use){kpSet(kpHere());return}kpSet('look');
 // a game with nothing done waits a little before it can be started, in case there's a real one to come
 if(!kpWon(SAVE)&&G.mode=='title'){$('go').disabled=true;$('go').textContent='Finding your game';KP.wait=setTimeout(kpGo,9000)}
 try{const[db,user]=await Promise.all([C.use('db'),C.use('user')]),id=db&&user&&await user.id();if(!id)throw 0;const doc=db.doc('data/users/'+id+'/brokenmoon');
  doc.onSnapshot(q=>{const m=q.metadata||{},d=q.exists&&q.data(),was=KP.ready;if(m.hasPendingWrites)return;
   if(d&&JSON.stringify(d)!=KP.sent){const c=JSON.parse(JSON.stringify(d));was?delete c.run:kpEnded(c);kpTake(c,!was&&G.mode=='title')}
   if(!m.fromCache&&!was){KP.db=doc;KP.ready=1;if(d||kpWon(SAVE))kpUp();else kpSet('on')}
   if(d||!m.fromCache)kpGo()},()=>{KP.db=null;KP.ready=0;clearTimeout(KP.tm);kpSet(kpHere());kpGo()})}
 catch(e){kpSet(kpHere());kpGo()}}
// say so on the page after a job if it isn't safe, and in the settings either way
{const D=PAGES.done;PAGES.done=h=>{D(h);const b=h.querySelector('.box');if(b&&!GAL&&(KP.st=='late'||KP.st=='none'||KP.st=='local'&&kpWon(SAVE)<2)){const p=el('p','sub kp',kpText());b.append(p)}}}
{const S=setShip;setShip=function(...a){S(...a);const m=MINE&&MINE.join();if(!GAL&&m&&m!=(SAVE.ship||[]).join()){SAVE.ship=[...MINE];save()}}}
// ---- if the game stops in the middle of a job, know which one next time. run: the job going on now, hid once you've switched away. stops: the last few that never ended. errs: the last few faults
const kpRun=n=>{if(GAL||!n&&!SAVE.run)return;if(n)SAVE.run={n,t:Date.now(),gpu:DRAW.used?1:0};else delete SAVE.run;save()};let kpStop=null;
const kpEnded=d=>{const r=d.run;if(!r)return;delete d.run;if(!(d.stops||[]).some(q=>q.t==r.t))d.stops=[...(d.stops||[]),r].slice(-5);if(!r.hid)kpStop=r};
{const s=start,d=dusk,h=home,g=ring;start=function(i){s(i);kpRun(MS[i].n)};dusk=function(p){d(p);if(LDF||!RGF&&!G.go)kpRun((wayFoot(LDB().place)||{}).n||'Long Dusk')};ring=function(){g();kpRun('Ringfall')};home=function(t){h(t);kpRun(0)}}
{let n=0;const e=m=>{if(n++>2||GAL)return;SAVE.errs=[...(SAVE.errs||[]),{m:String(m).slice(0,200),n:(SAVE.run||{}).n||G.mode,t:Date.now()}].slice(-5);save()};addEventListener('error',x=>x.message&&e(x.message+' '+(x.lineno||'')+':'+(x.colno||'')));addEventListener('unhandledrejection',x=>e(x.reason&&x.reason.message||x.reason))}
document.addEventListener('visibilitychange',()=>{if(!SAVE.run)return;if(document.hidden)SAVE.run.hid=1;else delete SAVE.run.hid;save()});
if(!GAL){kpEnded(SAVE);titleSay();kpOpen()}
