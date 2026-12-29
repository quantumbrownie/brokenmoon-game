// ---------------- the sound workshop shared by flying (sh/sound.js), Long Dusk (tp/src/snd.js) and Ringfall (rf/src.html) ----------------
// SNDKIT(c) makes sounds, a mixing desk and a band for one audio context. Everything is worked out in code: no files, nothing downloaded.
const SNDKIT=c=>{
const R=c.sampleRate,TA=Math.PI*2,hz=n=>440*2**((n-69)/12),r1=()=>Math.random()*2-1,rr=(a,b)=>a+Math.random()*(b-a),E=Math.exp,th=Math.tanh,B={},jobs=[],N={};
const K={c,B,jobs,N,hz,rr,bus:null,mus:null,duck:null,mlp:null,voices:0,lvl:0,next:0,T:null,get ready(){return!jobs.length}};
// ---- the raw sounds, made once each. f(t) gives one sample, ch 2 makes the sides differ
const mk=(n,d,ch,make)=>jobs.push(()=>{const L=Math.ceil(d*R),b=c.createBuffer(ch,L,R),D=[];for(let k=0;k<ch;k++){const f=make(k),a=b.getChannelData(k);let p=1e-6;for(let i=0;i<L;i++){const t=i/R;a[i]=f(t)*Math.min(1,(d-t)*60);p=Math.max(p,Math.abs(a[i]))}D.push([a,p])}const p=Math.max(...D.map(q=>q[1]));for(const[a]of D)for(let i=0;i<L;i++)a[i]*=.9/p;(B[n]=B[n]||[]).push(b)});
const lp=()=>{let y=0;return(x,f)=>y+=(x-y)*(1-E(-TA*f/R))},hp=()=>{const l=lp();return(x,f)=>x-l(x,f)};
const sines=L=>{const ph=L.map(()=>Math.random()*TA);return t=>{let s=0;for(let i=0;i<L.length;i++)s+=Math.sin(TA*L[i][0]*t+ph[i])*L[i][1]*E(-t*L[i][2]);return s}};
Object.assign(K,{R,mk,lp,hp,sines,r1,TA});
// a hit on your hull: a thump, a crunch and some rattle, with no notes in it
K.hull=()=>{for(let v=0;v<3;v++){const j=rr(.88,1.12);mk('hull',.55,2,()=>{const l=lp(),l2=lp(),h=hp(),h2=hp();let q=0,cr=0,cv=0;return t=>{const e=r1();q+=TA*(38+120*j*E(-t*30))/R;if(Math.random()<(260*E(-t*13)+8)/R)cv=rr(.3,1);cr=h2(l2(r1()*cv,3000*j),380);cv*=1-420/R;return th(2.2*(Math.sin(q)*E(-t*11)*.9+l(e,(3400*E(-t*22)+160)*j)*E(-t*13)*1.9+h(e,1600)*E(-t*70)*.6+cr*2.4*E(-t*5)))}})}};
// explosions: a crack, a roar that darkens, a deep drop you feel (with its octave, so small speakers have some of it too), then bits
K.bangs=()=>{for(const[n,d,k,fr]of[['pop',1.7,1,104],['blast',3,.6,92],['huge',4.8,.34,78]])for(let v=0;v<2;v++){const j=rr(.9,1.1);mk(n,d,2,()=>{const l=lp(),l2=lp(),h=hp(),h2=hp();let q=0,cr=0,cv=0;return t=>{const e=r1();q+=TA*(33+fr*j*E(-t*4.2*k))/R;if(Math.random()<9*E(-t*2.2*k)/R*(t>.08))cv=rr(.4,1);cr=h2(l2(cv?r1()*cv:0,4200),700);cv*=1-190/R;return th(2.6*(l(e,(4300*E(-t*6*k)+130)*j)*E(-t*2.6*k)*1.8+(Math.sin(q)*1.15+Math.sin(q*2)*.34)*E(-t*2.1*k)+h(e,1500)*E(-t*34)*.8+cr*1.1))}})}};
K.drums=()=>{
 mk('kick',.3,1,()=>{let q=0;return t=>{q+=TA*(47+175*E(-t*34))/R;return th(2.1*(Math.sin(q)*E(-t*9.5)+r1()*E(-t*420)*.35))}});
 for(let v=0;v<2;v++)mk('snare',.34,2,()=>{const h=hp(),l=lp(),s=sines([[188,.7,21],[331,.4,28]]);return t=>th(1.7*(s(t)+h(l(r1(),7500),900)*(E(-t*17)*.8+E(-t*60)*.6)))});
 mk('hat',.07,1,()=>{const h=hp(),g=hp();return t=>g(h(r1(),7000),6000)*E(-t*75)});mk('ohat',.3,2,()=>{const h=hp(),g=hp();return t=>g(h(r1(),6500),5000)*E(-t*13)});
 mk('crash',2.6,2,()=>{const h=hp(),s=sines([[3170,.12,3],[4410,.12,3.6],[5630,.1,4],[7210,.08,5]]);return t=>h(r1(),3800)*(E(-t*2.1)*.6+E(-t*14)*.6)+s(t)*.4});
 for(const[n,f]of[['tomh',150],['toml',98]])mk(n,.42,1,()=>{let q=0;return t=>{q+=TA*(f*.62+f*.7*E(-t*16))/R;return th(1.7*(Math.sin(q)*E(-t*7.5)+r1()*E(-t*90)*.25))}})};
// make them a few at a time so nothing stops, or all at once for a test
K.cook=now=>{if(now)while(jobs.length)jobs.shift()();else{const go=()=>{if(jobs.length&&!K.off){jobs.shift()();setTimeout(go,0)}};go()}};
// ---- the desk: effects and music each have their own channel, music dips under big bangs, everything shares one big empty room
const G_=K.gain=v=>{const g=c.createGain();g.gain.value=v;return g},F_=K.filter=(ty,f,q)=>{const x=c.createBiquadFilter();x.type=ty;x.frequency.value=f;if(q!=null)x.Q.value=q;return x},P_=v=>{const p=c.createStereoPanner();p.pan.value=v;return p};
K.master=()=>{const a=c.createDynamicsCompressor();a.threshold.value=-16;a.ratio.value=3;a.attack.value=.006;a.release.value=.18;const b=c.createDynamicsCompressor();b.threshold.value=-5;b.ratio.value=18;b.knee.value=2;b.attack.value=.001;b.release.value=.09;const g=G_(.72);g.connect(a);a.connect(b);b.connect(c.destination);return g};
K.desk=(g,m,fx=.74,mu=1.45)=>{K.fx=fx;K.mu=mu;const bus=K.bus=G_(fx),sh=F_('highshelf',4500),lo=F_('highpass',30);sh.gain.value=-6;bus.connect(sh);sh.connect(lo);lo.connect(g);const duck=K.duck=G_(1),mlp=K.mlp=F_('lowpass',14000,.4),mus=K.mus=G_(mu);mus.connect(mlp);mlp.connect(duck);duck.connect(m||g);
 const verb=c.createConvolver(),L=Math.ceil(R*2.3),ir=c.createBuffer(2,L,R);for(let k=0;k<2;k++){const l=lp(),d=ir.getChannelData(k);for(let i=0;i<L;i++){const t=i/R;d[i]=l(r1(),5200*E(-t*1.5)+350)*E(-t*2.7)*Math.min(1,t*70)}}verb.buffer=ir;const w=G_(1);verb.connect(w);w.connect(g);N.vs=G_(1);N.vs.connect(verb);
 // echo for the music, bouncing side to side
 const d1=N.d1=c.createDelay(1),d2=N.d2=c.createDelay(1),fb=G_(.42),p1=P_(-.7),p2=P_(.7),el=F_('lowpass',2600),dw=G_(.55);K.echo(136);N.dl=G_(1);N.dl.connect(d1);d1.connect(p1);d1.connect(d2);d2.connect(p2);d2.connect(el);el.connect(fb);fb.connect(d1);p1.connect(dw);p2.connect(dw);dw.connect(mus)};
K.echo=bpm=>{for(const d of[N.d1,N.d2])d.delayTime.value=Math.min(1,45/bpm)};
// one of the raw sounds. o: when, rate, pan, lp (dull it), send (how much room), to
K.play=(n,v,o={})=>{const L=B[n];if(!L||v<.004||K.voices>44)return;const s=c.createBufferSource(),g=G_(v),t=o.t||c.currentTime;s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=o.rate||1;let q=s;if(o.lp&&o.lp<15000){const f=F_('lowpass',o.lp);q.connect(f);q=f}q.connect(g);q=g;if(o.pan){const p=P_(o.pan);q.connect(p);q=p}q.connect(o.to||K.bus);if(o.send){const w=G_(o.send);q.connect(w);w.connect(N.vs)}K.voices++;s.onended=()=>K.voices--;s.start(t)};
// a held note: o.f [from,to] opens a filter over the note
K.note=(n,d,v,ty,t,o={})=>{const f=hz(n),g=c.createGain(),D=o.det||0;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.004));if(o.hold)g.gain.setValueAtTime(v,t+d*o.hold);g.gain.exponentialRampToValueAtTime(.0006,t+d);let q=g;if(o.f){const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=o.q||.7;l.frequency.setValueAtTime(o.f[0],t);l.frequency.exponentialRampToValueAtTime(o.f[1],t+d*(o.fk||1));q.connect(l);q=l}if(o.pan){const p=P_(o.pan);q.connect(p);q=p}q.connect(o.to||K.mus);if(o.dl){const w=G_(o.dl);q.connect(w);w.connect(N.dl)}for(const k of D?[-D,D]:[0]){const s=c.createOscillator();s.type=ty;s.frequency.value=f;s.detune.value=k;s.connect(g);s.start(t);s.stop(t+d+.03)}};
K.dip=(k,r)=>{const t=c.currentTime,g=K.duck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(k,t,.012);g.setTargetAtTime(1,t+.09,r)};
// ---- the band: one tune in four strengths, 0 quiet to 3 everything. It climbs at most one step a bar, with a drum fill, and drops at once
// call at each step of the bar, before the notes. want() says how strong the music should be
K.lead=(b,t,want,min=0)=>{const m=K.mus,{play}=K;if(b==0){const was=K.lvl;K.lvl=K.next;if(K.lvl>was&&K.lvl>1){play('crash',.17,{t,to:m,pan:.2});play('kick',.5,{t,to:m,rate:.7})}}if(b==8)K.next=Math.min(Math.max(min,want()),K.lvl+1);return K.next>K.lvl};
// the voices a tune or its running notes can have
const V_={saw:(n,d,v,t,p,e)=>K.note(n,d,v,'sawtooth',t,{a:.02,hold:.5,det:7,f:[3200,1500],dl:e,pan:p}),
 square:(n,d,v,t,p,e)=>K.note(n,d,v*.62,'square',t,{a:.01,hold:.5,det:5,f:[2600,1200],dl:e,pan:p}),
 horn:(n,d,v,t,p,e)=>{K.note(n,d,v*1.05,'sawtooth',t,{a:.05,hold:.6,det:10,f:[700,2300],fk:.35,dl:e,pan:p});K.note(n-12,d,v*.6,'sawtooth',t,{a:.05,hold:.6,f:[500,1300],fk:.35,pan:p})},
 pluck:(n,d,v,t,p,e)=>K.note(n,Math.max(.3,Math.min(.7,d*1.3)),v*1.2,'sawtooth',t,{f:[4200,500],fk:.6,q:2,det:4,dl:e*1.6,pan:p}),
 twang:(n,d,v,t,p,e)=>{K.note(n,Math.max(.4,d*1.2),v*1.1,'sawtooth',t,{f:[5200,900],fk:.5,q:3.5,dl:e*1.5,pan:p});K.note(n,Math.max(.4,d*1.2),v*.5,'triangle',t,{pan:p})},
 organ:(n,d,v,t,p,e)=>{K.note(n,d,v*.5,'square',t,{hold:.8,f:[1900,1500],dl:e,pan:p});K.note(n+12,d,v*.45,'sine',t,{hold:.8,pan:p});K.note(n-12,d,v*.6,'sine',t,{hold:.8,pan:p})},
 flute:(n,d,v,t,p,e)=>{K.note(n,d*1.1,v*1.7,'triangle',t,{a:.05,hold:.6,dl:e*1.4,pan:p});K.note(n+12,d,v*.22,'sine',t,{a:.07,hold:.5,pan:p})},
 marimba:(n,d,v,t,p,e)=>{K.note(n,.34,v*1.9,'sine',t,{dl:e,pan:p});K.note(n+24,.07,v*.8,'sine',t,{pan:p})},
 glass:(n,d,v,t,p,e)=>{K.note(n,.8,v*1.5,'sine',t,{dl:e*1.5,pan:p});K.note(n+17.5,.3,v*.45,'sine',t,{pan:p});K.note(n+12,.45,v*.4,'triangle',t,{pan:p})},
 bell:(n,d,v,t,p,e)=>{K.note(n,1.2,v*1.1,'sine',t,{dl:.6,pan:p});K.note(n+12,.5,v*.16,'sine',t,{dl:.5,pan:p})}};
