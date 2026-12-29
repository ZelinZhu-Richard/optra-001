/* ---------- interface ---------- */
const $=id=>document.getElementById(id);
const volatileSave=new Map();
const store={
 get(k){
    if(volatileSave.has(k))return JSON.parse(volatileSave.get(k));
    try{return JSON.parse(localStorage.getItem(k));}catch{return null;}
 },
 set(k,v){
    const data=JSON.stringify(v);
    try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,data);volatileSave.delete(k);return true;}
    catch{volatileSave.set(k,data);$('storageWarning').hidden=false;return false;}
 }
};
let padUI=false,keyboardHints=false;
const touchHints=()=>touchUI&&!padUI&&!keyboardHints;
let mode = 'title', touchUI = TOUCHY, lookSpeed = clamp(Number(store.get('deckle-look')) || 1,.3,2.5), dragLook = false;
const KEYLIST = [['W A S D', 'move'], ['Mouse', 'look or drag to look · arrows also work'], ['Space', 'jump, then open or shut the letter'], ['Shift', 'sprint, dive or spend stored heat in flight'], ['Release Shift', 'on green over land to swoop · gold gives a higher rise'], ['F or click', 'strike a match, throw'], ['E', 'pick up, put down or deliver'], ['Q', 'let go of a wall or roll to put out fire'], ['Q · Space', 'after the Typesetter, ring on foot and jump on gold'], ['X', 'catch a kite · Shift reels in, Space glides away'], ['T', 'wind sight · trace the breeze and find lift'], ['G', 'look toward the marker'], ['B / N', 'place a facing page / fold both away'], ['Y', 'hold to rewind after the hidden page of Dear Yesterday'], ['K', 'Waxwing · throw, recall on gold and catch at the hand'], ['M / P', 'map, trail guide and journal'], ['V', 'photo mode · T in a gliding photo opens the Wind Table'], ['E at sea', 'after the lamp, launch a skiff or swim'], ['W A D / S', 'sail and steer / brake · Space to leap'], ['Z', 'barrel roll while gliding · earned by freeing Ravel'], ['R / J', 'Tailwind in flight / Quillcut on foot, earned in Duels']], TOUCHLIST = [['Left thumb', 'move and push far to sprint'], ['Right side', 'drag to look'], ['Jump', 'again in the air opens the letter'], ['Dive', 'while steering, tap Lift on green to swoop off land'], ['Photo', 'while gliding, pause and open Photo mode for the Wind Table'], ['Match', 'strike it, then throw it'], ['Grab', 'pick up, put down or deliver'], ['Walls', 'push against one to climb'], ['Roll', 'put out fire on foot · speed up in flight after freeing Ravel'], ['Bell', 'after the Typesetter, ring on foot and jump on gold'], ['Cast', 'swing from a kite · Reel pulls you closer, Open lets go'], ['Wind sight', 'tap the compass to trace currents'], ['Look', 'tap the gold edge arrow to face a marker'], ['Page', 'place a facing page · put both away on the map'], ['Clock', 'hold to rewind after the hidden page of Dear Yesterday'], ['Wing', 'throw, recall on gold and catch at the hand'], ['Map', 'track letters, follow the trail or open trials'], ['Sail', 'after the lamp, fold a skiff in salt water']];
const keyHTML = L => L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
const showKeys = () => {
 const tap=touchHints();
 const common=padUI?PAD_LIST:tap?TOUCHLIST:KEYLIST;
 $('freefall').innerHTML=keyHTML([
   [padUI?'A':tap?'Unfold':'Space','Open your letter as you fall.'],
   [padUI?'Stick':tap?'Drag':'A · D',tap?'Steer on the left.':'Steer through the stars.'],
   [padUI?'Y':tap?'Beat':'E','Beat your wings. Catch the spark on silver.']
 ]);
 $('takeoff').innerHTML=keyHTML(padUI?[
   ['X','Light the grate by the flags.'],
   ['A','Jump, then press again to glide.'],
   ['Stick','Move left stick. Look with right.'],
   ['View','Find mail, trails and duels.']
 ]:tap?[
   ['Match','Light the grate by the flags.'],
   ['Jump','Jump, then tap Open.'],
   ['Stick','Move. Look on the right.'],
   ['Map','Find mail, trails and duels.']
 ]:[
   ['F','Light the grate by the flags.'],
   ['Space','Jump, then press again to glide.'],
   ['W A S D','Steer. Use the mouse or arrows to look.'],
   ['M','Find mail, trails and duels.']
 ]);
 const extra=ringing('glass')?[padUI?['X over water','Mirror Skip · use it while gliding low']:tap?['Skip','bounce your glider off open water']:['F over water','Mirror Skip · use it while gliding low']]:[];
 if(ringing('rook'))extra.push(padUI?['Y in flight','Upstroke · beat your wings once per flight']:tap?['Beat','lift your letter once per flight']:['E in flight','Upstroke · beat your wings once per flight']);
 if(isAdventure()){
    extra.push([padUI?'Left stick':tap?'Steer':'W A S D','First Class · Follow the arrow into the gold seals above Flyleaf. Three in one flight earn a wing stamp. All five leave gold in your wake.']);
    extra.push([padUI||tap?'Map':'H','Call the party on dry ground to battle the Carbon Fleet. Go solo to use matches and deliver mail.']);
    extra.push([key('E','Board'),'At Flyleaf, board the Lantern Line at the red bell to the east, or take the ferry to Bellwater under the red pennant to the west.']);
    if(caravan.duty||journal.line.rides)extra.push([key('F','Fan'),'Return gold sparks, jump red thread and step off blue paper. '+key('Q leaves.','Tap Leave to stop.')]);
    if(hasFan())extra.push([fanControl(),'Firefly Fan · lift off from the ground or raise a whirlwind in flight. Land and rest to refill.']);
 }
 for(const k of ['keysA','keysB'])$(k).innerHTML=keyHTML([...common,...extra]);
};
const printDay = () => { const f = forecast(); $('fDay').textContent = `No. ${DAY.n}, ${DAY.label}`; $('fWind').textContent = f.wind; $('fRain').textContent = f.rain; }; printDay();
/* a tab left open past midnight UTC: the next run gets the new day */
const turnPage = () => { const d = today(); if (d.key === DAY.key) return; DAY = d; WX = makeWeather(d.key); printDay(); };

