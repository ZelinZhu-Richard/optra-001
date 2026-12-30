/* ---------- Tuck, courier ----------
   One strip of pleats pays for climbing, gliding, sprinting and swimming. Tuck soaks,
   dries, catches fire and rides warm air by the same numbers as everything else. */
let IN = { fan: 0, roll: 0, x: 0, y: 0, sprint: false, jump: 0, drop: 0, grab: 0, use: 0, cam: 0, pitch: -.1 };
const PLEAT = 12.5;
let P = {
  x: 0, y: 0, z: 187, vx: 0, vy: 0, vz: 0, r: .42, yaw: 0, state: 'ground', stam: 8 * PLEAT, max: 8 * PLEAT, tired: false, wet: 0, heat: 0, burning: 0, scorch: 0, tumble: 0,
  coy: 0, push: 0, cool: 0, leap: 0, stun: 0, jbuf: 0, airT: 0, rest: 0, side: 1, lx: 0, ly: 0, nx: 0, ny: 1, nz: 0, wnx: 0, wny: 0, wnz: 1, mantle: 0, on: null, carry: null, matches: 3, match: 0, hx: 0, hy: 0, hz: 0,
  bank: 0, flare: 0, feathered: false, fade: 0, fadeWhy: '', safe: [], safeT: 0, dive: 0, air: { x: 0, y: 0, z: 0, lift: 0, hot: 0, expo: 1 }, speed: 0, step: 0, ground: 'card', slick: 0, moved: 0
};
const STAT = { t: 0, foot: 0, climb: 0, glide: 0, swim: 0, lantern: 0, up: { foot: 0, climb: 0, hot: 0, wind: 0, lantern: 0 }, struck: 0, falls: 0, singed: 0, soaked: 0, done: 0, found: [], delivered: [],  track: [], trackT: 0, regions: [] };
const B1 = { x: 0, y: 0, z: 0 }, B2 = { x: 0, y: 0, z: 0 }, FEET = { gy: -2, gx: 0, gz: 0, wall: false, wx: 0, wy: 0, wz: 0, solid: -1 };

/* the body is two balls: feet and head */
function bodyPush() {
  FEET.gy = -2; FEET.wall = false; let wb = 2;
  for (let pass = 0; pass < 2; pass++) {
    B1.x = P.x; B1.y = P.y + P.r; B1.z = P.z; pushOut(B1, P.r); P.x = B1.x; P.y = B1.y - P.r; P.z = B1.z;
    if (TOUCH.any) { if (TOUCH.gy > FEET.gy) { FEET.gy = TOUCH.gy; FEET.gx = TOUCH.gx; FEET.gz = TOUCH.gz; FEET.solid = TOUCH.solid; } if (TOUCH.wall && Math.abs(TOUCH.wy) < wb) { wb = Math.abs(TOUCH.wy); FEET.wall = true; FEET.wx = TOUCH.wx; FEET.wy = TOUCH.wy; FEET.wz = TOUCH.wz; } }
    B2.x = P.x; B2.y = P.y + 1.2; B2.z = P.z; skipOneWay = true; const hit = pushOut(B2, .34); skipOneWay = false;
    if (!hit) break; const dy = B2.y - P.y - 1.2; P.x = B2.x; P.z = B2.z; if (dy > 0) P.y += dy; else if (dy < -.002) { P.vy = Math.min(P.vy, 0); if (P.state !== 'ground') P.y += dy; }
    if (TOUCH.wall && P.state !== 'ground' && Math.abs(TOUCH.wy) < wb) { wb = Math.abs(TOUCH.wy); FEET.wall = true; FEET.wx = TOUCH.wx; FEET.wy = TOUCH.wy; FEET.wz = TOUCH.wz; }
  }
}
/* standing on, shoving and being blocked by loose things */
function touchThings(dt) {
  P.on = null;
  for (const t of THINGS) {
    t.load = 0; if (t.gone || t.held || t.kind === 'match') continue; let ox = t.x, oy = t.y, oz = t.z, o = t;
    if (Math.abs(ox - P.x) > 5 || Math.abs(oz - P.z) > 5) continue;
    if (t.b) { const dx = t.b.x - t.x, dy = t.b.y - t.y, dz = t.b.z - t.z, u = sat(((P.x - t.x) * dx + (P.y + .4 - t.y) * dy + (P.z - t.z) * dz) / (t.len * t.len)); ox += dx * u; oy += dy * u; oz += dz * u; if (u > .5) o = t.b; }
    const cy = P.y + P.r, dx = P.x - ox, dy = cy - oy, dz = P.z - oz, h = Math.hypot(dx, dz);
    if (t.flat) {
      const top = oy + t.r * .72, w = t.r * (t.kind === 'boat' ? 1.02 : 1.05);
      if (h < w + P.r * .5 && P.y > top - .42 && P.y < top + .06 && P.vy <= .5 + t.vy) { P.y = top; P.on = t; t.load = 1; FEET.gy = 1; FEET.gx = FEET.gz = 0; P.vy = Math.max(P.vy, t.vy); continue; }
      if (P.y < top - .1 && P.y + 1.5 > oy - t.r && h < w + P.r && h > 1e-4) { const e = w + P.r - h, k = t.m / (t.m + 6); P.x += dx / h * e * k; P.z += dz / h * e * k; poke(t); t.x -= dx / h * e * (1 - k); t.z -= dz / h * e * (1 - k); t.vx = lerp(t.vx, P.vx * .6, (1 - k)); t.vz = lerp(t.vz, P.vz * .6, (1 - k)); if (!FEET.wall) { FEET.box = t; } }
      continue;
    }
    const d = Math.hypot(dx, dy, dz), R = t.r + P.r; if (d >= R || d < 1e-4) continue; const nx = dx / d, ny = dy / d, nz = dz / d, e = R - d;
    if (ny > .6 && t.m > 2) { P.y += e / ny; P.on = t; t.load = 1; if (ny > FEET.gy) { FEET.gy = ny; FEET.gx = nx; FEET.gz = nz; } if (P.vy < 0) P.vy = 0; poke(t); o.vx -= nx * dt * 6; o.vz -= nz * dt * 6; continue; }
    const k = t.m / (t.m + 5), vn = (P.vx - o.vx) * nx + (P.vz - o.vz) * nz; P.x += nx * e * k; P.z += nz * e * k; poke(t); t.x -= nx * e * (1 - k); t.z -= nz * e * (1 - k); if (t.b) { t.b.x -= nx * e * (1 - k); t.b.z -= nz * e * (1 - k); }
    if (vn < 0) { const j = vn * 1.25 * (1 - k); o.vx += nx * j; o.vz += nz * j; o.vy += Math.abs(j) * .12; P.vx -= nx * vn * k * .8; P.vz -= nz * vn * k * .8; }
  }
}
const spend = (q) => { P.stam -= q; P.rest = 0; if (P.stam <= 0) { P.stam = 0; if (!P.tired) { P.tired = true; sfx('tired'); } } };
const setState = s => { if (P.state === s) return; if (s === 'glide') sfx('open'); else if (P.state === 'glide') { trip.swoop=null;P.bank=P.flare=0;P.feathered=false;sfx('shut'); } if (s === 'climb') { P.vx = P.vy = P.vz = 0; P.leap = 0; } if (s !== 'ground' && s !== 'air' && P.match > 0) { P.match = 0; sfx('hiss', P.x, P.y, P.z); } P.state = s; P.airT = 0; P.push = 0; };
const canClimb = (nx, nz, wx, wz, wl) => { const l = Math.hypot(nx, nz); return P.cool <= 0 && !P.tired && P.stam > 5 && wl > .3 && l > .3 && -(wx * nx + wz * nz) / l > .42 * wl; };
const fold = why => { if (P.fade > 0) return; P.fade = 1.5; P.fadeWhy = why; sfx('fold'); if (P.carry) letGo(0); };

