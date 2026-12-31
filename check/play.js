// Opens each game from its built page, plays a little of it and checks saving. Any error on a page fails the check.
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const THREE_JS = fs.readFileSync(path.join(__dirname, 'node_modules/three/build/three.min.js'));
const BOT = fs.readFileSync(path.join(ROOT, 'bm/lib.py'), 'utf8').match(/BOT='''([\s\S]*?)'''/)[1];
const PLACES = ['dusk', 'salt', 'market', 'glass', 'storm', 'haul'];
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.jpg': 'image/jpeg' };
let failed = 0;
const LIMIT = 9 * 60e3;

const serve = dir => new Promise(done => {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, dir, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    fs.readFile(file, (err, body) => {
      res.writeHead(err ? 404 : 200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(err ? '' : body);
    });
  }).listen(0, () => done(server));
});

// run one check: a fresh browser on one page, then every error it logged
async function check(name, dir, play, { args = [], width = 480, height = 320, webgpu = false, context = {} } = {}) {
  const server = await serve(dir), errors = [], began = Date.now();
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...args] });
  try {
    const page = await browser.newPage({ viewport: { width, height }, ...context });
    page.setDefaultTimeout(120000);
    page.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 400)));
    page.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && errors.push(m.text().slice(0, 400)));
    page.on('response', r => r.status() >= 400 && errors.push(r.status() + ' ' + new URL(r.url()).pathname));
    await page.route('**/fonts.g*/**', r => r.abort());
    await page.route('**/three@0.147.0/**', r => r.fulfill({ body: THREE_JS, contentType: 'text/javascript' }));
    // __hold stops the page's own loop, so we step it ourselves. LDGPU says which way the games draw: left to themselves they would pick WebGPU in some browsers, which is very slow without a graphics chip
    await page.addInitScript(`window.__hold=1;window.LDGPU=${webgpu};` + BOT);
    await page.goto(`http://localhost:${server.address().port}/`);
    // a check that hangs says where, instead of using up all of GitHub's time and leaving no log. trail: the last things it asked the page to do
    const trail = [], note = o => { for (const k of ['evaluate', 'waitForFunction', 'waitForSelector']) { const f = o[k].bind(o); o[k] = (...a) => { trail.push(`${((Date.now() - began) / 1e3).toFixed(0)}s ${k} ${String(a[0]).replace(/\s+/g, ' ').slice(0, 110)} ${JSON.stringify(a[1] ?? '').slice(0, 60)}`); return f(...a); }; } };
    note(page); page.on('frameattached', note);
    let clock; const late = new Promise((_, no) => { clock = setTimeout(() => no(new Error(`still going after ${LIMIT / 6e4} minutes. The last steps:\n         ` + trail.slice(-6).join('\n         '))), LIMIT); });
    await Promise.race([play(page, errors), late]).finally(() => clearTimeout(clock));
  } catch (e) {
    errors.push(e.message.slice(0, 1600));
  } finally {
    await browser.close();
    server.close();
  }
  if (errors.length) failed++;
  console.log((errors.length ? 'FAIL ' : 'ok   ') + name + ` (${Math.round((Date.now() - began) / 1e3)}s)` + errors.map(e => '\n       ' + e).join(''));
}
const want = (ok, what) => { if (!ok) throw new Error(what); };

const shipReady = page => page.waitForFunction(() => !!window.__g, null, { polling: 200 });
const duskReady = frame => frame.waitForFunction(() => document.getElementById('go')?.textContent === 'Start', null, { polling: 200 });

const missions = async page => {
  await shipReady(page);
  const n = await page.evaluate(() => __g.MS.length);
  want(n >= 14, `only ${n} missions`);
  for (let i = 0; i < n; i++) {
    const r = await page.evaluate(i => { __g.start(i); __g.__t = null; const r = __bot(8); __g.draw(); return [__g.MS[i].n, r && r[0]]; }, i);
    // down is losing your ship: the autopilot does now and then, and the page then offers another go
    want(['play', 'clear', 'down'].includes(r[1]), `mission "${r[0]}" stopped in state ${r[1]}`);
  }
};

// the pilot of every job in the story is Barty, so Barty's radio lines have to come from Barty. Anyone else flying hears theirs from a wingman
const ownLines = async page => {
  await shipReady(page);
  const r = await page.evaluate(() => ['barty', 'moss'].map(who => {
    __g.SAVE.pilot = who; __g.start(__g.MS.findIndex(m => m.n === 'An Affair of Honour')); __g.__t = null;
    for (let i = 0; i < 30 * 30; i++) { __g.step(1 / 30); if (/Baron/.test(document.getElementById('rt').textContent)) break; }
    return document.getElementById('rad').innerText;
  }));
  want(r.every(t => /Baron/.test(t) && /Barty/i.test(t)), 'the line about the Baron read: ' + r.join(' | '));
};

// everything the crew have to say can be heard: the short radio lines in flight, and the chat by walking up to people
const allHeard = async page => {
  await shipReady(page);
  const bad = await page.evaluate(() => {
    const g = __g, out = [], S = g.SAVE, ids = g.PIL.ids, heard = new Set(), z = n => { for (let i = 0; i < n; i++) g.step(1 / 30); };
    const lines = Object.values(g.QUIP).flatMap(k => Object.values(k).flat());
    for (const who of ids) {
      S.pilot = who; const mine = new Set();
      g.MS.forEach((m, i) => {
        g.G.ms = i; const w = g.wing(); if (w.length !== 2 || w[0] === w[1] || w.includes(who) || w.some(q => !ids.includes(q))) out.push(`${m.n}, as ${who}: flying with ${w}`);
        let last; for (const k of ['kill', 'low']) for (let n = 0; n < 120; n++) { const [id, t] = g.quip(k); if (id === who) out.push(who + ' talks to themselves'); if (t === last) out.push('said twice running: ' + t); last = t; mine.add(t); heard.add(t); }
      });
      if (who === 'barty' && lines.filter(t => !mine.has(t)).length !== 3) out.push('as Barty you never hear: ' + lines.filter(t => !mine.has(t)));
    }
    for (const t of lines) if (!heard.has(t)) out.push('never said on the radio: ' + t);
    S.pilot = 'barty'; g.start(g.MS.findIndex(m => m.n === 'Just One Lap')); const w = g.wing().join(); if (w !== 'teo,finch') out.push('Just One Lap is flown with ' + w);
    // walk up to everybody, as Barty and then as Moss, at the end of the story
    const chat = new Set(), said = () => document.getElementById('rad').classList.contains('off') ? '' : (g.RAD.cur || {}).tx;
    const tour = who => { S.pilot = who; g.home('home'); g.walkOn(); z(4); for (const q of g.FOLK.filter(q => q.on)) for (let n = 0; n < 9; n++) { const W = g.WALK, L = g.WSP.find(s => s.q === q); W.near = null; Object.assign(W, { x: L.x, z: L.z, f: L.y, sf: L.y, dk: L.dk, vx: 0, vz: 0 }); const b = L.a().find(a => a[0].startsWith('Talk to')); if (!b) { out.push('nobody answers: ' + q.id); break; } b[1](); z(1); chat.add(said()); } };
    tour('barty'); if ([...chat].some(t => /black hole/.test(t))) out.push('the black hole is given away early');
    for (const j of g.WAY) (S.skip = S.skip || {})[j.n] = 1; g.LO().md[5] = [1, 0, 0]; tour('barty'); tour('moss');
    for (const [id, t, v] of g.CHAT) if (!chat.has(t) && !(v && chat.has(v.barty || v.moss || v.finch))) out.push(`${id} never says: ${t}`);
    if (![...chat].includes('I raced you to the far wall. We don\u2019t talk about who won. It was me.')) out.push('Finch talks to Barty about Barty');
    S.skip = {}; return [...new Set(out)];
  });
  want(!bad.length, bad.slice(0, 8).join('; '));
};

// Moss and Teo: as either of them every scene plays from its button to its end, in order, and says what it should. As anybody else there's only a hint
const romance = async page => {
  await shipReady(page);
  const inside = () => page.waitForFunction(() => __g.GIN && !__g.ABD, null, { polling: 50 });
  const at = async (pilot, job, how = 'galley') => { await page.evaluate(([p, n, h]) => { const g = __g, S = g.SAVE; S.pilot = p; S.skip = {}; for (const j of g.WAY) { S.skip[j.n] = 1; if (j.n === n) break; } g.home('home'); return g.aboard(h); }, [pilot, job, how]); await inside(); await page.waitForFunction(() => __g.C3G.moss && __g.C3G.teo && __g.body(), null, { polling: 50 }); };
  const play = () => page.evaluate(() => {
    const g = __g, W = g.WALK, k = g.duNow(), z = n => { for (let i = 0; i < n; i++) g.step(1 / 30); }, out = { k, said: [], bad: [] }; g.RAD.clear(); W.sit = null; z(2);
    if (k && g.DSC[k].rm === 2 && !g.GLS.deck) return { k, bad: ['not up in the cockpit'] };
    const q = g.FOLK.find(q => q.du && q.du.k); if (!q) return { k, bad: ['nobody is waiting'] };
    const L = g.WSP.find(s => s.q === q); for (const [x, y] of [[-1.3, .6], [-1, 1.6], [-.8, 2], [0, 1.9]]) { Object.assign(W, { x: q.x + x, z: q.z + y, vx: 0, vz: 0, near: 0 }); z(3); if (document.getElementById('wa').textContent.includes(q.du.say)) break; }
    const b = [...document.querySelectorAll('#wa button')].find(b => b.textContent === q.du.say); if (!b) return { k, bad: ['no button: ' + document.getElementById('wa').textContent] }; b.click();
    let n = 0, was = null; while (g.DU.on && n++ < 6000) { g.step(1 / 30); if (g.RAD.cur && g.RAD.cur !== was) { was = g.RAD.cur; out.said.push(was.id + ': ' + was.tx); } if (g.DU.on) for (const id of ['moss', 'teo']) if (!g.C3G[id].visible || !g.DU[id]) out.bad.push(id + ' is missing'); }
    if (g.DU.on) out.bad.push('it never ends'); z(5); if (g.galFoot(W.x, W.z) == null) out.bad.push('left standing in something'); if (W.sit || W.mv_ || !g.body()) out.bad.push('not back on your feet'); if (!(g.SAVE.duo || {})[k]) out.bad.push('not remembered'); return out;
  });
  const told = [], go = async (p, job, how) => { await at(p, job, how); const r = await play(); want(!r.bad.length, `${r.k}, as ${p}: ${[...new Set(r.bad)].join('; ')}`); told.push(p[0] + ':' + r.k + ':' + r.said.length); return r; };
  await at('teo', 'Into the moon'); want(await page.evaluate(() => !__g.duNow() && !__g.FOLK.some(q => q.du)), 'it starts before The Twins');
  let r = await go('teo', 'The Twins'); want(r.said[0].startsWith('teo: Left a bit') && r.said[r.said.length - 1] === 'teo: Happy to.', 'the engine says ' + r.said);
  await at('teo', 'The Twins'); want(await page.evaluate(() => !__g.duNow()), 'the engine scene comes round twice');
  r = await go('moss', 'Just One Lap', 'seat'); want(r.k === 'cockpit' && /parked/.test(r.said.join()), 'Moss finds ' + r.k);
  await go('teo', 'Just One Lap'); await go('teo', 'Last Orders'); r = await go('teo', 'Uninvited'); want(/on your wing/.test(r.said[0]), 'before the last fight: ' + r.said);
  await page.evaluate(() => { __g.SAVE.duo = { cockpit: 1 }; }); await go('moss', 'Just One Lap'); await go('moss', 'Last Orders'); r = await go('moss', 'Ultimatum'); want(/You waited for me/.test(r.said[0]) && !/on your wing/.test(r.said.join()), 'after the last fight: ' + r.said);
  want(told.join() === 't:engine:7,m:cockpit:9,t:race:6,t:mug:0,t:wing:6,m:race:6,m:mug:0,m:wing:3', 'the scenes went ' + told);
  // afterwards, and as anybody else
  const folk = () => page.evaluate(() => __g.FOLK.map(q => [q.id, q.du ? q.du.k || 'sits' : '', q.tk[0]]));
  await at('teo', 'Ultimatum'); let f = await page.evaluate(() => (__g.SAVE.duo.engine = 1, __g.aboard('galley'))).then(inside).then(folk); const first = id => (f.find(q => q[0] === id) || [])[2] || '';
  want(/two mugs/.test(first('moss')) && /help with the lifting/.test(first('ishaan')) && /knew at the engine/.test(first('jun')) && f.find(q => q[0] === 'moss')[1] === 'sits', 'after the ending Teo hears ' + JSON.stringify(f));
  await at('barty', 'The Twins'); f = await folk(); want(/good hands/.test(first('moss')) && !f.some(q => q[1]), 'Barty sees ' + JSON.stringify(f));
  await at('barty', 'Ultimatum'); f = await folk(); want(f.filter(q => q[1] === 'sits').map(q => q[0]).join() === 'moss,teo', 'at the end Barty sees ' + JSON.stringify(f));
  // changing pilot aboard changes who you walk as, and Teo tells his own story
  const me = await page.evaluate(() => { const g = __g; g.SAVE.pilot = 'teo'; return g.aboard('seat').then(() => [g.WALK.me, g.fam('teo', 'Then it’s a quick lap.'), g.fam('teo', 'Halfway! You’re doing the thing!'), g.FOLK.some(q => q.id === 'teo')].join()); });
  want(me === 'teo,teo,finch,false', 'after changing to Teo aboard: ' + me);
};