/* ---------- the pleated strip ---------- */
const SX2 = $('strip').getContext('2d'); let stripA = 0, stripHold = 0, lastStam = -1;
function drawStrip(dt) {
  const n = Math.round(P.max / PLEAT), full = P.stam >= P.max - .1; if (!full || P.state !== 'ground') stripHold = 1.3; else stripHold -= dt; stripA = damp(stripA, stripHold > 0 ? 1 : 0, 7, dt); $('strip').style.opacity = stripA.toFixed(2); if (stripA < .02) return; const c = SX2, W = 800, H = 88, open = Math.min(50, 740 / n), shut = 9; c.clearRect(0, 0, W, H); let tot = 0; const w = []; for (let i = 0; i < n; i++) { const a = sat(P.stam / PLEAT - i); w.push(lerp(shut, open, a)); tot += w[i]; } let x = (W - tot) / 2; const low = P.stam < PLEAT * 2 || P.tired, bl = low && Math.sin(U.uTime.value * 12) > 0;
  c.lineJoin = 'round'; c.shadowColor = 'rgba(24,34,62,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
  for (let i = 0; i < n; i++) { const a = sat(P.stam / PLEAT - i), h = 46, lift = lerp(16, 9, a), y = 20, xx = x + w[i] / 2, spare = i >= 8, col = P.tired ? ['#b9b2a4', '#97907f'] : low ? (bl ? ['#ff7a5c', '#d8402c'] : ['#e8593f', '#b93020']) : a < .02 ? ['#e7dcc0', '#cbbd99'] : spare ? ['#ffd566', '#e5a92c'] : ['#5fc1b6', '#2f938c']; c.fillStyle = col[0]; c.beginPath(); c.moveTo(x, y); c.lineTo(xx, y + lift); c.lineTo(xx, y + lift + h); c.lineTo(x, y + h); c.fill(); c.fillStyle = col[1]; c.beginPath(); c.moveTo(xx, y + lift); c.lineTo(x + w[i], y); c.lineTo(x + w[i], y + h); c.lineTo(xx, y + lift + h); c.fill(); x += w[i]; }
  c.shadowBlur = 0; c.shadowOffsetY = 0;
}
let bagKey = '';
function drawBag() {
  const k = STAT.delivered.length+'|'+P.matches + '|' + STAT.found.length + '|' + (P.match > 0); if (k === bagKey) return; bagKey = k; let s = '<svg viewBox="0 0 120 34" role="img" aria-label="' + P.matches + ' matches">'; for (let i = 0; i < 5; i++) { const x = 6 + i * 15, on = i < P.matches; s += `<g transform="translate(${x} 0) rotate(${i % 2 ? 4 : -3} 4 17)" opacity="${on ? 1 : .32}"><rect x="1.5" y="9" width="5" height="23" fill="${on ? '#fcf7ea' : 'none'}" stroke="#23314f" stroke-width="1.2"/><ellipse cx="4" cy="7" rx="4.4" ry="5.6" fill="${on ? '#cf3a27' : 'none'}" stroke="#23314f" stroke-width="1.2"/></g>`; } s += '</svg><svg viewBox="0 0 176 34" role="img" aria-label="' + STAT.found.length + ' of 6 lost letters">'; for (let i = 0; i < 6; i++) { const on = i < STAT.found.length, x = 3 + i * 29; s += `<g transform="translate(${x} 8)" opacity="${on ? 1 : .42}"><rect width="24" height="17" fill="${on ? '#fcf7ea' : 'none'}" stroke="#23314f" stroke-width="1.6"/><path d="M0 0L12 10L24 0" fill="none" stroke="#23314f" stroke-width="1.6"/>${i<STAT.delivered.length?'<circle cx="12" cy="10" r="6" fill="#207467"/><path d="m9 10 2 2 4-5" fill="none" stroke="#fff" stroke-width="2"/>':on ? '<circle cx="12" cy="10" r="3.3" fill="#cf3a27"/>' : ''}</g>`; } $('bag').innerHTML = s + '</svg>';
}
$('vane').innerHTML = '<svg viewBox="-30 -30 60 60"><circle r="27" fill="#fcf7ea" stroke="#23314f" stroke-width="2"/><g id="vA"><path d="M0-20L8 2L0-3Z" fill="#cf3a27"/><path d="M0-20L-8 2L0-3Z" fill="#a92a1c"/><path d="M0-3L5 18L0 14L-5 18Z" fill="#2a4b8d"/></g></svg><span><b id="vT"></b><i id="windKey">T</i></span>';
let vaneT = 0; function drawVane(dt) { vaneT -= dt; if (vaneT > 0) return; vaneT = .08; const u = SKY.dx * Math.cos(IN.cam) - SKY.dz * Math.sin(IN.cam), v = -SKY.dx * Math.sin(IN.cam) - SKY.dz * Math.cos(IN.cam); $('vA').setAttribute('transform', `rotate(${(Math.atan2(u, v) / DEG).toFixed(0)}) scale(1 ${(.62 + SKY.u * .05).toFixed(2)})`); const t = SKY.rain > .05 ? 'Rain' : SKY.cloud > .12 ? 'Rain coming' : `${WIND_WORD(SKY.u)[0].toUpperCase() + WIND_WORD(SKY.u).slice(1)} wind`; showWindReading(t); }

