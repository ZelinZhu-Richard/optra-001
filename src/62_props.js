/* ---------- props ---------- */
{
  /* small fixed things that need no collision of their own */
  const S = STATIC; S.solid = false;
  for (const [i, [x, z]] of MATCHBOOKS.entries()) {
    const g = groundAt(x, z); S.at(x, g - .05, z, i * 1.3 + .4); S.box(0, .1, 0, 1.5, .2, 1, INK.red, INK.kraft); S.quad([-.75, .2, -.5], [.75, .2, -.5], [.75, 1.5, -.95], [-.75, 1.5, -.95], INK.red); S.quad([-.55, .75, -.665], [.55, .75, -.665], [.55, 1.15, -.8], [-.55, 1.15, -.8], INK.paper);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const u = -.55 + k * .22, v = -.2 + r * .3; S.box(u, .55, v, .07, .8, .07, INK.cream); S.box(u, 1, v, .12, .18, .12, INK.red); }
    for (let k = 0; k < 2; k++) { const q = k ? 1 : -1; addSolid(S.T([-.7, .2, -.45]), S.T([.7, .2, .45]), S.T([.7 * q, .2, -.45 * q])); }
  }
  for (const [i, [x, z]] of RACKS.entries()) { const g = groundAt(x, z); S.at(x, g, z, i * 1.1 + .5); for (const u of [-1.7, 1.7]) { S.box(u, 1.8, 0, .16, 3.8, .16, INK.plum); S.box(u, 3.75, 0, .5, .12, .5, INK.gold); } S.box(0, 3.4, 0, 3.8, .12, .12, INK.plum); for (let k = 0; k < 6; k++) { const u = -1.35 + k * .54; S.tri([u - .2, 3.34, .02], [u + .2, 3.34, .02], [u + (k % 2 ? .1 : -.1), 2.85, .05], k % 2 ? INK.rose : INK.gold); } }
  for (const [x, z] of PINWHEELS) { const g = groundAt(x, z); S.at(x, g, z); S.box(0, 1.7, 0, .11, 3.8, .11, INK.paper); }
  /* strings of the hanging clouds are drawn with the clouds; here, a landing stage */
  S.at(0, 0, 199, .1); for (let k = 0; k < 5; k++) S.box((k % 2) * .06, .55 - k * .03, k * 1.15 - 2.6, 2.6, .14, 1, k % 2 ? INK.kraft : INK.card);
  S.m = null; S.solid = true;
}
const staticMesh = new THREE.Mesh(sheetGeo(STATIC), paper({ crease: .55 })); staticMesh.castShadow = staticMesh.receiveShadow = true; scene.add(staticMesh);

