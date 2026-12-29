function foldStudyInvite(){
 const plan=duel.review.plan,move=plan.fold.move;
 return `<button class="foldInvite" data-duel="guided">
    <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5"/>
       <path transform="rotate(${Math.atan2(move.x,move.y)*180/Math.PI} 20 20)" d="M20 6 30 20 21 17 20 33 18 17 10 20Z"/>
    </svg>
    <span><b>Practise this dodge</b><small>${plan.wait!=null?'Finish your swing, then roll '+move.name:'Roll '+move.name+' as in the replay'}</small></span>
    <svg><use href="#iArrow"/></svg></button>`;
}
function foldStudyPaper(next){
 const pause=next==='duelPause',d=duel.d,s=pause?duel.study:duel.correction;
 const pass=['answer','clear'].includes(s.reason);
 const name=INK_MOVES[d.record.lastMove]?.name||d.card.name;
 const title=pause?'Practice paused':s.hit?'Counter landed':s.perfect?'Perfect fold':pass?'Clear of the ink':
    s.reason==='early'?'Too early':s.reason==='late'?'A beat late':s.reason==='busy'?'Finish the swing':'Watch the angle';
 const move=s.fold.move;
 const help=pause?'You can take as many passes as you like. The full duel starts fresh.':
    s.hit?'The dodge opened a counter. Your '+({cut:'cut',gale:'gust',heavy:'heavy strike'})[s.reply]+' dealt '+s.hit+' damage.':
    pass?s.perfect?'The ink passed through you. Save that timing for the duel.':'You slipped past the strike. Dodge a little closer to the hit for a perfect fold.':
    s.reason==='early'?'The roll ended before the ink arrived. Wait for the ring to fill.':
    s.reason==='busy'?'Let go of Attack after the last cut. Watch for the next flash.':
    s.reason==='late'?'Press Dodge as soon as the ring fills. The roll takes a moment to start.':
    'Steer '+move.name+' as you roll. Follow the blue arrow on the ground.';
 const timed=pass||s.timed,step=timed?'timed':'guided';
 const main=pause?'resume':pass&&s.timed?'retry':step;
 const top=pause?'Rehearsal':s.timed?'At speed':'Guided dodge';
 const timing=s.enter==null?'No roll':Math.max(0,s.lead).toFixed(2)+' s before the hit';
 const label=pause?'Resume practice':main==='retry'?'Retry duel':timed?'Try at speed':'Practise again';
 const button=(action,text)=>`<button data-duel="${action}">${text}</button>`;
 $('duelSheet').innerHTML=`<div class="row spread"><span class="cap">${top}</span><span class="fightClock">${name}</span></div>
    <h2 id="challengeName">${title}</h2>
    <p class="lore">${help}</p>
    ${pause?`<div class="row duelPref">
      <button class="alt" id="fenceMute">${muted?'Sound off':'Sound on'}</button>
      <button class="alt" id="fenceCalm">${CALM?'Calm camera':'Full motion'}</button>
    </div>`:`<div class="foldLine"><span>${s.timed?'Your timing':'Guided'}</span><strong>${timing}</strong></div>`}
    <button id="duelMain" class="go" data-duel="${main}">${label} <svg><use href="#iArrow"/></svg></button>
    <div class="row underDuel">${pause?button('finishStudy','End practice')+button('retry','Retry duel'):
       (main==='retry'?button('timed','Again at speed'):button('retry','Retry duel'))+
       (s.timed&&main!=='retry'?button('guided','Guided dodge'):button('leave','Back to the island'))}</div>`;
 $('duelPanel').scrollTop=0;$('duelMain').focus({preventScroll:true});
}
function foldCoach(s){
 show('wingButton',false);delete $('duelLens').dataset.wing;
 const q=$('foldCoach'),{move}=s.fold,tap=touchUI&&!padUI;
 const guided=s.phase==='held',reply=s.phase==='reply',lead=s.phase==='lead',print=s.phase==='print';
 const label=({cut:'Cut',heavy:'Heavy',gale:'Gust'})[s.reply];
 const key=reply?(tap?label:padUI?({cut:'X',heavy:'Y',gale:'LB'})[s.reply]:({cut:'J',heavy:'K',gale:'R'})[s.reply]):
    tap?'Dodge':padUI?'A':'Space';
 const delta=s.gate[0]-s.d.real;
 const now=guided||lead&&s.d.real>=s.gate[0]&&s.d.real<=s.gate[1];
 const cue=reply?'Counter with '+label:guided?'Dodge '+move.name:lead?'Dodge '+move.name:
    print?s.hit?'Counter · '+s.hit:s.perfect?'Perfect fold':s.reason==='clear'?'Clear':'Caught by the ink':
    s.phase==='strike'?'Counter':s.phase==='approach'?'Step in':'Follow the fold';
 const attack=INK_MOVES[s.last.record.lastMove]?.name||s.d.card.name;
 const steer=tap?'Drag '+move.name+' + Dodge':padUI?'Stick '+move.name+' + A':move.key.split('').join(' + ')+' + Space';
 const line=reply?'Your strike can reach from here':guided?'In duels · '+steer:lead?(now?'Now · '+steer:steer+' on silver'):
    print?'Rehearsal only':s.phase==='roll'?'Watch the ink':'Watch the quill';
 setText('foldTitle',s.timed?'At speed':'Guided dodge');setText('foldMove',attack);
 setText('foldCall',cue);setText('foldSteer',line);
 setText('foldKey',key);show('foldHit',guided||lead||reply);
 $('foldHit').setAttribute('aria-label',cue);
 q.classList.toggle('lit',now);q.classList.toggle('lead',lead);q.classList.toggle('reply',reply);
 q.style.setProperty('--wait',lead?100*sat(delta/1.27):0);
}
