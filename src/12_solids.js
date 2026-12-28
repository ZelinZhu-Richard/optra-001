/* ---------- solid things and touching them ----------
   Everything hard is a bag of triangles in the same grid as the ground: one closest-point
   routine serves standing, climbing, rolling and the camera. */
const INK = {
  paper: 0xf6f1e7, cream: 0xf0e2c2, bone: 0xe4d7bd, coral: 0xe4785f, rose: 0xd95d6e, brick: 0xb84a3e, plum: 0x6d3c5e, teal: 0x2f938c, sea: 0x1d7391, indigo: 0x2a4272,
  gold: 0xf0b93a, straw: 0xe3bf62, moss: 0x86ad54, leaf: 0x4b9461, pine: 0x2c6b58, slate: 0x66788a, card: 0xc79a6b, kraft: 0xb98a58, char: 0x2b2523, red: 0xdc3f2c, sky: 0x9ed7de, lilac: 0xb9a7cf, white: 0xffffff
};
const SX = [], SG = [], SFlag = [], SNX = [], SNY = [], SNZ = [], SLO = [], SHI = [];
const solidCells = Array.from({ length: N * N }, () => null);
const groupOn = [1];
const newGroup = () => { groupOn.push(1); return groupOn.length - 1; };
function addSolid(a, b, c, group = 0, oneWay = 0, bed = false, dynamic = false) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-7) return;
  const s = SG.length; appendFace(SX, a, b, c); SG.push(group); SFlag.push(oneWay); SNX.push(nx / l); SNY.push(ny / l); SNZ.push(nz / l);
  SLO.push(Math.min(a[1], b[1], c[1])); SHI.push(Math.max(a[1], b[1], c[1]));
  if(dynamic)return s;
  if(Math.min(a[0],b[0],c[0])>HALF||Math.max(a[0],b[0],c[0])<-HALF||
     Math.min(a[2],b[2],c[2])>HALF||Math.max(a[2],b[2],c[2])<-HALF){
    indexReef(s,Math.min(a[0],b[0],c[0]),Math.max(a[0],b[0],c[0]),Math.min(a[2],b[2],c[2]),Math.max(a[2],b[2],c[2]),bed);
    return;
  }
  const i0 = clamp(Math.floor((Math.min(a[0], b[0], c[0]) + HALF) / CELL), 0, N - 1), i1 = clamp(Math.floor((Math.max(a[0], b[0], c[0]) + HALF) / CELL), 0, N - 1);
  const j0 = clamp(Math.floor((Math.min(a[2], b[2], c[2]) + HALF) / CELL), 0, N - 1), j1 = clamp(Math.floor((Math.max(a[2], b[2], c[2]) + HALF) / CELL), 0, N - 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) (solidCells[j * N + i] || (solidCells[j * N + i] = [])).push(s);
}

/* closest point on triangle (Ericson), result in CP */
let cpx = 0, cpy = 0, cpz = 0;
function closest(px, py, pz, ax, ay, az, bx, by, bz, cx, cy, cz) {
  const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az, apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
  if (d1 <= 0 && d2 <= 0) { cpx = ax; cpy = ay; cpz = az; return; }
  const bpx = px - bx, bpy = py - by, bpz = pz - bz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
  if (d3 >= 0 && d4 <= d3) { cpx = bx; cpy = by; cpz = bz; return; }
  const vc = d1 * d4 - d3 * d2;
  if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); cpx = ax + abx * v; cpy = ay + aby * v; cpz = az + abz * v; return; }
  const qx = px - cx, qy = py - cy, qz = pz - cz, d5 = abx * qx + aby * qy + abz * qz, d6 = acx * qx + acy * qy + acz * qz;
  if (d6 >= 0 && d5 <= d6) { cpx = cx; cpy = cy; cpz = cz; return; }
  const vb = d5 * d2 - d1 * d6;
  if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); cpx = ax + acx * w; cpy = ay + acy * w; cpz = az + acz * w; return; }
  const va = d3 * d6 - d5 * d4;
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); cpx = bx + (cx - bx) * w; cpy = by + (cy - by) * w; cpz = bz + (cz - bz) * w; return; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; cpx = ax + abx * v + acx * w; cpy = ay + aby * v + acy * w; cpz = az + abz * v + acz * w;
}