/* parasol trees */
const TREES = PLANTS.filter(p => p.kind === 'tree'), SHREDS = PLANTS.filter(p => p.kind === 'thicket');
const PARASOL = [[INK.leaf, 0x8fc87a], [INK.teal, 0x7cc9b6], [INK.gold, 0xf9dd86], [INK.rose, 0xf3a89a], [0x7fb069, 0xc5dd8e], [INK.pine, 0x5fae8b], [INK.coral, 0xf6c08c]];
const canopies = (() => {
  const S = new Sheet(false), n = 14, P = (i, r, y) => [Math.cos(i / n * TAU) * r, y, Math.sin(i / n * TAU) * r]; S.at(0, 0, 0);
  for (let i = 0; i < n; i++) { const m = i + .5, d = .03; S.tri([0, 0, 0], P(m, .62, -.11), P(i, .62, -.145), 0xffffff, 1).quad(P(i, .62, -.145), P(m, .62, -.11), P(m, 1.03, -.2), P(i, .98, -.265), 0xffffff); S.tri([0, 0, 0], P(i + 1, .62, -.145), P(m, .62, -.11), 0xe9e4da, 1).quad(P(m, .62, -.11), P(i + 1, .62, -.145), P(i + 1, .98, -.265), P(m, 1.03, -.2), 0xe9e4da); }
  const m = flock(S, TREES.length, { crease: .5, scale: 2.4, extra: 'float rr=length(vL.xz)/2.4;c=mix(c,c*vec3(1.35,1.3,1.2)+.06,smoothstep(.01,.0,abs(rr-.8)-.045));c=mix(c,c*.72,smoothstep(.012,.0,abs(rr-.62)-.004));c*=.8+.28*rr;' });
  m.geometry.setAttribute('aTwo', new THREE.InstancedBufferAttribute(new Float32Array(TREES.length * 3), 3)); TREES.forEach((t, i) => { const p = PARASOL[Math.floor(t.tint * PARASOL.length)]; m.setColorAt(i, new THREE.Color(hash2(i, 5) < .5 ? p[0] : p[1])); }); return m;
})();
const trunks = (() => { const S = new Sheet(false).at(0, 0, 0); S.ring(7, .3, -.6, .24, 1, 0xd9b48a, 0xc79a6b); const m = flock(S, TREES.length, { crease: .4 }); const ribs = new Sheet(false).at(0, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, c = Math.cos(a), s = Math.sin(a); ribs.quad([c * .02, -.36, s * .02], [c * .02 - s * .015, -.34, s * .02 + c * .015], [c * .8 - s * .015, -.205, s * .8 + c * .015], [c * .8, -.225, s * .8], 0xb98a58); } m.ribs = flock(ribs, TREES.length, { shadow: false }); return m; })();
const shreds = (() => { const S = new Sheet(false), R = rng(7); for (let k = 0; k < 74; k++) { const a = R() * TAU, b = (R() - .35) * 1.5, r = .55 + R() * .5, w = .05 + R() * .07; S.at(Math.cos(a) * Math.cos(b) * r * .7, .45 + Math.sin(b) * r * .75, Math.sin(a) * Math.cos(b) * r * .7, R() * TAU, R() * 2 - 1, R() * TAU); const col = [0xf4e6c4, 0xe8c98d, 0xd9a75c, 0xf7f0e0, 0xe9b48a][Math.floor(R() * 5)]; let y = -.45, x = 0; for (let j = 0; j < 4; j++) { const nx = (j % 2 ? .1 : -.1), ny = y + .24; S.quad([x, y, -w], [x, y, w], [nx, ny, w], [nx, ny, -w], col); x = nx; y = ny; } } return flock(S, SHREDS.length, { crease: .25 }); })();
function drawPlants(force) {
  TREES.forEach((t, i) => { const live = t.burning > 0 || t.gone || t.wet > .01 || t.live || force; if (!live) return; t.live = t.burning > 0 || t.gone || t.wet > .01; const b = t.gone ? (t.grow > 0 ? 0 : 1) : t.burning > 0 ? 1 - Math.pow(t.fuel / t.fuel0, .8) : 0, k = t.gone ? Math.max(.001, t.grow) : 1; Q4.setFromAxisAngle(UPV, t.tint * 6); setInst(canopies, i, t.x, t.base + t.h + .5, t.z, Q4, t.r * k); canopies.fx.setXYZW(i, b, t.wet, 0, t.tint * 9); setInst(trunks, i, t.x, t.base, t.z, Q4, 1, t.h + .55); trunks.fx.setXYZW(i, t.gone && !t.grow ? .02 : 0, t.wet, 0, t.tint); setInst(trunks.ribs, i, t.x, t.base + t.h + .5, t.z, Q4, t.r * k * (b > .4 ? .001 : 1)); canopies.instanceMatrix.needsUpdate = trunks.instanceMatrix.needsUpdate = trunks.ribs.instanceMatrix.needsUpdate = canopies.fx.needsUpdate = trunks.fx.needsUpdate = true; });
  SHREDS.forEach((t, i) => { const b = t.gone ? (t.grow > 0 ? 0 : 1) : t.burning > 0 ? 1 - t.fuel / t.fuel0 : 0, k = t.gone ? Math.max(.001, t.grow) : 1; Q4.setFromAxisAngle(UPV, t.tint * 20); setInst(shreds, i, t.x, t.base - .15, t.z, Q4, t.r * 1.12 * k); shreds.fx.setXYZW(i, b, t.wet, 0, t.tint * 9); }); shreds.instanceMatrix.needsUpdate = shreds.fx.needsUpdate = true;
}

