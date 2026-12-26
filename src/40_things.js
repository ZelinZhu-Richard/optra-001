/* ---------- things that move ----------
   Each kind is only numbers: size, weight, how fast it falls, how well it floats, how
   long it burns. Behaviour comes from the numbers meeting wind, water, slope and fire. */
const KIND = {
  crumple: { r: .55, m: 1, vt: 7, rho: .2, fuel0: 10, ign: .4, pl: .85, roll: .1, bounce: .35, thro: 1, k: 1 },
  tube: { r: .42, m: 5, vt: 17, rho: .34, fuel0: 36, ign: 1.1, pl: 1.1, roll: .05, bounce: .15, thro: .55, k: 1.1, len: 2.3 },
  parcel: { r: .56, m: 4, vt: 15, rho: .38, fuel0: 24, ign: 1, pl: 1, roll: .55, bounce: .1, thro: .7, k: 1, flat: 1 },
  weight: { r: .4, m: 26, vt: 60, rho: 2.8, fuel0: 0, ign: 9, pl: 0, roll: .07, bounce: .12, thro: .42, k: 0 },
  lantern: { r: .72, m: .9, vt: 5.2, rho: .1, fuel0: 15, ign: .45, pl: .5, roll: .5, bounce: .2, thro: .5, k: .8, float: 1 },
  boat: { r: 1.25, m: 10, vt: 22, rho: .22, fuel0: 30, ign: 1.2, pl: 1.3, roll: .7, bounce: .05, thro: 0, k: 1.2, flat: 1, fixed: 1 },
  match: { r: .1, m: .1, vt: 24, rho: .3, fuel0: 7, ign: .3, pl: .3, roll: .5, bounce: .2, thro: 1, k: 1.15 }
};
const THINGS = [], ROPES = [], G = 17;
const AIR = { x: 0, y: 0, z: 0, lift: 0, hot: 0, expo: 1 }, FLOW = { x: 0, z: 0 };
function spawn(kind, x, z, o = {}) {
  const K = KIND[kind], y = o.y !== undefined ? o.y : groundAt(x, z) + K.r + .05;
  const t = Object.assign({ kind, moves: 1, x, y, z, vx: 0, vy: 0, vz: 0, heat: 0, wet: 0, burning: 0, hot: 0, gone: 0, goneT: 0, fuel: K.fuel0, still: 0, asleep: !o.tied && kind !== 'boat' && kind !== 'match', held: false, qx: 0, qy: 0, qz: 0, qw: 1, yaw: hash2(x * 7, z * 7) * TAU, away: 0, grow: 1, home: [x, y, z], id: THINGS.length }, K, o);
  if (K.len) { const a = t.yaw; t.b = { x: x + Math.cos(a) * K.len, y, z: z + Math.sin(a) * K.len, vx: 0, vy: 0, vz: 0 }; t.b.y = groundAt(t.b.x, t.b.z) + K.r + .05; t.spin = 0; }
  t.onAsh = () => { puff(t.x, t.y, t.z, 7, 'ash'); if (P.carry === t) { P.carry = null; t.held = false; } if (t.letter) freeLetter(t); };
  t.regrow = dt => { t.goneT += dt; t.hot = Math.max(0, t.hot - dt * .5); if (t.kind !== 'match' && t.goneT > 26 && Math.hypot(P.x - t.home[0], P.z - t.home[2]) > 7 && !t.once) sendHome(t); };
  t.onLit = () => sfx('ignite', t.x, t.y, t.z); t.onOut = () => sfx('hiss', t.x, t.y, t.z);
  THINGS.push(t); return t;
}
function sendHome(t) {
  Object.assign(t, { x: t.home[0], y: t.home[1], z: t.home[2], vx: 0, vy: 0, vz: 0, heat: 0, wet: 0, burning: 0, hot: 0, gone: 0, goneT: 0, fuel: t.fuel0, asleep: t.kind !== 'boat', still: 0, away: 0, grow: 0 });
  if (t.b) { t.b.x = t.x + Math.cos(t.yaw) * t.len; t.b.z = t.z + Math.sin(t.yaw) * t.len; t.b.y = groundAt(t.b.x, t.b.z) + t.r + .05; t.b.vx = t.b.vy = t.b.vz = 0; }
}
const poke = t => { t.asleep = false; t.still = 0; };