const homeAndCrew = async page => {
  await shipReady(page);
  for (const p of ['home', 'missions', 'workshop', 'crew', 'map', 'ships'])
    await page.evaluate(p => { p === 'home' ? __g.home('home') : p === 'ships' ? __g.hangar() : __g.page(p); for (let i = 0; i < 10; i++) __g.step(1 / 30); __g.draw(); }, p);
  // walk about until every 3D crew model named in walk.js is standing there
  const crew = fs.readFileSync(path.join(ROOT, 'sh/walk.js'), 'utf8').match(/CREW3=\{(.*?)\/\*CREW3\*\//)[1].match(/\w+(?=:\[)/g);
  await page.evaluate(() => { __g.home('home'); for (let i = 0; i < 5; i++) __g.step(1 / 60); __g.walkOn(); });
  let missing;
  for (let t = 0; t < 60; t++) {
    await page.waitForTimeout(700);
    missing = await page.evaluate(ids => { __g.step(1 / 60); return ids.filter(id => !__g.FOLK.some(f => f.id === id && f.g3)); }, crew);
    if (!missing.length) break;
  }
  want(!missing.length, 'crew models that never appeared: ' + missing.join(', '));
  // fly as each of them in turn: the body you walk about in has to become theirs, and move when you do
  const stuck = await page.evaluate(ids => {
    const g = __g, was = g.SAVE.pilot, out = [];
    for (const id of ids) {
      const who = g.PIL.C[id].n, s = g.WSP.find(s => s.q && s.q.id === id), b = s && s.a().find(a => a[0] === 'Fly as ' + who);
      if (!b) { if (g.SAVE.pilot !== id) out.push(who + ' has no Fly as button'); continue; }
      try { b[1](); g.WALK.vz = 3; for (let i = 0; i < 10; i++) g.step(1 / 60); } catch (e) { out.push(who + ': ' + e.message); continue; }
      const m = g.body(), at = m && m.parent.position; if (g.WALK.me !== id || !m || !m.visible || Math.hypot(at.x - g.WALK.x, at.z - g.WALK.z) > .5) out.push(who + ' was left behind');
    }
    g.SAVE.pilot = was; g.save(); g.page('home'); g.home('home'); g.walkOn(); return out;
  }, crew);
  want(!stuck.length, 'could not switch to: ' + stuck.join(', '));
  await page.evaluate(() => __g.draw());
  await galley(page);
};

// step inside the ship, walk into everything, sit down, and come out where you went in
const galley = async page => {
  const goIn = async () => {
    await page.evaluate(() => { const W = __g.WALK; W.x = 3; W.z = 6; __g.step(1 / 60); __g.galGo(1); });
    // this takes a fifth of a second here, but 20 seconds wasn't always enough on GitHub's machines with two other games running beside it
    await page.waitForFunction(() => __g.GIN, null, { polling: 100 });
  };
  await goIn();
  const bad = await page.evaluate(() => {
    const out = [], n = __g.FOLK.length, go = (t, y, z) => { const W = __g.WALK; W.y = y; W.sy = z; for (let i = 0; i < t; i++) { __g.step(1 / 30); const c = __g.cam.position, h = W.x + W.z + W.sf + c.x + c.y + c.z; if (!isFinite(h)) return 'lost'; if (__g.galFoot(W.x, W.z) == null && !__g.FOLK.some(q => Math.hypot(q.x - W.x, q.z - W.z) < .7)) return 'stood inside something'; if (__g.camIn() && W.cd > .5) return `camera in a wall at ${W.x.toFixed(2)}, ${W.z.toFixed(2)}, looking ${W.y.toFixed(2)}`; } W.sy = 0; };
    if (n !== 3) out.push(n + ' crew aboard');
    // you should see yourself: in the galley, both ways through the passage, and in the engine room
    const seen = (x, z, y, sy) => { Object.assign(__g.WALK, { x: x * 1.36, z: z * 1.36, y, vx: 0, vz: 0, cd: null, cs: null }); let no = 0; for (let i = 0; i < 40; i++) { __g.WALK.sy = sy; __g.step(1 / 30); const b = __g.body(); if (!b || !b.visible) no++; } __g.WALK.sy = 0; if (no) out.push(`could not see yourself ${no} times in 40 from ${x}, ${z}`); };
    for (const w of [[-.2, 2, 0, -.6], [0, -3.6, 0, -.6], [-.1, -6.3, 0, -.6], [-.1, -15, Math.PI, -.6], [0, -7, Math.PI, -.6]]) seen(...w);
    __g.step(1 / 60); if (/Step inside/.test(document.getElementById('wa').textContent)) out.push('the Hangar\'s buttons are still up');
    for (let k = 0; k < 40; k++) { const r = go(25, k * 2.4, -1); if (r) out.push(r); }
    for (const [x, z, y] of [[0, -2.2, 0], [0, -4, 0], [0, -4.5, Math.PI], [0, -4.5, 1.5]]) { Object.assign(__g.WALK, { x: x * 1.36, z: z * 1.36, vx: 0, vz: 0 }); const r = go(20, y, 0); if (r) out.push('passage: ' + r); }
    // a straight walk down the room, and one leaning on the stools all the way, should both get through without catching
    for (const [y, sy, far] of [[0, -1, 4.5], [-.5, -1, 3]]) { Object.assign(__g.WALK, { x: .3, z: 2.4, vx: 0, vz: 0 }); const z0 = __g.WALK.z; const r = go(45, y, sy); if (r) out.push(r); if (z0 - __g.WALK.z < far) out.push(`caught on something after ${(z0 - __g.WALK.z).toFixed(1)}`); }
    // from the passage, through the sliding door, to the window at the far end of the engine room and back, then round the engine room
    const at = (x, z) => Object.assign(__g.WALK, { x: x * 1.36, z: z * 1.36, vx: 0, vz: 0, cd: null, cs: null }), E = __g.ENG, far = () => __g.WALK.z / 1.36;
    at(0, -4.4); for (const [y, end] of [[0, E.E1 + .9], [Math.PI, -4.4]]) { let r; for (let k = 0; k < 14 && !r && (y ? far() < end : far() > end); k++) r = go(12, y, -1); if (r) out.push('engine room: ' + r); if (y ? far() < end : far() > end) out.push(`engine room: stopped at ${far().toFixed(1)}`); }
    at(-.3, -11); go(20, 0, 0); if (__g.GLS.door > 0) out.push('the engine room door stayed open'); if (__g.GLS.g.visible) out.push('the galley is drawn behind a shut door');
    for (let k = 0; k < 40; k++) { if (k % 10 === 0) at(0, [-7, -9.6, -12.4, -15][k / 10]); const r = go(20, k * 2.4, -1); if (r) out.push('engine room: ' + r); }
    at(.9, -1.35); __g.step(1 / 60);
    const S = __g.WSP.find(s => s.a().some(a => a[0] === 'Sit down')); S.a()[0][1](); __g.step(1 / 60); __g.draw();
    if (!__g.WALK.sit) out.push('nobody sat down');
    return out;
  });
  want(!bad.length, 'galley: ' + bad.join('; '));
  // up the ladder: walk all round the cockpit, see yourself, take the pilot's seat, and climb back down
  const climb = async up => {
    await page.evaluate(up => { const W = __g.WALK; Object.assign(W, { sit: null, x: (up ? 1.12 : 0) * 1.36, z: (up ? -2.7 : 1.8) * 1.36 }); const s = __g.WSP.find(s => s.a().some(a => /^Climb/.test(a[0])) && Math.hypot(s.x - W.x, s.z - W.z) < s.r); s.a()[0][1](); }, up);
    const r = await page.evaluate(up => {
      const W = __g.WALK; let n = 0, hid = 0; if (!W.climb) return 'did not start to climb';
      for (; W.climb && n < 300; n++) { __g.step(1 / 60); if (!__g.body()?.visible) hid++; if (n % 40 === 0) __g.draw(); }
      if (__g.GLS.deck !== up || W.climb) return 'did not get to the other deck'; if (hid) return `could not see yourself ${hid} times while climbing`;
      if (__g.galFoot(W.x, W.z) == null) return 'ended up inside something';
      for (let i = 0; i < 30; i++) { __g.step(1 / 60); if (!__g.body()?.visible) hid++; } return hid ? 'could not see yourself after climbing' : '';
    }, up);
    want(!r, `climbing ${up ? 'up to' : 'down from'} the cockpit: ${r}`);
  };
  await climb(1);
  const high = await page.evaluate(() => {
    const out = [], W = __g.WALK, at = (x, z, y) => Object.assign(W, { x: x * 1.36, z: z * 1.36, y, vx: 0, vz: 0, cd: null, cs: null });
    if (__g.FOLK.length !== 1) out.push(__g.FOLK.length + ' crew up there');
    for (const [x, z, y] of [[0, 1.5, 0], [0, -.4, Math.PI], [1, 0, 1.5], [-1, .6, -1.5], [0, 2.5, 0]]) { at(x, z, y); let no = 0; for (let i = 0; i < 40; i++) { W.sy = -.5; __g.step(1 / 30); const b = __g.body(); if (!b || !b.visible) no++; } if (no) out.push(`could not see yourself ${no} times in 40 from ${x}, ${z}`); }
    at(0, 1, 0); let n = 0, hid = 0;
    for (let k = 0; k < 40; k++) { W.sy = -1; for (let i = 0; i < 25; i++) { if (i < 6) W.y += .4; __g.step(1 / 30); n++; if (!__g.body()?.visible) hid++; const w = `${(W.x / 1.36).toFixed(2)}, ${(W.z / 1.36).toFixed(2)}, looking ${W.y.toFixed(2)}`; if (!isFinite(W.x + W.z + __g.cam.position.length())) out.push('lost'); else if (__g.galFoot(W.x, W.z) == null) out.push('stood inside something at ' + w); else if (__g.camIn() && W.cd > .5) out.push('camera in a wall at ' + w); } }
    if (hid > n * .02) out.push(`could not see yourself ${hid} times in ${n} wandering about`); W.sy = 0; __g.step(1 / 60); __g.draw(); if (__g.GLS.g.visible || !__g.GLS.ck.g.visible) out.push('the wrong deck is drawn');
    at(-.62, -.4, 0); __g.WSP.find(s => s.a().some(a => /pilot/.test(a[0]))).a()[0][1](); for (let i = 0; i < 20; i++) __g.step(1 / 60); __g.draw(); if (!W.sit) out.push('nobody took the pilot\'s seat'); else if (!__g.body()?.visible) out.push('could not see yourself in the pilot\'s seat');
    return [...new Set(out)].slice(0, 6);
  });
  want(!high.length, 'cockpit: ' + high.join('; '));
  await climb(0);
  want(await page.evaluate(() => { __g.step(1 / 60); __g.draw(); return __g.FOLK.length === 3 && __g.GLS.g.visible && __g.GLS.deck === 0; }), 'did not climb back down to the galley properly');
  const back = await page.evaluate(async () => { __g.galGo(0); for (let i = 0; i < 50 && __g.GIN; i++) await new Promise(r => setTimeout(r, 20)); __g.step(1 / 60); __g.draw(); const W = __g.WALK; return [!__g.GIN, Math.hypot(W.x - 3, W.z - 6) < .3, __g.FOLK.length > 7, W.sit === null]; });
  want(back.every(Boolean), 'did not come back out of the galley properly: ' + back);
  await goIn();
  const [left, one, over] = await page.evaluate(() => { __g.page('home'); for (let i = 0; i < 5; i++) __g.step(1 / 60); __g.draw(); return [!__g.GIN && !__g.WALK, document.body.classList.contains('one'), !!__g.GIN && !!__g.WALK && !!__g.WALK.menu]; });
  // Broken Moon's menu opens over the ship and leaves you there (see oneMenu). The Hangar's own page is a page of its own
  if (!one) want(left, '"Menu" inside the galley did not leave it');
  else want(over, 'opening the menu put you off the ship');
};

// Long Dusk opened from the hub: a best score in every place must still be there after a reload
const hubScores = async page => {
  const open = async () => {
    await shipReady(page);
    await page.evaluate(() => { __g.SAVE.all = 1; __g.home('home'); for (let i = 0; i < 5; i++) __g.step(1 / 60); });
    // the Hangar has a button for it. In Broken Moon you go by picking a fight on foot
    await page.evaluate(() => { const b = [...document.querySelectorAll('#hm button')].find(b => b.textContent === 'Long Dusk'); b ? b.click() : __g.goJ(__g.WAY.find(j => j.p)); });
    const frame = await (await page.waitForSelector('iframe')).contentFrame();
    await duskReady(frame);
    return frame;
  };
  const first = await open();
  const all = await first.evaluate(() => { for (const p in PLACES) { goPlace(p); start(0); G.score = 9000; win(); } return Object.values(PLACES).map(p => SV.hero + p.best); });
  // scores reach the hub as messages, which can take a while on a slow machine: wait for them, then see what a reload keeps
  await page.waitForFunction(all => { const best = JSON.parse(localStorage.brokenmoon2 || '{}').ld?.best || {}; return all.every(k => best[k]); }, all, { polling: 200, timeout: 20000 }).catch(() => {});
  await page.reload();
  const kept = await (await open()).evaluate(() => Object.keys(SV.best));
  const lost = all.filter(k => !kept.includes(k));
  want(!lost.length, 'Long Dusk scores lost after a reload: ' + lost.join(', '));
};

// the story: a new game opens one job at a time, all the way to the end, and the ships come with them
const story = async page => {
  await shipReady(page);
  const names = await page.evaluate(() => __g.WAY.map(j => j.n));
  const cards = () => page.evaluate(() => { __g.home('missions'); return [...document.querySelectorAll('#hm .ms')].filter(b => !b.disabled).map(b => b.querySelector('b').textContent); });
  want(await page.evaluate(() => !__g.SAVE.all && __g.SAVE.pilot === 'barty' && __g.shipOpen('longshore') && !__g.shipOpen('tugger') && !__g.shipOpen('orrery')), 'a new game does not start with the story switched on');
  want(!await page.evaluate(() => { __g.home('home'); return /Long Night|Ringfall|Long Dusk|Which Rookery/.test(document.getElementById('hm').innerText); }), 'home offers things the story has not reached');
  // looking at a locked ship must not let you fly it
  const own = await page.evaluate(() => { __g.hangar(); __g.pickShip(__g.FLEET.list.findIndex(s => s.id === 'errand')); const off = document.getElementById('hf').disabled; __g.home('home'); return [off, __g.SID]; });
  want(own[0] && own[1] === 'longshore', 'a locked ship can be flown: ' + own);
  // lose three times, and the story offers to move on
  await page.evaluate(() => __g.goNext());
  for (let i = 0; i < 3; i++) { await page.waitForFunction(() => __g.G.mode === 'play', null, { polling: 100 }); await page.evaluate(() => __g.lose('Test')); }
  await page.waitForSelector("#hm button:has-text('Move the story on')");
  want((await page.evaluate(() => __g.nextJ().n)) === names[0], 'losing moved the story on by itself');
  for (let k = 0; k < names.length; k++) {
    const n = names[k], open = (await cards()).filter(c => names.includes(c));
    want(open.join() === names.slice(0, k + 1).join(), `before "${n}" the open jobs were ${open.join(', ')}`);
    const foot = await page.evaluate(k => __g.WAY[k].p || '', k), gifts = await page.evaluate(k => __g.WAY[k].u || [], k);
    want(!(await page.evaluate(L => L.some(id => __g.shipOpen(id)), gifts)), `the ships from "${n}" were there before it was finished`);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#hm .ms.nx')]; if (b.length !== 1) throw new Error(b.length + ' jobs are marked as next'); b[0].click(); });
    if (foot) {
      const frame = await (await page.waitForSelector('iframe')).contentFrame();
      await duskReady(frame);
      const at = await frame.evaluate(() => { const m = document.getElementById('menu').innerText, L = [...document.querySelectorAll('[data-p]')].filter(b => b.offsetParent).length; start(0); G.score = 900; win(); const p = SV.place, e = document.getElementById('end').innerText; document.querySelector('#end .big').click(); return [p, L, m, e]; });
      want(at[0] === foot && !at[1] && at[2].startsWith(n) && at[2].split('\n').some(t => t.length > 30), `"${n}" opened ${at[0]} with ${at[1]} places listed, saying ${at[2].slice(0, 120)}`);
      want(/Back aboard/.test(at[3]) && !/Back to the ship/.test(at[3]), `the end of "${n}" says ${at[3]}`);
      // a fight on foot brings you back to the crew, and they have something to say about it
      await page.waitForFunction(() => __g.GIN && !__g.ABD, null, { polling: 100 });
      const back = await page.evaluate(() => { for (let i = 0; i < 9; i++) __g.step(1 / 30); __g.crewHud(); __g.draw(); return [document.getElementById('rad').innerText, document.getElementById('wo').textContent, document.getElementById('wn').textContent, !!__g.body(), !document.querySelector('iframe')]; });
      want(back[0].length > 3 && back[1].includes('Next: ' + names[k + 1]) && back[2].includes(n) && back[3] && back[4], `coming back from "${n}": ${JSON.stringify(back)}`);
      continue;
    } else {
      for (let i = 0; i < 9 && await page.evaluate(() => __g.G.mode !== 'play'); i++) await page.evaluate(() => { const b = [...document.querySelectorAll('#hm .row button')].find(b => /^(Next|Fly)$/.test(b.textContent)); if (b) b.click(); });
      want(await page.evaluate(k => __g.G.mode === 'play' && __g.MS[__g.G.ms].n === __g.WAY[k].n, k), `"${n}" did not start`);
      await page.evaluate(() => { __g.win(); __g.home('done'); });
    }
    await page.waitForSelector('#hm.p-done .row button');
    const said = await page.evaluate(() => document.getElementById('hm').innerText);
    want(k + 1 < names.length ? said.includes('Next: ' + names[k + 1]) : /Back aboard/.test(said) && !/Next:/.test(said), `after "${n}" the page said: ${said.slice(0, 200)}`);
    want(/New under Missions: (The Long Night|Ringfall)/.test(said) === ['The Leviathan', 'Just One Lap'].includes(n), `after "${n}" the page said the wrong thing about extras: ${said.slice(0, 200)}`);
    want(await page.evaluate(L => L.every(id => __g.shipOpen(id)), gifts) && (!gifts.length || /New (in the hangar|Rookery)/.test(said)), `"${n}" did not hand over its ships`);
  }
  want(await page.evaluate(() => __g.xOpen('Ringfall') && __g.xOpen('The Long Night')), 'the extras never opened');
  await page.evaluate(() => { __g.home('home'); __g.goNext(); });
  want(await page.evaluate(() => __g.G.mode === 'play' && __g.G.ms === 0), 'nothing to fly once the story is over');
};

// your progress is kept online as well, so it comes back after the browser has forgotten everything (an app on an iPad does, when it closes)
const keeping = async page => {
  // a stand-in for the host's store: how is what it does, doc what it holds, sets every write
  const visit = async (how, doc, mine) => {
    await page.addInitScript(([how, doc, mine]) => {
      localStorage.clear(); if (mine) localStorage.brokenmoon2 = JSON.stringify(mine);
      const F = window.__store = { how, doc, sets: [], early: 0 }, snap = (d, c) => ({ exists: !!d, data: () => d && JSON.parse(JSON.stringify(d)), metadata: { fromCache: !!c, hasPendingWrites: false } });
      const ref = { set: async d => { if (!F.told) F.early++; F.sets.push(d); if (F.how === 'down') throw { code: 'unavailable' }; if (F.how === 'view') throw { code: 'invalid_argument' }; F.doc = d; }, onSnapshot: next => { F.next = next; F.tell = () => { F.told = 1; next(snap(F.doc)); }; if (how === 'slow') setTimeout(() => next(snap(null, 1)), 50); else setTimeout(F.tell, 300); return () => {}; } };
      window.claude = { use: async n => how === 'none' ? null : n === 'user' ? { id: async () => 'u1' } : { doc: p => (F.path = p, ref) } };
    }, [how, doc, mine]);
    await page.reload(); await shipReady(page);
  };
  const st = s => page.waitForFunction(s => __g.KP.st === s, s, { polling: 50, timeout: 15000 }), title = () => page.evaluate(() => [document.getElementById('go').textContent, document.getElementById('go').disabled, document.getElementById('t').textContent].join('|'));
  const won = n => page.evaluate(n => { const S = JSON.parse(JSON.stringify(__g.SAVE)); for (const j of __g.WAY.slice(0, n)) j.p ? ((S.ld = S.ld || { best: {} }).best['barty' + (j.p === 'dusk' ? '' : '_' + j.p)] = { s: 900, t: 60, g: 'C' }) : j.i < __g.MS.findIndex(m => m.n === 'Second Class Post') ? S.md[j.i] = [1, 0, 0] : ((S.lo = S.lo || { at: 0, md: {} }).md[j.i - __g.MS.findIndex(m => m.n === 'Second Class Post')] = [1, 0, 0]); S.all = 0; S.scrap = 777; S.t = 1000; S.ship = ['tugger', null]; S.keep = ['longshore', 'rookery']; return S; }, n);
  const six = await won(8), two = await won(2);
  // nothing in the browser: the title waits, then carries on where you were, in the ship you were flying
  await visit('ok', six); want(/^Finding your game\|true/.test(await title()), 'while looking the title said ' + await title()); await st('on');
  want(/^Carry on\|false\|Next: Twenty Per Cent Off/.test(await title()), 'after the browser forgot, the title said ' + await title());
  let r = await page.evaluate(() => [__g.SID, __g.SAVE.scrap, __store.path, __store.early, __store.sets.length]); want(r.slice(0, 4).join() === 'tugger,777,data/users/u1/brokenmoon,0' && r[4] < 2, 'it came back as ' + r);
  // a job won goes online at once
  await page.evaluate(() => { __g.start(__g.nextJ().i); __g.win(); }); await page.waitForFunction(() => __g.KP.sent && !__g.KP.busy && Object.keys(__store.doc.lo.md).length === 2, null, { polling: 50, timeout: 15000 });
  // the store goes down: it says so, keeps trying, and gets there
  await page.evaluate(() => { __store.how = 'down'; __g.SAVE.scrap = 5; __g.save(); }); await st('late'); await page.evaluate(() => { __g.home('done'); }); want(/hasn\u2019t gone through/.test(await page.evaluate(() => document.getElementById('hm').innerText)), 'a save that fails is kept quiet');
  await page.evaluate(() => { __store.how = 'ok'; }); await st('on'); want(await page.evaluate(() => __store.doc.scrap === 5), 'the save never got there');
  // another device got further: neither loses anything
  await page.evaluate(d => { __g.SAVE.md[0] = [1, 1, 1]; __store.doc = d; __store.tell(); }, await won(12)); want(await page.evaluate(() => __g.nextJ().n === 'Just One Lap' && __g.SAVE.md[0].join() === '1,1,1' && __g.SAVE.scrap === 5), 'two devices do not add up');
  // a new game here, played before the old one was found, doesn't replace it. An older one online doesn't undo a newer one here
  await visit('ok', six, { ...two, md: {}, ld: { best: {} }, t: 9e15, scrap: 0 }); await st('on'); want(await page.evaluate(() => __g.nextJ().n === 'Twenty Per Cent Off' && __g.SAVE.scrap === 777), 'an empty new game won');
  await visit('ok', two, { ...six, t: 2000, scrap: 50 }); await st('on'); want(await page.evaluate(() => __g.nextJ().n === 'Twenty Per Cent Off' && __store.doc.scrap === 50), 'an old save online won');
  // no answer yet is not the same as nothing there: write nothing until it's sure
  await visit('slow', six); await page.waitForTimeout(400); await page.evaluate(() => __g.save()); want(await page.evaluate(() => !__store.sets.length), 'it wrote over a save it had not read'); await page.evaluate(() => __store.tell()); await st('on'); want(/^Carry on/.test(await title()), 'a late answer was ignored');
  // the game stops dead in the middle of a job: next time it says which. Switching away first doesn't count
  await visit('ok', { ...six, run: { n: 'Salt sea', t: 5 } }); await st('on'); want(/stopped during Salt sea/.test(await title()) && await page.evaluate(() => !__g.SAVE.run && __g.SAVE.stops.length === 1 && !__store.doc.run), 'after a crash the title said ' + await title());
  r = await page.evaluate(() => { __g.start(__g.nextJ().i); const a = (__g.SAVE.run || {}).n; __g.home('home'); return [a, !!__g.SAVE.run].join(); }); want(r === 'Twenty Per Cent Off,false', 'the job going on was noted as ' + r);
  await visit('ok', { ...six, run: { n: 'Salt sea', t: 5, hid: 1 } }); await st('on'); want(!/stopped/.test(await title()), 'closing the app counted as a crash');
  // people who can't keep things there play as before, and are told where they stand
  await visit('view', null, two); await st('local'); await visit('none', null, null); await st('local'); want(/^Start\|false/.test(await title()), 'without a store the title said ' + await title());
  want(/may be lost/.test(await page.evaluate(() => { __g.home('home'); const h = document.createElement('div'); __g.sets(h); return h.textContent; })), 'the settings do not say where progress is kept');
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; Object.defineProperty(window, 'localStorage', { get() { throw new Error('no'); } }); __g.save(); }); await st('none');
};