/* ---------- loose things ---------- */
const FLOCKS = {};
{
  const mk = (k, S, n, o) => { FLOCKS[k] = flock(S, n, o); };
  let S = new Sheet(false); { /* a properly crumpled ball: lump, then dent every face */ const L = new Sheet(false).lump(1, 1, 77, INK.paper, INK.cream), R = rng(5); for (let t = 0; t < L.c.length; t++) { const o = t * 9, v = [0, 1, 2].map(q => L.p.slice(o + q * 3, o + q * 3 + 3)), m = [0, 1, 2].map(i => (v[0][i] + v[1][i] + v[2][i]) / 3 * (R() < .5 ? .84 : 1.1)); for (let q = 0; q < 3; q++) S.tri(v[q], v[(q + 1) % 3], m, [INK.paper, INK.cream, 0xe9e2d2][Math.floor(R() * 3)]); } } mk('crumple', S, 16, { crease: .6 });
  S = new Sheet(false).at(0, 0, 0); S.ring(12, .43, -1.55, .43, 1.55, INK.card, INK.kraft); S.ring(12, .34, 1.55, .34, -1.55, 0x7d5a3a, 0x8b6644); for (const y of [-1.55, 1.55]) S.ring(12, y > 0 ? .43 : .34, y, y > 0 ? .34 : .43, y, INK.cream); for (const y of [-.9, 0, .9]) S.ring(12, .436, y - .05, .436, y + .05, INK.kraft, INK.card); mk('tube', S, 9, { crease: .35 });
  S = new Sheet(false).at(0, 0, 0); S.box(0, 0, 0, 1.1, .92, 1.1, INK.card, 0xd9b184); S.box(0, 0, 0, .1, .95, 1.13, INK.paper); S.box(0, 0, 0, 1.13, .95, .1, INK.paper); S.tri([0, .47, 0], [.3, .7, .12], [.26, .55, -.16], INK.red).tri([0, .47, 0], [-.3, .7, -.12], [-.26, .55, .16], INK.red); S.quad([.2, .475, .2], [.2, .475, .45], [.45, .475, .45], [.45, .475, .2], INK.teal); mk('parcel', S, 7);
  S = new Sheet(false).at(0, 0, 0); S.ring(9, .3, -.36, .42, -.12, INK.teal, INK.sea); S.ring(9, .42, -.12, .36, .18, INK.sky, INK.teal); S.ring(9, .36, .18, .16, .36, INK.sky, INK.paper).disc(9, .16, .36, INK.paper); mk('weight', S, 3, { crease: .9 });
  S = new Sheet(false).at(0, 0, 0); S.ring(12, .42, -.75, .74, -.3, INK.cream, 0xf7e2ae, .06); S.ring(12, .74, -.3, .78, .45, INK.cream, 0xf7e2ae, .06); S.ring(12, .78, .45, .3, .95, INK.cream, 0xf7e2ae, .06).disc(12, .3, .95, INK.red); S.ring(12, .46, -.8, .46, -.7, INK.red); S.ring(12, .785, .4, .785, .5, INK.red); mk('lantern', S, 6, { crease: .4 });
  S = new Sheet(false).at(0, 0, 0); { const a = INK.paper, b = INK.sky, bow = [0, 1.05, 2.3], st = [0, 1.05, -2.3], l = [-1.1, .75, 0], r = [1.1, .75, 0], kb = [0, -.55, 1.3], ks = [0, -.55, -1.3], pk = [0, 1.85, 0]; S.tri(bow, l, kb, a).tri(kb, l, ks, a).tri(ks, l, st, b).tri(bow, kb, r, b).tri(kb, ks, r, a).tri(ks, st, r, a).tri(pk, [0, .5, 1.1], [.62, .5, 0], INK.cream).tri(pk, [.62, .5, 0], [0, .5, -1.1], a).tri(pk, [0, .5, -1.1], [-.62, .5, 0], INK.cream).tri(pk, [-.62, .5, 0], [0, .5, 1.1], a).quad([0, .5, 1.6], [.95, .5, 0], [0, .5, -1.6], [-.95, .5, 0], INK.cream); } mk('boat', S, 2, { crease: .7 });
  S = new Sheet(false).at(0, 0, 0); S.box(0, 0, 0, .05, .05, .62, INK.cream); S.box(0, 0, -.33, .09, .09, .14, INK.char); mk('match', S, 8);
}
const Q5 = new THREE.Quaternion();
function drawThings(dt, a = 1, sx = 0, sy = 0, sz = 0) { // a: how far between fixed steps; s: how far the courier is drawn from the last step
  const mid = (t, k) => { const o = t['o' + k]; return o === undefined || Math.abs(t[k] - o) > 2 ? t[k] : lerp(o, t[k], a); };
  const n = {}; for (const k in FLOCKS) n[k] = 0;
  for (const t of THINGS) {
    const F = FLOCKS[t.kind], i = n[t.kind]; if (t.gone || i >= F.instanceMatrix.count) continue; n[t.kind]++; let x = t.held ? t.x + sx : mid(t, 'x'), y = t.held ? t.y + sy : mid(t, 'y'), z = t.held ? t.z + sz : mid(t, 'z'), s = t.grow < 1 ? Math.max(.01, t.grow) : 1;
    if (t.b) { const dx = t.b.x - t.x, dy = t.b.y - t.y, dz = t.b.z - t.z; if (t.held) { x += dx / 2; y += dy / 2; z += dz / 2; } else { x = (x + mid(t.b, 'x')) / 2; y = (y + mid(t.b, 'y')) / 2; z = (z + mid(t.b, 'z')) / 2; } Q4.setFromUnitVectors(UPV, V3.set(dx, dy, dz).normalize()); Q5.setFromAxisAngle(UPV, t.spin); Q4.multiply(Q5); } else if (t.flat || t.float) { E3.set(t.held ? 0 : clamp(-t.vz * .03, -.3, .3), t.kind === 'lantern' ? 0 : t.yaw, t.held ? 0 : clamp(t.vx * .03, -.3, .3)); if (t.kind === 'boat' && t.afloat) { E3.x += Math.sin(U.uTime.value * 1.1 + t.id) * .05; E3.z += Math.sin(U.uTime.value * .9 + t.id * 2) * .06; } Q4.setFromEuler(E3); } else Q4.set(t.qx, t.qy, t.qz, t.qw);
    if (t.kind === 'crumple') s *= .6 * (1 - .12 * t.wet); setInst(F, i, x, y, z, Q4, s); const f = t.fuel0 ? t.fuel / t.fuel0 : 1; F.fx.setXYZW(i, t.burning > 0 ? (t.kind === 'lantern' ? sat(1 - f - .75) * 3 : (1 - f) * .9) : 0, t.wet, t.kind === 'lantern' && t.burning > 0 ? .55 * t.burning : 0, t.id * .7);
  }
  for (const k in FLOCKS) { const F = FLOCKS[k]; F.count = n[k]; F.instanceMatrix.needsUpdate = F.fx.needsUpdate = true; }
  ropeLine.visible = false; for (const r of ROPES) if (!r.cut) { const p = ropeLine.geometry.attributes.position; p.setXYZ(0, r.x - .04, r.y, r.z); p.setXYZ(1, r.x + .04, r.y, r.z); p.setXYZ(2, r.t.x + .04, r.t.y + .45, r.t.z); p.setXYZ(3, r.t.x - .04, r.t.y + .45, r.t.z); p.needsUpdate = true; ropeLine.visible = true; ropeLine.material.color.setHex(r.lit > 0 ? 0xff7a2a : 0xe9d3a4); }
}
const ropeLine = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); ropeLine.geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); ropeLine.geometry.setIndex([0, 1, 2, 0, 2, 3]); ropeLine.frustumCulled = false; scene.add(ropeLine);

