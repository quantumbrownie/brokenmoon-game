// ---------------- what the ship's rooms are built from: sheets, boxes, turned shapes, pipes, doorways ----------------
// Plain sums with no 3D library, so sh/galley/ can run the same code to work the light out.
const SURF={PAINT:0,METAL:1,WOOD:2,FLOOR:3,TOP:4,MATTE:5,GLOW:6,GLASS:7,SHELL:8};// kinds of surface
// build(kit) makes one room; what comes back is its surfaces, and where each one's light is stored
function shipGeo(build){const{PAINT,METAL,WOOD,FLOOR,TOP,MATTE,GLOW,GLASS,SHELL}=SURF,P=[],N=[],UV=[],LM=[],C=[],K=[],I=[],charts=[],RES=46;let seed=7;
 const R=(a=1,b)=>{seed=seed*16807%2147483647;const v=seed/2147483647;return b==null?v*a:a+v*(b-a)},pk=a=>a[R()*a.length|0],lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mixv=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 // Longshore's colours
 const SLATE='#5277ab',SLATE2='#4a6d9e',CHAR='#3c4046',CHAR2='#26292d',OFF='#c6cbcf',RED='#b02a22',STEEL='#a4a9ae',STEEL2='#787e85',OAK='#a9743f',OAK2='#8a5a30',PALE='#c39a63',COPPER='#c87a4a',WARM='#ffc27a';
 // a sheet of points f(u,v), with its own patch of the light picture. o: a point behind the surface (or in front, with inn)
 const grid=(f,nu,nv,{k=0,c=OFF,g=0,o=null,inn=0,su,sv,nf=null,res=RES,col=null}={})=>{const b=P.length/3,q=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)q.push(f(i/nu,j/nv));const at=(i,j)=>q[j*(nu+1)+i];
  if(su==null){su=0;const j=nv>>1;for(let i=0;i<nu;i++)su+=len(sub(at(i+1,j),at(i,j)))}if(sv==null){sv=0;const i=nu>>1;for(let j=0;j<nv;j++)sv+=len(sub(at(i,j+1),at(i,j)))}
  const w=Math.max(2,Math.min(620,Math.ceil(su*res)+1)),h=Math.max(2,Math.min(620,Math.ceil(sv*res)+1)),ch={b,nu,nv,w,h};charts.push(ch);const l=lin(c),ou=R(9),ov=R(9);if(k==WOOD&&sv>su)g=1;// the grain runs the long way
  const e=1e-3,nn=(u,v)=>{if(nf)return nf(u,v);const u0=Math.max(0,u-e),u1=Math.min(1,u+e),v0=Math.max(0,v-e),v1=Math.min(1,v+e);return nrm(cross(sub(f(u1,v),f(u0,v)),sub(f(u,v1),f(u,v0))))};
  let s=1;{const u=(Math.floor(nu/2)+.5)/nu,v=(Math.floor(nv/2)+.5)/nv,a=f(u,v),n=nn(u,v);if(o)s=(dot(n,sub(a,o))<0)!=!!inn?-1:1}
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=at(i,j),n=nn(u,v);P.push(...p);N.push(n[0]*s,n[1]*s,n[2]*s);UV.push(ou+u*su,ov+v*sv);LM.push(u,v);C.push(...(col?lin(col(u,v)):l));K.push(k,g)}
  // which way round the triangles go follows the normal
  const tri=(a,b_,d)=>{const x=i=>P.slice(i*3,i*3+3),n=cross(sub(x(b_),x(a)),sub(x(d),x(a))),m=[0,1,2].map(i=>N[a*3+i]+N[b_*3+i]+N[d*3+i]);if(len(n)<1e-9)return;dot(n,m)<0?I.push(a,d,b_):I.push(a,b_,d)};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,d=a+nu+1;tri(a,a+1,d+1);tri(a,d+1,d)}return ch};
 // a box with softened edges; ry turns it, rz tips it. skip: faces nobody sees, as letters x X y Y z Z (capital = the positive side)
 const FA={X:[[1,0,0],[0,0,1],[0,1,0]],x:[[-1,0,0],[0,0,1],[0,1,0]],Y:[[0,1,0],[1,0,0],[0,0,1]],y:[[0,-1,0],[1,0,0],[0,0,1]],Z:[[0,0,1],[1,0,0],[0,1,0]],z:[[0,0,-1],[1,0,0],[0,1,0]]};
 const box=(w,h,d,x,y,z,c,k=PAINT,{ry=0,rz=0,rx=0,b=.006,skip='',g=0,res=RES}={})=>{const S=[w/2,h/2,d/2],cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz),cx=Math.cos(rx),sx=Math.sin(rx),rot=p=>{let[a,e,f]=p;[e,f]=[e*cx-f*sx,e*sx+f*cx];[a,e]=[a*cz-e*sz,a*sz+e*cz];return[a*cy+f*sy,e,-a*sy+f*cy]},pt=p=>{const q=rot(p);return[q[0]+x,q[1]+y,q[2]+z]};b=Math.min(b,...S.map(v=>v*.45));const F={};
  for(const s in FA){if(skip.includes(s))continue;const[n,U,V]=FA[s],ax=n.findIndex(v=>v),ua=U.findIndex(v=>v),va=V.findIndex(v=>v),nr=rot(n),f=(u,v)=>{const p=[0,0,0];p[ax]=n[ax]*S[ax];p[ua]=(u*2-1)*(S[ua]-b);p[va]=(v*2-1)*(S[va]-b);return pt(p)};F[s]=grid(f,1,1,{k,c,g,nf:()=>nr,su:S[ua]*2,sv:S[va]*2,res})}
  // the edges borrow the light of the face beside them
  if(b>.002)for(const[a,e]of['XY','Xy','xY','xy','XZ','Xz','xZ','xz','YZ','Yz','yZ','yz']){const A=F[a],B=F[e];if(!A||!B)continue;const na=FA[a][0],nb=FA[e][0],ia=na.findIndex(v=>v),ib=nb.findIndex(v=>v),ic=3-ia-ib,v0=P.length/3;for(const s of[-1,1]){for(const[fc,n]of[[A,na],[B,nb]]){let best=0,bd=9;const p=[0,0,0];p[ic]=s*(S[ic]-b);p[ia]=na[ia]*(S[ia]-(n==na?0:b));p[ib]=nb[ib]*(S[ib]-(n==nb?0:b));const w_=pt(p);for(let i=0;i<4;i++){const q=(fc.b+i)*3,t=Math.hypot(P[q]-w_[0],P[q+1]-w_[1],P[q+2]-w_[2]);if(t<bd){bd=t;best=fc.b+i}}P.push(...w_);N.push(...nrm(rot(na.map((v,i)=>v*(n==na?.8:.5)+nb[i]*(n==nb?.8:.5)))));UV.push(UV[best*2],UV[best*2+1]);LM.push(-1-best,0);C.push(...lin(c));K.push(k,K[best*2+1])}}
   const T=(i,j,l)=>{const x_=m=>P.slice(m*3,m*3+3),n=cross(sub(x_(j),x_(i)),sub(x_(l),x_(i))),m=[0,1,2].map(q=>N[i*3+q]);dot(n,m)<0?I.push(i,l,j):I.push(i,j,l)};T(v0,v0+1,v0+3);T(v0,v0+3,v0+2)}
  return F};
 // a shape spun round an upright line: pr = [radius, height] from the bottom up, on the outside. ax 'x' or 'z' lays it on its side
 const lathe=(pr,x,y,z,c,k=METAL,{n=20,ax='y',g=0,res=RES,tilt=0}={})=>{const L=[0];for(let i=1;i<pr.length;i++)L.push(L[i-1]+Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]));const T=L[L.length-1],put=(r,h,a)=>{let p=[Math.cos(a)*r,h,Math.sin(a)*r];if(tilt)p=[p[0]*Math.cos(tilt)-p[1]*Math.sin(tilt),p[0]*Math.sin(tilt)+p[1]*Math.cos(tilt),p[2]];if(ax=='x')p=[p[1],p[2],p[0]];if(ax=='z')p=[p[0],p[2],p[1]];return p};
  // corners sharper than about 35 degrees stay sharp: they get two rows of points
  const rows=[];for(let i=0;i<pr.length;i++){const sg=j=>{const d=[pr[j+1][0]-pr[j][0],pr[j+1][1]-pr[j][1]],l=Math.hypot(...d)||1;return[d[1]/l,-d[0]/l]},a=i?sg(i-1):null,b=i<pr.length-1?sg(i):null;if(a&&b&&a[0]*b[0]+a[1]*b[1]<.82){rows.push([pr[i],a,L[i]/T],[pr[i],b,L[i]/T])}else{const m=a&&b?[a[0]+b[0],a[1]+b[1]]:a||b,l=Math.hypot(...m);rows.push([pr[i],[m[0]/l,m[1]/l],L[i]/T])}}
  const nv=rows.length-1,R0=Math.max(...pr.map(q=>q[0])),ch=grid((u,v)=>{const q=rows[Math.round(v*nv)],p=put(q[0][0],q[0][1],u*Math.PI*2);return[p[0]+x,p[1]+y,p[2]+z]},n,nv,{k,c,g,res,su:Math.PI*2*R0,sv:T,nf:(u,v)=>{const q=rows[Math.round(v*nv)];return put(q[1][0],q[1][1],u*Math.PI*2)}});
  // rows sit at their true place in the light picture
  for(let j=0;j<=nv;j++)for(let i=0;i<=n;i++)LM[(ch.b+j*(n+1)+i)*2+1]=rows[j][2];ch.rv=rows.map(r=>r[2]);return ch};
 const cyl=(r,h,x,y,z,c,k,o={})=>lathe([[0,-h/2],[r-.003,-h/2],[r,-h/2+.003],[r,h/2-.003],[r-.003,h/2],[0,h/2]],x,y,z,c,k,o);
 // a round bar along a path
 const tube=(pts,r,c,k=METAL,{n=8,g=0,res=RES,shut=0,flat=1}={})=>{const m=pts.length-1,D=pts.map((p,i)=>nrm(sub(pts[shut?(i+1)%m:Math.min(m,i+1)],pts[shut?(i-1+m)%m:Math.max(0,i-1)])));let a=Math.abs(D[0][1])<.9?[0,1,0]:[1,0,0];const FR=D.map(d=>{const s=nrm(cross(d,a));a=cross(s,d);return[s,[...a]]});return grid((u,v)=>{const i=Math.min(m,Math.round(v*m)),t=u*Math.PI*2,q=pts[i],[s,b]=FR[i];return q.map((w,j)=>w+(s[j]*Math.cos(t)+b[j]*Math.sin(t)*flat)*r)},n,m,{k,c,g,res,nf:(u,v)=>{const i=Math.min(m,Math.round(v*m)),t=u*Math.PI*2,[s,b]=FR[i];return s.map((w,j)=>w*Math.cos(t)+b[j]*Math.sin(t))}})};
 const ring=(o,R1,R2,r,n,c,k,U,V,op)=>tube([...Array(n+1)].map((_,i)=>{const t=i/n*Math.PI*2;return o.map((q,j)=>q+U[j]*Math.cos(t)*R1+V[j]*Math.sin(t)*R2)}),r,c,k,{shut:1,...op}),
  disc=(o,R1,R2,U,V,c,k,op={})=>{const nr=nrm(cross(U,V)),s=op.s||1;return grid((u,v)=>{const t=u*Math.PI*2;return o.map((q,j)=>q+(U[j]*Math.cos(t)*R1+V[j]*Math.sin(t)*R2)*v)},28,1,{k,c,su:R1*6,sv:R1,...op,nf:()=>nr.map(q=>q*s)})};
 // a rounded doorway, w to each side and h high; and an end wall with one in it, z across it and dir the way it faces
 const arch=(t,w,h)=>{const hs=h-w,Lr=2*hs+Math.PI*w;let s=t*Lr;if(s<hs)return[w,s];s-=hs;if(s<Math.PI*w){const a=s/w;return[Math.cos(a)*w,hs+Math.sin(a)*w]}return[-w,hs-(s-Math.PI*w)]},
  DW=.56,DH=2.14,wall=(z,dir,outl,dp=.20)=>{const f=(u,v)=>{const a=arch(u,DW,DH),q=outl(u*.999+.0005);return[a[0]+(q[0]-a[0])*v,a[1]+(q[1]-a[1])*v,z]},q=(a,b,c,k)=>grid((u,v)=>f(u,a+(b-a)*v),96,10,{k,c,nf:()=>[0,0,dir],su:5.6,sv:1.35*(b-a)});q(0,1,SLATE2,SHELL);
   // a sleeve through the wall, a heavy frame and its bolts
   grid((u,v)=>{const a=arch(u,DW,DH);return[a[0],a[1],z-dir*dp*v]},48,1,{k:PAINT,c:CHAR,o:[0,1,z],inn:1});grid((u,v)=>{const pr=[[0,0],[0,.05],[.02,.065],[.10,.065],[.12,.05],[.12,0]][Math.round(v*5)],a=arch(u,DW+pr[0]-.004,DH+pr[0]-.004);return[a[0],a[1],z+dir*pr[1]]},48,5,{k:PAINT,c:CHAR,o:[0,1.2,z-dir*.6]});
   for(let i=1;i<20;i++){const a=arch(i/20,DW+.06,DH+.06);lathe([[.016,0],[.016,.008],[.009,.014],[0,.015]].map(p=>[p[0],p[1]*dir]).sort(()=>0),a[0],a[1],z+dir*.064,STEEL2,METAL,{n:8,ax:'z',res:20})}
   // a hoop where the end wall meets the shell
   tube([...Array(65)].map((_,i)=>{const p=outl(i/64);return[p[0]*.985,p[1]*.985+.01,z+dir*.03]}),.055,CHAR,PAINT,{n:8})};
 const door=(z,dir,w,h,c)=>grid((u,v)=>{const y=h*v,q=y-(h-w),x=q>0?Math.sqrt(Math.max(w*w-q*q,0)):w;return[(u*2-1)*x,y,z]},2,28,{k:PAINT,c,nf:()=>[0,0,dir],su:w*2,sv:h});
 // one face of the sliding door: a stripe, a wheel and a small round window. Flat enough to slide into the wall
 const hatch=(z,dir,gc,gg)=>{const U=[1,0,0],V=[0,1,0],w=DW+.05,h=DH+.05;door(z,dir,w,h,OFF);grid((u,v)=>[(u*2-1)*w,.55+v*.12,z+dir*.004],1,1,{k:PAINT,c:RED,nf:()=>[0,0,dir]});tube([...Array(41)].map((_,i)=>{const p=arch(i/40,w,h);return[p[0],p[1],z-dir*.02]}),.022,CHAR2,MATTE,{n:6,res:20});
  for(const y of[.30,1.34])box(DW*1.62,.05,.03,0,y,z+dir*.012,SLATE2,PAINT);ring([0,1.02,z+dir*.055],.16,.16,.013,24,RED,PAINT,U,V);for(let i=0;i<3;i++){const a=i*Math.PI/3+.3,c=Math.cos(a)*.16,s=Math.sin(a)*.16;tube([[c,1.02+s,z+dir*.055],[-c,1.02-s,z+dir*.055]],.009,STEEL2)}cyl(.045,.05,0,1.02,z+dir*.03,STEEL2,METAL,{ax:'z'});
  ring([0,1.66,z+dir*.02],.14,.14,.022,26,CHAR,PAINT,U,V);disc([0,1.66,z+dir*.016],.14,.14,U,V,gc,GLOW,{g:gg,s:dir})};
 // ---- windows. The panes stand just proud of the wall inside a deep frame
 const port=(wx,m,z,y,r)=>{const x=wx(y),e=.02,q=[wx(y+e)-wx(y-e),2*e],l=Math.hypot(...q),V=[m*q[0]/l,q[1]/l,0],n=[-m*q[1]/l,q[0]/l,0],o=[m*x,y,z],at=d=>o.map((v,i)=>v+n[i]*d);const L2=[[r+.075,-.02],[r+.075,.075],[r+.06,.095],[r+.015,.10],[r,.09],[r-.012,.055]];grid((u,v)=>{const s=L2[Math.round(v*5)],t=u*Math.PI*2,b=at(s[1]);return b.map((w,i)=>w+([0,0,1][i]*Math.cos(t)+V[i]*Math.sin(t))*s[0])},32,5,{k:PAINT,c:'#7d848b',o:at(-.4)});disc(at(.058),r,r,[0,0,1],V,'#ffffff',GLASS,{s:dot(cross([0,0,1],V),n)>0?1:-1});for(let i=0;i<12;i++){const t=(i+.5)*Math.PI/6,b=at(.097);const c=b.map((w,j)=>w+([0,0,1][j]*Math.cos(t)+V[j]*Math.sin(t))*(r+.04));grid((u,v)=>{const a=u*Math.PI*2,h=v*Math.PI/2;return c.map((w,j)=>w+([0,0,1][j]*Math.cos(a)+V[j]*Math.sin(a))*Math.cos(h)*.011+n[j]*Math.sin(h)*.009)},6,2,{k:METAL,c:STEEL2,res:20,o:at(-.3)})}};
 const mug=(x,y,z,c,a)=>{lathe([[0,0],[.036,0],[.040,.005],[.041,.092],[.038,.094],[.036,.09],[.035,.012],[0,.012]],x,y,z,c,PAINT,{n:20});tube([0,.25,.5,.75,1].map(t=>{const q=.018+.056*t,r=.040+.026*Math.sin(t*Math.PI);return[x+Math.cos(a)*r,y+q,z+Math.sin(a)*r]}),.005,c,PAINT,{n:6,res:20})};
 build({...SURF,I,R,pk,lin,sub,cross,len,nrm,dot,mixv,SLATE,SLATE2,CHAR,CHAR2,OFF,RED,STEEL,STEEL2,OAK,OAK2,PALE,COPPER,WARM,grid,box,lathe,cyl,tube,ring,disc,arch,DW,DH,wall,door,hatch,port,mug});
 // ---- lay the patches out in the light picture, tallest first
 const LW=1024,ord=charts.map((_,i)=>i).sort((a,b)=>charts[b].h-charts[a].h||a-b);let x=1,y=1,r=0;for(const i of ord){const c=charts[i];if(x+c.w+1>LW){x=1;y+=r+1;r=0}c.x=x;c.y=y;x+=c.w+1;r=Math.max(r,c.h)}const LH=Math.ceil((y+r+1)/64)*64;
 for(const c of charts)for(let i=c.b,e=c.b+(c.nu+1)*(c.nv+1);i<e;i++){LM[i*2]=(c.x+.5+LM[i*2]*(c.w-1))/LW;LM[i*2+1]=(c.y+.5+LM[i*2+1]*(c.h-1))/LH}for(let i=0;i<LM.length;i+=2)if(LM[i]<0){const b=-1-LM[i];LM[i]=LM[b*2];LM[i+1]=LM[b*2+1]}
 return{P,N,UV,LM,C,K,I,charts,LW,LH}}