// the ship as home: Start wakes you in the galley, you fly from the pilot's seat, and a win brings you back to it
const aboard = async page => {
  await shipReady(page);
  const inside = () => page.waitForFunction(() => __g.GIN && !__g.ABD, null, { polling: 100 }), run = n => page.evaluate(n => { for (let i = 0; i < n; i++) __g.step(1 / 30); __g.crewHud(); __g.draw(); }, n);
  const press = async t => { await run(2); await page.evaluate(t => { const b = [...document.querySelectorAll('#hm button')].find(b => b.textContent.includes(t)); if (!b) throw new Error(`no button says "${t}", only ${[...document.querySelectorAll('#hm button')].map(b => b.textContent)}`); b.click(); }, t); };
  const title = () => page.evaluate(() => [...document.querySelectorAll('#card button')].filter(b => b.offsetParent).map(b => b.textContent).join());
  want(await title() === 'Start', 'the title of a new game offers ' + await title());
  await page.evaluate(() => document.getElementById('go').click()); await inside(); await run(10);
  let a = await page.evaluate(() => ({ sit: !!__g.WALK.sit, up: __g.galFoot(__g.WALK.sit.x, __g.WALK.sit.z), me: __g.WALK.me, body: !!__g.body(), aim: document.getElementById('wo').textContent, said: document.getElementById('rad').innerText, sid: __g.SID }));
  want(a.sit && a.up != null && a.me === 'barty' && a.body && /cockpit/.test(a.aim) && /Moss/.test(a.said) && a.sid === 'longshore', 'waking up went wrong: ' + JSON.stringify(a));
  await press('Stand up');
  await page.evaluate(() => { __g.WALK.x = __g.GLR.up[0] * 1.36; __g.WALK.z = -2.7 * 1.36; });
  await press('Climb to the cockpit'); await run(150);
  await page.evaluate(() => { __g.WALK.x = -.62 * 1.36; __g.WALK.z = -.2 * 1.36; });
  await press('pilot’s seat'); await press('Fly: First contact');
  await page.waitForFunction(() => __g.G.mode === 'play', null, { polling: 100 });
  want(await page.evaluate(() => !__g.GIN && !__g.WALK), 'still aboard while flying');
  await page.evaluate(() => { __g.win(); __g.home('done'); });
  await press('Back aboard'); await inside(); await run(6);
  a = await page.evaluate(() => ({ pi: __g.WALK.sit && __g.WALK.sit.pi, deck: __g.GLS.deck, said: document.getElementById('rad').innerText, does: document.getElementById('wa').innerText }));
  want(a.pi && a.deck === 1 && /Odell/.test(a.said) && /Fly: Convoy/.test(a.does), 'coming back went wrong: ' + JSON.stringify(a));
  // out through the galley, down to the foot of the ramp, under her and back in
  await press('Stand up'); await page.evaluate(() => { __g.WALK.x = 0; __g.WALK.z = 2.3 * 1.36; }); await press('Climb down'); await run(150);
  await page.evaluate(() => { __g.WALK.x = 0; __g.WALK.z = 2.9 * 1.36; }); await press('Step out'); await page.waitForFunction(() => !__g.GIN && !__g.WALK.mv_, null, { polling: 50 }); await run(5);
  a = await page.evaluate(() => { const W = __g.WALK, [x, z] = __g.lsAt(), at = (X, Z) => __g.foot(x + X, z + Z, -2.7); return { here: Math.hypot(W.x - x, W.z - z) < 12, stand: __g.foot(W.x, W.z, W.f), under: [at(3.4, 1), at(-3, -4), at(0, -9)], leg: at(5.7, 7.4), shown: __g.LSH.g.visible && !__g.me.m.visible }; });
  want(a.here && a.stand != null && a.under.every(v => v != null) && a.leg == null && a.shown, 'the hangar outside is wrong: ' + JSON.stringify(a));
  const lost = await page.evaluate(() => { let bad = 0; const W = __g.WALK, [x, z] = __g.lsAt(); for (let k = 0; k < 24; k++) { Object.assign(W, { x: x + 3.3 * Math.sin(k), z: z - 6 + k * .8, vx: 0, vz: 0, y: k * 1.1, cd: null, cs: null }); if (__g.foot(W.x, W.z, W.f) == null) continue; for (let i = 0; i < 12; i++) __g.step(1 / 30); const c = __g.cam.position, h = [c.x - 0, c.y - 900, c.z - 2600]; if (__g.thick(h[0], h[1], h[2])) bad++; } return bad; });
  want(lost < 2, `the camera was inside the ship ${lost} times`);
  // a job on foot opens from the seat. Change your mind and you're back in it; lose three times and the story offers to move on
  const footJob = async f => { await press('On foot: Brine flats'); const fr = await (await page.waitForSelector('iframe', { state: 'attached' })).contentFrame(); await duskReady(fr); return fr.evaluate(f); };
  await page.evaluate(() => { __g.SAVE.md[1] = [1, 0, 0]; __g.aboard('seat'); }); await inside();
  await footJob(() => [...document.querySelectorAll('#menu button')].find(b => b.textContent === 'Back aboard').click()); await page.waitForFunction(() => !document.querySelector('iframe')); await inside(); await run(6);
  a = await page.evaluate(() => ({ pi: __g.WALK.sit && __g.WALK.sit.pi, next: __g.nextJ().n, body: !!__g.body(), said: document.getElementById('rad').innerText.trim() }));
  want(a.pi && a.next === 'Brine flats' && a.body && !a.said, 'leaving a fight on foot went wrong: ' + JSON.stringify(a));
  const heard = await footJob(() => { const L = new Set(); start(0); for (let i = 0; i < 40; i++) { tick(1 / 30); for (const l of G.lines || []) L.add(l[1]); } for (let i = 0; i < 3; i++) { start(0); down(); } [...document.querySelectorAll('#dead button')].find(b => b.textContent === 'Back aboard').click(); return [...L].join(' '); });
  want(/our freighter/.test(heard), 'landing on the brine flats says nothing about the freighter: ' + heard);
  await page.waitForSelector("#hm button:has-text('Move the story on')");
  // with another ship on the pad she waits at the back, and that's where you get in
  await page.evaluate(() => { __g.setShip('kestrel'); __g.home('home'); __g.walkOn(); const [x, z] = __g.lsAt(); __g.WALK.x = x; __g.WALK.z = z + 9.6; });
  want(await page.evaluate(() => __g.lsAt()[1] < -40 && __g.me.m.visible !== false), 'she did not make room for another ship'); await press('Step inside'); await inside();
  for (const id of ['rookring', 'rookmant']) { await page.evaluate(id => { __g.SAVE.rook = id; __g.home('home'); for (let i = 0; i < 4; i++) __g.step(1 / 30); }, id); want(await page.evaluate(() => !__g.LSH.g.visible), 'the full-size ship is showing in ' + id); await press('Carry on'); await inside(); }
  // the ending gives everybody a line, which is more than the radio's usual queue holds, and Odell has the right things to say
  await page.evaluate(() => { for (const j of __g.WAY) (__g.SAVE.skip = __g.SAVE.skip || {})[j.n] = 1; __g.aboard('galley', __g.WAY[__g.WAY.length - 1]); }); await inside();
  a = await page.evaluate(() => { const r = { left: [__g.RAD.cur, ...__g.RAD.q].filter(Boolean).map(m => m.id), broken: __g.wtalk('odell')[1], seat: __g.tkOf('odell', __g.CTALK.odell)[1] }; return r; });
  want(new Set(a.left).size === 9 && /Don’t look at the kettle/.test(a.broken) && /^You put your name/.test(a.seat), 'the crew said the wrong things: ' + JSON.stringify(a));
  // nothing left to do still gets you home
  await page.evaluate(() => { for (const j of __g.WAY) (__g.SAVE.skip = __g.SAVE.skip || {})[j.n] = 1; __g.aboard('seat'); }); await inside(); await press('Fly again');
  // the chapter counts its fights on foot too
  const brief = await page.evaluate(() => { const h = document.createElement('div'); __g.PAGES.brief(h); return h.textContent; });
  want(/Last Orders, 2 of 8/.test(brief), 'the first stop of Last Orders says ' + brief.slice(0, 120));
};

// the four stars on the way to the Last Orders each have a sky of their own, and what stands in it is let go on leaving
const fourSkies = async page => {
  const s = await page.evaluate(() => {
    const g = __g, k = __sk, out = [], F = n => { for (let i = 0; i < n; i++) g.step(1 / 30); }, at = n => { g.start(g.MS.findIndex(m => m.n === n)); F(4); g.draw(); return { n, fx: k.fx.value.x, wrecks: k.wk ? k.wk.children.length : 0, belt: k.blt.some(m => m.visible), huts: g.G.pb.filter(o => o.rk).length }; };
    for (const n of ['Second Class Post', 'Twenty Per Cent Off', 'Strictly Looking', 'An Affair of Honour', 'First contact']) out.push(at(n));
    const go = n => out.find(o => o.n === n);
    // the star at Boomerang grows as readings come in
    at('Strictly Looking'); const a = g.EN.sr; for (const p of g.G.sp_.slice(0, 3)) p.got = 1; F(240); out.grew = g.EN.sr - a;
    // no crate or wreck inside another
    at('Twenty Per Cent Off'); const stuck = g.G.cr.filter(c => g.solid(c.p.x, c.p.y, c.p.z, 5)).length, hard = g.RKS.length; g.home('home');
    return { ran: go('Second Class Post'), gj: go('Twenty Per Cent Off'), hd: go('Strictly Looking'), vega: go('An Affair of Honour'), moon: go('First contact'), grew: out.grew, stuck, hard };
  });
  const t = JSON.stringify(s);
  want(s.ran.fx === 2 && s.ran.belt && s.ran.huts === 4 && !s.ran.wrecks, 'Ran is missing its belt or homes: ' + t);
  want(s.gj.wrecks > 12 && !s.gj.belt && s.hard > 60 && !s.stuck, 'Spares is missing its dead ships, or a crate is stuck in one: ' + t);
  want(s.hd.fx === 3 && s.grew > .05 && !s.hd.wrecks, 'the star at Boomerang does not grow: ' + t);
  want(s.vega.fx === 1 && !s.vega.wrecks && !s.vega.belt && !s.moon.wrecks, 'Vega has no disc, or things were left behind: ' + t);
};

// the switch: a save from before there was an order keeps everything, and it works both ways
const unlocking = async page => {
  await shipReady(page);
  const old = { scrap: 77, up: {}, md: { 0: [1, 1, 0], 9: [1, 0, 0] }, pilot: 'finch', rook: 'rookbay', best: 4, last: 3, seen: 1, lo: { at: 2, md: { 0: [1, 0, 0], 1: [1, 1, 1] } } };
  await page.evaluate(s => { localStorage.brokenmoon2 = JSON.stringify(s); localStorage.fleetship = 'orrery'; }, old);
  await page.reload(); await shipReady(page);
  const look = () => page.evaluate(() => { __g.home('missions'); const B = [...document.querySelectorAll('#hm .ms')]; return { shut: B.filter(b => b.disabled).length, names: B.filter(b => !b.disabled).map(b => b.querySelector('b').textContent), twice: B.length - new Set(B.map(b => b.querySelector('b').textContent)).size, all: __g.SAVE.all, rook: __g.SAVE.rook, sid: __g.SID, scrap: __g.SAVE.scrap, pilot: __g.SAVE.pilot, ships: __g.FLEET.list.filter(s => __g.shipOpen(s.id)).length, n: __g.FLEET.list.length }; });
  const flip = () => page.evaluate(() => { __g.home('settings'); document.querySelector('#hm [aria-label="Unlock everything"] [aria-pressed=false]').click(); });
  const a = await look();
  want(a.all && !a.shut && a.names.length === 29 && !a.twice && a.ships === a.n && a.sid === 'orrery' && a.pilot === 'finch' && a.scrap === 77, 'an old save lost something: ' + JSON.stringify(a));
  want(a.rook === 'rookery', 'a missing Rookery was not replaced');
  await flip();
  const b = await look();
  want(!b.all && b.names.join() === 'First contact,Convoy,Second Class Post,Twenty Per Cent Off,Slag,The Long Night,Late Arrivals', 'with the switch off, the open jobs were ' + b.names);
  want(b.sid === 'orrery' && b.ships < 12 && b.scrap === 77, 'switching off took something away: ' + JSON.stringify(b));
  await page.reload(); await shipReady(page);
  const c = await look(); want(!c.all && c.sid === 'orrery' && c.names.join() === b.names.join(), 'the switch was forgotten: ' + JSON.stringify(c));
  await page.evaluate(() => { __g.home('map'); });
  await page.waitForFunction(() => window.__sm, null, { polling: 100 });
  await flip(); const d = await look(); want(d.all && !d.shut, 'the switch does not go back on');
};
// the wormhole: straight lines through it come out where they should, a shot from home reaches the far side, nothing jumps as you fly through, both jobs can be won, and everything is put back afterwards
const wormhole = async page => {
  await shipReady(page);
  const r = await page.evaluate(() => {
    const g = __g, w = __worm, W = w.W, out = [], step = n => { for (let i = 0; i < n; i++) g.step(1 / 30); };
    window.__nocine = 1; g.start(5); const rocks = g.RKS.length;
    g.start(w.WM); step(40); g.JP.length = 0;
    // the line between two spots, followed step by step, has to end at the second one
    let off = 0;
    for (let i = 0; i < 300; i++) { const a = (i * .37 % 1 - .5) * 16, b = (i * .61 % 1 - .5) * 16, f = .02 + i / 300 * 3, o = w.WGEO.line(a, b, f, {}), e = w.WGEO.go(a, o.a, o.s, {}); off = Math.max(off, Math.hypot(e.l - b, e.f - f)); }
    if (!(off < .05)) out.push('straight lines miss by ' + off.toFixed(3));
    // an anchor on the far side, shot at from home
    const m = g.me, an = g.G.an[2], hp = an.hp; w.put(0, 0, 0, 120); g.ships.splice(0, 99, m, an); g.step(1 / 600);
    for (let i = 0; i < 80; i++) { const x = an.x - m.x, y = an.y - m.y, z = an.z - m.z, d = Math.hypot(x, y, z); if (i < 5) g.shots.push({ x: m.x, y: m.y, z: m.z, vx: x / d * 640, vy: y / d * 640, vz: z / d * 640, l: 1.15, team: 0, dmg: 5, o: m }); m.vx = m.vy = m.vz = 0; m.sp = 0; m.iv = 9; g.step(1 / 60); }
    if (!(an.hp < hp)) out.push('a shot through the wormhole missed');
    // all the way through, watching for a jump in the picture
    const c = document.getElementById('g'), gl = c.getContext('webgl2'), N = 4 * c.width * c.height; let a = new Uint8Array(N), b = new Uint8Array(N), last = 0, side = 0;
    w.put(0, 20, 12, 95); w.aim(); m.sp = 92; g.ships.splice(0, 99, m); g.msls.length = g.shots.length = 0; g.cam.fov = 62;
    for (let i = 0; i < 70; i++) {
      g.G.shake = 0; m.iv = 9; m.bo = false; g.step(1 / 15); g.G.shake = 0; g.draw(); gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, b);
      let d = 0; for (let k = 0; k < N; k++) d += Math.abs(a[k] - b[k]); d /= N; [a, b] = [b, a];
      if (i > 2 && d > last * 2 + 4) out.push(`the picture jumped at ${W.at.l.toFixed(2)} (${last.toFixed(1)} to ${d.toFixed(1)})`); last = d; side = W.side;
    }
    if (side !== 1 || W.at.l < w.TA) out.push('did not get through: ' + W.at.l);
    // the last anchor goes, and then home
    g.G.wp_ = 1; g.G.an = []; step(2); if (g.G.wp_ !== 2) out.push('it did not start to close');
    w.put(0, 0, 0, 150); step(2); if (g.G.wp_ !== 3) out.push('getting home did not count');
    for (let i = 0; i < 200 && g.G.mode === 'play'; i++) step(1);
    if (g.G.mode !== 'clear' || !(g.SAVE.xm && g.SAVE.xm.worm[0])) out.push('it was not won');
    // the freighters, with nobody shooting at them
    g.start(w.WE); g.JP.length = 0; for (let i = 0; i < 4500 && g.G.mode === 'play'; i++) { for (const e of g.ships) if (e.team) { e.dead = e.gone = 1; } g.me.iv = 9; step(1); }
    if (g.G.mode !== 'clear' || !g.SAVE.xm.esc[0]) out.push('the freighters did not get there: ' + g.G.obj);
    if ((g.SAVE.lo || {}).at) out.push('it moved Last Orders on');
    g.start(5); if (g.RKS.length !== rocks) out.push('rocks went missing elsewhere'); if (w.MID.length()) out.push('the middle of the map did not go back');
    return out;
  });
  want(!r.length, r.join('; '));
};