const rollTime=.568;
const canDouse=()=>P.burning>0&&P.state==='ground'&&P.fade<=0&&P.stun<=0;
function douseCoat(){
  // A voluntary tuck and roll leaves the hands free. On a ledge the
  // courier can roll in place. Direction and footing stay under player control.
  if(P.carry)letGo(0);
  P.heat=P.scorch=P.burning=P.match=0;P.tumble=rollTime;
  IN.drop=IN.use=IN.grab=0;P.jbuf=0;
  if(trip.cut)trip.cut=null;
  puff(P.x,P.y+.55,P.z,10,'scrap');sfx('douse');
}
function stepPlayer(dt,study=false,shadow=LEE) {
  // A rehearsal of a single blow keeps the motion solver, while the
  // post office, loose things, awards and route stay with the live Tuck.
  if(study){
    if(P.fade>0)return;
    if(study!=='sable'){noonPress(trip.noon,dt);rookBeat(dt);}
    IN.grab=IN.use=0;
  }else{
    if(caravan.call)return lineLift(dt);
    if(caravan.duty||caravan.rider&&IN.grab)nightHands();
    if(caravan.duty?.phase==='rescue')return;
    if(caravan.duty?.phase==='finish'){prepareLine(dt);P.vx=P.vy=P.vz=P.speed=0;logStep(dt,P.x,P.y,P.z);return;}
    if(IN.grab&&atLineStop()&&callLine())return;
    if(trip.noon)noonPress(trip.noon,dt);
    silkHands(dt);useGifts(dt);rookBeat(dt);mirrorStep(dt);if(trip.sun||IN.roll)sunHands();barrelHands();bellHands();
    if(takeHelm(dt))return;
    if(caravan.rider||caravan.awake||P.y>30.9||caravan.grace>0)prepareLine(dt);
  }
  if (P.fade > 0) { const was = P.fade; P.fade -= dt; if (was > .75 && P.fade <= .75) { const s = P.safe[0] || [0, groundAt(0, 187), 187]; P.good = P.good2 = null; STAT.breakLine=true; Object.assign(P, { x: s[0], y: s[1] + .05, z: s[2], vx: 0, vy: 0, vz: 0, burning: 0, heat: 0, scorch: 0, stam: P.max * .6, tired: false, stun: 0, on: null, match: 0 }); if (P.fadeWhy !== 'sea') P.wet = 0; setState('ground'); STAT.falls++; } IN.jump = IN.drop = IN.grab = IN.use = 0; if (P.fade > .75) { P.vx *= .97; P.vz *= .97; } else return; }
  const c = Math.cos(IN.cam), s = Math.sin(IN.cam); let mx = IN.x, my = IN.y, wl = Math.hypot(mx, my); if (wl > 1) { mx /= wl; my /= wl; wl = 1; } if (P.stun > 0 || P.fade > 0) { P.stun -= dt; mx = my = wl = 0; IN.jump = IN.grab = IN.use = 0; }
  const wx = c * mx - s * my, wz = -s * mx - c * my;
  P.cool -= dt; P.coy -= dt; P.jbuf = IN.jump ? .13 : P.jbuf - dt; P.airT += dt; P.rest += dt; const y0 = P.y, x0 = P.x, z0 = P.z; P.px = x0; P.py = y0; P.pz = z0;
  if(P.tumble>0)P.tumble=P.state==='ground'?Math.max(0,P.tumble-dt):0;
  if(IN.drop&&canDouse())douseCoat();
  if (IN.grab && !deliver(activeDelivery())) { if (P.carry) letGo(0); else pickUp(); } if (IN.use && !lightGrate()) useHands();
  const lamp = P.carry && P.carry.kind === 'lantern' && P.carry.burning > .3 ? P.carry : null, heavy = P.carry && P.carry.kind === 'weight';
  const g = groundAt(P.x, P.z), wLev = waterAt(P.x, P.z), wet = wLev > g + .05, depth = wet ? wLev - P.y : -1;
  airAt(P.x, P.y + 1.4, P.z, P.air,SKY,shadow); const A = P.air;
  if(!study&&caravan.awake)lineAir(A);

  if (depth > 1.02 && !heavy && P.state !== 'swim' && P.state !== 'climb' && !P.on && !(P.state === 'hang')) { if (P.vy < -4) sfx('splash', P.x, wLev, P.z, Math.min(1, -P.vy / 14)); puff(P.x, wLev, P.z, 8, 'drop'); setState('swim'); }
  if (lamp && P.state !== 'hang' && P.state !== 'swim' && P.state !== 'climb') setState('hang');
  if (P.state === 'glide' && P.carry) letGo(0);
  P.mantle = 0; P.slick = 0; P.rainGrip=false;

  switch (P.state) {
    case 'ground': {
      let sp = 6; const load = P.carry ? { crumple: .95, tube: .72, weight: .52, parcel: .8, lantern: 1 }[P.carry.kind] || 1 : 1, run = IN.sprint && wl > .4 && !P.tired && !heavy;
      if (run && P.stam > 0) { sp = 9.3; spend(11 * dt); } if (P.tired) sp = 4.4; sp *= load; if (P.burning > 0) sp *= 1.15;
      if (depth > .25) sp *= 1 - .45 * sat(depth - .25); if (depth > .3) P.wet = Math.max(P.wet, Math.min(1, depth * .7));
      const up = -(wx * P.nx + wz * P.nz) / Math.max(.5, P.ny); if (up > 0) sp *= 1 - .38 * Math.min(1, up);
      P.vx = damp(P.vx, wx * sp, wl > .1 ? 11 : 14, dt); P.vz = damp(P.vz, wz * sp, wl > .1 ? 11 : 14, dt); P.vy = -(P.vx * P.nx + P.vz * P.nz) / Math.max(.5, P.ny) - .6; if (wl < .05 && Math.hypot(P.vx, P.vz) < .06) P.vx = P.vy = P.vz = 0; // stand still on a slope
      if (!run && P.rest > .3) { P.stam = Math.min(P.max, P.stam + (P.tired ? 24 : 34) * dt); if (P.tired && P.stam > P.max * .42) P.tired = false; }
      if(trip.sun)sunDrive(dt);
      if (P.jbuf > 0 && (P.coy > 0 || P.airT > 0)) { P.vy = trip.sun?sunLaunch(bellSpring()):bellSpring(); if(paperBird.launch)inheritStroke(); P.jbuf = 0; P.coy = 0; P.nx = P.nz = 0; P.ny = 1; setState('air'); P.airT = 0; P.jumped = 1; sfx('jump'); }
      break;
    }
    case 'air': {
      if(onSilkLine()){rideSilk(dt,wx,wz,A);break;}
      const cap = Math.max(5.4, Math.hypot(P.vx, P.vz)); P.vx += wx * 15 * dt; P.vz += wz * 15 * dt; const h = Math.hypot(P.vx, P.vz); if (h > cap) { P.vx *= cap / h; P.vz *= cap / h; }
      P.vy -= G * dt; const rx = A.x - P.vx, ry = A.y - P.vy, rz = A.z - P.vz, k = G * Math.hypot(rx, ry, rz) / (25 * 25) * (wet && depth > 0 ? 6 : 1); P.vx += rx * k * dt * .5; P.vy += ry * k * dt; P.vz += rz * k * dt * .5;
      if (heavy && depth > .6) { P.vy = Math.max(P.vy, -4); }
      /* close to the ground a press means jump, not fly: just off an edge it jumps, just before landing it waits */
      const low = P.vy < .5 && P.y - Math.max(g, wet ? wLev : -99) < .85;
      if (P.jbuf > 0 && low && !P.jumped) { P.vy = 7.1; P.jbuf = 0; P.jumped = 1; P.airT = 0; sfx('jump'); }
      else if (P.jbuf > 0 && !low && P.airT > .1 && !P.tired && P.stam > 2 && P.burning <= 0 && !heavy) { P.jbuf = 0; if (P.carry && !lamp) letGo(0); setState('glide'); P.vy = Math.max(P.vy, -9); }
      break;
    }
    case 'glide': {
      // The first hot column trails off behind the letter as it gets moving.
      // Pitch, direction and the moment you leave the rising air stay in your hands.
      if(trip.trial<0&&currents[0].heat>0&&horiz(P,GRATE)<6.5&&P.y<GRATE.y+33)trip.thermal=3.6;
      if(trip.thermal>0)liftAtFlyleaf(P,A,trip.thermal);
      windForce(dt,A);catchReflection(A);beatLift(A);
      if(trip.noon)noonVortex(A,wl);
      if(inChoir())choirLift(dt,A,wl);
      if(!study)swoopHands(dt,A);
      const flare=rideEmbers(dt,A,wl);
      const tail=trip.road?.carry;
      glideVelocity(P,A,dt,wx,wz,wl,flare,IN.sprint,tail?Math.max(tail,lineRide.carry):lineRide.carry);
      if(!study&&trip.road)solarRide(dt,wx,wz,wl);
      swoopArc(P,trip.swoop);
      barrelPush(P,trip.barrel,dt);
      spend(3 * dt * (A.y > 1.4 ? .45 : 1));
      if(!study&&P.stam<=0)lendFolds();
      if (P.jbuf > 0 || IN.drop) { P.jbuf = 0; setState('air'); P.airT = .1; } else if (P.stam <= 0 || P.burning > .6) { setState('air'); if (P.burning > 0) hint('burnletter'); }
      break;
    }
    case 'climb': climbStep(dt, mx, my, wl, c, s); break;
    case 'swim': {
      const fast = IN.sprint && wl > .3 && !P.tired, sp = fast ? 5.2 : 3.1; flowAt(P.x, P.z, FLOW); P.vx = damp(P.vx, wx * sp + FLOW.x, 4, dt); P.vz = damp(P.vz, wz * sp + FLOW.z, 4, dt);
      P.vy = damp(P.vy, clamp((wLev - 1.0 - P.y) * 5, -5, 4), 6, dt); P.wet = 1; spend((fast ? 9 : wl > .1 ? 3.6 : 1.8) * dt); P.burning = 0;
      if (P.jbuf > 0 && P.stam > 3) { P.vy = 6; P.jbuf = 0; spend(5); setState('air'); P.airT = .2; } else if (!wet || depth < .8) { setState('ground'); P.coy = .1; } /* a low bank: haul out without being asked */
      if (P.state === 'swim' && FEET.wall && wl > .3 && -(wx * FEET.wx + wz * FEET.wz) > .3) { P.push += dt; if (P.push > .22) { const ga = groundAt(P.x + wx * 1.1, P.z + wz * 1.1); if (ga - wLev < 1.3 && ga > wLev - .6) { P.vy = 6.4; setState('air'); P.airT = .02; } else if (canClimb(FEET.wx, FEET.wz, wx, wz, wl) && !P.carry) { P.wnx = FEET.wx; P.wny = FEET.wy; P.wnz = FEET.wz; setState('climb'); } } } else P.push = 0;
      if (P.stam <= 0) fold('sea'); break;
    }
    case 'hang': {
      if (!lamp) { setState('air'); P.airT = .2; break; } P.vx = damp(P.vx, A.x * .92 + wx * 2.8, 1.4, dt); P.vz = damp(P.vz, A.z * .92 + wz * 2.8, 1.4, dt); P.vy = damp(P.vy, 2.4 - lamp.wet * 3 + A.y * .35, 1.8, dt);
      if (P.jbuf > 0 || IN.drop) { P.jbuf = 0; letGo(0); setState('air'); P.airT = .12; } break;
    }
  }
  if (inFalls(P.x, P.y + .8, P.z)) { P.vy -= 26 * dt; P.vx += 5 * dt; P.wet = 1; if (P.state === 'climb') { P.cool = .5; setState('air'); } }

  if(trip.noon?.dash)noonDrive(trip.noon.dash,dt);
  /* move, then make sure of the ground */
  if (P.state !== 'climb') { P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt; if (P.on && !P.on.gone) { P.x += P.on.vx * dt; P.z += P.on.vz * dt; } FEET.box = null; if(!study&&P.z>181&&P.z<185)passHaltPost(); bodyPush(); if(!study)touchThings(dt); if (P.on) bodyPushSoft(); }
  if(!study&&caravan.awake)lineSupport(dt);
  settle(dt, wx, wz, wl);
  /* never inside anything: if either ball is mostly swallowed, step back to where both were clear */
  { const a = nearSurface(P.x, P.y + P.r, P.z, P.r) ? NEAR.d : 1; skipOneWay = true; const b = nearSurface(P.x, P.y + 1.2, P.z, .34) ? NEAR.d : 1; skipOneWay = false; if (a > P.r * .8 && b > .27) { P.badT = 0; if ((P.goodT = (P.goodT || 0) - dt) < 0) { P.goodT = .1; P.good2 = P.good; P.good = [P.x, P.y, P.z]; } } else if (a < P.r * .5 || b < .15) { P.badT = (P.badT || 0) + dt; if (P.badT > .12 && P.good2) { [P.x, P.y, P.z] = P.good2; P.vx = P.vz = 0; P.vy = -1; P.badT = 0; P.cool = .3; setState('air'); P.airT = .1; } } }
  /* never below the sheet: put back where it was if a corner ever wins */
  const gg = groundAt(P.x, P.z); if (P.y < gg - .3 || !(P.y > -50)) { if (P.y > gg - 1 && gg - y0 < 1.2) P.y = gg; else { P.x = x0; P.z = z0; P.y = Math.max(y0, groundAt(x0, z0)); P.vx = P.vy = P.vz = 0; } }
  /* past the page's margin the air and water lean back toward the island */
  if(!pageMargin(P,dt)||P.y< -12.8)fold('sea');

  if (wl > .15 && P.state !== 'climb') { const want = Math.atan2(-wx, -wz); P.yaw += angDiff(want, P.yaw) * (1 - Math.exp(-dt * (P.state === 'glide' ? 3.2 : 13))); }
  else if (P.match > 0 && P.state === 'ground' && P.speed < .5) P.yaw += angDiff(IN.cam, P.yaw) * (1 - Math.exp(-dt * 7)); // hold the flame out where you are looking
  if(trip.noon)noonFacing(trip.noon,dt);
  P.speed = Math.hypot(P.vx, P.vz);
  if(study){
    wetCoat(dt,depth,cellOf(P.x,P.z));
    IN.jump=IN.drop=IN.grab=IN.use=0;return;
  }
  bodyWeather(dt, depth, wLev); carryStep(); if(onSilkLine())checkSilk();
  if(trip.swoop?.fall)aimSwoop(P.air);
  logStep(dt, x0, y0, z0);
  if(journal.pages?.far)stepFacing(x0,y0,z0);
  IN.jump = IN.drop = IN.grab = IN.use = 0;
}
function pageMargin(p,dt){
  const lim=Math.hypot(p.x,p.z),edge=(tideOpen()||paperBird.borrowed)?TIDE_LIMIT:239;
  if(lim>edge-28){
    const k=(lim-(edge-28))*.75*dt/lim;p.vx-=p.x*k;p.vz-=p.z*k;
  }
  return lim<=edge;
}
function bodyPushSoft() { const k = FEET.gy, a = FEET.gx, b = FEET.gz; bodyPush(); if (k > FEET.gy) { FEET.gy = k; FEET.gx = a; FEET.gz = b; } }

