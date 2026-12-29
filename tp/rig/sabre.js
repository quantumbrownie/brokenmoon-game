// Works out Barty's sabre moves and writes tp/src/sabre.js, and his practice in the Hangar's bay, sh/barty_sabre.js. Run it after changing anything below: node tp/rig/sabre.js
// Each pose says where his hand is, which way the blade points and which way its edge faces. The arm is solved from that, so the edge always leads the cut.
// Distances are in his own units (he stands 1.146 tall): x to his left, y up, z the way he faces.
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
const T = require(path.join(ROOT, 'check/node_modules/three/build/three.cjs')); // from "npm ci" in check/
const run = f => new Function('window', 'T', fs.readFileSync(path.join(ROOT, f), 'utf8') + ';if(typeof B3L!="undefined")window.B3L=B3L')(globalThis.W3 = globalThis.W3 || {}, T);
run('tp/out/barty.js'); run('tp/src/pose.js');
const RG = W3.RIG(T, W3.B3L.b), { P0 } = RG, H = RG.ID.handR, V = (...a) => new T.Vector3(...a);
const GRIP = V(...W3.SABRE_.at), BL = V(...W3.SABRE_.dir).normalize(), ED = V(...W3.SABRE_.edge).normalize();

// ---- the arm: nine joint angles, each with how far it may turn and where it rests
const ARM = { rax: [-1.1, 3.0, .5], ray: [-1.25, 1.3, 0], raz: [-.05, 1.9, .5], raw: [-1.2, 1.2, 0], rex: [.03, 2.2, .7], rey: [-1.25, 1.25, 0], rhx: [-.75, .85, 0], rhy: [-.45, .45, 0], rhz: [-.5, .5, 0] };
const AK = Object.keys(ARM), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const miss = (x, body, g, prev) => {
  const p = { ...P0, ...body }; AK.forEach((k, i) => p[k] = x[i]); RG.solve(p, 0, 0);
  const q = RG.gq[H], h = GRIP.clone().applyQuaternion(q).add(RG.gp[H]), b = BL.clone().applyQuaternion(q), e = ED.clone().applyQuaternion(q), r = [];
  for (const c of 'xyz') { r.push((h[c] - g.h[c]) * 9, (b[c] - g.b[c]) * 2.4, (e[c] - g.e[c]) * 1.0); }
  AK.forEach((k, i) => { const [a, z, m] = ARM[k]; r.push((x[i] - m) * .05, (x[i] - (prev ? prev[i] : m)) * .16, Math.max(0, a - x[i], x[i] - z) * 6); });
  return r;
};
const sq = r => r.reduce((s, v) => s + v * v, 0);
function fit(x, body, g, prev) { // damped least squares
  let r = miss(x, body, g, prev), c = sq(r), mu = .1; const n = x.length;
  for (let it = 0; it < 70; it++) {
    const J = x.map((_, j) => { const y = x.slice(); y[j] += 1e-4; return miss(y, body, g, prev).map((v, i) => (v - r[i]) / 1e-4); });
    const A = J.map((a, i) => [...J.map((b, j) => a.reduce((s, v, k) => s + v * b[k], 0) + (i == j ? mu : 0)), -a.reduce((s, v, k) => s + v * r[k], 0)]);
    for (let i = 0; i < n; i++) { for (let k = i + 1; k < n; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
    const d = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) d[i] = (A[i][n] - A[i].reduce((s, v, j) => j > i && j < n ? s + v * d[j] : s, 0)) / A[i][i];
    const y = x.map((v, i) => clamp(v + clamp(d[i], -.4, .4), ARM[AK[i]][0], ARM[AK[i]][1])), q = miss(y, body, g, prev), e = sq(q);
    if (e < c) { const stop = c - e < 1e-7; x = y; r = q; c = e; mu *= .5; if (stop) break; } else { mu *= 3; if (mu > 1e5) break; }
  }
  return [x, c];
}
const SEEDS = [[.5, 0, .5, 0, .7, 0, 0, 0, 0], [1.5, 0, .3, 0, .3, 0, 0, 0, 0], [2.4, 0, .5, 0, 1.2, 0, 0, 0, 0], [1, .8, .8, .5, .6, .5, 0, 0, 0], [1.4, -.9, .2, -.4, .8, -.5, 0, 0, 0], [0, 0, 1.2, 0, .5, .8, 0, 0, 0]];
let worst = [];
function arm(name, body, hand, blade, edge, prev) {
  const b = V(...blade).normalize(), e = V(...edge); e.addScaledVector(b, -e.dot(b)).normalize();
  let best = null; for (const s of prev ? [prev, ...SEEDS] : SEEDS) { const f = fit(s, body, { h: V(...hand), b, e }, prev); if (!best || f[1] < best[1]) best = f; }
  const r = miss(best[0], body, { h: V(...hand), b, e }, prev), q = RG.gq[H];
  worst.push([name, 'hand ' + (GRIP.clone().applyQuaternion(q).add(RG.gp[H]).distanceTo(V(...hand)) * 166).toFixed(0) + 'cm', 'blade ' + (BL.clone().applyQuaternion(q).angleTo(b) * 57.3).toFixed(0), 'edge ' + (ED.clone().applyQuaternion(q).angleTo(e) * 57.3).toFixed(0)]);
  return best[0];
}

// ---- body: tw = turn of hips and shoulders together (+ to his left), ln = lean forward, dn = how far he sinks, ft = [left foot forward, right foot forward], up = [left, right] foot off the floor
const OFF = { fwd: [.7, .45, 1.0], out: [.1, .95, .7], back: [-.55, .70, .75], hip: [-.35, .75, 1.35], high: [.5, 1.35, .9] }; // the empty hand
function body(o) {
  const tw = o.tw || 0, a = OFF[o.off || 'back'], ft = o.ft || [-.10, .12], up = o.up || [0, 0], hy = clamp(-tw * .95 + (o.look || 0), -1.15, 1.15);
  return { ryw: tw * .5, cy: tw * .5, sy: tw * .12, rp: (o.ln || 0) * .5, sx: (o.ln || 0) * .3 + (o.arch || 0) * -.5, cx: (o.ln || 0) * .3 - (o.arch || 0) * .5, sz: o.side || 0, hx: -(o.ln || 0) * .55 + (o.arch || 0) * .4 + (o.nod || 0), hy, ry: -(o.dn ?? .03), rz: o.rz || 0,
    lax: a[0], laz: a[1], lex: a[2], lfx: .045, lfz: ft[0], lfy: up[0], lfp: o.heel?.[0] || (ft[0] < -.14 ? .45 : 0), lfw: ft[0] < 0 ? .5 : .15, rfx: -.04, rfz: ft[1], rfy: up[1], rfp: o.heel?.[1] || (ft[1] < -.14 ? .45 : 0), rfw: ft[1] < 0 ? -.5 : -.1 };
}
// ---- where the blade is: [hand], [blade points], [edge faces]
const B = {
  hiR: [[-.25, 1.12, .00], [-.42, .62, -.66], [.35, .55, .75]], // cocked by his right ear
  mid1: [[-.07, .86, .34], [-.05, .10, .99], [.66, -.75, .15]], // forehand, coming down
  loL: [[.13, .70, .25], [.84, -.36, .40], [-.05, -.72, -.65]],
  wrL: [[.17, .76, .15], [.90, .05, -.43], [-.42, -.10, -.90]], // wrapped round his left side
  mid2: [[-.09, .86, .35], [.06, .04, 1], [-1, .12, .05]], // backhand
  outR: [[-.36, .97, .19], [-.86, .22, .46], [-.46, .10, -.88]],
  bkR: [[-.40, 1.00, .05], [-.84, .40, -.36], [.36, .05, -.93]],
  loR: [[-.33, .66, .00], [-.52, -.50, -.69], [.15, -.80, .55]],
  mid3: [[-.11, .81, .35], [-.06, -.06, 1], [.50, .86, .05]], // forehand, coming up
  hiL: [[.02, 1.13, .24], [.56, .74, .38], [.28, .45, -.80]],
  ovL: [[.00, 1.20, .10], [.62, .66, -.43], [-.30, .60, .70]], // over his left shoulder
  mid4: [[-.08, .87, .35], [.04, .06, 1], [-.62, -.78, .10]], // backhand, coming down
  loR2: [[-.31, .72, .22], [-.74, -.50, .45], [-.20, -.55, -.80]],
  upR: [[-.34, .95, -.02], [-.66, .42, -.62], [.60, .10, .75]], // rolled round for a level forehand
  mid5: [[-.07, .86, .35], [-.02, .03, 1], [1, -.10, .05]],
  outL: [[.14, .88, .23], [.92, -.02, .38], [.38, -.08, -.92]],
  over: [[-.10, 1.24, .00], [-.18, .50, -.85], [.05, .80, .55]], // over his head
  mid6: [[-.07, .95, .35], [.00, .28, .96], [.12, -.95, .28]],
  down: [[-.04, .70, .34], [.10, -.36, .93], [.05, -.93, -.36]],
  low: [[-.05, .60, .30], [.22, -.50, .84], [.10, -.85, -.50]],
  guard: [[-.23, .79, .17], [.12, .84, .53], [.75, -.42, .50]],
  salute: [[-.05, .93, .20], [.04, .995, .06], [-.75, .0, .65]], // hilt to his chin
  flick: [[-.36, .72, .10], [-.62, -.66, .42], [-.40, -.30, -.85]],
};
const M = {
  // forehand, right shoulder to left hip
  c1: [{ hit: .14, go: 3.6, r: 2.5, arc: 2.0, dm: 23 }, .37, [
    [0, 'hiR', { tw: -.75, dn: .035, ft: [.04, -.02], off: 'fwd', arch: .10 }], [.06, 'hiR', { tw: -.95, dn: .04, ft: [-.02, .06], up: [0, .05], off: 'fwd', arch: .14 }], [.128, 'mid1', { tw: .15, ln: .22, dn: .07, ft: [-.18, .20], off: 'out' }], [.19, 'loL', { tw: .80, ln: .38, dn: .095, ft: [-.20, .22], off: 'back' }], [.28, 'wrL', { tw: .95, ln: .30, dn: .09, ft: [-.20, .22], off: 'back' }], [.37, 'wrL', { tw: .85, ln: .2, dn: .07, ft: [-.18, .20], off: 'back' }]]],
  // backhand, left hip out to the right
  c2: [{ hit: .13, go: 3.2, r: 2.6, arc: 2.6, dm: 24 }, .37, [
    [0, 'wrL', { tw: .95, ln: .22, dn: .08, ft: [-.18, .20], off: 'back' }], [.05, 'wrL', { tw: 1.05, ln: .18, dn: .075, ft: [-.10, .20], up: [.04, 0], off: 'back' }], [.122, 'mid2', { tw: .15, ln: .16, dn: .07, ft: [.10, .02], off: 'hip' }], [.19, 'outR', { tw: -.60, ln: .12, dn: .075, ft: [.20, -.16], off: 'fwd' }], [.27, 'bkR', { tw: -.80, ln: .08, dn: .07, ft: [.20, -.16], off: 'fwd' }], [.37, 'bkR', { tw: -.75, ln: .06, dn: .06, ft: [.18, -.14], off: 'fwd' }]]],
  // rising, low right to high left
  c4: [{ hit: .14, go: 3.4, r: 2.6, arc: 2.6, dm: 24 }, .37, [
    [0, 'bkR', { tw: -.80, ln: .1, dn: .07, ft: [.18, -.14], off: 'fwd' }], [.06, 'loR', { tw: -.95, ln: .22, dn: .11, ft: [.16, -.06], up: [0, .05], off: 'fwd' }], [.13, 'mid3', { tw: .05, ln: .12, dn: .06, ft: [-.06, .18], off: 'out' }], [.20, 'hiL', { tw: .60, arch: .14, dn: .02, ft: [-.16, .20], off: 'back' }], [.28, 'ovL', { tw: .75, arch: .16, dn: .025, ft: [-.16, .20], off: 'back' }], [.37, 'ovL', { tw: .70, arch: .10, dn: .03, ft: [-.16, .18], off: 'back' }]]],
  // two quick ones: down from the left, round, and level from the right
  c5: [{ hit: .12, hs: [.12, .28], go: 4.2, r: 2.8, arc: 2.0, dm: 19 }, .48, [
    [0, 'ovL', { tw: .75, arch: .12, dn: .03, ft: [-.14, .18], off: 'back' }], [.05, 'ovL', { tw: .85, arch: .12, dn: .03, ft: [-.10, .18], up: [.03, 0], off: 'back' }], [.112, 'mid4', { tw: .05, ln: .2, dn: .06, ft: [.10, .04], off: 'hip' }], [.17, 'loR2', { tw: -.55, ln: .26, dn: .08, ft: [.16, -.10], off: 'fwd' }], [.22, 'upR', { tw: -.85, ln: .1, dn: .07, ft: [.12, .02], up: [0, .05], off: 'fwd' }], [.268, 'mid5', { tw: .10, ln: .2, dn: .08, ft: [-.12, .22], off: 'out' }], [.34, 'outL', { tw: .80, ln: .2, dn: .09, ft: [-.20, .22], off: 'back' }], [.42, 'wrL', { tw: 1.0, ln: .18, dn: .085, ft: [-.20, .22], off: 'back' }], [.48, 'wrL', { tw: .9, ln: .15, dn: .08, ft: [-.18, .20], off: 'back' }]]],
  // all the way round, and the cut comes out of the turn
  c3: [{ hit: .25, go: 5.0, r: 2.9, arc: 3.4, dm: 42, big: 1, spin: '-TAU', sw: [.02, .25] }, .54, [
    [0, 'wrL', { tw: .95, ln: .15, dn: .08, ft: [-.10, .12], off: 'back' }], [.08, 'wrL', { tw: 1.05, ln: .1, dn: .05, ft: [-.03, .08], up: [.06, .02], off: 'back' }], [.18, 'wrL', { tw: .90, ln: .1, dn: .04, ft: [.06, .04], up: [.08, 0], off: 'hip' }], [.25, 'mid2', { tw: .05, ln: .2, dn: .09, ft: [.18, -.14], off: 'out' }], [.32, 'outR', { tw: -.75, ln: .25, dn: .12, ft: [.26, -.24], off: 'high' }], [.44, 'bkR', { tw: -.90, ln: .22, dn: .12, ft: [.26, -.24], off: 'high' }], [.54, 'bkR', { tw: -.7, ln: .1, dn: .08, ft: [.2, -.18], off: 'fwd' }]]],
  // held: four quick cuts and one that means it
  cH: [{ hit: .20, hs: [.20, .29, .38, .47, .66], dms: [17, 17, 17, 17, 56], go: 5, r: 3.1, arc: 2.0, dm: 17, big: 1 }, .92, [
    [0, 'hiR', { tw: -.7, dn: .04, ft: [-.04, .06], off: 'fwd', arch: .1 }], [.13, 'hiR', { tw: -.85, dn: .05, ft: [-.12, .16], off: 'fwd', arch: .1 }], [.187, 'mid1', { tw: .1, ln: .2, dn: .08, ft: [-.18, .20], off: 'out' }], [.236, 'loL', { tw: .55, ln: .25, dn: .09, ft: [-.18, .22], off: 'back' }], [.289, 'mid2', { tw: .1, ln: .2, dn: .08, ft: [-.18, .22], off: 'hip' }], [.325, 'outR', { tw: -.45, ln: .15, dn: .08, ft: [-.18, .22], off: 'fwd' }], [.37, 'mid5', { tw: .1, ln: .2, dn: .085, ft: [-.18, .22], off: 'out' }], [.415, 'outL', { tw: .55, ln: .2, dn: .09, ft: [-.18, .22], off: 'back' }], [.468, 'mid2', { tw: .1, ln: .16, dn: .08, ft: [-.18, .22], off: 'hip' }], [.52, 'outR', { tw: -.50, ln: .05, dn: .05, ft: [-.12, .14], up: [0, .04], off: 'fwd' }], [.585, 'over', { tw: -.45, arch: .28, dn: .0, ft: [-.06, .10], up: [0, .10], off: 'high' }], [.625, 'mid6', { tw: .1, ln: .3, dn: .11, ft: [-.24, .28], off: 'out' }], [.665, 'down', { tw: .30, ln: .55, dn: .15, ft: [-.26, .30], off: 'back' }], [.82, 'low', { tw: .35, ln: .58, dn: .155, ft: [-.26, .30], off: 'back' }], [.92, 'low', { tw: .2, ln: .4, dn: .12, ft: [-.22, .26], off: 'back' }]]],
  // the charge: past them in one go, blade drawn across on the way
  sk: [{ hit: .27, nh: 1, go: 0, r: 2, arc: 1, dm: 0, wi: .02 }, .56, [
    [0, 'wrL', { tw: .95, ln: .5, dn: .13, ft: [-.26, .26], off: 'back' }], [.05, 'wrL', { tw: .95, ln: .55, dn: .14, ft: [-.28, .28], off: 'back' }], [.11, 'mid2', { tw: .1, ln: .55, dn: .15, ft: [-.28, .28], off: 'hip' }], [.18, 'outR', { tw: -.65, ln: .5, dn: .15, ft: [-.28, .28], off: 'high' }], [.27, 'bkR', { tw: -.85, ln: .45, dn: .15, ft: [-.26, .28], off: 'high' }], [.36, 'bkR', { tw: -.80, ln: .4, dn: .14, ft: [-.24, .26], off: 'high' }], [.45, 'flick', { tw: -.3, ln: .1, dn: .06, ft: [-.12, .14], off: 'back' }], [.56, 'guard', { tw: -.1, dn: .03, ft: [-.08, .08], off: 'back' }]]],
  // from the air: overhead, then straight down
  pl: [{ hold: 1, wo: 0, wi: .06 }, .3, [
    [0, 'over', { tw: -.3, arch: .3, dn: -.02, ft: [.08, -.10], up: [.14, .06], heel: [.4, .7], off: 'high' }], [.12, 'over', { tw: -.35, arch: .42, dn: -.02, ft: [.10, -.16], up: [.20, .08], heel: [.4, .9], off: 'high' }], [.3, 'over', { tw: -.35, arch: .42, dn: -.02, ft: [.10, -.16], up: [.20, .08], heel: [.4, .9], off: 'high' }]]],
  pe: [{ wi: .012, wo: .18 }, .44, [
    [0, 'mid6', { tw: 0, ln: .4, dn: .16, ft: [.16, -.20], heel: [0, .8], off: 'out' }], [.04, 'down', { tw: .25, ln: .7, dn: .23, ft: [.16, -.24], heel: [0, .9], off: 'back' }], [.12, 'low', { tw: .32, ln: .75, dn: .245, ft: [.16, -.24], heel: [0, .9], off: 'back' }], [.26, 'low', { tw: .30, ln: .7, dn: .23, ft: [.16, -.24], heel: [0, .9], off: 'back' }], [.44, 'guard', { tw: -.05, dn: .04, ft: [.08, -.08], off: 'back' }]]],
  // finishing one off: a big cut, held, then he salutes it
  fin: [{ hit: .42, go: 0, fin: 1, wi: .06 }, 1.0, [
    [0, 'guard', { tw: -.2, dn: .03, ft: [-.06, .08], off: 'fwd' }], [.20, 'hiR', { tw: -.9, arch: .2, dn: .02, ft: [-.12, .02], off: 'fwd' }], [.32, 'hiR', { tw: -1.1, arch: .3, dn: .03, ft: [-.14, .06], up: [0, .06], off: 'fwd' }], [.41, 'mid1', { tw: .15, ln: .3, dn: .12, ft: [-.26, .28], off: 'out' }], [.45, 'loL', { tw: .85, ln: .45, dn: .15, ft: [-.28, .30], off: 'back' }], [.66, 'wrL', { tw: 1.0, ln: .42, dn: .15, ft: [-.28, .30], off: 'back' }], [.82, 'salute', { tw: .0, dn: .01, ft: [-.03, .04], off: 'hip', nod: -.05 }], [.94, 'salute', { tw: .0, dn: .01, ft: [-.03, .04], off: 'hip', nod: .06 }], [1.0, 'guard', { tw: -.1, dn: .02, ft: [-.04, .06], off: 'back' }]]],
  // one cut of his big move, already on the way when he appears
  sp: [{ wi: .02, wo: .06 }, .26, [
    [0, 'mid5', { tw: -.1, ln: .3, dn: .12, ft: [-.26, .26], off: 'out' }], [.07, 'outL', { tw: .8, ln: .3, dn: .13, ft: [-.26, .26], off: 'back' }], [.15, 'wrL', { tw: 1.0, ln: .28, dn: .13, ft: [-.26, .26], off: 'back' }], [.26, 'wrL', { tw: .9, ln: .25, dn: .12, ft: [-.24, .24], off: 'back' }]]],
};
// what he practises in the Hangar's bay, slower: on guard, forehand, backhand, round and down, back on guard
const BAY = [[0, 'guard', { tw: -.25, dn: .035, ft: [-.12, .14], off: 'hip' }], [1.5, 'guard', { tw: -.2, dn: .04, ft: [-.12, .14], off: 'hip' }], [1.85, 'hiR', { tw: -.85, dn: .03, ft: [-.14, .10], off: 'fwd', arch: .1 }], [2.03, 'mid1', { tw: .1, ln: .2, dn: .08, ft: [-.18, .22], off: 'out' }], [2.14, 'loL', { tw: .7, ln: .28, dn: .10, ft: [-.18, .24], off: 'back' }], [2.40, 'wrL', { tw: .9, ln: .2, dn: .09, ft: [-.18, .24], off: 'back' }], [2.58, 'mid2', { tw: .1, ln: .14, dn: .07, ft: [-.16, .22], off: 'hip' }], [2.70, 'outR', { tw: -.5, ln: .1, dn: .07, ft: [-.16, .20], off: 'fwd' }], [2.95, 'bkR', { tw: -.7, ln: .05, dn: .05, ft: [-.15, .16], off: 'fwd' }], [3.20, 'over', { tw: -.4, arch: .2, dn: .02, ft: [-.12, .14], off: 'high' }], [3.36, 'mid6', { tw: .1, ln: .28, dn: .10, ft: [-.22, .26], off: 'out' }], [3.46, 'down', { tw: .25, ln: .42, dn: .13, ft: [-.24, .28], off: 'back' }], [3.85, 'down', { tw: .25, ln: .40, dn: .13, ft: [-.24, .28], off: 'back' }], [4.5, 'guard', { tw: -.25, dn: .035, ft: [-.12, .14], off: 'hip' }], [5.6, 'guard', { tw: -.25, dn: .035, ft: [-.12, .14], off: 'hip' }]];
const n = v => { const s = (Math.round(v * 100) / 100 + 0).toString().replace(/^(-?)0\./, '$1.'); return s === '-0' ? '0' : s; };
const obj = o => '{' + Object.entries(o).map(([k, v]) => k + ':' + (typeof v === 'string' ? v : Array.isArray(v) ? '[' + v.map(n) + ']' : typeof v === 'number' ? n(v) : v)).join(',') + '}';
let out = '// Barty\'s sabre moves. Made by tp/rig/sabre.js: change the poses there and run it again, not here\n';
const cols = [...Object.keys(body({})), ...AK], rows = [];
const solve = (m, keys) => { let prev = null; return keys.map(([t, b, bo]) => { const q = body(bo), x = arm(`${m} ${t} ${b}`, q, ...B[b], prev); prev = x; AK.forEach((k, i) => q[k] = x[i]); return `[${t},[${cols.map(c => n(q[c])).join(',')}]]`.replace('[0.', '[.'); }).join(','); };
for (const [m, [o, d, keys]] of Object.entries(M)) {
  rows.push(` ${m}:Q(${n(d)},${obj({ ...o, tr: 1, fl: 1, ...(o.wo == null ? { wo: .13 } : {}) })},${solve(m, keys)})`);
}
{ const bd = body({ tw: -.1, dn: 0 }), x = arm('guard', { ry: -.01 }, ...B.guard); out += `const SABRE_IDLE={${AK.map((k, i) => k + ':' + n(x[i])).join(',')}};\n`; }
out += `const SABRE_K='${cols.join(' ')}'.split(' ');\nconst sabreMoves=q=>{const Q=(d,o,...k)=>q(d,o,...k.map(([t,v])=>[t,Object.fromEntries(SABRE_K.map((n,i)=>[n,v[i]]))]));return{\n${rows.join(',\n')}}};\n`;
fs.writeFileSync(path.join(ROOT, 'tp/src/sabre.js'), out);
const bay = `// Barty's sabre practice in the bay. Made by tp/rig/sabre.js, like his moves in Long Dusk: change it there\nwindow.SABRE_BAY={q:'${cols.join(' ')}'.split(' '),k:[${solve('bay', BAY)}]};\n`;
for (const f of ['sh/barty_sabre.js', 'b3/new/sabre.js']) fs.writeFileSync(path.join(ROOT, f), bay);
if (process.argv[2]) console.log(worst.map(w => w.join('  ')).join('\n'));