/* one ball of an object, one step */
function stepBall(t, p, dt) {
  const soggy = 1 + t.wet * .9, vt = t.vt * (t.fuel0 ? soggy : 1); airAt(p.x, p.y, p.z, AIR); let ay = -G, ax = 0, az = 0;
  const rx = AIR.x - p.vx, ry = AIR.y - p.vy, rz = AIR.z - p.vz, rl = Math.hypot(rx, ry, rz), k = Math.min(G * rl / (vt * vt), 14); ax += rx * k; ay += ry * k; az += rz * k;
  if (t.float && t.burning > 0) ay += G + (2.5 - p.vy) * 2.2 - ry * k * .7;
  const w = waterAt(p.x, p.z), g = groundAt(p.x, p.z); p.afloat = false;
  if (w > g && p.y - t.r < w) {
    const s = sat((w - p.y + t.r) / (2 * t.r)), rho = Math.min(t.fuel0 ? .92 : 9, t.rho * (1 + t.wet * .8)) * (t.load ? 1.25 : 1); ay += G * s / rho * (rho > 1 ? 1 : 1) - 0; flowAt(p.x, p.z, FLOW);
    const drag = 3.2 * s; ax += (FLOW.x - p.vx) * drag * .6; az += (FLOW.z - p.vz) * drag * .6; ay -= p.vy * drag * 1.8; p.afloat = rho < 1;
  }
  if (inFalls(p.x, p.y, p.z)) { ay -= 22; ax += 4; t.wet = 1; } const far = Math.hypot(p.x, p.z); if (far > 211) { ax -= p.x / far * (far - 211) * .5; az -= p.z / far * (far - 211) * .5; }
  p.vx += ax * dt; p.vy += ay * dt; p.vz += az * dt; const sp = Math.hypot(p.vx, p.vy, p.vz); if (sp > 38) { p.vx *= 38 / sp; p.vy *= 38 / sp; p.vz *= 38 / sp; }
  const ox = p.x, oy = p.y, oz = p.z; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.grounded = false;
  const touched = pushOut(p, t.r);
  if (touched) {
    let nx = TOUCH.wall && TOUCH.gy < .3 ? TOUCH.wx : TOUCH.gx, ny = TOUCH.wall && TOUCH.gy < .3 ? TOUCH.wy : TOUCH.gy, nz = TOUCH.wall && TOUCH.gy < .3 ? TOUCH.wz : TOUCH.gz; if (ny < -1) { nx = NEAR.nx; ny = NEAR.ny; nz = NEAR.nz; }
    const vn = p.vx * nx + p.vy * ny + p.vz * nz; if (vn < 0) { const b = vn < -1.6 ? 1 + t.bounce : 1; p.vx -= vn * nx * b; p.vy -= vn * ny * b; p.vz -= vn * nz * b; if (vn < -3) { p.knock = -vn; } }
    if (TOUCH.gy > .35) { p.grounded = true; const f = t.roll * G * dt, s = Math.hypot(p.vx, p.vy, p.vz); if (t.len) { /* a tube rolls across its length and drags along it */ const bx = t.b.x - t.x, bz = t.b.z - t.z, l = Math.hypot(bx, bz) || 1, al = (p.vx * bx + p.vz * bz) / l, d = clamp(al, -.5 * G * dt, .5 * G * dt); p.vx -= bx / l * d; p.vz -= bz / l * d; } if (s > 0) { const q = Math.max(0, s - f) / s; p.vx *= q; p.vy *= q; p.vz *= q; } }
  }
  if (!(p.y > groundAt(p.x, p.z) - .25)) { p.x = ox; p.y = Math.max(oy, groundAt(ox, oz) + t.r); p.z = oz; p.vx *= -.3; p.vz *= -.3; p.vy = 0; }
  return touched;
}
function constrainRope(t,r) {
  const dx=t.x-r.x,dy=t.y-r.y,dz=t.z-r.z,l=Math.hypot(dx,dy,dz);
  if(l<=r.L)return;
  const q=r.L/l;
  t.x=r.x+dx*q;t.y=r.y+dy*q;t.z=r.z+dz*q;
  const vn=(t.vx*dx+t.vy*dy+t.vz*dz)/l;
  if(vn>0){
    t.vx-=vn*dx/l;
    t.vy-=vn*dy/l;
    t.vz-=vn*dz/l;
  }
  t.vx*=.998;t.vz*=.998;
}
function stepThings(dt) {
  for (const t of THINGS) {
    t.ox = t.x; t.oy = t.y; t.oz = t.z; if (t.b) { t.b.ox = t.b.x; t.b.oy = t.b.y; t.b.oz = t.b.z; }
    if (t.gone) continue; if (t.grow < 1) t.grow = Math.min(1, t.grow + dt * 2);
    if (t.held) { t.vx = P.vx; t.vy = P.vy; t.vz = P.vz; continue; }
    if (t.asleep) { t.nap = (t.nap || 0) + dt; if (t.nap < .4) continue; t.nap = 0; airAt(t.x, t.y, t.z, AIR); const a = AIR.x * AIR.x + AIR.y * AIR.y + AIR.z * AIR.z; if (a / (t.vt * t.vt) < t.roll * .9 && !t.burning) continue; poke(t); }
    let px=t.x,pz=t.z;stepBall(t,t,dt);
    if(t.kind==='match'&&journal.pages?.far&&facingSpark(t)){px=t.ox;pz=t.oz;}
    // Check fast sparks at the same frequency as their motion. A burning
    // match could previously cross the string between two fire ticks.
    if (t.kind === 'match' && t.burning > .1 && !t.afloat) {
      const thread = ROPES[0];
      if (thread && !thread.cut && thread.lit <= 0 && catchesThread(t,thread)) {
        if (!thread.wet) thread.heat = Math.max(.25,thread.heat);
        else thread.wet = Math.max(0,thread.wet-.04);
      }
    }
    if (t.b) {
      stepBall(t, t.b, dt); const b = t.b, dx = b.x - t.x, dy = b.y - t.y, dz = b.z - t.z, l = Math.hypot(dx, dy, dz) || 1, e = (l - t.len) / l * .5; t.x += dx * e; t.y += dy * e; t.z += dz * e; b.x -= dx * e; b.y -= dy * e; b.z -= dz * e;
      const nx = dx / l, ny = dy / l, nz = dz / l, rv = ((b.vx - t.vx) * nx + (b.vy - t.vy) * ny + (b.vz - t.vz) * nz) * .5; t.vx += nx * rv; t.vy += ny * rv; t.vz += nz * rv; b.vx -= nx * rv; b.vy -= ny * rv; b.vz -= nz * rv;
      t.spin += (-(t.x - px) * dz + (t.z - pz) * dx) / (Math.hypot(dx, dz) || 1) / t.r; t.yaw = Math.atan2(dz, dx);
    } else if (!t.flat && !t.float) { const dx = t.x - px, dz = t.z - pz, d = Math.hypot(dx, dz); if (d > 1e-5) spinBy(t, dz / d, 0, -dx / d, d / t.r * (t.grounded ? 1 : .6)); }
    if (t.knock) { sfx('knock', t.x, t.y, t.z, Math.min(1, t.knock / 12) * Math.min(1, .3 + t.m / 8)); if (t.rope && t.rope.cut && t.letter) { freeLetter(t); } t.knock = 0; }
    if (t.letter) { const L = LETTERS.find(l => l.id === t.letter); L.x = t.x; L.y = t.y; L.z = t.z; }
    if (t.rope && !t.rope.cut) constrainRope(t,t.rope);
    const v = Math.hypot(t.vx, t.vy, t.vz) + (t.b ? Math.hypot(t.b.vx, t.b.vy, t.b.vz) : 0); if (v < .12 && (t.grounded || t.afloat) && !t.burning && !t.rope) { t.still += dt; if (t.still > .8 && !t.afloat) { t.asleep = true; t.vx = t.vy = t.vz = 0; } } else t.still = 0;
    if (t.y < -11 || Math.abs(t.x) > 236 || Math.abs(t.z) > 236) { t.away = 99; }
    const far = Math.hypot(t.x - t.home[0], t.z - t.home[2]); t.away = far > 26 && Math.hypot(P.x - t.x, P.z - t.z) > 30 ? t.away + dt : t.away > 90 ? t.away : 0;
    if (t.away > 40 && !t.once && t.kind !== 'match' && Math.hypot(P.x - t.home[0], P.z - t.home[2]) > 22) sendHome(t); if (t.kind === 'match' && !t.burning && t.fuel < t.fuel0 - .5) { t.gone = 1; }
  }
  /* bumping into each other */
  for (let i = 0; i < THINGS.length; i++) { const a = THINGS[i]; if (a.gone || a.held || a.asleep || a.kind === 'match') continue; for (const b of THINGS) { if (b === a || b.gone || b.held || b.kind === 'match') continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, R = a.r + b.r, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-6) continue; const d = Math.sqrt(d2), o = (R - d) / d, w = b.m / (a.m + b.m); a.x -= dx * o * w; a.y -= dy * o * w; a.z -= dz * o * w; if (!b.asleep || a.m > .3 * b.m) { poke(b); b.x += dx * o * (1 - w); b.y += dy * o * (1 - w); b.z += dz * o * (1 - w); } const vn = ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy + (b.vz - a.vz) * dz) / d; if (vn < 0) { a.vx += vn * dx / d * w * 1.2; a.vy += vn * dy / d * w * 1.2; a.vz += vn * dz / d * w * 1.2; b.vx -= vn * dx / d * (1 - w) * 1.2; b.vy -= vn * dy / d * (1 - w) * 1.2; b.vz -= vn * dz / d * (1 - w) * 1.2; } } }
  for (let i = THINGS.length - 1; i >= 0; i--) if (THINGS[i].kind === 'match' && THINGS[i].gone) THINGS.splice(i, 1);
}
function spinBy(t, ax, ay, az, ang) { const s = Math.sin(ang / 2), c = Math.cos(ang / 2), bx = ax * s, by = ay * s, bz = az * s, { qx, qy, qz, qw } = t; t.qx = c * qx + bx * qw + by * qz - bz * qy; t.qy = c * qy - bx * qz + by * qw + bz * qx; t.qz = c * qz + bx * qy - by * qx + bz * qw; t.qw = c * qw - bx * qx - by * qy - bz * qz; const l = Math.hypot(t.qx, t.qy, t.qz, t.qw); t.qx /= l; t.qy /= l; t.qz /= l; t.qw /= l; }

