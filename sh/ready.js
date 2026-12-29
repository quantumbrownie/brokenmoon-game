// ---------------- effects that first show in the middle of a fight, made ready while nothing is going on ----------------
// The first time anything is drawn in a new way, the device stops to work out how. That stop used to come with the first shield, explosion or enemy engine. So one of each is drawn here, too small to see, one a frame once the page is up, and all the rest at once if you fly before that. The materials are kept, or the device would forget again
const RDY={l:null,k:[],n:0};
const rdyList=()=>{const add=(o={})=>new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,...o});return[[engG,plumeM],[engG,plG],[engG,plP],[engG,plO],[fbG,FB[0].m.material],[wvG,add({side:T.DoubleSide})],[beamG,add()],[beamG,shM()],[()=>pass(wtM,WMT)],[()=>{wpM.uniforms.S.value=RM.texture;pass(wpM,RW)}],[()=>{inkM.uniforms.A.value=RM.texture;pass(inkM,RW)}],[()=>scarReady()]]};// the last four are the warp jump, the ink between places, and the marks shots leave
function readyStep(){if(RDY.l&&!RDY.l.length||++RDY.n<4)return;const L=RDY.l||(RDY.l=rdyList()),fly=G.mode!='home'&&G.mode!='hang'&&G.mode!='title',g=RDY.g||(RDY.g=new T.Group());g.clear();
 for(const[a,m]of L.splice(0,fly?99:1)){if(!m){a();continue}const o=new T.Mesh(a,m);o.scale.setScalar(1e-5);o.frustumCulled=false;o.layers.set(1);g.add(o);RDY.k.push(m)}
 cam.getWorldDirection(g.position).multiplyScalar(4).add(cam.position);SC.add(g)}
const readyEnd=()=>{if(RDY.g&&RDY.g.parent){SC.remove(RDY.g);RDY.g.clear()}};