// one menu: it opens over wherever you are and closes back to the same spot.
// Drawing the inside of the ship takes seconds without a graphics chip, and pictures queue up until something has to wait for all of them. So these move without drawing, and draw where a page has changed
// a pretend controller. held: which buttons are down, ax: its four stick numbers
const PADS = () => { const P = window.__pad = { held: [], ax: [0, 0, 0, 0] }; navigator.getGamepads = () => [{ connected: true, mapping: 'standard', id: 'Xbox', axes: P.ax, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: P.held.includes(i), value: P.held.includes(i) ? 1 : 0 })) }]; };
const padFlight = async page => {
  await shipReady(page); await page.evaluate(PADS);
  const r = await page.evaluate(() => {
    const { G, inp } = __g, P = __pad, el = i => document.getElementById(i), out = {}, go = (n = 1) => { for (let i = 0; i < n; i++) { __g.padStep(1 / 30); __g.step(1 / 30); } }, set = (held, ax) => { P.held = held; P.ax = ax || [0, 0, 0, 0]; };
    const fresh = () => { set([]); inp.auto = false; __g.start(0); go(3); __g.me.iv = 99; }, dirs = f => { fresh(); f(); go(12); return [__g.me.yr, __g.me.pr].map(v => Math.abs(v) < .05 ? 0 : Math.sign(v)).join(); };
    fresh(); out.still = dirs(() => {});
    out.right = dirs(() => set([], [1, 0, 0, 0])); out.up = dirs(() => set([], [0, -1, 0, 0])); out.other = dirs(() => set([], [0, 0, 0, -1]));
    out.mouse = dirs(() => { inp.x = 1; set([], [0, -1, 0, 0]); });
    __g.SAVE.ld = { ...__g.SAVE.ld, best: {}, inv: 1 }; out.flip = dirs(() => set([], [0, -1, 0, 0])); out.flipMouse = dirs(() => { inp.y = 1; }); inp.y = 0; __g.SAVE.ld.inv = 0; out.mouseUp = dirs(() => { inp.y = 1; }); inp.y = 0;
    fresh(); set([7]); go(6); out.guns = __g.me.gc > -.05 && __g.me.gc < .2; set([]); go(20); out.guns = out.guns && __g.me.gc < -.4;
    fresh(); set([0]); go(2); out.drift = !!__g.me.dr; set([1]); go(2); out.boost = !!__g.me.bo && !__g.me.dr; set([5]); go(2); out.boost2 = !!__g.me.bo; set([]); go(2); out.let = !__g.me.bo && !__g.me.dr;
    for (let i = 0; i < 300 && !__g.ships.some(e => e.team && !e.dead); i++) go(); G.lt = __g.ships.find(e => e.team && !e.dead); G.lock = 1; const mi = G.mi; set([2]); __g.padStep(1 / 30); out.missile = G.mi === mi - 1; __g.padStep(1 / 30); out.once = G.mi === mi - 1;
    fresh(); set([6]); go(); out.skill = G.sc > 0; G.en = 100; set([4]); go(); out.big = G.en < 100;
    // pause, walk down the list, back out, and the press that closes it doesn't fly the ship
    fresh(); const shut = () => el('pz').classList.contains('off'), press = b => { set([b]); __g.padStep(1 / 30); set([]); __g.padStep(1 / 30); };
    press(9); out.pause = !shut(); const a = document.activeElement.textContent; press(13); out.moves = document.activeElement.textContent !== a && el('pz').contains(document.activeElement);
    press(1); out.back = shut(); press(9); press(9); out.start = shut(); press(9); el('pr').focus(); set([0]); __g.padStep(1 / 30); out.press = shut(); go(2); out.held = !__g.me.dr; set([]); go(); set([0]); go(2); out.again = !!__g.me.dr;
    return out;
  });
  const { still, right, up, other, mouse, flip, flipMouse, mouseUp, ...yes } = r;
  want([still, right, up, other, mouse, flip, flipMouse, mouseUp].join(' ') === '0,0 1,0 0,1 0,1 0,1 0,-1 0,-1 0,1', 'steering: ' + JSON.stringify(r));
  want(Object.values(yes).every(v => v === true), 'buttons: ' + JSON.stringify(yes));
};
const padRing = async page => {
  await shipReady(page); await page.evaluate(PADS);
  const r = await page.evaluate(() => {
    const { G, begin, padR, step } = __g, P = __pad, go = n => { for (let i = 0; i < n; i++) { padR(); step(1 / 30); } }, out = {};
    begin(); go(2); const x = G.tx, z = G.tz; P.ax = [1, -1, 0, 0]; go(8); out.steer = G.tx > x && G.tz < z; P.ax = [0, 0, 0, 0]; const y = G.tx; go(4); out.stops = G.tx === y;
    G.nova = 1; P.held = [0]; go(1); out.nova = !!G.nv; P.held = []; go(1);
    const shut = () => document.getElementById('pz').classList.contains('off'); P.held = [9]; padR(); out.pause = !shut(); P.held = []; padR(); P.held = [1]; padR(); out.back = shut(); P.held = [];
    return out;
  });
  want(Object.values(r).every(v => v === true), JSON.stringify(r));
};
const helm = page => {
  const inside = () => page.waitForFunction(() => __g.GIN && !__g.ABD, null, { polling: 100 }), run = n => page.evaluate(n => { for (let i = 0; i < n; i++) __g.step(1 / 30); __g.crewHud(); }, n), draw = () => page.evaluate(() => __g.draw());
  const click = q => page.evaluate(q => { const b = document.querySelector(q); if (!b || b.hidden || !b.getClientRects().length) throw new Error('cannot see ' + q); b.click(); }, q), tab = t => click(`#nav [data-t=${t}]`);
  const spot = () => page.evaluate(() => { const W = __g.WALK, b = W && __g.body(); return W ? { in: !!__g.GIN, deck: __g.GLS.deck, x: W.x, z: W.z, y: W.y, sit: !!W.sit, pi: !!(W.sit && W.sit.pi), me: W.me, menu: !!W.menu, body: !!b && b.visible } : { mode: __g.G.mode }; });
  const same = (a, b, what) => want(b.body && !b.menu && a.in === b.in && a.deck === b.deck && a.sit === b.sit && a.pi === b.pi && Math.hypot(a.x - b.x, a.z - b.z) < .15 && Math.abs(Math.sin((a.y - b.y) / 2)) < .1, `${what}: was ${JSON.stringify(a)}, now ${JSON.stringify(b)}`);
  return { inside, run, draw, click, tab, spot, same };
};
const oneMenu = async page => {
  await shipReady(page); const { inside, run, draw, click, tab, spot, same } = helm(page);
  const TABS = ['home', 'missions', 'map', 'crew', 'workshop', 'settings'];
  await page.evaluate(() => { for (const j of __g.WAY) if (j.k < 8) __g.SAVE.skip = { ...__g.SAVE.skip, [j.n]: 1 }; __g.SAVE.scrap = 5000; __g.aboard('seat'); }); await inside(); await run(4);
  // from the pilot's seat, standing in the galley, and out in the hangar
  const stand = { seat: () => 0, galley: () => page.evaluate(() => __g.aboard('galley')).then(inside).then(() => page.evaluate(() => { Object.assign(__g.WALK, { sit: null, x: .4, z: -1, y: 1, F: 2, vx: 0, vz: 0 }); })), hangar: () => page.evaluate(async () => { __g.galGo(0); for (let i = 0; i < 100 && __g.GIN; i++) await new Promise(r => setTimeout(r, 20)); }) };
  for (const at in stand) {
    await stand[at](); await run(8);
    const was = await spot(); want(was.body && (at !== 'seat' || was.pi) && (at === 'hangar') === !was.in, `not ready ${at}: ` + JSON.stringify(was));
    await click('.wx'); await run(2); await draw();
    want(await page.evaluate(() => [...document.querySelectorAll('#nav button span')].map(b => b.textContent).join()) === 'Aboard,Missions,Map,Ships,Crew,Workshop,Settings', 'the tabs are wrong');
    for (const t of TABS) { await tab(t); if (t === 'map') await page.waitForFunction(() => document.querySelector('.sm .card')?.innerText.includes(__g.nextJ().n), null, { polling: 50 }); await run(2); const s = await spot(); want(s.menu && s.body && (await page.evaluate(() => document.getElementById('hm').innerText.length)) > 20, `the ${t} tab over the ${at}: ` + JSON.stringify(s)); }
    want(!/Which Rookery|The Rookery/.test(await page.evaluate(() => { __g.page('home'); return document.getElementById('hm').innerText; })), 'the Rookery page is still there');
    await page.keyboard.down('w'); await run(20); await page.keyboard.up('w');
    await click('#nav .mx'); await run(3); await draw(); same(was, await spot(), `closing the menu, ${at}`);
    // the ships are somewhere else, so this one has to bring you back
    await click('.wx'); await tab('ships'); await run(3); await draw(); want((await spot()).mode, 'the ships page did not open');
    await page.keyboard.press('Escape'); await page.waitForFunction(() => __g.WALK && !__g.ABD, null, { polling: 100 }); await run(8); same(was, await spot(), `back from the ships, ${at}`);
  }
  // the Stars stall opens the map, and closing it leaves you at the stall
  await page.evaluate(() => { const s = __g.WSP.find(s => s.q && s.q.id === 'saffi'), W = __g.WALK; W.x = s.x + (s.x > 0 ? -1.6 : 1.6); W.z = s.z; W.vx = W.vz = 0; }); await run(6);
  const stall = await spot(); want(await page.evaluate(() => { const b = document.querySelector('#wa button'), t = b && b.textContent; b && b.click(); return t; }) === 'Open the star map', 'the Stars stall does not offer the map');
  await page.waitForFunction(() => document.querySelector('.sm .card'), null, { polling: 50 }); want(await page.evaluate(() => [...document.querySelectorAll('.sm .tag small')].some(q => q.textContent === 'You are here')), 'the map does not say where you are');
  await click('#nav .mx'); await run(3); same(stall, await spot(), 'closing the map at the stall');
  // the wormhole is on the map once its jobs are open and not before, and both ends offer them
  const holes = () => page.evaluate(async () => { window.__sm = null; __g.page('map'); for (let i = 0; i < 400 && !window.__sm; i++) await new Promise(r => setTimeout(r, 20)); return [...document.querySelectorAll('.sm .tag.wh')].length; });
  want(await holes() === 0, 'the wormhole is on the map too early');
  want(await page.evaluate(() => { __g.SAVE.xm = { worm: [1, 0, 0] }; }) === undefined && await holes() === 1, 'the wormhole is not on the map');
  for (const [n, to] of [['Hoopla', 'Antares'], ['Antares', 'Hoopla']]) want(await page.evaluate(([n, to]) => { __sm.choose(n); const t = document.querySelector('.sm .card').textContent; return ['Through Traffic', 'Short Cut', 'Through the wormhole to ' + to].every(s => t.includes(s)); }, [n, to]), 'the wormhole jobs are not at ' + n);
  await page.evaluate(() => { delete __g.SAVE.xm; __g.page('home'); });
  // looking at a ship is not choosing it, and choosing a Rookery is done there too
  await page.evaluate(() => { __g.aboard('seat'); }); await inside(); await click('.wx'); await tab('ships');
  const pick = id => page.evaluate(id => { __g.pickShip(__g.FLEET.list.findIndex(s => s.id === id)); for (let i = 0; i < 4; i++) __g.step(1 / 30); return [__g.SID, localStorage.fleetship, __g.SAVE.rook, document.getElementById('hf').textContent]; }, id);
  let s = await pick('magpie'); want(s[3] === 'Fly this one' && s[1] !== 'magpie', 'looking at a ship: ' + s);
  await click('#nav .mx'); await inside(); await run(3); want(await page.evaluate(() => __g.SID) === 'longshore', 'looking at a ship took it');
  await click('.wx'); await tab('ships'); await pick('magpie'); await click('#hf'); s = await pick('magpie'); want(s[0] === 'magpie' && s[1] === 'magpie' && s[3] === 'Carry on', 'taking a ship: ' + s);
  await page.evaluate(() => { __g.SAVE.all = 1; }); s = await pick('rookring'); want(s[3] === 'Live here' && s[2] === 'rookery', 'looking at a Rookery: ' + s); await click('#hf'); s = await pick('rookring'); want(s[2] === 'rookring' && s[1] === 'magpie', 'moving house: ' + s); await pick('rookery'); await click('#hf');
  await page.evaluate(() => { __g.SAVE.all = 0; __g.setShip('longshore'); }); await click('#nav .mx'); await page.waitForFunction(() => __g.WALK && !__g.ABD, null, { polling: 100 }); await run(4);
};
// the same buttons do the same things on foot and in space: where they sit on a phone, held either way, and which keys they are
const sameButtons = async page => {
  await shipReady(page); const { inside, run } = helm(page);
  const PAIR = { bM: 'strike', bB: 'dash', bF: 'jump', bG: 'fire', bU: 'special', bS: 'swap' }, UP = { width: 393, height: 660 }, SIDE = { width: 734, height: 315 };
  const fly = () => page.evaluate(() => { document.getElementById('card').classList.add('off'); __g.SAVE.all = 1; __g.fly2(0); for (let i = 0; i < 10; i++) __g.step(1 / 30); __g.crewHud(); }), mid = `r => [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2), Math.round(r.width)]`;
  await fly(); const air = {}; for (const [k, v] of [['up', UP], ['side', SIDE]]) { await page.setViewportSize(v); air[k] = await page.evaluate(([ids, mid]) => ids.map(i => eval(mid)(document.getElementById(i).getBoundingClientRect())), [Object.keys(PAIR), mid]); }
  // keys, each read back from the ship. F is one missile, Space is a drift and not the guns, E the skill, Q the big move
  const k = await page.evaluate(() => {
    const ev = (t, key) => dispatchEvent(new KeyboardEvent(t, { key, code: key === ' ' ? 'Space' : 'Key' + key.toUpperCase() })), o = {}, go = n => { for (let i = 0; i < n; i++) __g.step(1 / 30); };
    __g.inp.auto = false; go(30); const n = () => __g.shots.length; ev('keydown', ' '); const a = n(); go(3); o.drift = !!__g.me.dr; o.shot = n() > a; ev('keyup', ' '); go(3); o.after = !!__g.me.dr;
    __g.G.lt = __g.ships.find(q => q !== __g.me); __g.G.lock = 1; const m = __g.G.mi; ev('keydown', 'f'); o.missile = __g.G.mi === m - 1; ev('keyup', 'f');
    __g.G.sc = 0; ev('keydown', 'e'); ev('keyup', 'e'); o.skill = __g.G.sc > 0; __g.G.en = 100; ev('keydown', 'q'); ev('keyup', 'q'); o.big = __g.G.en < 100;
    const g = document.getElementById('bG'); g.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 5, bubbles: true })); o.fire = __g.inp.f; dispatchEvent(new PointerEvent('pointerup', { pointerId: 5, bubbles: true })); g.dispatchEvent(new PointerEvent('pointerup', { pointerId: 5, bubbles: true })); o.off = __g.inp.f; return JSON.stringify(o);
  });
  want(k === JSON.stringify({ drift: true, shot: false, after: false, missile: true, skill: true, big: true, fire: true, off: false }), 'the keys in space: ' + k);
  await page.evaluate(() => { __g.G.mode = 'home'; __g.goJ(__g.WAY.find(j => j.p === 'market')); }); const f = await (await page.waitForSelector('iframe', { state: 'attached' })).contentFrame(); await duskReady(f);
  await f.evaluate(() => { start(0); for (let i = 0; i < 10; i++) tick(1 / 30); });
  for (const [k, v] of [['up', UP], ['side', SIDE]]) {
    await page.setViewportSize(v); const L = await f.evaluate(([ids, mid]) => ids.map(i => eval(mid)(document.querySelector(`[data-b=${i}]`).getBoundingClientRect())), [Object.values(PAIR), mid]);
    Object.keys(PAIR).forEach((b, i) => want(L[i].every((n, q) => Math.abs(n - air[k][i][q]) <= 3) && L[i][2], `${b} is at ${air[k][i]} in space and ${PAIR[b]} is at ${L[i]} on foot, phone ${k}`));
  }
};
// the test tools are put away until they're switched on, and every fight on foot has a picture of its own
const testTools = async page => {
  await shipReady(page); const see = () => page.evaluate(() => { __g.home('home'); document.querySelector('#nav [data-t=ships]').click(); for (let i = 0; i < 4; i++) __g.step(1 / 30); const on = e => !!e.getClientRects().length; return { tools: ['hj', 'ha2', 'hu'].filter(i => on(document.getElementById(i))).join(), groups: [...document.querySelectorAll('#hc button')].filter(on).map(b => b.textContent.replace(/ \(\d+\)/, '')).join(), ships: document.querySelectorAll('#hl button').length }; });
  const set = (n, t) => page.evaluate(([n, t]) => { __g.home('settings'); [...document.querySelectorAll(`#hm .sg[aria-label="${n}"] button`)].find(b => b.textContent === t).click(); }, [n, t]);
  await page.evaluate(() => { document.getElementById('card').classList.add('off'); }); await set('Unlock everything', 'Off');
  let s = await see(); want(!s.tools && s.groups === 'Ships,Home base' && s.ships > 8, 'a new game shows the test tools: ' + JSON.stringify(s));
  want(await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'j' })); return !__g.JP.some(j => j.out); }), 'J still jumps the ship out with the test tools away');
  await set('Unlock everything', 'On'); s = await see(); want(!s.tools && s.groups === 'Ships,Home base,Big ships', 'everything unlocked, tools away: ' + JSON.stringify(s));
  for (const g of ['Big ships', 'Home base', 'Ships']) want(await page.evaluate(g => { const b = [...document.querySelectorAll('#hc button')].find(b => b.textContent === g); b.click(); return b.getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#hl button').length > 1; }, g), g + ' does not open');
  await set('Test tools', 'On'); s = await see(); want(s.tools === 'hj,ha2,hu' && s.groups.includes('Working fleet') && s.groups.includes('Archive') && !s.groups.includes('Big ships'), 'the test tools did not come back: ' + JSON.stringify(s));
  await page.reload(); await shipReady(page); s = await see(); want(s.tools === 'hj,ha2,hu', 'the switch was forgotten');
  const P = await page.evaluate(() => { __g.home('missions'); return [...document.querySelectorAll('#hm .ms')].filter(b => /^On foot/.test(b.querySelector('.at').textContent)).map(b => { const c = b.querySelector('.ic span').style; return c.backgroundImage.length + ' ' + c.backgroundPosition; }); });
  want(P.length === 6 && new Set(P).size === 6, 'fights on foot share a picture: ' + P);
};
// one settings page and one pause menu, in space, on foot and in Ringfall
const onePause = async page => {
  await shipReady(page); const { inside, run, draw, click, tab, spot } = helm(page);
  await page.evaluate(() => { __g.aboard('seat'); }); await inside(); await run(4);
  // settings: kept, and heard straight away by whatever is running
  const set = (name, t) => page.evaluate(([name, t]) => { const g = [...document.querySelectorAll(`[aria-label="${name}"]`)].find(g => g.getClientRects().length), b = [...g.querySelectorAll('button')].find(b => b.textContent === t); b.click(); return b.getAttribute('aria-pressed'); }, [name, t]);
  await click('.wx'); await tab('settings');
  for (const [n, t] of [['Sound', 'Off'], ['Fights on foot', 'Rude'], ['Auto fire', 'On'], ['Flip look', 'On'], ['Music', 'Slow Orbit'], ['Tunes', 'Old']]) want(await set(n, t) === 'true', `${n}: ${t} did not stick`);
  await page.reload(); await shipReady(page);
  s = await page.evaluate(() => [__g.snd.on, __g.SAVE.ld.diff, __g.SAVE.ld.auto, __g.SAVE.ld.inv, __g.MUS.name(), __g.SAVE.oldTunes]); want(s.join() === 'false,2,1,1,Slow Orbit,1', 'settings after a reload: ' + s);
  // the pause menu
  const paused = (t, more) => page.evaluate(() => [...document.querySelectorAll('#pz .pl button')].filter(b => b.getClientRects().length).map(b => b.textContent).join()).then(L => want(L === ['Carry on', ...more, 'Settings', 'Photo mode', ...(t === 'on foot' ? ['Play as someone else'] : []), 'Back aboard'].join(), `the pause menu ${t} says ${L}`));
  const shut = () => page.evaluate(() => document.getElementById('pz').classList.contains('off'));
  await page.evaluate(() => { __g.fly2(1); for (let i = 0; i < 10; i++) __g.step(1 / 30); }); await click('#pb'); await paused('in space', ['Start over']);
  await click('#pst'); await set('Sound', 'On'); await page.keyboard.press('Escape'); want(!await shut(), 'Esc in the settings closed the whole pause menu'); await click('#pr'); want(await shut() && await page.evaluate(() => __g.G.mode === 'play' && __g.snd.on), 'did not carry on in space');
  await click('#pb'); await click('#pq'); await inside(); await run(4); want((await spot()).pi, 'leaving a flight did not bring you back to the seat');
  const frame = async () => (await page.waitForSelector('iframe', { state: 'attached' })).contentFrame(), gone = () => page.waitForFunction(() => !document.querySelector('iframe'), null, { polling: 100 });
  const over = () => page.waitForFunction(() => !document.getElementById('pz').classList.contains('off'), null, { polling: 50 });
  await page.evaluate(() => __g.goJ(__g.WAY.find(j => j.p === 'market'))); let f = await frame(); await duskReady(f);
  const st = v => f.waitForFunction(v => G.st === v, v, { polling: 50 });
  want(await f.evaluate(() => SV.diff === 2 && SV.auto === 1 && SV.inv === 1 && SV.old === 1), 'a fight on foot did not start with your settings');
  const fight = async () => { await f.evaluate(() => { if (G.st !== 'play') start(0); for (let i = 0; i < 20; i++) tick(1 / 30); frame(P.p); pause(); }); await over(); };
  await fight(); await paused('on foot', ['Back to checkpoint', 'Start over']);
  want(await f.evaluate(() => ![...document.querySelectorAll('button')].some(b => b.getClientRects().length && /Resume|Settings|checkpoint/i.test(b.textContent))), 'Long Dusk is showing a pause menu of its own underneath');
  await click('#pst'); await set('Fights on foot', 'Gentle'); await set('Tunes', 'New'); await f.waitForFunction(() => SV.diff === 0 && SV.old === 0, null, { polling: 50 }); await click('#pz .bk');
  await click('#pp'); await st('photo'); want(await f.evaluate(() => {
    const look = () => { frame(tick(1 / 30)); return CAM.position.clone(); }, ev = (t, x) => dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: x, clientY: 90 }));
    const a = look(); ev('pointerdown', 60); ev('pointermove', 140); ev('pointerup', 140); const b = look(); return isFinite(b.x) && a.distanceTo(b) > .5 && b.distanceTo(P.p) < 8;
  }), 'you cannot look round in photo mode on foot'); await click('#pd'); await st('pause'); await click('#pr'); await st('play');
  await fight(); await click('#pck'); await st('play'); await fight(); await click('#ps'); await st('play');
  await fight(); await click('#pwh'); await f.waitForFunction(() => document.getElementById('menu').getClientRects().length, null, { polling: 50 }); want(await shut(), 'the pause menu stayed over the fight');
  await fight(); await click('#pq'); await gone(); await inside(); await run(4); want((await spot()).pi, 'leaving a fight on foot did not bring you back to the seat');
  await page.evaluate(() => { __g.SAVE.all = 1; __g.page('missions'); [...document.querySelectorAll('#hm .ms')].find(b => b.querySelector('b').textContent === 'Ringfall').click(); }); f = await frame(); await f.waitForFunction(() => window.__g && document.getElementById('pb').getClientRects().length, null, { polling: 100 });
  await f.evaluate(() => document.getElementById('pb').click()); await over(); await paused('in Ringfall', ['Start over']); await click('#pst'); await set('Tunes', 'Old'); await f.waitForFunction(() => __g.snd.old === true, null, { polling: 50 }); await click('#pz .bk'); await click('#pp'); await click('#pd'); await click('#pr'); want(await shut(), 'did not carry on in Ringfall');
  await f.evaluate(() => document.getElementById('pb').click()); await over(); await click('#pq'); await gone(); await inside(); await run(4); await draw(); want((await spot()).pi, 'leaving Ringfall did not bring you back to the seat');
};
// what you would hear: nothing while paused, one tune at a time, and the ship's own sound back afterwards. It listens at each page's way out to the speakers, in real time
const EARS = () => { const f = AudioNode.prototype.connect; window.EARS = []; AudioNode.prototype.connect = function (d, ...a) { if (d instanceof AudioDestinationNode) { const c = this.context; if (!c.ear) { c.ear = c.createAnalyser(); c.ear.fftSize = 16384; EARS.push(c); } f.call(this, c.ear); } return f.call(this, d, ...a); }; };
const quiet = async page => {
  await page.addInitScript(EARS); await page.reload(); await shipReady(page);
  const loud = t => t.evaluate(() => Math.max(0, ...EARS.map(c => { if (c.state !== 'running') return 0; const b = new Float32Array(c.ear.fftSize); c.ear.getFloatTimeDomainData(b); return Math.sqrt(b.reduce((s, x) => s + x * x, 0) / b.length); })));
  const go = (t, f, n = 1500) => t.evaluate(([f, n]) => new Promise(r => { const F = eval(f), t0 = performance.now(), k = setInterval(() => { F(); if (performance.now() - t0 > n) { clearInterval(k); r(); } }, 33); }), [f, n]);
  const hears = async (t, what) => { const v = await loud(t); want(v > .004, `${what} is silent: ${v.toFixed(5)}`); }, hush = async (t, what) => { const v = await loud(t); want(v < .0005, `${what} can still be heard: ${v.toFixed(5)}`); };
  const ship = '() => { if (document.getElementById("pz").classList.contains("off")) __g.step(1 / 30); __g.snd.tick2(); }', foot = '() => { G.st === "play" && (P.hp = 100); tick(1 / 30); }';
  await page.evaluate(() => { __g.snd.init(); __g.fly2(0); }); await page.waitForFunction(() => __g.SX.kit() && __g.SX.kit().ready, null, { polling: 100 });
  await go(page, ship, 3000); await hears(page, 'a flight'); await page.evaluate(() => document.getElementById('pb').click()); await go(page, ship, 2500); await hush(page, 'a paused flight');
  await page.evaluate(() => document.getElementById('pr').click()); await go(page, ship, 2000); await hears(page, 'a flight carried on');
  await page.evaluate(() => { __g.SX.stem(0, 1); __g.SAVE.oldTunes = 1; }); await go(page, ship, 3000); await hears(page, 'an old tune in space'); await page.evaluate(() => { __g.SX.stem(1, 1); __g.SAVE.oldTunes = 0; });
  const frame = async () => (await page.waitForSelector('iframe', { state: 'attached' })).contentFrame(), gone = () => page.waitForFunction(() => !document.querySelector('iframe'), null, { polling: 100 });
  await page.evaluate(() => { __g.SAVE.all = 1; document.getElementById('pq').click(); __g.goJ(__g.WAY.find(j => j.p === 'dusk')); }); let f = await frame(); await duskReady(f); await go(page, '() => __g.snd.tick2()', 1500); await hush(page, 'the ship during a fight on foot');
  await f.evaluate(() => { SN.init(); start(0); }); await f.waitForFunction(() => SN.kit && SN.kit.ready, null, { polling: 100 }); await go(f, foot, 4000); await hears(f, 'a fight on foot'); await f.evaluate(() => pause()); await go(f, foot, 2500); await hush(f, 'a paused fight on foot');
  await f.evaluate(() => resume()); await go(f, foot, 2000); await hears(f, 'a fight on foot carried on'); await f.evaluate(() => { SV.old = 1; SN.kit.bus.gain.value = 0; }); await go(f, foot, 3000); await hears(f, 'the old tune on foot'); await f.evaluate(() => pause()); await page.waitForFunction(() => !document.getElementById('pz').classList.contains('off'), null, { polling: 50 }); await page.evaluate(() => document.getElementById('pq').click()); await gone();
  await go(page, '() => __g.snd.tick2()', 3000); await hears(page, 'the ship after a fight on foot');
  await page.evaluate(() => { __g.page('missions'); [...document.querySelectorAll('#hm .ms')].find(b => b.querySelector('b').textContent === 'Ringfall').click(); }); f = await frame(); await f.waitForFunction(() => window.__g && document.getElementById('pb').getClientRects().length, null, { polling: 100 }); await go(page, '() => __g.snd.tick2()', 1500); await hush(page, 'the ship during Ringfall');
  const ring = '() => { const g = __g; g.G.hp = 5; if (!g.held) g.step(1 / 60); g.snd.music(); }';
  await f.evaluate(() => __g.snd.init()); await go(f, ring, 4000); await hears(f, 'Ringfall'); await f.evaluate(() => { __g.snd.old = true; }); await go(f, ring, 2500); await hears(f, 'Ringfall with its old tune'); await f.evaluate(() => { __g.held = 1; document.getElementById('pb').click(); }); await go(f, ring, 2500); await hush(f, 'Ringfall paused');
};
const hangarOpen = async page => { await shipReady(page); want(await page.evaluate(() => __g.SAVE.all && __g.WAY.every(__g.jOpen)), 'the Hangar should start with everything unlocked'); };