/* lost letters: an envelope with its own seal, and a glint you can catch from a high place */
const letterMeshes = LETTERS.map(L => { const S = new Sheet(false).at(0, 0, 0); S.box(0, 0, 0, .78, .5, .05, INK.paper); S.tri([-.39, .25, .03], [.39, .25, .03], [0, -.06, .055], INK.cream).tri([-.39, .25, -.03], [0, -.06, -.055], [.39, .25, -.03], INK.cream); const target=mailFor(L.id);
 for(const side of [1,-1]){
  S.at(0,-.043,.057*side,0,side*Math.PI*.5);
  S.ring(10,.132,0,.11,.035,target.color).disc(10,.11,.035,target.color);
  stampWax(S,target.seal,.086,.037,0xffefaf,side===-1);
 } const m = new THREE.Mesh(sheetGeo(S), paper({ crease: .8 })); m.castShadow = true; m.material.userData.u.uFx.value.z = .16; scene.add(m); m.L = L; return m; });
const glints = (() => { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, b = a + Math.PI / 4, c = a - Math.PI / 4; p.push(Math.cos(a), Math.sin(a), 0, Math.cos(b) * .13, Math.sin(b) * .13, 0, Math.cos(c) * .13, Math.sin(c) * .13, 0); p.push(0, 0, 0, Math.cos(c) * .13, Math.sin(c) * .13, 0, Math.cos(b) * .13, Math.sin(b) * .13, 0); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xfffbe8, side: THREE.DoubleSide, fog: false }), LETTERS.length); m.frustumCulled = false; scene.add(m); return m; })();
let glintT = 0;
function drawLetters(t, dt) {
  glintT -= dt; const check = glintT <= 0; if (check) glintT = .6;
  letterMeshes.forEach((m, i) => { const L = m.L, got = STAT.found.includes(L.id), show = !got && !L.held; m.visible = show; m.position.set(L.x, L.y + Math.sin(t * 1.7 + i) * .08, L.z); m.rotation.set(.12, t * .8 + i, 0); const d = Math.hypot(camera.position.x - L.x, camera.position.y - L.y, camera.position.z - L.z); if (check) L.seen = !got && d < 240 && d > 4 && clearLine(L.x, L.y + .5, L.z, camera.position.x, camera.position.y, camera.position.z); const ph = (t * .32 + i * .37) % 1, k = L.seen && ph < .16 ? Math.sin(ph / .16 * Math.PI) : 0; V3.copy(camera.position).sub(m.position).normalize(); M4.compose(m.position.clone().addScaledVector(V3, .5).setY(m.position.y + .1), camera.quaternion, S3.setScalar(k * (.35 + d * .021))); glints.setMatrixAt(i, M4); }); glints.instanceMatrix.needsUpdate = true;
}

