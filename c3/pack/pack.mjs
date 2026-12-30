// Packs the crew models for the games: node c3/pack/pack.mjs [--check] [id ...]
// Reads c3/full/<file>.js, writes a much smaller file that opens itself (unpack.js) to sh/out and bm. Every number that the
// games draw comes out exactly as it went in, and this checks that. Only what is never drawn is left out: the parts of Barty under
// his shirt and his old head, which the games used to skip each time they loaded him.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import vm from 'vm';import {createHash} from 'crypto';import {execFileSync} from 'child_process';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HERE,'../..'),FULL=path.join(ROOT,'c3/full');
const UN=fs.readFileSync(path.join(HERE,'unpack.js'),'utf8').split('\n').filter(l=>!l.startsWith('//')).join('\n').trim(),unpack=(0,eval)('('+UN+')');
const un=(s,K)=>{const b=Buffer.from(s,'base64');return new K(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
function pack(m,I){// m: {p,n,u,si,sw,a?} as arrays, I: the faces' corners
 const F=I.length/3,old=m.p.length/3,at=new Map(),key=(b,c)=>b*old+c,add=(k,f)=>{const l=at.get(k);l?l.push(f):at.set(k,[f])},used=new Uint8Array(F),id=new Int32Array(old).fill(-1),from=[];
 for(let f=0;f<F;f++)for(let i=0;i<3;i++)add(key(I[f*3+i],I[f*3+(i+1)%3]),f);
 const E=m.a?new Uint8Array(m.a):null,out=[],raw=[],put=(k,s)=>out.push([k,s]),bits=(v,n)=>raw.push([v,n]),
 num=(k,v,size)=>{v=((v%size)+size)%size;if(v>=size/2)v-=size;const z=v<0?-2*v-1:2*v,n=z?32-Math.clz32(z):0;put(k,n);if(n>1)bits(z&(1<<n-1)-1,n-1)};
 // the unpacker's own steps, in the old corner numbers
 const L=F*3+3,A_=()=>new Int32Array(L),fr=A_(),to=A_(),op=A_(),nO=A_(),nQ=A_(),on=new Uint8Array(L),hO=new Int32Array(old).fill(-1),hQ=new Int32Array(old).fill(-1),G=[],P=m.p,N=m.n,U=m.u,J=m.si,W=m.sw;let done=0,nf=0,ne=0;
 const vert=(v,b,c,d)=>{id[v]=from.length;from.push(v);const z=b<0,g=(A,x,k,i)=>x<0?0:A[x*k+i];let i;
  for(i=0;i<3;i++){num(i,P[v*3+i]-(g(P,b,3,i)+g(P,c,3,i)-g(P,d,3,i)),65536);num(3+i,N[v*3+i]-(g(N,b,3,i)+g(N,c,3,i)>>1),256)}for(i=0;i<2;i++)num(6+i,U[v*2+i]-(g(U,b,2,i)+g(U,c,2,i)-g(U,d,2,i)),65536);
  const same=x=>[0,1,2,3].every(i=>J[v*4+i]==g(J,x,4,i)),h=same(b)?0:same(c)?1:2,r=h==1?c:b;put(8,h);for(i=0;i<4;i++)if(h>1)num(9,J[v*4+i]-g(J,b,4,i),256);
  let l=255;for(i=0;i<3;i++){num(10,W[v*4+i]-g(W,r,4,i),256);l-=W[v*4+i]}num(11,W[v*4+3]-l,256);if(E)for(i=0;i<2;i++)num(12,E[v*2+i]-g(E,b,2,i),256)},
 cut=(h,n,v,k)=>{let i=h[v];if(i==k)h[v]=n[k];else{while(n[i]!=k)i=n[i];n[i]=n[k]}},shut=k=>{on[k]=0;cut(hO,nO,fr[k],k);cut(hQ,nQ,to[k],k)},
 side=(b,c,d)=>{for(let k=hO[b];k>=0;k=nO[k])if(to[k]==c)return shut(k);const k=ne++;fr[k]=c;to[k]=b;op[k]=d;on[k]=1;nO[k]=hO[c];hO[c]=k;nQ[k]=hQ[b];hQ[b]=k;G.push(k)},
 face=(b,c,d)=>{done++;side(b,c,d);side(c,d,b);side(d,b,c)},
 find=(h,n,e,v,w)=>{let i=0;for(let k=h[v];k>=0;k=n[k],i++)if(e[k]==w)return i;return -1},
 take=(b,c)=>{for(const f of at.get(key(b,c))||[])if(!used[f]){used[f]=1;for(let i=0;i<3;i++)if(I[f*3+i]==b&&I[f*3+(i+1)%3]==c)return I[f*3+(i+2)%3]}return -1};
 while(done<F){
  if(!G.length){while(used[nf])nf++;used[nf]=1;const c=[...I.subarray(nf*3,nf*3+3)];c.forEach((v,i)=>{if(id[v]>=0){put(14,1);bits(from.length-1-id[v],17)}else{put(14,0);const b=i?c[0]:from.length?from.at(-1):-1;vert(v,b,b,b)}});face(...c);continue}
  const k=G.pop();if(!on[k])continue;const b=fr[k],c=to[k],v=take(b,c);if(v<0){put(13,0);shut(k);continue}
  if(id[v]<0){put(13,1);vert(v,b,c,op[k])}else{const x=find(hO,nO,to,c,v),y=find(hQ,nQ,fr,b,v);if(x>=0&&x<10)put(13,3+2*x);else if(y>=0&&y<10)put(13,4+2*y);else{put(13,2);bits(id[v],17)}}
  face(b,c,v)}
 // tables: how often each symbol comes up, out of 4096
 const T=Array.from({length:15},()=>[]);for(const[k,s]of out)T[k][s]=(T[k][s]||0)+1;
 const t=T.map(c=>{c=Array.from(c,x=>x||0);if(!c.length)return[4096];const n=c.reduce((a,b)=>a+b),f=c.map(x=>x?Math.max(1,Math.round(x*4096/n)):0);let e=4096-f.reduce((a,b)=>a+b);while(e){const i=f.indexOf(Math.max(...f)),s=e>0?e:Math.max(e,1-f[i]);f[i]+=s;e-=s}return f}),
 cum=t.map(f=>{let n=0;return f.map(x=>(n+=x)-x)});let x=2**23;const B=[];
 for(let i=out.length-1;i>=0;i--){const[k,s]=out[i],f=t[k][s],c=cum[k][s];while(x>=2**19*f){B.push(x&255);x=Math.floor(x/256)}x=Math.floor(x/f)*4096+x%f+c}
 B.push(x>>>24,x>>>16&255,x>>>8&255,x&255);B.reverse();
 const r=B.length;let w=0,wn=0;for(const[v,n]of raw){w+=v*2**wn;wn+=n;while(wn>=8){B.push(w%256);w=Math.floor(w/256);wn-=8}}B.push(w,0,0);
 const q={v:from.length,f:F,...(E?{e:1}:{}),r,t,d:Buffer.from(B).toString('base64')};
 // open it again and compare with what went in
 const o=unpack(q),bad=s=>{throw Error('packing changed the '+s)};
 for(const[k,n]of[['p',3],['n',3],['u',2],['si',4],['sw',4],...(E?[['a',2]]:[])])from.forEach((v,i)=>{for(let j=0;j<n;j++)if(o[k][i*n+j]!=m[k][v*n+j])bad(k)});
 const S=(A,g)=>{const l=[];for(let f=0;f<F;f++){let q=[g(A[f*3]),g(A[f*3+1]),g(A[f*3+2])];const k=q.indexOf(Math.min(...q));l.push([q[k],q[(k+1)%3],q[(k+2)%3]].join())}return l.sort().join(';')};if(S(o.i,v=>from[v])!=S(I,v=>v))bad('faces');
 return q}
// Long Dusk's own page has only these four men. Every game uses the more detailed models, for those who have one, when it draws with WebGPU
const DUSK=['barty.js','barty_fine.js','moss3d.js','moss_fine.js','teo3d.js','teo_fine.js','vale3d.js'];
const J=JSON.stringify,part=(s,IK,drop)=>{const m={p:un(s.p,Int16Array),n:un(s.n,Int8Array),u:un(s.u,Uint16Array),si:un(s.si,Uint8Array),sw:un(s.sw,Uint8Array)};if(s.a)m.a=un(s.a,Uint8Array);let I=un(s.i,IK);
 if(drop)I=I.filter((_,i)=>!drop.some(h=>h[(i/3|0)>>3]>>((i/3|0)&7)&1));return pack(m,new Uint32Array(I))};
const lit=(o,q)=>'Object.assign(U('+J(q)+'),'+J(o)+')';
export function crew(file){// the packed text of one c3/full file
 const w={};vm.runInNewContext(fs.readFileSync(path.join(FULL,file),'utf8'),{window:w});const id=w.B3L?'barty':Object.keys(w.C3)[0],B=w.B3L||w.C3[id],bits=(s)=>s?[un(s,Uint8Array)]:[];
 let top=0;const P=un(B.p,Int16Array);for(let i=1;i<P.length;i+=3)top=Math.max(top,P[i]);
 const rest=(o)=>{const r={};for(const k in o)if(!['p','n','u','si','sw','a','i','hl','d','s','h'].includes(k))r[k]=o[k];return r};
 const s=[lit({...rest(B),top:top/26000},part(B,Uint32Array,[...bits(B.s&&B.s.hl),...bits(B.h&&B.h.d)]))];
 if(B.s)s.push('B.s='+lit(rest(B.s),part(B.s,Uint16Array)));if(B.h)s.push('B.h='+lit(rest(B.h),part(B.h,Uint32Array)));
 return '// packed by c3/pack/pack.mjs from c3/full/'+file+'\n{const U='+UN+',B='+s.join(';')+';'+(id=='barty'?'window.B3L':'(window.C3=window.C3||{}).'+id)+'=B}\n'}
if(process.argv[1]&&fs.realpathSync(process.argv[1])==fileURLToPath(import.meta.url)){const A=process.argv.slice(2),check=A.includes('--check'),want=A.filter(a=>a[0]!='-');let bad=0;
 for(const f of fs.readdirSync(FULL).filter(f=>f.endsWith('.js')&&(!want.length||want.some(w=>f.startsWith(w))))){const s=crew(f),to=['sh/out','bm',...(DUSK.includes(f)?['tp/out']:[])].map(d=>path.join(ROOT,d,f));
  // a more detailed man is made from the model on his page: once that changes (a new head, say), he has to be made again. GitHub's check doesn't fetch those big files, so there git's own names for them do
  const of=check&&fs.existsSync(path.join(ROOT,'c3',f.split('_')[0],'hi'))&&/"of":"(\w+)"/.exec(s),id=f.split('_')[0];if(of){const blob=q=>{const p=`c3/${id}/hi/${q}`,a=path.join(ROOT,p);if(!fs.existsSync(a))return execFileSync('git',['ls-files','-s',p],{cwd:ROOT,encoding:'utf8'}).split(' ')[1];const d=fs.readFileSync(a);return createHash('sha1').update(`blob ${d.length}\0`).update(d).digest('hex')},now=createHash('sha256').update(['p.bin','u.bin','i.bin','col.png'].map(blob).join('')).digest('hex').slice(0,16);
   if(now!=of[1]){console.log(`FAIL c3/${id} has changed since c3/full/${f} was made, so the Mac and iPad would draw the old one. Run b3/fine/crew.py ${id} again (see README)`);bad=1}}
  if(check){for(const p of to)if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!=s){console.log('FAIL '+path.relative(ROOT,p)+' is not what c3/pack/pack.mjs makes from c3/full/'+f);bad=1}}else for(const p of to)fs.writeFileSync(p,s);
  console.log(f,(fs.statSync(path.join(FULL,f)).size/1e6).toFixed(2),'MB ->',(s.length/1e6).toFixed(2))}
 process.exit(bad)}
