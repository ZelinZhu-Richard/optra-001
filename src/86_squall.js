/* Ravel borrows the scene and the controls. Only the adventure journal
   crosses this boundary, and only on a completed rescue. */
let squallRun=null;
const RAVEL_LEVEL='deckle-ravel-level',RAVEL_SIGHT='deckle-ravel-sight';
function availableStorm(){
 return canUseGifts()&&!duel&&!squallRun&&!passage&&!airborneShoal&&!paperBird.borrowed&&
    (mode==='pause'||mode==='play');
}
function inviteRavel(){
 if(!availableStorm())return;
 saveRun();startSound();
 const chosen=store.get(RAVEL_LEVEL),sight=store.get(RAVEL_SIGHT);
 const level=Number.isInteger(chosen)&&stormRules[chosen]?chosen:0;
 const seed=Number(DAY.key.replaceAll('-',''))&65535;
 const s=squallRun=flightSession(level,seed,sight);
 camera.clearViewOffset();
 stormLayer(s,'ready');squallFrame(0,true);
}
function flightSession(level,seed,sight){
 const q=beginSquall(level,seed);
 return {
    q,level,seed,book:ringArchive(q),part:'',origin:mode,
    angle:0,speed:1,rewatch:false,head:0,from:'',returnAt:0,
    held:new Set(),shots:new Set(),axis:null,finger:null,edge:0,boost:0,
    time:0,excess:0,mark:0,soundAt:0,bar:0,beat:0,dirty:true,lead:0,
    score:null,sight:typeof sight==='boolean'?sight:level===0,
    nextForecast:0,forecast:null,charges:-1
 };
}
function emptyJet(s){
 s.held.clear();s.shots.clear();s.axis=s.finger=null;s.edge=s.boost=0;
}
function stormLayer(s,part){
 emptyJet(s);
 s.part=part;s.time=0;s.dirty=true;s.snap=-1;s.excess=0;s.soundAt=s.beat=0;
 s.nextForecast=0;s.forecast=null;s.charges=-1;s.tellUntil=-1;
 if(mode!=='squall')switchTo('squall');
 silenceWeather();rayPanels(s);pace.mode='';
 if(part==='pause'){
    if(AC)AC.suspend();
 }else if(AC&&!document.hidden)AC.resume();
}
function chooseStorm(level){
 const s=squallRun;
 if(!s||s.part!=='ready'||!stormRules[level])return;
 s.level=level;store.set(RAVEL_LEVEL,level);
 if(store.get(RAVEL_SIGHT)==null)s.sight=level===0;
 showRayLevel();
}
function forecastSwitch(){
 const s=squallRun;if(!s)return;
 s.sight=!s.sight;
 store.set(RAVEL_SIGHT,s.sight);
 s.nextForecast=0;s.forecast=null;s.dirty=true;
 showRayLevel();
 if(s.part!=='pause'){
    sfx('pick');
    if(s.part==='chase'){
       s.tell=s.sight?'Follow the mint line':'Wind Sight off';s.tellUntil=s.q.t+1.24;
       canvas.focus({preventScroll:true});
    }
 }
}
function launchSquall(again=false){
 const s=squallRun;
 if(s.practice){takeCinema(s.practice.pivot);return;}
 startSound();
 s.q=beginSquall(s.level,s.seed);s.book=ringArchive(s.q);
 s.score=null;s.mark=s.soundAt=s.bar=s.beat=s.head=s.lead=0;s.angle=0;
 stormLayer(s,again?'chase':'arrival');
 if(again)s.lead=.41;
 else ravelCall(.88);
}
function backFromStorm(list=false){
 const s=squallRun;if(!s)return;
 if(s.practice){returnToCinema(s);return;}
 emptyJet(s);clearHands();silenceWeather();
 if(stormScene)stormScene.group.visible=false;
 camera.clearViewOffset();
 squallRun=null;
 switchTo('play');camera.fov=CAM.fov;camera.updateProjectionMatrix();moveCamera(0);draw(0);
 if(list){pause('duels');return;}
 if(AC)AC.resume();
 grabMouse();
 if(s.q.won&&s.score?.first){
    say((padUI?'B':touchUI?'Roll':'Z')+' while gliding  ·  Barrel roll',4.5);
 }
}
function bindStormPause(){
 const s=squallRun;
 if(!s)return;
 if(s.part==='chase'||s.part==='arrival'){
    pausedAt=performance.now();
    stormLayer(s,'pause');squallFrame(0,true);
 }else if(s.part==='review'){
    s.rewatch=false;updateReview(s);
 }else if(s.part==='free'){
    stormLayer(s,'result');
 }
}
function resumeStorm(){
 const s=squallRun;if(!s||s.part!=='pause')return;
 stormLayer(s,'chase');s.lead=.357;
}
function unwindStorm(){
 const s=squallRun;if(!s||s.part!=='loss')return;
 const q=recutChase(s.book,s.book.end-480);if(!q)return;
 s.q=q;s.mark=q.id;s.alarm=-1;s.bar=Math.floor(q.real*2.9);
 stormLayer(s,'chase');s.lead=1.33;
 sfx('pick');
}
function skipStorm(){
 const s=squallRun;if(!s)return;
 if(s.part==='arrival')stormLayer(s,'chase');
 else if(s.part==='free')stormLayer(s,'result');
}
function stormEscape(s){
 if(s.part==='pause')resumeStorm();
 else if(s.part==='review')closeStormReview();
 else if(s.part==='chase')bindStormPause();
 else if(s.part==='arrival'||s.part==='free')skipStorm();
 else backFromStorm(s.part==='ready'&&s.origin==='pause');
}
function stormForecast(s,q,force=false){
 if(!(force||s.sight)||q.between||q.outcome||!q.incoming.length&&!q.stars.length){
    s.nextForecast=0;s.forecast=null;return null;
 }
 if(!s.forecast||s.wave!==q.cycle||q.t>=s.nextForecast||q.t<s.nextForecast-.143){
    s.forecast=sightSearch(q);s.nextForecast=q.t+.136;s.wave=q.cycle;
 }
 return s.forecast;
}
function advanceChase(s,dt){
 const q=s.q;
 if(s.lead>0){
    s.lead=Math.max(0,s.lead-dt);
 }else{
    s.excess+=dt;
    while(s.excess>=THREAD_DT&&!q.outcome){
       s.excess-=THREAD_DT;
       const hand=steerStorm(s);
       writeChase(s.book,q,hand);
       s.edge=s.boost=0;
    }
    squallSound(s);
 }
 if(q.outcome){
    if(q.won){
       if(!s.practice){s.score=recordSquall(q,s.book.cuts);saveRun();}
       stormLayer(s,'free');s.finale=copyChase(q);
    }else{
       stormLayer(s,'loss');
    }
 }
}
function squallFrame(dt,force=false){
 const s=squallRun;if(!s||noPicture)return;
 if(s.part==='pause'&&!s.dirty&&!force)return;
 if(s.part==='review'){playStormReview(s,dt,force);return;}
 s.time+=dt;
 const dull=['ready','loss','result'].includes(s.part);
 if(dull&&!s.dirty&&!force&&(CALM||s.time<s.snap+1/34))return;
 s.snap=s.time;s.dirty=false;
 if(s.part==='chase')advanceChase(s,dt);
 if(s.part==='arrival'&&s.time>=stormFilmIn||s.part==='free'&&s.time>=stormFilmOut)skipStorm();
 const {q,part,time}=s;
 if(part==='arrival'||part==='free'){
    const out=part==='free';
    setText('rayCaption',squallCaption(part,time));
    const lens=out?leaveTempest(q,time):enterTempest(q,time);
    if(out){
       const fade=sat(1-time*1.92);
       s.finale.shine=q.shine*fade;s.finale.fierce=q.fierce*fade;s.finale.hit=q.hit*fade;
    }
    stormMusic(s);
    stormPicture(out?s.finale:q,lens);return;
 }
 if(part==='chase'||part==='pause'){
    const lens={sight:stormForecast(s,q)};
    if(part==='chase'){
       rayStatus(s,q);
       if(s.lead>.085&&s.book.cuts){
          setText('rayNotice',s.practice&&s.book.cuts===s.practice.firstCut?'Your turn  ·  '+(touchUI?'Drag to steer':padUI?'Hold RT to fire':'Hold J to fire'):'Four seconds earlier');show('rayNotice',true);show('rayControls',false);
       }
    }
    stormPicture(q,lens);return;
 }
 stormPicture(q,portraitOfRavel(q,time,part==='result'));
}