/* pinwheels answer the air exactly where they stand */
const wheels = (() => { const S = new Sheet(false).at(0, 0, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + .75, c = Math.cos, s = Math.sin; S.tri([0, 0, .02], [c(a) * .95, s(a) * .95, .02], [c(b) * .62, s(b) * .62, .26], i % 2 ? INK.rose : INK.paper).tri([0, 0, .02], [c(b) * .62, s(b) * .62, .26], [c(a + .3) * .2, s(a + .3) * .2, .3], i % 2 ? INK.brick : INK.cream); } S.box(0, 0, .16, .14, .14, .14, INK.gold); return flock(S, PINWHEELS.length, { crease: .4 }); })();
const wheelA = PINWHEELS.map(() => 0), wheelV = PINWHEELS.map(() => 0), WA = {};
function drawWheels(dt) { PINWHEELS.forEach(([x, z], i) => { const y = groundAt(x, z) + 3.5; airAt(x, y, z, WA); wheelV[i] = damp(wheelV[i], Math.hypot(WA.x, WA.y, WA.z) * 1.25, 1.2, dt); wheelA[i] += wheelV[i] * dt; E3.set(0, Math.atan2(-SKY.dx, -SKY.dz), wheelA[i]); Q4.setFromEuler(E3); setInst(wheels, i, x - SKY.dx * .1, y, z - SKY.dz * .1, Q4, 1.15); }); wheels.instanceMatrix.needsUpdate = true; }