function settle(dt, wx, wz, wl) {
  const st = P.state;
  if (st === 'ground') {
    if (P.airT > .15) P.jumped = 0;
    if (FEET.gy >= .62) { P.nx = FEET.gx; P.ny = FEET.gy; P.nz = FEET.gz; P.coy = .1; }
    else { B1.x = P.x; B1.y = P.y + P.r; B1.z = P.z; if (P.airT > .05 && nearSurface(B1.x, B1.y, B1.z, P.r + .38) && NEAR.ny >= .62) { const d = NEAR.d - P.r; P.x -= NEAR.nx * d; P.y -= NEAR.ny * d; P.z -= NEAR.nz * d; P.nx = NEAR.nx; P.ny = NEAR.ny; P.nz = NEAR.nz; P.coy = .1; } else if (P.coy <= 0) { setState('air'); P.airT = .11; P.vy = Math.min(P.vy, 0); } }
    const wall = FEET.wall;
    if (wall && canClimb(FEET.wx, FEET.wz, wx, wz, wl)) {
      P.push += dt; const l = Math.hypot(FEET.wx, FEET.wz), ax = P.x - FEET.wx / l * .35, az = P.z - FEET.wz / l * .35, tall = nearSurface(ax, P.y + 1.15, az, .5);
      if (P.push > .09) { if (!tall) { P.vy = 5.6; setState('air'); P.airT = 0; P.cool = .12; } else if (P.carry) hint('hands'); else { P.wnx = FEET.wx; P.wny = FEET.wy; P.wnz = FEET.wz; P.y += .14; setState('climb'); sfx('grip'); } } // lift the feet so the wall, not the floor, is nearest
    } else if (FEET.box && wl > .4) { P.push += dt; if (P.push > .35 && FEET.box.m > 3) { P.vy = 6; setState('air'); P.airT = 0; } } else P.push = 0;
  } else if (st === 'air' || st === 'glide' || st === 'hang') {
    if (FEET.gy >= .62 && P.vy <= 1.5 && !(st === 'hang')) {
      const hit = -P.vy; P.nx = FEET.gx; P.ny = FEET.gy; P.nz = FEET.gz; setState('ground'); P.coy = .1; P.dive = 0; P.jumped = 0;
      if (hit > 17) { P.stun = Math.min(1.3, .45 + (hit - 17) * .1); sfx('crumple'); puff(P.x, P.y + .3, P.z, 10, 'scrap'); P.squash = 1; } else if (hit > 3) sfx('land', P.x, P.y, P.z, Math.min(1, hit / 14)); P.vx *= .8; P.vz *= .8;
    } else if (FEET.wall) {
      const l = Math.hypot(FEET.wx, FEET.wz) || 1, into = -(P.vx * FEET.wx + P.vz * FEET.wz) / l;
      if (canClimb(FEET.wx, FEET.wz, wx, wz, wl) && !P.carry && (st !== 'air' || P.airT > .08)) { P.wnx = FEET.wx; P.wny = FEET.wy; P.wnz = FEET.wz; setState('climb'); sfx('grip'); }
      else { if (into > 0) { P.vx += FEET.wx / l * into; P.vz += FEET.wz / l * into; } if (P.carry && wl > .4 && P.carry.kind !== 'lantern') hint('hands'); }
    }
    /* wedged in a crease with nothing flat underfoot: if half a second gets nowhere, call it standing */
    if (st === 'air' && FEET.gy > -1) { P.wedge = (P.wedge || 0) + dt; if (P.wedge > .45) { if (P.wx !== undefined && Math.hypot(P.x - P.wx, P.y - P.wy, P.z - P.wz) < .3) { P.nx = P.nz = 0; P.ny = 1; P.vx = P.vy = P.vz = 0; setState('ground'); P.coy = .6; } P.wedge = 0; P.wx = P.x; P.wy = P.y; P.wz = P.z; } } else if (st !== 'air') { P.wedge = 0; P.wx = undefined; }
    /* and if truly pinned, go back to the last good footing */
    if (st === 'air' && Math.hypot(P.x - P.px, P.y - P.py, P.z - P.pz) < .002) { P.pin = (P.pin || 0) + dt; if (P.pin > 1.4) { P.pin = 0; fold('stuck'); } } else P.pin = 0;
    if (FEET.gy > -1 && FEET.gy < .62 && FEET.gy > 0 && P.vy < 0) { const vn = P.vx * FEET.gx + P.vy * FEET.gy + P.vz * FEET.gz; if (vn < 0) { P.vx -= vn * FEET.gx; P.vy -= vn * FEET.gy; P.vz -= vn * FEET.gz; } }
  }
}

