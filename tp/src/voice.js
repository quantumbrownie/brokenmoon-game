// ---------- short sounds the crew make: a grunt, a hmm, a sigh. The clips are in tp/voice, packed into voicedata.js ----------
// VO.say(kind,chance,wait): one voice at a time, never the same clip twice running, and each kind rests for a while so nobody chatters. Being hurt cuts anything else short
const VO=(()=>{const REST={hurt:.9,effort:2.4,oh:7,hmm:14,sigh:16},LV={hurt:1.35,effort:1.35,oh:1.35,hmm:1.6,sigh:1.8};let ctx=null,B={},now_=null,till=0,at={},was={},idle=0;
 // decoding is off the main thread. A clip begins where the voice does, because some browsers leave a little silence in front
 const load=id=>{const D=VOX[id],c=ctx;if(!D||B[id])return;const O=B[id]={};for(const k in D)O[k]=[],D[k].forEach((s,i)=>{const u=Uint8Array.from(atob(s),x=>x.charCodeAt(0));const p=c.decodeAudioData(u.buffer,b=>{const a=b.getChannelData(0);let q=0;while(q<a.length&&Math.abs(a[q])<.004)q++;O[k].push({b,i,o:Math.max(0,q/b.sampleRate-.004)})},()=>{});p&&p.catch&&p.catch(()=>{})})};
 return{get last(){return now_},
  load(id){const K=SN.kit;if(!K)return;if(ctx!=K.c){ctx=K.c;B={};now_=null;till=0;at={}}load(id)},
  say(k,chance=1,wait=0){const K=SN.kit;if(!K||SV.mute||ctx!=K.c||ctx.state!='running'||Math.random()>chance)return;const L=(B[P.id]||{})[k],t=ctx.currentTime;if(!L||!L.length||t<(at[k]||-99)+REST[k])return;
   if(t<till+.25){if(k!='hurt'||now_.k=='hurt')return;try{now_.g.gain.setTargetAtTime(0,t,.015);now_.s.stop(t+.08)}catch(e){}}
   const C=L.length>1?L.filter(x=>x.i!=was[k]):L,x=C[Math.random()*C.length|0],s=ctx.createBufferSource(),g=K.gain(LV[k]),d=x.b.duration-x.o,w=K.gain(.07);was[k]=x.i;s.buffer=x.b;s.playbackRate.value=.98+Math.random()*.04;s.connect(g);g.connect(SN.out);g.connect(w);w.connect(K.N.vs);s.start(t+wait,x.o);
   if(G.act)K.dip(.72,.3);at[k]=till=t+wait+d;now_={k,i:x.i,s,g,t:t+wait,d};setTimeout(()=>{if(AC&&now_&&now_.s==s)AC.s.talk=Math.max(AC.s.talk,d*.8)},wait*1000)},
  // left standing about, he thinks out loud now and then
  step(dt){if(G.act||P.v.lengthSq()>.3||P.air>0){idle=0;return}if((idle+=dt)>9){idle=-16;VO.say(Math.random()<.7?'hmm':'sigh')}}}})();