/* string burns too, anywhere along its length */
function burnRope(r, fires, dt) {
  if (r.cut) return; const t = r.t; let q = 0; if (t.burning > 0) q += 1.5;
  for (const f of fires) { if (threadDistance(f,r) < f.r + 1) q += f.k; }
  airAt(r.x, (r.y + t.y) / 2, r.z, AIR); if (AIR.hot > 7 && t.y - groundAt(t.x, t.z) < 9) q += .8; r.wet = SKY.rain > .02 && !under(t.x, t.y, t.z) ? Math.min(1, (r.wet || 0) + dt * .12) : Math.max(0, (r.wet || 0) - dt * .02);
  if (q > 0 && r.wet > 0) { r.wet = Math.max(0, r.wet - q * dt * .4); q *= .3; } r.heat = r.lit > 0 && !r.wet ? 1 : Math.max(0, r.heat + q * dt - dt * .05); if (r.heat > .16) { r.lit += dt; if (r.lit > 1) { r.cut = 1; poke(t); sfx('snap', t.x, t.y, t.z); } }
}
function freeLetter(t) { const L = LETTERS.find(l => l.id === t.letter); if (!L || !L.held) return; L.held = 0; const g = groundAt(t.x, t.z); L.x = t.x; L.y = Math.max(g, t.y - .6) + .75; L.z = t.z; t.letter = null; puff(t.x, t.y, t.z, 10, 'scrap'); if (!t.gone) { t.gone = 1; t.once = 1; } }