function climbStep(dt, mx, my, wl, c, s) {
  const R = P.r; if (!nearSurface(P.x, P.y + R, P.z, R + .55)) { setState('air'); P.airT = .15; return; }
  let nx = NEAR.nx, ny = NEAR.ny, nz = NEAR.nz; if (ny > .66) { setState('ground'); P.coy = .12; P.nx = nx; P.ny = ny; P.nz = nz; P.rest = 0; leanOnTab(); return; } if (ny < -.6) { P.cool = .3; setState('air'); return; }
  P.wnx = damp(P.wnx, nx, 14, dt); P.wny = damp(P.wny, ny, 14, dt); P.wnz = damp(P.wnz, nz, 14, dt);
  const hl = Math.hypot(nx, nz) || 1, ul = Math.sqrt(Math.max(1e-6, 1 - ny * ny)), ux = -nx * ny / ul, uy = (1 - ny * ny) / ul, uz = -nz * ny / ul, rx = nz / hl, rz = -nx / hl, dot = rx * c - rz * s; if (Math.abs(dot) > .3) P.side = Math.sign(dot);
  const ix = mx * P.side, iy = my; P.slick = under(P.x, P.y + 1, P.z) && !inFalls(P.x + 3, P.y, P.z) && wetAt(P.x, P.z) < .9 ? 0 : ss(.32, .55, wetAt(NEAR.x - nx * .5, NEAR.z - nz * .5, NEAR.y));
  P.rainGrip=P.slick>.01&&hasRainGrip();
  if(P.rainGrip)P.slick*=.108;
  const k = 1 - P.slick;
  if (P.jbuf > 0) {
    P.jbuf = 0; if (iy < -.35 || (wl < .1 && k < .5)) { P.vx = nx / hl * 5.2; P.vz = nz / hl * 5.2; P.vy = 5.4; P.cool = .3; P.yaw = Math.atan2(-nx, -nz); setState('air'); P.airT = .06; sfx('jump'); return; }
    if (P.leap <= 0 && P.stam > 6 && k > .5) { const q = wl > .2 ? Math.hypot(ix, iy) : 1; P.leap = .3; P.lx = wl > .2 ? ix / q : 0; P.ly = wl > .2 ? iy / q : 1; spend(11); sfx('leap'); }
  }
  if (IN.drop) { P.cool = .4; P.vx = nx / hl * 1.5; P.vz = nz / hl * 1.5; P.vy = 0; setState('air'); P.airT = .1; return; }
  let vr, vu; if (P.leap > 0) { P.leap -= dt; vr = P.lx * 7.2 * k; vu = P.ly * 7.2 * k; } else { vr = ix * 1.6 * (1 - .6 * P.slick); vu = iy > 0 ? iy * 1.62 * k : iy * 2.4; if (iy > .2 && !nearSurface(P.x - nx / hl * .4, P.y + 1.2, P.z - nz / hl * .4, .62)) { P.mantle = 1; vu *= 1.7; } nearSurface(P.x, P.y + R, P.z, R + .55); }
  vu -= P.slick * 3.7; P.climbing = Math.hypot(vr, vu); P.vx = rx * vr + ux * vu; P.vy = uy * vu; P.vz = rz * vr + uz * vu;
  spend((P.slick > .3 ? 13 : wl > .1 ? 7.4 : 1) * dt * (P.leap > 0 ? .2 : 1)); if (P.slick > .4) hint('slick');
  P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
  if (nearSurface(P.x, P.y + R, P.z, R + .55)) { const d = R + .012; P.x = NEAR.x + NEAR.nx * d; P.y = NEAR.y + NEAR.ny * d - R; P.z = NEAR.z + NEAR.nz * d; }
  bodyPush(); P.yaw += angDiff(Math.atan2(P.wnx, P.wnz), P.yaw) * (1 - Math.exp(-dt * 12));
  if (iy < 0 && FEET.gy > .66) { setState('ground'); P.coy = .1; P.cool = .25; } if (P.stam <= 0) { P.cool = .6; P.vx = nx / hl * 1.2; P.vz = nz / hl * 1.2; P.vy = -.5; setState('air'); }
}

