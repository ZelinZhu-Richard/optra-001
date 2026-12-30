/* The title, journey, film, trial and pause screens share one renderer.
   Only the play state advances the simulation or the race clock. */
const show=(id,on)=>{$(id).hidden=!on;};
const screens={theatre:'toyDesk',blackwater:'inkWake',homeFlight:'wickFlight',wick:'wickSheet',firstLight:'sparkFlight',sunshow:'sunShow',noonEcho:'hourStudy',noon:'noonSheet',folio:'foBook',company:'company',ticket:'ticket',minute:'minute',yesterday:'yesterday',loop:'ribbonRide',under:'underprint',cinema:'filmRoom',squall:'squall',tin:'theatre',talk:'talk',postcard:'postcards',ferry:'airRide',title:'title',pause:'pause',end:'end',route:'routeView',course:'course',lastNote:'receipt',photo:'exitPhoto'};
let pausedAt=0,filmT=0,filmStart=0,mapT=0,afterDark=0,filmMusic=false,recordMessage='';
let photoOrigin='play',photoCam;
const isFilm=()=>mode==='ignite'||mode==='festival'||mode==='delivery';
const releaseMouse=()=>{if(document.pointerLockElement)document.exitPointerLock?.();};
function clearHands(){
 matchHand=null;
 down.clear();dragging=null;clearHours();clearSunHands();
 trip.queueWind=trip.queueCut=0;
 Object.assign(IN,{x:0,y:0,mora:0,fan:0,wing:0,jump:0,use:0,grab:0,drop:0,cast:0,roll:0,gust:0,slash:0,sprint:false});
 Object.assign(stick,{id:null,mx:0,my:0,far:false});look.id=null;runLatch=false;
 $('stick').firstElementChild.classList.remove('on');
 for(const b of document.querySelectorAll('#pads button'))b.classList.remove('dn');
}
function switchTo(next){
 if(next==='firstLight'||mode==='firstLight')gazeDress(roundFilm,next==='firstLight');
 if(next!=='play')matchHand=null;
 dawnCost=null;
 if(summitStage&&next!=='ignite')summitStage.root.visible=false;
 if(next!=='ignite')$('captions').classList.remove('stairEnd');
 if(plumePiece&&!plumeIsland(next))plumePiece.root.visible=false;
 if(starEscort&&!['play','photo','pause'].includes(next))starEscort.root.visible=false;
 if(wakeSwimmer&&next!=='play'&&next!=='photo'&&next!=='pause')wakeSwimmer.root.visible=false;
 if(giftParty&&next!=='play'&&next!=='photo'&&next!=='pause')giftParty.root.visible=false;
 if(dawnPlate&&['company','cinema','under','loop','duel','folio','ticket','minute','postcard','squall','blackwater'].includes(next))closeDaybreak();
 if(slingCurtain)slingCurtain.root.visible=false;
 if(wingmateArt)wingmateArt.root.visible=false;
 if(wingmateNest)wingmateNest.root.visible=false;
 if(next!=='play')slingReturn=null;
 if(next!=='play'&&slingDressed)slingUndress();
 if(slingStage&&next!=='play'&&next!=='photo'&&next!=='pause')slingStage.root.visible=false;
 if(next!=='play')$('pGrab').classList.remove('slingOffer');
 if(redStage&&!['play','photo','pause'].includes(next))redStage.root.visible=false;
 if(next!=='play'&&redEar){hillQuiet();redEar=null;}
 if(wishStage&&!['play','photo','pause','delivery'].includes(next))wishStage.root.visible=false;
 if(next!=='play'&&redDressed)redUndress();
 if(next!=='play'&&wishDressed)wishUndress();
 if(next!=='play'&&starDressed)starUndress();
 if(next!=='play'&&hawkDressed)hawkUndress();
 if(next!=='play'&&hawkEar){hillQuiet();hawkEar=null;}
 if(next!=='play'&&otherDressed)otherPutAway();
 if(next!=='play'&&stairDressed)stairPutAway();
 if(next!=='play'&&northDressed)northUndress();
 if(next!=='play'&&wishEar){hillQuiet();wishEar=null;}
 if(next!=='play'&&stairEar){hillQuiet();stairEar=null;}
 if(next!=='play'&&northEar){hillQuiet();northEar=null;}
 if(next!=='play'&&starEar){hillQuiet();starEar=null;}
 if(next!=='play'&&thought.active)thoughtCancel();
 if(next!=='play'){show('pThought',false);noonQuiet();if(sparkYard)sparkYard.root.visible=false;}
 if(next!=='photo'&&wingGlass.active)closeWindStudy();
 if(next!=='play'||passage)roofWalk=false;
 mode=next;wickListen();noonClothes();hideSolarHud();liftClothes();if(next!=='play')hideWildHud();setWingEye();CAM.bearing=null;switchCallView(next);
 resetSightView(next);
 if(next!=='play'){
   stitchAim.root.visible=false;stitchAim.weight=0;stitchAim.frame=null;handCamera.released=-10;
 }
 document.body.classList.toggle('inDuel',next==='duel');
 show('duelLens',next==='duel');show('duelReel',next==='duelReel');
 show('duelPanel',['duelReady','duelPause','duelResult'].includes(next));
 for(const [name,element] of Object.entries(screens))show(element,name===next);
 show('capturePhoto',next==='photo');show('hud',next==='play'||next==='duel');show('helper',next==='play');
 for(const e of ['bars','captions','skipScene'])show(e,isFilm()||next==='dispatch');
 show('trialStop',trip.trial>=0);show('mapButton',trip.trial<0&&!inMinuteFight());
 skyClothes();
 if(next!=='play'){clearHands();if(next!=='delivery')releaseMouse();}
 if(next!=='play'&&next!=='photo')silenceWeather();
 if(!['dispatch','play','photo'].includes(next))hillQuiet();
 if(next==='play'||next==='photo')canvas.focus({preventScroll:true});
 if(next!=='play')$('fade').style.opacity='0';
}
function applySettings(){
 hillClassic=store.get('deckle-coat')==='plain';
 $('islandCoat').value=hillClassic?'plain':'gilt';
 muted=!!store.get('deckle-muted');
 const calm=store.get('deckle-calm');if(typeof calm==='boolean')CALM=calm;
 const touch=store.get('deckle-touch');if(typeof touch==='boolean')touchUI=touch;
 syncOptions();
}
function syncOptions(){
 $('titleSound').querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 $('titleSound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
 setText('mute',muted?'Sound off':'Sound on');$('mute').setAttribute('aria-pressed',String(!muted));
 setText('motion',CALM?'Reduced motion on':'Reduced motion off');
 $('motion').setAttribute('aria-pressed',String(CALM));document.body.classList.toggle('calm',CALM);
 const touchPreference=padUI?controller.touch:touchUI;
 setText('touchToggle',touchPreference?'Touch controls on':'Touch controls off');
 $('touchToggle').setAttribute('aria-pressed',String(touchPreference));$('look').value=lookSpeed;
 koiOption();
 show('aurora',tideOpen()&&ringing('hush'));
 setText('aurora',journal.sea.aurora?'Northern lights on':'Northern lights off');
 $('aurora').setAttribute('aria-pressed',String(!!journal.sea.aurora));
 show('photo',isAdventure());show('saveFiles',isAdventure());
}
function toggleAudio(){setMuted(!muted);store.set('deckle-muted',muted);syncOptions();if(!muted&&mode==='title'){startSound();sfx('pick');}}
function refreshTitle(){
 turnPage();printDay();const record=saved();
 setText('beginText',record?'Continue adventure':'Start adventure');$('begin').disabled=false;
 show('soloFlag',!record?.book?.carbon?.active&&!record?.book?.ferry?.away&&!record?.book?.deep?.active);
 show('importOld',!record&&!!legacyAdventure());setText('weatherPlace',record?fileSummary(record).place:'Flyleaf Beach');
 setText('weatherWord',forecast().wind.split(',')[0]);
 const best=store.get(BEST_KEY)?.[DAY.key];
 setText('record',best?'Your best today  ·  '+fmtTime(best):'Set your first time for today.');
}
function goHome(){
 if(solarPractice())leaveSunWeather();
 if(isAdventure()&&mode!=='title'&&mode!=='lastNote')saveRun();
 const flight=trip.kind==='wingbeat';
 if(solarPractice()&&['#sunroad','#sunfilm'].includes(location.hash))try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 if(noonPractice()&&/^#(?:noon|reprise(?:-[1-6])?)$/.test(location.hash))try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 if(flight&&['#wings','#wingrun'].includes(location.hash))try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 saveDesk.leave();switchTo('title');if(AC)AC.resume();
 resetRun();freshJournal();turnPage();resetGuidance();afterDark=0;pendingFestival=0;
 growth.fill(1);drawPlants(true);printPage();refreshTitle();
 if(flight)skyClothes();
}
function prepScene(){
 if(isAdventure()){openVillages();renewMarble();}
 skyPost.reset();skyLook.first=true;skyLook.walkFrom=null;skyLook.whoosh=paperBird.flight?.age>2.85?0:-1;
 clearHands();resetGuidance();handCamera.released=-10;stitchAim.weight=0;BITS.length=smokes.length=0;fallLeaves.clear();
 POSE.ph=POSE.cph=POSE.sq=0;for(const k of jointKeys)POSE.a[k]=0;
 closeFolds();travelSilk.ready=false;hillStride=null;hillPrints.reset();scarf.dir=.41;scarf.fall=-.27;
 Object.assign(CAM,{silk:0,castAim:0,cliff:0,silver:0,descent:0,cant:0,flyleaf:trip.trial<0&&horiz(P,GRATE)<7&&P.z>185?1:0,tx:P.x,ty:P.y+1.4,tz:P.z,yaw:P.yaw,pitch:trip.trial===1?-.43:trip.trial<0&&horiz(P,GRATE)<14?.125:-.16,dist:6.6,want:6.6,idle:0,fov:58});
 lineLensReset();starLensStart=null;
 if(facingTrial()){
    CAM.pitch=IN.pitch;CAM.dist=CAM.want=facingTrial()==='spark'?5.27:6.7;
 }
 facingPass=null;
 if(trip.trial===2){CAM.pitch=.53;CAM.want=3.25;CAM.dist=3.25;}
 camera.clearViewOffset();camera.fov=58;camera.updateProjectionMatrix();
 IN.cam=CAM.yaw;letter.open=+(P.state==='glide');growth.fill(1);printPage();drawPlants(true);paintState(1);
 setTouch(touchUI);bagKey='';tuneT=4.8;tuneI=0;hillSong.rest=0;hillSong.ascend=-1;saveT=0;
 stripHold=stripA=0;pendingFestival=0;afterDark=STAT.done?6:0;
}
function begin(cont=false,kind='adventure',legacy=false,returning=false){
 startSound();turnPage();
 const s=cont?(legacy?legacyAdventure():saved()):null;
 if(kind==='adventure')saveDesk.enter({replace:!cont});
 if(!s||!loadRun(s)){
   resetRun();freshJournal();for(const k in said)delete said[k];
 }
 if(returning)journal.ferry.away=false;
 arriveOnIsland(kind,s);
}
function arriveOnIsland(kind,s){
 trip.kind=kind;prepScene();switchTo('play');saveRun();
 if(s&&trip.noon){moveCamera(1);draw(0);pauseNoon(true);return;}
 if(s&&isAdventure()&&journal.ferry.away){boardForBellwater(true);return;}
 if(s&&journal.deep?.active&&canGoBelow()){inviteDive(true);return;}
 if(s&&isAdventure()&&journal.carbon.active){callIslandCompany(true);return;}
 if(!s&&isAdventure()&&!CALM&&trip.trial<0)sparkStart();
 else grabMouse();
 if(isAdventure()&&!isHeronZone()&&festivalReady()&&!journal.seen)pendingFestival=1.2;
 else if(isAdventure()&&saveDesk.recovered)say('Your last safe copy was restored.',5);
 else if(s&&airborneShoal){
    if(!inWingRelay()&&!sendingReply()&&paperBird.flight.age>=riseSpan)say(paperBird.flight.walk?'Back on the wing.':'Back at the helm.',2.46);
 }else if(s&&!nearLaunch())say((s.day===DAY.key?'Welcome back to ':'A new wind at ')+niceRegion()+'.',3);
}
function pause(name='atlas'){
 if(mode!=='play')return;
 if(trip.noon){pauseNoon();return;}
 if(inMinuteFight()){minuteFightBill();return;}
 if(passage){pauseCall();return;}
 showKeys();
 pausedAt=performance.now();saveRun();switchTo('pause');if(AC)AC.suspend();
 const trial=trip.trial>=0,adv=isAdventure();
 show('companyGate',adv);show('carbonGate',adv);show('folioJournal',adv&&!trial&&!paperBird.borrowed&&!airborneShoal);
 if(adv){$('carbonGate').disabled=!!quireStopReason();$('carbonGate').title=quireStopReason()||'Call your party here (H)';}
 setText('pauseTitle',adv?'Courier’s journal':trial?'Trial paused':'Daily ascent  ·  '+fmtTime(clock));
 setText('home',adv?(lastSaved?'Save & quit':'Return to title'):trial?'Leave trial':'Leave race');
 setText('restart',adv?'Start over':trial?'Retry trial':'Restart race');
 if(isHeronZone())setText('pauseTitle',unsent.crossing?.isle?'A Bell for Three':unsent.crossing?.boat?'The Night Boat':airborneShoal?'Over Mount Quire':'The Unsent');
 if(solarPractice()){
    setText('pauseTitle','The Sun Road  ·  Free flight');
    setText('home','Leave flight');setText('restart',roadBookmarks()?'Restart practice':'Fly again');
 }
 const free=trip.kind==='wingbeat';
 if(free){
    setText('pauseTitle','Beat the wings  ·  Free flight');
    setText('home','Leave flight');setText('restart','Fly again');
 }
 show('endVisit',paperBird.borrowed&&!free);show('restart',free||!paperBird.borrowed&&!airborneShoal);
 show('again',adv&&!!STAT.done&&!paperBird.borrowed&&!airborneShoal);show('replay',adv&&festivalReady()&&!paperBird.borrowed&&!airborneShoal);
 openJournal(trial?'settings':isHeronZone()&&name==='atlas'?'wingPage':name);$('resume').focus({preventScroll:true});
}
function resume(){
 if(!['pause','course','lastNote','end','photo','noon'].includes(mode))return;
 const turn=mode==='pause'&&hourDesk.guide&&trip.focus==='oriel';hourDesk.guide=false;
 switchTo('play');if(AC)AC.resume();grabMouse();
 if(turn)faceMarker(noonDial);
}
function selectTrial(n){
 if(isAdventure())saveRun();
 resetRun();freshJournal();prepareTrial(n);prepScene();
 switchTo('course');moveCamera(1);draw(.016);
 const t=TRIALS[n];
 setText('courseStamp',t.fold?'Facing Pages  ·  '+(n-2)+' of 3':'Courier trial  ·  '+(n+1)+' of 3');setText('courseName',t.name);
 setText('courseRule',t.rule);setText('raceOn','Start trial');show('nextLeaf',false);$('raceOn').focus();
}
onGate=n=>{sfx('pick');puff(P.x,P.y+1.2,P.z,17,'star');};
onFinishTrial=ok=>{
 if(ok){sfx('letter');saveStamp(trip.trial);}
 else sfx('fold');
 switchTo('course');
 const t=TRIALS[trip.trial];
 setText('courseStamp',ok?'Stamp earned  ·  '+fmtTime(clock):'Try again  ·  '+trip.gate+' of '+t.gates.length);
 setText('courseName',ok?t.name+' complete':'A missed fold');
 const next=ok&&t.fold&&trip.trial+1<TRIALS.length;
 const prize=ok&&t.fold&&facingPrize(saved()?.book);
 setText('courseRule',ok?prize?'The twin arches are on your glider. Open Facing Pages on the map to send blue to the Sky Post.':
   'Your stamp is in the journal. The island is just as you left it.':trip.slip?.wrong||t.rule);
 show('nextLeaf',!!next);
 setText('raceOn',ok&&t.fold?(t.fold==='spark'?'Throw again':'Fly again'):'Retry');
 (next?$('nextLeaf'):ok?$('backFromRace'):$('raceOn')).focus();
};
function leaveTrial(){if(inMinuteFight())minuteFightLeave();else begin(true);}
let lampMemory=false;
function startFilm(name,remember=false){
 lampMemory=remember&&name==='ignite';
 filmT=0;filmStart=dayT;filmMusic=false;pendingFestival=0;
 if(name==='festival'){
   mapHeavens();findPortrait();
   const nearestHome=MAIL.reduce((a,b)=>distanceTo(P,a)<distanceTo(P,b)?a:b);
   if(distanceTo(P,nearestHome)<22)setDoorstep(nearestHome);else doorstep=LAMP;
 }
 switchTo(name);
 if(name==='ignite')$('captions').classList.toggle('stairEnd',!!(isAdventure()&&summitReturn(journal)));
 $('captions').textContent='';$('captions').style.opacity=0;
 if(AC)AC.resume();
 if(name!=='delivery')sfx('lamp');
}
onLamp=()=>{
 if(mode==='postcard'||inMinuteFight()||solarPractice())return;
 freezePostcard();
 if(isAdventure()){
  trip.focus=STAT.found.find(inBag)||MAIL.find(m=>!completed(m.id))?.id||'none';
  saveRun();
 }else{
   const before=store.get(BEST_KEY)||{},best=before[DAY.key];
   const after=recordBest(before,DAY.key,STAT.done);store.set(BEST_KEY,after);
   recordMessage=best&&best<=STAT.done?'Your best for this day is '+fmtTime(best)+'.':best?'A new personal best.':'Your first finish for this day.';
 }
 puff(LAMP.x,LAMP.y+2,LAMP.z,65,'ember');puff(LAMP.x,LAMP.y+3,LAMP.z,37,'star');
 startFilm('ignite');
};
function filmBeat(dt){
 if(mode==='delivery')return deliveryFrame(dt);
 const before=filmT;
 filmT+=dt;
 const fest=mode==='festival';
 const reply=!fest&&isAdventure()&&summitReturn(journal);
 if(reply&&!CALM)stairChime(before,filmT,journal.wick?.fall?.side||1,reply);
 if(!fest&&isAdventure()&&journal.wick?.fall&&!CALM)summitAnswer(before,filmT,journal.wick.fall);
 if(!filmMusic&&filmT>.75){filmMusic=true;if(fest)ensemble(true);else playPhrase(true);}
 if(filmT>(fest?CALM?17.4:21.8:reply?summitLast:8.9)){finishFilm();return;}
 const missing=6-STAT.delivered.length;
 const hooks=missing===6?'The keeper took the fire down to six homes.':missing===0?'Six homes have answered. One letter remains.':missing===1?'A single empty hook sways in the rafters.':'The keeper’s fire still waits in '+['','one','two','three','four','five'][missing]+' homes.';
 const beats=fest?
   [[0,3.55,'One light for every house.'],[3.65,8.4,'The island has a letter for you.'],[8.8,13.6,'Look at the line the lanterns make.'],[14,18.35,'Every turn. Every fall. Every flight.'],[18.56,21.7,'For Tuck, at the end of the road.']]:
   isAdventure()?summitWords(journal.wick?.fall,missing,hooks):
      [[0,3.72,'The lamp is lit.'],[3.8,8.84,recordMessage]];
 if(reply)beats.push(...summitPromise(CALM));
 const cue=beats.find(([a,b])=>filmT>=a&&filmT<b);
 setText('captions',cue?cue[2]:'');$('captions').style.opacity=cue?Math.min(ss(0,.45,filmT-cue[0]),ss(0,.42,cue[1]-filmT)):0;
 cinemaCamera();draw(dt);
}
function finishFilm(){
 if(mode==='dispatch'){finishDispatch();return;}
 if(mode==='delivery'){
   foldProgress(waking,1);waking=null;saveRun();
   if(festivalReady()&&!journal.seen){startFilm('festival');return;}
   $('note').classList.remove('on');noteT=0;switchTo('play');moveCamera(1);
   if(everLocked&&!locked)dragLook=true;
   return;
 }
 if(mode==='ignite'&&lampMemory){
   lampMemory=false;
   switchTo('play');moveCamera(1);draw(0);guidance(0);
   if(everLocked&&!locked)dragLook=true;
   canvas.focus({preventScroll:true});return;
 }
 if(mode==='ignite')return showEnd();
 if(mode!=='festival')return;
 journal.seen=true;saveRun();switchTo('lastNote');
 $('sixSeals').innerHTML=MAIL.map(wax).join('');$('afterWatch').focus();
}
function showEnd(instant=false){
 if(!journal.summit)return;
 switchTo('end');if(AC)AC.resume();
 const card=journal.summit,adv=isAdventure();
 $('end').scrollTop=0;show('watchRoute',STAT.track.length>1&&!!readTrace(STAT.track));mapT=instant===true||CALM?1:0;drawBigMap($('big'),mapT);
 const ways=Object.entries(STAT.up).sort((a,b)=>b[1]-a[1]),top=Math.max(1,ways[0][1]);
 const col={silk:MODE.k.c,foot:MODE.r.c,climb:MODE.c.c,hot:MODE.h.c,wind:MODE.g.c,lantern:MODE.l.c};
 const nm={silk:'Kite',foot:'On foot',climb:'Climbing',hot:'Hot air',wind:'Wind',lantern:'Lantern'};
 setText('stamp',(adv?'Mount Quire':'Daily ascent')+'  ·  '+card.day.label);
 setText('took',`${fmtTime(card.time)}   ·   ${Math.round(ways.reduce((s,e)=>s+e[1],0))} m gained   ·   ${card.found.length}/6 letters`);
 setText('endNote',adv?'Your letter was blank when you set out. This is what it says now.':recordMessage);
 $('ways').innerHTML=ways.map(([k,v])=>`<div><span>${nm[k]}</span><div><i style="width:${(v/top*100).toFixed(1)}%;background:${col[k]}"></i></div><span>${Math.round(v)} m</span></div>`).join('');
 $('sum').value=card.summary;show('sum',false);setText('copy','Copy summary');
 setText('stay',!adv?'Race again':festivalReady()&&!journal.seen?'Open the last letter':'Keep exploring');
 show('wickEnd',adv&&(!festivalReady()||journal.seen)&&!isHeronZone());
 if(!$('wickEnd').hidden)$('wickEnd').lastElementChild.textContent=wickLive().ready?'Fly the light home':'Read the clerk’s letter';
 show('roofEnd',adv&&(!festivalReady()||journal.seen)&&roofLight()&&northFree()&&horiz(P,roofLamp)<21.83);
 if(!$('roofEnd').hidden)setText('roofEnd','Find Edda · '+roofStop(roofNext('lamp')).name);
 show('openSeaChart',adv&&(!festivalReady()||journal.seen));
 $('stay').focus({preventScroll:true});
}
function backToIsland(){
 if(!isAdventure())return begin(false,'daily');
 if(festivalReady()&&!journal.seen){startFilm('festival');return;}
 afterDark=20;resetGuidance();resume();
 if(!journal.seen&&STAT.done)say(key('Press M to trace the keeper’s six letters.','Open the map to trace the keeper’s six letters.'),5);
}
function enterPhoto(){
 const album=mode==='callCard'&&onRoofs()&&passage.card==='paused';
 if(!isAdventure()&&!noonPractice()&&!solarPractice()||!album&&!['play','pause'].includes(mode))return;
 photoOrigin=mode;photoCam={...CAM};
 if(airborneShoal){
   const yaw=birdYaw(paperBird.flight);
   Object.assign(CAM,{yaw:yaw+2.39,pitch:-.312,want:153,dist:153});
 }
 if(onLibrary()){
   const yaw=passage.body.yaw;
   Object.assign(CAM,{yaw:yaw+1.892,pitch:-.21,want:107,dist:107});
 }
 if(onRoofs()){
   const p=passage,side=Math.sign(p.chart.sway);
   const group=p.tick>roofMount*.45&&p.launch<roofLand*.55;
   const want=group?99:9.6;
   const yaw=group?p.body.yaw+side*1.273:P.yaw+side*.774;
   Object.assign(CAM,{yaw,pitch:group?-.274:-.411,want,dist:want});
 }
 switchTo('photo');if(AC)AC.suspend();
}
function exitPhoto(){
 if(mode!=='photo')return;
 closeWindStudy();Object.assign(CAM,photoCam);
 if(photoOrigin==='callCard'&&onRoofs()){callPage('paused');callFrame(.001);$('roofPhoto').focus();return;}
 if(photoOrigin==='pause'){switchTo('pause');$('photo').focus();}
 else resume();
}
function savePhoto(){
 renderWorld();
 const url=canvas.toDataURL('image/png');
 $('imageCard').src=url;$('imageView').showModal();
 const a=document.createElement('a');a.href=url;a.download='Deckle-'+DAY.key+'-photo.png';
 document.body.append(a);a.click();a.remove();
}
$('begin').onclick=()=>begin(!!saved());
$('resume').onclick=resume;$('menu').onclick=()=>duel?pauseDuel():pause('settings');$('mapButton').onclick=()=>pause();
$('again').onclick=showEnd;$('replay').onclick=()=>startFilm('festival');
$('openSeaChart').onclick=()=>{
 if(!tideOpen()||mode!=='end')return;
 afterDark=20;resetGuidance();switchTo('play');pause('atlas');selectLayer('sea');
};
$('stay').onclick=backToIsland;$('afterWatch').onclick=backToIsland;$('redo').onclick=goHome;
$('home').onclick=()=>trip.trial>=0?leaveTrial():goHome();
$('restart').onclick=()=>solarPractice()?startRoad():trip.kind==='wingbeat'?startWingbeat():isAdventure()?( $('restartAsk').showModal(),$('cancelNew').focus() ):trip.trial>=0?selectTrial(trip.trial):begin(false,'daily');
$('cancelNew').onclick=()=>$('restartAsk').close();
$('confirmNew').onclick=()=>{$('restartAsk').close();begin(false);};
$('mute').onclick=$('titleSound').onclick=toggleAudio;
$('look').oninput=e=>{lookSpeed=+e.target.value;store.set('deckle-look',lookSpeed);};
$('marbleToggle').onclick=()=>{
 flyMarble=!flyMarble;store.set('deckle-marble',flyMarble);koiOption();
 if(mode==='pause')draw(0);
};
$('aurora').onclick=()=>{
   if(!ringing('hush')||!tideOpen())return;
   journal.sea.aurora=!journal.sea.aurora;syncOptions();saveRun();
   if(mode==='pause')draw(0);
};
$('islandCoat').onchange=()=>{
 hillClassic=$('islandCoat').value==='plain';
 store.set('deckle-coat',hillClassic?'plain':'gilt');
 if(mode==='pause')draw(0);
};
$('motion').onclick=()=>{
 CALM=!CALM;store.set('deckle-calm',CALM);
 const q=unsent.crossing;
 if(q?.isle){
    const s=q.isle;
    q.calm=CALM;
    if(CALM){
       if(s.drop)s.drop=1;
       if(s.reel)s.reel=1;
       if(s.sail)s.sail=sableSky-1;
    }
 }
 syncOptions();
};
$('touchToggle').onclick=()=>{
 keyboardHints=false;
 if(padUI)controller.touch=!controller.touch;else setTouch(!touchUI);
 store.set('deckle-touch',padUI?controller.touch:touchUI);syncOptions();
};
$('photo').onclick=enterPhoto;$('exitPhoto').onclick=exitPhoto;$('capturePhoto').onclick=savePhoto;
$('skipScene').onclick=()=>sendingReply()?finishReply():airborneShoal?skipWingRise():finishFilm();$('savemap').onclick=exportCard;$('copy').onclick=copySummary;
$('watchRoute').onclick=beginRouteFilm;$('postReturn').onclick=endRouteFilm;
$('roll').onclick=toggleReel;$('seek').oninput=e=>seekRoute(+e.target.value/1000);
$('imageClose').onclick=()=>$('imageView').close();
$('nextLeaf').onclick=()=>{if(inMinuteFight()){minuteFight(minuteTicket);return;}if(trip.result&&facingTrial()&&trip.trial+1<TRIALS.length)selectTrial(trip.trial+1);};
$('raceOn').onclick=()=>{
 if(inMinuteFight()){
    if(minuteTicket.over)minuteFight(minuteTicket);
    else{startSound();resume();}
    return;
 }
 if(trip.result!==null)selectTrial(trip.trial);
 trip.armed=true;resume();
};
$('backFromRace').onclick=$('trialStop').onclick=leaveTrial;
function turnGuide(open){
 show('steps',!open);show('fieldControls',open);setText('turnGuide',open?'Back to first flight':'All controls');
 $('turnGuide').setAttribute('aria-expanded',String(open));
 $('info').scrollTop=0;setText('primerTitle',open?'Controls':'How to play');
}
$('turnGuide').onclick=()=>turnGuide($('fieldControls').hidden);
$('guide').onclick=()=>{
 const resume=!!saved();
 $('info').classList.add('illustrated');$('info').setAttribute('aria-label','Field guide');
 turnGuide(false);show('how',true);show('racing',false);
 show('guideSky',!resume&&!CALM);showKeys();
 show('importOld',!resume&&!!legacyAdventure());
 setText('goInfo',resume?'Continue adventure':'Start adventure');
 $('info').showModal();$('info').scrollTop=0;
};
$('daily').onclick=()=>{$('info').classList.remove('illustrated');$('info').setAttribute('aria-label','Daily ascent');refreshTitle();show('how',false);show('importOld',false);show('racing',true);setText('goInfo','Start race');$('info').showModal();};
$('importOld').onclick=()=>{$('info').close();begin(true,'adventure',true);};
$('closeInfo').onclick=()=>$('info').close();
$('goInfo').onclick=()=>{$('info').close();if(!$('racing').hidden)begin(false,'daily');else begin(!!saved());};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();if(TOUCHY&&Math.min(innerWidth,innerHeight)<600&&canTurnScreen())await turnScreen();}}catch{show('fullscreen',false);}};
if(!document.fullscreenEnabled)show('fullscreen',false);
setInterval(()=>{if(mode==='title'&&DAY.key!==today().key)refreshTitle();},15000);
addEventListener('pagehide',()=>{if(isAdventure()&&mode!=='title')saveRun();});
