/* ---------- sound: noise, tines and a punched-paper tune, all synthesised ---------- */
let AC = null, OUT = null, WET = null, noiseBuf = null, muted = false; const LOOP = {};
let soundScatter=Math.random;
function startSound() {
  if (AC) { AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } AC.resume();
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; OUT = AC.createGain(); OUT.gain.value = muted ? 0 : .85; OUT.connect(comp); comp.connect(AC.destination);
  const sr = AC.sampleRate; noiseBuf = AC.createBuffer(1, sr * 3, sr); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const ir = AC.createBuffer(2, sr * 2.6, sr); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2) * (i < 900 ? i / 900 : 1); } const cv = AC.createConvolver(); cv.buffer = ir; WET = AC.createGain(); WET.gain.value = .55; WET.connect(cv); cv.connect(OUT);
  const crack = AC.createBuffer(1, sr * 4, sr); { const d = crack.getChannelData(0); for (let k = 0; k < 150; k++) { const at = Math.floor(Math.random() * (d.length - 2000)), n = 60 + Math.random() * 700, v = Math.pow(Math.random(), 2.4); for (let i = 0; i < n; i++) d[at + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / n * 5); } }
  const loop = (name, buf, chain, side=0) => { const s = AC.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = 0; let n = s; const fs = chain.map(([type, f, q]) => { const b = AC.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); n = b; return b; }); const g = AC.createGain(); g.gain.value = 0; n.connect(g);
    if(side&&AC.createStereoPanner){
       const pan=AC.createStereoPanner();pan.pan.value=side;
       g.connect(pan);pan.connect(OUT);
    }else g.connect(OUT);
    s.start(0, Math.random() * 2); LOOP[name] = { g: g.gain, f: fs, s }; };
  loop('portLeaf',noiseBuf,[['bandpass',1280,1.62]],-.78);
  loop('starLeaf',noiseBuf,[['bandpass',1280,1.62]],.78);
  loop('wind', noiseBuf, [['bandpass', 380, .7], ['lowpass', 900, .3]]); loop('hiss', noiseBuf, [['bandpass', 1500, 1.4]]); loop('rain', noiseBuf, [['highpass', 1500, .2], ['lowpass', 7500, .2]]); loop('fire', crack, [['highpass', 500, .2], ['peaking', 2600, .8]]); loop('roar', noiseBuf, [['lowpass', 210, .4]]); loop('falls', noiseBuf, [['lowpass', 1100, .2], ['highpass', 120, .2]]); loop('sea', noiseBuf, [['lowpass', 520, .3]]);
}
const setLoop = (n, v, f) => { const L = LOOP[n]; if (!L) return; L.g.setTargetAtTime(v, AC.currentTime, .12); if (f) L.f[0].frequency.setTargetAtTime(f, AC.currentTime, .15); };
function noise(dur, vol, type, f0, f1, q = 1, at = 0) { const t = AC.currentTime + at, s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseBuf; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, dur * .2)); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(b); b.connect(g); g.connect(OUT); s.start(t, soundScatter() * 2.4, dur + .05); }
function tone(f0, f1, dur, vol, type = 'sine', at = 0, wet = 0) { const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g); g.connect(OUT); if (wet) g.connect(WET); o.start(t); o.stop(t + dur + .05); }
const tine = (f, vol, at = 0, len = 1.5) => { tone(f, f, len, vol, 'sine', at, 1); tone(f * 2.005, f * 2.005, len * .5, vol * .22, 'sine', at, 1); tone(f * 6.27, f * 6.27, .09, vol * .26, 'sine', at); };
function sfx(n, x, y, z, k = 1) {
  if(hourDetached)return;
  if(mode==='postcard'&&cardDesk.seeking)return;
  if (!AC || muted || AC.state !== 'running') return; let v = k; if (x !== undefined) { const d = Math.hypot(x - P.x, y - P.y, z - P.z); v *= 1 / (1 + d * d / 90); if (v < .015) return; } const r = .92 + Math.random() * .16;
  switch (n) {
    case 'hawkCry':
      for(const [at,base,vol] of [[0,1279,.083],[.168,1687,.104]]){
        tone(base*.61,base,.083,vol*v,'sine',at,.18);
        tone(base,base*.648,.294,vol*v,'sine',at+.044,.36);
        noise(.28,.14*v,'bandpass',base*1.68,base*.91,4.53,at+.026);
      }
      break;
    case 'spool':
      noise(.269,.17,'bandpass',410,3861,.98);tone(164,891,.136,.049,'sine');
      for(let i=0;i<7;i++)noise(.038,.12,'highpass',754+191*i,2971,1.2,i*.025);
      tone(982,672,.117,.05,'triangle',.136);break;
    case 'ringKite':
      noise(.119,.083,'highpass',4164,1481);
      // Bloom, parry and wing cues can carry fractional strength.
      // Only whole steps address notes on the day's paper roll.
      tine(scaleFor()(6+Math.round(k*2)),.115,0,1.31);
      tone(443,891,.245,.032,'sine',.05,1);break;
    case 'sail':
      noise(.29,.23,'bandpass',550,2050,.83);
      noise(.45,v*.21,'highpass',2742,682,.28,.071);
      tone(143,282,.188,.063*v,'triangle',.07);break;
    case 'surf':
      tine(587,.076,0,.99);
      tone(191,268,.27,.039,'sine',.013,1);
      noise(.83,.19,'bandpass',883,3640,.997);break;
    case 'breach':
      noise(.718,.31,'bandpass',636,3654,.45);
      noise(.36,.183,'lowpass',3175,213,.8,.095);
      tone(260,721,.34,.051,'sine');break;
    case 'warm':
      noise(.219,.071,'bandpass',800,3400,2.12);
      tone(398,680,.237,.045,'sine',.068,1);
      tine(869,.028,.226,.687);break;
    case 'flare':
      noise(.724,.288,'bandpass',420,2640,.82);
      noise(.37,.15,'highpass',1032,3380,.86,.051);
      tone(217,84,.489,.076,'triangle',.041);
      tone(313,539,.22,.052,'sine',.079,1);break;
    case 'douse':
      noise(.365,.224,'bandpass',1840,486,.78);
      noise(.24,.128,'highpass',3875,1703,.51,.072);
      tone(148,55,.188,.07,'triangle',.177);break;
    case 'step': noise(.055, .1 * v, 'bandpass', 2300 * r, 900, .8); break; case 'stepsoft': noise(.09, .075 * v, 'bandpass', 1200 * r, 600, .6); break; case 'stepwet': noise(.1, .11 * v, 'lowpass', 1100 * r, 300, .7); break;
    case 'jump': noise(.13, .13, 'bandpass', 700, 2100, .9); break; case 'land': noise(.12, .22 * v, 'lowpass', 1100, 200, .6); break; case 'crumple': for (let i = 0; i < 9; i++) noise(.05 + Math.random() * .07, .3, 'bandpass', 900 + Math.random() * 3600, 700, 1.4, i * .035); break;
    case 'open': noise(.2, .34, 'bandpass', 420, 2600, .7); noise(.07, .26, 'highpass', 2400, 1500, .6, .13); break; case 'shut': noise(.14, .22, 'bandpass', 2400, 500, .8); break; case 'grip': noise(.045, .16, 'bandpass', 1700 * r, 900, 1.2); break; case 'leap': noise(.16, .2, 'bandpass', 600, 2400, .8); break;
    case 'strike': noise(.09, .26, 'highpass', 2600, 4200, .7); noise(.42, .24, 'bandpass', 3600, 1300, .7, .08); break; case 'fizzle': noise(.24, .18, 'highpass', 3600, 1800, .8); break; case 'hiss': noise(.55, .24 * v, 'highpass', 4200, 1600, .5); break; case 'ignite': noise(.5, .34 * v, 'bandpass', 240, 1100, .6); break;
    case 'throw': noise(.16, .17, 'bandpass', 900, 1900, .9); break; case 'knock': noise(.09, .5 * v, 'lowpass', 520, 130, 1); tone(150 * r, 80, .1, .16 * v, 'triangle'); break; case 'snap': noise(.05, .5 * v, 'highpass', 1500, 800, 1); tone(300, 90, .2, .2 * v, 'triangle'); break; case 'splash': noise(.5, .42 * v, 'lowpass', 2600, 300, .4); noise(.3, .2 * v, 'highpass', 2600, 1500, .4, .05); break;
    case 'pick': tine(880, .09); tine(1175, .09, .08); break; case 'tired': tone(230, 130, .32, .1, 'triangle'); break; case 'fold': for (let i = 0; i < 5; i++) noise(.08, .2, 'bandpass', 1300 + i * 380, 700, 1.2, i * .07); break;
    case 'letter': { const s = scaleFor(); [0, 2, 4, 7, 9].forEach((d, i) => tine(s(d + 5), .13, i * .11, 2)); break; }
    case 'lamp': { const s = scaleFor(); noise(2.2, .5, 'lowpass', 160, 900, .4); [0, 4, 7, 9, 11, 14].forEach((d, i) => { tine(s(d), .15, i * .09 + .25, 3); }); break; }
  }
}
/* the day's tune: sixteen holes punched by the seed, read as a pentatonic line */
const scaleFor = (weather=WX) => { const root = 196 * Math.pow(2, [0, 2, 3, 5, 7][Math.floor(weather.tune[15] * 5)] / 12), st = [0, 2, 4, 7, 9]; return d => root * Math.pow(2, Math.floor(d / 5) + st[((d % 5) + 5) % 5] / 12); };
const tuneLine = (weather=WX) => { let d = 5; return weather.tune.slice(0, 14).map((r, i) => { d = clamp(d + Math.round((r - .48) * 5), 1, 12); return r > .86 && i % 4 ? null : d; }); };
let tuneT = 5, tuneI = 0;
function playPhrase(full) { if (!AC || muted) return; const s = scaleFor(), L = tuneLine(), hi = P.y > 84 ? 5 : 0, beat = full ? .36 : .42, a = full ? 0 : (tuneI++ % 2) * 7, seg = full ? [...L, ...L.slice(0, 7), 5, 5] : L.slice(a, a + 7); seg.forEach((d, i) => { if (d === null) return; const at = i * beat + (i % 2) * .04; tine(s(d + hi), full ? .13 : .052, at, 2); if (full && i % 2 === 0) tine(s(Math.max(0, d - 7)), .08, at, 2.4); if (!full && i === 0) tine(s(0), .035, at, 2.6); }); return seg.length * beat; }
const leafSound={gain:0,hz:0};
function soundLeaf(c,scale){
 if(!AC||AC.state!=='running')return;
 if(!c||!c.initialized){setLoop('portLeaf',0);setLoop('starLeaf',0);return;}
 let q=leafVoice(c,-1,leafSound);setLoop('portLeaf',q.gain*scale,q.hz);
 q=leafVoice(c,1,leafSound);setLoop('starLeaf',q.gain*scale,q.hz);
}
let stepAcc = 0;
function soundscape(dt) {
  if (!AC || AC.state !== 'running') return; const w = Math.hypot(P.air.x, P.air.z), gl = P.state === 'glide', rel = Math.hypot(P.vx - P.air.x, P.vy - P.air.y, P.vz - P.air.z), h = sat((P.y - 20) / 90);
  if(!trip.noon)hillAscent(dt);
  soundLeaf(gl?letter.sheet:null,letter.open);
  setLoop('wind', .035 + w * .013 + h * .03 + (gl ? .05 : 0), 260 + w * 42 + SKY.gust * 160); setLoop('hiss', gl ? .02 + rel * .0045 : P.state === 'air' && P.vy < -8 ? .05 : 0, 900 + rel * 70); setLoop('rain', SKY.rain * (under(P.x, P.y + 1, P.z) ? .07 : .16));
  let f = 0; for (const i of active) if (cFire[i] > .1) { const x = cellX(i) - P.x, z = cellZ(i) - P.z; f += cFire[i] / (1 + (x * x + z * z) / 60); } for (const q of FIRES) f += q.k * .8 / (1 + ((q.x - P.x) ** 2 + (q.y - P.y) ** 2 + (q.z - P.z) ** 2) / 24); f = 1 - Math.exp(-f * .55); setLoop('fire', f * .6); setLoop('roar', f * .3 + LAMPWICK.burning * .2 / (1 + ((P.x - LAMP.x) ** 2 + (P.z - LAMP.z) ** 2) / 100));
  setLoop('falls', .34 / (1 + ((P.x - 106) ** 2 + (P.z - POOL.z) ** 2 + (clamp(P.y, 13, 58) - P.y) ** 2) / 320));
  const coast=ringAt(COAST,Math.atan2(P.z,P.x));
  if(mode==='play'&&!trip.noon){
     shoreSound(P,coast,seaEar);
     setLoop('sea',seaEar.gain,seaEar.hz);
  }else{
     const sh=sat(1-Math.abs(coast-Math.hypot(P.x,P.z))/40);
     setLoop('sea',sh*(.07+.05*Math.sin(U.uTime.value*.7)));
  }
  if(mode==='play'&&hillStride&&P.state==='ground')stepAcc=0;
  else if (P.state === 'ground' && P.speed > .8) { stepAcc += P.speed * dt; if (stepAcc > 1.55) { stepAcc = 0; const i = cellOf(P.x, P.z); sfx(cWet[i] > .4 ? 'stepwet' : cMat[i] === M_TURF || cMat[i] === M_STRAW || cMat[i] === M_SAND ? 'stepsoft' : 'step', undefined, 0, 0, .6 + P.speed * .06); if (P.speed > 7) puff(P.x, P.y + .06, P.z, 1, 'dust'); } } else if (P.state === 'climb') { stepAcc += Math.hypot(P.vx, P.vy, P.vz) * dt; if (stepAcc > .85) { stepAcc = 0; sfx('grip'); } } else if (P.state === 'swim') { stepAcc += P.speed * dt; if (stepAcc > 1.7) { stepAcc = 0; sfx('splash', undefined, 0, 0, .16); puff(P.x, P.y + 1, P.z, 2, 'drop'); } }
  if(trip.stair){stairScore(trip.stair);return;}
  if(trip.redStar){redMusic(trip.redStar);return;}
  if(trip.wish){wishScore(trip.wish);return;}
  if(trip.north){northScore(trip.north);return;}
  if(trip.star){starScore(trip.star);return;}
  if(trip.hawk){hawkScore(trip.hawk);return;}
  if(noonUnderlay(trip.noon)||lineUnderlay()||wildUnderlay(trip.wild))return;
  whispers(dt);
  tuneT-=dt;if(tuneT<0&&trip.trial<0){
   tuneT=(playPhrase(false)||3)+9+Math.random()*12;ensemble(false);
  }
}
const setMuted = m => { muted = m; if (OUT) OUT.gain.setTargetAtTime(m ? 0 : .85, AC.currentTime, .05); };