/* soaking, drying, catching fire */
// Water adds weight to an unfolded letter. A replay needs exactly
// the same absorption, shelter and drying even with pickups disabled.
function wetCoat(dt,depth,i) {
  const up = P.y - cH[i]; let q = 0;
  if (depth > .9) P.wet = 1; else if (SKY.rain > .02 && !under(P.x, P.y + 1, P.z)) P.wet = Math.min(1, P.wet + SKY.rain * dt * .075);
  if (cFire[i] > .15 && up < 2.4) q += cFire[i] * (up < 1.1 ? 1.15 : 1.15 * (1 - (up - 1.1) / 1.3)) * (P.state === 'glide' ? .5 : 1);
  let warm = cHot[i] * .5; for (const f of FIRES) { if (f.me || f.hand || f.o === P.carry && f.o) continue; const d = Math.hypot(f.x - P.x, f.y - P.y - .7, f.z - P.z); if (d < f.r + .75) q += f.k * 1.1; if (d < 5) warm = Math.max(warm, f.k * (1 - d / 5)); }
  P.wet = Math.max(0, P.wet - dt * (.016 + .0022 * SKY.u + warm * .22) * (depth > .3 ? 0 : 1)); if (q > 0 && P.wet > 0) { const u = Math.min(P.wet, q * dt * .16); P.wet -= u; q = 0; }
  return q;
}
function bodyWeather(dt, depth, wLev) {
  const i = cellOf(P.x, P.z);
  let q=wetCoat(dt,depth,i);
  if(P.tumble>0)q=0;
  if (P.burning > 0) {
    P.burning -= dt; P.scorch += dt; if (q > .3) P.burning = Math.max(P.burning, 1.6); if (P.wet > .4 || depth > .5) { P.burning = 0; sfx('hiss', P.x, P.y, P.z); } if (P.burning <= 0) { P.burning = 0; P.heat = 0; } if (P.scorch > 5) { fold('fire'); STAT.singed++; }
  } else { P.scorch = Math.max(0, P.scorch - dt * .6); P.heat = Math.max(0, P.heat + q * dt - dt * .35); if (P.heat > .85) { P.burning = 2.6; P.heat = 0; sfx('ignite', P.x, P.y, P.z); hint('onfire'); STAT.singed++; } }
  if (P.match > 0) { airAt(P.x, P.y + 1, P.z, AIR); P.match -= dt * (1 + .06 * Math.hypot(AIR.x, AIR.z)); if (P.wet > .6 || depth > .8 || SKY.rain > .08 && !under(P.x, P.y + 1, P.z)) { P.match = 0; hint('fizzle'); } if (P.match <= 0) { P.match = 0; sfx('hiss', P.x, P.y, P.z); } }
  // Reaching over the rim heats the wick from any direction. Thrown matches
  // and burning objects still work from a distance.
  if(P.match>0&&inReachOfWick()){
    P.yaw+=angDiff(Math.atan2(P.x-LAMP.x,P.z-LAMP.z),P.yaw)*(1-Math.exp(-dt*14));
    LAMPWICK.heat+=dt*1.42;
  }
  const f = .62; P.hx = P.x - Math.sin(P.yaw) * f + Math.cos(P.yaw) * .25; P.hy = P.y + 1.15; P.hz = P.z - Math.cos(P.yaw) * f - Math.sin(P.yaw) * .25;
  P.safeT -= dt; if (P.state === 'ground' && P.safeT <= 0 && !P.on && !caravan.rider && !airborneShoal&&!(P.z>330&&stoodOnSheet()) && P.ny > .8 && depth < .4 && P.burning <= 0 && cFire[i] === 0 && cHeat[i] < .1 && P.fade <= 0) { P.safe.push([P.x, P.y, P.z]); if (P.safe.length > 3) P.safe.shift(); P.safeT = 1; }
  for (const [x, z] of MATCHBOOKS) if (P.matches < 5 && Math.abs(P.x - x) < 1.7 && Math.abs(P.z - z) < 1.7 && Math.abs(P.y - groundAt(x, z)) < 3) { P.matches = 5; sfx('pick'); hint('matches'); }
  for (const L of LETTERS) if (trip.trial<0 && !STAT.found.includes(L.id) && Math.hypot(P.x - L.x, P.y + .8 - L.y, P.z - L.z) < (L.held?1.9:L.id==='loft'?2.32:1.55)) { collectLetter(L); }
}

