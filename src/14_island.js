/* ---------- what stands on the island ---------- */
const STATIC = new Sheet(), SHELTER = [], TABS = [], CONF = [], RESTS = [];
const LAMP = { x: MX, z: MZ, y: 0 };
const shelter = (x, z, r, y, group = 0) => SHELTER.push({ x, z, r, y, group });
const under = (x, y, z, roofs = SHELTER) => { for (const s of roofs) if (y < s.y && groupOn[s.group] && (x - s.x) ** 2 + (z - s.z) ** 2 < s.r * s.r) return true; return false; };

/* the lamp house on the Colophon */
{
  const g = groundAt(MX, MZ), S = STATIC.at(MX, g, MZ, .2);
  S.ring(8, 5.6, -1.5, 5.5, .28, INK.bone, INK.cream).disc(8, 5.5, .28, INK.cream); S.ring(8, 4.4, .28, 4.3, .56, INK.bone, INK.cream).disc(8, 4.3, .56, INK.paper);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.box(a * 2.75, 3.6, b * 2.75, .46, 6.2, .46, INK.red, INK.red);
  S.ring(10, 6.1, 6.3, .95, 10.6, INK.red, INK.brick, .14); S.ring(6, .95, 10.6, .7, 12.2, INK.paper, INK.cream); S.ring(6, 1.15, 12.2, 0, 13.6, INK.red, INK.brick);
  S.box(0, 16.4, 0, .16, 6.4, .16, INK.plum); S.ring(8, 1, .56, .55, 1.5, INK.slate, INK.indigo, .1); S.ring(12, .55, 1.5, 1.7, 2.35, INK.gold, INK.straw, .12).disc(12, 1.4, 1.95, INK.char);
  LAMP.y = g + 2.4; LAMP.top = g + 19.4; shelter(MX, MZ, 5.9, g + 7);
}

/* the Dog-Ear: a page the size of a cliff, one corner turned down */
const DOGEAR = { x: 128, z: 86, yaw: -.75,
  outline:[[-11.5,-1],[-10.4,19],[-5,27],[4,28],[10.8,17],[11.6,-1],[5.8,-1],[5,11.5],[0,17],[-4.8,12],[-6,-1]] };
{
  const g = groundAt(DOGEAR.x, DOGEAR.z) - 1, S = STATIC.at(DOGEAR.x, g, DOGEAR.z, DOGEAR.yaw);
  S.slab(DOGEAR.outline, 4.6, 0xbd3534, INK.plum);
  S.plate([4, 28, 2.35], [10.8, 17, 2.35], [2.6, 17.4, 4.1], .25, INK.paper, INK.cream);
  DOGEAR.tabs = [[-9.6, 13, INK.gold], [-7.4, 21, INK.teal]].map(([u, v, c]) => [...S.T([u, v, 3]), c]);
  DOGEAR.hang = S.T([0, 16.9, 0]); DOGEAR.y = g; DOGEAR.top = S.T([0, 27.6, 0]); shelter(DOGEAR.x, DOGEAR.z, 4, g + 12);
}

/* the broken bridge over the Gutter */
{
  const a = LOWPATH[LOWPATH.length - 1], b = MIDPATH[0], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
  const S = STATIC.at(a[0], a[2], a[1], yaw);
  S.box(0, -.08, 2.2, 2.8, .3, 7, INK.kraft, INK.card); S.box(.2, -.2, 6, 2.3, .24, 1.2, INK.kraft, INK.card); S.box(0, -.08, L - 2, 2.8, .3, 6.6, INK.kraft, INK.card);
  for (const z of [-.6, 4.6, L - 4.4, L + .6]) for (const x of [-1.5, 1.5]) S.box(x, .3, z, .22, 2.4, .22, INK.plum, INK.gold);
}

