/* Special Delivery. Stop the same court beneath the three portraits.
   Dismissing an envelope never issues a strike or spends a patch. */
const partnerKeys={cut:1,heavy:3,mend:2};
function partnerKey(){
 return padUI?'L3':touchUI?'Call':'Q';
}
function partnerInstructions(){
 const k=partnerKey();
 return '<div class="rallyCard"><dt>'+k+'</dt><dd>Spend a full Gust to call a courier. Press '+(touchUI&&!padUI?'Sign':k)+' again on gold.</dd></div>';
}
function partnerLine(d){
 const a=d.deliveries;
 if(!a)return '';
 return '<div class="rallyLine">'+partnerLetters[a.last].name+' · '+a.hits+(a.hits===1?' delivery':' deliveries')+' · '+a.gold+' on gold</div>';
}
function partnerClose(focus=true){
 if(!duel?.choosing)return;
 duel.choosing=false;
 show('partnerBook',false);
 $('duelLens').classList.remove('choosing');
 $('fencePads').inert=$('partnerToken').inert=false;
 if(focus)canvas.focus({preventScroll:true});
}
function partnerChoose(role){
 if(!duel?.choosing||mode!=='duel')return;
 partnerClose();
 if(role&&partnerCall(duel.d,role))quillEdge(duel,partnerLetters[role].name);
}
function partnerBook(){
 const desk=$('partnerBook');
 setText('partnerNote','Spend one Gust. '+(touchUI&&!padUI?'Tap Sign':'Press '+partnerKey())+' on gold for a stronger delivery.');
 const keyNames=padUI?['','X','B','Y']:['','J','E','K'];
 const cap=label=>touchUI&&!padUI?'':'<kbd>'+label+'</kbd>';
 $('partnerNames').innerHTML=[1,3,2].map(i=>{
    const m=partnerLetters[i],force=duel.d.rules.force;
    const terms=partnerTerms(i,force),gold=partnerTerms(i,force,2);
    const job=i===1?terms.damage+' damage':i===2?'Heal '+terms.heal+' HP':'Break '+terms.guard+' guard';
    const bonus=i===1?gold.damage:i===2?gold.heal:gold.guard;
    return `<button type="button" data-partner="${i}" style="${crewStyle(i)}" aria-label="${m.name}, ${m.weapon}. ${m.job}. ${job}. Sign on gold for ${bonus}.">
       <span class="partnerCoin">${crewFaceArt(i)}<i>${crewIcon(crewArmID[i])}</i></span>
       <b>${cap(keyNames[i])}${m.name}</b><small>${m.weapon}</small><strong>${job}<em>${bonus} on gold</em></strong>
    </button>`;
 }).join('');
 $('partnerCancel').innerHTML=cap(padUI?'A':'Q')+'Keep Gust';
 duel.choosing=true;
 clearHands();
 $('fencePads').inert=$('partnerToken').inert=true;
 $('duelLens').classList.add('choosing');
 show('partnerBook',true);
 desk.querySelector('button').focus({preventScroll:true});
}
$('partnerBook').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b)partnerChoose(Number(b.dataset.partner));
});
function partnerOrder(action){
 if(duel.choosing){
    if(partnerKeys[action])partnerChoose(partnerKeys[action]);
    else if(action==='partner'||action==='roll')partnerChoose(0);
    return true;
 }
 if(action!=='partner')return false;
 if(duel.study)return true;
 const d=duel.d;
 if(d.partner){if(partnerSign(d))quillEdge(duel,'sign');}
 else if(partnerReady(d))partnerBook();
 return true;
}
function partnerFocus(e){
 const code=e.code;
 if(code==='Escape'){
    e.preventDefault();
    if(!e.repeat)partnerChoose(0);
    return true;
 }
 const list=[...$('partnerBook').querySelectorAll('button')];
 const i=list.indexOf(document.activeElement);
 const next=code==='Tab'?(e.shiftKey?-1:1):code==='ArrowLeft'||code==='ArrowUp'?-1:code==='ArrowRight'||code==='ArrowDown'?1:0;
 if(next){
    e.preventDefault();list[(i+next+list.length)%list.length].focus({preventScroll:true});return true;
 }
 if(code==='Enter'||code==='Space'){
    e.preventDefault();
    if(i>=0&&!e.repeat)list[i].click();
    return true;
 }
 return !!duelWalk[code];
}
$('partnerToken').onclick=()=>requestStrike('call','partner');
function partnerHud(d){
 const {p,partner:h}=d;
 const ready=!!partnerReady(d);
 const signing=h&&!p.spent&&!h.sign;
 const cue=!!(ready||signing);
 const label=signing?'Sign':'Call';
 const key=partnerKey(),name=touchUI&&!padUI?'Sign':key;
 const gold=!!signing&&partnerGrade(p.age)===2;
 const lens=$('duelLens');
 lens.classList.toggle('handOff',!!partnerCloseup(d));
 lens.classList.toggle('signNow',gold);
 lens.classList.toggle('signing',!!(h&&!p.spent&&!CALM));
 const writing=!!(signing&&!CALM&&p.age<=partnerLast);
 lens.classList.toggle('writing',writing);
 if(writing)lens.style.setProperty('--signature',gold?(partnerLast-p.age)/(partnerLast-partnerGold):p.age/partnerGold);
 lens.classList.toggle('callReady',cue);
 show('partnerButton',cue);show('partnerToken',cue);
 if(cue){
    setText('partnerButton',label);
    $('partnerButton').setAttribute('aria-label',signing?'Sign the delivery':'Call a courier');
    setText('partnerKey',key);setText('partnerAction',signing?'Sign':'Call a courier');
 }
 if(!h)return '';
 const who=h.start.text;
 if(p.spent){
    const heal=d.events.find(e=>e.id>h.start.id&&e.type==='mend');
    const blow=d.events.find(e=>e.id>h.start.id&&e.courier);
    if(heal)return who+'  ·  +'+heal.text+' HP';
    if(h.start.k===3)return d.b.state==='stagger'?'Orris  ·  Seal open':'Orris  ·  Guard hit';
    if(blow)return who+'  ·  '+blow.text+' damage';
 }
 if(h.sign)return h.sign.k===2?who+'  ·  Signed in gold':who+'  ·  Signed';
 return who+'  ·  '+(gold?name+' now!':p.age<partnerGold?name+' on gold':touchUI&&!padUI?'Tap Sign':name+' to sign');
}
