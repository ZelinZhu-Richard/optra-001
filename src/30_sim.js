/* ---------- fire, water and air ----------
   One grid, same cells as the ground. Each cell has fuel, wetness, heat and fire, and
   ten times a second hands heat to its neighbours. Nothing here knows about puzzles. */
const M_NONE = 0, M_SAND = 1, M_TURF = 2, M_STRAW = 3, M_CARD = 4, M_SCRAP = 5, M_BLOT = 6, M_CHALK = 7;
const MATS = [ // fuel seconds, flame strength, heat needed to catch
  [0, 0, 9], [0, 0, 9], [7, .56, 1.9], [9.5, 1, .8], [0, 0, 9], [30, 1.15, .6], [3, .4, 3], [0, 0, 9]];
const NC = N * N, cMat = new Uint8Array(NC), cH = new Float32Array(NC), cNY = new Float32Array(NC), cFuel = new Float32Array(NC), cWet = new Float32Array(NC), cWetMin = new Float32Array(NC), cCover = new Float32Array(NC), cHeat = new Float32Array(NC), cFire = new Float32Array(NC), cHot = new Float32Array(NC), cChar = new Float32Array(NC), cRest = new Float32Array(NC), cConf = new Float32Array(NC), cReach = new Float32Array(NC), cCap = new Float32Array(NC).fill(999), cTree = new Int16Array(NC).fill(-1);
const cellOf = (x, z) => clamp(Math.floor((z + HALF) / CELL), 0, N - 1) * N + clamp(Math.floor((x + HALF) / CELL), 0, N - 1);
const cellX = i => (i % N + .5) * CELL - HALF, cellZ = i => ((i / N | 0) + .5) * CELL - HALF;
(() => {
  // Preserve the original direction and rounding of all eight probes.
  // Opposite angles can have different low bits, so evaluate each once.
  const walls = Array.from({length: 8}, (_, k) => {
    const b = k / 8 * TAU;
    return { x: Math.cos(b) * 7.8, z: Math.sin(b) * 7.8 };
  });
  // Only roofs intersecting this row can shelter one of its cells.
  const roofs = Array.from({length: N}, (_, j) => {
    const z = cellZ(j * N);
    return SHELTER.filter(s => Math.abs(z - s.z) <= s.r);
  });
  const neighbours = [[CELL, 0], [-CELL, 0], [0, CELL], [0, -CELL]];
  for (let i = 0; i < NC; i++) {
    const x = cellX(i), z = cellZ(i), t = i * 2, h = cH[i] = groundAt(x, z), ny = cNY[i] = Math.min(T_NY[t], T_NY[t + 1]), w = waterAt(x, z), r = Math.hypot(x - MX, z - MZ), a = (Math.atan2(z - MZ, x - MX) / DEG + 360) % 360;
    let m = M_TURF, base = 0;
    if (w > h + .12) { m = M_NONE; base = 1; }
    else if (Math.hypot(x - FEN.x, z - FEN.z) < FEN.r && h < 3.4) { m = M_BLOT; base = .85; }
    else if (h < 2.1 && r > 60) m = M_SAND;
    else if (ny < .68) m = M_CARD;
    else if (r < 19) m = M_CHALK;
    else if (Math.abs(x - FLUE.x) < 6.4 && z < -92 && z > -127) m = M_SCRAP;
    else {
      const dry = fbm(x * .034 + 40, z * .034 + 11), west = a > 134 && a < 246 && r > 33 && r < 152;
      if (west ? dry > .24 : dry > .57) m = M_STRAW; if (Math.hypot(x - RINGC.x, z - RINGC.z) < 13) m = M_STRAW; if (Math.hypot(x, z - 176) < 9 || r > 21 && r < 31 && dry < .5) m = M_TURF;
      for (const p of [LOWPATH, MIDPATH, HIGHPATH]) if (nearest(p, x, z).d < 2.1) m = M_CARD;
      if (Math.hypot(x - 0, z - 42) < 5) m = M_CARD;
    }
    if (Math.hypot(x - POST.x, z - POST.z) < 1) m = M_SCRAP; else if (Math.hypot(x - POST.x, z - POST.z - 2.5) < 8.6) m = M_CARD;
    if (h > .8) for (const [q, s] of neighbours) {
      const level = waterAt(x + q, z + s);
      if (level > h - 3 && level > groundAt(x + q, z + s) + .1) {
        base = Math.max(base, .5);
        break;
      }
    }
    if (x > 88 && x < 109 && Math.abs(z - POOL.z) < 8.5 && h < 60) base = 1;
    // Every doorstep has a cleared apron of fireproof path around it.
    // The radius includes the far corner of a cell at the edge of reach.
    if (m!==M_NONE&&MAIL.some(t=>(t.x-x)**2+(t.z-z)**2<(3.36+CELL*.72)**2))m=M_CARD;
    /* walls on opposite sides make a chimney */
    let pairs = 0;
    for (let k = 0; k < 4; k++) {
      const a = walls[k], b = walls[k + 4];
      if (groundAt(x + a.x, z + a.z) > h + 8 && groundAt(x + b.x, z + b.z) > h + 8) pairs++;
    }
    cConf[i] = pairs === 0 ? 0 : pairs === 1 ? .75 : 1; for (const [cx, cz, cr, v, cap] of CONF) if (Math.hypot(x - cx, z - cz) < cr) { cConf[i] = v; cCap[i] = cap; }
    cMat[i] = m; cFuel[i] = MATS[m][0]; cWet[i] = cWetMin[i] = base; cCover[i] = Math.max(cConf[i] * .5, under(x, h + .5, z, roofs[i / N | 0]) ? .97 : 0);
  }
})();
const isTrack = i => cMat[i] === M_CARD && cNY[i] > .8;

