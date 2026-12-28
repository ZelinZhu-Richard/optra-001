/* ---------- the island: one folded sheet ----------
   The ground is a grid of vertices nudged so that folds sit on cliff edges. The same
   triangles are drawn, stood on, climbed and burned, so nothing can disagree about
   where the ground is. x runs east, z runs south, y is up, metres throughout. */
const N = 150, CELL = 3.2, HALF = N * CELL / 2, NV = N + 1;
const MX = 0, MZ = -45;                       // the axis of Mount Quire
const pol = (deg, r) => [MX + r * Math.cos(deg * DEG), MZ + r * Math.sin(deg * DEG)];

/* Radii at 16 compass points, starting east and turning through south, west, north. */
const COAST = [196, 190, 182, 190, 206, 196, 180, 172, 176, 180, 180, 178, 174, 182, 190, 195];
const TIERS = [
  { y: 34, w: 4.2, r: [102, 99, 90, 82, 78, 84, 95, 107, 113, 107, 96, 80, 66, 74, 90, 100] },
  { y: 60, w: 4.6, r: [97, 90, 75, 65, 61, 64, 72, 82, 86, 79, 70, 60, 57, 62, 72, 93] },
  { y: 84, w: 4.4, r: [46, 46, 47, 47, 46, 48, 52, 56, 58, 54, 49, 46, 45, 46, 46, 46] },
  { y: 104, w: 4.2, r: [31, 32, 33, 33, 32, 33, 34, 34, 34, 33, 32, 32, 32, 32, 32, 31] },
  { y: 118, w: 3.8, r: [17, 18, 18, 18, 18, 18, 18, 18, 18, 18, 17, 17, 17, 17, 17, 17] }];
const ringAt = (tab, phi) => {
  let u = phi / TAU * 16; u -= Math.floor(u / 16) * 16;
  const i = Math.floor(u), f = u - i;
  const a = tab[(i + 15) & 15], b = tab[i & 15], c = tab[(i + 1) & 15], d = tab[(i + 2) & 15];
  return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
};

/* The Long Fold: the one route that needs no climbing. [x, z, y, half width] */
const LOWPATH = [[0, 190, 2.4, 3], [14, 164, 5, 3], [34, 140, 8.5, 3], [58, 114, 12.6, 3], [72, 95, 15.2, 3], [78, 89, 15.6, 3]];
const MIDPATH = [[92.6, 79.1, 15.6, 3], [105, 71, 15, 3], [124, 58, 14, 3], [142, 34, 12.5, 3], [151, 4, 11, 3], [150, -20, 9.6, 3], [149, -32, 8.05, 3], [146, -46, 9.8, 3], [134, -66, 12, 3], [118, -80, 14, 3], [103, -88.8, 14.6, 3]];
const HIGHPATH = [[337, 113, 14.6], [328, 106, 17.5], [315, 99, 22.8], [304, 91, 28], [295, 83, 32.4], [288.5, 74.5, 35], [294, 69.5, 36], [304, 74, 39.6], [315, 80, 45], [325, 88, 51.2], [334, 94, 57], [341, 91, 60.4], [345, 84, 60.8], [338, 75, 60.6], [327, 65, 60.8], [313, 57, 61], [298, 52.5, 61.5], [283, 51, 62],
  [257, 51, 62], [243, 54, 62.5], [229, 59, 65], [214, 62.5, 70], [200, 61.4, 75.5], [186, 62.8, 81], [174, 62, 84.2], [165, 54, 84.6], [150, 45, 84.8], [125, 41, 85], [100, 40, 85.4], [75, 40, 86.5], [55, 40, 90], [35, 39.8, 94.5], [15, 39, 99], [356, 38, 102.8], [342, 33, 104.5], [328, 27, 104.8], [310, 24.6, 106.5], [288, 24, 110], [264, 23.5, 113.6], [242, 21.5, 117], [226, 13, 118.3]
].map(([d, r, y]) => [...pol(d, r), y, 4]);
const RAVINE = [[56, 34, 10], [70, 61, 7.5], [85.3, 84, 4.5], [100, 108, 2], [116, 134, .2], [130, 158, -1.5], [142, 182, -3]];
const RIVER = [[122, -44, 13.2], [134, -38, 11.7], [149, -32, 8.6], [168, -34, 5], [186, -24, 1.5], [203, -16, 0]];
const TARN = { x: 70, z: -45, r: 18.2, y: 58 }, POOL = { x: 113, z: -45, r: 11.5, y: 13.2 };
const FEN = { x: -86, z: 104, r: 40 }, FENPOOLS = [[-97, 94, 9], [-78, 117, 11], [-106, 118, 7], [-69, 95, 6]], FENY = 1.35;
const SPINDLE = { x: -197, z: 30 }, SPR = [23, 15.6, 8.4], FLUE = { x: -4, z0: -92, hw: 4.7 };
const MOUNDS = [[-20, 124, 32, 7], [-34, 62, 30, 7], [36, 104, 22, 4], [150, 82, 34, 6], [-120, -96, 34, 7], [60, -148, 30, 6], [-128, 48, 30, 6]];
const PADS = [ // level ground under things: x, z, y, radius
  [0, 42, 18.5, 11], [-58, 79, 16, 9], [128, 86, 15, 10], [-66, -140, 7, 11], [104, -136, 9, 11]];