/* the Old Post: half a roof, and a chimney that is all chimney */
const POST = { x: -65.6, z: -139.2 },shutter=new Sheet();
{
  const g = groundAt(POST.x, POST.z), S = STATIC.at(POST.x, g, POST.z), a = INK.teal, b = INK.pine, H = 16; POST.y = g;
  S.box(0, H / 2, -2.1, 4.7, H, .5, a, INK.cream); S.box(2.1, H / 2, 0, .5, H, 3.7, b, INK.cream); S.box(-2.1, H / 2, 0, .5, H, 3.7, b, INK.cream); shutter.at(POST.x,g,POST.z).box(0, (H + 2.7) / 2, 2.1, 4.7, H - 2.7, .5, a, INK.cream);
  S.box(1.8, 1.35, 2.1, 1.1, 2.7, .5, a); S.box(-1.8, 1.35, 2.1, 1.1, 2.7, .5, a); S.box(0, 14.5, -1.2, 3.7, .22, 1.35, INK.kraft, INK.card);
  S.box(4.2, 1.7, 5.5, .4, 4.6, 6.4, INK.cream, INK.paper); S.box(-4.2, 1.2, 4.6, .4, 3.6, 4.6, INK.cream, INK.paper); S.box(-2.9, .9, 8.6, 2.6, 3, .4, INK.cream, INK.paper); S.box(3.4, 1.4, 8.6, 1.9, 4, .4, INK.cream, INK.paper);
  shutter.box(.4, 4.1, 4.6, 9.4, .24, 4.6, INK.brick, INK.coral);
  POST.loft = [POST.x, g + 14.7, POST.z - 1.2]; shelter(POST.x, POST.z + 4.6, 2.9, g + 4); shelter(POST.x, POST.z, 1.9, g + 13); CONF.push([POST.x, POST.z, 1.2, 1, 21]);
}

/* the Sitting Crane */
const CRANE = { x: 104, z: -136 };
{
  const g = groundAt(CRANE.x, CRANE.z), S = STATIC.at(CRANE.x, g, CRANE.z, 2.5), w = INK.paper, c = INK.lilac; CRANE.y = g;
  S.box(0, 1, 0, 7.4, 3.2, 7.4, INK.slate, INK.bone);
  const T = [0, 11, 0], B = [0, 2.2, 0], F = [0, 7, 5], K = [0, 7, -5], L = [-3.2, 7.4, 0], R = [3.2, 7.4, 0];
  for (const [p, q, r, k] of [[T, F, R, w], [T, R, K, c], [T, K, L, w], [T, L, F, c], [B, R, F, c], [B, K, R, w], [B, L, K, c], [B, F, L, w]]) S.tri(p, q, r, k);
  const spike = (s, tip) => { const a = [-1.3, 7.4, 3.2 * s], b = [1.3, 7.4, 3.2 * s], u = [0, 9.9, 1.6 * s], d = [0, 5.2, 4.4 * s]; S.tri(a, u, tip, w).tri(u, b, tip, c).tri(b, d, tip, w).tri(d, a, tip, c); };
  spike(1, [0, 19, 10]); spike(-1, [0, 18, -10.5]); S.plate([0, 19, 10], [.05, 16.8, 13], [0, 17.2, 9.4], .5, INK.red, INK.brick);
  for (const s of [1, -1]) S.plate([0, 10.7, 3.6], [0, 10.7, -3.6], [s * 15.5, 15.4, -1.5], .34, w, c);
  CRANE.top = S.T([12, 14.8, -1.4]); for (const s of [6, -6]) { const p = S.T([s, 12, 0]); shelter(p[0], p[2], 3, p[1]); }
}

/* index tabs: somewhere to rest on a tall face. Climb up through one from below; stand on it from above. */
function tabAt(x, y, z, yaw, col) {
  RESTS.push({x,y:y+.1,z,yaw,col});
  const S = STATIC.at(x, y, z, yaw); S.solid = false; S.box(0, 0, 0, 2.4, .2, 2.4, col); S.solid = true; const q = [[-1.2, .1, -1.2], [-1.2, .1, 1.2], [1.2, .1, 1.2], [1.2, .1, -1.2]].map(v => S.T(v)); addSolid(q[0], q[1], q[2], 0, 1); addSolid(q[0], q[2], q[3], 0, 1); }