// rings and sparks change every picture. With them switched on and off, part of the picture has to change
const effects = async page => {
  const seen = await page.evaluate(() => {
    const pixels = () => {
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = 240; c.height = 160; x.drawImage(cv, 0, 0, 240, 160);
      return x.getImageData(0, 0, 240, 160).data;
    };
    const parts = [];
    SC.traverse(o => { const a = o.geometry && o.geometry.attributes; if (o.isInstancedMesh && a.tc && a.ta) parts[0] = o; if (o.isPoints && a.c && o.renderOrder === 6) parts[1] = o; });
    const rn = Math.random; Math.random = () => .5;
    start(0, 1); for (let i = 0; i < 20; i++) tick(1 / 30);
    const out = parts.map((o, i) => {
      FXs.clear(); frame(P.p);
      if (i) FXs.burst(P.p.x, P.p.y + 1.5, P.p.z, 60, 4, [6, 3, 1], .3, 2);
      else FXs.ring(P.p.x, P.p.y + 1, P.p.z, .5, 3, 3, [6, 2, 9], 0, .3, 1);
      tick(1 / 60); tick(1 / 60);
      o.visible = true; frame(P.p); frame(P.p); const on = pixels();
      o.visible = false; frame(P.p); frame(P.p); const off = pixels();
      o.visible = true;
      let n = 0; for (let k = 0; k < on.length; k += 4) if (Math.abs(on[k] - off[k]) + Math.abs(on[k + 1] - off[k + 1]) + Math.abs(on[k + 2] - off[k + 2]) > 30) n++;
      return n;
    });
    Math.random = rn; FXs.clear();
    return out;
  });
  want(seen.length === 2 && seen.every(n => n > 60), `rings and sparks hardly show: ${seen} dots changed`);
};

const dusk = (place, hero) => async page => {
  await duskReady(page);
  await page.evaluate(p => goPlace(p), place);
  await page.evaluate(h => choose(h), hero);
  await duskReady(page);
  const st = await page.evaluate(async () => {
    // wait for each picture to be finished before going on. Without this they pile up on a slow machine, and the reload below waits for all of them
    const g = R.getContext(), drawn = async () => {
      const f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush();
      while (g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED) await new Promise(r => setTimeout(r, 20));
      g.deleteSync(f);
    };
    for (let zone = 0; zone < 4; zone++) {
      start(zone, zone ? 1 : 0);
      for (let i = 0; i < 180; i++) { IN.fire = 1; P.hp = P.mx; tick(1 / 30); PLACE.step && PLACE.step(); if (i % 60 === 0) { frame(P.p); await drawn(); } }
      if (G.st !== 'play') return G.st;
    }
    G.score = 9000; win();
    return 'ok';
  });
  want(st === 'ok', 'fight stopped in state ' + st);
  if (place === 'dusk') { await effects(page); await steps(page); }
  if (place === 'storm') await walkable(page);
  if (place === 'market') await lunges(page);
  if (await page.evaluate(() => !!PLACE.herds)) await herd(page);
  if (await page.evaluate(() => !!PLACE.choir)) await choir(page);
  await page.reload();
  await duskReady(page);
  want(await page.evaluate(() => Object.values(SV.best).some(b => b.s === 9000)), 'score not saved');
};

// the decks have to join up: walk from each stop to the next in a straight line, with no jumping or dashing
const walkable = async page => {
  const stuck = await page.evaluate(() => {
    const out = [];
    for (let k = 0; k < PATH.length - 1; k++) {
      start(k); G.zone = PATH.length; [P.p.x, P.p.z] = PATH[k];
      const [x, z] = PATH[k + 1], away = () => Math.hypot(x - P.p.x, z - P.p.z);
      for (let i = 0; i < 1200 && away() > 4; i++) { P.yaw = Math.atan2(x - P.p.x, z - P.p.z); IN.k = { KeyW: 1 }; IN.fire = 0; G.st = 'play'; G.end = 0; tick(1 / 30); }
      if (away() > 4) out.push(`from stop ${k} to ${k + 1}, stuck at ${P.p.x.toFixed(1)}, ${P.p.z.toFixed(1)}`);
    }
    IN.k = {};
    return out;
  });
  want(!stuck.length, 'cannot walk ' + stuck.join('; '));
};

// a foot on the ground stays where it is, guns point where they shoot, the Bailiff warns before a shove, and the red of a hit fades even when it was the last one
const steps = async page => {
  const r = await page.evaluate(() => {
    const bad = [], still = (nm, S, v, share) => {
      const q = [];
      for (let i = 1; i < S.length; i++) S[i].forEach((a, k) => { const c = S[i - 1][k]; q.push([a.y + c.y, Math.hypot(a.x - c.x, a.z - c.z) * 60]); });
      q.sort((a, b) => a[0] - b[0]); const k = q.slice(0, q.length * share | 0), s = k.reduce((a, b) => a + b[1], 0) / k.length / v;
      if (!(s < .22)) bad.push(`${nm}'s feet slide ${Math.round(s * 100)}% of the way`);
    };
    const clear = () => { start(0, 1); G.zone = PATH.length; G.act = false; BOTS.length = SH_.length = 0; IN.k = {}; IN.fire = 0; [P.p.x, P.p.z] = PATH[0]; P.yaw = 0; P.pit = 0; };
    clear();
    let S = []; IN.k = { KeyW: 1 };
    for (let i = 0; i < 90; i++) { P.p.x = PATH[0][0]; const z = P.p.z; tick(1 / 60); if (i > 45) { HR.g.updateMatrixWorld(true); S.push(['footL', 'footR'].map(n => V3().copy(HR.rg.gp[HR.rg.ID[n]]).applyMatrix4(HR.g.matrixWorld))); } }
    still(P.id, S, Math.hypot(P.v.x, P.v.z), GAIT(P.sf / HR.g.scale.x, P.id === 'moss' ? 1 : 0).st * .5);
    for (const ty of ['skit', 'troo', 'bulk']) {
      clear(); P.inv = 1e9; const b = spawn(ty, P.p.x, P.p.z + 25, { pods: 0 }); b.fy = 0; b.st = 'go'; b.rg = 1; b.yaw = Math.PI; S = []; let v = 0;
      for (let i = 0; i < 90; i++) { b.cd = 99; tick(1 / 60); if (i < 45) continue; v += Math.hypot(b.vx, b.vz) / 45; const f = []; drawBot(b, G.t, (n, M) => { if (n === (ty === 'bulk' ? 'limb' : 'shin')) f.push(V3(0, -1, 0).applyMatrix4(M)); }); S.push(ty === 'bulk' ? [f[1], f[5]] : f); }
      still(b.d.n, S, v, botGait(b).st * .6);
    }
    // standing and turning: a foot is either still or being lifted, and never left behind
    clear(); let lift = 0, slip = 0, out = 0, was = null;
    for (let i = 0; i < 150; i++) {
      P.yaw += i > 20 && i < 80 ? .05 : 0; P.aimT = 1; tick(1 / 60); if (i < 20) { was = null; continue; } HR.g.updateMatrixWorld(true);
      const f = ['footL', 'footR'].map(n => V3().copy(HR.rg.gp[HR.rg.ID[n]]).applyMatrix4(HR.g.matrixWorld)), low = Math.min(f[0].y, f[1].y);
      if (was) f.forEach((a, k) => { const c = was[k]; if (a.y - low > .012 || c.y - low > .012) lift++; else slip = Math.max(slip, Math.hypot(a.x - c.x, a.z - c.z)); });
      out = Math.max(out, ...f.map(a => Math.hypot(a.x - P.p.x, a.z - P.p.z))); was = f;
    }
    if (!lift || slip > .02 || out > .5) bad.push(`turning on the spot: ${lift} frames with a foot up, a foot on the ground slid ${(slip * 100).toFixed(1)} cm, the furthest was ${out.toFixed(2)} m out`);
    // a hit rocks him away from it, and doesn't turn him round
    clear(); P.bl = 1; P.mh = 1; for (let i = 0; i < 30; i++) tick(1 / 60); const F0 = P.face, top = () => V3().copy(HR.rg.gp[HR.rg.ID.head]).applyMatrix4(HR.g.matrixWorld).z - P.p.z, z0 = top(); P.inv = 0; hurtMe(14, { x: P.p.x, z: P.p.z + 3 }); let zz = 0;
    for (let i = 0; i < 20; i++) { tick(1 / 60); HR.g.updateMatrixWorld(true); zz = Math.min(zz, top() - z0); }
    if (zz > -.06 || Math.abs(P.face - F0) > .1) bad.push(`a hit from the front moves his head ${(zz * 100).toFixed(0)} cm and turns him ${Math.round(Math.abs(P.face - F0) * 57)} degrees`);
    clear(); IN.fire = 1; let g = 9;
    for (let i = 0; i < 60; i++) { tick(1 / 60); if (i < 20) continue; const h = V3().copy(HR.rg.gp[HR.rg.ID.handL]).applyMatrix4(HR.g.matrixWorld), d = V3().subVectors(HR.wp.gun[0].tip, h); g = Math.min(g, Math.abs(d.y / d.length())); }
    if (g > .12) bad.push(`the gun points ${Math.round(g * 57)} degrees off`);
    clear(); P.inv = 0; const b = spawn('troo', P.p.x, P.p.z + 1.6, { pods: 0 }); b.fy = 0; b.st = 'go'; b.cd = .5; let up = -1, hit = -1; const hp = P.hp;
    for (let i = 0; i < 90 && hit < 0; i++) { tick(1 / 60); if (b.st === 'shove' && up < 0) up = i; if (P.hp < hp) hit = i; }
    if (hit < 0 || hit - up < 15) bad.push(`the Bailiff shoves ${hit - up} frames after it draws back`);
    P.inv = 0; hurtMe(9999, { x: 0, z: 0 }); for (let i = 0; i < 60; i++) tick(1 / 30);
    if (HR.U.hurt.value > .05) bad.push('a beaten man stays red');
    return bad;
  });
  want(!r.length, r.join('; '));
};

// a Snip that lunges at someone standing still has to reach them
const lunges = async page => {
  const r = await page.evaluate(() => {
    start(0, 1); IN.fire = 0; IN.k = {};
    for (let i = 0; i < 10; i++) tick(1 / 30);
    BOTS.length = SH_.length = 0; G.act = true; G.zst = 1; G.wave = 9; G.wt = 99;
    const b = spawn('skit', P.p.x, P.p.z - 7); b.fy = 0; b.st = 'go'; b.cd = 0;
    let near = 9, n = 0, was = 0;
    for (let i = 0; i < 900; i++) {
      P.hp = P.mx; b.hp = b.mx; tick(1 / 60);
      const on = b.st === 'lunge'; if (on && !was) n++; was = on;
      if (on) near = Math.min(near, Math.hypot(b.x - P.p.x, b.z - P.p.z));
    }
    return { n, near };
  });
  want(r.n > 0 && r.near < 1.3, `${r.n} lunges at a player standing still, the closest ${r.near.toFixed(1)} m away`);
};