/* things on fire that are not cells: rebuilt every tick */
const FIRES = [];
let active = [], simClock = 0, burntCells = 0, firesLit = 0, lastLit = -99;
const flag = new Uint8Array(NC), scorched = new Uint8Array(NC);
const wake = i => { if (!flag[i]) { flag[i] = 1; active.push(i); } };
const heatCell = (i, q) => { if (q <= 0) return; if (cWet[i] > .02) { const u = Math.min(cWet[i], q * .22); cWet[i] -= u; q -= u / .22; if (cWet[i] < cWetMin[i]) cWet[i] = cWetMin[i]; } if (q > 0 && cFire[i] === 0 && cFuel[i] > .4) { cHeat[i] += q; wake(i); } };
const wetCell = (i, q) => { cWet[i] = Math.min(1, cWet[i] + q); if (cWet[i] > .3) { cHeat[i] = 0; if (cFire[i] > 0) { cFire[i] = Math.max(0, cFire[i] - q * 2.2); wake(i); } } };
const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
const windAtCell = i => SKY.u * .62 * (.3 + .7 * ss(-2, 5, cH[i] + 3 - bil(LEE, cellX(i), cellZ(i)))) * (1 - cConf[i] * .8);

function simTick(dt) {
  simClock += dt; const rain = SKY.rain, dry = dt * (.0105 + .0017 * SKY.u) * (1 - rain) * (1 - SKY.cloud * .4);
  for (let i = 0; i < NC; i++) {
    if (rain > .02 && cCover[i] < .9) { cWet[i] = Math.min(1, cWet[i] + rain * (1 - cCover[i]) * dt * .15); if (cFire[i] > 0 || cHeat[i] > 0) wake(i); }
    else if (cWet[i] > cWetMin[i]) cWet[i] = Math.max(cWetMin[i], cWet[i] - dry * (cNY[i] < .68 ? 1.7 : 1));
    if (cChar[i] > 0 && cFire[i] === 0 && cHot[i] < .05) { cRest[i] += dt * (1 + rain); if (cRest[i] > 65) { cChar[i] = Math.max(0, cChar[i] - dt / 45); cFuel[i] = MATS[cMat[i]][0] * (1 - cChar[i]); if (cChar[i] === 0) cRest[i] = 0; } }
  }
  /* cells hand on heat */
  const list = active; active = []; burntCells = 0;
  for (const i of list) flag[i] = 0;
  for (const i of list) {
    const m = MATS[cMat[i]];
    if (cFire[i] > 0) {
      const x = i % N, z = i / N | 0, f = cFire[i], w = windAtCell(i), wx = SKY.dx * w, wz = SKY.dz * w; burntCells++; scorched[i] = 1;
      for (const [dx, dz, l] of D8) {
        const u = x + dx, v = z + dz; if (u < 0 || v < 0 || u >= N || v >= N) continue; const j = v * N + u; if (cFire[j] > 0 || cFuel[j] <= .4) continue;
        const along = (wx * dx + wz * dz) / l, dh = cH[j] - cH[i], s = dh / (l * CELL);
        let q = f * .27 / l * dt * (along > 0 ? 1 + along * .3 : 1 / (1 - along * .5)) * (s > 0 ? 1 + Math.min(1.5, s * 1.3) : 1 / (1 - s * 1.4)); if (dh > 5) q *= Math.exp((5 - dh) / 3); if (dh < -7) q *= .25;
        heatCell(j, q);
      }
      cFuel[i] -= dt * (1 + w * .03); cChar[i] = Math.min(1, cChar[i] + dt / (m[0] * .55)); cRest[i] = 0; cWet[i] = Math.max(cWetMin[i], cWet[i] - dt * .3);
      if (cWet[i] > .45) cFire[i] = Math.max(0, cFire[i] - dt * 1.3); else cFire[i] = Math.min(m[1], cFire[i] + dt * 1.1);
      if (rain > .02 && cCover[i] < .9) cFire[i] = Math.max(0, cFire[i] - dt * rain * (1 - cCover[i]) * 1.5);
      if (cFuel[i] <= 0) { cFuel[i] = 0; cFire[i] = 0; }
    } else if (cHeat[i] > 0) {
      if (cHeat[i] > m[2] && cFuel[i] > .4 && cWet[i] < .3) { cFire[i] = .12; cHeat[i] = 0; if (simClock - lastLit > 14) firesLit++; lastLit = simClock; } else cHeat[i] = Math.max(0, cHeat[i] - dt * (.02 + cHeat[i] * .15));
    }
    cHot[i] += (cFire[i] - cHot[i]) * Math.min(1, dt / (cFire[i] > cHot[i] ? 1.1 : 4.6)); if (cHot[i] < .01) cHot[i] = 0;
    if (cFire[i] > 0 || cHeat[i] > 0 || cHot[i] > 0) wake(i);
  }
  /* everything else that burns, by the same arithmetic */
  const was = FIRES.splice(0); for (const o of PLANTS) burnThing(o, was, dt); for (const o of THINGS) burnThing(o, was, dt); burnThing(LAMPWICK, was, dt); for (const r of ROPES) burnRope(r, was, dt);
  if (P.match > 0) FIRES.push({ x: P.hx, y: P.hy, z: P.hz, r: .5, k: 1.15, hand: 1 }); if (P.burning > 0) FIRES.push({ x: P.x, y: P.y + .8, z: P.z, r: .5, k: .9, me: 1 });
  for (const f of FIRES) {
    // A hand-held flame can always touch nearby paper, the wick or a
    // lantern, but it reaches the grass only when Tuck lowers it.
    if (f.hand && (IN.pitch > -.52 || P.state !== 'ground')) continue;
    const i = cellOf(f.x, f.z), up = f.y - cH[i]; if (up < 3 + f.r) heatCell(i, f.k * dt * (up < 2 ? 1.05 : .4)); if (f.r > 1 && up < 8) for (const [dx, dz] of D8) { const j = i + dz * N + dx; if (j >= 0 && j < NC) heatCell(j, f.k * dt * .16); } }
  buildPlumes();
}