const cand = new Int32Array(4096); let nCand = 0, skipOneWay = false;
function gather(x, y, z, r) {
  nCand = 0; const m = r + CELL * .45;
  const edge=Math.max(Math.abs(x),Math.abs(z));
  if(movingShoal&&(airborneShoal||z+r>331&&x-r<18))movingShoal(x,y,z,r);
  if(edge+r>=HALF)gatherReef(x,y,z,r);
  if(edge-m>HALF)return;
  const i0 = clamp(Math.floor((x - m + HALF) / CELL), 0, N - 1), i1 = clamp(Math.floor((x + m + HALF) / CELL), 0, N - 1);
  const j0 = clamp(Math.floor((z - m + HALF) / CELL), 0, N - 1), j1 = clamp(Math.floor((z + m + HALF) / CELL), 0, N - 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = (j * N + i) * 2; cand[nCand++] = t; cand[nCand++] = t + 1; }
  const a0 = clamp(Math.floor((x - r + HALF) / CELL), 0, N - 1), a1 = clamp(Math.floor((x + r + HALF) / CELL), 0, N - 1);
  const b0 = clamp(Math.floor((z - r + HALF) / CELL), 0, N - 1), b1 = clamp(Math.floor((z + r + HALF) / CELL), 0, N - 1);
  for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
    const L = solidCells[j * N + i]; if (!L) continue;
    for (let q = 0; q < L.length && nCand < 4090; q++) { const s = L[q]; if (skipOneWay && SFlag[s]) continue; if (groupOn[SG[s]] && SLO[s] <= y + r && SHI[s] >= y - r) cand[nCand++] = -1 - s; }
  }
}
/* nearest surface within R of a point */
const NEAR = { d: 9, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, solid: -1, fy: 1 };
function scan(px, py, pz, R) {
  let best = R * R, hit = false, id = 0, bx = 0, by = 0, bz = 0;
  for (let q = 0; q < nCand; q++) {
    const k = cand[q];
    if (k >= 0) { const a = T_A[k], b = T_B[k], c = T_C[k]; if (py - R > VY[a] && py - R > VY[b] && py - R > VY[c]) continue; closest(px, py, pz, VX[a], VY[a], VZ[a], VX[b], VY[b], VZ[b], VX[c], VY[c], VZ[c]); }
    else {
      const s = -1 - k, o = s * 9;
      if (SFlag[s] && (px - SX[o]) * SNX[s] + (py - SX[o + 1]) * SNY[s] + (pz - SX[o + 2]) * SNZ[s] < 0) continue;
      closest(px, py, pz, SX[o], SX[o + 1], SX[o + 2], SX[o + 3], SX[o + 4], SX[o + 5], SX[o + 6], SX[o + 7], SX[o + 8]);
    }
    const dx = px - cpx, dy = py - cpy, dz = pz - cpz, d = dx * dx + dy * dy + dz * dz;
    if (d < best) { best = d; hit = true; id = k; bx = cpx; by = cpy; bz = cpz; }
  }
  if (!hit) { NEAR.d = 9; return false; }
  const d = Math.sqrt(best); NEAR.d = d; NEAR.x = bx; NEAR.y = by; NEAR.z = bz; NEAR.solid = id < 0 ? SG[-1 - id] : -1;
  const fx = id >= 0 ? T_NX[id] : SNX[-1 - id], fy = id >= 0 ? T_NY[id] : SNY[-1 - id], fz = id >= 0 ? T_NZ[id] : SNZ[-1 - id];
  if (d > 1e-4) { NEAR.nx = (px - bx) / d; NEAR.ny = (py - by) / d; NEAR.nz = (pz - bz) / d; } else { NEAR.nx = fx; NEAR.ny = fy; NEAR.nz = fz; }
  NEAR.fy = Math.abs(fy); return true;
}
const nearSurface = (x, y, z, R) => { gather(x, y, z, R); return scan(x, y, z, R); };