// the same ink in Long Dusk: it covers the old place, waits for a slow one, shows the new one in the end, and leaves nothing behind
const duskInk = async page => {
  await duskReady(page);
  const bad = await page.evaluate(async () => {
    const out = [], go = document.getElementById('go'); let t = 1000; INK.now = () => t;
    // how much of the picture is the ink's own dark colour
    const dark = () => {
      const c = document.createElement('canvas'); c.width = 80; c.height = 50; const x = c.getContext('2d'); frame(V3(0, 0, 16)); x.drawImage(cv, 0, 0, 80, 50);
      const d = x.getImageData(0, 0, 80, 50).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] < 60 && d[i + 1] < 45 && d[i + 2] < 75; return n / 4000;
    };
    WARM = false; tick(1 / 30); fr = 1; const before = dark();
    for (const load of [0, 3000]) {
      const say = m => out.push(`${load} ms to get ready: ${m}`);
      INK.st = 0; INK.go(); goPlace(load ? 'dusk' : 'salt'); WARM = false; go.disabled = !!load; tick(1 / 30);
      const first = dark(); if (first > before + .3) say('the old place went at once');
      if (load) { t += load; if (dark() < .9) say('it did not wait'); go.disabled = false; }
      t += 430; for (let i = 0; i < 5; i++) dark(); t += 20; const mid = dark(); if (mid < .8) say('it never covered the old place: ' + mid);
      t += 900; dark(); const end = dark(); if (end > .6) say('the new place did not come in: ' + end);
      if (INK.st || INK.rt || FX_.it.value >= 0) say('it was left running');
    }
    // starting a fight twice in a row must not start it over
    INK.go(); dark(); t += 300; dark(); const at = INK.t0; INK.go(); if (INK.t0 !== at) out.push('it started over half way');
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// a few small pictures drawn with WebGPU: it has to start, and draw without errors
const gpu = async page => {
  await duskReady(page);
  want(await page.evaluate(() => !!R.isGPU), 'WebGPU did not start');
  // two places played for a while, the others just looked at
  for (const [place, steps] of [['dusk', 60], ['salt', 2], ['market', 2], ['storm', 2], ['haul', 2], ['glass', 60]]) {
    await page.evaluate(p => { goPlace(p); return choose('barty'); }, place);
    await duskReady(page);
    const bad = await page.evaluate(async steps => {
      start(1, 1);
      for (let i = 0; i < steps; i++) { IN.fire = 1; P.hp = P.mx; tick(1 / 30); PLACE.step && PLACE.step(); }
      frame(P.p); tick(1 / 30); frame(P.p);
      await R.device.queue.onSubmittedWorkDone();
      return [R.errors || 0, [...R.missing || []]];
    }, steps);
    want(!bad[0], bad[0] + ' WebGPU errors in ' + place);
    // a shader asking for a number its material doesn't have used to get leftovers, which flickered
    want(!bad[1].length, 'numbers no material gives in ' + place + ': ' + bad[1].join(', '));
  }
  // each man has his more detailed model here, and it draws
  for (const id of ['moss', 'teo', 'barty']) {
    await page.evaluate(i => choose(i), id);
    await duskReady(page);
    const got = await page.evaluate(async i => { WARM = true; const f = menuStep(1 / 30); warm(f); frame(f); await R.device.queue.onSubmittedWorkDone(); return [!!HERO[i].d().fine, R.errors || 0]; }, id);
    want(got[0] && !got[1], `${id}: ${got[0] ? got[1] + ' WebGPU errors' : 'the ordinary model loaded in place of the detailed one'}`);
  }
  // the glasshouse's extra plants: the graphics card's own picks must match a count done here, wherever you look
  const odd = await page.evaluate(async () => {
    const out = [], d = R.device;
    if (!R.lists.length) return ['no extra plants in the glasshouse'];
    for (const [x, z, a] of [[0, 8, Math.PI], [3, -100, 0], [0, -215, 2]]) {
      CAM.position.set(x, hgt(x, z) + 2, z); CAM.up.set(0, 1, 0); CAM.lookAt(x + Math.sin(a) * 9, hgt(x, z) + 1, z + Math.cos(a) * 9); frame(P.p);
      const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(CAM.projectionMatrix, CAM.matrixWorldInverse));
      for (const o of R.lists) {
        const b = d.createBuffer({ size: 60, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }), e = d.createCommandEncoder();
        e.copyBufferToBuffer(o.c, 0, b, 0, 60); d.queue.submit([e.finish()]); await b.mapAsync(GPUMapMode.READ);
        const c = new Uint32Array(b.getMappedRange()), got = c[1] + c[6] + c[11]; let n = 0;
        for (let i = 0; i < o.now; i++) {
          const M = o.A.subarray(i * 16, i * 16 + 16), r = o.r * Math.max(Math.hypot(M[0], M[1], M[2]), Math.hypot(M[4], M[5], M[6]));
          if (!fr.planes.every((p, k) => k === 4 || p.normal.x * M[12] + p.normal.y * M[13] + p.normal.z * M[14] + p.constant >= -r)) continue;
          // each plant has its own distance for changing shape and for ending, and counts twice while it changes
          const l = Math.hypot(M[12] - CAM.position.x, M[14] - CAM.position.z), f = (i * 40503 & 65535) / 65536, cl = x => Math.min(1, Math.max(0, x));
          const e = cl((o.mx * (.65 + .35 * f) - l) / (o.mx * .14)); if (e < .02) continue;
          if (o.L[2] && l - r < 5.2) { n++; continue }
          const t = o.L[1] ? cl((l - r * .3 - o.D * (.7 + .45 * f)) / 2.5) : 0;
          n += (Math.min(2 - 2 * t, 1) * e > .02) + (Math.min(2 * t, 1) * e > .02);
        }
        if (Math.abs(got - n) > 2) out.push(`the graphics card picked ${got} plants, not ${n}`);
      }
    }
    if (!R.lists.some(o => o.now)) out.push('no extra plants are switched on');
    return out.concat(R.errors ? [R.errors + ' WebGPU errors with the extra plants'] : []);
  });
  want(!odd.length, odd.slice(0, 4).join(', '));
};

// the Hangar drawn with WebGPU: a ship, a mission in the clouds, the crew page, walking about, the galley and the cockpit, with nothing left out
const shipGpu = async page => {
  await shipReady(page);
  want(await page.evaluate(() => !!__g.ren.isGPU), 'WebGPU did not start');
  const bad = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
    const drawn = async (what, n) => {
      for (let i = 0; i < n; i++) __g.step(1 / 30);
      __g.draw(); await __g.ren.device.queue.onSubmittedWorkDone();
      if (__g.ren.errors) { out.push(`${__g.ren.errors} WebGPU errors in ${what}`); __g.ren.errors = 0; }
    };
    __g.hangar(); await drawn('the ship view', 10);
    document.getElementById('hf').click(); __g.start(7); await drawn('a mission', 90);
    // the wormhole from both sides. The mouth shows another sky, so its middle must not be one flat colour
    __g.start(__worm.WM); await drawn('the wormhole', 60);
    const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d'), v = new THREE.Vector3().project(__g.cam), g = document.getElementById('g');
    __g.draw(); x.drawImage(g, (v.x * .5 + .5) * g.width - 6, (.5 - v.y * .5) * g.height - 6, 12, 12, 0, 0, 12, 12);
    const px = x.getImageData(0, 0, 12, 12).data; let lo = 255, hi = 0; for (let i = 0; i < px.length; i += 4) { lo = Math.min(lo, px[i + 2]); hi = Math.max(hi, px[i + 2]); }
    if (hi - lo < 12) out.push(`the mouth of the wormhole is one flat colour (${lo} to ${hi})`);
    __worm.put(0, 20, 12, 60); __worm.W.at.l = -.05; __worm.aim(); __g.me.iv = 9; await drawn('inside the wormhole', 6); __worm.put(1, 20, 12, 200); __worm.aim(); await drawn('the far side of the wormhole', 10);
    if (!__worm.W.side) out.push('is not on the far side of the wormhole');
    const fade = async v => { document.getElementById('fade').style.opacity = v; await wait(1); };
    window.__change = 1;
    await fade(1); await drawn('the ink coming', 0);
    await fade(0); await drawn('the ink going', 0); await wait(80); await drawn('the ink going', 0); __g.CHG.st = 0;
    window.__change = 0;
    __g.start(7); await drawn('a mission', 90);
    for (const n of ['Second Class Post', 'Twenty Per Cent Off', 'Strictly Looking', 'An Affair of Honour']) { __g.start(__g.MS.findIndex(m => m.n === n)); await drawn('the sky over ' + n, 8); }
    __g.start(0); await drawn('rocks', 30); await drawn('rocks again', 30);
    { const m = __g.me, P = { x: m.x, y: m.y, z: m.z }; __g.scorch(m.x, m.y, m.z, 0, -1, 0, 1, 6, m); __g.shoot(m, 0, 0, -1, 1); await drawn('shots and scorch marks', 3); }
    __g.home('home'); await drawn('home', 5);
    __g.page('crew'); __g.crewPage(1 / 30); await drawn('the crew page', 0); __g.page('');
    // the three men with a more detailed model turn up as it, standing as tall as they should
    for (const id of ['barty', 'moss', 'teo']) {
      __g.home('crew'); [...document.querySelectorAll('.faces button')][__g.PIL.ids.indexOf(id)].click(); __g.crewPage(.1);
      for (let i = 0; i < 200 && __g.STG.k < 1; i++) { await wait(50); __g.crewPage(.1); }
      await drawn(id + ' on the crew page', 0); const m = __g.C3G[id]; if (!m) { out.push(id + ' never loaded'); continue; }
      if (!m.children.some(o => o.material && o.material.uniforms && o.material.uniforms.wv)) out.push(`the ordinary model of ${id} loaded in place of the detailed one`);
      let top = 0; m.children.forEach(o => { const a = o.geometry && o.geometry.attributes.si && o.geometry.attributes.position; if (a) for (let i = 0; i < a.count; i++) top = Math.max(top, a.getY(i)); });
      if (Math.abs(top * m.scale.x - __g.CREW3[id][1]) > .02) out.push(`${id} is ${(top * m.scale.x).toFixed(2)} tall in place of ${__g.CREW3[id][1]}`);
    }
    __g.home('home'); await drawn('home again', 5);
    __g.walkOn(); for (let i = 0; i < 12; i++) { await wait(100); __g.step(1 / 30); } await drawn('the flight deck', 1);
    __g.WALK.x = 3; __g.WALK.z = 6; __g.step(1 / 60); __g.galGo(1); for (let i = 0; i < 100 && !__g.GIN; i++) await wait(100);
    await drawn('the galley', 8);
    for (const up of [1, 0]) {
      const W = __g.WALK; Object.assign(W, { x: (up ? 1.12 : 0) * 1.36, z: (up ? -2.7 : 1.8) * 1.36 }); __g.step(1 / 60);
      __g.WSP.find(s => s.a().some(a => /^Climb/.test(a[0]))).a()[0][1]();
      for (let i = 0; W.climb && i < 300; i++) { __g.step(1 / 30); if (i % 20 === 0) await drawn('the ladder', 0); }
      await drawn(up ? 'the cockpit' : 'the galley again', 5);
      if (__g.GLS.deck !== up) out.push('the ladder did not work');
    }
    return out.concat([...__g.ren.left], [...__g.ren.missing || []].map(n => 'a number no material gives: ' + n));
  });
  want(!bad.length, bad.join(', '));
};

// the first time something is drawn in a new way the device stops to work out how, so nothing new may turn up in the middle of a flight
const noStops = async page => {
  await shipReady(page);
  const late = await page.evaluate(async () => {
    const gl = WebGL2RenderingContext.prototype, link = gl.linkProgram, late = [];
    let where = '';
    gl.linkProgram = function (p) { if (where) late.push(`${where}: ${this.getShaderSource(this.getAttachedShaders(p)[1]).trim().slice(-70)}`); return link.call(this, p); };
    __g.home('home');
    for (let i = 0; i < 25; i++) { __g.step(1 / 30); __g.draw(); }
    for (const m of [0, 3]) {
      where = ''; __g.start(m); __g.__t = null; __g.draw(); __g.step(1 / 30); __g.draw();
      where = __g.MS[m].n;
      for (let i = 0; i < 60 && __g.G.mode === 'play'; i++) { __bot(.6); __g.me.hp = Math.max(__g.me.hp, 50); __g.draw(); }
      if (__g.G.mode !== 'play') continue;
      where += ', leaving'; __g.win();
      for (let i = 0; i < 24; i++) { await new Promise(r => setTimeout(r, 80)); __g.step(1 / 30); __g.draw(); }
    }
    gl.linkProgram = link;
    return late;
  });
  want(!late.length, 'not made ready in sh/ready.js: ' + late.join(' | '));
};

// shots light what is near and leave marks, which ride along on ships and are gone in the next mission. Everybody blinks, and looks at whoever is talking
const shotsAndFaces = async page => {
  await shipReady(page);
  const bad = await page.evaluate(async () => {
    const out = [], g = __g, L = g.LOOK, me = () => g.me;
    const fire = () => {
      g.start(0); for (let i = 0; i < 30; i++) g.step(1 / 30);
      const m = g.me, r = g.RKS.find(r => r.r > 14), V = (x, y, z) => r.p.clone().set(x, y, z), d = V(0, 1, 0);
      let lit = 0;
      for (let i = 0; i < 40; i++) {
        Object.assign(m, { x: r.p.x, y: r.p.y + r.r + 45, z: r.p.z, vx: 0, vy: 0, vz: 0, hp: 100 });
        if (i % 4 == 0) g.shoot(m, 0, -1, 0, 1);
        g.step(1 / 60); lit = Math.max(lit, ...g.U.Lp.value.map(v => v.w));
      }
      return lit;
    };
    const lit = fire(); if (lit < 1) out.push('shots light nothing'); if (g.SCR.length < 5) out.push('only ' + g.SCR.length + ' marks after ten shots at a rock');
    g.scorch(g.me.x, g.me.y, g.me.z, 0, -1, 0, 1, 6, g.me); g.draw();
    for (let i = 0; i < 80; i++) g.scorch(0, 0, 0, 0, 1, 0, 1, 1, null); if (g.SCR.length > 60) out.push('marks pile up');
    g.start(1); if (g.SCR.length) out.push('marks last into the next mission');
    L.marks = L.glow = 0; fire(); if (g.SCR.length) out.push('the marks switch does nothing'); if (g.GLW.L.length) out.push('the light switch does nothing'); L.marks = L.glow = 1;
    g.home('home'); for (let i = 0; i < 5; i++) g.step(1 / 30); g.walkOn();
    const folk = () => g.FOLK.filter(q => q.g3 && q.on && !g.ROUGH[q.id]);
    for (let i = 0; i < 240 && folk().length < 5; i++) await new Promise(r => setTimeout(r, 100));
    const eyes = q => q.g3.children.map(m => m.material && m.material.uniforms).find(u => u && u.bk), shut = {};
    for (let i = 0; i < 400; i++) { g.step(1 / 30); for (const q of folk()) shut[q.id] = Math.max(shut[q.id] || 0, eyes(q).bk.value); }
    for (const q of folk()) { if (!(shut[q.id] > .5)) out.push(q.id + ' never blinks'); if (!eyes(q).fx || !eyes(q).fx.value) out.push(q.id + ' has no line in EYES (tp/src/faces.js)'); }
    return folk().length < 5 ? out.concat('only ' + folk().length + ' of the crew came') : out;
  });
  want(!bad.length, bad.join(', '));
};