function tab(cx, cz, deg, y, rOut, rIn, col) {
  const a = deg * DEG, dx = Math.cos(a), dz = Math.sin(a); let r = rOut; while (r > rIn && groundAt(cx + dx * r, cz + dz * r) < y) r -= .08;
  tabAt(cx + dx * (r + .35), y, cz + dz * (r + .35), Math.atan2(dx, dz), col); TABS.push([cx + dx * (r + .8), y, cz + dz * (r + .8)]);
}
for (const [x, y, z, c] of DOGEAR.tabs) { tabAt(x, y, z, DOGEAR.yaw, c); TABS.push([x, y, z]); }
tab(MX, MZ, 88, 95, 42, 26, INK.teal);
tab(SPINDLE.x, SPINDLE.z, -20, 12, 27, 14, INK.gold); tab(SPINDLE.x, SPINDLE.z, 25, 33.5, 19, 9, INK.rose); tab(SPINDLE.x, SPINDLE.z, -30, 57, 12, 3, INK.teal);

/* roofs over the damp places, and the lip of the falls */
{
  STATIC.at(POOL.x, 0, POOL.z).box(-16, 21.4, 0, 12.5, .5, 11, INK.slate, INK.moss).box(-17.2, 56.9, 0, 6, .5, 5.6, INK.slate, INK.slate); shelter(POOL.x - 16.5, POOL.z, 4.4, 21);
}
/* The thorn gate stands on a hill on one side and over a cliff on the
   other. Sink the long masonry pier into the actual rock at its footing.
   Keep the lane clear for a throw from beneath the striped awning. */
const GATE=(()=>{
  const [x,z]=pol(336.8,93.5),g=groundAt(x,z);
  const slate=0x38465a,blue=0x5d7280,stone=0x99755c,cream=0xffdf99;
  const red=0xa33a26,copper=0xd35b31,brass=0xe49d40,oak=0x522f30;
  const S=STATIC,yaw=.1;
  for(const sign of [-1,1]){
    const dx=sign*5.03-.21;
    const px=x+Math.cos(yaw)*dx,pz=z-Math.sin(yaw)*dx;
    const low=Math.min(-2,groundAt(px,pz)-g-4);
    S.at(px,g,pz,yaw);
    S.ring(6,1.18,low,.978,.58,slate,blue);
    S.ring(6,.978,.58,.704,.96,stone,cream).ring(6,.704,.96,.565,3.41,red,copper,.17);
    S.ring(6,.565,3.41,.816,3.84,oak,brass).ring(6,.816,3.84,.962,4.29,slate,blue);
    S.solid=false;
    for(const y of [.33,.53,1.09,3.29,3.41]){
      const r=y<.8?1.04:y<2?.733:.61;
      S.ring(6,r,y,r,y+.081,brass,cream);
    }
    for(let y=-1;y>low+.65;y-=2.52){
      const r=lerp(1.244,1.03,(y-low)/(.58-low));
      S.ring(6,r,y,r,y+.158,stone,slate);
    }
    for(const d of [-1,1]){
      S.box(0,3.87,1.36*d,.266,.31,3.03,oak,red);
      S.box(0,3.81,2.837*d,.31,.394,.155,brass,cream);
      S.box(0,3.24,2.39*d,.026,1.097,.036,oak);
      S.box(0,2.66,2.39*d,.372,.527,.351,copper);
      S.box(0,2.64,2.39*d,.387,.342,.373,cream);
      S.box(0,2.18,2.39*d,.041,.57,.042,red);
    }
    S.solid=true;
  }
  S.at(x-.2,g+4.5,z,yaw);
  S.box(0,0,0,12.58,.5,5.4,0xa84c37,INK.moss);
  S.solid=false;
  for(const d of [-1,1]){
    S.box(0,-.214,2.614*d,13.01,.17,.281,oak,brass);
    S.box(0,.148,2.697*d,13.08,.083,.104,brass);
    for(let j=-4;j<=4;j++)S.box(j,-.302,2.57*d,.14,.173,.487,j%2?red:brass);
    for(const side of [-1,1]){
      const a=2.49*d;
      S.plate([side*4.76,-1.61,a],[side*4.76,-.229,a],[side*2.38,-.229,a],.191,oak,copper);
      S.tri([side*4.62,-1.36,a+d*.105],[side*4.62,-.434,a+d*.105],[side*2.98,-.434,a+d*.105],brass);
    }
  }
  for(let i=-9;i<=9;i++)S.box(i*.641,-.249,0,.057,.034,5.06,i%3?red:oak);
  S.solid=true;shelter(x,z,5.2,g+4.41);
  return {x,y:g,z};
})();
/* two planks left of the ledge bridge across the Flue */
STATIC.at(FLUE.x, 61.9, -94.7).box(5.6, 0, 0, 6.2, .3, 2.6, INK.kraft, INK.card).box(-6.1, 0, 0, 6.4, .3, 2.6, INK.kraft, INK.card);