const nearOut = { d: 1e9, y: 0, w: 0, s: 0, i: 0 };
const nearest = (path, x, z) => {
  let best = 1e9, s = 0; const o = nearOut;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    const t = sat(((x - a[0]) * dx + (z - a[1]) * dz) / L2), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; o.y = lerp(a[2], b[2], t); o.w = a[3] === undefined ? 0 : lerp(a[3], b[3], t); o.s = s + Math.sqrt(L2) * t; o.i = i + t; }
    s += Math.sqrt(L2);
  }
  o.d = Math.sqrt(best); return o;
};
const tierR = (k, x, z, phi) => ringAt(TIERS[k].r, phi) + (vnoise(x * .07 + k * 9, z * .07) - .5) * 5 + (vnoise(x * .19, z * .19 + k * 7) - .5) * 1.8;

function heightAt0(x, z) {
  /* shore and foothills */
  const s = ringAt(COAST, Math.atan2(z, x)) + (fbm(x * .022 + 3, z * .022) - .5) * 26 - Math.hypot(x, z);
  let h = s < 0 ? -13.5 * ss(0, -72, s) : 1.7 * ss(0, 15, s) + 4 * ss(10, 36, s) + 8.3 * ss(30, 78, s);
  const inland = ss(6, 50, s);
  h += (fbm(x * .03, z * .03) - .5) * 7 * inland + (vnoise(x * .16, z * .16) - .5) * .9 * inland;
  for (const m of MOUNDS) { const d = Math.hypot(x - m[0], z - m[1]) / m[2]; if (d < 1) { const q = 1 - d * d; h += m[3] * q * q * (3 - 2 * q); } }
  const fd = Math.hypot(x - FEN.x, z - FEN.z);
  if (fd < FEN.r + 22) h = lerp(1.75 + (vnoise(x * .3, z * .3) - .5) * .5, h, ss(FEN.r - 8, FEN.r + 20, fd));
  for (const p of FENPOOLS) { const d = Math.hypot(x - p[0], z - p[1]); if (d < p[2] + 3) h = Math.min(h, lerp(.1, 1.8, ss(p[2] * .4, p[2] + 2.5, d))); }
  for (const p of PADS) { const d = Math.hypot(x - p[0], z - p[1]); if (d < p[3] + 17) h = lerp(p[2], h, ss(p[3], p[3] + 17, d)); }
  /* the mountain: five stacked sheets */
  const dx = x - MX, dz = z - MZ, r = Math.hypot(dx, dz), phi = Math.atan2(dz, dx);
  if (r < 135) for (let k = 0; k < 5; k++) {
    const T = TIERS[k], t = sat((tierR(k, x, z, phi) - r) / T.w + .5);
    if (t > 0) h = lerp(h, T.y + (fbm(x * .06 + k, z * .06) - .5) * (k < 4 ? 1.8 : .5), t);
  }
  /* the Inkwell and its outlet */
  const td = Math.hypot(x - TARN.x, z - TARN.z);
  if (td < 21) h = Math.min(h, 60.2 - 11.2 * (1 - (td / 20.5) ** 2));
  if (x > 84 && x < 101 && Math.abs(z - TARN.z) < 5) h = Math.min(h, lerp(57.1, 61, ss(1.8, 4.6, Math.abs(z - TARN.z))));
  /* the Long Fold */
  let n = nearest(LOWPATH, x, z); if (n.d < 9) h = lerp(h, n.y, .92 * (1 - ss(n.w, n.w + 5, n.d)));
  n = nearest(MIDPATH, x, z); if (n.d < 9) h = lerp(h, n.y, .92 * (1 - ss(n.w, n.w + 5, n.d)));
  if (r < 125) { n = nearest(HIGHPATH, x, z); if (n.d < 7) h = lerp(h, n.y, 1 - ss(n.w, n.w + 2.6, n.d)); }
  /* cuts */
  n = nearest(RAVINE, x, z); if (n.d < 12 && n.y < h) h = lerp(n.y + (vnoise(x * .3, z * .3) - .5) * .5, h, ss(3.2, 7.2, n.d));
  if (z < FLUE.z0 + 6) {
    const floor = 14.6 - 5 * ss(-104, -146, z), t = Math.max(ss(FLUE.hw, FLUE.hw + 3, Math.abs(x - FLUE.x)), ss(FLUE.z0 - 1.5, FLUE.z0 + 2, z), ss(-128, -150, z));
    if (floor < h) h = lerp(floor, h, t);
  }
  const pd = Math.hypot(x - POOL.x, z - POOL.z);
  if (pd < 17) h = lerp(10.4 + 3.6 * ss(5, 12.5, pd), h, ss(12.5, 17, pd));
  n = nearest(RIVER, x, z); if (n.d < 9 && x > 118) h = lerp(Math.min(h, n.y - (Math.abs(x - 149) < 7 ? .5 : 1.25)), h, ss(2.6, 7.5, n.d));
  if (x > 89 && x < 104 && Math.abs(z - POOL.z) < 7) h = lerp(lerp(14.3, 12.2, ss(98.5, 104, x)), h, Math.max(ss(3.2, 5.4, Math.abs(z - POOL.z)), ss(93.5, 91, x)));
  // A narrow tidal inlet splits the north coast below the crane's folded wing.
  if(z< -117&&z> -181){
    const a=Math.abs(x-(80+Math.sin(z*.128)*2.2+Math.max(-139-z,0)*.34));
    const lip=ss(-117,-128,z)*(1-ss(-165,-181,z));
    h=lerp(h,Math.min(h,-3.6+(vnoise(x*.23,z*.21)-.5)*2.4),lip*(1-ss(4,10.9,a)));
  }
  /* the Spindle */
  const sd = Math.hypot(x - SPINDLE.x, z - SPINDLE.z) + (vnoise(x * .3, z * .3) - .5) * 1.6;
  if (sd < 38) h = Math.max(h, -13.5 + 14.8 * ss(38, 25, sd) + 21 * sat((SPR[0] - sd) / 2.4) + 23 * sat((SPR[1] - sd) / 2.4) + 24 * sat((SPR[2] - sd) / 2.2));
  return h;
}

