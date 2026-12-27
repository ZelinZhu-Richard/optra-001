/* ---------- the map: the page Tuck flies on, and the one you get at the end ---------- */
const MODE = { k: { n: 'by kite', c:'#a33371' }, a: { n: 'by Nightjar', c:'#763568' }, r: { n: 'on foot', c: '#23375f' }, c: { n: 'climbing', c: '#d8402c' }, g: { n: 'gliding', c: '#2489a8' }, h: { n: 'on hot air', c: '#ee7a18' }, l: { n: 'by lantern', c: '#c79300' }, s: { n: 'swimming', c: '#3fa79a' } };
const mapCache = {};
function islandPrint(S) {
  if (mapCache[S]) return mapCache[S]; const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data, H = new Float32Array(S * S), k = 2 * MAPX / S; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) H[j * S + i] = groundAt((i + .5) * k - MAPX, (j + .5) * k - MAPX);
  const T = [[.5, [226, 231, 190]], [15, [214, 226, 172]], [34, [248, 222, 168]], [60, [246, 190, 154]], [84, [232, 152, 150]], [104, [206, 168, 205]], [130, [246, 240, 248]]];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const q = j * S + i, h = H[q], o = q * 4, X = (i + .5) * k - MAPX, Z = (j + .5) * k - MAPX, hx = H[q + (i < S - 1 ? 1 : 0)], hz = H[q + (j < S - 1 ? S : 0)], w = waterAt(X, Z); let r, g, b, a = 255;
    if (h < w && w > 0) { r = 122; g = 190; b = 200; } else if (h < 0) { const e = [-.6, -2.4, -6].some(v => (h > v) !== (hx > v) || (h > v) !== (hz > v)); r = 96; g = 170; b = 186; a = e ? 150 : h > -.6 ? 70 : h > -2.4 ? 44 : h > -6 ? 22 : 0; }
    else { let n = 0; while (n < 5 && h > T[n + 1][0] - 3) n++; [r, g, b] = T[n][1]; const sh = clamp((h - hx) * .55 + (h - hz) * .35, -1.4, 1.4) / k * .16; r += sh * 95; g += sh * 95; b += sh * 95; const L = Math.floor(h / 6); if (L !== Math.floor(hx / 6) || L !== Math.floor(hz / 6)) { r *= .8; g *= .77; b *= .76; } const wd = cMat[cellOf(X, Z)]; if (wd === M_BLOT) { r *= .84; g *= .93; b *= .94; } }
    d[o] = clamp(r, 0, 255); d[o + 1] = clamp(g, 0, 255); d[o + 2] = clamp(b, 0, 255); d[o + 3] = a;
  }
  x.putImageData(im, 0, 0); return mapCache[S] = c;
}
const mapPt = (S, x, z) => [(x + MAPX) / (2 * MAPX) * S, (z + MAPX) / (2 * MAPX) * S];
function inkRoute(c, S, tr, a, b, w, ink) { // draw track samples a..b in the ink of how you were moving
  c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = Math.max(1, a); i < Math.min(b, tr.length); i++) { const p = tr[i - 1], q = tr[i]; if (breakInTrack(p,q)) continue; const [x0, y0] = mapPt(S, p[0], p[2]), [x1, y1] = mapPt(S, q[0], q[2]), m = MODE[q[3]] || MODE.r; c.strokeStyle = ink||m.c; c.lineWidth = w * (q[3] === 'c' ? 1.7 : q[3] === 'g' || q[3] === 'h' || q[3] === 'l' ? .8 : 1); c.setLineDash(!ink&&q[3]==='a'?[w*2.15,w*1.17]:!ink&&q[3] === 'g' ? [w * 1.6, w * 1.8] : []); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.setLineDash([]);
}
function airmail(c, W, H, b) { const n = Math.round((W + H) / b / 1.3); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.rect(b, b, W - 2 * b, H - 2 * b); c.clip('evenodd'); const s = 2 * (W + H) / (Math.round(2 * (W + H) / (b * 2.2) / 2) * 2); for (let i = -4; i * s < W + H + s * 4; i++) { c.fillStyle = i & 1 ? '#d8402c' : '#2a4b8d'; c.beginPath(); const x = i * s; c.moveTo(x, -2); c.lineTo(x + s * .52, -2); c.lineTo(x + s * .52 - (H + 4), H + 2); c.lineTo(x - (H + 4), H + 2); c.fill(); } c.restore(); }
/* the glider's page */
const PW = 720, PH = 512, PM = 452; page.width = PW; page.height = PH; let inked = 0;
function swallowSeal(c){
 c.save();c.translate(87,99);c.rotate(-.193);
 c.fillStyle='#163957';c.beginPath();c.arc(0,0,46,0,TAU);c.fill();
 for(let i=0;i<32;i++){
    c.rotate(TAU/32);c.fillStyle='#167982';c.fillRect(-5,26,10,16);
    c.fillStyle=i%4?'#fbd97b':'#fff3bb';c.fillRect(-1.6,34,3.2,i%4?5:8);
 }
 c.strokeStyle='#ffdc8a';c.lineWidth=2;c.beginPath();c.arc(0,0,31,0,TAU);c.stroke();
 function dart(color,v){
    c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1]);
    for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fill();
 }
 dart('#fff6da',[-36,-1,17,-28,1,-6,36,-14,16,4,2,8,-17,29,-12,7]);
 dart('#f8b638',[-8,0,14,-26,1,-3,25,-11,4,3,-15,24]);
 c.beginPath();c.fillStyle='#204652';c.arc(-24,-3,2.42,0,TAU);c.fill();
 c.restore();
}
function archSeal(c){
 c.save();c.translate(PW-84,416);c.rotate(.143);
 c.beginPath();c.arc(0,0,47,0,TAU);c.fillStyle='#233956';c.fill();
 c.lineWidth=2;c.strokeStyle='#db8b1f';c.stroke();
 for(let j=0;j<24;j++){
    c.rotate(TAU/24);c.fillStyle=j%2?'#ffe1ac':'#ffe984';c.fillRect(-2,40,4,4);
 }
 for(const d of [-1,1]){
    c.save();c.scale(d,1);c.beginPath();
    c.moveTo(4,19);c.lineTo(4,-24);c.lineTo(15,-24);
    c.lineTo(25,-15);c.lineTo(25,19);c.closePath();
    c.fillStyle=d<0?'#f14a22':'#27a9ae';c.fill();c.lineWidth=2.5;c.strokeStyle='#fff5b8';c.stroke();
    c.beginPath();c.moveTo(11,16);c.lineTo(11,-15);c.lineTo(18,-10);c.lineTo(18,16);
    c.stroke();c.restore();
 }
 c.restore();
}
function printPage() {
  const c = page.getContext('2d'); c.fillStyle = '#fcf7ea'; c.fillRect(0, 0, PW, PH); airmail(c, PW, PH, 21); c.globalAlpha = .927; c.drawImage(islandPrint(PM), (PW - PM) / 2, (PH - PM) / 2); c.globalAlpha = 1; c.strokeStyle = 'rgba(110,80,50,.28)'; c.lineWidth = 2; for (const u of [1, 2, 3]) { c.beginPath(); c.moveTo(PW * u / 4, 18); c.lineTo(PW * u / 4, PH - 18); c.stroke(); } c.beginPath(); c.moveTo(18, PH / 2); c.lineTo(PW - 18, PH / 2); c.stroke();
  c.fillStyle = '#2f938c'; c.fillRect(PW - 98, 36, 60, 74); c.fillStyle = '#fcf7ea'; c.fillRect(PW - 92, 42, 48, 62); c.fillStyle = '#d8402c'; c.beginPath(); c.moveTo(PW - 88, 96); c.lineTo(PW - 68, 50); c.lineTo(PW - 48, 96); c.fill(); c.fillStyle = 'rgba(35,49,79,.5)'; for (let i = 0; i < 4; i++) c.fillRect(38, 380 + i * 22, i === 3 ? 44 : 76, 4); if((isAdventure()||trip.swallow)&&journal.swoops.best>=3)swallowSeal(c);if(isAdventure()&&facingPrize())archSeal(c);if(classIsland())classMark(c);inked = 0; inkPage();pageTex.needsUpdate=true;
}
function inkPage() { if(inked>STAT.track.length){printPage();return;} const c = page.getContext('2d'); if (STAT.track.length > inked) { c.save(); c.translate((PW - PM) / 2, (PH - PM) / 2); inkRoute(c, PM, STAT.track, inked, STAT.track.length, 12,'#a61520'); c.restore(); inked = STAT.track.length; pageTex.needsUpdate = true; } }
/* the ending's map, drawn a stretch at a time */
const PLACES = [['Flyleaf Beach', 6, 212, 0], ['Blotter Fen', -88, 126, 0], ['the Dog-Ear', 140, 100, 1], ['the Gutter', 104, 132, 1], ['Vellum Falls', 122, -52, 1], ['the Inkwell', 70, -36, 0], ['the Crane', 118, -146, 1], ['the Flue', 2, -142, 1], ['the Old Post', -68, -160, 0], ['the Spills', -98, -18, 0], ['the Spindle', -197, 66, 0], ['the Spine', 0, 30, 0], ['the Margin', -26, -84, 0]];
let lastCard=null;
const stainLayer=new Uint8Array(NC);
function drawBigMap(cv, upto) {
  const card=journal.summit;
  if(card!==lastCard){unpackBits(card?.burnt,stainLayer);lastCard=card;}
  const marks=card?stainLayer:scorched;
  const S = cv.width, c = cv.getContext('2d'), tr = STAT.track, n = Math.floor(tr.length * upto), u = S / 1000; c.fillStyle = '#fcf7ea'; c.fillRect(0, 0, S, S); c.drawImage(islandPrint(S), 0, 0);
  c.fillStyle = 'rgba(84,48,26,.27)'; for (let i = 0; i < NC; i++) if (marks[i]) { const [x, y] = mapPt(S, cellX(i), cellZ(i)), r = CELL / (2 * MAPX) * S * (.55 + hash2(i, 3) * .35); c.beginPath(); c.arc(x + (hash2(i, 1) - .5) * 3 * u, y + (hash2(i, 2) - .5) * 3 * u, r, 0, TAU); c.fill(); }
  c.font = `italic ${Math.round(25 * u)}px Book,Georgia,serif`; c.textBaseline = 'middle'; for (const [t, x, z, l] of PLACES) { const [a, b] = mapPt(S, x, z); c.textAlign = l ? 'left' : 'center'; c.lineWidth = 5 * u; c.strokeStyle = 'rgba(252,247,234,.82)'; c.strokeText(t, a, b); c.fillStyle = '#3a4560'; c.fillText(t, a, b); }
  c.lineWidth = 9 * u; c.strokeStyle = 'rgba(252,247,234,.75)'; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = mapPt(S, tr[i][0], tr[i][2]); if (!i || breakInTrack(tr[i-1],tr[i])) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); inkRoute(c, S, tr, 1, n, 5 * u);
  const dot = (x, z, r, f, s) => { const [a, b] = mapPt(S, x, z); c.beginPath(); c.arc(a, b, r * u, 0, TAU); c.fillStyle = f; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = s; c.stroke(); };
  for (const L of card?.positions||LETTERS) if ((card?.found||STAT.found).includes(L.id)) { const [a, b] = mapPt(S, L.x, L.z), w = 17 * u, h = 12 * u; c.fillStyle = '#fff'; c.strokeStyle = '#23314f'; c.lineWidth = 2.4 * u; c.fillRect(a - w, b - h, 2 * w, 2 * h); c.strokeRect(a - w, b - h, 2 * w, 2 * h); c.beginPath(); c.moveTo(a - w, b - h); c.lineTo(a, b + 2 * u); c.lineTo(a + w, b - h); c.stroke(); c.fillStyle = '#d8402c'; c.beginPath(); c.arc(a, b + 2 * u, 4 * u, 0, TAU); c.fill(); }
  if (tr.length) dot(tr[0][0], tr[0][2], 9, '#fcf7ea', '#23375f'); if (upto >= 1) { const [a, b] = mapPt(S, LAMP.x, LAMP.z); for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, r0 = 13 * u, r1 = (i & 1 ? 24 : 34) * u; c.strokeStyle = '#ee7a18'; c.lineWidth = 3.4 * u; c.beginPath(); c.moveTo(a + Math.cos(t) * r0, b + Math.sin(t) * r0); c.lineTo(a + Math.cos(t) * r1, b + Math.sin(t) * r1); c.stroke(); } dot(LAMP.x, LAMP.z, 9, '#ffcf4a', '#d8402c'); } else if (n > 0) dot(tr[n - 1][0], tr[n - 1][2], 7, '#d8402c', '#fff');
  /* the day's wind, as an arrow */
  { const a = card?.wind??WX.wind[0].a, x = S * .09, y = S * .09, r = 34 * u; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = c.fillStyle = '#23375f'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r * .7, 0); c.stroke(); c.beginPath(); c.moveTo(r, 0); c.lineTo(r * .45, -r * .3); c.lineTo(r * .45, r * .3); c.fill(); c.restore(); c.font = `italic ${Math.round(19 * u)}px Book,Georgia,serif`; c.fillStyle = '#23375f'; c.textAlign = 'center'; c.fillText('first wind', x, y + r * 1.55); }
}
