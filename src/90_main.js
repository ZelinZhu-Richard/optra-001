/* ---------- hands on ---------- */
canvas.tabIndex = 0; const down = new Set(), CAM = { yaw: 0, pitch: -.12, dist: 6.6, want: 6.6, idle: 9, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, fov: 58 };
const KEY = { KeyW: 'f', ArrowUp: 'cu', KeyS: 'b', ArrowDown: 'cd', KeyA: 'l', ArrowLeft: 'cl', KeyD: 'r', ArrowRight: 'cr', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey)return;
  if(mode==='title'){frontKey(e);return;}
  if(mode==='theatre'){toyKey(e);return;}
  if(mode==='wick'){wickKey(e);return;}
  if(mode==='blackwater'){wakeKey(e);return;}
  if(mode==='homeFlight'){wickFlightKey(e);return;}
  if(mode==='firstLight'){sparkKey(e);return;}
  if(mode==='sunshow'){sunFilmKey(e);return;}
  if(noonKey(e))return;
  if(mode==='play'&&thought.active){
    e.preventDefault();
    if(e.code==='Escape'||e.code==='KeyQ')thoughtCancel();
    else if(KEY[e.code])down.add(KEY[e.code]);
    return;
  }
  if(mode==='company'){crewKeyDown(e);return;}
  if(mode==='ticket'){ticketKey(e);return;}
  if(mode==='minute'){minuteKey(e);return;}
  if(mode==='yesterday'){yesterdayKey(e);return;}
  if(mode==='loop'){turnKey(e);return;}
  if(mode==='under'){waterKey(e);return;}
  if(mode==='cinema'){cinemaKey(e);return;}
  if(mode==='squall'){stormKey(e);return;}
  if(mode==='tin'){tinKey(e);return;}
  if(mode==='talk'){streetKey(e);return;}
  if(mode==='postcard'){cardKey(e);return;}
  if(passage&&courseKey(e))return;
  if(duel){contestKey(e);return;}
  if(mode==='ferry'){flightKey(e);return;}
  if(mode==='route'){
    if(e.code==='Escape')endRouteFilm();
    else if(e.code==='ArrowRight'||e.code==='ArrowLeft')seekRoute(routeFilm.u+(e.code==='ArrowRight'?.025:-.025));
    else if(e.code==='Space'){if(!e.repeat)toggleReel();}
    else return;
    e.preventDefault();return;
  }
  if(e.target.matches('textarea,input')&&e.code!=='Escape')return;
  const escKey=e.code==='Escape',journalKey=e.code==='KeyM',ok=e.code==='Space'||e.code==='Enter';
  if(mode==='dispatch'&&(ok||escKey||KEY[e.code]||['KeyM','KeyV','KeyP','KeyF','KeyE','KeyR','KeyJ','KeyQ','KeyC','KeyX','KeyZ','KeyT','KeyB','KeyN'].includes(e.code))){
    e.preventDefault();if(e.repeat)return;
    finishDispatch();if(ok||escKey)return;
  }
  if(isFilm()&&(ok||escKey)){e.preventDefault();if(!e.repeat)finishFilm();return;}
  if(mode==='end'&&escKey){backToIsland();return;}
  if(mode==='lastNote'&&escKey){backToIsland();return;}
  if(mode==='photo'&&studyKey(e))return;
  if(mode==='photo'&&(e.code==='KeyV'||escKey)){exitPhoto();return;}
  if(mode==='course'&&escKey){leaveTrial();return;}
  if(mode==='pause'&&(e.code==='KeyP'||escKey||journalKey)){
    e.preventDefault();
    if(!e.repeat&&performance.now()-pausedAt>160){
      if(journalKey&&openPage!=='atlas'&&openPage!=='wingPage'&&trip.trial<0)openJournal('atlas');else resume();
    }
    return;
  }
  if(mode!=='play'&&mode!=='photo')return;
  if(mode==='play'&&(e.code==='KeyP'||escKey||journalKey)){
    if(!e.repeat)pause(journalKey?'atlas':'settings');e.preventDefault();return;
  }
  if(mode==='play'&&caravan.call){
    if(['KeyE','Space','Enter'].includes(e.code)&&!e.repeat)IN.grab=1;
    if(e.code!=='KeyV'){e.preventDefault();return;}
  }
  if(e.code==='KeyV'&&!e.repeat){if(!inMinuteFight())enterPhoto();return;}
  if(e.code==='KeyO'&&mode==='play'&&moraEarned()){
    if(!e.repeat)IN.mora=1;e.preventDefault();return;
  }
  if(e.code==='KeyH'&&mode==='play'&&isAdventure()&&!passage){if(!e.repeat)callIslandCompany();e.preventDefault();return;}
  if(e.code==='KeyU'&&mode==='play'&&solarGround()){
    if(!e.repeat)holdSun(e.code);e.preventDefault();return;
  }
  if(e.code==='KeyT'&&mode==='play'){if(!e.repeat)toggleWindSight();e.preventDefault();return;}
  if(e.code==='KeyG'&&mode==='play'){if(!e.repeat)faceMarker();e.preventDefault();return;}
  if(mode==='photo'){if(KEY[e.code])down.add(KEY[e.code]);return;}
  if(e.code==='KeyL'&&hasFan()){if(!e.repeat)IN.fan=1;e.preventDefault();return;}
  if(e.code==='KeyY'&&knowsThought()){
    if(!e.repeat)thoughtBegin('key');e.preventDefault();return;
  }
  if(e.code==='KeyB'||e.code==='KeyN'){
    e.preventDefault();if(!e.repeat)turnFacing(e.code==='KeyN');return;
  }
  if(touchUI&&!TOUCHY&&store.get('deckle-touch')!==true)setTouch(false);
  if (KEY[e.code]) { down.add(KEY[e.code]); e.preventDefault(); } if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; } if (e.code === 'Space') { IN.jump = 1; e.preventDefault(); } else if (e.code === 'KeyE') IN.grab = 1; else if(e.code==='KeyX')IN.cast=1; else if(e.code==='KeyZ')IN.roll=1; else if(e.code==='KeyR')IN.gust=1; else if(e.code==='KeyJ')IN.slash=1; else if(e.code==='KeyK')IN.wing=1; else if (e.code === 'KeyF') {IN.use=1;matchGrip('key');} else if (e.code === 'KeyQ' || e.code === 'KeyC') IN.drop = 1;
});
addEventListener('keyup', e => {
 if(e.code==='KeyF')matchLetGo('key');
 if(e.code==='KeyU')releaseSun(e.code);
 if(e.code==='KeyJ'&&noonHolds.has(e.code))holdHour(e.code,false);
 if(e.code==='KeyY')thoughtEnd('key');
 if(mode==='blackwater')wakeTrip?.presses.delete(e.code);
 if(mode==='company')crewKeyUp(e);
 if(mode==='ticket')ticketDesk?.pressed.delete(e.code);
 if(mode==='yesterday')yesterdayDesk?.held.delete(e.code);
 if(mode==='loop')ribbonRide?.held.delete(e.code);
 if(mode==='under')diving?.held.delete(e.code);
 if(mode==='squall')squallRun?.held.delete(e.code);
 if(mode==='tin')tinDesk.held.delete(e.code);
 if(mode==='postcard'){cardDesk.held.delete(e.code);if(e.code==='KeyR'){cardDesk.rewind=false;cardInfo();}}
 if(duel){letStrikeGo(e.code);if(duelWalk[e.code])down.delete(duelWalk[e.code]);} if (KEY[e.code]) down.delete(KEY[e.code]); });
