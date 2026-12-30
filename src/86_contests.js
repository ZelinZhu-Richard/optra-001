
/* A duel borrows the stage and the controls. The island, its inventory,
   weather, camera and ascent clock remain intact until the courier returns. */
let duel=null;
const DUEL_KEY='deckle-duel-level';
const duelActions={KeyQ:'partner',KeyX:'rally',KeyJ:'cut',KeyK:'heavy',KeyR:'gale',Space:'roll',KeyE:'mend'};
const duelWalk={KeyA:'l',KeyD:'r',KeyW:'f',KeyS:'b',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'f',ArrowDown:'b'};
const strikeButtons=[...$('fencePads').querySelectorAll('button')];
function clearFence(){
 if(!duel)return;
 if(duel.choosing)partnerClose(false);
 $('duelLens').classList.remove('callReady','signing','writing','handOff','signNow');
 show('partnerToken',false);show('partnerButton',false);
 if(!duel.study){
    if(duel.d.input.press)quillEdge(duel,'clear');
    loosenGrip(duel.d);
 }
 duel.held.clear();strikeButtons.forEach(el=>el.classList.remove('dn'));
}
function contestState(index,level,d=newDuel(index,level)){
 return {
   d,poster:duelPicture(d),pen:quillBlank(),accum:0,sceneT:0,played:0,beat:0,beatAt:0,
   cut:true,shot:{eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54},
   floatAt:new THREE.Vector3(),held:new Map(),tape:[],reel:'',score:null,
   review:null,span:0,elapsed:0,disabled:false
 };
}
function setCourtScreen(type){
 clearFence();
 switchTo(type);foldSheetOpen();
 show('quillMark',type==='duel'&&!!duel.race);
 show('lastCut',type==='duelResult'&&lastCutAvailable(duel));
 if(['duelReady','duelPause','duelResult'].includes(type))duelPaper(type);
 if(type==='duel'||type==='duelReel')canvas.focus({preventScroll:true});
}
function inviteGuardian(index,thread=null){
 if(duel||!canChallenge(index)||!['pause','play'].includes(mode))return;
 saveRun();startSound();
 const stored=store.get(DUEL_KEY);
 const level=Number.isInteger(stored)&&DUEL_RULES[stored]?stored:1;
 duel=contestState(index,level);
 moveCourt(index);inkLayer.at=-1;fightingTuck.arc.clear();
 if(thread){duel.thread=thread;startContest();drawCourt(duel.d,0,0);return;}
 setCourtScreen('duelReady');
 drawCourt(duel.poster,0);
}
function leaveDuel(list=false){
 if(!duel)return;
 if(duel.race){quillLeave();return;}
 if(duel.rescue){morrowRescueBack(duel.rescue);return;}
 clearFence();clearHands();
 court.root.visible=false;camera.clearViewOffset();
 duel=null;foldSheetOpen();
 switchTo('play');
 // Do not change time of day, the courier's state, or the user's camera.
 camera.fov=CAM.fov;camera.updateProjectionMatrix();moveCamera(0);draw(0);
 if(list){pause('duels');return;}
 if(AC)AC.resume();grabMouse();
}
function pauseDuel(){
 if(mode!=='duel'||!duel)return;
 pausedAt=performance.now();setCourtScreen('duelPause');
 if(AC)AC.suspend();
}
function resumeDuel(){
 if(!duel||mode!=='duelPause')return;
 clearHands();setCourtScreen('duel');duel.beatAt=0;
 if(AC)AC.resume();
}
function reelShot(key){
 const {d,tape}=duel;
 const review=key==='review',arrival=key==='arrival';
 duel.elapsed=0;duel.reel=key;
 duel.span=review?5.38:arrival?3.24:3.73;
 if(CALM)duel.span=review?3.62:1.87;
 duel.sceneT=arrival?0:d.time;
 if(review){
   const fold=findFold(tape),frame=fold?inkFrameAt(tape,fold.when):tape.at(-1);
   duel.review={fold,plan:foldPlan(tape,fold),yaw:toward(frame.p,frame.b),start:Math.max(tape[0].real,d.real-3)};
 }
 inkLayer.at=-1;fightingTuck.arc.clear();
 setCourtScreen('duelReel');
 setText('duelReelHead',arrival?(duel.rescue?'Practice':d.rules.name)+'  ·  '+d.card.home:review?'Last three seconds':'The storm letters');
 setText('duelReelName',arrival?d.card.name:review?INK_MOVES[d.record.lastMove]?.name||d.card.name:d.card.name+' is free');
 const call=duel.thread?(duel.thread.grade?'Cut the ink binding her wings.':'She shielded you. Cut her free.') :
    dragonAddress(d,journal.wick?.north,journal.summit)?.call||d.card.title;
 const encore=duel.race&&key==='free';
 const freed=encore?(quillScore(duel.race,d).ahead?'You beat the original cut!':'Your cut is complete.'):
   duel.score?.first?d.card.gift+' learned':'The seal holds.';
 setText('duelReelLine',duel.rescue?morrowRescueLine(duel,key):arrival?call:review?'Watch the ink.':freed);
 $('duelReelScrub').hidden=!review;
 $('duelReelFoot').style.opacity=arrival&&!CALM?'0':'';
}
function finishCourtReel(){
 if(!duel||mode!=='duelReel')return;
 if(duel.edit){lastCutClose();return;}
 const arrival=duel.reel==='arrival';
 clearHands();fightingTuck.arc.clear();inkLayer.at=-1;
 duel.cut=true;duel.reel='';
 if(arrival){
   setCourtScreen('duel');
   takePicture(duel.tape,duel.d);
   if(duel.disabled||document.hidden){duel.disabled=false;pauseDuel();}
   else drawCourt(duel.d,0);
 }else{
   setCourtScreen('duelResult');
   drawCourt(duel.poster,0);
 }
}
function startContest(again=false,level=duel?.d.level){
 if(!duel)return;
 if(duel.rescue){
    const s=duel.rescue;
    s.slow=duel.thread.breath.enabled;
    clearFence();morrowRescueCourt(s);return;
 }
 const {index}=duel.d,thread=duel.thread;
 startSound();clearFence();
 duel=contestState(index,level);inkLayer.at=-1;
 if(thread&&!index&&!journal.duels.kite)duel.thread={grade:thread.grade,breath:breathNew(thread.breath?.enabled)};
 fightingTuck.arc.clear();clearHands();
 if(again){
    setCourtScreen('duel');takePicture(duel.tape,duel.d);
    drawCourt(duel.d,0);return;
 }
 if(CALM)guardianVoice(index,.71);
 reelShot('arrival');
}
function frameReel(dt){
 const a=duel,d=a.d,from=a.elapsed/a.span;
 a.elapsed+=dt;
 const u=sat(a.elapsed/a.span);
 if(u>=1){finishCourtReel();return;}
 if(a.reel==='arrival'&&!CALM){
    $('duelReelFoot').style.opacity=String(ss(.304,.37,u)*ss(.872,.721,u));
    saluteSound(d.index,from,u);
 }else if(a.reel==='free'&&!CALM){
    $('duelReelFoot').style.opacity=String(ss(.592,.469,u));
    quillStampSound(d.index,from,u);
 }
 if(a.reel==='review'){
   const {fold,start}=a.review;
   const at=lerp(start,d.real,sat(u*1.075));
   const frame=inkFrameAt(a.tape,at);
   const hint=INK_MOVES[d.record.lastMove]?.advice||d.card.tip;
   let text=hint;
   if(fold){
      const delta=at-fold.when;
      text=delta<-1.04?'Watch the ink.':delta<-.15?'Get ready to dodge '+fold.move.name+'.':
          delta<.28?(padUI?'A  ·  Dodge '+fold.move.name+' now':touchUI?'Dodge '+fold.move.name+' now':fold.move.key+' + Space   ·   Dodge now'):hint;
   }
   setText('duelReelLine',text);
   $('duelReelScrub').firstElementChild.style.transform='scaleX('+u+')';
   drawCourt(frame,dt,u);return;
 }
 drawCourt(d,dt,u);
}
function fightFrame(dt){
 if(!duel||mode==='duelPause'||duel.choosing||duel.plating)return;
 if(duel.edit){lastCutFrame(duel.edit,dt);return;}
 duel.sceneT+=dt;
 if(mode==='duelReel'){frameReel(dt);return;}
 if(mode==='duelReady'||mode==='duelResult'){
    drawCourt(duel.poster,dt);
    return;
 }
 if(mode!=='duel')return;
 if(duel.study){foldStudyFrame(dt);return;}
 if(duel.waiting&&quillWaiting(duel))return;
 const {d,tape}=duel;
 duel.accum+=breathDelta(duel,dt);
 d.input.x=clamp((+down.has('r'))-(+down.has('l'))+stick.mx+controller.frame.x,-1,1);
 d.input.y=clamp((+down.has('f'))-(+down.has('b'))+stick.my+controller.frame.y,-1,1);
 while(duel.accum>=DUEL_DT&&!d.outcome){
    duel.accum-=DUEL_DT;quillFrame(duel);duelStep(d);takePicture(tape,d);
 }
 duelSound(duel,dt);
 drawCourt(d,dt);
 if(d.outcome==='won'){
    duel.endLight=liveT-d.time;
    if(duel.race||duel.rescue){reelShot('free');return;}
    duel.score=recordDuel(d,duel.thread?.breath?.spent);
    // A player can open this duel from the map halfway up the thread.
    // Without the captive wing the returning courier has a free glide.
    if(trip.sling&&!d.index){slingRelease();slingOff();}
    saveRun();reelShot('free');
 }else if(d.outcome==='lost')reelShot('review');
}
function requestStrike(code,action){
 if(!duel||mode!=='duel'||!action)return;
 if((action==='partner'||duel.choosing)&&partnerOrder(action))return;
 if(action==='rally'){
    if(duel.study)return;
    const d=duel.d,side=d.dawn?.side||northSide();
    const dir=side===-1?'L':'R';
    if(duel.spring){if(starDiveCall(d,side))quillEdge(duel,'dive'+dir);}
    else if(duel.offer){if(rallyCall(d,side))quillEdge(duel,'pair'+dir);}
    else if(duel.guard&&parryCall(d,side))quillEdge(duel,'back'+dir);
    return;
 }
 if(duel.study){foldStudyAction(action);return;}
 if(action==='cut'||action==='heavy'){
   duel.held.set(code,action);duel.d.input.held=action;
 }
 quillEdge(duel,action);orderDuel(duel.d,action);
}
function letStrikeGo(code){
 if(!duel||!duel.held.delete(code))return;
 duel.d.input.held=[...duel.held.values()].at(-1)||'';
}
function takeDuelInvitation(){
 const role=duelInvitation();
 if(!role)return;
 leaveDuel(false);
 callIslandCompany(false,role);
}
function contestKey(e){
 const k=e.code,back=k==='Escape',pause=k==='KeyP';
 if(duel.edit){lastCutKey(duel.edit,e);return;}
 if(mode==='duelResult'&&k==='KeyV'&&!e.altKey&&lastCutAvailable(duel)){
    e.preventDefault();if(!e.repeat)lastCutOpen();return;
 }
 if(mode==='duelReel'){
   if(back||k==='Space'||k==='Enter'){e.preventDefault();if(!e.repeat)finishCourtReel();}
   return;
 }
 if(mode==='duelPause'&&(back||pause)){
   if(!e.repeat&&performance.now()-pausedAt>140)resumeDuel();
   e.preventDefault();return;
 }
 if(mode==='duelReady'||mode==='duelResult'){
    if(back){e.preventDefault();if(!e.repeat)leaveDuel(false);}
    if(k==='KeyH'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&duelInvitation()){
       e.preventDefault();if(!e.repeat)takeDuelInvitation();
    }
    return;
 }
 if(mode!=='duel')return;
 if(duel.choosing&&partnerFocus(e))return;
 if(back||pause){
   e.preventDefault();if(!e.repeat)pauseDuel();return;
 }
 if(duelWalk[k]){e.preventDefault();down.add(duelWalk[k]);}
 if(duelActions[k]){e.preventDefault();if(!e.repeat)requestStrike(k,duelActions[k]);}
}
function lostContestFocus(){
 if(!duel)return;
 if(duel.edit){lastCutHold(duel.edit);return;}
 if(mode==='duel')pauseDuel();
 else if(mode==='duelReel'&&duel.reel==='arrival')duel.disabled=true;
}
$('cutAway').onclick=finishCourtReel;
$('duelSheet').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||!duel)return;
 if(duel.race&&quillChoice(b.dataset.duel))return;
 if(duel.rescue){
    const pick=b.dataset.duel;
    if(pick==='sea'){morrowChase();return;}
    if(pick==='home'){morrowRescueBack(duel.rescue,true);return;}
    if(pick==='beat'||pick==='swing'){morrowRescueAgain(duel.rescue,pick);return;}
 }
 if(b.hasAttribute('data-retry-level')&&duel.thread&&(mode==='duelPause'||mode==='duelResult')){
   const n=+b.dataset.retryLevel;
   if(DUEL_RULES[n]){store.set(DUEL_KEY,n);startContest(true,n);}
   return;
 }
 if(b.hasAttribute('data-level')){
   const n=+b.dataset.level;
   store.set(DUEL_KEY,n);
   duel.d=newDuel(duel.d.index,n);duel.poster=duelPicture(duel.d);
   fillDifficulty();return;
 }
 if(b.id==='fenceMute'){
   toggleAudio();setText('fenceMute',muted?'Sound off':'Sound on');return;
 }
 if(b.id==='fencePace'&&duel.thread?.breath&&(mode==='duelPause'||mode==='duelResult')){
   const q=duel.thread.breath;
   q.enabled=!q.enabled;
   q.ready=false;
   b.setAttribute('aria-pressed',String(q.enabled));setText('fencePace',threadPace(q));return;
 }
 if(b.id==='fenceCalm'){
   CALM=!CALM;store.set('deckle-calm',CALM);syncOptions();
   setText('fenceCalm',CALM?'Calm camera':'Full motion');return;
 }
 switch(b.dataset.duel){
   case 'guided':startFoldStudy(false);break;
   case 'timed':startFoldStudy(true);break;
   case 'finishStudy':finishFoldStudy();break;
   case 'retry':startContest(true);break;
   case 'start':startContest();break;
   case 'hawk':
      if(mode==='duelResult'&&!duel.d.index&&duel.d.outcome==='won'&&!hawkRefusal()){
         leaveDuel();hawkJoin();
      }
      break;
   case 'blackfin':wakeInvite();break;
   case 'together':takeDuelInvitation();break;
   case 'stair':
      if(mode==='duelResult'&&duel.d.index===2&&duel.d.outcome==='won'&&stairKnown(journal)){
         leaveDuel();stairGuidePost();
      }
      break;
   case 'resume':resumeDuel();break;
   case 'list':leaveDuel(true);break;
   case 'leave':leaveDuel();break;
 }
});
for(const button of strikeButtons){
 button.addEventListener('pointerdown',e=>{
   if(mode!=='duel')return;
   try{button.setPointerCapture(e.pointerId);}catch{}
   requestStrike(e.pointerId,button.dataset.fence);
   button.classList.add('dn');e.preventDefault();
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,e=>{
   letStrikeGo(e.pointerId);button.classList.remove('dn');
 });
}

