// Opens a crew model packed by pack.mjs. This text goes at the top of every packed file, so each one opens itself.
// q: {v: vertices, f: faces, e: extra value sets, t: frequency tables, d: the packed numbers (base64)}. Gives back the same numbers that went in.
function(q){
const s=atob(q.d),B=new Uint8Array(s.length);for(let i=0;i<s.length;i++)B[i]=s.charCodeAt(i);
// the entropy decoder (rANS, 12-bit tables): one table for each kind of number. A symbol is how many bits a number has, and its lower bits follow as they are
const S=q.t.map(t=>{const o=new Uint8Array(4096),f=[],c=[];let n=0;t.forEach((k,i)=>{f[i]=k;c[i]=n;o.fill(i,n,n+=k)});return{o,f,c}});
let a=q.r,x=B[0]|B[1]<<8|B[2]<<16|B[3]<<24;x>>>=0;let p=4,w=0,wn=0;
const sym=k=>{const t=S[k],m=x&4095,y=t.o[m];x=t.f[y]*(x>>>12)+m-t.c[y];while(x<8388608)x=(x<<8|B[p++])>>>0;return y},
bits=n=>{while(wn<n){w|=B[a++]<<wn;wn+=8}const v=w&(1<<n)-1;w>>>=n;wn-=n;return v},
num=k=>{const n=sym(k);if(!n)return 0;const v=n>1?1<<n-1|bits(n-1):1;return v&1?-(v+1>>1):v>>1},
V=q.v,P=new Int16Array(V*3),N=new Int8Array(V*3),U=new Uint16Array(V*2),J=new Uint8Array(V*4),W=new Uint8Array(V*4),E=q.e?new Uint8Array(V*2):null,I=new(V>65535?Uint32Array:Uint16Array)(q.f*3),
// edges still waiting for the face on their other side: edge k runs from fr[k] to to[k], with corner op[k] opposite. hO lists those leaving a corner and hQ those reaching it, newest first
L=q.f*3+3,A=()=>new Int32Array(L),fr=A(),to=A(),op=A(),nO=A(),nQ=A(),on=new Uint8Array(L),hO=new Int32Array(V).fill(-1),hQ=new Int32Array(V).fill(-1),G=A();let ne=0,ng=0,nv=0,ni=0;
const cut=(h,n,v,k)=>{let i=h[v];if(i==k)h[v]=n[k];else{while(n[i]!=k)i=n[i];n[i]=n[k]}},shut=k=>{on[k]=0;cut(hO,nO,fr[k],k);cut(hQ,nQ,to[k],k)},
side=(b,c,d)=>{for(let k=hO[b];k>=0;k=nO[k])if(to[k]==c){shut(k);return}const k=ne++;fr[k]=c;to[k]=b;op[k]=d;on[k]=1;nO[k]=hO[c];hO[c]=k;nQ[k]=hQ[b];hQ[b]=k;G[ng++]=k},
face=(b,c,d)=>{I[ni++]=b;I[ni++]=c;I[ni++]=d;side(b,c,d);side(c,d,b);side(d,b,c)},
pick=(h,n,e,v,i)=>{let k=h[v];while(i--)k=n[k];return e[k]},
// a new vertex, guessed from the edge (b,c) it sits across and the corner (d) on the edge's other side
vert=(b,c,d)=>{const v=nv++;let i;for(i=0;i<3;i++){P[v*3+i]=P[b*3+i]+P[c*3+i]-P[d*3+i]+num(i);N[v*3+i]=(N[b*3+i]+N[c*3+i]>>1)+num(3+i)}for(i=0;i<2;i++)U[v*2+i]=U[b*2+i]+U[c*2+i]-U[d*2+i]+num(6+i);
const h=sym(8),r=h==1?c:b;for(i=0;i<4;i++)J[v*4+i]=h<2?J[r*4+i]:J[b*4+i]+num(9);let l=255;for(i=0;i<3;i++){W[v*4+i]=W[r*4+i]+num(10);l-=W[v*4+i]}W[v*4+3]=l+num(11);if(E)for(i=0;i<2;i++)E[v*2+i]=E[b*2+i]+num(12);return v};
while(ni<I.length){
if(!ng){const c=[];for(let i=0;i<3;i++)if(sym(14))c.push(nv-1-bits(17));else{const b=i?c[0]:nv?nv-1:0;c.push(vert(b,b,b))}face(...c);continue}
const k=G[--ng];if(!on[k])continue;const b=fr[k],c=to[k],y=sym(13);
// what lies across this edge: 0 nothing, 1 a new corner, 2 any corner by number, or one that a waiting edge already leads to
if(!y)shut(k);else face(b,c,y==1?vert(b,c,op[k]):y==2?bits(17):y&1?pick(hO,nO,to,c,y-3>>1):pick(hQ,nQ,fr,b,y-4>>1))}
return{p:P,n:N,u:U,si:J,sw:W,i:I,...(E?{a:E}:{})}}