/* One object, plant or wick: soak, dry, warm, catch, burn. */
function burnThing(o, fires, dt) {
  if (o.gone) { if (o.regrow) o.regrow(dt); return; }
  const i = cellOf(o.x, o.z), low = o.base !== undefined ? o.base : cH[i], up = o.y - low, r = o.h || o.r;
  const wl = o.moves ? waterAt(o.x, o.z) : -99, sunk = wl > o.y - o.r * .3 && wl > cH[i] - .05;
  if (sunk) o.wet = Math.min(1, o.wet + dt * 1.6); else if (SKY.rain > .02 && !o.dry && !under(o.x, o.y + (o.kind === 'tree' ? 3 : .3), o.z)) o.wet = Math.min(1, o.wet + SKY.rain * dt * .13); else o.wet = Math.max(0, o.wet - dt * (.013 + .002 * SKY.u));
  let q = cFire[i] * (up < 2.6 ? 1.5 : Math.max(0, 1.5 - (up - 2.6) * .17));
  for (const f of fires) { if (f.o === o) continue; const dx = f.x - o.x, dz = f.z - o.z, dy = f.y - o.y, reach = f.r + o.r + .85; if (dx * dx + dz * dz < reach * reach && Math.abs(dy) < reach + (o.kind === 'tree' ? 3.4 : 0)) q += f.k * 1.25; }
  if (o.wet > .5 && cFire[i] > 0 && up < 2) { wetCell(i, dt * 1.6 * o.wet); for (const [dx, dz] of D8) { const j = i + dz * N + dx; if (j >= 0 && j < NC) wetCell(j, dt * .5 * o.wet); } o.wet = Math.max(.1, o.wet - dt * .22); }
  if (q > 0 && o.wet > 0) { const u = Math.min(o.wet, q * dt * .5); o.wet -= u; q -= u / dt / .5; }
  if (o.burning > 0) {
    if (!o.endless) o.fuel -= dt; o.burning = o.wet > .4 ? o.burning - dt * 1.6 : Math.min(1, o.burning + dt * 1.4);
    if (o.burning <= 0) { o.burning = 0; o.heat = 0; if (o.onOut) o.onOut(); }
    else FIRES.push({ x: o.x, y: o.y, z: o.z, r: r * (o.kind === 'tree' ? .55 : .8), k: (o.k || 1) * o.burning, o });
    if (o.fuel <= 0 && !o.endless) { o.burning = 0; o.gone = 1; o.goneT = 0; if (o.onAsh) o.onAsh(); }
  } else if (o.fuel > 0) { o.heat = Math.max(0, o.heat + q * dt - dt * .12); if (o.heat > o.ign && o.wet < .35) { o.burning = .1; o.heat = 0; if (simClock - lastLit > 14) firesLit++; lastLit = simClock; if (o.onLit) o.onLit(); } }
  o.hot += ((o.burning || 0) - o.hot) * Math.min(1, dt / (o.burning > o.hot ? .8 : 3));
}
for (const o of PLANTS) {
  o.k = o.kind === 'tree' ? 1.1 : 1;
  o.onAsh = () => { groupOn[o.group] = 0; o.grow = 0; };
  o.regrow = dt => { o.goneT += dt * (1 + SKY.rain); o.hot *= 1 - dt * .3; if (o.goneT > (o.kind === 'tree' ? 110 : 200) && Math.hypot(P.x - o.x, P.z - o.z) > 9 && cFire[cellOf(o.x, o.z)] === 0) { o.grow = Math.min(1, o.grow + dt / 12); if (o.grow === 1) { o.gone = 0; o.fuel = o.fuel0; o.heat = 0; groupOn[o.group] = 1; } } else o.grow = 0; };
}
const LAMPWICK = { kind: 'lamp', x: LAMP.x, y: LAMP.y, z: LAMP.z, r: 1.5, fuel: 1, endless: 1, ign: .55, heat: 0, wet: 0, burning: 0, hot: 0, k: 2, base: LAMP.y - 2 };