/* the Mill's sails */
const sails = (() => { const S = new Sheet(false).at(0, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = a + .5, C = Math.cos, D = Math.sin; S.tri([C(a) * .8, D(a) * .8, 0], [C(a) * 6.6, D(a) * 6.6, 0], [C(b) * 4.6, D(b) * 4.6, 1.1], i % 2 ? INK.gold : INK.rose).tri([C(a) * .8, D(a) * .8, 0], [C(b) * 4.6, D(b) * 4.6, 1.1], [C(b) * 1, D(b) * 1, .9], i % 2 ? INK.straw : INK.coral); S.box(C(a) * 3.4, D(a) * 3.4, -.05, .01, .01, .01, INK.plum); } S.box(0, 0, .3, 1, 1, 1.4, INK.plum); const m = new THREE.Mesh(sheetGeo(S), paper({ crease: .5 })); m.castShadow = true; m.rotation.order = 'YXZ'; scene.add(m); return m; })();
let sailV = 0, sailA = 0, sailYaw = 0; function drawSails(dt) { airAt(MILL.x, MILL.y, MILL.z, WA); sailV = damp(sailV, Math.hypot(WA.x, WA.y, WA.z) * .17, .5, dt); sailA += sailV * dt; sailYaw += angDiff(Math.atan2(-SKY.dx, -SKY.dz), sailYaw) * Math.min(1, dt * .5); sails.position.set(MILL.x + Math.sin(sailYaw) * 2.5, MILL.y, MILL.z + Math.cos(sailYaw) * 2.5); sails.rotation.set(0, sailYaw, sailA); }
/* Blot's tail and breath */
const fluke = (() => { const S = new Sheet(false).at(0, 0, 0); S.plate([0, 0, 1.4], [5, 1.4, -3.4], [0, .5, -2.1], .4, INK.indigo, 0x35568c).plate([0, 0, 1.4], [0, .5, -2.1], [-5, 1.4, -3.4], .4, 0x35568c, INK.indigo); const m = new THREE.Mesh(sheetGeo(S), paper({ crease: .6 })); m.position.set(...WHALE.tail); m.rotation.order = 'YXZ'; m.castShadow = true; scene.add(m); return m; })();
let breath = 4; function drawWhale(dt, t) { fluke.rotation.set(-.35 + Math.sin(t * .5) * .3, WHALE.yaw, 0); breath -= dt; if (breath < 1.4 && breath > 0) puff(WHALE.top[0], WHALE.top[1] + .3, WHALE.top[2], 3, 'spout'); if (breath < 0) breath = 9; }
/* paper birds gather where the air is really rising: the windward face, or a good fire */
const BIRDN = 11, birds = (() => { const S = new Sheet(false).at(0, 0, 0), w = INK.paper, c = INK.cream; for (const s of [1, -1]) { S.tri([0, 0, -.5], [s * 1.55, .06, .25], [0, 0, .45], s > 0 ? w : c); } S.tri([0, .02, -.45], [.13, -.16, 0], [0, .04, .5], w).tri([0, .02, -.45], [0, .04, .5], [-.13, -.16, 0], c).tri([0, .02, -.45], [.05, 0, -.4], [0, .1, -.95], INK.red).tri([0, .03, .4], [.24, .03, .9], [-.24, .03, .9], c); return flock(S, BIRDN, { crease: .3, wave: 'transformed.y+=abs(position.x)*(sin(uTime*(3.+fract(aFx.w*7.)*2.)+aFx.w*20.)*.5*smoothstep(-.2,.7,sin(uTime*.6+aFx.w*13.))+.12);' }); })();
const FLOCK = { x: 0, y: 80, z: 20, tx: 0, ty: 80, tz: 20, think: 0 }; for (let i = 0; i < BIRDN; i++) birds.fx.setXYZW(i, 0, 0, 0, i * .37);
function drawBirds(dt, t) {
  FLOCK.think -= dt; if (FLOCK.think < 0) { FLOCK.think = 3; let best = 1.2; for (let a = 0; a < 24; a++) for (const [r, y] of [[84, 62], [66, 84], [48, 100], [32, 118]]) { const [x, z] = pol(a * 15, r); airAt(x, y, z, WA); const v = WA.lift - Math.hypot(x - FLOCK.x, z - FLOCK.z) * .004; if (v > best) { best = v; FLOCK.tx = x; FLOCK.ty = y; FLOCK.tz = z; } } for (const p of PL) if (p[3] > .6 && p[4] > 26 && Math.hypot(p[0] - P.x, p[2] - P.z) < 110) { const v = p[4] * .12; if (v > best) { best = v; const l = p[5] * p[4] * .7 * SKY.u; FLOCK.tx = p[0] + SKY.dx * l; FLOCK.ty = p[1] + p[4] * .72; FLOCK.tz = p[2] + SKY.dz * l; } } }
  const k = 1 - Math.exp(-dt * .22); FLOCK.x += (FLOCK.tx - FLOCK.x) * k; FLOCK.y += (FLOCK.ty - FLOCK.y) * k; FLOCK.z += (FLOCK.tz - FLOCK.z) * k; const s = SKY.rain > .2 ? .001 : 1; FLOCK.s = damp(FLOCK.s || 0, s, 1, dt);
  for (let i = 0; i < BIRDN; i++) { const h = hash2(i, 7), r = 7 + h * 9, w = (.42 + h * .2) * (i % 4 === 3 ? -1 : 1), a = t * w + i * 1.7, x = FLOCK.x + Math.cos(a) * r, z = FLOCK.z + Math.sin(a) * r, y = Math.max(FLOCK.y + Math.sin(t * .3 + i * 2) * 5 + h * 6, groundAt(x, z) + 4); E3.set(0, Math.atan2(Math.sin(a) * w, -Math.cos(a) * w), Math.sign(w) * .42); Q4.setFromEuler(E3); setInst(birds, i, x, y, z, Q4, FLOCK.s * (1.7 + h * .8)); } birds.instanceMatrix.needsUpdate = true;
}