const VX = new Float32Array(NV * NV), VY = new Float32Array(NV * NV), VZ = new Float32Array(NV * NV);
const T_A = new Int32Array(N * N * 2), T_B = new Int32Array(N * N * 2), T_C = new Int32Array(N * N * 2);
const T_NX = new Float32Array(N * N * 2), T_NY = new Float32Array(N * N * 2), T_NZ = new Float32Array(N * N * 2);

(function foldTheSheet() {
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) {
    const k = j * NV + i, bx = i * CELL - HALF, bz = j * CELL - HALF, edge = i === 0 || j === 0 || i === N || j === N;
    let x = bx, z = bz;
    if (!edge) {
      x += (hash2(i, j) - .5) * CELL * .42; z += (hash2(i + 700, j - 311) - .5) * CELL * .42;
      /* pull vertices onto the lips and feet of cliffs so the fold is crisp */
      const dx = x - MX, dz = z - MZ, r = Math.hypot(dx, dz);
      if (r > 8 && r < 130) {
        const phi = Math.atan2(dz, dx); let best = 9;
        for (let q = 0; q < 5; q++) { const R = tierR(q, x, z, phi), w = TIERS[q].w * .5; for (const e of [R - w, R + w]) if (Math.abs(e - r) < Math.abs(best)) best = e - r; }
        if (Math.abs(best) < CELL * .55) { const m = clamp(best, -CELL * .4, CELL * .4); x += dx / r * m; z += dz / r * m; }
      }
      const px = x - SPINDLE.x, pz = z - SPINDLE.z, pr = Math.hypot(px, pz);
      if (pr < 28 && pr > 2) {
        let best = 9; const wob = (vnoise(x * .3, z * .3) - .5) * 1.6;
        for (const R of SPR) for (const e of [R - wob, R - 2.3 - wob]) if (Math.abs(e - pr) < Math.abs(best)) best = e - pr;
        if (Math.abs(best) < CELL * .55) { const m = clamp(best, -CELL * .4, CELL * .4); x += px / pr * m; z += pz / pr * m; }
      }
      x = clamp(x, bx - CELL * .44, bx + CELL * .44); z = clamp(z, bz - CELL * .44, bz + CELL * .44);
    }
    VX[k] = x; VZ[k] = z;
  }
  /* undo any nudge that would turn a triangle over */
  const area = (a, b, c) => (VX[b] - VX[a]) * (VZ[c] - VZ[a]) - (VX[c] - VX[a]) * (VZ[b] - VZ[a]);
  for (let pass = 0; pass < 6; pass++) {
    let bad = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = j * NV + i, b = a + 1, d = a + NV, c = d + 1, lim = CELL * CELL * .16;
      if (area(a, b, d) < lim || area(b, c, d) < lim || area(a, b, c) < lim || area(a, c, d) < lim) {
        bad++;
        for (const [k, ii, jj] of [[a, i, j], [b, i + 1, j], [c, i + 1, j + 1], [d, i, j + 1]]) { VX[k] = lerp(VX[k], ii * CELL - HALF, .4); VZ[k] = lerp(VZ[k], jj * CELL - HALF, .4); }
      }
    }
    if (!bad) break;
  }
  for (let k = 0; k < NV * NV; k++) {
    const x = VX[k], z = VZ[k];
    let y = heightAt0(x, z);
    // The stack is three flat spools of card. A vertex between two lips
    // used to leave knee-high spikes on the only ledge between the tabs.
    // Finish the folds here so art, climbing contacts and rain still share a mesh.
    const stack = Math.hypot(x - SPINDLE.x, z - SPINDLE.z);
    if (stack < 24) {
      y = stack > 22.5 ? 1.3 : stack > 14.1 ? 22.3 : stack > 7.3 ? 45.3 : 69.3;
    }
    VY[k] = y;
  }
  let t = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * NV + i, b = a + 1, d = a + NV, c = d + 1;
    const q = Math.abs(VY[a] - VY[c]) < Math.abs(VY[b] - VY[d]) ? [a, d, c, a, c, b] : [a, d, b, b, d, c];
    for (let m = 0; m < 6; m += 3, t++) {
      const A = T_A[t] = q[m], B = T_B[t] = q[m + 1], C = T_C[t] = q[m + 2];
      const ux = VX[B] - VX[A], uy = VY[B] - VY[A], uz = VZ[B] - VZ[A], vx = VX[C] - VX[A], vy = VY[C] - VY[A], vz = VZ[C] - VZ[A];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz);
      T_NX[t] = nx / l; T_NY[t] = ny / l; T_NZ[t] = nz / l;
    }
  }
})();

