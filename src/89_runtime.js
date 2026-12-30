/* The title and duel portraits have slow-moving background art. Present
   those at film-like rates, even on high-refresh displays. Real input,
   action and cinematics remain on the display clock. */
function samplePaint(state,now,mode,calm,obscured){
 const quiet=mode==='title'||mode==='folio'||mode==='callCard'||mode==='duelReady'||mode==='duelResult';
 const changed=state.mode!==mode;
 const step=quiet?(calm?1000/15:1000/30):0;
 if(changed){state.mode=mode;state.last=now;state.next=now;}
 if(obscured){
    state.last=now;state.next=now;
    return null;
 }
 if(step&&now+.8<state.next)return null;
 const raw=now-state.last;
 state.last=now;
 state.next=step?Math.max(now+step*.25,state.next+step):now;
 return {ms:raw,dt:clamp(raw*.001,.001,.1)};
}
const pace={mode:'',last:0,next:0};
let noPicture=false;
function losePicture(){
 if(noPicture)return;
 noPicture=true;
 if(duel?.cupJob)cupPressEnd();
 if(mode==='under'){
    if(diving?.part==='photo')cancelWetPhoto(diving);
    else pauseWater();
 }
 else if(mode==='company')crewBackground();
 else if(mode==='minute'){holdMinute();minuteDesk?.fold.clear();}
 else if(mode==='yesterday')pauseYesterday();
 else if(mode==='loop')pauseTurn();
 else if(mode==='cinema')holdCinema(true);
 else if(mode==='squall')bindStormPause();
 else if(mode==='firstLight'){
    if(sparkFlight?.board?.still)sunPrintExit(sparkFlight.board,true);
    sparkPause(true);
 }
 else if(mode==='blackwater')wakePause(true);
 else if(mode==='theatre')toyRest();
 else if(mode==='homeFlight')wickPause(true);
 else if(mode==='play')pause('settings');
 else if(mode==='postcard')holdCard();
 else if(mode==='ferry')holdFlight(true);
 else if(duel?.edit)lastCutLost(duel.edit);
 else if(duel)lostContestFocus();
 clearHands();releaseMouse();
 if(AC)AC.suspend();
 if(!$('graphicsLost').open)$('graphicsLost').showModal();
}
function restorePicture(){
 if(!noPicture)return;
 noPicture=false;
 $('graphicsLost').close();
 pace.mode='';Q.samples=[];Q.skip=12;
 // Three recreates its caches before this listener. Textures constructed
 // from the current journey must still refer to its latest pixels.
 for(const t of [pageTex,stateTex,tintTex,noiseTex,depthTex])t.needsUpdate=true;
 if(stormScene)stormScene.sky.volume.needsUpdate=true;
 refreshBath(pressedSea);
 fit();if(mode==='company')crewRestore();
 else if(mode==='blackwater'&&wakeTrip)wakeShow(wakeTrip);
 else if(mode==='homeFlight'&&wickTrip)wickShowFlight(wickTrip);
 else if(mode==='theatre'&&toyDesk)toyFrame(0);
 else if(mode==='wick'&&wickDesk)wickFrame(0);
 else if(mode==='folio'&&folioReader){folioReader.bounds=true;folioFrame(0);}
 else if(!diving&&!ribbonRide&&!yesterdayDesk&&!squallRun&&mode!=='cinema'&&mode!=='minute')renderWorld();
 if(AC&&!document.hidden&&wakeTrip?.part!=='pause'&&!wickTrip?.paused&&!sparkFlight?.paused&&ribbonRide?.part!=='pause'&&!diving?.paused&&diving?.part!=='photo'&&mode!=='pause'&&mode!=='duelPause'&&squallRun?.part!=='pause'&&passage?.card!=='paused'&&mode!=='photo'&&!voyage?.paused)AC.resume();
}
function attachRuntime(){
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();losePicture();});
 canvas.addEventListener('webglcontextrestored',restorePicture);
 $('graphicsLost').addEventListener('cancel',e=>e.preventDefault());
 $('rescueGame').onclick=()=>{
    const s=saved();
    if(!s){setText('rescueStatus','There isn’t a saved adventure yet.');return;}
    downloadJourney(s,'rescueStatus');
 };
}
