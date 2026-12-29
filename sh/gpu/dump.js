// Collects every shader the Hangar and Broken Moon use (they share them all), by playing the Hangar in WebGL: ships, missions, warp jumps, walking about and the ship's rooms.
// node sh/gpu/dump.js <out.json>   saves them, for tp/gpu/translate.py
// node sh/gpu/dump.js --check      fails if any of them has no WebGPU version in out/hangshaders.js
const fs = require('fs'), path = require('path'), http = require('http');
const CHECK = path.join(__dirname, '../../check'), ROOT = path.join(__dirname, '../out');
const { chromium } = require(require.resolve('playwright', { paths: [CHECK, __dirname] }));
const THREE = fs.readFileSync(path.join(CHECK, 'node_modules/three/build/three.min.js'));
const GPU = fs.readFileSync(path.join(__dirname, '../../tp/src/gpu.js'), 'utf8');
const { GPUK, GPUSTD } = new Function(GPU.match(/^const GPUK=.*$/m)[0] + GPU.match(/^const GPUSTD=.*$/m)[0] + ';return{GPUK,GPUSTD}')();

// what to play. Each one runs in its own fresh page
const step = n => `for(let i=0;i<${n};i++)__g.step(1/30);`, wait = `await new Promise(r=>setTimeout(r,250));`;
const walk = (id, lit) => `__g.SAVE.rook='${id}';__g.home('home');${step(5)}__g.draw();__g.walkOn();for(let i=0;i<200&&(i<30||${lit});i++){${wait}${step(1)}}__g.draw();`;
const inside = `__g.home('home');${step(5)}__g.walkOn();${step(4)}__g.WALK.x=3;__g.WALK.z=6;${step(1)}__g.galGo(1);for(let i=0;i<120&&!__g.GIN;i++)${wait}${step(8)}__g.draw();`;
// up or down the ladder between the galley and the cockpit, drawing on the way so the hatch is seen from both sides
const climb = up => `{const W=__g.WALK;Object.assign(W,{sit:null,x:${up ? 1.12 : 0}*1.36,z:${up ? -2.7 : 1.8}*1.36});${step(1)}__g.WSP.find(s=>s.a().some(a=>/^Climb/.test(a[0]))).a()[0][1]();for(let i=0;W.climb&&i<300;i++){${step(1)}if(i%6==0)__g.draw()}${step(5)}__g.draw();if(__g.GLS.deck!=${up})throw new Error('the ladder did not work')}`;
const PLAY = {
  ships: `__g.hangar();${step(20)}__g.draw();`,
  home: `__g.home('home');${step(20)}__g.draw();`,
  ink: `window.__change=1;__g.home('home');${step(5)}__g.draw();document.getElementById('fade').style.opacity=1;${wait}__g.draw();`,
  crew: `__g.home('crew');for(const id of Object.keys(__g.CREW3).filter(id=>!__g.ROUGH[id])){[...document.querySelectorAll('.faces button')][__g.PIL.ids.indexOf(id)].click();__g.crewPage(.1);/* forget the last one */for(let i=0;i<120&&__g.STG.k<1;i++){${wait}__g.crewPage(.1)}if(__g.STG.k<1)throw new Error(id+' did not turn up on the crew page')}`,
  // the more detailed men, which only WebGPU loads by itself
  fine: `for(const c of Object.values(__g.CREW3))if(c[2])c[0]=c[2];`,
  // the flat pictures only show when a model won't load
  flat: `for(const id of Object.keys(__g.CREW3))__g.C3F[id]=1;__g.home('home');${step(5)}__g.walkOn();${step(1)}__g.draw();`,
  jump: `__g.hangar();${step(20)}__g.jumpShip();for(let i=0;i<30;i++){${step(1)}if(i%6==0)__g.draw()}`,
  deck: walk('rookery', '0'), street: walk('rookdrum', '0'), ring: walk('rookring', '!__g.RLS.on'), mantle: walk('rookmant', '!__g.MLS.on'),
  rooms: inside + `for(const z of[0,-4.4,-7,-9.6,-14]){Object.assign(__g.WALK,{x:0,z:z*1.36,y:0,vx:0,vz:0});${step(14)}__g.draw()}` + climb(1) + `for(const z of[2.5,1,-.4]){Object.assign(__g.WALK,{x:0,z:z*1.36,y:z>1?0:3.1,vx:0,vz:0});${step(14)}__g.draw()}` + climb(0),
};
PLAY.fine += PLAY.crew;
for (const id of ['rookring', 'rookdrum', 'rookmant']) PLAY['outside ' + id] = `__g.SAVE.rook='${id}';__g.hangar();${step(30)}__g.draw();__g.home('home');${step(10)}__g.draw();`;
for (let i = 0; i < 4; i++) PLAY['missions ' + i] = `document.getElementById('hf').click();/* out of the hangar the way a player goes, so the dust around the ship is there too */for(let m=${i};m<__g.MS.length;m+=4){__g.start(m);${step(60)}__g.draw();${step(60)}__g.draw()}`;

