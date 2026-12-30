/* The final lesson can continue all the way to Vesper's post. The
   desk remembers the exact frame we left. Neither the catch nor this
   little duel is an adventure, a rival, or a slot on the save desk. */
function morrowRescueButton(visible,held){
 const button=$('morrowFollow'),bar=$('morrowSeek');
 show('morrowFollow',visible);
 bar.classList.toggle('caught',visible);
 bar.classList.toggle('uncut',visible&&!held);
 button.lastElementChild.textContent=held?'Help Vesper':'Play rescue';
 button.title=held?'Dive to Vesper · Practice duel':'Catch the spark and free Vesper in one flight';
}
function morrowRescueCue(q){
 show('morrowLap',false);show('sparkChime',false);
 // This take begins just past the sixth star. Keep the watch clear
 // until the closing ring can teach the timing on its own.
 if(q.t<25.77){
    setText('sparkWord','Catch the spark on silver.');
    $('sparkWord').style.opacity=1;
    show('sparkWord',true);
 }
}
function morrowRescueRun(d,follow={}){
 if(!d?.viewer||d.still||d.viewer.station!==6||d!==sparkFlight?.board||mode!=='firstLight')return;
 morrowStart(d,6,follow);
}
// Hold on to the approach for a later rewind, but keep flying the same
// letter on this very tick. No desk, camera reset or second countdown.
function morrowRescueJoin(f){
 const {study:book,follow}=f.drill;
 const previous={...f,q:morrowClone(f.q),board:f.race.meet,drill:null,race:null,paused:false};
 const s=f.rescue={previous,book,follow,line:null,grade:0};
 f.drill=f.race=null;
 if(CALM){morrowRescueCourt(s);return true;}
 morrowClothes(f);morrowRescueTitle();
 if(follow.interlude)follow.interlude(f);
 return f.paused||sparkFlight!==f;
}
function morrowRescueBegin(){
 const d=sparkFlight?.board,b=d?.viewer?.study;
 if(!b||duel||d.still||trip.kind!=='sparkReel'||mode!=='firstLight')return;
 const s={previous:sparkFlight,book:b,line:null,grade:0};
 startSound();morrowHold(d);morrowLeave(d);sparkRelease();
 morrowRescueRepeat(s);
}
$('morrowFollow').onclick=()=>{
 const d=sparkFlight?.board;
 if(d?.viewer?.study)morrowRescueBegin();
 else morrowRescueRun(d);
};
function morrowRescueRepeat(s){
 s.line=null;slingView=null;
 if(CALM){s.grade=0;morrowRescueCourt(s);return;}
 const q=morrowStudySeek(s.book,s.book.hero).q;
 sparkStart(true,false,{q,tape:null,rescue:s,reply:s.previous.reply,spout:s.previous.spout});
 morrowRescueTitle();
}
function morrowRescueTitle(){
 const skip=$('sparkSkip');
 skip.firstElementChild.textContent='Exit';
 skip.setAttribute('aria-label','Back to your catch');
 $('sparkBreak').querySelector('small').textContent='Practice';
 $('sparkBreak').querySelector('h2').textContent='Help Vesper';
}
function morrowRescueKeys(f){
 const flip=padUI?'A':touchUI?'Roll':'Space',blade=padUI?'X':touchUI?'Cut':'J';
 const beat=padUI?'Y':touchUI?'the wing':'E';
 const catchIt=f.drill?'Press '+beat+' as the ring turns silver. ':'';
 const roll=CALM?'':'On the red thread, press '+flip+' as the diamonds meet. ';
 setText('sparkGuide',catchIt+roll+'Hold '+blade+' to cut the ink. For a Silver Feather, hit every mark on silver and win unhurt.');
}
function morrowRescuePhrase(f){
 const {line,follow}=f.rescue;
 if(line){
    if(line.tick>329)return '';
    if(line.roll)return slingGrade(line)===2?'Perfect roll. Gust ready!':'Through the ink!';
    return line.tick>slingLate?'Vesper shielded you.':'';
 }
 const {save,saveAge,t}=f.q;
 if(saveAge<1.39){
    if(!follow)return '';
    return save===2?'Silver catch!':save>0?'You caught it!':'Vesper caught it!';
 }
 return t<30.891?'The ink caught her wing!':t<33.909?'Hold on, Vesper!':'';
}
function morrowRescueWords(f){
 const {line}=f.rescue;
 const n=line?.tick||0,rolled=line?.roll;
 const prompt=line&&!rolled&&n<=slingLate;
 const ring=prompt&&n>=35;
 const silver=ring&&slingWindow(n)===2;
 const ready=n>=slingEarly;
 const phrase=morrowRescuePhrase(f);
 const word=$('sparkWord'),action=$('sparkAction'),control=$('sparkControl');
 for(const id of ['sparkPlace','sparkChime','sparkMarks','sparkFork','sparkHelm','sparkRescue'])show(id,false);
 $('sparkFlight').style.setProperty('--bar','0vh');
 $('sparkWash').style.opacity=0;
 control.classList.remove('hasThread','wake');word.classList.remove('overHand');
 show('sparkWord',!!phrase);
 if(phrase){
    setText('sparkWord',phrase);
    word.style.opacity=1;
 }
 show('sparkControl',!!prompt);show('morrowRoll',!!ring);
 if(prompt){
    action.classList.remove('smallBeat','charging');
    action.classList.toggle('silver',!!silver);action.classList.toggle('ready',ready);
    action.firstElementChild.textContent=padUI?'A':'Space';
    action.lastElementChild.textContent=silver?'Roll now!':'Roll';
    setText('sparkHint',silver?'Through the ink':'Roll on silver');
    const rail=$('morrowRoll');
    rail.classList.toggle('joined',!!silver);
    rail.style.setProperty('--apart',(57*(1-ss(34,slingSilver,n))).toFixed(3)+'px');
 }
}
function morrowRescueCast(f){
 const s=f.rescue;
 sparkRelease();finShut();packetStow();closeFolds();
 letter.open=0;letter.grp.visible=false;
 if(sparkStage)sparkStage.root.visible=false;
 s.line=morrowSwing();
 if(f.dive?.offset.lengthSq()>.01){
    camera.position.copy(f.dive.offset).add(P);camera.position.y+=slingLift;
    camera.quaternion.copy(f.dive.turn);camera.fov=f.dive.fov;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 slingWindup(s.line);slingVoice('draw',s.line);
 morrowRescueSwing(f,0);
}
function morrowRescueSwing(f,dt){
 const s=f.rescue,q=s.line;
 f.clock+=Math.min(.1,dt);
 while(f.clock>=STEP&&q.tick<slingSpan){
    f.clock-=STEP;
    slingBeat(q,f.tap,slingVoice);
    f.tap=false;
 }
 if(q.tick===slingSpan){
    s.grade=slingGrade(q);
    morrowRescueCourt(s);return;
 }
 // The usual shoulder camera, cloth and ink all use the island rig.
 // Give it a temporary courier, the same way the opening flight does.
 const saved=P,thread=trip.sling;
 try{
    P={...saved,air:{...saved.air}};trip.sling=q;
    slingBody(q);slingLens(q);draw(dt);
 }finally{P=saved;trip.sling=thread;}
 morrowRescueWords(f);
}
function morrowRescueClose(){
 sparkRelease();finShut();packetStow();hillQuiet();silenceWeather();
 show('morrowRoll',false);show('sparkBreak',false);
 $('sparkTools').inert=$('sparkControl').inert=false;
 if(sparkStage)sparkStage.root.visible=false;
 if(slingCurtain)slingCurtain.root.visible=false;
 if(slingStage)slingStage.root.visible=false;
 slingView=null;clearHands();
}
function morrowRescueCourt(s){
 morrowRescueClose();sparkFlight=null;
 startSound();
 duel=contestState(0,0,morrowTether(s.line?s.grade:null,s.book.frames[s.book.hero-s.book.start]));
 duel.rescue=s;duel.thread={grade:s.grade,breath:breathNew(s.slow!==false)};
 moveCourt(0);inkLayer.at=-1;fightingTuck.arc.clear();
 if(CALM)guardianVoice(0,.71);
 reelShot('arrival');
 drawCourt(duel.d,0,0);
}
function morrowRescueBack(s,title=false){
 if(duel){
    clearFence();fightingTuck.arc.clear();court.root.visible=false;
    camera.clearViewOffset();duel=null;foldSheetOpen();
    if(AC)AC.resume();
 }
 morrowRescueClose();
 const f=sparkFlight=s.previous,d=f.board;
 sparkRelease();
 switchTo('firstLight');morrowClothes(f);
 if(title){sparkEnd(true);return;}
 beginHillScore();morrowAudio();
 if(s.follow&&d.viewer?.study!==s.book)morrowReview(d,6,.5,s.book);
 else{d.head=null;d.dirty=true;morrowBoardFrame(f,0);}
 morrowFocus($('morrowFollow'));
}

function morrowRescueLine(a,scene){
 if(scene==='review')return 'Watch the ink.';
 if(scene==='free')return morrowSilverWing(a.d)?'A silver feather for a flawless rescue.':'Two wings. No strings.';
 const roll=padUI?'A':touchUI?'Dodge':'Space',cut=padUI?'X':touchUI?'Cut':'J';
 return roll+' on silver. Hold '+cut+' to cut the threads.';
}
function morrowRescueSheet(next){
 const {d,thread}=duel,{record}=d;
 const pause=next==='duelPause',won=d.outcome==='won';
 const silver=morrowSilverWing(d),part=morrowEncore(d);
 const title=pause?'Help Vesper':silver?'Silver Feather':won?'Free to fly':'Try the dive again';
 const again=part==='beat'?'Retry catch':part==='swing'?'Retry roll':silver?'Rematch':'Retry duel';
 const result=silver?'Vesper dips a wing. There’s a bell ringing inside Blackfin. Ride with her to cut the three knots.':
    won?'Vesper is free. Ride with her or '+(d.dawn.roll===null?'catch on silver':'catch and roll on silver')+' and win unhurt for a Silver Feather.':
    INK_MOVES[record.lastMove]?.advice||'Roll as the diamonds meet. Strike back while her wings are down.';
 const line=pause?'Two cords hold her wings. Dodge her dive, move close and cut while she recovers.':result;
 const speed=thread.breath;
 $('duelSheet').innerHTML=`<div class="row spread"><span class="cap">Flyleaf Beach · Practice</span>
  <span class="fightClock">${fmtRace(breathTime(duel))}</span></div>
  ${silver?morrowSilverPin():''}<h2 id="challengeName">${title}</h2><p class="lore">${line}</p>
  ${pause?fightControls():won?morrowRibbons(d):`<div class="fightResult">
    <div><b>${record.hits}</b>hits</div><div><b>${record.perfect}</b>perfect folds</div>
    <div><b>${d.b.phase}</b>${d.b.phase===1?'thread':'threads'} cut</div></div>`}
  ${pause?`<div class="row duelPref">
    <button class="alt" id="fenceMute">${muted?'Sound off':'Sound on'}</button>
    <button class="alt" id="fenceCalm">${CALM?'Calm camera':'Full motion'}</button>
    <button class="alt" data-duel="retry">Retry</button></div>`:''}
  ${!won?`<button class="alt" id="fencePace" aria-pressed="${speed.enabled}">${threadPace(speed)}</button>`:''}
  <div class="courtChoices">
    <button id="duelMain" class="go" data-duel="${pause?'resume':won?'sea':'retry'}">${pause?'Resume duel':won?'Chase Blackfin':'Try again'} <svg><use href="#iArrow"/></svg></button>
  </div>
  <div class="row underDuel"><button data-duel="leave">Your catch</button>
    ${won?`<button data-duel="${part}">${again}</button>`:''}<button data-duel="home">Game menu</button>
  </div>`;
 $('duelPanel').scrollTop=0;
 $('duelMain').focus({preventScroll:true});
}

function morrowRescueAgain(s,part){
 if(part==='beat'){
    morrowRescueBack(s);
    morrowStart(s.previous.board,6,s.follow);
 }else{
    // A replay of the swing starts with this pilot's own held frame.
    // Return to that frame first so an old camera can never follow.
    morrowRescueBack(s);
    morrowRescueBegin();
 }
}
function morrowRibbons(d){
 const {dawn:q,record:r}=d;
 const badge=(ok,word)=>`<div class="${ok?'fleck':'blank'}"><i aria-hidden="true"></i>
    <span class="morrowRead">${ok?'Earned':'Missed'} </span>${word}</div>`;
 const roll=q.roll===null?'':badge(q.roll===2,'Silver roll');
 return `<div class="morrowRibbon" role="group" aria-label="Silver Feather">
    ${badge(q.save===2,'Silver catch')}${roll}${badge(!r.damage,'Unhurt')}</div>`;
}
function morrowSilverPin(){
 return `<svg viewBox="0 0 70 90" aria-hidden="true" class="morrowPin">
  <circle cx="32" cy="49" r="28" fill="#163a4b"/><circle cx="32" cy="49" r="25" fill="none" stroke="#edc073" stroke-dasharray="1 2"/>
  <path fill="#d5923e" d="M7 86 21 65 17 37 44 13 68 0 61 31 52 45 43 49 47 51 37 59 24 66Z"/>
  <path fill="#e7fbfe" d="M21 64 19 38 43 16 65 4 58 32 49 43 38 49 44 51 36 57Z"/>
  <path fill="#7ab6d7" d="M22 62 33 39 65 4 45 33 52 39 36 47 37 54Z"/>
  <path fill="#33698c" d="m19 38 6 3 8-2-6 10 1 6-6 7Zm15 5 8-8 11 4-13 4-10 9Z"/>
  <path fill="#fff9cb" d="m8 84 25-46L65 4 36 41Z"/>
  <path fill="#fff" d="m26 47 3 6 7 1-7 2-2 8-2-8-7-1 7-2Z"/>
 </svg>`;
}

/* Keep the win, its recorder and the exact catch on the desk. No
   adventure court is entered and no part of the flight is banked. */
function morrowChase(){
 const a=duel;
 if(mode!=='duelResult'||!a?.rescue||!a.d.dawn||a.d.outcome!=='won'||
    a.edit||wakeTrip||noPicture||trip.kind!=='sparkReel')return;
 startSound();clearFence();clearHands();hillQuiet();
 fightingTuck.arc.clear();court.root.visible=false;camera.clearViewOffset();
 duel=null;
 wakeCross(0,a.d.dawn.side,a);
}
function morrowChaseBack(a,title){
 duel=a;
 if(title){morrowRescueBack(a.rescue,true);return;}
 moveCourt(0);inkLayer.at=-1;fightingTuck.arc.clear();
 setCourtScreen('duelResult');
 drawCourt(a.poster,0);
 if(AC&&!document.hidden)AC.resume();
}