/* the Folio, a ship that was folded too large */
const FOLIO = { x: 203, z: 58 };
{
  const S = STATIC.at(FOLIO.x, 1.1, FOLIO.z, .95, .07, .2), a = INK.paper, b = INK.sky, k = 6.6, V = (x, y, z) => [x * k, y * k, z * k], bow = V(0, 1.05, 2.3), stern = V(0, 1.05, -2.3), l = V(-1.1, .62, 0), r = V(1.1, .62, 0), kb = V(0, -.5, 1.3), ks = V(0, -.5, -1.3), pk = V(0, 1.95, 0);
  S.tri(bow, l, kb, a).tri(kb, l, ks, b).tri(ks, l, stern, a).tri(bow, kb, r, b).tri(kb, ks, r, a).tri(ks, stern, r, b).quad(V(0, .42, 1.75), r, V(0, .42, -1.75), l, INK.cream);
  const f = V(0, .42, 1.15), g = V(0, .42, -1.15), p = V(.62, .42, 0), q = V(-.62, .42, 0); S.tri(pk, f, p, INK.rose).tri(pk, p, g, INK.coral).tri(pk, g, q, INK.rose).tri(pk, q, f, INK.coral);
  FOLIO.top = S.T(pk);
}
/* the Mill on the west mound, turning into the wind; its sails are drawn with the pinwheels */
const MILL = { x: -128, z: 48 };
{
  const g = groundAt(MILL.x, MILL.z), S = STATIC.at(MILL.x, g, MILL.z, .3); MILL.y = g + 12.6;
  S.ring(8, 3, -1.5, 2.7, .5, INK.slate, INK.bone).disc(8, 2.7, .5, INK.bone); S.ring(8, 2.3, .5, 1.5, 11.4, INK.paper, INK.sky, .04); S.ring(8, 1.9, 11.4, 1.9, 11.8, INK.red, INK.brick).disc(8, 1.9, 11.4, INK.brick, -1); S.ring(8, 1.9, 11.8, 0, 14.8, INK.red, INK.brick, .06); S.box(0, 1.6, -2.12, 1, 2.2, .3, INK.plum);
}
/* Blot, a whale, asleep off the north shore */
const WHALE = { x: -30, z: -207, yaw: 1.25 };
{
  const S = STATIC.at(WHALE.x, .7, WHALE.z, WHALE.yaw), a = INK.indigo, b = 0x35568c, c = INK.paper; // nose at +z
  const R = [[0, 0, 13], [2.8, 2.2, 9.5], [4.2, 4, 3.5], [3.8, 3.7, -2.5], [2.3, 2.4, -8], [.8, 1.2, -12.5]], P = (r, k) => { const [w, h, z] = R[r]; return [[-w, -1.4, z], [-w * .72, h * .72, z], [0, h * 1.12, z], [w * .72, h * .72, z], [w, -1.4, z]][k]; };
  for (let k = 0; k < 4; k++) S.tri(P(0, 0), P(1, k), P(1, k + 1), k % 2 ? a : b); for (let r = 1; r < 5; r++) for (let k = 0; k < 4; k++) S.quad(P(r, k), P(r + 1, k), P(r + 1, k + 1), P(r, k + 1), (k + r) % 2 ? a : b);
  for (const s of [1, -1]) { for (let r = 0; r < 3; r++) { const A = P(r, s > 0 ? 4 : 0), B = P(r + 1, s > 0 ? 4 : 0), D = v => [v[0] * 1.012 + s * .03, v[1] + (r ? .95 : .55), v[2]]; S.quad(A, B, D(B), D(A), c); } S.box(s * 3.02, 1.75, 7.4, .3, .46, .46, INK.char); S.plate([s * 3.5, .4, 4], [s * 7.4, -.2, .4], [s * 3.6, .3, .8], .35, b, a); }
  WHALE.top = S.T([0, 4.6, 3.2]); WHALE.tail = S.T([0, .9, -12.3]);
}
/* boulders: crumpled sheets gone hard */
const BOULDERS = [[-14, 158, 1.8], [22, 172, 1.4], [46, 150, 2.1], [-44, 142, 2.4], [18, 118, 1.5], [-4, 78, 2.6], [34, 58, 2.2], [66, 118, 1.7], [100, 58, 2.2], [112, 40, 1.6], [134, 8, 2], [160, -10, 1.9], [128, -26, 1.6], [104, -30, 2.3], [128, -60, 1.7], [88, -112, 2.6], [40, -134, 2.1], [14, -140, 1.7], [-22, -132, 2.2], [-40, -122, 2.7], [-96, -118, 2.3], [-128, -84, 2], [-132, -8, 2.6], [-118, 26, 2.2], [-146, 66, 1.7], [-90, 58, 2], [-30, 44, 2.3], [-24, 26, 1.8], [58, 10, 1.6], [-100, -44, 1.5], [-46, 12, 1.7], [40, -10, 1.3], [84, -24, 1.7], [60, -72, 1.4], [168, 34, 2.2], [-160, 14, 1.5], [-160, -60, 1.9]];
BOULDERS.forEach(([x, z, r], i) => STATIC.at(x, groundAt(x, z) + r * .35, z, i * 1.7, .2, .1).lump(r, .82, i * 13 + 3, i % 4 ? INK.bone : INK.lilac, i % 4 ? INK.cream : INK.paper));
STATIC.m = null;

