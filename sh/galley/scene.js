// Writes every triangle of one of the ship's rooms, and where each patch sits in its light picture, for light.py: node scene.js <galley, engine or cockpit> <out folder>
const fs=require('fs'),path=require('path'),[,,room,out]=process.argv,R=n=>fs.readFileSync(path.join(__dirname,'..',n+'_geo.js'),'utf8');
const {q,g}=new Function(R('ship')+R(room)+`;return{g:${room}Geo(),q:${({galley:'GLR',engine:'ENG',cockpit:'COK'})[room]}}`)();
// each lamp: where, how bright, which colour, how big; g:1 is the reactor, kept apart because its light flickers
const L=q.lights||[...q.bulbs.map(p=>({p,w:.66,c:'warm',r:.05})),...q.cool.map(p=>({p,w:1.3,c:'cool',r:.05})),{p:q.lamp,w:1.7,c:'warm',r:.07},...q.extra];
fs.mkdirSync(out,{recursive:true});const w=(n,A,T)=>fs.writeFileSync(path.join(out,n+'.bin'),Buffer.from(new T(A).buffer));
w('P',g.P,Float32Array);w('N',g.N,Float32Array);w('LM',g.LM,Float32Array);w('C',g.C,Float32Array);w('K',g.K,Float32Array);w('I',g.I,Int32Array);
fs.writeFileSync(path.join(out,'info.json'),JSON.stringify({W:g.LW,H:g.LH,charts:g.charts,lights:L,sun:q.sun,sunw:q.sunw||1}));console.log(g.I.length/3,'triangles',g.charts.length,'patches',g.LW,'x',g.LH);
