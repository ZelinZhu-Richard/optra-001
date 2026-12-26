/* what you can paste to a friend */
const upWords = { silk: 'by kite', foot: 'on foot', climb: 'by hand', hot: 'on hot air', wind: 'on the wind', lantern: 'by lantern' };
const bestWay = () => Object.entries(STAT.up).sort((a, b) => b[1] - a[1])[0][0];
function profile(n) { const tr = STAT.track, out = []; for (let i = 0; i < n; i++) { let m = 0; for (let k = Math.floor(i / n * tr.length); k < Math.max(Math.floor(i / n * tr.length) + 1, (i + 1) / n * tr.length) && k < tr.length; k++) m = Math.max(m, tr[k][1]); out.push(m); } return out; }
const burntShare = () => { let a = 0, b = 0; for (let i = 0; i < NC; i++) if (MATS[cMat[i]][0]) { b++; if (scorched[i]) a++; } return a ? Math.max(1, Math.round(a / b * 100)) : 0; };
function summary() {
  const f = forecast(), U = STAT.up, r = v => Math.round(v), bars = profile(20).map(h => '▁▂▃▄▅▆▇█'[clamp(Math.round(h / 119 * 7), 0, 7)]).join(''), reg = STAT.regions.length ? STAT.regions : ['Flyleaf Beach']; let ways = Object.entries(U).filter(e => e[1] >= 3).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${r(v)} m ${upWords[k]}`).join(', ');
  return `Deckle no. ${DAY.n}, ${DAY.label}\n${f.wind}. ${f.rain}.\nLamp lit in ${fmtTime(STAT.done)}, mostly ${upWords[bestWay()]}\n${bars}\nAscent · ${ways}\nLetters ${STAT.found.length}/${LETTERS.length}, matches struck ${STAT.struck}, grass burnt ${burntShare()}%\n${reg.map((s, i) => i ? s.replace(/^the /, '') : s).join(' > ')}`;
}
