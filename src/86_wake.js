/* A flight with Vesper is another page of the same adventure. The
   island is paused, including its weather and every flight recording.
   Hold only references to its existing camera until the page closes. */
let wakeTrip=null;
function wakeInvite(){
 const courtVisit=duel&&(mode==='duelResult'||mode==='duelReady')&&duel.d.index===0;
 if(wakeTrip||!(mode==='pause'||courtVisit)||!canChallenge(0)||!journal.duels.kite)return;
 const stored=courtVisit?duel.d.level:store.get(DUEL_KEY);
 const level=Number.isInteger(stored)&&wakeRules[stored]?stored:1;
 if(courtVisit){
    clearFence();clearHands();court.root.visible=false;camera.clearViewOffset();duel=null;
 }
 startSound();saveRun();
 const side=journal.wick?.fall?.side||1;
 wakeCross(level,side);
}
function wakeCross(level,side,returnTo=null,race=null){
 const practice=!!(race||returnTo);
 const view=wakeStage(practice?{kite:true}:journal.duels);
 const f=wakeTrip={level,side,part:'ready',view,practice,returnTo,race,q:wakeNew(level,side),
    clock:0,presses:new Set(),hand:null,drag:0,stick:0,jolt:false,beat:false,dive:false,focus:0,
    verdict:null,score:null,read:'',cadence:0,breath:0};
 switchTo('blackwater');
 if(race){wakeReelCover(f);return;}
 if(returnTo){wakeBindings();wakeLaunch();return;}
 wakeMenu(f,'ready');
}
function wakeFreeHands(f){
 down.clear();f.presses.clear();f.hand=null;
 f.drag=f.stick=0;f.jolt=f.beat=f.dive=false;show('wakeStick',false);
}
function wakeReturn(list=false){
 const f=wakeTrip;if(!f)return;
 wakeFreeHands(f);clearHands();hillQuiet();silenceWeather();
 if(f.cuts)wakeCutClear(f);
 if(f.race&&!list){wakeReelCover(f);return;}
 wakeRemove(f.view);wakeTrip=null;
 if(f.race){wakeReelExit(f);return;}
 if(f.returnTo){morrowChaseBack(f.returnTo,list);return;}
 switchTo('play');
 camera.fov=CAM.fov;camera.updateProjectionMatrix();moveCamera(0);
 draw(0);guidance(0);drawBag();drawStrip(0);
 if(list)pause('duels');
 else{if(AC)AC.resume();grabMouse();}
}
function wakeLaunch(retry=false){
 const f=wakeTrip;if(!f||f.part==='play')return;
 wakeFreeHands(f);startSound();
 f.clock=f.breath=f.cadence=0;
 f.score=f.verdict=null;
 f.q=wakeNew(f.level,f.side);
 if(f.race)wakeReelPlay(f);
 else if(f.returnTo)f.q.echo=wakeEcho(morrowSilverWing(f.returnTo.d));
 if(retry)wakeStep(f.q,{dive:true});
 f.view.wings=null;
 f.part='play';f.read='';
 show('wakePanel',false);show('wakeField',true);
 canvas.focus({preventScroll:true});wakeShow(f);
}
function wakePause(on){
 const f=wakeTrip;if(!f||mode!=='blackwater')return;
 if(f.part==='cuts'){wakeCutPause(f,on);return;}
 if(f.part==='film'){wakeReelPause(f,on);return;}
 if(on&&f.part==='play'){
    wakeFreeHands(f);hillQuiet();silenceWeather();
    wakeMenu(f,'pause');
 }else if(!on&&f.part==='pause'){
    wakeFreeHands(f);startSound();
    f.part='play';show('wakePanel',false);show('wakeField',true);
    canvas.focus({preventScroll:true});wakeShow(f);
 }
}
function wakeShow(f){
 if(f.part==='cuts'){wakeCutDraw(f);return;}
 if(f.part==='cover'||f.part==='film'){wakeReelShow(f);return;}
 const poster=f.part!=='play'&&f.part!=='pause';
 if(poster){
    const q={...wakeNew(f.level,f.side),at:327+f.breath*120,t:195,state:'ride'};
    if(f.part==='won'){q.state='won';q.knots=3;q.phase=2;}
    else if(f.part==='lost')q.phase=f.q.phase;
    wakePicture(f.view,q,true);
 }else{
    wakePicture(f.view,f.q);
    if(f.part==='play'){
       wakeFlightWords(f);
       if(f.race)wakeReelPace(f);
    }
 }
}
function wakeEvent(f,event,key){
 const q=f.q;
 wakeAccent(q,event,key);
 if(f.race&&event==='break')wakeReelSplit(f);
 if(!f.practice&&event==='break'&&q.knots===3&&!f.verdict){
    f.verdict=wakeSave(q,journal);
    if(f.verdict)saveRun();
 }
 if(event==='won'||event==='lost'){
    wakeFreeHands(f);hillQuiet();silenceWeather();wakeMenu(f,event);
 }
}
function wakeFrame(dt){
 const f=wakeTrip;if(!f)return;
 if(f.part==='cuts'){wakeCutFrame(f,dt);return;}
 if(f.part==='cover'||f.part==='film'){wakeReelFrame(f,dt);return;}
 if(f.part!=='play'){
    if(f.part==='pause'||CALM)return;
    f.cadence+=dt;
    if(f.cadence<1/24)return;
    f.breath+=f.cadence*.248;f.cadence=0;wakeShow(f);return;
 }
 const has=(a,b)=>+(down.has(a)||down.has(b));
 const input={steer:has('r','cr')-has('l','cl')+f.drag+(padUI?f.stick:0),
    beat:f.beat,dive:f.dive,held:f.presses.size>0||padUI&&f.jolt};
 if(f.race?.waiting){
    if(!input.beat&&!input.dive&&Math.abs(input.steer)<.18)return;
    f.race.waiting=false;
 }
 const step=f.practice?wakeEchoStep:wakeStep;
 f.clock+=Math.min(.1,dt);
 while(f.clock>=STEP&&f.part==='play'){
    step(f.q,input,(e,k)=>wakeEvent(f,e,k));f.clock-=STEP;
    input.beat=f.beat=input.dive=f.dive=false;
 }
 if(f.part==='play'){wakeScore(f);wakeShow(f);}
}
function wakeMove(delta){
 const f=wakeTrip;
 if(!f||f.part==='play')return;
 const list=Array.from($('wakePanel').querySelectorAll('button')).filter(e=>e.getClientRects().length&&!e.disabled);
 const prior=list.indexOf(document.activeElement);
 const next=delta?list[(Math.max(0,prior)+delta+list.length)%list.length]:$('wakeStart');
 for(const el of list)el.classList.toggle('sel',padUI&&el===next);
 next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'});
}
function wakeBack(){
 const f=wakeTrip;
 if(f.part==='cuts'){wakeCutBack(f);return;}
 if(f.part==='play'||f.part==='pause')wakePause(f.part==='play');
 else wakeReturn(!f.practice||f.part==='cover');
}
function wakeKey(e){
 const f=wakeTrip;if(!f)return;
 const c=e.code,back=c==='Escape'||c==='KeyP';
 if(f.part==='cuts'){wakeCutKey(f,e);return;}
 if(f.part==='cover'||f.part==='film'){wakeReelKey(f,e);return;}
 if(back){e.preventDefault();if(!e.repeat)wakeBack();return;}
 if(f.part==='play'&&f.race?.waiting&&c==='KeyT'){
    e.preventDefault();if(!e.repeat)wakeReelResume(f);return;
 }
 if(f.part!=='play'){
    if(c==='Tab'||KEY[c]){
       e.preventDefault();wakeMove(c==='Tab'?(e.shiftKey?-1:1):['l','cl','f','cu'].includes(KEY[c])?-1:1);
    }else if(c==='KeyR'&&f.part!=='ready'&&!e.repeat){e.preventDefault();wakeLaunch(true);}
    return;
 }
 if(c==='Tab'||e.target?.matches('button')&&(c==='Space'||c==='Enter'))return;
 if(KEY[c]){e.preventDefault();down.add(KEY[c]);return;}
 if(['KeyE','KeyJ','Enter'].includes(c)){
    e.preventDefault();if(!e.repeat){f.beat=true;f.presses.add(c);}
 }else if(['Space','KeyR'].includes(c)){
    e.preventDefault();if(!e.repeat)wakeDiveButton(f);
 }
}
function wakeDiveButton(f){
 const q=f.q;
 if(q.state==='ride'&&q.charge<wakeNeed(q)){f.beat=true;f.dive=true;}
 else if(q.state==='dive')f.beat=true;
 else f.dive=true;
}
function wakePad(s){
 const f=wakeTrip;if(!f)return;
 if(f.part==='cuts'){wakeCutPad(f,s);return;}
 if(f.part==='cover'||f.part==='film'){wakeReelPad(f,s);return;}
 if(s.tap&(PAD.b|PAD.menu)){wakeBack();return;}
 if(f.part==='play'&&f.race?.waiting&&s.tap&PAD.rb){wakeReelResume(f);return;}
 if(f.part!=='play'){
    if(s.tap&PAD.a){
       const el=document.activeElement;
       if($('wakePanel').contains(el)&&el.matches('button'))el.click();
       else $('wakeStart').click();
    }else if(s.nav)wakeMove(s.nav==='up'||s.nav==='left'?-1:1);
    return;
 }
 f.stick=s.x;f.jolt=!!(s.held&(PAD.y|PAD.x));
 if(s.tap&(PAD.y|PAD.x))f.beat=true;
 if(s.tap&PAD.a)wakeDiveButton(f);
}