/* Height and triangle under a point. The sheet never overhangs, so there is one answer. */
const inTri = (t, x, z) => {
  const a = T_A[t], b = T_B[t], c = T_C[t], ax = VX[a], az = VZ[a], bx = VX[b], bz = VZ[b], cx = VX[c], cz = VZ[c];
  return (bx - ax) * (z - az) - (x - ax) * (bz - az) <= 1e-4 && (cx - bx) * (z - bz) - (x - bx) * (cz - bz) <= 1e-4 && (ax - cx) * (z - cz) - (x - cx) * (az - cz) <= 1e-4;
};
const NB = [0, 0, -1, 0, 1, 0, 0, -1, 0, 1, -1, -1, 1, -1, -1, 1, 1, 1];
function triAt(x, z) {
  const ci = Math.floor((x + HALF) / CELL), cj = Math.floor((z + HALF) / CELL);
  for (let q = 0; q < 18; q += 2) {
    const i = ci + NB[q], j = cj + NB[q + 1]; if (i < 0 || j < 0 || i >= N || j >= N) continue;
    const t = (j * N + i) * 2; if (inTri(t, x, z)) return t; if (inTri(t + 1, x, z)) return t + 1;
  }
  return -1;
}
function groundAt(x, z) {
  if(Math.abs(x)>HALF||Math.abs(z)>HALF)return reefBed(x,z);
  const t = triAt(x, z); if (t < 0) return -13.5;
  const a = T_A[t]; return VY[a] - (T_NX[t] * (x - VX[a]) + T_NZ[t] * (z - VZ[a])) / T_NY[t];
}
function slopeAt(x,z) {
  if(Math.abs(x)>HALF||Math.abs(z)>HALF){const s=reefFace(x,z);return s<0?1:SNY[s];}
  const t=triAt(x,z);return t<0?1:T_NY[t];
}