function collectLetter(L){
  if(L.held){
    const t=THINGS.find(t=>t.letter===L.id);
    if(t)t.letter=null;
    L.held=0;
  }
  STAT.found.push(L.id);P.max+=PLEAT;P.stam=P.max;P.tired=false;sfx('letter');onLetter(L);
}

/* hands */
function pickupTarget() {
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), hx = P.x + fx * .7, hz = P.z + fz * .7; let best = 1.75, pick = null;
  for (const t of THINGS) { if (t.gone || t.kind === 'match' || t.fixed || (t.rope && !t.rope.cut)) continue; let d = Math.hypot(t.x - hx, (t.y - P.y - .6) * .8, t.z - hz); if (t.b) d = Math.min(d, Math.hypot((t.x + t.b.x) / 2 - hx, ((t.y + t.b.y) / 2 - P.y - .6) * .8, (t.z + t.b.z) / 2 - hz), Math.hypot(t.b.x - hx, (t.b.y - P.y - .6) * .8, t.b.z - hz)); d -= t.r * .6; if (d < best) { best = d; pick = t; } }
  return pick;
}
function pickUp(){
  const pick=pickupTarget();
  if (!pick || !['ground', 'swim', 'air'].includes(P.state)) return; if (pick.burning > 0 && pick.kind !== 'lantern') { hint('hot'); return; } P.carry = pick; pick.held = true; pick.asleep = false; P.match = 0; sfx('grip'); hint(pick.kind);
}
function letGo(force) {
  const t = P.carry; if (!t) return; P.carry = null; t.held = false; poke(t); const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), k = t.thro * force, cp = Math.cos(IN.pitch), th = force ? 1 : 0; let dx = fx, dz = fz; if (th) { dx = -Math.sin(IN.cam); dz = -Math.cos(IN.cam); P.yaw = Math.atan2(-dx, -dz); }
  if (t.kind !== 'lantern') { t.x = P.x + dx * (.55 + t.r); t.z = P.z + dz * (.55 + t.r); t.y = Math.max(P.y + (th ? 1.3 : .75), groundAt(t.x, t.z) + t.r); B1.x = t.x; B1.y = t.y; B1.z = t.z; if (groundAt(t.x, t.z) > P.y + 1.6) { t.x = P.x; t.z = P.z; t.y = P.y + 1.8; } }
  if (t.b) { const a = Math.atan2(dz, dx) + Math.PI / 2; t.x -= Math.cos(a) * t.len / 2; t.z -= Math.sin(a) * t.len / 2; t.b.x = t.x + Math.cos(a) * t.len; t.b.z = t.z + Math.sin(a) * t.len; t.b.y = t.y; }
  t.vx = P.vx * .7 + dx * 11 * k * cp; t.vz = P.vz * .7 + dz * 11 * k * cp; t.vy = (th ? 3.4 + Math.max(0, Math.sin(IN.pitch)) * 8 : 0) * (.4 + .6 * t.thro) + (t.kind === 'lantern' ? P.vy : 0); if (t.b) { t.b.vx = t.vx; t.b.vy = t.vy; t.b.vz = t.vz; } sfx(th ? 'throw' : 'grip');
}
const dryHands = () => { if (P.wet > .38 || P.state === 'swim') { hint('damp'); sfx('fizzle'); return false; } if (SKY.rain > .08 && !under(P.x, P.y + 1, P.z)) { hint('rainmatch'); sfx('fizzle'); return false; } return true; };
function useHands() {
  const t = P.carry;
  if (t) { if (t.kind === 'lantern' && !t.burning) { if (P.matches <= 0) { hint('nomatch'); return; } if (t.wet > .35) { hint('damp'); return; } if (!dryHands()) return; P.matches--; STAT.struck++; t.heat = 1; sfx('strike'); } else letGo(1); return; }
  if (P.match > 0) {
    const aim = matchLaunch(IN.cam, IN.pitch);
    spawn('match', P.x, P.z, {
      ...aim, fuel: Math.min(7, P.match + 2), burning: 1, once: 1
    });
    P.match = 0; P.yaw = Math.atan2(Math.sin(IN.cam),Math.cos(IN.cam)); sfx('throw'); onMatchCast(); return;
  }
  if (P.state !== 'ground' && P.state !== 'air') return; if (P.matches <= 0) { hint('nomatch'); return; } if (!dryHands()) return; P.matches--; STAT.struck++; P.match = 9; sfx('strike'); hint('lit');
}
function carryStep() {
  const t = P.carry; if (!t) return; if (t.gone) { P.carry = null; t.held = false; return; } const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
  if (t.kind === 'lantern') { t.x = P.x + fx * .1; t.y = P.y + 2.75; t.z = P.z + fz * .1; } else if (t.b) { const a = Math.atan2(fz, fx) + Math.PI / 2; t.x = P.x + fx * .25 - Math.cos(a) * t.len / 2; t.y = P.y + 1.75; t.z = P.z + fz * .25 - Math.sin(a) * t.len / 2; t.b.x = t.x + Math.cos(a) * t.len; t.b.y = t.y; t.b.z = t.z + Math.sin(a) * t.len; t.yaw = a; } else { t.x = P.x + fx * (.5 + t.r * .75); t.y = P.y + .95 + t.r * .3; t.z = P.z + fz * (.5 + t.r * .75); t.yaw = -P.yaw; }
  if (t.burning > .2 && t.kind !== 'lantern') { hint('hot'); letGo(0); }
  const w = waterAt(P.x, P.z); if (t.kind === 'weight' && w > groundAt(P.x, P.z) && P.y < w - 1.1) { spend(6.5 * STEP); P.wet = 1; if (P.stam <= 0) { letGo(0); P.stam = 14; P.tired = false; setState('swim'); hint('breath'); } }
}