$('wakeStart').onclick=()=>{
 const f=wakeTrip;if(!f)return;
 if(f.part==='pause')wakePause(false);
 else if(f.part==='won')wakeReturn();
 else wakeLaunch(f.part==='lost');
};
$('wakeRetry').onclick=()=>wakeLaunch(true);
$('wakeHold').onclick=()=>wakePause(true);
$('wakeList').onclick=()=>wakeReturn(true);
$('wakeExit').onclick=()=>wakeReturn();
$('wakeCalm').onclick=()=>{
 CALM=!CALM;store.set('deckle-calm',CALM);
 syncOptions();wakeBindings();if(wakeTrip)wakeShow(wakeTrip);
};
$('wakeWatch').onclick=()=>{
 const w=journal.wick?.wake;
 if(!w||wakeTrip?.part!=='ready'||wakeTrip.practice)return;
 w.show=!w.show;saveRun();sfx('pick');wakeBindings();
};
$('wakeAudio').onclick=()=>{toggleAudio();wakeBindings();};
$('wakeSound').onclick=()=>{toggleAudio();wakeBindings();canvas.focus({preventScroll:true});};
$('wakeLevels').onclick=e=>{
 const b=e.target.closest('[data-wake-level]'),f=wakeTrip;
 if(!b||!f||f.race||f.part==='play'||f.part==='pause')return;
 f.level=+b.dataset.wakeLevel;wakeBindings();
};
$('wakeHands').oncontextmenu=e=>e.preventDefault();
for(const id of ['wakeHands','wakeFlap','wakeDive']){
 const el=$(id);
 el.onpointerdown=e=>{
    const f=wakeTrip;
    if(!f||f.part!=='play')return;
    e.preventDefault();canvas.focus({preventScroll:true});
    if(e.pointerType==='touch'&&!touchUI)setTouch(true);
    if(id==='wakeDive'||e.button===2){wakeDiveButton(f);return;}
    try{el.setPointerCapture(e.pointerId);}catch{}
    if(id==='wakeFlap'||e.pointerType!=='touch'||e.clientX>innerWidth*.54){
       f.beat=true;f.presses.add(e.pointerId);
       return;
    }
    if(f.hand)return;
    f.hand={id:e.pointerId,x:e.clientX};
    $('wakeStick').style.left=e.clientX+'px';$('wakeStick').style.top=e.clientY+'px';
    $('wakeStick').firstElementChild.style.transform='translateX(0)';
    show('wakeStick',true);
 };
 el.onpointermove=e=>{
    const f=wakeTrip;
    if(f?.hand?.id!==e.pointerId)return;
    f.drag=clamp((e.clientX-f.hand.x)/43,-1,1);
    $('wakeStick').firstElementChild.style.transform='translateX('+(42*f.drag)+'px)';
 };
 for(const type of ['pointercancel','pointerup','lostpointercapture']){
    el.addEventListener(type,e=>{
       const f=wakeTrip;if(!f)return;
       f.presses.delete(e.pointerId);
       if(f.hand?.id===e.pointerId){f.hand=null;f.drag=0;show('wakeStick',false);}
    });
 }
 if(id!=='wakeHands')el.onclick=e=>{
    const f=wakeTrip;if(e.detail||f?.part!=='play')return;
    if(id==='wakeDive')wakeDiveButton(f);else f.beat=true;
 };
}
addEventListener('resize',()=>{
 const f=wakeTrip;if(f&&f.part!=='play')wakeShow(f);
});