/* set out the island's belongings */
const placeThings = () => {
  for (const [x, z] of [[-6, 170], [-12, 150], [10, 128], [-126, -52], [-120, -14], [-98, -72], [-74, -56], [16, 22], [-40, -128], [118, 100], [52, -66], [-18, -20], [156, 22], [-66, -160], [8, -40]]) spawn('crumple', x, z);
  for (const [x, z] of [[12, 154], [140, -22], [128, -62], [66, 84], [58, -28], [-70, 108], [-104, -30], [-24, -146]]) spawn('tube', x, z);
  for (const [x, z] of [[-10, 178], [-60, -126.5], [-71, -127.5], [108, 78], [72, -74]]) spawn('parcel', x, z);
  for (const [x, z] of [[53, -59], [-70, -131], [120, 92]]) spawn('weight', x, z);
  for (const [x, z] of RACKS) spawn('lantern', x, z);
  spawn('boat', -14, 205, { y: .5 }); spawn('boat', -178, 6, { y: .4 });
  const h = DOGEAR.hang, L = 9.8, t = spawn('parcel', h[0], h[2], { y: h[1] - L, letter: 'parcel', once: 1, tied: 1 }); t.rope = { x: h[0], y: h[1], z: h[2], L, t, heat: 0, lit: 0, cut: 0, wet: 0 }; ROPES.push(t.rope); const l = LETTERS.find(q => q.id === 'parcel'); l.x = t.x; l.y = t.y; l.z = t.z;
};