// Keep the exact triangles up through the landmarks. The folding map
// reprojects these before the village kit is added to the same sheet.
const townBoundary=STATIC.c.length;

/* ---------- things that burn but do not move ----------
   Parasol trees and shred thickets share the objects' fire and water rules. */
const PLANTS = [];
const touchesCrossing=(x,z,margin=0)=>x>61-margin&&x<101+margin&&Math.abs(z+132.8)<4.1+margin;
const plant = o => { o.i = PLANTS.length; Object.assign(o, { heat: 0, wet: 0, burning: 0, fuel: o.fuel0, gone: 0, grow: 1, hot: 0 }); PLANTS.push(o); return o; };
function parasol(x, z, h, r, tint) {
  const g = groundAt(x, z), grp = newGroup(), P = (n, k, y, q = 0) => [x + Math.cos((n + q) / 6 * TAU) * k, y, z + Math.sin((n + q) / 6 * TAU) * k];
  for (let i = 0; i < 6; i++) { const a = P(i, .27, g - .6), b = P(i + 1, .27, g - .6), c = P(i + 1, .22, g + h + .55), d = P(i, .22, g + h + .55); addSolid(a, d, c); addSolid(a, c, b); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; addSolid([x, g + h + .5, z], [x + Math.cos(b) * r, g + h - r * .24, z + Math.sin(b) * r], [x + Math.cos(a) * r, g + h - r * .24, z + Math.sin(a) * r], grp, 1); }
  shelter(x, z, r * .92, g + h, grp); return plant({ kind: 'tree', x, y: g + h - .3, base: g, z, h, r, tint, group: grp, fuel0: 13, ign: .9 });
}
function thicket(x, z, r, dry = 0) {
  const g = groundAt(x, z), grp = newGroup(), S = new Sheet(); S.group = grp; S.at(x, g + r * .55, z, x + z).lump(r, 1.05, Math.floor(x * 7 + z), 0); return plant({ kind: 'thicket', x, y: g + r * .5, base: g, z, r, h: r, tint: hash2(x * 9, z * 9), group: grp, fuel0: 7, ign: .45, dry });
}
const RINGC = { x: -58, z: 79 };
for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; thicket(RINGC.x + Math.cos(a) * 5.6, RINGC.z + Math.sin(a) * 5.6, 1.62); }
for (const d of [-2.6, 0, 2.5]) thicket(GATE.x + d, GATE.z, 1.75, 1);
{
  const R = rng(4242), ok = (x, z, gap) => {
    const g = groundAt(x, z); if (g < 2.6 || slopeAt(x, z) < .86 || waterAt(x, z) > g - .3) return false;
    for (const p of [LOWPATH, MIDPATH, HIGHPATH]) if (nearest(p, x, z).d < 5.5) return false;
    if (nearest(RAVINE, x, z).d < 11 || Math.abs(x - FLUE.x) < 13 && z < -88 || Math.hypot(x - MX, z - MZ) < 24) return false;
    for (const [a, b, r] of [[DOGEAR.x, DOGEAR.z, 17], [POST.x, POST.z + 3, 12], [CRANE.x, CRANE.z, 15], [RINGC.x, RINGC.z, 11], [0, 42, 12], [POOL.x, POOL.z, 17], [TARN.x, TARN.z, 23], [0, 186, 16], [0, 160, 9], [-128, 48, 12]]) if (Math.hypot(x - a, z - b) < r) return false;
    return !PLANTS.some(p => Math.hypot(p.x - x, p.z - z) < gap);
  };
  const groves = [[-26, 128, 26, 8], [44, 112, 22, 5], [146, 74, 26, 7], [132, -8, 26, 6], [70, -140, 34, 9], [-110, -100, 36, 9], [-34, -138, 20, 4], [-20, 62, 24, 5], [-140, 44, 26, 5], [96, -8, 20, 4], [60, -16, 22, 4], [-150, -70, 20, 3]];
  for (const [gx, gz, gr, n] of groves) for (let k = 0, t = 0; k < n && t < 90; t++) { const a = R() * TAU, d = Math.sqrt(R()) * gr, x = gx + Math.cos(a) * d, z = gz + Math.sin(a) * d; if(!touchesCrossing(x,z,2.8)&&ok(x, z, 5.4)) { parasol(x, z, 4.6 + R() * 2.6, 2.7 + R() * 1.1, R()); k++; } }
}