(async () => {
  const server = http.createServer((q, a) => fs.readFile(path.join(ROOT, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': /js$/.test(q.url) ? 'text/javascript' : 'text/html' }); a.end(e ? '' : b); })).listen(0);
  await new Promise(r => server.once('listening', r));
  const all = {}, add = s => all[s.join('\u0001')] = s;
  // three's own plain materials have stand-ins in gpu.js
  add([...GPUSTD.depth, '{}', 0]); add([...GPUSTD.depth, '{}', 1]); add([...GPUSTD.flat, '{}', 0]); add([...GPUSTD.pic, '{}', 0]);
  const run = async (name, code) => {
    const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 200, height: 120 } });
    page.setDefaultTimeout(150000);
    page.on('pageerror', e => { console.error(name, e.message); process.exitCode = 1; });
    await page.route('**/fonts.g*/**', r => r.abort());
    // everything in a scene is drawn, in view or not, so that nothing depends on where the camera happens to look
    await page.route('**/three@0.147.0/**', r => r.fulfill({ body: THREE + `;window.DUMP=[];THREE.Frustum.prototype.intersectsObject=()=>true;THREE.Material.prototype.onBeforeCompile=function(s){if(/ShaderMaterial$/.test(this.type))DUMP.push([this.vertexShader,this.fragmentShader,JSON.stringify(this.defines||{}),s.instancing?1:0])};`, contentType: 'text/javascript' }));
    await page.addInitScript('window.__hold=1;window.LDGPU=false');
    await page.goto(`http://localhost:${server.address().port}/`);
    await page.waitForFunction(() => !!window.__g, null, { polling: 200 });
    for (const s of await page.evaluate(c => (0, eval)('(async()=>{' + c + ';return DUMP})()'), code)) add(s);
    await browser.close();
  };
  const jobs = Object.entries(PLAY);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await run(...jobs.shift()); }));
  server.close();
  const list = Object.values(all);
  if (process.argv[2] !== '--check') { fs.writeFileSync(process.argv[2], JSON.stringify(list)); console.log(list.length, 'shaders'); return; }
  const have = JSON.parse(fs.readFileSync(path.join(ROOT, 'hangshaders.js'), 'utf8').replace(/^window\.GPUSH=/, '').replace(/;$/, ''));
  const missing = list.filter(s => !have[GPUK(...s)]);
  if (missing.length) { console.log(`FAIL ${missing.length} of ${list.length} Hangar shaders have no WebGPU version. Run sh/gpu/dump.js and tp/gpu/translate.py again (see README).`); process.exitCode = 1; }
  else if (!process.exitCode) console.log(`ok   Hangar and Broken Moon: all ${list.length} shaders have a WebGPU version`);
})().catch(e => { console.error(e); process.exit(1); });