// A tune: R roots, C chords above each root, cl bars per chord, o octave of the chords, ar order of the running notes (or an, their distance above the root), tune {step:[note,length]} over tl steps.
// Patterns are strings, one character a step, 0 to 9 for how hard, four of them for the four strengths. k kick, s snare, h hat, o open hat, tl/th toms, b bass, bn notes added to the bass by step, a running notes,
// st short chords, x other sounds [name,patterns,loudness,options]. v and av say which voice has the tune and the running notes, pg how loud the held chords are, bg the bass, min the least strength.
// A tune is long: F is its form, one letter for each eight bars, and X says what each letter changes. A is the tune as written. Two letters are made here if X has none: a is A again with the tune resting, then
// answering in another voice, and d is C's chords with no tune, the drums dropping away and building back up. bk does that to any section
const at=(P,L,k)=>{const s=P&&P[L];if(!s)return 0;const x=s[k%s.length];return x=='.'?0:x/9};
K.form=T=>{if(T.f_)return T.f_;const X=T.X||{},A={},turn=(s,n)=>s&&s.slice(n).concat(s.slice(0,n)),av=T.v2||'pluck';for(const l of T.F||'A')if(!A[l]){if(l=='a'&&!X.a){const o={},n=T.tl;for(let i=0;i<128;i++)if(i>=64&&T.tune[i%n])o[i]=T.tune[i%n];A.a={...T,tune:o,tl:128,v:av,ar:turn(T.ar,1)}}else if(l=='d'&&!X.d)A.d={...T,...X.C,tune:{},tl:128,bk:1};else A[l]={...T,tl:l=='A'?T.tl:128,...X[l]}}return T.f_=[...(T.F||'A')].map(l=>A[l])};
K.fill=(k,t,g)=>{const m=K.mus,b=k%16,w=(k/64|0)%4,play=K.play,o=(b%2?.4:-.4);if(w==0?b>9:w==1?b==8||b==11||b==14:w==3?b>7:0)play(w==1?'toml':b%2?'toml':'tomh',(w==1?.40:.30)*g,{t,to:m,pan:o,rate:w==3?1.5-.07*b:1});if(w==2&&b>11||w==3&&b>12)play('snare',(.14+.05*(b-12))*g,{t,to:m})};
K.band=(T0,k,t,q,want)=>{const F=K.form(T0),T=F[(k/128|0)%F.length],ks=k%128,b=k%16,cl=(T.cl||1)*16,u=k%cl,br=(ks/cl|0)%T.R.length,r=T.R[br],C=T.C[br%T.C.length],m=K.mus,{play,note}=K,up=K.lead(b,t,want,T.min),L=K.lvl,g=T.g||1,o=T.o||0,n3=C.length,thin=T.bk&&L>1&&ks<64,roll=T.bk&&L>1&&ks>119,maj=C.includes(16)||C.includes(4);
 if(ks==0&&k&&L>1&&!T.bk)play('crash',.05+.045*L,{t,to:m,pan:-.25});
 if(u==0){const f=[700,1000,1500,2600][L]*(T.br||1),pg=(.034+.004*L)*g*(T.pg??1);if(pg)C.concat(C[0]+24).slice(0,4).forEach((n,i)=>note(r+12+o+n,q*(cl+1),pg,'sawtooth',t,{a:T.pa||.22,hold:.75,det:9,f:[f*.55,f],fk:.6,pan:[-.6,.5,-.25,.65][i]}));note(r-(r>42?12:0),q*(cl-.5),(L?.05:.10)*g,'sine',t,{a:.1,hold:.8})}
 const w=at(T.a,L,k);if(w){const j=T.an?0:T.ar[(L<2&&T.as?k*T.as|0:k)%T.ar.length];let i=T.an?T.an[k%T.an.length]:C[j%n3]+12*(j/n3|0);if(T.an&&maj&&i%12==3)i++;const n=r+24+o+i,p=b%2?.55:-.55,e=T.dl||.16;if(T.av)V_[T.av](n,q,.066*w*g,t,p*.8,L<2?.7:e);else if(L<2)note(n,T.ad||.34,.083*w*g,T.aw||'triangle',t,{dl:.8,pan:b%2?.35:-.35});else note(n+(L>2&&b%4==2?12:0),T.ad2||.13,(L>2?.062:.052)*w*g,T.aw2||'square',t,{f:[1500+L*900,700],pan:p,dl:e})}
 const z=at(T.st,L,k);if(z)C.forEach((n,i)=>note(r+12+o+n,T.sd||.13,.05*z*g,'sawtooth',t,{f:[1300+L*700,500],q:1.5,det:6,dl:.12,pan:[-.5,.4,-.2,.6,0][i]}));
 const v=at(T.b,L,k);if(v){const n=r+(T.bn&&T.bn[b]||0),bg=g*(T.bg||1);if(L==0)note(n,q*4,.11*v*bg,'triangle',t);else{const d=q*(L==1?T.bd1||1.7:T.bd||.95);note(n,d,[0,.125,.13,.18][L]*v*bg,'sawtooth',t,{f:L==1?[T.bf||620,190]:[(T.bf||900)+L*500,240],q:L==1?2:T.bq||4,det:L==1?0:5});if(L>1)note(n,d,(L>2?.12:.08)*v*bg,'sine',t)}}
 let x;const D=(P,n,a,o)=>{if(x=at(P,L,k))play(n,a*x*g,{t,to:m,...o})};if(!thin||b==0)D(T.k,'kick',.62*(T.kg||1));if(!(up&&b>11)&&!thin&&!roll)D(T.s,'snare',.42*(T.sg||1));D(T.h,'hat',.09,{pan:b%4==1?.3:-.2});if(!thin)D(T.oh,'ohat',.10,{pan:.3});D(T.th,'tomh',.34,{pan:-.35,rate:T.tr?T.tr[b%T.tr.length]:1});D(T.tl_,'toml',.36,{pan:.35,rate:T.tr?T.tr[(b+1)%T.tr.length]:1});for(const[n,P,a,o]of T.x||[])D(P,n,a,o);
 if(L>2&&(k/16|0)%4==3&&!up&&!T.nf&&!T.bk)K.fill(k,t,g);
 if(up&&b>11||roll){const i=roll?(b-8)/2:b-12;play('snare',(.12+.07*i)*g,{t,to:m});play('tomh',(.12+.05*i)*g,{t,to:m,pan:-.3})}
 const y=T.tune[k%T.tl];if(y&&(L>2||T.tl>64||(k/T.tl|0)%2)){const n=y[0]+(T.tn||0),d=q*y[1],tg=g*(T.tg||1);if(L<2)V_[T.v0||'bell'](n,d,.09*tg,t,0,.5);else{V_[T.v||'saw'](n,d*1.12,.092*tg,t,0,.35);if(L>2){if(!T.solo)V_[T.v||'saw'](n-12,d*1.08,.065*tg,t,-.35,.1);// a second voice under the tune, on the next note down in the chord
  let h=0;for(const i of C)for(let z=r+i;z<n-2;z+=12)h=Math.max(h,z);if(h>n-11)note(h,d*1.1,.05*tg,'sawtooth',t,{a:.02,hold:.5,f:[2400,1200],pan:.4})}}}};
return K};
// {step:note} to {step:[note,length]}, each note held until the next
SNDKIT.tune=(M,tl,max=10)=>{const S=Object.keys(M).map(Number).sort((a,b)=>a-b),o={};S.forEach((s,i)=>o[s]=[M[s],Math.min(max,(i+1<S.length?S[i+1]:tl)-s)]);return o};
