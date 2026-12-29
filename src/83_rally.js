/* Keep the six existing controls in place. The seventh pad occupies
   the open corner between Gust and Dodge for one reply only. */
function rallyKey(){
 return padUI?'D-pad ↑':touchUI?'Wing':'X';
}
function rallyCard(){
 return `<div class="rallyCard"><dt>${rallyKey()}</dt><dd>Ride after a perfect fold. Call ${northName()} after a combo or heavy hit.</dd></div>`;
}
function rallyLine(d){
 const q=d.pair;
 const h=d.dives;
 if(!q&&!h)return '';
 const twins=q?`${q.cuts} twin cut${q.cuts===1?'':'s'}`:'';
 const dives=h?`${h.hits} dive${h.hits===1?'':'s'}`:'';
 const label=[northName(),twins,dives].filter(Boolean).join(' · ');
 return `<div class="rallyLine">${label} · ${(q?.gold||0)+(h?.gold||0)} on gold</div>`;
}
function rallySignal(d,read,coach,answer){
 const lift=duel.spring=d.p.reward>0&&!read?.now&&!read?.queued&&starDiveOffer(d,northSide());
 const gate=lift?null:rallyGate(d);
 const shown=!!gate&&rallyClear(d,gate,read,coach,answer,duel.offer===gate.source);
 duel.offer=shown?gate.source:null;
 const button=$('wingButton'),lens=$('duelLens');
 show('wingButton',shown||lift);
 const air=!!d.dive&&!d.p.spent;
 const s=d.dive?.stroke;
 const light=s?s.k===2:d.dive?.jump&&starDiveGrade(d.p.age)===2;
 const mark=lift?'ride':air?(light?'crest':'rise'):shown?gate.grade===2?'gold':'call':'';
 if(lens.dataset.wing!==mark)lens.dataset.wing=mark;
 if(lift){
    button.setAttribute('aria-label','Ride '+northName());
    return starDiveInvite(answer);
 }
 if(air)return starDiveTip(d);
 if(!shown)return '';
 const cross=gate.source.type==='sealbreak';
 if(cross&&gate.grade===2)crossClick(duel,gate.source);
 button.setAttribute('aria-label',(cross?'Crosscut with ':'Call ')+northName());
 const name=cross?'Crosscut':'Twin Cut';
 return rallyKey()+'   ·   '+(gate.grade===2?name+' now':gate.age<rallyGold?(cross?name:northName())+' on gold':'Call '+northName());
}

function starDiveInvite(answer){
 const lift=rallyKey();
 if(answer==='cut'||answer==='heavy'||answer==='gale'){
    const button=answer==='cut'?(padUI?'X':touchUI?'Cut':'J'):
       answer==='heavy'?(padUI?'Y':touchUI?'Heavy':'K'):(padUI?'LB':touchUI?'Gust':'R');
    return (answer==='cut'?'Hold ':'')+button+'   ·   '+lift+' ride';
 }
 return lift+'   ·   Ride '+northName();
}
function starDiveTip(d){
 const {jump,stroke}=d.dive;
 const tap=touchUI&&!padUI;
 const choice=tap?'Cut or Heavy':padUI?'X or Y':'J or K';
 if(stroke){
    const heavy=stroke.text==='heavy';
    if(stroke.k===2)return heavy?'Star Dive  ·  Heavy':'Star Dive  ·  Cut';
    return heavy?'Heavy dive':'Diving cut';
 }
 if(!jump||d.p.age<starDiveOpen)return choice+' on gold';
 if(d.p.age>starDiveClose)return choice+' to strike';
 return choice+' now!';
}