/* ---------- a few words, only when they are useful ---------- */
const key = (k, t) => padUI ? padPrompt(k) : touchHints() ? t : k;
const HINTS = {
  go: [() => 'The lamp is at the very top. The way up is yours to choose.', 1], move: [() => key('W A S D to run, mouse to look around.', 'Left thumb runs, right side looks around.'), 1], climb: [() => 'Push against a wall and Tuck will climb it. Pleats fold flat as you tire.', 1], open: [() => key('Space in mid-air opens your letter.', 'Jump again in mid-air to open your letter.'), 2], hotair: [() => 'Hot air rises. Jump into it and open your letter.', 3], lift: [() => 'Wind has nowhere to go but up here. It will carry you.', 1],
  matches: [() => key('Five matches. F strikes one.', 'Five matches. Match strikes one.'), 2], lit: [() => key('Hold it to something dry, or F again to throw it.', 'Hold it to something dry, or press again to throw it.'), 3], nomatch: [() => 'No matches left. Look for a red matchbook.', 3], damp: [() => 'Too damp to strike a match. Dry off first.', 3], rainmatch: [() => 'Not in the rain. Find a roof or a parasol.', 3], fizzle: [() => 'The match went out.', 3], slick: [() => 'Wet paper is too slick to hold.', 3],
  hands: [() => key('Hands full. E puts it down.', 'Hands full. Grab puts it down.'), 3], hot: [() => 'Too hot to hold.', 3], onfire: [() => key('On fire! Q to roll on the ground, or find water.','On fire! Tap Roll on the ground, or find water.'), 3], burnletter: [() => 'The letter will not open while you burn.', 2], breath: [() => 'Out of breath. You let the glass go.', 2], weight: [() => 'Solid glass. It would take you straight to the bottom.', 2], lantern: [() => key('A paper lantern. F lights it. Hold on.', 'A paper lantern. Match lights it. Hold on.'), 3], crumple: [() => key('F throws it.', 'Match throws it.'), 1], tube: [() => 'A card tube. It rolls, floats and burns for a long time.', 1], parcel: [() => key('F throws it. Solid enough to stand on.', 'Match throws it. Solid enough to stand on.'), 1]
};
const said = {}; let sayT = 0, sayLast = '', sayGap = 0;
function hint(id) { if(hourDetached)return;const h = HINTS[id]; if (!h || mode !== 'play') return; if ((said[id] || 0) >= h[1] || (sayLast === id && sayT > 0) || sayGap > 0 && sayT > 0) return; said[id] = (said[id] || 0) + 1; sayLast = id; say(h[0](), 4.2); }
function say(t, s = 3) { $('say').textContent = t; $('say').classList.add('on'); sayT = s; sayGap = 1.4; }
let promptObj = null, promptT = 0;
function hintsTick(dt) {
  sayGap -= dt; if (sayT > 0) { sayT -= dt; if (sayT <= 0) { $('say').classList.remove('on'); sayLast = ''; } }
  if(trip.stair||trip.north||trip.star||trip.sling||caravan.call||caravan.rider||onSilkLine()||lineRide.carry>.1||trip.trial>=0||isHeronZone()||nearLaunch()||isSailing()||skiff.catching||canSetSail()||atReed()||overRoost())return; if (P.state === 'climb') hint('climb'); if(!trip.thermal&&P.state === 'air' && P.vy < -6 && P.y - groundAt(P.x, P.z) > 4 && STAT.glide < 5) hint('open'); if (P.state !== 'glide' && P.air.hot > 4 && STAT.up.hot < 12 && P.burning <= 0) hint('hotair'); if (P.state === 'glide' && !hasEmbers() && P.air.lift > 1.7 && P.air.hot < 1) hint('lift');
  promptT -= dt; if (promptT <= 0) { promptT = .15; let near = null; if (!P.carry && P.state === 'ground') { const fx = P.x - Math.sin(P.yaw) * .7, fz = P.z - Math.cos(P.yaw) * .7; for (const q of THINGS) if (!q.gone && !q.fixed && q.kind !== 'match' && !(q.rope && !q.rope.cut) && Math.hypot(q.x - fx, (q.y - P.y - .6) * .8, q.z - fz) - q.r * .6 < 1.7) near = q; } if (near !== promptObj) { promptObj = near; if (near && sayT <= 0 && (said['near' + near.kind] || 0) < 3) { said['near' + near.kind] = (said['near' + near.kind] || 0) + 1; say(key('E to pick up the ', 'Grab the ') + { crumple: 'crumpled ball', tube: 'card tube', parcel: 'parcel', weight: 'glass paperweight', lantern: 'lantern' }[near.kind], 2); } } }
}
let noteT = 0;
const esc = s => s.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), letterHTML = L => `<div class="typed"><b>${esc(L.to)}</b>${esc(L.text)}</div>`;
const FADE = { sea: 'The tide folds you back ashore', fire: 'Burnt to a corner. Folded again from a spare', stuck: 'Caught in a crease. Straightened out' };
function drawFade() { const f = P.fade, a = f > 0 ? (f > .75 ? sat((1.5 - f) / .45) : sat(f / .6)) : 0, e = $('fade'); if (e.style.opacity !== String(a)) { e.style.opacity = a; if (f > 0) e.textContent = FADE[P.fadeWhy] || ''; } }