/* Water level at a point, or -99 where there is none. */
function waterAt(x, z) {
  if ((Math.abs(x - TARN.x) < TARN.r + 1 && Math.hypot(x - TARN.x, z - TARN.z) < TARN.r + 1) || (x > 84 && x < 95.5 && Math.abs(z - TARN.z) < 3)) return TARN.y;
  if (x >= 95.5 && x < 99 && Math.abs(z - TARN.z) < 2.6) return TARN.y - .35; // the lip of the falls
  if (Math.abs(x - POOL.x) < POOL.r + 1 && Math.hypot(x - POOL.x, z - POOL.z) < POOL.r + 1) return POOL.y;
  if (x > 118 && x < 206) { const n = nearest(RIVER, x, z); if (n.d < 5) return Math.max(0, n.y); }
  if (x < -58 && x > -118 && z > 80 && z < 132) for (const p of FENPOOLS) if (Math.hypot(x - p[0], z - p[1]) < p[2] + 1.5) return FENY;
  return 0;
}
function flowAt(x, z, o) { // river current, and the pull toward the falls
  o.x = o.z = 0; if (x > 80 && x < 99 && Math.abs(z - TARN.z) < 3.4) o.x = 1 + (x - 80) * .12;
  if (x > 118 && x < 206) { const n = nearest(RIVER, x, z); if (n.d < 5) { const i = Math.min(RIVER.length - 2, Math.floor(n.i)), a = RIVER[i], b = RIVER[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); o.x = (b[0] - a[0]) / l * 2.4; o.z = (b[1] - a[1]) / l * 2.4; } }
  return o;
}
