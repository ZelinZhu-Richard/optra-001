/* The strip stays visible and the menu can be reopened from every
   printed shutter, including the last frame of the last cut. */
function minuteUI(d){
 if(d!==minuteDesk||!d.reel.m||d.printing)return;
 const r=d.reel,{at,m}=r,i=d.view,s=m.step,a=m.act,home=i===8;
 const playing=d.playing&&!d.menu;
 const screen=$('minute'),tap=$('minuteAction');
 const quiet=!!d.hide&&playing;
 minuteVerse(d,quiet);
 const layout=(d.menu?1:0)|(playing?2:0)|(home?4:0)|(quiet?8:0);
 if(layout!==d.layout){
    d.layout=layout;screen.dataset.pause=String(!playing);
    screen.dataset.hide=String(quiet||d.menu);
    show('minuteShade',d.menu);$('minuteScreen').inert=d.menu;
    show('minuteTools',!playing&&!d.menu);show('minuteActions',playing&&!home);
    show('minuteCredit',home&&playing);show('minuteHeading',!home);
    show('minuteHint',playing&&!home);
 }
 if(quiet)return;
 const symbol=playing?'#iHold':'#iPlay';
 const use=$('minutePlay').querySelector('use');
 if(use.getAttribute('href')!==symbol){
    use.setAttribute('href',symbol);$('minutePlay').setAttribute('aria-label',playing?'Pause':'Play');
 }
 setText('minuteTime',filmTime(at));
 if(i!==d.letter){
    d.letter=i;
    setText('minuteTitle',a.name);setText('minutePlace',a.place);
    setText('minuteNumber',String(i+1).padStart(2,'0'));
    $('minuteBeyond').querySelector('span').textContent=minuteModes[i];
    const count=minuteScore(r).seals;
    $('minuteCredit').querySelector('p').textContent=count===8?'Eight seals. A letter home.':count?count+' of 8 seals carried home.':'One letter. An island waiting.';
 }
 $('minuteHeading').style.opacity=CALM||!i||!playing?'1':String(ss(25,98,s));
 for(let j=0;j<9;j++){
    const tr=minuteTracks[j],u=sat((at-j*MIN_CUT)/(j===8?480:MIN_CUT));
    if(tr.u!==u){
       tr.ink.style.transform='scaleX('+u+')';tr.u=u;
    }
    const result=j===8||!r.proof[j]||r.hands[j]===MIN_AUTO?'':r.proof[j]===2?'own':'miss';
    if(tr.bar.dataset.win!==result)tr.bar.dataset.win=result;
 }
 if(!playing){
    $('minuteSeek').value=at;setText('minuteElapsed',filmTime(at,true));
    $('minuteSeek').setAttribute('aria-valuetext',filmTime(at,true));
    show('minuteRehearse',!home);
 }
 const slot=minuteSlot(d),done=slot==='pilot'||slot==='taken'||slot==='missed';
 const retry=playing&&!home&&done;
 if(retry!==d.retry){
    d.retry=retry;show('minuteRetry',retry);screen.dataset.retry=String(retry);
 }
 if(home||!playing)return;
 const pilot=r.hands[i]===MIN_AUTO;
 const user=d.own[i],guest=!user&&!pilot&&r.hands[i]!==MIN_MISS;
 const verdict=minuteResult(r);
 const won=done&&verdict===2,lost=done&&verdict===1;
 const beat=won&&!pilot?'won':lost?'lost':slot;
 const key=padUI?'A':touchHints()?'Tap':'Space';
 const cue=done?lost?'Missed':won?pilot?'Delivered':'Sealed':slot==='missed'?'No press':'In flight':a.move;
 const prompt=at<d.nudge&&slot!=='gold'?d.message:
    done?pilot?'Tuck took the shot':guest?'On the film':won?'Stamp earned':lost?'Try this shot again':slot==='missed'?'The moment passed':'You took the shot':
    slot==='gold'?a.move+' now':slot==='late'?'Past the mark':guest?'Take over on gold':'Press on gold';
 const hand=tap.querySelector('kbd'),verb=tap.querySelector('b');
 if(tap.dataset.beat!==beat)tap.dataset.beat=beat;
 if(hand.hidden!==done)hand.hidden=done;
 if(hand.textContent!==key)hand.textContent=key;
 if(verb.textContent!==cue)verb.textContent=cue;
 setText('minutePrompt',prompt);
 setText('minuteGoal',done?won?a.success:minuteRead(m):a.goal);
 if($('minuteRail').hidden!==done)$('minuteRail').hidden=done;
 if(!done)$('minuteRail').style.setProperty('--mt',100*s/MIN_CUT+'%');
 setText('minuteHint',pilot&&!done?'Watch or take over':padUI?'Menu to pause · Y for scenes':
    touchHints()?'Tap the scene':done?'P to pause · M for scenes':'One press per scene');
}
function minuteList(d){
 if(!d||d.menu||d.busy)return;
 d.wasPlaying=d.playing;d.menu=true;d.end=d.reel.at>=MIN_END;
 d.hide=false;holdMinute();
 const r=d.reel,score=minuteScore(r),credit=minuteCredit(d),slot=store.get(MIN_PERSONAL);
 const best=minuteSaved(slot)?slot.medals:0;
 show('minuteBest',best>0);
 setText('minuteBest','Open my best  ·  '+best+' / 8');
 setText('minuteIssue',d.end?'Deckle  ·  End of the reel':'Deckle  ·  Playable trailer');
 setText('minuteName',d.end&&score.seals===8?'Every seal intact':'The Minute Mail');
 const text=score.guided===score.checked&&score.guided?'Tuck flew '+score.guided+' of 8 scenes':
    score.seals+' of 8 seals'+(score.guided?'  ·  Tuck flew '+score.guided:'');
 const summary=d.shared?'Shared take  ·  '+text+'  ·  You earned '+credit.medals:
    score.checked?text:
    'One minute to fly a letter home. Watch Tuck or take over on gold.';
 setText('minuteSummary',summary);
 setText('minuteIsland',saved()?'Continue adventure':'Start adventure');
 for(let i=0;i<8;i++){
    const row=minuteStubs[i],a=minuteActs[i],p=r.proof[i],pilot=r.hands[i]===MIN_AUTO;
    const own=d.own[i];
    row.setAttribute('aria-current',String(i===d.view));
    row.dataset.who=!p?'':p===1?'retry':pilot?'pilot':'win';
    row.querySelector('small').textContent=!p?a.move:pilot?'Pilot':p===1?'Retry':own?'Sealed':'On film';
    row.title='View '+a.place+' at '+filmTime(i*MIN_CUT);
 }
 $('minuteAgain').querySelector('span').textContent=d.end?'Replay':'Resume';
 minuteOptions(d);
 setText('minuteNote',d.end?'Choose a scene to retry it or open its full game. Your island save stays separate.':
    'Pick a scene for a closer look. Press once when the plane crosses gold. A PNG carries all eight choices.');
 $('minuteBill').scrollTop=0;
 if(padUI)padFocus($('minuteAgain'));else $('minuteBill').focus({preventScroll:true});
}
function minuteCloseList(d,play=d?.wasPlaying&&!d?.end){
 if(!d||d.busy)return;
 d.menu=false;d.end=false;d.dirty=true;
 if(play)minuteRoll(d);
 else{
    minuteUI(d);canvas.focus({preventScroll:true});
 }
}
function minuteOptions(d){
 setText('minutePilot',d.auto?'Tuck helps':'Solo');
 $('minutePilot').setAttribute('aria-pressed',String(d.auto));
 setText('minuteRate',d.speed+'× speed');
 $('minuteMute').querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 $('minuteMute').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
}
function minuteSelect(i){
 const d=minuteDesk;if(!d||d.busy)return;
 d.hide=false;minuteCloseList(d,false);
 minuteScrub(i*MIN_CUT+232);
 if(padUI)padFocus($('minuteContinue'));
}
function minuteStart(solo){
 const d=minuteDesk;if(!d||d.busy)return;
 d.menu=false;d.shared=false;d.end=false;d.auto=!solo;d.hide=!solo;
 d.own.fill(0);d.reel=minuteStrip();d.view=-1;d.fold.clear();
 if(solo)minuteLend(d,false);
 minuteScrub(0);minuteRoll(d);
}
$('minuteAgain').onclick=()=>minuteCloseList(minuteDesk,true);
$('minuteChallenge').onclick=()=>minuteStart(true);
$('minuteTour').onclick=()=>minuteStart(false);
$('minuteShade').onclick=e=>{if(e.target===$('minuteShade'))minuteCloseList(minuteDesk);};
$('minutePilot').onclick=()=>{
 const d=minuteDesk;minuteLend(d,!d.auto);minuteOptions(d);
 setText('minuteNote',d.auto?'Tuck will catch the next untouched shots if you wait.':'You fly the next untouched shots. Press once per scene.');
};
$('minuteRate').onclick=()=>{
 const d=minuteDesk;d.speed=d.speed===1?.5:1;minuteOptions(d);
 setText('minuteNote',d.speed===1?'Back to the original minute.':'Half speed gives you twice as long to choose.');
};
$('minuteMute').onclick=()=>{toggleAudio();if(!muted)startSound();minuteOptions(minuteDesk);};

$('minuteBest').onclick=()=>{
 const d=minuteDesk,savedTake=minuteSaved(store.get(MIN_PERSONAL));
 if(!d||!savedTake||!d.menu||d.busy)return;
 // Rebuild all stamps from the actual motion, including shots the
 // viewer hasn't revisited this session. Leave the incomplete ones open.
 const reel=minuteStrip(savedTake.hands);
 let next=-1;
 d.own.fill(0);d.fold.clear();d.view=-1;
 minuteScope('postcard',()=>{
    for(let i=0;i<8;i++){
       if(reel.hands[i]!==MIN_MISS){
          minuteScene(reel,i);
          if(minuteProof(reel)){d.own[i]=1;continue;}
          minuteChoice(reel,i,MIN_MISS);
       }
       if(next<0)next=i;
    }
 });
 reel.m=null;d.reel=reel;
 d.shared=d.menu=d.hide=d.auto=false;d.wrote=-1;
 minuteScrub(next<0?0:next*MIN_CUT+197);minuteList(d);
 setText('minuteNote',next<0?'All eight seals are yours. Resume to watch them or choose a shot to try again.':
    'Resume at the first missing seal or choose a scene. Your best stays here until you beat it.');
};