/* what the map at the end is drawn from */
// The saved map and the live ink use the same decimal representation.
// JSON writes both signs of zero as 0.
const inkMetre=n=>Number(n.toFixed(1))||0;
function logStep(dt, x0, y0, z0, boarding=false, flying=false) {
  if (STAT.done || paperBird.borrowed) return; STAT.t += dt; const d = Math.hypot(P.x - x0, P.y - y0, P.z - z0), dy = P.y - y0; if (d > 3) return; const st = flying?'glide':P.state, U = STAT.up;
  if(boarding){STAT.lantern+=d;U.lantern+=Math.max(0,dy);}else if(onSilkLine()){STAT.silk=(STAT.silk||0)+d;U.silk=(U.silk||0)+Math.max(0,dy);}else if (st === 'climb') { STAT.climb += d; if (dy > 0) U.climb += dy; } else if (st === 'glide') { STAT.glide += d; if (dy > 0) { const h = P.air.hot, l = Math.max(0, P.air.lift), s = h + l || 1; U.hot += dy * h / s; U.wind += dy * l / s; } } else if (st === 'hang') { STAT.lantern += d; if (dy > 0) U.lantern += dy; } else if (st === 'swim') STAT.swim += d; else { STAT.foot += st === 'ground' ? d : 0; if (dy > 0) U.foot += dy; }
  STAT.trackT -= dt; if (STAT.trackT <= 0) {
    STAT.trackT = .5; const m = boarding||caravan.rider?'l':onSilkLine()?'k':{ ground: 'r', air: 'r', climb: 'c', glide: P.air.hot > 2.5 ? 'h' : 'g', swim: 's', hang: 'l' }[st]; STAT.track.push([inkMetre(P.x), inkMetre(P.y), inkMetre(P.z), m,...(STAT.breakLine?[1]:[])]);STAT.breakLine=false;
    const r = REGION(P.x, P.y, P.z), L = STAT.regions; if (r === STAT.regNow) STAT.regT = (STAT.regT || 0) + .5; else { STAT.regNow = r; STAT.regT = 0; } if (STAT.regT >= 3 && L[L.length - 1] !== r) L.push(r);
  }
}
const STEP = 1 / 120;
