// ---------------- fuller sound for flying: weight, direction, space, and music that follows the fight ----------------
// Everything is worked out in code when sound first starts: no files, nothing downloaded. SX.on turns it off, to compare with the older sounds.
const SX=(()=>{
let K=null,c=null,S=null,alt,old_,N={},heat=0,hurtT=0,fireT=0,mode='',streak=0,streakT=0,lockT=0,flyT=0,song='',pickM=null;
const X={on:true,get level(){return K?K.lvl:0},get heat(){return heat},get ready(){return!!K&&K.ready}};
const E=Math.exp,th=Math.tanh,rr=(a,b)=>a+Math.random()*(b-a),play=(...a)=>K.play(...a),note=(...a)=>K.note(...a),dip=(a,b)=>K.dip(a,b);
const recipes=()=>{const{R,TA,mk,lp,hp,sines,r1}=K;
 for(let v=0;v<5;v++){const f0=rr(1250,1650);mk('gun',.24,1,()=>{let p=0,q=0;const h=hp(),l=lp();return t=>{p+=TA*(170+f0*E(-t*46))/R;q+=TA*(82+150*E(-t*30))/R;const n=r1();return th(1.7*(th(2.4*Math.sin(p))*E(-t*24)*.62+Math.sin(q)*E(-t*15)*.75+l(n,2600)*E(-t*42)*1.3+h(n,3500)*E(-t*210)*.8))}})}
 for(let v=0;v<3;v++){const f0=rr(520,680);mk('foe',.22,1,()=>{let p=0;const l=lp();return t=>{p+=(150+f0*E(-t*22))/R;return th(1.4*l((p%1*2-1)*E(-t*17)+r1()*E(-t*50)*.7,2100)*1.6)}})}
 for(let v=0;v<3;v++){const k=rr(.92,1.1);mk('tick',.12,1,()=>{const s=sines([[1480*k,.6,46],[2510*k,.5,60],[3890*k,.35,80]]),h=hp();return t=>s(t)+h(r1(),2500)*E(-t*300)*.8})}
 K.hull();K.bangs();
 mk('launch',1.3,2,()=>{const l=lp(),h=hp();return t=>{const e=r1();return th(2*h(l(e,700+5200*Math.min(1,t*2.2)*E(-t*1.3)),180)*(E(-t*2.6)*Math.min(1,t*26)+E(-t*36)*1.4))}});
 for(let v=0;v<2;v++)mk('fly',1.1,1,()=>{let p=0,q=0;const l=lp(),h=hp(),l2=lp();return t=>{const k=1/(1+E((t-.42)*13)),a=E(-(((t-.42)/.19)**2));p+=(92+88*k)/R;q+=(139+133*k)/R;return th(1.6*a*(h(l(r1(),900+2600*k),240)*1.7+l2((p%1)-(q%1),1300)*.8))}});
 // a ship dropping out of a jump: it sucks in, then slams
 for(let v=0;v<2;v++)mk('warp',1.7,2,()=>{let p=0,q=0;const l=lp(),h=hp(),z=.34;return t=>{if(t<z){const k=t/z;p+=TA*(120+900*k*k)/R;return(h(l(r1(),500+5000*k*k),200)*k**3*1.5+Math.sin(p)*k**3*.35)}const u=t-z;q+=TA*(34+150*E(-u*10))/R;p+=TA*(1100*E(-u*7)+110)/R;return th(2*(Math.sin(q)*E(-u*4)*.9+l(r1(),3800*E(-u*6)+200)*E(-u*4.5)*1.2+Math.sin(p)*E(-u*8)*.3))}});
 K.drums()
};
// ---- the desk is in kit.js. The older sounds keep the older one, to compare
const init=s=>{if(K)K.off=1;S=s;c=s.c;K=SNDKIT(c);N=K.N;heat=0;mode=song='';const G_=K.gain;alt=K.master();
 old_=c.createDynamicsCompressor();old_.threshold.value=-20;old_.ratio.value=7;old_.connect(c.destination);N.hu=G_(1);N.lg=G_(1);s.lp.disconnect();s.lp.connect(N.lg);N.lg.connect(s.mb);s.mb.disconnect();s.mb.connect(N.hu);N.hu.connect(s.g);K.desk(s.g,s.mb);const bus=K.bus;
 // your engine: two rough voices, one deep one, and the burn
 const o=(ty,g)=>{const x=c.createOscillator();x.type=ty;x.connect(g);x.start();return x};N.ef=c.createBiquadFilter();N.ef.type='lowpass';N.ef.Q.value=2.5;N.eg=G_(0);const m=G_(.5),m3=G_(.6);N.o1=o('sawtooth',m);N.o2=o('sawtooth',m);N.o3=o('triangle',m3);m.connect(N.ef);m3.connect(N.ef);N.ef.connect(N.eg);N.eg.connect(bus);
 const nz=c.createBufferSource();nz.buffer=s.b;nz.loop=true;N.bf=c.createBiquadFilter();N.bf.type='bandpass';N.bf.Q.value=.6;N.bg=G_(0);nz.connect(N.bf);N.bf.connect(N.bg);N.bg.connect(bus);nz.start();
 recipes();route();K.cook(X.now)};
X.bufs=()=>K.B;X.kit=()=>K;X.stem=(a,b)=>{K.bus.gain.value=a*K.fx;K.mus.gain.value=b*K.mu};const route=()=>{if(!c)return;S.g.disconnect();S.g.connect(X.on?alt:old_)};
X.set=v=>{X.on=!!v;route();if(c)for(const g of[N.eg,N.bg,S.eg,S.wg])g.gain.setTargetAtTime(0,c.currentTime,.03)};
// where a thing is, heard from the camera
const qi=new T.Quaternion(),vv=v3(),where=(x,y,z)=>{vv.set(x,y,z).sub(cam.position);const d=vv.length()||1;vv.applyQuaternion(qi.copy(cam.quaternion).invert());return{pan:clamp(vv.x/d*1.1,-1,1)*Math.min(1,d/30)*.85,back:vv.z>0?vv.z/d:0,d}};
// ---- what the game asks for
const F={
 gun(d,e,o){if(!e){if(S.lim('_g',50))return;fireT=c.currentTime;X.side=-(X.side||1);play('gun',rr(.36,.44),{rate:rr(.95,1.05),pan:.16*X.side,send:.10});return}const v=clamp(1-d/560);if(v<=0||S.lim('_h',60))return;const w=o?where(o.x,o.y,o.z):{pan:0,back:0};play('foe',.34*v*v+.03,{rate:rr(.92,1.08),pan:w.pan,lp:900+6500*v*(1-w.back*.5),send:.14})},
 tick(){if(!S.lim('_t',55))play('tick',.13,{rate:rr(.97,1.05)})},
 hit(){hurtT=c.currentTime;if(!S.lim('_i',90)){play('hull',.62,{rate:rr(.9,1.1),pan:rr(-.4,.4),send:.12});dip(.72,.12)}},
 boom(s,d,x,y,z){if(S.lim('_b',45))return;const w=x==null?{pan:0,back:0}:where(x,y,z),v=clamp(1-d/1100,.06,1);if(s<.5){play('hull',.5*v,{rate:.8,pan:w.pan,send:.2});return}const n=s<.95?'pop':s<2?'blast':'huge';play(n,(s<.95?.55:s<2?.92:1.15)*v**1.3,{rate:s<.95?1.15:rr(.9,1.08),pan:w.pan*.8,lp:v>.8?0:500+9000*v*v,send:.32});if(s>=.95)dip(1-.55*v,s<2?.28:.6)},
 whoosh(d,o){const v=clamp(1-d/800,.08,1),w=o&&o!=me?where(o.x,o.y,o.z):{pan:0};play('launch',(o==me?.5:.42)*v,{rate:rr(.92,1.06),pan:w.pan,send:.22})},
 jump(out,big,d,p){if(S.lim('_j',45))return;const v=clamp(1-d/1000,.15,1),w=p?where(p.x,p.y,p.z):{pan:0};play('warp',(big?.95:.6)*v*(out?1.1:1),{rate:big?.62:out?.85:rr(.95,1.12),pan:w.pan*.8,send:.35})},
 lock(){const t=c.currentTime;for(const[i,n]of[81,86,86].entries())note(n,i==2?.22:.06,.15,'square',t+i*.07,{to:K.bus,f:[5200,3200]})},
 warn(k){if(S.lim('_w',mix(400,95,k)))return;const m=msls.find(q=>q.tg==me),w=m?where(m.x,m.y,m.z):{pan:0};X.wn=!X.wn;note(X.wn?83:77,.075,.19+.09*k,'square',c.currentTime,{to:K.bus,pan:w.pan||.001,f:[4200,2600]})}};
// ---- the music for First contact: the same tune and chords, in four strengths. A is the old tune; the rest carries on from it, eight bars to a letter, so it takes two minutes to come round
const CON=(()=>{const m=[0,7,15],M=[0,7,16],h=[0,6,15],T=(M)=>SNDKIT.tune(M,128,14),A={R:[38,38,41,36,38,38,46,45],C:[m,m,M,M,m,m,M,m],t:{0:[62,5],6:[65,4],10:[69,6],16:[67,6],22:[65,9],32:[62,5],38:[60,4],42:[57,6],48:[58,6],54:[60,9]},n:64},
 B={R:[46,46,36,36,41,41,45,45],C:[M],n:128,t:T({0:65,8:70,14:72,16:74,32:72,40:67,46:70,48:72,64:69,72:72,78:74,80:77,96:76,108:74,112:73,120:76})},
 C={R:[38,36,46,45,43,41,40,45],C:[m,M,M,m,m,M,h,M],n:128,t:T({0:69,12:67,16:67,32:65,44:62,48:64,64:62,80:65,96:67,108:70,112:69})},
 a={...A,n:128,v:1,t:Object.fromEntries(Object.entries(A.t).map(([k,v])=>[+k+64,v]))},d={...C,t:{},bk:1};return[A,a,B,A,C,d,A,B]})();
X.play=(k,b,t,q)=>{const S_=CON[(k/128|0)%8],{bk,v:vo}=S_,ks=k%128,br=(k/16|0)%8,r=S_.R[br],C=S_.C[br%S_.C.length],m=K.mus,up=K.lead(b,t,want),L=K.lvl,thin=bk&&L>1&&ks<64,roll=bk&&L>1&&ks>119;
 if(ks==0&&k&&L>1&&!bk)play('crash',.05+.045*L,{t,to:m,pan:-.25});
 // a bed of slow chords, opening as it heats up
 if(b==0){const o=[700,1000,1500,2600][L];C.concat(24).forEach((n,i)=>note(r+12+n,q*17,.034+.004*L,'sawtooth',t,{a:.22,hold:.75,det:9,f:[o*.55,o],fk:.6,pan:[-.6,.5,-.25,.65][i]}));note(r-(r>42?12:0),q*15.5,L?.05:.10,'sine',t,{a:.1,hold:.8})}
 // sparse and echoing when it's quiet, running sixteenths when it isn't
 const ar=vo||bk?[12,0,15,7,19,12,24,15]:[0,12,7,15,12,19,15,24],n=r+24+ar[(k*3)%8]+(C[2]==16&&ar[(k*3)%8]==15?1:0);if(L<2){if([0,3,6,11].includes(b))note(n,.34,.075,'triangle',t,{dl:.8,pan:b%2?.35:-.35})}else{note(n+(L>2&&b%4==2?12:0),.13,L>2?.056:.046,'square',t,{f:[1500+L*900,700],pan:b%2?.55:-.55,dl:.16})}
 // bass
 if(L==0){if(b==0||b==6)note(r,q*4,.10,'triangle',t)}else if(L==1){if(b%2==0)note(r,q*1.7,.115,'sawtooth',t,{f:[520,190],q:2})}else if(b%4){note(r+(b==14?12:0),q*.95,L>2?.17:.12,'sawtooth',t,{f:[900+L*500,240],q:4,det:5});note(r,q*.95,L>2?.12:.08,'sine',t)}
 // drums
 if(L==0){if(b==0)play('toml',.20,{t,to:m});if(b==3)play('toml',.11,{t,to:m})}
 if(L==1){if(b==0||b==10)play('kick',.42,{t,to:m});if(b%2==0)play('hat',.045+.02*(b%4==2),{t,to:m,pan:.25});if(b==12&&br%2)play('tomh',.18,{t,to:m,pan:-.3})}
 if(L>1){if(thin?b==0:b%4==0||L>2&&b==14)play('kick',L>2?.60:.46,{t,to:m});if((b==4||b==12)&&!(up&&b>11)&&!thin&&!roll)play('snare',L>2?.40:.28,{t,to:m});if(L>2&&(b==7||b==15)&&!thin)play('snare',.09,{t,to:m});play('hat',b%2?.055:.03,{t,to:m,pan:b%4==1?.3:-.2});if(L>2&&b%4==2&&!thin)play('ohat',.09,{t,to:m,pan:.3});if(br%4==3&&!up&&!bk)K.fill(k,t,1)}
 if(up&&b>11||roll){const i=roll?(b-8)/2:b-12;play('snare',.12+.07*i,{t,to:m});play('tomh',.12+.05*i,{t,to:m,pan:-.3})}
 // the tune: a distant bell, then a lead, then a lead with a second voice under it
 const u=S_.t[k%S_.n];if(u&&(L>2||S_.n>64||(k/64|0)%2)){const w=u[0]+12,d=q*u[1];if(L<2){note(w,1.2,.10,'sine',t,{dl:.6});note(w+12,.5,.014,'sine',t,{dl:.5})}else{if(vo)note(w,Math.max(.3,d),.11,'sawtooth',t,{f:[4200,500],fk:.6,q:2,det:4,dl:.55});else note(w,d*1.15,.092,'sawtooth',t,{a:.02,hold:.5,det:7,f:[3200,1500],dl:.35});if(L>2){note(w-12,d*1.1,.07,'sawtooth',t,{a:.02,hold:.5,det:8,f:[2200,1100],pan:-.35});let h=0;for(const i of C)for(let z=r+i;z<w-2;z+=12)h=Math.max(h,z);if(h>w-11)note(h,d*1.1,.052,'sawtooth',t,{a:.02,hold:.5,f:[2400,1200],pan:.4})}}}};
// ---- the other tracks you fight to, each with its own beat, in the same four strengths. What the letters mean is above K.band in kit.js
const SONG=(()=>{const m=[0,7,15],M=[0,7,16],P5=[0,7,12],T=SNDKIT.tune,L=M=>T(M,128,14);return{
 // the old one's engine: every sixteenth on the bass, bare fifths, a figure in threes rubbing against it, and it never drops below a run
 storm:{key:2,min:1,g:1.08,bg:1.3,bf:1100,F:'AaBACBAC',R:[40,40,41,40,43,41,40,38],C:[P5],an:[0,12,7,1,12,7,7,12,7,5,12,7],a:['7..','8..','9..','9.69.6'],dl:.25,pa:.1,
  k:['','8...7...8...7...','9...9...9...9...','9...9...9...9.8.'],s:['','','....9.......9...','....9..4....9..5'],h:['','..6...6...6...6.','5.8.5.8.5.8.5.8.','6585658565856585'],oh:['','','..5...5...5...5.','..7...7...7...7.'],
  th:['','...5.......5....','...8.......8....','...9.......9.7..'],tl_:['','......5.......5.','......8.......8.','......9.......9.'],tr:[1.1,1,1,1.12,1,1,1,1,1,1,1,.94,1,1,.9,.84],
  b:['','8666766686667666','9777877797778777','9888988898889888'],bn:{6:12,14:12},bd1:.95,tl:64,tune:T({0:76,3:77,6:76,10:72,16:71,26:72,32:76,35:79,38:77,42:76,48:74,54:72,58:71},64),
  X:{B:{R:[36,36,38,38,40,40,41,41],v:'horn',tune:L({0:79,8:76,12:74,16:72,30:74,32:77,40:74,44:72,48:69,64:76,70:77,74:76,80:71,96:77,104:81,112:84,122:81})},
   C:{R:[40,40,40,40,41,41,40,40],an:[0,1,0,12,1,0,7,1,0,13,1,0],tune:L({0:76,3:76,6:77,10:76,16:72,22:71,32:76,35:76,38:79,42:77,48:76,64:77,67:77,70:81,74:79,80:77,86:76,96:76,102:77,108:79,112:83})}}},
 orbit:{F:'AaBACdAB',key:-5,cl:2,g:.88,R:[45,41,48,43],C:[[0,3,7,14],[0,4,7,14],[0,4,7,11],[0,4,9,14]],pa:.7,ar:[0,2,3,1,2,3,0,3],as:.5,ad:.5,a:['7.6.7.6.7.6.7.6.','8.7.8.7.8.7.8.7.','8687868786878687','9797979797979797'],dl:.3,v2:'glass',
  k:['','7.........5.....','9......7..8.....','9...9..69.8.9...'],s:['','','........9.......','....8.......9..5'],h:['','..5...5...5...5.','4.8.4.8.4.8.4.8.','5385538553855385'],oh:['','','......5.........','..5...7...5...7.'],
  b:['9...............','8..5..6...5..5..','9..7..8...7..7..','9.59.58.59.58.5.'],tl:128,tune:T({0:76,12:74,16:72,28:71,32:69,44:72,48:74,64:79,76:76,80:74,92:72,96:71,108:67,112:69},128,12),
  X:{B:{R:[38,40,41,43],C:[[0,3,7,14],[0,3,7,10],[0,4,7,14],[0,4,7,14]],tune:L({0:77,14:76,18:74,32:79,44:76,48:71,64:72,76:77,80:81,96:79,108:74,112:71})},C:{R:[41,43,45,45],C:[[0,4,7,14],[0,4,7,14],[0,3,7,14],[0,3,7,10]],tune:L({0:69,32:71,48:74,64:76,96:72,112:69})}}},
 night:{F:'AaBACdAB',key:-2,cl:2,o:12,R:[36,34,32,31],C:[[0,3,7,10],[0,4,7,11],[0,4,7,14],[0,3,7,10]],ar:[0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3],a:['6.......6.......','6...5...6...5...','..8...8...8...8.','4.8.4.8.4.8.4.8.'],aw2:'sawtooth',v2:'square',
  k:['','8.........7.....7..6......7.....','9.........9.....9..9......9.....','9.6.......9.....9..9..6...9.6...'],s:['','....4.......4...','....8.......8...','....9..3.3..9..3'],h:['','4...4...4...4...','7.5.7.5.7.5.7.5.','8585858585858585'],oh:['','','','..............7.'],
  b:['9...............','8..5......6.....','9..7..7...8...7.','9.59.59.5.9.5.8.'],bd:1.5,tl:128,tune:T({0:75,8:74,12:72,20:67,32:74,40:72,44:70,56:72,64:72,72:75,76:79,88:77,96:74,108:70,112:74},128,9),
  X:{B:{R:[32,34,39,36],C:[[0,4,7,11],[0,4,7,14],[0,4,7,14],[0,3,7,10]],tune:L({0:72,12:75,16:79,32:77,44:74,48:70,64:79,72:77,80:75,96:74,100:75,112:72})},C:{R:[41,36,32,31],C:[[0,3,7,10],[0,3,7,10],[0,4,7,11],[0,4,7,10]],tune:L({0:68,16:72,32:67,48:75,64:72,80:70,96:71,112:74})}}},
 // three against four
 ultimatum:{F:'AaBACdAB',key:0,R:[38,38,34,33,38,38,39,37],C:[[0,7,12,15]],br:.8,pa:.08,ar:[3,2,1,2],a:['5...............','..4...4...4...4.','4.6.4.6.4.6.4.6.','6469646964696469'],
  k:['','8.....7.....6...','9..9..9..9..9.9.','9..9..9..9..9.9.'],s:['','','........9.......','....4...9.......'],h:['','.4.4.4.4.4.4.4.4','.7.7.7.7.7.7.7.7','4848484848484848'],oh:['','','','..6...6...6...6.'],th:['4...............','','',''],tl_:['......3.........','...4.....4......','',''],
  b:['9...............','8.....7.....6...','9..8..9..8..8.7.','9..9..9..9..9.9.'],bd:2,tn:12,v2:'horn',tl:64,tune:T({0:62,6:63,12:62,16:57,28:60,32:62,38:65,44:68,48:67,60:63},64),
  X:{B:{R:[31,31,34,34,33,33,38,38],C:[[0,7,12]],v:'horn',tune:L({0:62,8:65,16:67,32:65,40:62,48:58,64:61,72:64,80:69,96:65,104:62,112:57})},C:{R:[38,38,39,39,38,38,37,37],C:[[0,7,12]],tune:L({0:62,12:62,16:57,32:63,44:63,48:58,64:65,80:69,96:68,112:61})}}},
 // dry and shuffling
 fault:{F:'AaBACdAB',key:-5,R:[33,33,36,31,33,33,40,38],C:[[0,3,7,10]],br:.8,ar:[0,3,1,2,3,0,2],a:['7......5..5.....','7......6..6.....','8..5...8..8...5.','9..7.5.9..9..67.'],ad:.2,
  k:['','8.....5.........','9.....8.8.....8.','9..5..9.9..5..9.'],s:['','','....7.......7...','....9..3....9..3'],h:['','....4.......4...','..7...7...7...7.','5.8.5.8.5.8.5.8.'],oh:['','','','..5.......5.....'],th:['...3............','..4..4....4..4..','..5..5....5..5..','..7..7....7..7..'],tl_:['......3....3....','.......4.......4','.......5.......5','.......7.......7'],tr:[1,.84,1.12,.94,1.26],
  b:['9...............','8.5.....6..5....','9.67..6.8..6..6.','9.79..8.9.79..8.'],bn:{11:10,14:7},bd:1.2,tl:64,tune:T({0:69,3:72,6:74,8:76,16:74,19:72,22:69,32:67,35:69,38:72,40:74,48:72,54:67,58:69},64),
  X:{B:{R:[38,38,33,33,36,36,31,31],C:[[0,3,7,10],[0,3,7,10],[0,3,7,10],[0,3,7,10],[0,4,7,10],[0,4,7,10],[0,4,7,10],[0,4,7,10]],tune:L({0:77,3:74,6:72,8:74,16:69,32:76,35:72,38:69,40:72,48:69,64:79,67:76,70:74,72:76,80:72,96:74,99:71,102:69,104:67,112:71})},C:{R:[33,33,33,33,29,29,31,31],C:[[0,3,7,10],[0,3,7,10],[0,3,7,10],[0,3,7,10],[0,4,7,10],[0,4,7,10],[0,4,7,10],[0,4,7,10]],tune:L({0:81,6:79,10:76,32:81,38:84,42:81,64:77,70:76,74:72,96:74,102:76,106:79,112:74})}}}}})();
const key=()=>SONG[MUS.cur]?SONG[MUS.cur].key:0;
// how hot the fight is, from who is near, who is shooting and how you are doing
// with nobody to fight, a job with its own rules still has a pulse: how hard you're flying and what's going wrong
const DRIVE={'Just One Lap':.42,'Ring Runner':.30,'Strictly Looking':.12,'The Long Night':.10};
const want=()=>{if(X.hold!=null)return X.hold;if(G.mode!='play'||!me||me.dead)return 0;const n=foes().filter(e=>e.d.eng&&!e.hid).length;return n?heat<.34?1:heat<.70?2:3:!MS[G.ms].rule?0:heat<.24?0:heat<.58?1:2};
const follow=()=>{const t=c.currentTime,dt=Math.min(.1,t-(X.t_||t));X.t_=t;let h=0;if(G.mode=='play'&&me&&!me.dead){let nr=0,n=0;for(const e of foes())if(e.d.eng&&!e.hid){n++;const d=D3(e,me);nr+=clamp(1.25-d/520)}h=n?.14+(G.rq.length?0:.12)+nr*.17+(t-fireT<1.6&&fireT?.24:0)+(t-hurtT<3&&hurtT?.2:0)+(me.hp<45?.15:0)+(G.warn?.12:0)+(G.ph2?.3:0):MS[G.ms].rule?.10+(DRIVE[MS[G.ms].n]||0)+(me.bo?.22:0)+(t-hurtT<4&&hurtT?.25:0)+(G.ph2?.3:0):0}h=Math.min(1,h);heat+=(h-heat)*(1-Math.exp(-dt*(h>heat?.42:.16)))};
const ends=()=>{if(G.mode==mode)return;const was=mode;mode=G.mode;const t=c.currentTime+.03,z=key();if(was=='play'&&mode=='clear'){K.next=K.lvl=0;// won: up to the major key
  play('crash',.24,{t});play('kick',.7,{t,rate:.75});for(const[i,L]of[[50,57,62,65],[53,60,65,69],[50,57,62,66,69,74]].entries()){const a=t+[0,.44,.88][i],d=[.42,.42,3.2][i];L.forEach((n,j)=>note(n+z,d,.10,'sawtooth',a,{a:.015,hold:i==2?.35:.7,det:8,f:[3600,i==2?700:2200],pan:(j/(L.length-1)-.5)*1.2,to:K.bus,dl:.2}));if(i)play('kick',.6,{t:a});if(i==2){play('crash',.22,{t:a});note(38+z,3,.16,'triangle',a,{to:K.bus})}}[74,78,81,86].forEach((n,i)=>note(n+z,1,.06,'sine',t+.95+i*.11,{to:K.bus,dl:.5}))}
 else if(was=='play'&&mode=='down'){K.next=K.lvl=0;for(const[i,n]of[62,58,53,50].entries())note(n+z,1.5,.13,'sawtooth',t+.15+i*.28,{a:.03,det:14,f:[1500,220],to:K.bus,dl:.4});play('toml',.6,{t:t+.15,rate:.7});play('toml',.6,{t:t+1,rate:.55})}
 if(mode=='play'){heat=0;K.next=K.lvl=0;fireT=hurtT=0}};
X.step=()=>{const pl=me&&!me.dead&&(G.mode=='play'||G.mode=='clear')&&!PAUSE,t=c.currentTime,A=(p,v,k=.09)=>p.setTargetAtTime(v,t,k);follow();ends();
 for(const g of[S.eg,S.wg])g.gain.value*=.8;const dr=pl&&me.dr,bo=pl&&me.bo,sp=pl?clamp((me.sp||92)/92,.4,2.4):1,tn=pl?Math.min(1.6,Math.abs(me.yr)+Math.abs(me.pr)):0,len=X.len||1,f=(52+26*sp+tn*7+Math.sin(t*2.1)*.8)/len;
 A(N.o1.frequency,f*(dr?.55:1),dr?.3:.12);A(N.o2.frequency,f*1.012*(dr?.55:1),dr?.3:.12);A(N.o3.frequency,f*.5*(dr?.55:1),.12);A(N.ef.frequency,dr?160:bo?1500:560+tn*220);A(N.eg.gain,pl&&!dr?bo?.13:.085:0,dr?.16:.08);A(N.bf.frequency,dr?1900:bo?820:420);A(N.bg.gain,pl?dr?.035:bo?.42:.10+tn*.035:0);A(K.mlp.frequency,dr?520:14000,.09);
 if(!pl||G.mode!='play')return;
 // locking on: quicker and higher until it holds
 if(G.lock>0&&G.lock<1&&G.mi>0&&t-lockT>.17-.1*G.lock){lockT=t;note(74+G.lock*7,.035,.09,'square',t,{to:K.bus,f:[4200,2600]})}
 // a raider tearing past your ear
 if(t-flyT>.35)for(const e of ships){if(e==me||!e.d.eng||e.hid||e.gone||e.dead)continue;const d=D3(e,me),o=e._d||999;e._d=d;if(d<105&&o<=d&&(e._a||0)&&t-(e._f||0)>2.5&&Math.hypot(e.vx-me.vx,e.vy-me.vy,e.vz-me.vz)>60){e._f=flyT=t;const w=where(e.x,e.y,e.z);play('fly',.5*(1.15-d/125),{rate:e.ty=='brute'?.6:rr(.9,1.12),pan:w.pan*1.1>1?1:w.pan,send:.12});break}e._a=d<o}};
// paused means quiet (picking a perk is not a pause), unless you've just picked another tune on the settings page and want to hear it
const hush=()=>{if(!PAUSE||!$('pk').classList.contains('off')){pickM=null;return false}if(pickM==null)pickM=SAVE.mus||0;return pickM==(SAVE.mus||0)};
// while a fight on foot or Ringfall is open it has its own music, so everything here fades out and then sleeps
let gone=0;const away=s=>{const v=!!(LDF||RGF),k=s.c;if(!k)return v;const g=s.g.gain,t=performance.now();if(v){if(!gone){gone=t;g.cancelScheduledValues(k.currentTime);g.setTargetAtTime(0,k.currentTime,.12)}else if(t-gone>700&&k.state=='running')k.suspend()}else if(gone){gone=0;if(!document.hidden)k.resume();g.cancelScheduledValues(k.currentTime);g.setTargetAtTime(s.on?.5:0,k.currentTime,.25)}return v};
const live=()=>X.on&&X.ready&&S==snd&&(G.mode=='play'||G.mode=='clear'||G.mode=='down');X.live=live;
{const i0=snd.init;snd.init=function(){i0.call(this);if(this.c&&this.c!=c)init(this)};for(const k in F){const o=snd[k];snd[k]=function(...a){return live()?F[k](...a):o.apply(this,a)}}
 const t0=snd.tick2;snd.tick2=function(){if(away(this))return;if(K){N.hu.gain.setTargetAtTime(hush()?0:1,c.currentTime,.07);N.lg.gain.setTargetAtTime(live()&&SAVE.oldTunes?2.4:1,c.currentTime,.1)}if(live()&&this.c.state=='running'){if(this.lp)this.lp.frequency.value+=((me&&me.dr?420:3000)-this.lp.frequency.value)*.07;if(MUS.cur&&MUS.cur!=song){song=MUS.cur;K.echo(MUS.TR[song].bpm)}X.step();if(!hush())MUS.tick(this,this.c)}else{if(c)for(const g of[N.eg,N.bg])g.gain.setTargetAtTime(0,c.currentTime,.08);if(G.mode!=mode)mode=G.mode;t0.call(this)}};
 for(const id of['contact',...Object.keys(SONG)]){const p0=MUS.TR[id].p,T=SONG[id];MUS.TR[id].p=(k,b,o,hot,q)=>!live()||SAVE.oldTunes||MUS.cur!=id?p0(k,b,o,hot,q):T?K.band(T,k,o.t,q,want):X.play(k,b,o.t,q)}
 // each kill in a row rings one note higher, always in the tune's own scale
 const k0=onKill;onKill=function(e,by){k0(e,by);if(by==me&&e.team&&live()&&e.d.eng){const t=c.currentTime;streak=t-streakT<9?Math.min(streak+1,7):0;streakT=t;const n=[74,77,79,81,84,86,89,91][streak]+key();note(n,.7,.10,'triangle',t+.05,{to:K.bus,dl:.35});note(n+12,.4,.035,'sine',t+.05,{to:K.bus});note(n+7,.6,.05,'sine',t+.12,{to:K.bus,dl:.3})}}}
// quiet while the page is out of sight, and awake again after a call or a switch to another app
 document.addEventListener('visibilitychange',()=>{if(snd.c)document.hidden?snd.c.suspend():gone||snd.c.resume()});for(const n of['pointerdown','keydown'])addEventListener(n,()=>{if(snd.c&&snd.c.state!='running'&&!document.hidden&&!gone)snd.c.resume()},true);
return X})();