/* Push a ball out of everything it touches; note the flattest and steepest contacts. */
const TOUCH = { any: false, gy: -2, gx: 0, gz: 0, wall: false, wx: 0, wy: 0, wz: 0, solid: -1 };
function pushOut(p, r) {
  const T = TOUCH; T.any = false; T.gy = -2; T.wall = false; T.solid = -1; let wBest = 2;
  gather(p.x, p.y, p.z, r + .25);
  for (let it = 0; it < 7; it++) {
    if (!scan(p.x, p.y, p.z, r)) break;
    const push = r - NEAR.d + .0004; p.x += NEAR.nx * push; p.y += NEAR.ny * push; p.z += NEAR.nz * push; T.any = true;
    if (NEAR.ny > T.gy) { T.gy = NEAR.ny; T.gx = NEAR.nx; T.gz = NEAR.nz; T.solid = NEAR.solid; }
    const a = Math.abs(NEAR.ny); if (a < .62 && a < wBest) { wBest = a; T.wall = true; T.wx = NEAR.nx; T.wy = NEAR.ny; T.wz = NEAR.nz; }
  }
  return T.any;
}

/* First hit along a ray, or max. */
const RAY = { nx: 0, ny: 1, nz: 0, solid: -1 };
function rayTri(ox, oy, oz, dx, dy, dz, ax, ay, az, bx, by, bz, cx, cy, cz) {
  const ex = bx - ax, ey = by - ay, ez = bz - az, fx = cx - ax, fy = cy - ay, fz = cz - az;
  const px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz;
  if (Math.abs(det) < 1e-9) return -1; const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az;
  const u = (tx * px + ty * py + tz * pz) * inv; if (u < -1e-6 || u > 1.000001) return -1;
  const qx = ty * ez - tz * ey, qy = tz * ex - tx * ez, qz = tx * ey - ty * ex, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < -1e-6 || u + v > 1.000001) return -1;
  return (fx * qx + fy * qy + fz * qz) * inv;
}
function rayHit(ox, oy, oz, dx, dy, dz, max) {
  RAY.solid = -1;
  for (let s0 = 0; s0 < max; s0 += 6) {
    const s1 = Math.min(max, s0 + 6), m = (s0 + s1) / 2; let best = s1 + 1e-6, id = null;
    gather(ox + dx * m, oy + dy * m, oz + dz * m, (s1 - s0) / 2 + .1);
    for (let q = 0; q < nCand; q++) {
      const k = cand[q]; let t;
      if (k >= 0) { const a = T_A[k], b = T_B[k], c = T_C[k]; t = rayTri(ox, oy, oz, dx, dy, dz, VX[a], VY[a], VZ[a], VX[b], VY[b], VZ[b], VX[c], VY[c], VZ[c]); }
      else { const s = -1 - k, o = s * 9; if (SFlag[s] && dy > 0) continue; t = rayTri(ox, oy, oz, dx, dy, dz, SX[o], SX[o + 1], SX[o + 2], SX[o + 3], SX[o + 4], SX[o + 5], SX[o + 6], SX[o + 7], SX[o + 8]); }
      if (t > 0 && t < best) { best = t; id = k; }
    }
    if (id !== null) {
      if (id >= 0) { RAY.nx = T_NX[id]; RAY.ny = T_NY[id]; RAY.nz = T_NZ[id]; } else { const s = -1 - id; RAY.nx = SNX[s]; RAY.ny = SNY[s]; RAY.nz = SNZ[s]; RAY.solid = SG[s]; }
      if (RAY.nx * dx + RAY.ny * dy + RAY.nz * dz > 0) { RAY.nx *= -1; RAY.ny *= -1; RAY.nz *= -1; }
      return best;
    }
  }
  return max;
}
const clearLine = (ax, ay, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz); return rayHit(ax, ay, az, dx / l, dy / l, dz / l, l) >= l - .3; };

/* ---------- paper engineering ----------
   A Sheet collects folded triangles for drawing; unless marked ghost they are solid too. */
