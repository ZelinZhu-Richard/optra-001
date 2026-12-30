/* Keep the six existing controls in place. The seventh pad occupies
   the open corner between Gust and Dodge for one reply only. */
function rallyKey(){
 return padUI?'D-pad ↑':touchUI?'Wing':'X';
}
function rallyFriend(d=duel?.d){
 return northName(d?.dawn?.side);
}
function rallyCard(){
 return `<div class="rallyCard"><dt>${rallyKey()}</dt><dd>Ride a perfect fold. Call ${rallyFriend()} after a combo or heavy hit. Return quills and rings on silver.</dd></div>`;
}
function rallyLine(d){
 const q=d.pair;
 const h=d.dives;
 const n=d.returns?.count;
 if(!q&&!h)return n?`<div class="rallyLine">${n} sent back · ${d.returns.silver} on silver</div>`:'';
 const twins=q?`${q.cuts} twin cut${q.cuts===1?'':'s'}`:'';
 const dives=h?`${h.hits} dive${h.hits===1?'':'s'}`:'';
 const label=[rallyFriend(d),twins,dives].filter(Boolean).join(' · ');
 return `<div class="rallyLine">${label} · ${(q?.gold||0)+(h?.gold||0)} on gold${n?' · '+n+' sent back':''}</div>`;
}
function parryComing(d){
 const {b}=d;
 if(b.state==='wind'&&parryInk(b.move)&&b.duration-b.age>Math.min(.53,b.duration*.5))return b.move;
 const a=duelContact(d);
 return a&&parryInk(a.move)?a.move:'';
}
function rallySignal(d,read,coach,answer){
 const lift=duel.spring=d.p.reward>0&&!read?.now&&!read?.queued&&starDiveOffer(d,d.dawn?.side||northSide());
 const gate=lift?null:rallyGate(d);
 const shown=!!gate&&rallyClear(d,gate,read,coach,answer,duel.offer===gate.source);
 duel.offer=shown?gate.source:null;
 const button=$('wingButton'),lens=$('duelLens');
 const guard=duel.guard=!lift&&!shown&&read?.move?parryOffer(d,d.dawn?.side||northSide(),read):0;
 show('wingButton',!!(shown||lift||guard));
 const label=guard?'Return':'Wing';
 if(button.textContent!==label)button.textContent=label;
 const air=!!d.dive&&!d.p.spent;
 const s=d.dive?.stroke;
 const light=s?s.k===2:d.dive?.jump&&starDiveGrade(d.p.age)===2;
 const mark=guard?(guard===2?'return':'brace'):lift?'ride':air?(light?'crest':'rise'):shown?gate.grade===2?'gold':'call':'';
 if(lens.dataset.wing!==mark)lens.dataset.wing=mark;
 if(guard){
    const ring=INK_MOVES[read.move].shape==='wave';
    button.setAttribute('aria-label',ring?'Return the ring':'Return a quill');
    const action=touchUI&&!padUI?'Return':rallyKey()+'   ·   Return';
    return guard===2?action+' now!':action;
 }
 if(lift){
    button.setAttribute('aria-label','Ride '+rallyFriend());
    return starDiveInvite(answer);
 }
 if(air)return starDiveTip(d);
 if(!shown)return '';
 const cross=gate.source.type==='sealbreak';
 if(cross&&gate.grade===2)crossClick(duel,gate.source);
 button.setAttribute('aria-label',(cross?'Crosscut with ':'Call ')+rallyFriend());
 const name=cross?'Crosscut':'Twin Cut';
 return rallyKey()+'   ·   '+(gate.grade===2?name+' now':gate.age<rallyGold?(cross?name:rallyFriend())+' on gold':'Call '+rallyFriend());
}

function starDiveInvite(answer){
 const lift=rallyKey();
 if(answer==='cut'||answer==='heavy'||answer==='gale'){
    const button=answer==='cut'?(padUI?'X':touchUI?'Cut':'J'):
       answer==='heavy'?(padUI?'Y':touchUI?'Heavy':'K'):(padUI?'LB':touchUI?'Gust':'R');
    return (answer==='cut'?'Hold ':'')+button+'   ·   '+lift+' ride';
 }
 return lift+'   ·   Ride '+rallyFriend();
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
