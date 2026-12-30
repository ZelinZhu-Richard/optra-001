/* The same buttons, dialogs and save confirmations work with three kinds of
   input. Never send synthesized keyboard events, or bypass a confirmation. */
const controller={index:-1,frame:freshPad(),last:0,probe:0,touch:false,blocked:false,quiet:false,aim:false};
function padMode(on){
 if(padUI===on)return;
 padUI=on;
 document.body.classList.toggle('pad-ui',on);
 if(on){
    controller.touch=touchUI;setTouch(false);releaseMouse();
 }else{
    controller.aim=false;controller.index=-1;controller.frame=freshPad();
    for(const tag of ['cut','heavy'])letStrikeGo('pad-'+tag);
    setTouch(controller.touch);
 }
 syncOptions();if(mode==='photo')setWingEye();
 const words=on?['Stick','A','X','Y','LB','B']:['WASD','Space','J','K','R','E'];
 $('fenceKeys').querySelectorAll('kbd').forEach((k,i)=>k.textContent=words[i]);
 const help=$('duelSheet').querySelector('.fightHow');
 if(help&&duel)help.outerHTML=fightControls();
 if(mode==='postcard')cardInfo();
 if(mode==='yesterday')yesterdayBindings(yesterdayDesk);
 if(mode==='loop')turnBindings(ribbonRide);
 if(mode==='under')rebindDive(diving);
 if(mode==='squall')stormBindings(squallRun);
 if(mode==='ferry')setText('airLeap',key('Space  ·  Open letter','Open letter'));
 if(mode==='company')crewControlStyle();
 if(mode==='ticket')ticketUI(ticketDesk);
 if(mode==='noon')hourBindings();
 if(mode==='noonEcho')hourStudyLabels();
 if(mode==='play')callKey=null;
 if(mode==='blackwater')wakeBindings();
}
function stopController(pauseGame){
 if(!padUI)return;
 thoughtEnd('pad',true);if(solarHeld.has('pad'))releaseSun('pad',true);
 padMode(false);controller.probe=0;
 if(!pauseGame)return;
 if(mode==='play')pause('settings');
 else if(mode==='noonEcho')hourStudyBlur();
 else if(mode==='firstLight')sparkPause(true);
 else if(mode==='blackwater')wakePause(true);
 else if(mode==='homeFlight')wickPause(true);
 else if(mode==='sunshow')holdSunFilm(true);
 else if(mode==='company')crewBackground();
 else if(mode==='ticket')ticketHold();
 else if(mode==='minute')holdMinute();
 else if(mode==='yesterday')pauseYesterday();
 else if(mode==='loop')pauseTurn();
 else if(mode==='under')pauseWater();
 else if(mode==='cinema')holdCinema();
 else if(mode==='squall')bindStormPause();
 else if(mode==='tin')holdTin();
 else if(mode==='duel')pauseDuel();
 else if(mode==='postcard')holdCard();
 else if(mode==='ferry')holdFlight(true);
 else if(mode==='duelReel')lostContestFocus();
}
function controllerMenu(){
 return document.querySelector('dialog[open]')||(
  mode==='company'?($('crPage').hidden?null:$('crPage')):
  mode==='ticket'?null:
  mode==='minute'?(minuteDesk?.menu?$('minuteBill'):null):
  mode==='yesterday'?($('dyScreen').hidden?null:$('dyScreen')):
  mode==='loop'?($('turnPaper').hidden?null:$('turnPaper')):
  mode==='under'?($('bathPanel').hidden?null:$('bathPanel')):
  mode==='cinema'?null:
  mode==='squall'?($('rayPaper').hidden?null:$('rayPaper')):
  mode==='callCard'?$('callCard'):
  ['duelReady','duelPause','duelResult'].includes(mode)?$('duelPanel'):
  mode==='photo'||mode==='postcard'||mode==='route'||mode==='ferry'?null:
  screens[mode]?$(screens[mode]):null);
}
function padFocus(node){
 if(!node)return;
 node.focus({preventScroll:true});
 node.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}
