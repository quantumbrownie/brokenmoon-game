// which walls get their own patch of the light picture, and where it lies. The same sums are done when the light is worked out and when it is shown, so nothing but the light itself has to be sent.
const RLW=2048,RLD=3.2;
function ringPack(P,N,n){const q=[],lm=new Float32Array(n*2).fill(-1),qd=new Float32Array(n*4);const L=(i,j)=>Math.hypot(P[i*3]-P[j*3],P[i*3+1]-P[j*3+1],P[i*3+2]-P[j*3+2]),eq=(i,j)=>P[i*3]==P[j*3]&&P[i*3+1]==P[j*3+1]&&P[i*3+2]==P[j*3+2];
 for(let i=0;i+5<n;){if(eq(i,i+3)&&eq(i+2,i+4)&&N[i*3]==N[i*3+15]&&N[i*3+1]==N[i*3+16]&&N[i*3+2]==N[i*3+17]&&Math.abs(L(i,i+1)-L(i+2,i+5))<1e-3){const w=L(i,i+1),h=L(i+1,i+2),up=Math.max(P[i*3+1],P[i*3+4],P[i*3+7]);for(const[k,u,v]of[[0,-1,-1],[1,1,-1],[2,1,1],[3,-1,-1],[4,1,1],[5,-1,1]]){qd[(i+k)*4]=u*w/2;qd[(i+k)*4+1]=v*h/2;qd[(i+k)*4+2]=w;qd[(i+k)*4+3]=h}
   if(w>=1.2&&h>=1.2&&w*h>=2.4&&up>-.4&&!(N[i*3+1]<-.5&&up<.3))q.push([i,Math.min(200,Math.ceil(w*RLD)+1),Math.min(200,Math.ceil(h*RLD)+1)]);i+=6}else i+=3}
 const o=q.map((_,i)=>i).sort((a,b)=>q[b][2]-q[a][2]||a-b);let x=1,y=1,r=0;for(const k of o){const[i,w,h]=q[k];if(x+w+1>RLW){x=1;y+=r+1;r=0}for(const[j,u,v]of[[0,0,0],[1,1,0],[2,1,1],[3,0,0],[4,1,1],[5,0,1]]){lm[(i+j)*2]=x+.5+u*(w-1);lm[(i+j)*2+1]=y+.5+v*(h-1)}q[k].push(x,y);x+=w+1;r=Math.max(r,h)}
 return{lm,qd,q,h:Math.ceil((y+r+1)/64)*64}}
