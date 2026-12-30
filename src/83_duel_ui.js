
/* Stamps are drawn from the same folds as the guardians on the court. */
function guardianStamp(i){
 const g=GUARDIANS[i],base=sealColor(g),gold='#ffd279',ivory='#fff4d5',ink='#1b3042';
 const mark=[
  `<path fill="${ink}" d="M50 30 28 16 32 35 12 29 19 46 36 56 45 74 50 81 55 74 64 56 81 46 88 29 68 35 72 16Z"/>
    <path fill="${base}" d="M50 30 32 22 38 44 35 52 50 75 65 52 62 44 68 22Z"/>
    <path fill="${gold}" d="M50 33 45 41 50 51 55 41Z M19 36 40 43 48 51 35 51Z M81 36 60 43 52 51 65 51Z M50 50 42 58 50 71 58 58Z"/>
    <path fill="${ivory}" d="M31 45 46 49 39 53Z M69 45 54 49 61 53Z M50 50 42 58 50 71Z"/>`,
  `<path fill="${ink}" d="M50 28 39 30 43 46 31 54 35 68 50 73 65 68 69 54 57 46 61 30Z"/>
    <path fill="${base}" d="M26 68 12 60 9 41 14 31 23 26 35 31 24 35 21 43 29 39 32 34 34 51 41 56 50 52 59 56 66 51 68 34 71 39 79 43 76 35 65 31 77 26 86 31 91 41 88 60 74 68 65 58 50 70 35 58Z"/>
    <path fill="${gold}" d="m25 45 3 6 7 1-5 4 1 7-6-4-6 4 1-7-5-4 7-1Z M75 45l3 6 7 1-5 4 1 7-6-4-6 4 1-7-5-4 7-1Z M37 22h26v9H37Z"/>
    <path stroke="${ink}" stroke-width="5" d="m32 43 10 9m26-9-10 9"/>
    <path stroke="${gold}" stroke-width="4" d="m33 41 8 4m26-4-8 4"/>`,
  `<path fill="${base}" d="M50 29 35 33 22 20 25 41 12 37 23 53 12 58 33 62 50 80 67 62 88 58 77 53 88 37 75 41 78 20 65 33Z"/>
    <path fill="${ink}" d="m50 35-17 3-5 12 14 17 8 9 8-9 14-17-5-12Z"/>
    <path fill="${gold}" d="M43 37 23 24 17 12 29 22 31 13 34 24 44 30Z M57 37 77 24 83 12 71 22 69 13 66 24 56 30Z"/>
    <path fill="${ivory}" d="m50 36-7 15-7 7 14 12 14-12-7-7Z M30 42l14 9-9-2Z M70 42 56 51l9-2Z"/>
    <path d="M46 60 23 55 10 67l10 10m34-17 23-5 13 12-10 10" fill="none" stroke="${gold}" stroke-width="3"/>
    <path fill="${base}" d="M50 52 39 60 50 65 61 60Z"/>`
 ][i];
 return `<svg viewBox="0 0 100 100" class="stormStamp" aria-hidden="true" style="--stamp:${base}">
  <path fill="${base}" d="M2 2H98V98H2Z"/>
  <path fill="none" stroke="${ivory}" stroke-width="1" d="M6 6H94V94H6Z"/>
  <path fill="${ivory}" d="M8 8H92V78H8Z"/>
  <circle fill="${gold}" cx="50" cy="45" r="29"/>
  <path fill="${ivory}" d="M9 58 26 56 39 61 88 57V77H9Z"/>
  ${mark}
  <text x="50" y="90.5" text-anchor="middle" fill="${ivory}" font-size="10.5" font-weight="700" letter-spacing="3">${['I','II','III'][i]} · POST</text>
 </svg>`;
}
const GUARDIAN_HINTS=['Catch a gust in flight.','Cut through thorns and string.','Call a second gust before landing.'];
const DUEL_TIPS=['Longer warnings, gentler hits and three patches.','The standard duel, with two patches.','Faster attacks, harsher hits and a single patch.'];
function openDuels(){
 const wins=GUARDIANS.filter(g=>journal.duels[g.id]).length;
 const call=!journal.duels.kite&&!freeMora()&&canChallenge(0)&&journal.wick?.fall;
 $('duels').innerHTML=`<div class="row spread"><h3>The storm letters</h3><span class="cap">${wins} of 3 freed</span></div>
   <p>Three letters became guardians. Free them to learn new skills, or find your own way up.</p>
   ${call?firstPostInvite(call):hawkOffer()+sableTicket()+ferryTicket()+stairTicket()+northTicket()+starTicketButton()+wakePass()}
   <div class="courses courtList">${GUARDIANS.map((g,i)=>{
      const can=canChallenge(i),won=journal.duels[g.id];
      return `<article class="${can?'':'asleep'}">
       ${guardianStamp(i)}<div class="cap">${won?'Seal earned':can?g.title:'Sealed'}</div>
       <h3>${g.name}</h3>
       <p>${can?`<b>${g.gift}</b> · ${GUARDIAN_HINTS[i]}`:'Free Vesper and Carmine to wake the watch dragon.'}</p>
       ${call&&!i?'<button class="alt" data-hawk-post>Mark Vesper’s post</button>':can?`<button class="alt" data-contest="${i}">${won?'Rematch':!i&&journal.wick?.fall?'Free':'Face'} ${g.name}</button>`:'<span class="quietLock">Two seals needed</span>'}
       </article>`;
   }).join('')}</div>
   ${noonStampRow()}
   ${solarBookPage()}
   ${wildIntro()}
   ${rayInvitation()}
   <p class="fine">The three guardian duels pause the island. Fox rescues happen on the trail. Gifts stay in this adventure.</p>`;
}
function fightControls(){
 return `<dl class="fightHow">${(padUI?PAD_COMBAT:touchUI?
  [['Left stick','Move and circle'],['Dodge','Roll through a hit'],['Cut','Hold for a combo'],['Heavy','Crack the seal'],['Gust','Spend the blue bar'],['Mend','Use a patch']]:
  [['WASD','Move and circle'],['Space','Dodge through a hit'],['J / left click','Hold for a combo'],['K / right click','Heavy cut'],['R','Gust at full blue bar'],['E','Use a patch']])
  .map(([control,action])=>`<div><dt>${control}</dt><dd>${action}</dd></div>`).join('')}${rallyCard()}${partnerInstructions()}</dl>`;
}
function fillDifficulty(){
 const {card,level}=duel.d,best=journal.duels[card.id]?.best[level];
 for(const b of $('fightLevel').querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.level===level));
 setText('levelTip',DUEL_TIPS[level]+(best?' Best '+fmtRace(best)+'.':''));
}
// The same six positions are used by the words on the flight and
// the moons on the court. A rematch can finish an old letter.
function dragonAddress(d,page,summit){
 if(d.index!==2||!page)return;
 const n=northCount(page.lit);
 if(n===6)return {
    intro:'“'+northWords.join(' ')+'” A tiny claw print under the seal. To the keeper of Mount Quire.',
    call:'“'+northWords.join(' ')+'”',
    reply:summit?'A second feather lands in your hat. “I saw your lamp all the way from here.”':
       'He tucks a second feather in your hat. “Will I see the lamp from here?”'
 };
 return {
    intro:!n?'Six words blew out to sea. Each one you bring back will light a moon over the Back Pages.':
       n===1?'One moon shines for the word you saved. Five more words are still on the wind.':
       n===5?'Five words, five moons. One more word is still on the wind.':
       ['','','Two','Three','Four'][n]+' of the six moons shine for the words you saved. The rest of the letter is still on the wind.',
    call:'The Dragon’s Letter  ·  '+n+' / 6',
    reply:'A second feather settles in your hat. Fly from the lantern maker’s to find the missing words.'
 };
}
function duelInvitation(){
 const d=duel?.d,role=d?.deliveries?.last;
 if(mode!=='duelResult'||d?.outcome!=='won'||duel.race||duel.rescue||duel.correction||!partnerLetters[role]||
    companyDesk||quireStopReason())return 0;
 return role;
}
function duelOutingButton(role){
 if(!role)return '';
 const name=partnerLetters[role].name;
 return `<button class="duelOuting" data-duel="together" aria-label="Travel with ${name}. Lead four couriers on Mount Quire.">
    ${crewFaceArt(role)}<span>Travel with ${name}<small>Four couriers on Mount Quire</small></span>
    ${padUI||touchUI?'<svg><use href="#iArrow"/></svg>':'<kbd>H</kbd>'}
 </button>`;
}
function duelPaper(next){
 if(duel.race){quillSheet(next);return;}
 if(duel.rescue){morrowRescueSheet(next);return;}
 if((duel.correction&&next==='duelResult')||(duel.study&&next==='duelPause')){foldStudyPaper(next);return;}
 const {d}=duel,{card,index,record,rules}=d;
 const info=next==='duelReady',paused=next==='duelPause',won=d.outcome==='won';
 const top=info?card.title:paused?'Duel paused':won?rules.name+'  ·  Seal earned':rules.name+'  ·  Last impression';
 const title=info||paused?card.name:won?card.name+' is free':'Try another fold';
 const first=duel.score?.first;
 const active=info||paused;
 const fall=d.index===0&&journal.wick?.fall;
 const parcel=d.index===1&&journal.wick?.wish!==undefined;
 const note=parcel?{
    intro:journal.wick.wish===7?'All three lights reached him. Watch his claws. When the stars turn silver, roll through the strike.':
       'The little lantern knows where to sit. Beneath it, the two halves of the postmaster’s seal are still fighting.',
    reply:journal.duels.kite?'Both seals are open. Meet your wingmate at the lantern maker’s door.':
       'Carmine presses a red star into your glove. “Take it to the hawk on Flyleaf Beach.”'
 }:dragonAddress(d,journal.wick?.north,journal.summit);
 const rescue=fall&&!journal.duels.kite?
    (fall.save<0?'Vesper caught your spark.':'Vesper shielded your letter.')+' The ink bound her wings. Cut her free.':note?.intro||card.intro;
 const thank=fall?'The feather in your hat turns sky blue. Vesper remembers you.':note?.reply||card.reply;
 const plan=duel.review?.plan;
 const lesson=plan&&(plan.wait!=null?'Let go of Attack after your swing. Give yourself room to roll '+plan.fold.move.name+'.':
    'You can roll '+plan.fold.move.name+' through '+(INK_MOVES[record.lastMove]?.name||'this strike')+'. Try the timing before the next duel.');
 const lore=info?rescue:paused?'The island is waiting exactly where you left it.':won?(first||note?thank:'The guardian folds back into a letter. Your seal shines a little brighter.'):lesson||INK_MOVES[record.lastMove]?.advice||card.tip;
 const instructions=key(card.power,card.power.replace('Press R','Tap Gust').replace('Press J','Tap Cut'));
 const details=active?card.tip:won?instructions:record.punished&&SWORD_MOVES[record.punished]?
   'A committed move can’t be cancelled. Wait for the opening, then strike.':'Keep a patch for when the guardian is recovering. You can retry immediately.';
 const time=fmtRace(breathTime(duel));
 $('duelSheet').innerHTML=`<div class="row spread"><span class="cap">${top}</span>${info?'':`<span class="fightClock">${time}</span>`}</div>
  <h2 id="challengeName">${title}</h2>
  <p class="lore">${lore}</p>
  ${info?`<div id="fightLevel" role="group" aria-label="Difficulty">${DUEL_RULES.map((r,i)=>`<button data-level="${i}">${r.name}</button>`).join('')}</div>
    <div class="fine" id="levelTip"></div>`:''}
  ${active?fightControls():`<div class="fightResult">
    <div><b>${record.hits}</b>hits</div><div><b>${record.perfect}</b>perfect folds</div><div><b>${record.stagger}</b>seals opened</div>
   </div>`}
  ${!active&&!won&&duel.review?.plan?foldStudyInvite():`<div class="resultLine">${won?`<b>${first?'Learned':'Ability'} · ${card.gift}</b> `:''}${details}</div>`}
  ${!active?rallyLine(d)+partnerLine(d):''}
  ${won?`<span class="fightBest">${!record.damage?'Untouched  ·  ':''}${duel.score?.faster&&!first?'New best':'Best'} on ${rules.name}  ·  ${fmtRace(journal.duels[card.id].best[d.level])}</span>`:''}
  ${paused?`<div class="row duelPref"><button class="alt" id="fenceMute">${muted?'Sound off':'Sound on'}</button><button class="alt" id="fenceCalm">${CALM?'Calm camera':'Full motion'}</button><button class="alt" data-duel="retry">Retry</button></div>`:''}
  ${duel.thread&&!info&&!won?threadRetry(d):''}
  ${won?duelOutingButton(duelInvitation()):''}
  <div class="courtChoices">
  ${!index&&journal.duels.kite&&(won||info)?'<button class="rideHawk" data-duel="blackfin" aria-label="Fly to Blackfin with Vesper"><span>Fly to Blackfin<span> with Vesper</span></span> <svg><use href="#iArrow"/></svg></button>':''}
  ${index===2&&won&&stairKnown(journal)?'<button class="rideHawk" data-duel="stair"><span>Find the stair<span> to Mount Quire</span></span> <svg><use href="#iArrow"/></svg></button>':''}
  <button id="duelMain" class="go" data-duel="${info?'start':paused?'resume':won?'leave':'retry'}">${info?'Draw the quill':paused?'Resume duel':won?'Back to the island':'Try again'} <svg><use href="#iArrow"/></svg></button>
  </div>
  <div class="row underDuel"><button data-duel="list">All duels</button>${won&&!index&&!hawkRefusal()?'<button data-duel="hawk" aria-label="Fly freely over Mount Quire with Vesper">Fly free</button>':''}${won?'<button data-duel="retry">Rematch</button>':'<button data-duel="leave">Back to the island</button>'}</div>`;
 if(info)fillDifficulty();
 $('duelPanel').scrollTop=0;$('duelMain').focus({preventScroll:true});
}
function firstFightHint(d){
 const {p,b}=d;
 const close=betweenDuelists(d)-d.card.radius<3.14;
 const roll=padUI?'A':touchUI?'Dodge':'Space';
 if(d.seals.some(q=>q.kind==='wave'&&!q.hit))
    return touchUI&&!padUI?'Dodge through the ring':roll+'  ·  Roll through the moving ring';
 if(d.shots.length&&(!d.returns||duelContact(d)))return 'Move between the flying quills';
 if(b.state==='wind'){
   const shape=INK_MOVES[b.move].shape;
   if(shape==='rush')return duel.thread?silverWait():'Step off the stripe before the dive';
   if(shape==='wave')return 'Wait for the ring to reach you';
   if(shape==='fan')return 'Stand between the gold lines';
   if(shape==='drops')return 'Keep moving between the marks';
   if(shape==='beam'||shape==='spokes')return 'Find a gap before the ink lands';
   return silverWait();
 }
 if(b.state==='strike')return '';
 if(b.state==='change')return p.hp<69&&p.heals?(padUI?'B  ·  Mend now':touchUI?'Mend now':'E  ·  Mend now'):'';
 if(!close)return padUI?'Stick  ·  Move toward the guardian':touchUI?'Move toward the guardian':'W  ·  Move toward the guardian';
 if(!p.action&&b.state==='recover')return padUI?'Hold X for a combo':touchUI?'Hold Cut for a combo':'Hold J for a combo';
 return '';
}
function counterCall(c){
 if(c==='close')return 'Close in to counter';
 if(c==='fold')return 'Perfect fold';
 const [button,pad,move]=c==='cut'?['J','X','Cut']:c==='heavy'?['K','Y','Heavy']:['R','LB','Gust'];
 return (padUI?pad:touchUI?move:button)+'  ·  '+(c==='cut'||touchUI?'Counter':move+' counter');
}
function gustReceipt(d,t){
 const e=d.events.findLast(e=>e.type==='gale'&&t>=e.t);
 if(!e||t-e.t>.721)return '';
 const marks=clearedInk.get(e);
 if(!marks)return '';
 const n=marks.quills.length,r=marks.rings.length;
 if(n&&r)return 'Quills and rings cleared';
 if(n)return n===1?'Quill scattered':n+' quills scattered';
 return r>1?r+' rings cleared':r?'Ring cleared':'';
}
function patchKept(d,t){
 if(d.p.action||d.record.punished!=='mend'||!d.p.hp)return false;
 const last=d.events.findLast(e=>e.t<=t&&(e.type==='needle'||e.type==='mend'));
 if(last?.type!=='needle')return false;
 return d.events.some(e=>e.type==='hurt'&&e.id>last.id&&e.t<=t&&t-e.t<.846);
}
// The guardian folds back for a little over two seconds. Leave
// the first beat to the wing, and room for the full stitch at the end.
function turnPatch(d){
 const {p,b,input}=d;
 if(b.state!=='change'||b.age<=.449||b.duration-b.age<SWORD_MOVES.mend.span||
    p.action||p.stun>0||p.hp>=69||!p.heals||input.press||input.held)return false;
 return !d.events.some(e=>e.type==='mend'&&d.time-e.t<=b.age);
}
function sealCall(cue){
 if(cue==='approach')return padUI?'Stick  ·  Move close':touchUI?'Move close to the seal':'W  ·  Move close';
 if(cue==='wait')return 'Watch the seal';
 if(cue==='held')return 'Cut ready';
 if(cue==='cut')return padUI?'X  ·  Finishing cut':touchUI?'Cut now':'J  ·  Finishing cut';
 return '';
}
function cutHud(d,t,read,seal=sealAdvice(d)){
 const {p,b,card}=d;
 const meter=(id,u)=>{$(id).style.transform='scaleX('+sat(u)+')';};
 const cup=duel.waiting&&duel.race?.cup;
 const round=cup&&!cup.single?(cup.rounds.length+1)+' / '+cup.matches.length+' · ':'';
 setText('guardianName',d.dawn?'Blackfin’s ink':round+card.name);
 setText('guardianPhase',b.phase?'II':'I');
 const percentage=Math.ceil(b.hp/card.hp*100);
 if(duel.foeMeter==null)$('foeMeter').setAttribute('aria-label',d.dawn?'Ink binding Vesper’s wings':'Guardian health');
 if(duel.foeMeter!==percentage){
   $('foeMeter').setAttribute('aria-valuenow',percentage);duel.foeMeter=percentage;
   meter('foeLevel',b.hp/card.hp);
 }
 if(duel.playerMeter!==p.hp){
   $('tuckMeter').setAttribute('aria-valuenow',p.hp);duel.playerMeter=p.hp;
   meter('tuckLevel',p.hp/100);
 }
 meter('sealLevel',b.guard/card.poise);meter('gustLevel',p.ink/100);
 $('duelLens').classList.toggle('fullGust',p.ink>=100);
 $('duelLens').classList.toggle('openSeal',b.state==='stagger');
 $('duelLens').classList.toggle('lowLife',p.hp<=30);
 $('duelBorder').style.opacity=CALM?0:sat(p.hurt*2.92);
 setText('blotCount',p.heals===1?'1 patch':p.heals+' patches');
 setText('gustText',p.ink>=100?(padUI?'LB · Gust ready':touchUI?'Gust ready':'R · Gust ready'):'Gust '+Math.floor(p.ink)+'%');
 setText('combatClock',duel.race?quillClock(duel):fmtTime(breathTime(duel)));
 const hasWind=b.state==='wind',open=b.state==='stagger',turning=b.state==='change';
 const freeing=turning&&!d.index&&(d.dawn||journal.wick?.fall&&!journal.duels.kite&&!CALM);
 const busy=p.stun>0||p.action&&SWORD_MOVES[p.action].span-p.age>.145;
 const active=hasWind||open||turning||b.state==='strike';
 show('windRead',active);
 if(active){
   const warning=INK_MOVES[b.move]?.name||'';
   const mark=seal==='finish'?'Finishing cut':seal==='wait'?'Guard broken':'Seal open';
   setText('windName',open?mark:freeing?'One wing free':turning?'Second fold':warning);
   meter('windLevel',b.state==='strike'?1:(open?1-b.age/b.duration:b.age/b.duration));
   $('windRead').classList.toggle('fixed',hasWind&&b.duration-b.age<=Math.min(.53,b.duration*.5));
 }
 let hint=d.answerUntil>d.real?d.answer:'';
 if(turning&&!journal.duels[card.id]&&turnPatch(d))hint=firstFightHint(d);
 else if(freeing)hint=b.age>.449&&p.action!=='mend'?'Cut the last thread':'';
 else if(open)hint=sealCall(seal);
 else if(patchKept(d,t))hint='Interrupted · Patch kept';
 else if(!hint&&p.action==='gale')hint=gustReceipt(d,t);
 else if(!turning&&!busy&&!hint&&d.real<8.62&&!journal.duels[card.id])hint=firstFightHint(d);
 else if(!busy&&!hint&&!hasWind&&p.ink===100&&d.record.gales===0&&d.real<50)hint=padUI?'LB  ·  Gust clears flying ink':touchUI?'Gust clears flying ink':'R  ·  Gust clears flying ink';
 // The old attack bar measures a wind-up. This cue follows the attack
 // itself, including a moving wave after the wind-up has disappeared.
 const slip=!!read?.now,exact=!!read?.exact;
 const lens=$('duelLens');
 lens.classList.toggle('slip',slip);
 lens.classList.toggle('gilt',slip&&exact);
 const answer=d.dive||d.partner?'':counterCue(d,read);
 if(slip)hint=touchUI?'Dodge now':(padUI?'A':'Space')+'   ·   Dodge now';
 else if(read?.queued)hint='Dodge ready';
 else if(answer)hint=counterCall(answer);
 if(lens.dataset.counter!==answer)lens.dataset.counter=answer;
 if(answer)lens.style.setProperty('--returning',sat(p.reward/2.04));
 const coach=duel.thread&&!d.dive&&!d.partner?threadLesson(d,read,answer):'';
 if(lens.dataset.thread!==coach)lens.dataset.thread=coach;
 breathWatch(duel,read);
 if(coach)hint=threadTip(duel,coach,read);
 const call=rallySignal(d,read,coach,answer);
 if(call)hint=call;
 else if(d.parry&&!p.spent&&p.action==='parry')hint=d.parry.lead<=parrySilver?'Return to sender!':'Sending back';
 else if(!read?.queued&&!slip&&!answer&&parryFree(d)&&!open){
    const ink=parryComing(d);
    if(ink)hint=INK_MOVES[ink].shape==='wave'?'Watch the moving ring':'Watch the quills';
 }
 if(p.ink===100&&d.input.held&&!open&&!turning&&!d.partner)setText('gustText','Release to call');
 const delivery=partnerHud(d);
 if(delivery&&(!open||seal==='wait'))hint=delivery;
 if(lens.dataset.seal!==seal)lens.dataset.seal=seal;
 if(duel.waiting)hint='Beat '+quillSeconds(duel.race.length)+' · Move or attack';
 setText('fenceTip',hint);show('fenceTip',!!hint);
 if(!CALM){
    const loss=(id,meter,amount)=>{const e=$(id);
       e.style.left=100*meter+'%';e.style.width=100*Math.min(1-meter,amount)+'%';};
    let foe=0,tuck=0;
    for(const e of d.events){
       const age=t-e.t;
       if(age<0||age>.697)continue;
       const k=ss(.697,.202,age);
       if(e.type==='hit'||e.type==='sealbreak'||e.type==='block')foe+=Number(e.text)*k;
       if(e.type==='hurt')tuck+=Number(e.text.slice(1))*k;
    }
    loss('foeLoss',b.hp/card.hp,foe/card.hp);loss('tuckLoss',p.hp/100,tuck/100);
 }else{$('foeLoss').style.width=$('tuckLoss').style.width='0px';}
 const event=!cup&&d.events.findLast(e=>['block','hit','hurt','sealbreak','mend'].includes(e.type)&&t-e.t<.62);
 const popup=$('strokeNum');show('strokeNum',!!event&&!CALM);
 if(event&&!CALM){
    const age=t-event.t;
    const lift=event.type==='sealbreak'?2.913+1.064*ss(0,.62,age):
        b.state==='stagger'?2.292+1.775*ss(0,.62,age):1.64+1.53*ss(0,.62,age);
    const a=duel.floatAt.set(event.x,lift,event.z).add(court.root.position).project(camera);
    const strong=event.k>1&&event.type!=='block',tilt=event.type==='mend'?-1:event.id%2?1:-1;
    const pop=ss(0,.147,age)*ss(.513,.15,age);
    popup.style.left=clamp((1+a.x)*50+tilt*((event.type==='mend'?5.761:2.453)+ss(0,.62,age)*3.144),5,95)+'%';
    popup.style.top=clamp((1-a.y)*50-1.691*ss(0,.21,age),13,88)+'%';
    popup.style.transform='translate(-50%,-50%) rotate('+tilt*pop*7+'deg) scale('+
       ((strong?1.177:1)+pop*.32)+')';
    popup.style.opacity=1-ss(.31,.62,age);
    popup.className=event.type+(event.dive?(event.gold?' dive star':' dive'):'')+(event.wing||event.back?' pair':'')+(strong?' force':'')+(counterStrokes.has(event)?' answer':'');
    setText('strokeNum',(event.type==='mend'?'+':'')+event.text);
 }
}

