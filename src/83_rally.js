/* Keep the six existing controls in place. The seventh pad occupies
   the open corner between Gust and Dodge for one reply only. */
function rallyKey(){
 return padUI?'D-pad ↑':touchUI?'Wing':'X';
}
function rallyCard(){
 return `<div class="rallyCard"><dt>${rallyKey()}</dt><dd>After a combo or heavy hit, call ${northName()} on gold.</dd></div>`;
}
function rallyLine(d){
 const q=d.pair;
 if(!q)return '';
 return `<div class="rallyLine">${northName()} · ${q.cuts} twin cut${q.cuts===1?'':'s'} · ${q.gold} on gold</div>`;
}
function rallySignal(d,read,coach,answer){
 const gate=rallyGate(d);
 const shown=!!gate&&rallyClear(d,gate,read,coach,answer,duel.offer===gate.source);
 duel.offer=shown?gate.source:null;
 const button=$('wingButton'),lens=$('duelLens');
 show('wingButton',shown);
 const mark=shown?gate.grade===2?'gold':'call':'';
 if(lens.dataset.wing!==mark)lens.dataset.wing=mark;
 if(!shown)return '';
 button.setAttribute('aria-label','Call '+northName());
 return rallyKey()+'   ·   '+(gate.grade===2?'Twin Cut now':gate.age<rallyGold?northName()+' on gold':'Call '+northName());
}
