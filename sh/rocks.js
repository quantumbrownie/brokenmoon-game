// ---------------- rocks you can't see aren't drawn ----------------
// The rocks come in a few big lots, and a lot is drawn whole. Only one rock in twenty or so is in view, so each picture gets lists of its own with just the rocks inside it: 0 for what you see, 1 and 2 for the near and far shadows, 3 for a warp jump's view all round. Lists must not be shared between pictures, because WebGPU reads them all at the end
const ROX=[],rxF=new T.Frustum(),rxM=new T.Matrix4(),rxS=new T.Sphere();
function rockLots(){for(const m of[...AST,...ICE,...BLT]){if(m.rox)continue;const n=m.count,g=m.geometry,c=new Float32Array(n*4);g.computeBoundingSphere();for(let i=0;i<n;i++){m.getMatrixAt(i,rxM);rxS.copy(g.boundingSphere).applyMatrix4(rxM);rxS.center.toArray(c,i*4);c[i*4+3]=rxS.radius*1.02}
  m.rox={m,c,n,L:[0,1,2,3].map(()=>{const l=new T.InstancedMesh(g,m.material,n);l.frustumCulled=false;l.visible=false;l.instanceMatrix.setUsage(T.DynamicDrawUsage);l.count=0;SC.add(l);return l})};ROX.push(m.rox)}}
function rocks(cm,k){if(!LOOK.rocks||EN.id=='worm')return;/* there they move, so where they were at the start is no guide */if(ROX.length<AST.length+ICE.length+BLT.length)rockLots();rxF.setFromProjectionMatrix(rxM.multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse));const P=rxF.planes;
 for(const r of ROX){r.on=r.m.visible;if(!r.on)continue;const l=r.L[k],c=r.c,A=r.m.instanceMatrix.array,B=l.instanceMatrix.array;let n=0,same=true;
  for(let i=0;i<r.n;i++){const j=i*4,x=c[j],y=c[j+1],z=c[j+2],q=-c[j+3];let s=0;for(;s<6;s++){const p=P[s],v=p.normal;if(v.x*x+v.y*y+v.z*z+p.constant<q)break}if(s<6)continue;const a=i*16,b=n*16;if(B[b+12]!=A[a+12]||B[b+13]!=A[a+13]||B[b+14]!=A[a+14]){same=false;for(let t=0;t<16;t++)B[b+t]=A[a+t]}n++}
  r.m.visible=false;l.count=n;l.visible=n>0;if(!same){l.instanceMatrix.updateRange.count=n*16;l.instanceMatrix.needsUpdate=true}}}
// back to whole lots, for anything else that takes a picture
const rocksEnd=()=>{for(const r of ROX)if(r.on){r.on=0;r.m.visible=true;for(const l of r.L)l.visible=false}};
