/* ---------- the day's weather ----------
   Seeded by the UTC date, so everyone playing at the same moment has the same wind and
   rain at the same minute of their run. Clock time never leaks in: weather is a pure
   function of the seed and seconds since setting out. */
const today = () => {
  const d = new Date(), key = d.toISOString().slice(0, 10), n = Math.round((Date.parse(key) - Date.UTC(2026, 11, 25)) / 864e5) + 1;
  return { key, n, label: d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + ' ' + d.getUTCFullYear() };
};
let DAY = today();
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const compassFrom = a => COMPASS[Math.round((Math.atan2(-Math.cos(a), Math.sin(a)) / DEG + 360) / 45) % 8]; // a = heading the wind blows toward, x=cos z=sin
const WIND_WORD = u => u < 4.6 ? 'light' : u < 6.2 ? 'steady' : u < 7.8 ? 'fresh' : 'strong';
function makeWeather(key) {
  const R = rng(strHash('deckle/' + key)), wind = [], rain = [];
  let a = R() * TAU, t = 0;
  while (t < 5400) { wind.push({ t, a, u: 4 + R() * 4.6 }); t += 150 + R() * 170; a += (R() < .5 ? -1 : 1) * (25 + R() * 95) * DEG; }
  t = 85 + R() * 150; while (t < 5400) { const len = 42 + R() * 58; rain.push({ t0: t, t1: t + len, k: .6 + R() * .4 }); t += len + 130 + R() * 230; }
  return { key, wind, rain, salt: R() * 900, tune: Array.from({ length: 16 }, () => R()) };
}
const SKY = { t: 0, dx: 1, dz: 0, a: 0, u: 5, rain: 0, cloud: 0, next: null };
let WX = makeWeather(DAY.key);
function readWeather(t,sky=SKY) {
  // The last shower can end after minute 90. Allow time to clear before the cycle repeats.
  t %= 5580;
  const w = WX.wind; let i = 0; while (i < w.length - 1 && w[i + 1].t <= t) i++;
  let a = w[i].a, u = w[i].u; if (i > 0) { const k = ss(0, 22, t - w[i].t); a = w[i - 1].a + angDiff(w[i].a, w[i - 1].a) * k; u = lerp(w[i - 1].u, u, k); }
  a += angDiff(w[0].a,a)*ss(5470,5580,t); u=lerp(u,w[0].u,ss(5470,5580,t));
  a += (vnoise(t * .05 + WX.salt, 2.5) - .5) * .35; sky.t = t; sky.a = a; sky.dx = Math.cos(a); sky.dz = Math.sin(a);
  sky.gust = vnoise(t * .16 + WX.salt, 9.5); sky.u = u * (.78 + sky.gust * .5);
  sky.rain = sky.cloud = 0; sky.next = null;
  for (const r of WX.rain) { if (r.t0 - 30 > t) { sky.next = r; break; } if (t > r.t1 + 20) continue; sky.rain = Math.max(sky.rain, r.k * ss(r.t0, r.t0 + 7, t) * (1 - ss(r.t1 - 6, r.t1, t))); sky.cloud = Math.max(sky.cloud, ss(r.t0 - 28, r.t0 - 4, t) * (1 - ss(r.t1 - 4, r.t1 + 18, t))); if (t < r.t0) sky.next = r; }
  return sky;
}
const forecast = () => {
  const a = WX.wind[0], b = WX.wind[1], s = WX.rain.filter(r => r.t0 < 780), m = v => Math.max(1, Math.round(v / 60));
  return { wind: `${WIND_WORD(a.u)[0].toUpperCase() + WIND_WORD(a.u).slice(1)} wind from the ${compassFrom(a.a)}, turning ${compassFrom(b.a)} after ${m(b.t)} minutes`, rain: s.length ? `${s.length === 1 ? 'One shower' : s.length === 2 ? 'Two showers' : 'Three or more showers'}, the first around minute ${m(s[0].t0)}` : 'Dry' };
};

/* Lee and lift. LEE is the height of the wind shadow over each grid node; SMOOTH is the
   shape of the land as the wind feels it. */
const LEE = new Float32Array(NV * NV), SMOOTH = new Float32Array(NV * NV), GRX = new Float32Array(NV * NV), GRZ = new Float32Array(NV * NV);
(() => {
  let a = Float32Array.from(VY, v => Math.max(0, v)), b = new Float32Array(NV * NV);
  for (let pass = 0; pass < 3; pass++) {
    for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) { let s = 0; for (let d = -2; d <= 2; d++) s += a[j * NV + clamp(i + d, 0, N)]; b[j * NV + i] = s / 5; }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) { let s = 0; for (let d = -2; d <= 2; d++) s += b[clamp(j + d, 0, N) * NV + i]; a[j * NV + i] = s / 5; }
  }
  SMOOTH.set(a);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) { const k = j * NV + i; GRX[k] = (a[j * NV + Math.min(N, i + 1)] - a[j * NV + Math.max(0, i - 1)]) / (2 * CELL); GRZ[k] = (a[Math.min(N, j + 1) * NV + i] - a[Math.max(0, j - 1) * NV + i]) / (2 * CELL); }
})();
const bil = (A, x, z) => { const u = clamp((x + HALF) / CELL, 0, N - .001), v = clamp((z + HALF) / CELL, 0, N - .001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * NV + i; return lerp(lerp(A[k], A[k + 1], f), lerp(A[k + NV], A[k + NV + 1], f), g); };
let leeAngle = 99;
function castLee(force) {
  if (!force && Math.abs(angDiff(SKY.a, leeAngle)) < .12) return; leeAngle = SKY.a; const dx = SKY.dx, dz = SKY.dz;
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) {
    let m = -20; const x = i * CELL - HALF, z = j * CELL - HALF;
    for (let d = 7; d < 120; d *= 1.32) { const u = Math.round((x - dx * d + HALF) / CELL), v = Math.round((z - dz * d + HALF) / CELL); if (u < 0 || v < 0 || u > N || v > N) break; const h = VY[v * NV + u] - d * .34; if (h > m) m = h; }
    LEE[j * NV + i] = m;
  }
}