class Sheet {
  constructor(solid = true) { this.p = []; this.c = []; this.h = []; // h: which edges are not real folds
    this.solid = solid; this.group = 0; this.m = null; }
  at(x, y, z, yaw = 0, pitch = 0, roll = 0) { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll); this.m = [x, y, z, a, b, c, d, e, f]; return this; }
  T(v) { if (!this.m) return v; const [x, y, z, a, b, c, d, e, f] = this.m; let px = v[0] * e - v[1] * f, py = v[0] * f + v[1] * e, pz = v[2]; const qy = py * c - pz * d, qz = py * d + pz * c; return [x + px * a + qz * b, y + qy, z - px * b + qz * a]; }
  tri(a, b, c, col, hide = 0) { a = this.T(a); b = this.T(b); c = this.T(c); appendFace(this.p, a, b, c); this.c.push(col); this.h.push(hide); if (this.solid) addSolid(a, b, c, this.group); return this; }
  quad(a, b, c, d, col) { this.tri(a, b, c, col, 2); return this.tri(a, c, d, col, 4); }
  box(cx, cy, cz, sx, sy, sz, col, top = col) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], top); this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); return this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col);
  }
  /* pleated ring between two radii; alternate folds sit in and out by `pleat` */
  ring(n, r0, y0, r1, y1, col, col2 = col, pleat = 0) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, b = (i + .5) / n * TAU, c = (i + 1) / n * TAU, P = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r];
      const q0 = r0 * (1 - pleat), q1 = r1 * (1 - pleat);
      this.quad(P(a, r0, y0), P(a, r1, y1), P(b, q1, y1), P(b, q0, y0), col); this.quad(P(b, q0, y0), P(b, q1, y1), P(c, r1, y1), P(c, r0, y0), col2);
    } return this;
  }
  disc(n, r, y, col, up = 1) { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, A = [Math.cos(a) * r, y, Math.sin(a) * r], B = [Math.cos(b) * r, y, Math.sin(b) * r]; up > 0 ? this.tri([0, y, 0], B, A, col) : this.tri([0, y, 0], A, B, col); } return this; }
  /* flat outline [u,v] pulled to a thickness along z */
  slab(poly, th, col, side = col) {
    const h = th / 2, n = poly.length, far = (i, j) => { const d = Math.abs(i - j); return d === 1 || d === n - 1 ? 0 : 1; };
    for (const [a, b, c] of earClip(poly)) { const A = poly[a], B = poly[b], C = poly[c]; this.tri([A[0], A[1], h], [B[0], B[1], h], [C[0], C[1], h], col, far(b, c) | far(c, a) << 1 | far(a, b) << 2); this.tri([A[0], A[1], -h], [C[0], C[1], -h], [B[0], B[1], -h], col, far(b, c) | far(a, b) << 1 | far(c, a) << 2); }
    for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length]; this.quad([A[0], A[1], -h], [B[0], B[1], -h], [B[0], B[1], h], [A[0], A[1], h], side); } return this;
  }
  /* thick triangle in space */
  plate(a, b, c, th, col, col2 = col) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) / (th / 2); n = n.map(q => q / l);
    const P = (p, s) => [p[0] + n[0] * s, p[1] + n[1] * s, p[2] + n[2] * s]; this.tri(P(a, 1), P(b, 1), P(c, 1), col); this.tri(P(a, -1), P(c, -1), P(b, -1), col2);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) this.quad(P(p, -1), P(q, -1), P(q, 1), P(p, 1), col2); return this;
  }
  /* crumpled lump */
  lump(r, squash, seed, col, col2 = col) {
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v, i) => { const l = Math.hypot(...v), k = r * (.78 + hash2(seed, i) * .44) / l; return [v[0] * k, v[1] * k * squash, v[2] * k]; });
    [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].forEach(([a, b, c], i) => this.tri(V[a], V[b], V[c], i % 3 ? col : col2)); return this;
  }
}
// Paper and collision use the same packed XYZ triples. Avoid building
// an iterator and a temporary argument array for every face.
function appendFace(points, a, b, c) {
  if (a.length === 3 && b.length === 3 && c.length === 3)
    points.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  else points.push(...a, ...b, ...c);
}
function earClip(poly) {
  let idx = poly.map((_, i) => i); const out = []; let A = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; A += p[0] * q[1] - q[0] * p[1]; } if (A < 0) idx.reverse();
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; idx.length > 3 && guard < 400; guard++) for (let i = 0; i < idx.length; i++) {
    const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length], a = poly[ia], b = poly[ib], c = poly[ic]; if (cr(a, b, c) <= 1e-9) continue;
    if (idx.some(k => k !== ia && k !== ib && k !== ic && cr(a, b, poly[k]) >= 0 && cr(b, c, poly[k]) >= 0 && cr(c, a, poly[k]) >= 0)) continue;
    out.push([ia, ib, ic]); idx.splice(i, 1); break;
  } out.push(idx.slice()); return out;
}