/* ---------- rising air ----------
   Every hot cell is a leaning column. Bigger fires reach higher; walls close by keep a
   column narrow and straight and roughly double its reach. */
const PB = 16, PN = Math.ceil(2 * HALF / PB), plumeBins = Array.from({ length: PN * PN }, () => []); let binsUsed = [];
const PL = []; // x,z,y,strength,reach,lean,radius
function addPlume(x, y, z, k, reach, lean, rad) { const b = clamp(Math.floor((z + HALF) / PB), 0, PN - 1) * PN + clamp(Math.floor((x + HALF) / PB), 0, PN - 1); if (!plumeBins[b].length) binsUsed.push(b); plumeBins[b].push(PL.length); PL.push([x, y, z, k, reach, lean, rad]); }
function buildPlumes() {
  for (const b of binsUsed) plumeBins[b].length = 0; binsUsed = []; PL.length = 0;
  for (const i of active) {
    if (cHot[i] < .05) continue; const x = i % N, z = i / N | 0; let s = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = x + a, v = z + b; if (u >= 0 && v >= 0 && u < N && v < N) s += cHot[v * N + u]; }
    const c = cConf[i], H = Math.min(cCap[i], (12 + 7.2 * Math.sqrt(s)) * (1 + 1.7 * c)); cReach[i] += (H - cReach[i]) * .12; addPlume(cellX(i), cH[i], cellZ(i), cHot[i], Math.max(8, cReach[i]), .066 * (1 - .85 * c), 2.9);
  }
  for (const o of [...PLANTS, ...THINGS, LAMPWICK]) if (o.hot > .08 && !(o.held)) addPlume(o.x, o.y - .5, o.z, o.hot * (o.pl || .8), (o.kind === 'lamp' ? 40 : o.kind === 'tree' ? 26 : 13 + 3 * o.r), .06, o.kind === 'tree' ? 3.2 : 1.8);
}
function airAt(x, y, z, o,sky=SKY,shadow=LEE) {
  const g = groundAt(x, z), lee = bil(shadow, x, z), ex = .22 + .78 * ss(-1, 7, y - lee), U = sky.u, low = .5 + .5 * sat((y - Math.max(0, g)) / 9), hi = 1 + .18 * sat(y / 110);
  o.x = sky.dx * U * ex * low * hi; o.z = sky.dz * U * ex * low * hi; o.expo = ex;
  const slope = clamp(bil(GRX, x, z) * sky.dx + bil(GRZ, x, z) * sky.dz, -.6, 1.05), over = y - bil(SMOOTH, x, z);
  o.lift = U * slope * (slope > 0 ? .45 * ex : .3) * Math.exp(-Math.max(0, over) / 25); o.hot = 0;
  if (PL.length) {
    const bi = Math.floor((x + HALF) / PB), bj = Math.floor((z + HALF) / PB); let S = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
      const u = bi + a, v = bj + b; if (u < 0 || v < 0 || u >= PN || v >= PN) continue; const L = plumeBins[v * PN + u];
      for (let q = 0; q < L.length; q++) {
        const p = PL[L[q]], hy = y - p[1]; if (hy < -1.5 || hy > p[4]) continue; const l = p[5] * hy * U, dx = x - p[0] - sky.dx * l, dz = z - p[2] - sky.dz * l, rr = p[6] + .13 * hy, d = (dx * dx + dz * dz) / (rr * rr); if (d > 5) continue;
        const t = hy / p[4]; S += p[3] * Math.exp(-d) * sat((hy + 1.5) / 2.2) * (1 - t * t * t);
      }
    }
    o.hot = 13.5 * (1 - Math.exp(-S * .8));
  }
  // Keep the buoyancy of actual flames separate from grates and organ pipes.
  o.fire=o.hot;
  // On the north face the hot air banks against the two broken planks.
  // It must escape by the open side of the cleft. This also bends the
  // course of ash, leaves and the loose letter before they hit a plank.
  if(o.fire>1.2&&y>36&&y<68&&z>-107&&z<-91&&Math.abs(x-FLUE.x)<8.21){
    const strength=ss(1.2,7.3,o.fire)*ss(36,48,y)*(1-ss(63.6,68,y))
     *ss(-107,-100,z)*(1-ss(6.58,8.21,Math.abs(x-FLUE.x)));
    o.x=lerp(o.x,clamp((FLUE.x-x)*1.51,-9.42,9.42),strength);
    o.z=lerp(o.z,clamp((-101.16-z)*3.07,-13.6,3.16),strength);
  }
  liftByVent(x,y,z,o);if(x<-285)rookWind(x,y,z,o);
  if((z>330||airborneShoal)&&nearFinch(x,z)){paperWind(x,y,z,o);if(!airborneShoal)bowWind(x,y,z,o);}
  o.silk=0;o.run=-1;
  if(journal.silk&&isAdventure()&&trip.trial<0)silkCurrent(x,y,z,o,journal.silk);
  if(trip.firefly)fanAir(trip.firefly,x,y,z,o);
  o.y = o.lift + o.hot; return o;
}
function wetAt(x,z,contactY){
  if(Math.max(Math.abs(x),Math.abs(z))<=HALF)return cWet[cellOf(x,z)];
  // Spray follows the actual handhold. The bed can be open water below a bridge.
  const surf=1-ss(0,1.53,contactY??groundAt(x,z));
  return Math.max(surf,.063+.574*SKY.rain);
}
const inFalls = (x, y, z) => x > 101.2 && x < 107 && Math.abs(z - POOL.z) < 3.1 && y > 13.6 && y < 57.5;