/* ---------- where small things begin ---------- */
const MATCHBOOKS = [[7, 172], [-47.5, 82], [116, 82], [-124, -34], [-79, -80], [60, -69], [-67.5, -133], [4, -4.5], [21, -61.5], [-171, 22], [-8, -128], [4.65,-45]];
const RACKS = [[18, 62], [-134, -30], [24, -146], [136, -84], [62, -16]];
const LETTERS = [
  { id: 'thicket', x: RINGC.x, z: RINGC.z, to: 'To whoever lives in the thicket', text: 'I planted this hedge of shreds to keep the wind out, and now it keeps me in. Please bring a match. Stand upwind of it when you do.' },
  { id: 'parcel', x: 0, z: 0, held: 1, to: 'Fragile. Hung up out of the damp', text: 'To open, burn the string. It will not mind where the fire comes from: a match, a spark, a ball of paper on a bad day. Do not stand underneath.' },
  { id: 'falls', x: 97.5, z: -45, to: 'Reply to your question about my wall', text: 'Nothing behind the falls has ever caught fire, and nothing has ever dried. The rock is too slick to climb, so I come and go by the front door, which is water.' },
  { id: 'tarn', x: TARN.x, z: TARN.z, to: 'To my glass paperweight', text: 'I dropped you in the Inkwell and went down after you. Paper floats. Paper holding glass does not. It was very quiet, and I let go when my breath ran short.' },
  { id: 'spindle', x: SPINDLE.x, z: SPINDLE.z, to: 'Weather note, from the Spindle', text: 'You can see which way the day is leaning from here. When wind meets the mountain it has nowhere to go but up. Open your letter on that side and so will you.' },
  { id: 'loft', x: POST.loft[0], z: POST.loft[2], y: POST.loft[1] + .9, to: 'Chimney post, last collection', text: 'We used to send letters up this chimney. Light the grate, open the sheet, hold on. The Flue in the north wall works the same way, and nobody swept that either.' }];