// people at home: every seat is walked to and sat on with no jump, and you can get up again. Left alone, the crew find something to do and go somewhere, and so do you
const homeLife = async page => {
  await shipReady(page);
  const bad = await page.evaluate(async () => {
    const out = [], g = __g, z = t => new Promise(r => setTimeout(r, t)), step = n => { for (let i = 0; i < n; i++) g.step(1 / 30); };
    g.SAVE.all = 1; g.SAVE.pilot = 'teo';
    const body = () => { for (let o = g.C3G[g.WALK.me].parent; o; o = o.parent) if (!o.parent) return g.C3G[g.WALK.me].parent.position; return null; };
    const seats = async (where, names) => {
      const W = g.WALK; for (let i = 0; i < 80 && !g.body(); i++) { step(1); await z(200); } if (!g.body()) { out.push(where + ': you have no body'); return; }
      const spots = g.WSP.filter(q => !W.sit && q.a().some(a => names.test(a[0]))); if (!spots.length) out.push(`${where}: nowhere to sit`);
      for (const q of spots) {
        const u = q.dk != null ? q.dk : W.dk, deck = W.dk; let at = null;
        for (let r = 0; r < q.r && !at; r += .2) for (let a = 0; a < 16 && !at; a++) { const x = q.x + Math.cos(a / 8 * Math.PI) * r, y = q.z + Math.sin(a / 8 * Math.PI) * r; if (u === deck && g.foot(x, y, q.y) != null) at = [x, y]; }
        if (!at) continue; const nm = `${where}, the seat at ${q.x.toFixed(1)}, ${q.z.toFixed(1)}`;
        Object.assign(W, { x: at[0], z: at[1], f: q.y, sf: q.y, vx: 0, vz: 0 }); step(10);
        let far = 0, was = null, on; const watch = n => { for (let i = 0; i < n; i++) { step(1); const b = body(), c = [b.x, b.z]; if (was) far = Math.max(far, Math.hypot(c[0] - was[0], c[1] - was[1])); was = c; } };
        watch(1); const sit = [...document.querySelectorAll('#wa button')].find(b => names.test(b.textContent)); if (!sit) { out.push(nm + ': no button to sit'); continue; } sit.click(); const walked = !!(W.sit && W.sit.path); watch(110); on = W.sit && W.sit.go === 0 && W.sit.k === 1;
        window.LOGS && LOGS.push(nm + ' walked ' + walked + ' on ' + on + ' far ' + far.toFixed(2));
        if (walked && !on) out.push(nm + ': never sat down'); if (walked && far > .4) out.push(`${nm}: a jump of ${far.toFixed(2)}`);
        const save = JSON.stringify(W.sit); if (/null|NaN/.test(save.replace(/"on":null/, ''))) out.push(nm + ': can\u2019t be saved');
        far = 0; W.near = null; const go = [...document.querySelectorAll('#wa button')].find(b => /Stand/.test(b.textContent)); if (!go) { out.push(nm + ': no way to get up'); W.sit = null; continue; } go.click(); watch(110);
        if (W.sit) { out.push(nm + ': can\u2019t get up'); W.sit = null; } if (g.foot(W.x, W.z, W.f) == null) out.push(nm + ': stood up inside something'); if (walked && far > .4) out.push(`${nm}: a jump of ${far.toFixed(2)} getting up`);
      }
    };
    for (const id of ['rookery', 'rookdrum', 'rookring', 'rookmant', 'rooknest', 'rookrock', 'rookwheel']) { g.SAVE.at = null; g.SAVE.rook = id; g.home('home'); step(3); g.walkOn(); await seats(id, /^Sit down/); }
    g.SAVE.rook = 'rookery'; g.home('home'); step(3); g.walkOn(); for (let i = 0; i < 80 && g.FOLK.filter(q => q.g3).length < 7; i++) { step(1); await z(200); }
    for (let i = 0; i < 80 && !g.FOLK.filter(q => q.g3).every(q => q.id === 'barty' ? g.BLV.act : g.LIV[q.id]); i++) await z(200);
    // a minute and a half of nothing much. What they do is down to chance, so anyone still short of four different things, or yet to go anywhere, gets longer, up to six minutes. Where they stand now becomes the spot they keep (hw makes them pick it afresh), because they may already be at the far end of a stroll. A stroll is never more than 5.2 from it
    const did = {}, from = {}, me = {}; for (const q of g.FOLK) if (q.g3) q.hw = null, from[q.id] = [q.x, q.z, q.g3.position.x, 0];
    g.WALK.x = 5; g.WALK.z = 20;
    const near = id => id !== g.WALK.me && Math.hypot(from[id][0] - 5, from[id][1] - 20) <= 38, short = () => Object.keys(did).some(id => near(id) && (Object.keys(did[id]).length < 4 || from[id][3] < .3));
    for (let i = 0; i < 30 * 90 || i < 30 * 360 && short(); i++) {
      step(1); const n = g.WAK[g.WALK.me].s; if (n.m) me[n.n] = 1;
      for (const q of g.FOLK) { const L = q.id === 'barty' ? g.BLV : g.LIV[q.id], f = from[q.id]; if (!L || !f) continue; (did[q.id] = did[q.id] || {})[L.act.s.m] = 1; f[3] = Math.max(f[3], Math.hypot(q.x - f[0], q.z - f[1]), q.st ? Math.abs(q.g3.position.x - f[2]) : 0); }
    }
    for (const id in did) { if (!near(id)) continue; if (Object.keys(did[id]).length < 4) out.push(`${id} only does ${Object.keys(did[id])}`); if (from[id][3] < .3) out.push(id + ' never goes anywhere'); if (from[id][3] > 5.4) out.push(`${id} wandered ${from[id][3].toFixed(1)} away`); }
    if (!did.barty || Object.keys(did).length < 6) out.push('only saw ' + Object.keys(did)); if (!me.idle) out.push('you just stand there');
    // and your hands do the job, in the galley
    g.walkOn(); g.galGo(1); for (let i = 0; i < 200 && !g.GIN; i++) await z(200); if (!g.GIN) { out.push('no galley'); return out; } step(5);
    for (const q of g.WSP) window.LOGS && LOGS.push('galley ' + q.x.toFixed(1) + ',' + q.z.toFixed(1) + ' ' + q.a().map(a => a[0]));
    Object.assign(g.WALK, { x: .3, z: 3.6, vx: 0, vz: 0 }); for (let i = 0; i < 30 * 60; i++) { step(1); const q = g.FOLK.find(q => Math.abs(q.x) < 1); if (q) { out.push(q.id + ' stands in the gangway'); break; } }
    await seats('the galley', /^Sit/);
    const soup = g.WSP.map(q => q.a()).flat().find(a => /soup/i.test(a[0])); if (!soup) out.push('no soup'); else { soup[1](); step(4); if (g.WAK[g.WALK.me].s.n !== 'hands') out.push('the soup is tasted with no hands'); }
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// ships that lift off, turn and break up (sh/lively.js)
const lively = async page => {
  await shipReady(page);
  const bad = await page.evaluate(async () => {
    const out = [], g = __g, ids = ['longshore', 'kestrel', 'trident', 'undertow', 'petrel'], step = n => { for (let i = 0; i < n; i++) g.step(1 / 30); };
    // nothing goes missing when the nozzles are drawn apart from the hull, and there is one for each engine that has one
    for (const s of g.FLEET.small) { const f = g.FLEET.make(s.id, s.c), n = f.g.attributes.position.count; if (f.noz && f.nb + f.noz.reduce((a, q) => a + q[1], 0) !== n) out.push(`${s.id}: the hull and nozzles don't add up to the ship`); }
    for (const id of ids) {
      g.setShip(id); g.start(0); g.G.cine = null; const m = g.me, f = g.FLEET.make(id, g.FLEET.small.find(s => s.id === id).c);
      if (m.nz.length !== m.d.eng.length) out.push(`${id}: ${m.nz.length} turning points for ${m.d.eng.length} engines`);
      const r = () => m.nz[0].rotation; m.iv = 99; g.inp.y = 0; g.inp.x = 1; step(12); const right = r().y; g.inp.x = -1; step(20); const left = r().y; g.inp.x = 0; g.inp.y = 1; step(20); const up = r().x; g.inp.y = 0; step(40);
      if (right < .15 || left > -.15 || up > -.12) out.push(`${id}: the nozzles don't follow your steering (${[right, left, up].map(v => v.toFixed(2))})`);
      if (Math.abs(r().x) + Math.abs(r().y) > .06) out.push(`${id}: the nozzles don't come back to straight`);
      if (m.m.full && m.m.full !== f.g) out.push(`${id}: the pieces would be cut from the wrong shape`);
    }
    // a ship that explodes leaves pieces with every bit of it in them. They drift apart, and don't stay for ever or for the next flight
    g.setShip('longshore'); g.start(0); g.G.cine = null; let e; for (let i = 0; i < 40 && !e; i++) { g.me.iv = 9; step(10); e = g.foes().find(e => e.ty === 'dart' && !e.hid); } const n = e.m.geometry.attributes.position.count; g.me.iv = 99; Object.assign(e, { x: g.me.x + 80, y: g.me.y, z: g.me.z }); g.kill(e, g.me);
    const B = g.BITS.slice(), sum = B.reduce((a, b) => a + b.o.children[0].geometry.index.count, 0), gap = () => B[0].o.position.distanceTo(B[B.length - 1].o.position), g0 = gap();
    if (B.length < 4) out.push('only ' + B.length + ' pieces'); if (Math.abs(sum - n) > n * .01) out.push(`the pieces have ${sum} of the ship's ${n} points`);
    step(15); if (gap() < g0 + 1) out.push('the pieces stay together'); step(135); if (B.some(b => g.BITS.includes(b))) out.push('the pieces never go');
    g.me.iv = 0; g.kill(g.me, null); if (g.BITS.length < 4) out.push('your own ship leaves no pieces'); g.start(0); step(1); if (g.BITS.length) out.push('pieces last into the next flight');
    // up first, with a wobble, then the nose, and only then away. The walk-in Longshore does the same
    for (const id of ['longshore', 'kestrel']) {
      g.setShip(id); g.SAVE.rook = 'rookery'; g.home('home'); step(5); const m = g.me, z = m.z, y = m.y, big = id === 'longshore'; let roll = 0, nose = 0, down = 0; g.G.go = { t: 0 };
      step(30); if (m.y < y + .8) out.push(`${id}: not off the ground after a second`); if (Math.abs(m.z - z) > 1) out.push(`${id}: it leaves before it's up`);
      g.home('home'); g.G.go = { t: 0 }; for (let i = 0; i < 80; i++) { step(1); const o = big ? g.LSH.m : g.me.m; roll = Math.max(roll, Math.abs(o.rotation.z)); nose = Math.max(nose, o.rotation.x); down = Math.max(down, (big ? g.LSH.s : g.me).nz[0].rotation.x); }
      if (roll < .008 || nose < .05 || down < .3) out.push(`${id}: roll ${roll.toFixed(3)}, nose ${nose.toFixed(3)}, nozzles ${down.toFixed(2)}`); if (g.me.z > z - 60) out.push(`${id}: it never leaves`);
      g.G.go = null; g.home('home'); step(2); const o = g.LSH.m; if (Math.abs(o.rotation.x) + Math.abs(o.rotation.z) > .001) out.push('the parked Longshore stands crooked');
    }
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// the crew page shows everybody who has a model as that model, puts them back where they stood, and keeps the painting for the rest. No flat picture stands in at a stall while a model loads, only when it can't
const crewStage = async page => {
  await shipReady(page);
  await page.route('**/odell3d.js', r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' })); // his model won't load
  const bad = await page.evaluate(async () => {
    const out = [], g = __g, wait = ms => new Promise(r => setTimeout(r, ms)), has = Object.keys(g.CREW3);
    g.SAVE.pilot = 'barty'; g.home('home'); for (let i = 0; i < 5; i++) g.step(1 / 30); g.walkOn();
    const flat = () => g.FOLK.filter(q => q.p && q.p.visible).map(q => q.id);
    if (flat().some(id => has.includes(id))) out.push('flat pictures stand in while models load: ' + flat());
    if (g.FOLK.some(q => q.p && !has.includes(q.id) && !q.p.visible)) out.push('somebody with no model has no picture');
    for (let i = 0; i < 240 && g.FOLK.filter(q => q.g3).length < has.length - 1; i++) { await wait(100); g.step(1 / 30); }
    if (!flat().includes('odell')) out.push('nobody stands in for a model that would not load');
    const where = () => JSON.stringify(Object.entries(g.C3G).map(([k, m]) => [k, m.parent && m.parent.uuid, m.visible, m.position.toArray()]));
    const pick = id => [...document.querySelectorAll('.faces button')][g.PIL.ids.indexOf(id)].click(), three = () => document.getElementById('hm').classList.contains('in3');
    const say = t => [...document.querySelectorAll('.cr .row button')].find(b => b.textContent === t);
    g.page('crew'); const before = where();
    for (const id of g.PIL.ids) {
      pick(id); if (three() !== (has.includes(id) && !g.ROUGH[id] && id !== 'odell')) out.push(id + (three() ? ' has no model to show' : ' is still a painting')); g.crewPage(.1); if (!three()) continue;
      for (let i = 0; i < 100 && g.STG.k < 1; i++) { g.crewPage(.1); if (g.STG.k < 1) await wait(50); } if (g.STG.k < 1) out.push(id + ' never turned up on the crew page');
    }
    if (where() !== before) out.push('the crew page moved somebody');
    pick('jun'); say('See the painting').click(); if (three()) out.push('the painting button does nothing'); say('Earlier look').click(); if (three() || !g.SAVE.jun0) out.push('older looks are lost');
    say('See the model').click(); if (!three() || g.SAVE.jun0) out.push('no way back to the model');
    g.page(g.WALK ? 'walk' : 'home'); if (g.STG.r) out.push('the crew page keeps its picture in memory'); return out;
  });
  want(!bad.length, bad.join(', '));
};

// loose hair is found on each man, swings when he stops and never far, and hangs still again
const looseHair = async page => {
  await duskReady(page);
  const bad = await page.evaluate(async () => {
    const out = [], z = t => new Promise(r => setTimeout(r, t)); SV.auto = 0; goPlace('dusk');
    for (const id of ['barty', 'moss', 'teo', 'vale']) {
      await choose(id); start(0); G.zone = 99; for (let i = 0; i < 100 && !hair(); i++) { tick(1 / 30); await z(100); }
      function hair() { let n = 0; HR.g.traverse(m => { const a = m.geometry && m.geometry._lh && m.geometry.attributes.si; if (a && !n) for (let i = 3; i < a.array.length; i += 4) n += a.array[i] > 127; }); return n; }
      if (hair() < 100) out.push(`${id} has ${hair()} points of loose hair`);
      const h = HR.rg.hair, at = () => Math.hypot(h.x.x, h.x.y, h.x.z); let most = 0; const run = n => { most = 0; for (let i = 0; i < n; i++) { P.hp = P.mx; tick(1 / 60); most = Math.max(most, at()); } return most; };
      IN.k = { KeyW: 1 }; run(60); IN.k = {}; const swing = run(40); run(240); const rest = at();
      if (!(swing > .002)) out.push(`${id}'s hair doesn't swing (${swing.toFixed(4)})`); if (swing > .03) out.push(`${id}'s hair swings too far (${swing.toFixed(3)})`); if (rest > swing * .5 + .001) out.push(`${id}'s hair never settles (${rest.toFixed(4)})`);
    }
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// Barty's short sounds: every kind plays, one at a time, being hurt cuts in, and people without a voice stay silent
const duskVoice = async page => {
  await duskReady(page); await page.click('body');
  await page.evaluate(() => { choose('barty'); start(0); }); await page.waitForFunction(() => SN.kit && SN.kit.ready && SN.kit.c.state === 'running', null, { polling: 100 });
  const bad = await page.evaluate(async () => {
    const out = [], wait = ms => new Promise(r => setTimeout(r, ms)), last = () => VO.last;
    for (const k of ['hmm', 'sigh', 'oh', 'effort', 'hurt']) { let n = 0, was = last(); while (last() === was && n++ < 60) { VO.say(k); await wait(50); } const v = last(); if (!v || v === was || v.k !== k) out.push(k + ' never played'); else if (!(v.d > .1 && v.d < 2)) out.push(k + ' lasts ' + v.d); if (k !== 'effort') await wait(v ? v.d * 1000 + 350 : 0); }
    if (Object.values(VOX).some(v => v.laugh)) out.push('there is a laugh');
    // hurt straight after a long one: it cuts in
    await wait(1200); const a = last(); VO.say('hurt'); if (last() === a) out.push('being hurt made no sound');
    const b = last(); VO.say('effort'); if (last() !== b) out.push('two voices at once');
    await wait(1500); start(0); P.inv = 0; const c = last(); hurtMe(20, P.p.clone().addScalar(1)); if (last() === c) out.push('a hit in a fight made no sound');
    await wait(1500); G.st = 'menu'; choose('moss'); while (!HM.moss || document.getElementById('go').textContent !== 'Start') await wait(100); start(0); const d = last(); await wait(300); P.inv = 0; hurtMe(20, P.p.clone().addScalar(1)); if (last() !== d) out.push('Moss has Barty\'s voice');
    return out;
  });
  want(!bad.length, bad.join(', '));
};

// Long Dusk: boots leave prints in snow, blasts leave scorch marks and light, and the switches turn both off
const duskMarks = async page => {
  await page.waitForFunction(() => document.getElementById('go')?.textContent === 'Start', null, { polling: 200 });
  const bad = await page.evaluate(() => {
    const out = [], put = []; goPlace('market'); start(1, 1);
    const kinds = () => { const k = new Set(), a = MARKS.o.geometry.attributes; for (let i = 0; i < a.mk.count; i++) if (a.mk.getZ(i) > 0) k.add(a.mq.getZ(i)); return k; };
    const go = () => { IN.k.KeyW = 1; for (let i = 0; i < 60; i++) { P.hp = P.mx; tick(1 / 30); } IN.k.KeyW = 0; FXs.burst(P.p.x + 3, hgt(P.p.x + 3, P.p.z) + 1, P.p.z, 60, 11, [1.7, .95, .45], .13, .7); marksStep(0); };
    go(); let k = kinds(); if (!k.has(0) || !k.has(1)) out.push('no footprints in the snow'); if (!k.has(2)) out.push('a blast leaves no mark'); if (GU.dln.value < 1) out.push('a blast gives no light');
    FXO.glow = FXO.marks = 0; FXs.clear(); go(); if (kinds().size) out.push('the marks switch does nothing'); if (GU.dln.value) out.push('the light switch does nothing'); FXO.glow = FXO.marks = 1;
    return out;
  });
  want(!bad.length, bad.join(', '));
};

// rocks out of view are left out of each picture, and every rock in view is still in it
const rockLists = async page => {
  await shipReady(page);
  const bad = await page.evaluate(() => {
    const out = [], ren = __g.ren, cam = __g.cam, plain = ren.render, P = cam.position.clone(), F = P.clone(), M = cam.matrix.clone();
    let seen = 0, lost = 0;
    ren.render = function (scene, c) {
      if (c === cam && __g.ROX.length) for (const r of __g.ROX) if (r.on) {
        const list = r.L[0], had = new Set();
        for (let i = 0; i < list.count; i++) { list.getMatrixAt(i, M); had.add(P.setFromMatrixPosition(M).toArray().join()); }
        for (let i = 0; i < r.n; i++) {
          r.m.getMatrixAt(i, M); P.setFromMatrixPosition(M); F.copy(P).applyMatrix4(cam.matrixWorldInverse);
          if (F.z > -1) continue;
          F.copy(P).project(cam);
          if (Math.abs(F.x) < 1 && Math.abs(F.y) < 1 && Math.abs(F.z) < 1) { seen++; if (!had.has(P.toArray().join())) lost++; }
        }
      }
      return plain.apply(this, arguments);
    };
    for (const m of [0, 5, 17]) { __g.start(m); for (let k = 0; k < 6; k++) { __g.inp.x = k % 2 ? 1 : -.6; for (let i = 0; i < 12; i++) __g.step(1 / 30); __g.draw(); } }
    ren.render = plain;
    if (!seen || lost) out.push(`${lost} of ${seen} rocks in view were left out`);
    __g.start(0); __g.step(1 / 30); __g.draw();
    if (!__g.AST.every(m => m.visible) || __g.ROX.some(r => r.L.some(l => l.visible))) out.push('the lots were not put back after drawing');
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// how sharp the picture is follows the device's speed. Three pretend devices play for two minutes: ms is what a full-sharpness frame costs them
const pacing = async page => {
  await shipReady(page);
  const bad = await page.evaluate(() => {
    const out = [], P = __g.PACE;
    const play = (name, ms, cap, seconds) => {
      let t = 0, drawn = 0, gaps = [];
      while (t < seconds * 1e3) {
        const cost = ms * (.25 + .75 * __g.sharp.k ** 2), beat = P.half ? Math.max(33.3, cap) : cap;
        const took = Math.max(beat, Math.ceil(cost / 16.7 - .02) * 16.7);
        P.step(took); t += took; drawn++; gaps.push(took);
      }
      return { name, k: __g.sharp.k, half: P.half, fps: drawn / seconds, even: new Set(gaps.slice(-60).map(Math.round)).size === 1 };
    };
    const reset = () => { localStorage.removeItem('sharp'); P.M = P.at = null; P.half = false; P.slow = 20.5; P.fast = 17.6; P.hold = 6e3; P.rest = 3e4; P.now = P.till = P.dn = 0; P.back = P.up = -1e9; __setQ(1); };
    __g.home('home');
    reset(); const fast = play('fast', 9, 16.7, 60);
    if (fast.half || fast.k < 1) out.push('a fast device did not stay sharp at 60: ' + JSON.stringify(fast));
    reset(); const slow = play('slow', 30, 16.7, 25);
    if (slow.k < .5) out.push('a slow device went too blurry: ' + JSON.stringify(slow));
    reset(); const crawl = play('very slow', 70, 16.7, 25);
    if (!crawl.half) out.push('a device that cannot hold 60 was not given an even 30: ' + JSON.stringify(crawl));
    const kept = JSON.parse(localStorage.sharp || '{}')['home ' + __g.SAVE.rook];
    if (!(kept < 0)) out.push('the even 30 was not remembered: ' + localStorage.sharp);
    P.M = P.at = null; P.half = false; P.step(16.7);
    if (!P.half) out.push('coming back did not start at the even 30');
    reset(); const saver = play('low power', 9, 33.3, 40);
    if (saver.half || saver.k < 1) out.push('low power mode was taken for a slow device: ' + JSON.stringify(saver));
    reset();
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// the ink between one place and the next: it waits as long as the new place needs, always shows the new place in the end, and leaves nothing behind
const changing = async page => {
  await shipReady(page);
  const bad = await page.evaluate(async () => {
    const out = [], S = __g.CHG, f = document.getElementById('fade');
    let t = 1000, freed = 0; S.now = () => t; window.__change = 1;
    const fade = async v => { f.style.opacity = v; await new Promise(r => setTimeout(r, 1)); };
    __g.home('home'); __g.step(1 / 30); __g.draw();
    for (const load of [100, 700, 6000]) {
      const say = m => out.push(`${load} ms to get ready: ${m}`);
      freed = 0;
      await fade(1); __g.draw(); t += load; __g.draw();
      if (S.st !== 1) { say('the old place did not go'); continue; }
      for (const r of S.r) r.addEventListener('dispose', () => freed++);
      if (f.style.background !== 'none') say('black covered it');
      if (load == 700) { __g.start(0); __g.step(1 / 30); }
      await fade(0); __g.draw();
      if (S.st !== 2) say('the new place did not come in');
      t += 300; __g.draw(); if (S.st !== 2) say('it ended early');
      t += 1500; __g.draw(); t += 1500; __g.draw(); __g.draw();
      if (S.st || S.r) say('it was left running');
      if (freed !== 2) say('its pictures were not let go');
      if (f.style.background) say('black would not come back');
    }
    __g.LOOK.change = 0; await fade(1); if (S.st || f.style.background) out.push('switched off, it should be the plain fade'); await fade(0);
    return out;
  });
  want(!bad.length, bad.join('; '));
};

// moving house: each place gets its stored light again when you come back, and what you left is let go of, or phones run out of memory
const moving = async page => {
  await shipReady(page);
  const bad = await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], n = [];
    const go = async (id, lit) => {
      __g.SAVE.rook = id; __g.home('home'); __g.step(1 / 30); __g.draw(); __g.walkOn();
      for (let i = 0; i < 150 && (i < 12 || lit && !lit().on); i++) { await wait(100); __g.step(1 / 30); }
      __g.draw();
      if (lit && !lit().on) out.push('no stored light in ' + id);
    };
    // the page makes an effect ready with each picture it draws, and those bring pictures of their own, so let it finish first
    for (let i = 0; i < 20; i++) { __g.step(1 / 30); __g.draw(); }
    if (__g.RDY.l.length) out.push('effects still not ready after 20 pictures');
    for (let i = 0; i < 3; i++) {
      await go('rookring', () => __g.RLS); await go('rookmant', () => __g.MLS); await go('rookery');
      if (__g.RLS.d || __g.MLS.d) out.push('stored light kept after leaving');
      n.push(__g.ren.info.memory.textures);
    }
    if (n[2] > n[1]) out.push('pictures pile up: ' + n.join(', '));
    return out;
  });
  want(!bad.length, bad.join(', '));
};

// the wildlife: blades leave it calm, gunfire sends it running from the noise and through a raider, and none of it gets lost
const herd = async page => {
  const bad = await page.evaluate(() => {
    const out = [], zone = PLACE.herds[0][0], old = PLACE.herds.find(h => h[2])[0];
    IN.fire = 0;
    const empty = z => { start(z, 1); for (let i = 0; i < 10; i++) tick(1 / 30); BOTS.length = SH_.length = 0; G.act = true; G.zst = 1; G.wave = 9; G.wt = 99; };
    const robot = (ty, x, z) => { const b = spawn(ty, x, z); b.fy = 0; b.st = 'go'; b.cd = 99; return b; };
    empty(zone);
    if (!P.bl) { P.swc = 0; swap(1); }
    for (let i = 0; i < 90; i++) { P.hp = P.mx; if (i % 15 === 0) strike(); tick(1 / 30); }
    if (HF[zone].f > 0) out.push('blades scared the herd');
    let hurt = 0;
    // about one stampede in four misses by chance, so keep trying a while before calling it broken
    for (let k = 0; k < 4 || (!hurt && k < 12); k++) {
      empty(zone);
      const a = HERD.find(a => a.h.z === zone && !a.old), g = Math.atan2(PATH[zone][0] - a.x, PATH[zone][1] - a.z), b = robot('bulk', a.x + Math.sin(g) * 9, a.z + Math.cos(g) * 9);
      noise(a.x - Math.sin(g) * 6, a.z - Math.cos(g) * 6, 1);
      let ran = 0;
      for (let i = 0; i < 130; i++) { b.cd = 99; tick(1 / 30); if (HF[zone].st === 'run') ran = 1; }
      if (!ran) out.push('a loud noise did not start a stampede');
      if (b.hp < b.mx) hurt++;
      if (HERD.some(a => !isFinite(a.x + a.z + a.yaw) || field(a.x, a.z) > 2)) out.push('an animal left the ground');
    }
    if (!hurt) out.push('twelve stampedes all missed a raider standing in the way');
    empty(old);
    const o = HERD.find(a => a.h.z === old && a.old);
    noise(o.x + 5, o.z, 1); noise(o.x + 5, o.z, 1);
    let went = 0;
    for (let i = 0; i < 90; i++) { P.hp = P.mx; tick(1 / 30); if (o.st === 'go') went = 1; }
    if (!went) out.push('the old one ignored a loud noise');
    frame(P.p);
    return out;
  });
  want(!bad.length, 'wildlife: ' + bad.join('; '));
};

// the Salvage Choir: every song is sung before its attack, each has a way out, and a cantor's wrecks stand only as long as the cantor does
const choir = async page => {
  const bad = await page.evaluate(() => {
    const out = [], zone = Z.findIndex(z => z.w.some(w => w.some(([ty]) => ty === 'cca')));
    IN.fire = 0;
    const set = kinds => {
      start(zone, 1); for (let i = 0; i < 10; i++) tick(1 / 30);
      BOTS.length = SH_.length = HERD.length = 0; G.act = true; G.zst = 1; G.wave = 9; G.wt = 99;
      const [x, z] = PATH[zone]; P.p.set(x, hgt(x, z + 6), z + 6); P.v.set(0, 0, 0);
      CS.cd = 99;
      return kinds.map((ty, i) => { const b = spawn(ty, x - 2 + i * 2, z - 5, { up: 1, pods: 0 }); b.fy = 0; b.st = 'go'; b.cd = 99; return b; });
    };
    // sing one song through. each(phase) runs every step; returns how much it hurt while singing, and after
    const sing = (k, L, each = () => {}) => {
      CS.lead = L[0]; songStart(k); const hurt = [0, 0];
      for (let i = 0; i < 260 && CS.k; i++) { const ph = CS.ph; for (const b of L) b.cd = 99; P.hp = P.mx; each(ph); tick(1 / 60); hurt[ph] += P.mx - P.hp; }
      for (let i = 0; i < 60; i++) { for (const b of L) b.cd = 99; P.hp = P.mx; each(1); tick(1 / 60); hurt[1] += P.mx - P.hp; }
      if (CS.k) out.push(k + ' never ended');
      if (BOTS.some(b => !isFinite(b.x + b.z + b.yaw + (b.eye ? b.eye.x : 0)))) out.push(k + ' lost somebody');
      return hurt;
    };
    for (const k of ['rise', 'fall', 'toll']) {
      const [before, after] = sing(k, set(['cca', 'cte', 'cso']));
      if (before) out.push(k + ' hurt before the tune was over');
      if (!after) out.push(k + ' missed somebody standing still');
    }
    // jump the ring just as it arrives
    { const L = set(['cca']); const [, a] = sing('toll', L, () => { if (P.air <= 0 && CS.wv.some(q => { const e = (q.t + .12) / 1.6, r = .5 + 19.5 * (1 - Math.pow(1 - Math.min(1, e), 2.4)); return Math.abs(Math.hypot(q.x - P.p.x, q.z - P.p.z) - r) < 1.6; })) { P.jn = 0; jump(); } }); if (a) out.push('jumping did not clear the rings'); }
    { const L = set(['cca', 'cte']); CS.lead = L[0]; songStart('fall'); for (let i = 0; i < 20; i++) tick(1 / 60); stag(L[0]); tick(1 / 60); if (CS.k) out.push('knocking the leader over did not stop the song'); }
    { const L = set(['cca', 'cte']), r = spawn('troo', P.p.x - 5, P.p.z - 3); r.fy = 0; r.st = 'go'; killBot(r);
      if (!HUSK.length) out.push('a beaten raider left nothing behind');
      sing('wake', L); for (let i = 0; i < 60; i++) tick(1 / 60);
      if (!BOTS.some(b => b.ty === 'ctu' && b.st !== 'drop')) out.push('no wreck woke up');
      frame(P.p); killBot(L[0]); for (let i = 0; i < 120; i++) { P.hp = P.mx; tick(1 / 60); }
      if (BOTS.some(b => b.ty === 'ctu')) out.push('a woken wreck outlived its cantor'); }
    return out;
  });
  want(!bad.length, 'choir: ' + bad.join('; '));
};

const ringfall = async page => {
  await shipReady(page);
  const score = await page.evaluate(() => {
    const G = __g.G; __g.begin();
    for (let i = 0; i < 1800; i++) {
      if (G.mode === 'pick') document.querySelector('#pick button')?.click();
      G.hp = Math.max(G.hp || 0, 3);
      __g.step(1 / 30); __g.parts(1 / 30);
      if (i % 300 === 0) __g.draw();
    }
    return G.score;
  });
  want(score > 0, 'nothing was scored');
};

// the switch, and what each device starts with. These pages choose for themselves (no LDGPU). Without a real graphics chip they are too slow to play, so only the choice and the button are looked at
const switching = game => async page => {
  const dusk = game === 'dusk', one = game === 'one';
  const ready = () => dusk ? duskReady(page) : shipReady(page);
  const button = () => dusk ? page.locator('#o_gpu') : one ? page.locator('#hm [aria-label="Better graphics"] button[aria-pressed=false]') : page.locator('#hm .link', { hasText: 'WebGPU' });
  const show = () => page.evaluate(game => { if (game === 'dusk') { start(0); tick(1 / 30); pause(); } else __g.home(game === 'one' ? 'settings' : 'home'); }, game);
  const used = async (want_, when) => {
    await ready(); await show();
    const got = [await page.evaluate(() => DRAW.used), await button().textContent()];
    want(got[0] === want_ && got[1] === (one ? (want_ ? 'Off' : 'On') : 'WebGPU: ' + (want_ ? 'on' : 'off')), `${when}: drawing with ${got[0] ? 'WebGPU' : 'WebGL'}, and the button says "${got[1]}"`);
  };
  const tap = async () => { if (dusk) await button().click(); await Promise.all([page.waitForNavigation(), button().click()]); };
  const phone = await page.evaluate(() => screen.width < 600);
  await used(!phone, phone ? 'a phone' : 'an iPad in a narrow window');
  await tap(); await used(phone, 'after the switch');
  await page.reload(); await used(phone, 'opened again');
  await tap(); await used(!phone, 'switched back');
};

// Late Arrivals: ten old ships come out of a wormhole, the station is towed clear, and winning opens the ships in the hangar. Then losing the station, and falling in
async function lateShips(page) {
  want(await page.evaluate(() => {
    const g = __g, G = g.G, L = __late, out = [], len = p => Math.hypot(p.x, p.y, p.z);
    const run = (secs, each) => { for (let i = 0; i < secs * 20 && G.mode === 'play'; i++) { each && each(); g.step(1 / 20); } };
    const calm = () => { g.me.hp = 100; for (const e of g.foes()) e.hp = 0, e.dead = e.gone = 1, e.m.visible = false; }, stay = (d, r) => () => { calm(); Object.assign(g.me, { x: d.x * r, y: d.y * r, z: d.z * r, vx: 0, vy: 0, vz: 0 }); };
    g.SAVE.all = 0;
    if (L.N.length !== 10 || L.N.some(id => g.shipOpen(id))) out.push('the ten ships are not all locked to begin with');
    g.start(L.M); run(190, stay(L.D, 1100)); const s = L.st();
    if (s[1] !== 10 || s[2]) out.push(`only ${s[1]} of 10 got out with nobody shooting`);
    if (G.mode !== 'down') out.push('the station falling back in is not a loss: ' + s + G.mode);
    g.start(L.M); L.to(); run(12, stay(L.D, 1100)); if (L.st()[0] !== 3) out.push('the engines did not fail: ' + L.st());
    run(1, stay(L.D, len(G.ls.p) + 120)); if (L.st()[0] !== 4) out.push('the tow line did not hook on');
    run(90, () => { calm(); const r = len(G.ls.p) + 148; Object.assign(g.me, { x: L.D.x * r, y: L.D.y * r, z: L.D.z * r }); });
    if (G.mode !== 'clear') out.push('towing it clear did not win: ' + L.st() + G.mode);
    if (L.N.some(id => !g.shipOpen(id))) out.push('winning did not open the ten ships');
    g.start(L.M); run(1); Object.assign(g.me, { x: 0, y: 100, z: 100 }); run(1); if (!g.me.dead) out.push('nothing happens when you fall in');
    return out.join('; ');
  }).then(r => !r || Promise.reject(new Error(r))), 'the old ships are not right');
}
const WEBGPU = { webgpu: true, width: 160, height: 100, args: ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--disable-vulkan-surface'] };
const touch = (screen, viewport) => ({ ...WEBGPU, webgpu: null, context: { screen, viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } });
const IPAD = touch({ width: 834, height: 1194 }, { width: 420, height: 500 }), IPHONE = touch({ width: 393, height: 852 }, { width: 393, height: 500 });
(async () => {
  const jobs = [
    ['Broken Moon: missions', 'bm', missions],
    ['Broken Moon: Barty says Barty’s lines', 'bm', ownLines],
    ['Broken Moon: the story, start to end', 'bm', story],
    ['Broken Moon: through the wormhole', 'bm', wormhole],
    ['Broken Moon: waking up aboard', 'bm', aboard],
    ['Broken Moon: every crew line can be heard', 'bm', allHeard],
    ['Broken Moon: Moss and Teo', 'bm', romance],
    ['Broken Moon: the unlock switch', 'bm', unlocking],
    ['Broken Moon: one menu', 'bm', oneMenu],
    ['Broken Moon: what you hear', 'bm', quiet],
    ['Broken Moon: one pause menu and settings', 'bm', onePause],
    ['Broken Moon: same buttons on foot and in space', 'bm', sameButtons, { context: { viewport: { width: 393, height: 660 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } }],
    ['Broken Moon: test tools and pictures', 'bm', testTools],
    ['Hangar: everything unlocked', 'sh/out', hangarOpen],
    ['Broken Moon: home, pages and crew', 'bm', homeAndCrew],
    ['Broken Moon: the crew page in 3D', 'bm', crewStage],
    ['Hangar: the crew page in 3D', 'sh/out', crewStage],
    ['Broken Moon: the crew page in 3D, with WebGPU', 'bm', crewStage, WEBGPU],
    ['Broken Moon: Long Dusk scores', 'bm', hubScores],
    ['Hangar: home, pages and crew', 'sh/out', homeAndCrew],
    ['Broken Moon: progress is kept online', 'bm', keeping],
    ['Hangar: moving house', 'sh/out', moving],
    ['Hangar: ink between places', 'sh/out', changing],
    ['Hangar: sharpness follows speed', 'sh/out', pacing],
    ['Hangar: nothing stops a flight to get ready', 'sh/out', noStops, { width: 160, height: 100 }],
    ['Hangar: shots, marks and faces', 'sh/out', shotsAndFaces, { width: 160, height: 100 }],
    ['Hangar: sitting, strolling and habits', 'sh/out', homeLife, { width: 160, height: 100 }],
    ['Hangar: ships lift off, turn and break up', 'sh/out', lively, { width: 160, height: 100 }],
    ['Hangar: four skies', 'sh/out', fourSkies, { width: 160, height: 100 }],
    ['Hangar: rocks out of view', 'sh/out', rockLists, { width: 160, height: 100 }],
    ['Hangar: Long Dusk scores', 'sh/out', hubScores],
    ...PLACES.map((p, i) => ['Long Dusk: ' + p, 'tp/out', dusk(p, ['barty', 'moss', 'teo', 'vale'][i % 4])]),
    ['Long Dusk: loose hair', 'tp/out', looseHair, { width: 160, height: 100 }],
    ['Long Dusk: footprints, marks and light', 'tp/out', duskMarks, { width: 160, height: 100 }],
    ["Long Dusk: Barty's voice", 'tp/out', duskVoice, { width: 160, height: 100 }],
    ['Long Dusk: ink between places', 'tp/out', duskInk, { width: 160, height: 100 }],
    ['Long Dusk: ink between places, WebGPU', 'tp/out', duskInk, WEBGPU],
    ['Hangar: with WebGPU', 'sh/out', shipGpu, WEBGPU],
    ['Long Dusk: with WebGPU', 'tp/out', gpu, WEBGPU],
    ['Hangar: WebGPU switch on an iPad', 'sh/out', switching('ship'), IPAD],
    ['Broken Moon: WebGPU switch on an iPad', 'bm', switching('one'), IPAD],
    ['Long Dusk: WebGPU switch on an iPad', 'tp/out', switching('dusk'), IPAD],
    ['Long Dusk: WebGPU switch on an iPhone', 'tp/out', switching('dusk'), IPHONE],
    ['Ringfall', 'rf', ringfall],
    ['Broken Moon: flying with a controller', 'bm', padFlight, { width: 160, height: 100 }],
    ['Ringfall: with a controller', 'rf', padRing],
    ['Broken Moon: the old ships and their wormhole', 'bm', lateShips, { width: 160, height: 100 }],
  ];
  const only = process.argv[2];
  // GitHub's machines are slow, so it runs these parts side by side. dusk is all of Long Dusk
  const long = j => j[1] === 'tp/out', webgpu = j => long(j) && j[0].includes('WebGPU'), look = j => /moving house|sharpness|nothing stops|rocks out|four skies|marks and faces|sitting, strolling|ships lift|swirls|with WebGPU/.test(j[0]), walk = j => /waking up|Moss and Teo|one menu|same buttons|pause menu|home, pages|you hear/.test(j[0]), far = j => /glass|storm|haul/.test(j[0]);
  const part = {
    dusk: long,
    near: j => long(j) && !webgpu(j) && !far(j),
    far: j => long(j) && !webgpu(j) && far(j),
    webgpu,
    ships: j => !long(j),
    looks: j => !long(j) && look(j),
    games: j => !long(j) && !look(j) && !walk(j),
    walks: j => !long(j) && !look(j) && walk(j),
  }[process.env.PART] || (() => true);
  const queue = jobs.filter(part).filter(j => !only || j[0].toLowerCase().includes(only.toLowerCase()));
  want(queue.length, 'no check is called ' + only);
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) await check(...queue.shift()); }));
  console.log(failed ? `${failed} failed` : 'all passed');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