/* the banner on the lamp house: the wind at the summit, readable from the beach */
const banner = (() => {
  const n = 30, p = [], c = [], ix = [], r = lin(INK.red), w = lin(INK.paper); for (let i = 0; i <= n; i++) { p.push(i / n, 0, 0, i / n, 1, 0); const k = Math.floor(i / 3) % 2 ? w : r; c.push(...k, ...k); if (i) { const q = i * 2; ix.push(q - 2, q, q - 1, q, q + 1, q - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;uniform vec3 uWind;varying float vS;').replace('#include <begin_vertex>', `float t=position.x,L=15.,k=clamp(uWind.z/8.,.35,1.2),wv=sin(t*9.-uTime*(5.+k*4.));vec3 transformed=vec3(uWind.x*t*L*(.6+.4*k),position.y*(1.7-t*1.2)-t*t*(1.25-k)*7.+wv*.35*t,uWind.y*t*L*(.6+.4*k));transformed.xz+=vec2(-uWind.y,uWind.x)*wv*1.1*t;vS=wv*t;`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS;uniform float uDusk;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=(.82+vS*.2)*mix(1.,.6,uDusk);'); };
  const b = new THREE.Mesh(g, m); b.position.set(LAMP.x, LAMP.top - 1.9, LAMP.z); b.frustumCulled = false; scene.add(b); return b;
})();