for (const L of LETTERS) if (L.y === undefined) L.y = groundAt(L.x, L.z) + .75;
const PINWHEELS = [[-9, 168], [12, 24], [-90, -60], [-60, -14], [DOGEAR.x + 14, DOGEAR.z - 12], [-16, -4], [12, -52], [-194, 34], [88, -128], [-104, 8], [76, -22]];
/* a line drawing in the turf that only makes sense from above */
const GLYPH = { x: 150, z: 48, a: -.5, w: 17, h: 11 };
const glyphAt = (x, z) => {
  const dx = x - GLYPH.x, dz = z - GLYPH.z, u = (dx * Math.cos(GLYPH.a) - dz * Math.sin(GLYPH.a)) / GLYPH.w, v = (dx * Math.sin(GLYPH.a) + dz * Math.cos(GLYPH.a)) / GLYPH.h; if (Math.abs(u) > 1.05 || Math.abs(v) > 1.08) return 0;
  const line = (d, w) => d < w; return line(Math.abs(Math.abs(u) - 1), .06) || line(Math.abs(Math.abs(v) - 1), .09) || (v < .25 && line(Math.abs(v - (.25 - Math.abs(u) * 1.25)), .1)) ? 1 : 0;
};
const REGION = (x, y, z) => {
  if(x*x+z*z>239*239)return seaRegion(x,z);
  const r = Math.hypot(x - MX, z - MZ), a = (Math.atan2(z - MZ, x - MX) / DEG + 360) % 360, near = (p, d) => Math.hypot(x - p.x, z - p.z) < d;
  if (r < 21 && y > 109) return 'the Colophon'; if (near(SPINDLE, 29)) return 'the Spindle'; if (near(TARN, 23) && y > 46) return 'the Inkwell'; if (near(POOL, 17)) return 'Vellum Falls';
  if (Math.abs(x - FLUE.x) < 8 && z < -91 && z > -140) return 'the Flue'; if (near(DOGEAR, 19)) return 'the Dog-Ear'; if (near(CRANE, 20)) return 'the Crane'; if (near(POST, 16)) return 'the Old Post'; if (near(FEN, 42)) return 'Blotter Fen';
  if (nearest(RAVINE, x, z).d < 7 && y < 12) return 'the Gutter';
  if (r < 47 && y > 78) return 'the Margin'; const R = ringAt(TIERS[0].r, a * DEG) + 8;
  if (r < R) return a > 138 && a < 238 ? 'the Spills' : a > 40 && a <= 138 ? 'the Spine' : 'the Long Fold';
  if (z > 118) return 'Flyleaf Beach'; if (x > 120) return 'Errata Shore'; if (x < -118) return 'Windrow Shore'; if (z < -100) return 'the Back Pages'; return 'the Ream';
};