addEventListener('blur', () => { down.clear(); if(mode==='theatre')toyRest(); if(mode==='firstLight')sparkPause(true); if(mode==='blackwater')wakePause(true); if(mode==='homeFlight')wickPause(true); if(mode==='noonEcho')hourStudyBlur(); if(mode==='company')crewBackground(); if(mode==='ticket')ticketBackground(); if(mode==='minute')holdMinute(); if(mode==='yesterday')pauseYesterday(); if(mode==='loop')pauseTurn(); if(mode==='under')pauseWater(); if(mode==='cinema')holdCinema(); if(mode==='squall')bindStormPause(); if(mode==='tin')holdTin(); if (mode === 'play') pause();else if(mode==='postcard')holdCard();else if(duel)lostContestFocus();else if(mode==='ferry')holdFlight(true); }); document.addEventListener('visibilitychange', () => { if(document.hidden&&mode==='blackwater')wakePause(true);else if(document.hidden&&mode==='homeFlight')wickPause(true);else if(document.hidden&&mode==='firstLight')sparkPause(true);else if(document.hidden&&mode==='company')crewBackground();else if(document.hidden&&mode==='ticket')ticketBackground();else if(document.hidden&&mode==='minute')holdMinute();else if(document.hidden&&mode==='yesterday')pauseYesterday();else if(document.hidden&&mode==='loop')pauseTurn();else if(document.hidden&&mode==='under')pauseWater();else if(document.hidden&&mode==='cinema')holdCinema();else if(document.hidden&&mode==='squall')bindStormPause();else if (document.hidden && mode === 'play') pause();else if(document.hidden&&mode==='postcard')holdCard();else if(document.hidden&&duel)lostContestFocus();else if(document.hidden&&mode==='ferry')holdFlight(true); });
/* mouse: pointer lock where allowed, otherwise hold and drag */
/* Esc then a quick click makes browsers refuse for a second: only fall back to dragging if a lock has never worked */
let locked = false, everLocked = false, dragging = null; const noLock = () => { if (!everLocked) dragLook = true; }, grabMouse = () => { if (padUI || touchUI || dragLook || locked || weaving() || noonOpen()) return; try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(noLock); } catch (e) { noLock(); } };
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (locked) everLocked = true; if (was && !locked && mode === 'play' && !padUI) pause(); }); document.addEventListener('pointerlockerror', noLock);
const turn = (dx, dy, k) => { if(thought.active||mode==='play'&&noonOpen())return; if(dx||dy){handCamera.released=-10;CAM.bearing=null;if(roofWalk)roofWalk.guide=false;if(wildShot(trip.wild))skipWildShot();} CAM.yaw -= dx * k * lookSpeed; CAM.pitch = clamp(CAM.pitch - dy * k * lookSpeed, -1.25, 1.15); CAM.idle = 0; };
addEventListener('mousemove', e => { if (mode !== 'play' && mode!=='photo') return; if (locked) { if (Math.abs(e.movementX) < 400) turn(e.movementX, e.movementY, .0023); } else if (dragging) turn(e.movementX, e.movementY, .0042); });
canvas.addEventListener('mousedown', e => {
    if(noonPressMouse(e))return;
    if(mode==='play'&&!touchUI&&e.button===1&&solarGround()){
       holdSun('mouse');e.preventDefault();return;
    }
    if(thought.active)return;
    if(weaving()&&mode==='play')return;
    if(mode==='duel'){
      if(!touchUI&&(e.button===0||e.button===2)){requestStrike('mouse'+e.button,e.button===0?'cut':'heavy');e.preventDefault();}
      return;
    }
    if(mode==='delivery'&&locked){finishFilm();return;} if ((mode !== 'play'||touchUI)&&mode!=='photo')return; if (locked) { if (e.button === 0) IN[wildEngaged()&&waxReady()?'wing':'use'] = 1; else if (e.button === 2) IN.grab = 1; } else { dragging = { x: e.clientX, y: e.clientY }; if (!dragLook&&mode!=='photo') grabMouse(); } }); $('note').addEventListener('click', () => { noteT = 0; $('note').classList.remove('on'); });
addEventListener('mouseup', e => { if(e.button===1)releaseSun('mouse'); if(e.button===0&&noonHolds.has('mouse'))holdHour('mouse',false);letStrikeGo('mouse'+e.button);dragging = null; }); canvas.addEventListener('contextmenu', e => e.preventDefault()); canvas.addEventListener('wheel', e => { if(thought.active||duel||squallRun||diving||mode==='noonEcho'||mode==='company'||mode==='cinema'||mode==='minute'||mode==='yesterday')return; const album=mode==='photo'&&onLibrary();
 CAM.want = clamp(CAM.want * (1 + Math.sign(e.deltaY) * .1),album?42:3,airborneShoal&&mode==='photo'?265:album||mode==='photo'&&onRoofs()?187:13); e.preventDefault(); }, { passive: false });