function padTab(sign){
 const tabs=[...$('pause').querySelectorAll('nav button:not([hidden])')];
 const i=tabs.findIndex(b=>b.dataset.tab===openPage),next=tabs[(i+tabs.length+sign)%tabs.length];
 if(next){next.click();padFocus(next);}
}
function controllerBack(root){
 if(root.tagName==='DIALOG'){
    if(root===$('minuteLab'))minuteLabBack();
    else if(root===$('printDesk'))closeShortFilm();
    else if(root===$('files')&&filePending)$('fileCancel').click();
    else root.close();
 }else if(mode==='title')frontBack();
 else if(mode==='company')crewMenuBack();
 else if(mode==='theatre')toyClose();
 else if(mode==='wick')wickBack();
 else if(mode==='folio')folioBack(folioReader);
 else if(mode==='minute')minuteCloseList(minuteDesk);
 else if(mode==='yesterday')yesterdayBack();
 else if(mode==='loop')turnBack();
 else if(mode==='under')diveBack(diving);
 else if(mode==='cinema')cinemaBack();
 else if(mode==='squall')stormEscape(squallRun);
 else if(mode==='talk')endTalk();
 else if(mode==='noon')noonBack();
 else if(mode==='pause')resume();
 else if(mode==='duelReady'||mode==='duelResult')leaveDuel(false);
 else if(mode==='duelPause')resumeDuel();
 else if(mode==='course')leaveTrial();
 else if(mode==='callCard'){if(passage.card==='paused')playCall();else leaveCall();}
 else if(mode==='end'||mode==='lastNote')backToIsland();
}
function scrollFromPad(el,h){
 for(let box=el;box&&box!==document.body;box=box.parentElement){
   if(box.scrollHeight<=box.clientHeight+2||!/auto|scroll/.test(getComputedStyle(box).overflowY))continue;
   const y=box.scrollTop;box.scrollTop+=h;
   if(y!==box.scrollTop)return;
 }
}
function menuPad(root,f,dt,first){
 const {tap,nav}=f,dialog=root.tagName==='DIALOG';
 const focus=root.contains(document.activeElement)?document.activeElement:null;
 if(!dialog&&mode==='theatre'&&toyPad(f,dt,focus))return;
 if(!dialog&&mode==='wick'&&wickDesk?.browse&&tap&(PAD.lb|PAD.rb)){wickMove(tap&PAD.rb?1:-1);return;}
 if(!dialog&&mode==='folio'&&folioPad(f,dt))return;
 if(!dialog&&mode==='company'&&companyDesk?.part==='vigilfilm'&&crewWatchPad(companyDesk,f,dt))return;
 if(!dialog&&mode==='company'&&companyDesk?.part==='gliders'&&crewGliderPad(companyDesk,root,f))return;
 const journalPage=!dialog&&mode==='pause';
 const chartPage=journalPage&&openPage==='atlas';
 if(!chartPage)controller.aim=false;
 if(first&&!focus){
   padFocus(mode==='title'&&!dialog?$('begin'):root.querySelector('button:not([disabled]):not([hidden])'));
   return;
 }
 if(chartPage){
   if(tap&(PAD.lt|PAD.rt)){setChartZoom(tap&PAD.rt?1:-1);return;}
   if(currentLayer!=='air'&&(tap&PAD.y||controller.aim)){
     if(tap&(PAD.b|PAD.menu|PAD.view)||tap&PAD.y&&controller.aim){
        controller.aim=false;mapCursor=null;redrawChart();
        padFocus($('pause').querySelector('[data-tab="atlas"]'));return;
     }
     if(!controller.aim){controller.aim=true;mapCursor={x:chartView.x,z:chartView.z};padFocus(atlasCanvas);}
     if(tap&PAD.a){
        const cursor=mapCursor;controller.aim=false;mapCursor=null;
        if(cursor)tapChart(...chartView.toPaper(cursor.x,cursor.z),true);
        padFocus($('pause').querySelector('[data-tab="atlas"]'));return;
     }
     if(tap&PAD.y||nav)moveChartCross(nav||'',!!(f.held&PAD.rb));
     return;
   }
 }
 if(tap&PAD.b||!dialog&&(tap&PAD.menu||(journalPage||mode==='under'&&diving?.part==='chart')&&tap&PAD.view)){
    controllerBack(root);return;
 }
 if(journalPage&&tap&(PAD.lb|PAD.rb)){padTab(tap&PAD.rb?1:-1);return;}
 if(f.ry){
   const src=focus?.closest('#legend')|| (journalPage?$('pages'):focus||root);
   scrollFromPad(src,padAim(f.ry)*Math.min(1150,innerHeight*1.45)*dt);
 }
 if(!nav&&!(tap&PAD.a))return;
 if(!dialog&&mode==='title'&&nav&&!(tap&PAD.a)){frontStep(nav);return;}
 const nodes=[...root.querySelectorAll('button:enabled,input[type=range]:enabled,select:enabled,summary')].filter(b=>b.getClientRects().length);
 if(!nodes.length)return;
 const from=nodes.indexOf(focus);
 if(from<0){padFocus(nodes[0]);return;}
 if(tap&PAD.a){
   // Bring a scrolled-away selection back before acting on it.
   const r=focus.getBoundingClientRect(),box=focus.closest('#legend')||(journalPage?$('pages'):root),area=box.getBoundingClientRect();
   if(r.top>=area.bottom||r.bottom<=area.top||r.bottom<0||r.top>innerHeight){padFocus(focus);return;}
   if(focus.tagName==='BUTTON'||focus.tagName==='SUMMARY')focus.click();
   return;
 }
 if((nav==='left'||nav==='right')&&focus.matches('select,input[type=range]')){
   const by=nav==='left'?-1:1;
   if(focus.tagName==='SELECT')focus.selectedIndex=clamp(focus.selectedIndex+by,0,focus.options.length-1);
   else focus.stepUp(by);
   focus.dispatchEvent(new Event('input',{bubbles:true}));focus.dispatchEvent(new Event('change',{bubbles:true}));return;
 }
 const rects=nodes.map(b=>b.getBoundingClientRect());
 const dest=padTarget(rects,from,nav);
 if(dest!==from)padFocus(nodes[dest]);
 else if(nav==='down'||nav==='up')scrollFromPad(focus,(nav==='down'?1:-1)*125);
}
const FENCE_PAD=[['partner',PAD.ls],['cut',PAD.x|PAD.rb],['heavy',PAD.y|PAD.rt],['gale',PAD.lb|PAD.lt],['roll',PAD.a],['mend',PAD.b],['rally',PAD.up|PAD.rs]];
function useController(f,dt,first=false){
 const {tap,held,lift}=f,close=tap&(PAD.menu|PAD.b),ok=tap&PAD.a;
 if(duel?.edit){lastCutPad(duel.edit,f,dt);return;}
 if(mode==='duelResult'&&tap&PAD.x&&lastCutAvailable(duel)&&!document.querySelector('dialog[open]')){
    lastCutOpen();return;
 }
 if(mode==='firstLight'){sparkPad(f,dt);return;}
 if(mode==='blackwater'){wakePad(f);return;}
 if(mode==='homeFlight'){wickPad(f);return;}
 if(mode==='sunshow'){sunFilmPad(f);return;}
 if(mode==='noonEcho'){hourStudyPad(f,dt);return;}
 if(mode==='tin'){tinPad(f);return;}
 const panel=controllerMenu();
 if(panel){menuPad(panel,f,dt,first);return;}
 if(mode==='company'){crewPadFrame(f,dt,first);return;}
 if(mode==='ticket'){ticketPad(f,dt,first);return;}
 if(mode==='minute'){minutePad(f);return;}
 if(mode==='yesterday'){yesterdayPad(yesterdayDesk,f,dt);return;}
 if(mode==='loop'){turnPad(ribbonRide,f,dt);return;}
 if(mode==='under'){divePad(diving,f,dt);return;}
 if(mode==='cinema'){cinemaPad(f,dt,first);return;}
 if(mode==='squall'){stormPad(squallRun,f,dt);return;}
 if(mode==='postcard'){cardPad(f);return;}
 if(mode==='dispatch'){if(close||ok||tap&PAD.view)finishDispatch();return;}
 if(mode==='duelReel'){if(close||ok)finishCourtReel();return;}
 if(mode==='tideCut'){if(close||ok)finishCut();return;}
 if(isFilm()){if(close||ok)finishFilm();return;}
 if(mode==='photo'){
   if(wingPad(f))return;
   if(close||tap&PAD.rs){exitPhoto();return;}
   if(ok)savePhoto();
   const album=onLibrary();
   CAM.want=clamp(CAM.want*Math.exp(-f.y*dt*1.6),album?42:3,airborneShoal?265:album||onRoofs()?187:13);return;
 }
 if(mode==='route'){
   if(close)endRouteFilm();
   else if(ok)toggleReel();
   else if(f.x)seekRoute(routeFilm.u+f.x*dt*.16);
   return;
 }
 if(mode==='ferry'){
   if(tap&PAD.b){finishFlight(false);return;}
   if(ok&&!$('airLeap').hidden){finishFlight(true);return;}
   if(tap&PAD.menu||ok)holdFlight(!voyage.paused);
   if(tap&(PAD.x|PAD.rs))changeFlightView();
   if(f.rx||f.ry){
      voyage.pan-=padAim(f.rx)*dt*2.6;
      voyage.lift=clamp(voyage.lift+padAim(f.ry)*dt*1.45,-.27,.89);
      if(voyage.paused){voyage.snap=true;flyFrame(0);}
   }
   return;
 }
 if(mode==='duel'){
    if(tap&(PAD.menu|PAD.view)){pauseDuel();return;}
    for(const [name,mask] of FENCE_PAD){
      if(tap&mask){
         const book=duel.choosing;
         requestStrike('pad-'+name,name);
         if(book||duel.choosing)return;
      }
      if((lift&mask)&&!(held&mask))letStrikeGo('pad-'+name);
    }
    return;
 }
 if(mode!=='play')return;
 if(tap&(PAD.menu|PAD.view)){pause(tap&PAD.view?'atlas':'settings');return;}
 if(trip.noon){noonPad(f);return;}
 if(thought.active){
    if(tap&PAD.b)thoughtCancel();
    else if(lift&PAD.rs)thoughtEnd('pad');
    return;
 }
 if(f.run&&tap&PAD.rs&&knowsThought()){thoughtBegin('pad');return;}
 if(tap&PAD.rs){enterPhoto();return;}
 if(tap&PAD.ls){
    if(f.run&&facingBook())turnFacing(false);
    else faceMarker();
 }
 if(ok)IN.jump=1;
 if(tap&PAD.lt)controller.windCombo=false;
 if(tap&PAD.x&&held&PAD.lt&&hasFan()&&!caravan.duty){
    controller.windCombo=true;IN.fan=1;
 }else if(tap&PAD.x){
    const wing=!caravan.duty&&(wildShot(trip.wild)||!!trip.wing||waxReady()&&(wildEngaged()||f.run||trip.waxFlash>0));
    IN[wing?'wing':'use']=1;
    if(!wing)matchGrip('pad');
 }
 if(tap&PAD.b){
    if(trip.hawk||trip.high?.game||moraMounted()||supperInStory(trip.high)||trip.high?.film)IN.drop=1;
    else if(canBarrel()||f.run&&sunFoot())IN.roll=1;
    else IN.drop=1;
 }
 if(tap&PAD.y){
    if(f.run&&canCallMora())IN.mora=1;else IN.grab=1;
 }
 if(hasFan()){
    if(lift&PAD.lt&&!controller.windCombo)toggleWindSight();
 }else if(tap&PAD.lt)toggleWindSight();
 if(lift&PAD.rb&&solarHeld.has('pad'))releaseSun('pad');
 if(tap&PAD.rb){
    if((solarPractice()||inMora()||nightFlying()||nacreFight()||trip.high?.game?.kind===1||f.run&&journal.road?.shown!==false)&&solarGround()&&solarSafe())holdSun('pad');
    else IN.cast=1;
 }
 if(tap&PAD.lb)IN[P.state==='glide'||atHelm()||f.run&&journal.wick?.wake&&ferryReady()?'gust':'slash']=1;
}
function senseController(devices,now){
 const dt=clamp((now-controller.last)*.001,0,.085);controller.last=now;
 if(padUI){
    const f=padFrame(controller.frame,devices[controller.index],now);
    if(!f){stopController(true);return;}
    if(controller.quiet){
      if(f.held||f.used)return;
      controller.quiet=false;
    }
    controller.frame=f;
    useController(f,dt);return;
 }
 for(let i=0;i<devices.length;i++){
   const f=padFrame(freshPad(),devices[i],now);
   if(!f||!f.used)continue;
   controller.frame=f;controller.index=i;controller.quiet=false;
   padMode(true);
   if(controllerMenu()){
      // The first button on a newly connected pad only activates focus.
      useController({...f,tap:0,nav:''},0,true);
   }else useController(f,dt);
   return;
 }
}
function readController(now){
 if(controller.blocked||now<controller.probe||!document.hasFocus())return;
 if(typeof navigator.getGamepads!=='function'){controller.blocked=true;return;}
 let devices;
 try{devices=navigator.getGamepads();}catch{controller.blocked=true;return;}
 controller.probe=padUI||devices.some(d=>d?.mapping==='standard')?0:now+640;
 if(mode==='company'&&companyDesk?.part==='play'&&companyDesk.q?.thread?.person){
    crewDuoPads(companyDesk,devices,now);return;
 }
 senseController(devices,now);
}
addEventListener('gamepadconnected',()=>{controller.probe=0;});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===controller.index)stopController(true);});
addEventListener('blur',()=>{controller.quiet=true;controller.frame=freshPad();});
// A docked tablet may keep its virtual controls on while the courier
// uses a keyboard. Change the verbs without changing the saved preference.
function followInput(e){
 const keyboard=e.type==='keydown';
 if(!keyboard){
    // The journal and field guide resize around their control lists. A
    // layout change between down and up can move a button out from under a
    // finger. Wait for a physical click there. Pad-activated .click() calls
    // have no pointer and must leave the pad in charge.
    const sheet=e.target.closest?.('#pause,#info,dialog');
    if(e.type==='click'?(!sheet||(!e.detail&&!e.pointerType)):sheet)return;
 }
 if(padUI)stopController(false);
 const old=keyboardHints;
 if(!keyboard){
    if(e.pointerType==='touch'||e.target.closest?.('#stick,#pads,#mapButton,#touchToggle,#faceMarker,#bathTouch'))keyboardHints=false;
 }else if(!e.ctrlKey&&!e.metaKey&&/^(Key[WASDQEFPRGTVJMXZCY]|Space|Arrow.+|Shift.+)$/.test(e.code)){
    keyboardHints=true;
 }
 // An empty call is a valid next frame, for instance jumping away
 // from the grate with a keyboard on a touchscreen.
 if(touchUI&&old!==keyboardHints){callKey=null;showKeys();
    if(mode==='blackwater')wakeBindings();
    if(mode==='yesterday')yesterdayBindings(yesterdayDesk);
 if(mode==='loop')turnBindings(ribbonRide);
    if(mode==='under'&&diving&&['ready','helm'].includes(diving.part))waterPanels(diving,false);
 }
}
for(const type of ['pointerdown','click','keydown'])addEventListener(type,followInput,{capture:true});