/* touch: a stick under the left thumb, look on the right, buttons where the right thumb rests */
const stick = { id: null, x: 0, y: 0, mx: 0, my: 0 }, look = { id: null, x: 0, y: 0 }; let runLatch = false,flightLatch = false;
function setTouch(on) { touchUI = on; document.body.classList.toggle('touch', on); $('stick').hidden = $('pads').hidden = !on; showKeys(); }
const moveStick = e => { const dx = (e.clientX - stick.x) / 56, dy = (e.clientY - stick.y) / 56, l = Math.hypot(dx, dy), k = l > 1 ? 1 / l : 1; stick.mx = dx * k; stick.my = -dy * k; stick.far = l > 1.45; $('stick').firstElementChild.firstElementChild.style.transform = `translate(${stick.mx * 42}px,${-stick.my * 42}px)`; };
$('stick').addEventListener('pointerdown', e => { if (stick.id !== null) return; stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; const i = $('stick').firstElementChild, r = $('stick').getBoundingClientRect(); i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; i.classList.add('on'); try { $('stick').setPointerCapture(e.pointerId); } catch (_) { /* synthetic events have no capture */ } moveStick(e); e.preventDefault(); });
$('stick').addEventListener('pointermove', e => { if (e.pointerId === stick.id) moveStick(e); }); const endStick = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.mx = stick.my = 0; stick.far = false; $('stick').firstElementChild.classList.remove('on'); }; for (const n of ['pointerup', 'pointercancel']) $('stick').addEventListener(n, endStick);
canvas.addEventListener('pointerdown', e => { if(thought.active)return; if(mode==='dispatch'){finishDispatch();e.preventDefault();return;} if(weaving()&&mode==='play')return; if(mode==='duel'&&e.pointerType==='touch'&&!touchUI)setTouch(true);if(e.pointerType==='mouse'||(mode!=='play'&&mode!=='photo'))return; if (!touchUI) setTouch(true); if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; } }); canvas.addEventListener('pointermove', e => { if (e.pointerId !== look.id) return; turn(e.clientX - look.x, e.clientY - look.y, .0062); look.x = e.clientX; look.y = e.clientY; }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (e.pointerId === look.id) look.id = null; });
for (const [id, k] of [['pJump', 'jump'], ['pWing','wing'], ['pUse', 'use'], ['pGrab', 'grab'], ['pDrop', 'drop'],['pCast','cast'],['pSun','roll'],['pRoll','roll']]) { const b = $(id); b.addEventListener('pointerdown', e => { IN[id==='pGrab'&&trip.redStar?redCommand(trip.redStar):id==='pRoll'&&bellFooting()?'drop':id==='pRoll'&&ferryReady()?'gust':k] = id==='pGrab'&&lineWaiting()?3:1; b.classList.add('dn'); e.preventDefault(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => b.classList.remove('dn')); }
$('pUse').addEventListener('pointerdown',e=>matchGrip(e.pointerId));
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>matchLetGo(e.pointerId),true);
{ const b = $('pRun'); b.addEventListener('pointerdown', e => { runLatch = !runLatch; b.classList.toggle('dn', runLatch); e.preventDefault(); }); }
$('pPage').addEventListener('pointerdown',e=>{
 if(mode==='play'){turnFacing(false);e.preventDefault();}
});
$('pGift').addEventListener('pointerdown',e=>{if(mode==='play'){IN[P.state==='glide'||atHelm()?'gust':'slash']=1;e.preventDefault();}});
function readHands(dt) {
  const pad=controller.frame;
  if(mode==='play'&&(islandFlight()||onRoofs()||unsent.crossing)){
    const held=(a,b)=>down.has(a)||down.has(b)?1:0;
    IN.x=clamp(held('r','cr')-held('l','cl')+stick.mx+pad.x,-1,1);
    IN.y=trip.stair||trip.north||trip.hawk||onRoofs()||unsent.crossing?.boat?clamp(held('f','cu')-held('b','cd')+stick.my+pad.y,-1,1):0;
    IN.sprint=!!(trip.hawk&&(down.has('run')||pad.run||runLatch));
    if(trip.hawk&&(pad.rx||pad.ry))turn(padAim(pad.rx)*dt*2.98,padAim(pad.ry)*dt*1.97,1);
    IN.cam=CAM.yaw;IN.pitch=CAM.pitch;
    return;
  }
  if(mode==='play'&&trip.noon){noonRead(pad);return;}
  if(mode==='play'&&weaving()){
    const has=(x,y)=>down.has(x)||down.has(y)?1:0;
    IN.x=clamp(has('r','cr')-has('l','cl')+pad.x,-1,1);IN.y=clamp(has('f','cu')-has('b','cd')+pad.y,-1,1);
    IN.sprint=down.has('run')||pad.run;IN.cam=glassPost.yaw;return;
  }
  const soaring=P.state==='glide'||onSilkLine();
  if(flightLatch!==soaring){
    // Running off a ledge should never latch the touch controls into a dive.
    flightLatch=soaring;runLatch=false;$('pRun').classList.remove('dn');
  }
  if(soaring&&runLatch&&P.feathered&&!hasEmbers()){
    runLatch=false;$('pRun').classList.remove('dn');
  }
  if(pad.rx||pad.ry)turn(padAim(pad.rx)*dt*2.98,padAim(pad.ry)*dt*1.97,1);
  const f = n => down.has(n) ? 1 : 0; IN.x = clamp(f('r') - f('l') + stick.mx + pad.x, -1, 1); IN.y = clamp(f('f') - f('b') + stick.my + pad.y, -1, 1); IN.sprint = (pad.run&&!solarHeld.has('pad')) || down.has('run') || (stick.far&&!soaring) || (runLatch && (onSilkLine()||inWingRelay()||Math.hypot(stick.mx, stick.my) > .3)); const u = f('cr') - f('cl'), v = f('cu') - f('cd'); if (u || v) turn(u * dt * 780, -v * dt * 520, .0031); IN.cam = CAM.yaw; IN.pitch = CAM.pitch; IN.lookAtSail=isSailing()&&CAM.idle<.42; }

/* ---------- the camera ---------- */
function moveCamera(dt) {
  if(unsent.crossing&&mode==='play'){otherLens(unsent.crossing);return;}
  if(trip.sling&&mode==='play'){slingLens(trip.sling);return;}
  if(trip.stair&&mode==='play'){stairLens(trip.stair);return;}
  if(trip.redStar&&mode==='play'){redLens(trip.redStar);return;}
  if(trip.wish&&mode==='play'){wishLens(trip.wish);return;}
  if(trip.north&&mode==='play'){northLens(trip.north);return;}
  if(trip.star&&mode==='play'){starLens(trip.star);return;}
  if(trip.hawk&&mode==='play'){hawkLens(trip.hawk,dt);return;}
  if(freeMora()&&mode==='play'){roamFrame(freeMora(),dt);return;}
  if(nightFlying()&&mode==='play'){nightFrame(nightFlying());return;}
  if(inMora()&&mode==='play'){moraFrame(trip.high.game);return;}
  if(inQuayGlass()&&mode==='play'){quayLens();return;}
  if(trip.noon&&mode==='play'){noonCamera(trip.noon,dt);return;}
  if(lanternCamera(dt))return;
  if(mode==='photo'&&wingGlass.active){examineWing(dt);return;}
  if(mode==='play'&&sendingReply()){answerCamera(paperBird.flight);return;}
  if(inWingRelay()&&mode==='play'){relayCamera(paperBird.flight,dt);return;}
  if((atHelm()||airborneShoal&&mode==='photo')&&(mode==='photo'||mode==='play')){heronCamera(dt,paperBird.flight);return;}
  if(weaving()&&mode==='play'){loomLens();return;}
  if(onLibrary()&&mode==='play'){libraryCamera(dt,passage);return;}
  if(onRoofs()&&mode==='play'){roofCamera(passage,dt);return;}
  if(onRoofs()&&mode==='photo'){roofPortrait(dt,passage);return;}
  if(onLibrary()&&mode==='photo'){libraryPortrait(dt,passage);return;}
  if(inChoir()&&mode==='play'){kiteCamera(dt,passage);return;}
  if(airborneShoal&&paperBird.flight.walk){
    const b=paperBird.flight;
    if(skyLook.walkFrom!==null){
       const arc=angDiff(skyLook.walkFrom,b.heading);
       CAM.yaw+=arc;
       if(CAM.bearing)CAM.bearing.yaw+=arc;
    }
    skyLook.walkFrom=b.heading;
  }
  afterThrow();easeBearing(dt);if(roofWalk)roofLead(dt);
  if((isSailing()||loftedSkiff())&&mode==='play'){chaseSkiff(dt);return;}
  if(insidePost()&&mode!=='photo'){
   const h=P.y-POST.y;CAM.dist=7;CAM.pitch=0;CAM.yaw=0;CAM.idle=0;
   const z=POST.z+7.8,level=POST.y+clamp(h+1.63,2.37,16.8);
   camera.position.set(POST.x+.35,level,z);
   camera.lookAt(POST.x,level+.62,POST.z);
   camera.fov=54;camera.updateProjectionMatrix();return;
  }
  CAM.idle+=dt;
  const gl=P.state==='glide'||P.state==='hang';
  if(mode==='play'&&trip.trial<0&&!CALM&&!wantsAim()&&CAM.idle>1&&P.state!=='climb'){
    if((touchUI||dragLook)&&!padUI)CAM.yaw+=shoulderTurn(IN.x,IN.y,P.speed,dt);
    if(gl&&!trip.thermal)CAM.pitch=damp(CAM.pitch,-.3,.5,dt);
  }
  if(!CALM&&mode==='play'&&gl&&CAM.idle>.51&&atReed()){
    const tilt=lerp(.347,-.39,ss(35,65,P.y));CAM.pitch=damp(CAM.pitch,tilt,1.87,dt);
  }
  if(!CALM&&mode==='play'&&CAM.idle>.471&&overRoost()){
    CAM.pitch=damp(CAM.pitch,-.81,2.71,dt);
  }
  if(!CALM&&mode==='play'&&trip.thermal>0&&CAM.idle>.7){
    CAM.pitch=damp(CAM.pitch,.08-.19*ss(13,35,P.y),1.27,dt);
  }
  silkCamera(dt);wildTurn(dt);
  if(mode==='play'&&trip.road)solarLook(CAM,dt,CALM);
  const k = dt > .2 || airborneShoal ? 1 : 1 - Math.exp(-dt * 13); const hy = P.y + (gl ? 1.9 : P.state === 'swim' ? 1.3 : 1.45); CAM.tx += (P.x - CAM.tx) * k; CAM.tz += (P.z - CAM.tz) * k; CAM.ty += (hy - CAM.ty) * (1 - Math.exp(-dt * (P.state === 'ground' ? 9 : 15))); if (Math.hypot(P.x - CAM.tx, hy - CAM.ty, P.z - CAM.tz) > 9) { CAM.tx = P.x; CAM.ty = hy; CAM.tz = P.z; }
  // Keep both boots and the next handhold in view during a climb.
  const onWall=P.state==='climb'||restingOnTab();
  CAM.cliff=damp(CAM.cliff||0,onWall&&mode==='play'?1:0,5.16,dt);
  // As the letter closes on the sea, leave its reflection in the lower
  // part of the frame. A hand on the camera always takes priority.
  const silver=mode==='play'&&!CALM&&gl&&CAM.idle>.42&&(trip.reflection>.74||canSkip());
  CAM.silver=damp(CAM.silver||0,silver?1:0,silver?3.21:3.98,dt);
  const sink=mode==='play'&&!CALM&&gl&&trip.trial<0&&isAdventure()&&!passage&&!airborneShoal;
  const release=sink?swoopPose():0;
  const handsOff=sink?ss(.176,.55,CAM.idle):0;
  // See the landing a little sooner during a dive. Pull the horizon
  // back into the frame as the wing turns up. A drag always takes over.
  CAM.descent=damp(CAM.descent||0,sink?P.dive*handsOff:0,6.11,dt);
  CAM.cant=damp(CAM.cant||0,sink?clamp(letter.roll*.113,-.039,.039):0,4.62,dt);
  const baseline=lerp(CAM.pitch,Math.min(CAM.pitch,-.478),CAM.silver);
  const slope=lerp(baseline,Math.min(-.55,baseline),CAM.descent);
  const lowPitch=mode==='play'&&!CALM?lerp(slope,Math.max(slope,-.123),release*handsOff):CAM.pitch;
  frameHeron(dt);
  const orbitYaw=CAM.yaw+wingLens.arc;
  const orbitPitch=mode==='play'?Math.max(-1.32,Math.min(lerp(lowPitch-wingLens.high,Math.max(.215,lowPitch-wingLens.high),CAM.castAim),.221)):CAM.pitch;
  // On a narrow screen both wing tips and the destination must fit.
  // Do not override a player's deliberate close-up with the photo camera.
  const paperWidth=gl&&mode==='play'?(1+.32*(1-ss(.365,.788,camera.aspect))):1;
  const cp = Math.cos(orbitPitch), dx = Math.sin(orbitYaw) * cp, dy = -Math.sin(orbitPitch), dz = Math.cos(orbitYaw) * cp, want = CAM.want*paperWidth*(1+.18*CAM.castAim)*(1+CAM.silk*(gl?.26:.96))*(1+wingLens.wide)*(1+.19*CAM.cliff)*(gl?(trip.thermal>0&&!CALM?1.94:1.42+.336*CAM.silver):1); let d = want; const h = rayHit(CAM.tx, CAM.ty, CAM.tz, dx, dy, dz, want + .4); if (h < want + .4) d = Math.max(.7, h - .35); if(roofWalk)d=Math.min(d,roofExitDistance()); CAM.dist = d < CAM.dist ? damp(CAM.dist, d, 26, dt) : damp(CAM.dist, d, 3.2, dt);
  let x = CAM.tx + dx * CAM.dist, y = CAM.ty + dy * CAM.dist, z = CAM.tz + dz * CAM.dist; const g = Math.max(groundAt(x, z) + .28, 0 + .22); if (y < g) y = g; camera.position.set(x, y, z); camera.lookAt(CAM.tx + -Math.sin(CAM.yaw) * .2, CAM.ty + (y > CAM.ty + dy * CAM.dist + .01 ? .1 : 0), CAM.tz - Math.cos(CAM.yaw) * .2); const fv = 58 + wingLens.follow*6+ (CALM?0:CAM.silk*10+CAM.castAim*15+rollSwell()*5+release*5.63)+ (!CALM&&trip.thermal>0?14:0)+(CALM ? 0 : ss(0,.88,trip.tailwind)*8+clamp((Math.hypot(P.vx, P.vy, P.vz) - 9) * .7, 0, 10)); CAM.fov = damp(CAM.fov, fv, 3, dt); if (Math.abs(camera.fov - CAM.fov) > .05) { camera.fov = CAM.fov; camera.updateProjectionMatrix(); }
  if(CAM.cliff>.002&&mode==='play')camera.lookAt(CAM.tx,CAM.ty+CAM.cliff*.91,CAM.tz);
  if(mode==='play'&&CAM.flyleaf>0){
    const shoulder=(P.state==='ground'&&P.z>185&&Math.abs(P.x)<2&&Math.abs(angDiff(CAM.yaw,0))<.32&&CAM.pitch<.27&&CAM.pitch>-.14);
    if(!shoulder||P.speed>1.6)CAM.flyleaf=damp(CAM.flyleaf,0,6.4,dt);
    if(CAM.flyleaf<.002)CAM.flyleaf=0;
    const side=CAM.flyleaf*(1-stitchAim.weight)*clamp(camera.aspect*1.42,.63,1);
    camera.position.x-=side*2.74;
    camera.lookAt(CAM.tx-Math.sin(CAM.yaw)*.2-side*1.02,CAM.ty,CAM.tz-Math.cos(CAM.yaw)*.2);
  }
  silkComposition();
  // The kite has already raised the lens. Measure the room above
  // Vesper from that bearing instead of overwriting her pitch.
  starReframe(dt);
  frameThrow(dt,camera.position.x,y,z,CAM.tx-Math.sin(CAM.yaw)*.2,CAM.ty,CAM.tz-Math.cos(CAM.yaw)*.2);
  if(facingPass&&!thought.active)frameCrossing();
  wildFrame(dt);
  if(trip.high||CAM.postShot||CAM.orchard||CAM.tower)highFrame(dt);
  if(sink&&Math.abs(CAM.cant)>.0004)camera.rotateZ(CAM.cant);
  if(slingReturn&&mode==='play')slingReturnLens(dt);
  if(mode==='play'&&(trip.classRun||wingmate||wingmateCut))wingmateLens(dt);
  saffronLens(dt);
  TK.root.visible = TK.root.visible && saffronDistance() > 1.1;
}

/* ---------- drawing, and keeping it quick ---------- */
let frameNo=0;
const Q=qualityState(TOUCHY,devicePixelRatio||1,store.get('deckle-quality'));
const viewSize=new THREE.Vector2();
function fit(){
  if(!renderer)return;
  if(mode==='company'&&companyDesk?.post?.printing||mode==='ticket'&&ticketDesk?.printing||mode==='minute'&&minuteDesk?.printing||mode==='cinema'&&filmRoom?.printing||mode==='loop'&&ribbonRide?.printing||mode==='postcard'&&cardDesk.rendering)return;
  const w=$('view').clientWidth||innerWidth,h=$('view').clientHeight||innerHeight;
  const ratio=outputRatio(Q,w,h);
  fitSurface(renderer,viewSize,w,h,ratio);
  camera.aspect=w/h;camera.updateProjectionMatrix();
  const shadowSide=TOUCHY||Q.far<.81?1024:2048;
  if(sun.shadow.mapSize.x!==shadowSide){
    sun.shadow.mapSize.set(shadowSide,shadowSide);
    if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
  }
  if(mode==='noon'&&frameNo){if(noonPractice()&&hourDesk.page==='dial')noonBill();else renderWorld();}
  if(['title','pause','duelPause','duelReady','duelResult','callCard','course','lastNote','end'].includes(mode)&&frameNo)renderWorld();
  if(mode==='folio'&&folioReader)folioReader.bounds=true;
  if(mode==='route')routeFrame(0);
  if(mode==='tin')tinFrame(0);
  if(mode==='cinema'&&filmRoom)filmRoom.dirty=filmRoom.repaint=true;
  if(mode==='under'){
    if(diving?.part==='photo')photoHelp();
    belowFrame(0,true);
  }
  if(mode==='yesterday')yesterdayFrame(0,true);
  if(mode==='loop')turnFrame(0,true);
  if(mode==='squall')squallFrame(0,true);
  if(mode==='company'&&companyDesk)companyDesk.dirty=true;
  if(mode==='ticket'&&ticketDesk)ticketDesk.dirty=true;
  if(mode==='minute'&&minuteDesk)minuteDesk.dirty=true;
  if(mode==='theatre'&&toyDesk)toyDesk.dirty=true;
  if(mode==='postcard'){cardDesk.dirty=true;}
  if(mode==='ferry'&&voyage?.paused){voyage.snap=true;flyFrame(0);}
}
new ResizeObserver(()=>{
  Q.samples=[];Q.skip=9;Q.overload=Q.slow=Q.headroom=0;
  fit();
}).observe($('view'));fit();
let costMeter,frameCostMS=16.67;
canvas.addEventListener('webglcontextlost',()=>{costMeter=undefined;});
function keepQuick(ms){
  if(costMeter===undefined&&ms>40&&Q.preferred==='auto')costMeter=frameCostMeter(renderer.getContext());
  const subject=mode==='company'?companyDesk?.q?.field?.key||'company':mode;
  const spare=Q.preferred==='auto'&&costMeter?.read(subject,ms);
  if(qualityTick(Q,ms,spare))fit();
  return !!(Q.preferred==='auto'&&costMeter?.begin());
}
function chooseClarity(preference){
  costMeter?.clear();
  Object.assign(Q,qualityState(TOUCHY,devicePixelRatio||1,preference));
  store.set('deckle-quality',Q.preferred);
  fit();
}
$('quality').value=Q.preferred;
$('quality').onchange=e=>chooseClarity(e.target.value);
let titleT = 0, liveT = 0;
onSim = dt => { if(mode==='postcard'&&cardDesk.seeking)return;paintState(dt); layFlames(); pickLights(); };
/* draw between the last two fixed steps, so motion is even whatever the screen's rate */
const between = f => { const a = sat(stepAccum / STEP), x = P.x, y = P.y, z = P.z; if (P.px !== undefined && Math.hypot(x - P.px, y - P.py, z - P.pz) < 1) { P.x = lerp(P.px, x, a); P.y = lerp(P.py, y, a); P.z = lerp(P.pz, z, a); } SHIFT.x = P.x - x; SHIFT.y = P.y - y; SHIFT.z = P.z - z; f(); P.x = x; P.y = y; P.z = z; }, SHIFT = { x: 0, y: 0, z: 0 };
function draw(dt,priming=false,letterNight=0) {
  if(!priming)frameNo++;
  liveT += dt; const t = U.uTime.value = liveT; U.uWind.value.set(SKY.dx, SKY.dz, SKY.u); U.uMe.value.set(P.x, P.y, P.z); U.uRain.value = SKY.rain; let f = mode === 'title' ? .37 : .38*(1-ss(0,100,clock))+.67*ss(180,950,clock); if(isFilm()&&mode!=='delivery'||mode==='lastNote')f=lerp(filmStart,1,ss(0,mode==='ignite'?5:2,filmT));
  else if(afterDark>0)f=lerp(f,.99,ss(0,12,afterDark));
  else if(STAT.done)f=.52-.4*Math.cos(clock*.005); if(mode==='route')f=.24+.38*routeFilm.u;
  if(islandCompany?.carbon?.dialog?.kind==='dawn'&&mode==='company')f=.261;
  const edda=isPassage('hush');
  const skyRibbon=edda||(mode==='play'||mode==='photo'||mode==='ferry')&&tideOpen()&&ringing('hush')&&journal.sea.aurora;
  polarInk.value=skyRibbon?1:0;polarClock.value=CALM?0:t;
  if(airborneShoal)f=lerp(f,.481,ss(0,3,paperBird.flight.age));
  if(skyRibbon)f=.973;
  f=lanternHour(f,dt);
  if(letterNight)f=lerp(f,.983,letterNight);
  const night=inMora()&&['play','pause','photo'].includes(mode)?trip.high.game:null;
  const supperLight=supperDusk();
  if(supperLight)f=lerp(f,.821+.163*ss(1242,2701,nightFlying()?nightTime(nightFlying()):nightSpan),supperLight);
  if(night)f=lerp(f,.988,moraDusk(night));
  lightIsland(f,mode==="title"); hemi.intensity *= 1 + U.uDusk.value * .25; filmLighting();if(mode==='dispatch')dispatchLight();if(mode==='firstLight')sparkSky(sparkFlight.q);if(mode==='route')routeLight();else if(mode==='ferry')skyRideLight();
  if(skyRibbon)polarLight(edda);
  if(trip.north||northSunset)northDusk();
  if(trip.wish||wishAfter)wishEvening();
  if(unsent.crossing)otherLight(unsent.crossing);
  wildLight();yesterdayLight();lanternLight();if(trip.noon)noonLight(trip.noon);
  if(supperLight)nightLight(supperLight);
  if(night)moraLight(night);
  if(mode==='minute'&&minuteDesk?.view===8)minuteDawn(minuteDesk,t);
  if(airborneShoal)aboveTheClouds(paperBird.flight);
  if(mode==='postcard')postcardLight(cardDesk.reel);
  seaMat.uniforms.uPostLight.value=0;
  if(sendingReply())answerLight(paperBird.flight);
  const personDt=mode==='postcard'&&trip.swallow?0:dt;
  const priorStride=hillStride;
  readLedge();
  poseTuck(personDt, t);if(mode==='play'&&!CALM&&trip.noon?.scene==='won')TK.root.visible=false;if(onRoofs())roofPose(passage);else hillFooting(); if((mode==='play'||mode==='photo')&&saffronDistance()<1.08)TK.root.visible=false;foldLetter(personDt, t);drawEmbers(dt,t);drawPinions(t);grassWing.draw();skiffArt(dt,t);drawWash(dt);returningLight(t);drawRegatta(t);drawChoir(t);drawLibrary(t);roofDraw();drawPrisms(t);wingFire(t);skySilk(paperBird.flight);skySwifts.fly(paperBird.flight);signalSwifts(paperBird.flight);glideRelayArt(paperBird.flight);drawMirror(t);drawGifts(t);drawMatchArc(t);takeLetter();playExchange();rideNightjar(dt);poseAnswer(paperBird.flight);TK.root.updateMatrixWorld(true);paintTurn();drawSlipstream.draw(personDt);drawFirstClass(t);wingmateDraw();wingmateFlight();otherDraw();ferryDraw();if(wingGlass.active)drawWingStudy();glideWithMarble(dt);silkCord();drawSilkStreams();windDial();drawVillages(t);fishArt(mode==='play'?silkTarget(CAM.yaw):null);pipPatrol.visit(dt); struckMatch.draw(t); moveScarf(personDt);drawWild();drawNoon();beachDial(t);drawSunRoad();drawLantern();drawTransfer();paintFirefly();paintYesterday(t);drawThought(t); drawPlants(false); drawThings(dt, sat(thingAcc * 60), SHIFT.x, SHIFT.y, SHIFT.z); drawLetters(t, dt); drawWheels(dt); drawSails(dt);drawMail(t);sewFolds(t);shutterMesh.visible=!insidePost()||mode==='photo'||isFilm();drawTrial(t);flyGuide(t,dt);sparkFirstFire();matchWingDraw();ledgeBird();skyPost.sweep(dt);drawNight(t);breathe(t); drawWhale(dt, t);drawBlot(t); drawBirds(dt, t); drawBits(dt); fireDebris(dt); drawRibbons(dt); cloudMesh.visible=false;seabirds(t,mode==="title");atticSmoke(t);drawCover(t);wearHillCoat(t);sableDraw();slingDraw();wishDraw();redDraw();postExchange();wickKeepsake(t);pocketDraw();plumeWear(t);hillPrints.draw(personDt,priorStride);monitorGlass(); drawLights(dt, t);
  if(mode==='talk'||mode==='play'&&inQuayGlass())TK.root.visible=scarf.m.visible=tuckFoot.visible=false;
  if(mode==='yesterday')aimSun(yesterdayBay.x,yesterdayBay.y,yesterdayBay.z);
  else aimSun(P.x,P.y,P.z);
  if(mode==='firstLight'&&sparkStage?.root.visible){
    laceDraw(sparkStage,sparkFlight,hillClassic?null:hillRig,letter,TK.j.eR,roundFilm.bird);
    firstFall(sparkStage,sparkFlight,camera);
    firstDive(sparkStage,sparkFlight,camera);
    magpieDraw(sparkStage,sparkFlight,camera);
  }
  drawMeadow();fallLeaves.draw(dt,t);drawHalo(t);summitPrint(); drawWindSight(dt); rainMesh.visible=mode!=='yesterday'&&!edda&&SKY.rain>.02&&mode!=='title'&&mode!=='route'&&!isFilm()&&mode!=='dispatch'&&mode!=='firstLight'; if (rainMesh.visible) rainMesh.geometry.instanceCount = Math.floor(rainMesh.geometry.attributes.iR.count * Math.min(1, SKY.rain * 1.15));
  if(!priming)renderWorld();
}
function frame(now) {
  requestAnimationFrame(frame);
  if(HOLD.on||noPicture||sideways.wait||document.hidden){pace.mode='';return;}
  readController(now);
  const sample=samplePaint(pace,now,mode,CALM,mode==='title'&&($('files').open||$('info').open));
  if(!sample)return;
  const timed=(mode==='play'||mode==='duel'||mode==='company'&&(companyDesk?.part==='play'||companyDesk?.part==='watch'||companyDesk?.part==='echo'||companyDesk?.part==='intro'||companyDesk?.part==='mail'&&!CALM)||ticketDesk?.playing||minuteDesk?.playing||yesterdayDesk?.part==='walk'||ribbonRide?.part==='fly'||diving?.part==='helm'||squallRun?.part==='chase'||mode==='cinema'&&filmRoom?.play||mode==='ferry'&&!voyage?.paused||mode==='postcard'&&cardDesk.running)&&keepQuick(sample.ms);
  if(timed){try{tickFrame(sample.dt);}finally{costMeter?.end();}}
  else tickFrame(sample.dt);
  if(printedCover)liftFirstSheet();
  if(DEV&&sample.ms>0){
     frameCostMS+=.15*(sample.ms-frameCostMS);
     if(frameNo%15===0||sample.ms>80){
        const meter=costMeter?.gpu?'  GPU '+costMeter.gpu.toFixed(1)+' ms':'';
        $('fps').textContent=(1000/frameCostMS).toFixed(0)+' fps  x'+Q.ratio.toFixed(2)+meter+
           '  '+(dawnCost?.calls??renderer.info.render.calls)+' calls  '+((dawnCost?.tris??renderer.info.render.triangles)/1000).toFixed(0)+'k tris';
     }
  }
}
haltStep=()=>mode!=='play';
let inkT=0;
function tickFrame(dt) {
  if(mode==='theatre'){toyFrame(dt);return;}
  if(mode==='wick'){wickFrame(dt);return;}
  if(mode==='blackwater'){wakeFrame(dt);return;}
  if(mode==='homeFlight'){wickFlightFrame(dt);return;}
  if(mode==='firstLight'){sparkFrame(dt);return;}
  if(mode==='sunshow'){sunFilmFrame(dt);return;}
  if(mode==='noonEcho'){hourStudyFrame(dt);return;}
  if(mode==='folio'){folioFrame(dt);return;}
  if(mode==='company'){crewFrame(dt);return;}
  if(mode==='ticket'){ticketFrame(dt);return;}
  if(mode==='minute'){minuteFrame(dt);return;}
  if(mode==='yesterday'){yesterdayFrame(dt);return;}
  if(mode==='loop'){turnFrame(dt);return;}
  if(mode==='under'){belowFrame(dt);return;}
  if(mode==='cinema'){cinemaFrame(dt);return;}
  if(mode==='squall'){squallFrame(dt);return;}
  if(mode==='tin'){tinFrame(dt);return;}
  if(mode==='talk'){talkFrame(dt);return;}
  if(mode==='postcard'){cardFrame(dt);return;}
  if(mode==='dispatch'){dispatchFrame(dt);return;}
  if(mode==='callCard'||mode==='tideCut'){callFrame(dt);return;}
  if(duel){fightFrame(dt);return;}
  if(mode==='ferry'){flyFrame(dt);return;}
  if (mode==='pause'||mode==='course'||mode==='lastNote'||mode==='noon')return;
  if (mode==='photo'){
    const before={...IN};readHands(dt);Object.assign(IN,before);
    moveCamera(dt);draw(0);return;
  }
  if (mode==='title'){
    titleT+=dt;thingAcc+=dt;readWeather(0);simAcc+=dt;
    if(simAcc>=.1){simAcc=0;onSim(.1);}
    while(thingAcc>=1/60){thingAcc-=1/60;stepThings(1/60);}
    P.stam=P.max;coverCamera(titleT);draw(dt);return;
  }
  if (isFilm()){filmBeat(dt);return;}
  if(mode==='route'){if(routeFilm.running)routeFrame(dt);return;}
  if(mode==='end'){
    if(mapT<1){mapT=Math.min(1,mapT+dt/4.8);drawBigMap($('big'),mapT);}
    return;
  }
  if(mode==='play'&&thought.active){thoughtFrame(dt);return;}
  if(!trip.noon&&pendingFestival>0&&(pendingFestival-=dt)<=0){startFilm('festival');return;}
  afterDark=Math.max(0,afterDark-dt);
  readHands(dt);
  if(!trip.hawk&&IN.grab&&transferView.look)transferLook();
  if(solarPractice())dt=firstBeatTime(dt);
  if(!trip.hawk&&IN.gust&&!unsent.crossing&&journal.wick?.wake)ferryJoin(CALM);
  if(unsent.crossing&&CALM&&!unsent.crossing.calm)otherLand(unsent.crossing);
  else if(unsent.crossing||trip.classRun?.end)otherCast();
  if(trip.sling||trip.wish||trip.redStar)IN.grab=0;
  else if(!trip.hawk&&IN.grab&&!IN.jump&&!IN.use&&!IN.cast&&slingOffer())slingStart();
  if(IN.grab&&!onRoofs()&&!trip.stair&&!trip.north&&!trip.star&&!trip.hawk&&!moraMounted()&&!trip.noon&&noonNear()){IN.grab=0;noonInvite();return;}
  if(IN.grab&&!onRoofs()&&!trip.stair&&!trip.north&&!trip.star&&!trip.hawk&&!moraMounted()&&!trip.noon&&atLineStop()){callLine(false,CALM);}
  if(IN.grab&&!onRoofs()&&!trip.stair&&!trip.north&&!trip.star&&!trip.hawk&&!moraMounted()&&!trip.noon&&!airborneShoal&&!caravan.call&&!caravan.duty&&!caravan.rider){
    if(wildShot(trip.wild)||trip.wild?.phase==='meet'){
       skipWildShot();IN.grab=0;
    }else if(nearWild()){
       IN.grab=0;inviteWild(CALM);
    }
  }
  if(IN.grab&&!onRoofs()&&!trip.stair&&!trip.north&&!trip.star&&!trip.hawk&&!moraMounted()&&!trip.noon&&!airborneShoal&&!caravan.call&&!caravan.duty&&!caravan.rider){
    if(atYesterday()&&yesterdayAvailable()){
       IN.grab=0;openYesterday();return;
    }
    if(atCarbonSignal()){
       IN.grab=0;callIslandCompany();return;
    }
    if(atPassengerBell()){
       IN.grab=0;boardForBellwater();return;
    }
    if(atDiveBell()&&canGoBelow()){
       IN.grab=0;inviteDive();return;
    }
    if(atStormBell()&&availableStorm()){
       IN.grab=0;inviteRavel();ringStorm();return;
    }
    const n=nearestGuardian();
    if(n>=0){
       IN.grab=0;
       if(canChallenge(n)){
          // Exit pointer lock without the browser's automatic pause stealing
          // focus. The moving world waits in the same state, below the court.
          inviteGuardian(n);return;
       }
       say('The dragon sleeps until you free Vesper and Carmine.',3.6);
    }else if(startTalk())return;
  }
  if(!trip.noon&&IN.wing&&wildShot(trip.wild)){skipWildShot();IN.wing=0;}
  advance(dt,matchHand?matchInput:null);if(mode!=='play')return;
  if(inMinuteFight()&&minuteFightTick())return;
  if(airborneShoal&&paperBird.flight.age<riseSpan)skyStory(paperBird.flight);
  if(sendingReply())answerCaptions(paperBird.flight);
  if(!trip.noon){thoughtHud();fanHud();hintsTick(dt);drawStrip(dt);drawBag();drawVane(dt);drawFade();}
  soundscape(dt);
  if(matchHand)matchRustle(matchHand);
  if(noteT>0&&(noteT-=dt)<=0)$('note').classList.remove('on');
  inkT+=dt;saveT+=dt;
  if(inkT>.35&&P.state==='glide'){inkPage();inkT=0;}
  if(saveT>6&&isAdventure())saveRun();
  between(()=>{moveCamera(dt);draw(dt);guidance(dt);solarHud();if(solarPractice())paintFirstBeat();});
  if(noonEnded(trip.noon)&&trip.noon.age>=(trip.noon.scene==='won'?noonCurtain:.98))noonResult();
}

const DEV = location.hash === '#dev', HOLD = { on: false };
if(DEV)$('fps').hidden=false;
/* Bootstrap only after all of the systems are present. */
applySettings();readWeather(0);setTouch(touchUI);refreshTitle();
let printedCover=true;
const firstMail=openFrontPage();
requestAnimationFrame(function pollFirstPad(now){
  if(!document.body.classList.contains('takingMail'))return;
  readController(now);
  requestAnimationFrame(pollFirstPad);
});
const printBreak=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
async function layFirstSheet(){
  // Give the live title, its field guide and the player's choice a
  // chance to paint before requesting the first graphics context.
  await printBreak();
  const before=performance.now();
  if(!startPress()){firstMail.finish();return;}
  attachRuntime();fit();
  firstMail.tell(.18);
  if(performance.now()-before>46)await printBreak();
  castLee(true);printPage();drawPlants(true);paintState(1);onSim(.1);
  firstMail.tell(.28);
  if(performance.now()-before>70)await printBreak();
  await warmIsland(firstMail);
  firstMail.tell(1);
  requestAnimationFrame(runFirstSheet);
}
layFirstSheet().catch(error=>{
  firstMail.finish();
  dead('The island could not open. Try reloading Deckle in a browser with WebGL 2.');
  console.error(error);
});
function runFirstSheet(now){
  const route=firstMail.finish();
  if(route?.file)openAtTitle(route.file);
  else if(route){
    if(route.id==='goInfo')$('racing').hidden=!route.race;
    $(route.id).click();
  }
  const canTravel=!route&&!document.querySelector('dialog[open]');
  if(canTravel){folioDeepLink();followCompanyLink();}
  frame(now);
  if(canTravel){
    followCardLink();followFilmLink();followTurnLink();followYesterdayLink();followMinuteLink();followTicketLink();crewLastLink();followQuill();followCup();followWakeReel();
  }
  if(HOLD.on&&printedCover)liftFirstSheet();
  watchSideways();
}
function liftFirstSheet(){
  printedCover=false;
  document.body.classList.remove('folding');
  if(mode==='title')setTimeout(()=>$('firstPrint')?.remove(),650);
  else $('firstPrint')?.remove();
}
