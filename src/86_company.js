/* This scene never resets the island simulation. Opening it from the
   journal parks the walk, including a skiff or a flight, at that tick. */
let companyDesk=null;
const crewQuality=()=>Q.preferred==='speed'||Q.far<.66?0:Q.small||Q.far<.847?1:2;
function crewMatchQuality(v,level){
 if(!v)return;
 v.level=level;
 if(v.coast)return;
 v.sun.castShadow=level>0;
 if(!level)return;
 const tile=level===2?2048:1024;
 const shadow=v.sun.shadow;
 if(shadow.mapSize.x===tile)return;
 shadow.mapSize.set(tile,tile);
 if(shadow.map){shadow.map.dispose();shadow.map=null;}
}
function crewStore(d,passive=false){
 if(d.post)return false;
 if(d.crane)return crewKeepRecord(d,store,passive);
 if(d.q?.foldTrial)return crewBenchBank(d,passive)||crewKeepRecord(d,store,passive);
 if(d.q?.pod)d.q.pod.save=false;
 if(d.q?.pleat)d.q.pleat.save=false;
 if(d.q?.port)crewPortSave(d.q);
 if(d.q?.carbon){crewCarbonSave(d.q);saveRun();}
 return crewKeepRecord(d,store,passive);
}
function openCompany(deep=false,boarding=false){
 if(companyDesk||!['title','pause'].includes(mode)&&!(boarding&&mode==='play')||mode!=='title'&&!isAdventure())return;
 const raw=store.get(CREW_BOOK_KEY),b=crewReadRecord(raw);
 const field=crewCourt(23.7),view=boarding==='island'?null:crewStage(field,crewQuality()),origin=mode;
 if(!deep)startSound();
 const d=companyDesk={book:b,bookPrint:JSON.stringify(raw),view,origin,field,cover:crewNew({field,book:b}),q:null,part:'',age:0,
    page:Math.min(crewReachPage(b),7),card:crewActorRole(b.hand,b.front),trialArms:[...b.arms,...b.otherArms],trialHand:b.hand,trialFront:b.front,chosen:crewRoleArm(b,crewActorRole(b.hand,b.front)),
    trial:false,moves:false,roll:0,manual:0,prev:'',suspended:false,reading:0,introTime:0,
    controls:crewHandle(),dirty:true,carry:0,cut:0,deep,rumble:0,overlay:null,audio:null};
 switchTo('company');
 if(view)view.eye=crewLens(crewLead(d.cover));
 crewInstallHUD(d);
 if(!boarding){
    crewChange(d,'hub');
    if(!deep)crewChime('port');
 }
 return d;
}
function leaveCompany(){
 if(companyDesk?.post)return crewLastLeave(companyDesk);
 if(companyDesk?.crane)return crewAlbaExit(companyDesk);
 if(companyDesk?.q?.carbon){crewCarbonHome(companyDesk);return;}
 const d=companyDesk;
 if(!d||mode!=='company')return;
 crewSilence(d);
 crewDropHands(d);
 if(d.q?.port||d.q?.pleat)crewStore(d,true);
 crewEndFitting(d);
 if(d.workbench)crewGliderLeave(d);
 crewCloseStage(d.view);
 $('crPage').replaceChildren();$('crSquad').replaceChildren();$('crActions').replaceChildren();
 $('crInk').width=1;$('crInk').height=1;
 document.body.classList.remove('crBattle');
 if(location.hash==='#press'||location.hash==='#folds'||location.hash==='#bellwater'||location.hash==='#thread'||location.hash==='#pleat'||location.hash==='#skylark'||location.hash==='#sound'){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 companyDesk=null;switchTo(d.origin);
 if(d.origin==='play'){
    journal.ferry.away=false;clearHands();resetGuidance();
    saveRun();AC?.resume();moveCamera(.016);draw(0);
    sayLast='return';say(d.returnNote||'Flyleaf Beach  ·  Marigold is moored here.',3.4);
    guidance(.016);
 }else if(d.origin==='pause'){
    draw(0);AC?.suspend();$('companyGate').focus({preventScroll:true});
 }else{
    coverCamera(titleT);draw(0);refreshTitle();
    if(padUI)$('companyDoor').focus({preventScroll:true});
 }
}
function crewChange(d,part,focus=''){
 if(d.q?.thread&&d.part!==part&&d.audio?.take!==undefined)crewSilence(d);
 if(d.part!==part){
    if(d.part==='gliders')crewGliderLeave(d);
    if(d.part==='vigilfilm'&&d.audio)crewSilence(d);
    crewDropHands(d);
    d.entrance=null;d.part=part;d.dirty=true;
 }
 const play=part==='play',menu=$('crPage'),root=$('company');
 const view={airmail:crewAirSheet,thread:crewThreadCard,threadkeys:crewThreadKeys,antlers:crewSaddleCard,ridingarts:crewSaddleArsenal,hub:crewHubCard,wardrobe:crewRosterCard,pages:crewPagesCard,guide:crewGuideCard,
    practice:crewPracticeCard,options:crewSettingsCard,intro:crewIntroCard,rest:crewRestCard,result:crewResultCard,mail:crewMailCard,voyage:crewVoyageCard,atlas:crewAtlasCard};
 if(part==='fold')view.fold=crewFoldCard;
 if(part==='gliders')view.gliders=crewGliderCard;
 if(part==='ninth')view.ninth=crewNinthCard;
 root.dataset.part=part;
 root.classList.toggle('crAtBench',!!d.q?.foldTrial);
 const thread=!!d.q?.thread;
 root.classList.toggle('crThread',thread);
 root.classList.toggle('crLocal',!!d.q?.thread?.person);
 if(thread)Object.assign(view,{intro:crewThreadIntro,rest:crewThreadRest,result:crewThreadResult});
 if(thread&&part==='outro'&&d.q.outcome==='won')view.outro=crewThreadCurtain;
 const shore=!!d.q?.carbon;
 if(d.q?.pod)view.rest=crewSoundPause;
 if(d.q?.pleat)view.rest=crewPleatPause;
 root.classList.toggle('crPleat',!!d.q?.pleat);
 if(shore)Object.assign(view,{rest:crewCarbonRest,mail:crewCarbonCard,atlas:crewCarbonChart});
 if(d.q?.vigil)Object.assign(view,{vigilfilm:crewWatchCard,crane:crewVigilCard,rainhelp:crewVigilGuide,rest:crewVigilRest,result:crewVigilResult});
 else if(d.crane)Object.assign(view,{vigilfilm:crewWatchCard,crane:crewAlbaCard,rainhelp:crewAlbaHelpCard,rest:crewAlbaRest,result:crewAlbaResult});
 root.classList.toggle('crCity',!!d.q?.port||shore||!!d.q?.pleat);
 root.classList.toggle('crOversea',!!d.q?.pod);
 root.classList.toggle('crIsland',shore);
 root.classList.toggle('crOnHold',!!d.suspended);
 root.classList.toggle('crTouch',touchUI&&!padUI);
 root.classList.toggle('crPad',padUI);
 root.style.setProperty('--cut','0');
 const old=menu.scrollTop;
 const previous=menu.querySelector('.crFolio')?.scrollTop||0;
 const frame=menu.querySelector('.crLeaf')?.scrollTop||0;
 show('crPage',!!view[part]);show('crArea',play);show('crInk',play||part==='outro'&&!thread);
 if(play){
    menu.replaceChildren();
    d.carry=0;
    crewControlStyle();
    canvas.focus({preventScroll:true});
    return;
 }
 if(!view[part])return;
 menu.innerHTML=view[part](d);
 if(part==='atlas')(shore?crewCarbonDraw:crewMapDraw)(d);
 if(part!=='rest')$('crLive').textContent='';
 if(focus){
    menu.scrollTop=old;
    if(menu.querySelector('.crFolio'))menu.querySelector('.crFolio').scrollTop=previous;
    if(menu.querySelector('.crLeaf'))menu.querySelector('.crLeaf').scrollTop=frame;
 }
 const select=focus||({hub:'city',rest:'resume',intro:'read',mail:'forward'})[part]||'';
 const focusable=select?menu.querySelector('[data-cr="'+select+'"]:enabled'):null;
 const node=focusable||menu.querySelector('.crMain:enabled,.crSelected:enabled')||menu.querySelector('button:enabled');
 if(node){
    node.focus({preventScroll:true});
    if(padUI)padFocus(node);
 }
}
function crewExitBout(d,dest='hub',ride=false){
 if(d.q?.thread){crewThreadLeave(d);return;}
 if(d.hartTrip){crewBackToTrail(d,ride);return;}
 if(d.q?.playlist?.type==='endless'&&!d.q.outcome){
    d.q.outcome='retired';crewScoreBook(d.book,d.q);
 }
 crewStore(d);crewSilence(d);
 if(d.q?.port)crewTakeStage(d,d.field);
 d.returnCity=false;d.suspended=false;d.q=null;d.reading=0;
 d.view.cam.clearViewOffset();
 d.view.eye=crewLens(crewLead(d.cover));
 d.page=Math.min(7,crewReachPage(d.book));
 d.last=0;d.trial=false;
 crewChange(d,dest);
}
function crewEnterFight(d,type,id,again=false){
 const info=crewBoutInfo(type,id,today().key);
 if(type==='page'&&id>crewReachPage(d.book))return;
 if((d.q?.port||d.q?.carbon)&&(type!=='hart'||!crewLeaveTrail(d)))return;
 startSound();crewSilence(d);
 d.suspended=false;d.trial=type==='lab';
 d.last=0;d.finished=0;d.audio=null;d.soundSerial=0;d.carry=0;d.reading=0;d.introTime=0;
 crewMatchQuality(d.view,crewQuality());
 const q=d.q=crewSeries(d.book,info,{field:d.field,arms:d.trialArms.slice(0,4),otherArms:d.trialArms.slice(4),
    ...(d.trial?{hand:d.trialHand,front:d.trialFront}:d.hartTrip?{hand:d.hartTrip.hand,front:d.hartTrip.front}:{})});
 crewReadyPortrait(d);
 crewResetHUD(d);
 const read=!again&&(type==='hart'||type==='page'&&!CALM&&!(d.book.seen&1<<id));
 crewChange(d,read?'intro':'play');
 crewChime('start');
}
function crewReadNext(d,skip=false){
 if(!d||d.part!=='intro')return;
 d.introTime=0;
 if(d.q?.thread){crewThreadForward(d,skip);return;}
 if(d.q?.hart){
    if(!skip&&++d.reading<crewHartScript(d.q).length){
       crewChange(d,'intro');crewChime('port');return;
    }
    crewReadyPortrait(d);
    crewChange(d,d.q.outcome?'result':'play');
    return;
 }
 if(!skip&&d.reading++===0){crewChange(d,'intro');return;}
 crewReadyPortrait(d);
 crewChange(d,'play');
}
function crewRest(d=companyDesk,passive=false){
 if(d?.post)return crewLastPause(d);
 if(!d||d.part!=='play'||!d.q||d.q.outcome)return;
 if(d.q.foldTrial?.done){
    d.q.outcome='won';
    crewBenchFinish(d);return;
 }
 d.suspended=true;
 if(d.q.port||d.q.carbon||d.q.pod||d.q.pleat)crewStore(d,passive);
 crewSilence(d);
 crewChange(d,d.q.foldTrial?'fold':'rest');
}
function crewUnpause(d){
 if(!d.q||!d.suspended)return;
 d.suspended=false;d.retreat=false;
 if(!muted)startSound();
 crewMatchQuality(d.view,crewQuality());
 crewChange(d,'play');
}
function crewBackground(){
 const d=companyDesk;
 if(!d)return;
 if(d.post){crewLastPause(d,true);return;}
 crewDropHands(d);
 if(d.part==='play')crewRest(d,true);
 if(d.part==='ninth')crewNinthHold(d,true);
 crewSilence(d);
}
function crewRestore(){
 const d=companyDesk;
 if(!d)return;
 d.dirty=true;
}
function crewMenuBack(d=companyDesk){
 if(d?.post)return crewLastBack(d);
 if(d?.crane)return crewAlbaBack(d);
 if(!d)return;
 switch(d.part){
    case 'hub':leaveCompany();return;
    case 'airmail':crewAirClose(d);return;
    case 'thread':crewThreadLeave(d);return;
    case 'threadkeys':crewChange(d,d.threadBack==='rest'?'rest':'thread','threadkeys');return;
    case 'outro':if(d.q?.thread)crewChange(d,'result');return;
    case 'intro':crewReadNext(d,true);return;
    case 'play':crewRest(d);return;
    case 'gliders':crewGliderBack(d);return;
    case 'ninth':crewNinthCommand(d,'back');return;
    case 'fold':if(d.q?.foldTrial)crewUnpause(d);else crewBenchLeave(d);return;
    case 'rest':crewUnpause(d);return;
    case 'ridingarts':crewChange(d,'antlers','ridingarts');return;
    case 'antlers':
       if(d.fromDock)crewUnpause(d);else crewChange(d,'rest','antlers');
       d.fromDock=false;return;
    case 'mail':if(d.q?.carbon)crewCarbonNext(d,true);else crewPortBack(d,true);return;
    case 'voyage':crewVoyageEnd(d);return;
    case 'atlas':crewAtlasBack(d);return;
    case 'result':crewExitBout(d);return;
    case 'guide':
    case 'options':crewChange(d,d.returnCity?'wardrobe':d.suspended?'rest':d.prev||'hub');return;
    case 'wardrobe':
       if(d.returnCity){crewEndFitting(d);crewChange(d,'rest');return;}
       crewChange(d,d.trial?'practice':'hub');return;
    case 'pages':
    case 'practice':crewChange(d,'hub');return;
 }
}
function crewControlStyle(){
 const d=companyDesk;if(!d||mode!=='company')return;
 $('company').classList.toggle('crTouch',touchUI&&!padUI);
 $('company').classList.toggle('crPad',padUI);
 if(d.overlay)d.overlay.hand='';
 if(d.post)crewLastLabels(d);
 if(d.part==='guide')crewChange(d,d.part,'guide-'+d.manual);
 if(d.part==='gliders')crewChange(d,d.part,'pattern-'+d.workbench.key);
}
function crewFinish(d){
 const q=d.q;
 if(q.recorded)return;
 crewScoreBook(d.book,q);
 crewStore(d);d.finished=0;d.suspended=false;
 if(q.hart&&q.outcome==='won'){
    d.reading=0;d.introTime=0;
    crewChange(d,'intro');
 }else crewChange(d,'outro');
 crewSilence(d);
 crewChime(q.outcome==='won'?'victory':'fall');
}
function crewFXTick(d,q,dt,aspect){
 const v=d.view;
 const walking=!!(q.carbon&&d.part==='play'&&!d.entrance&&!d.post?.play&&!q.alba&&!q.foldTrial);
 crewShowActors(v,q,{tandem:walking});
 if(d.retake?.q===q)crewAfterShow(v,d.retake);
 if(q.thread&&(d.part==='intro'||d.part==='outro'&&q.outcome==='won')){
    if(d.part==='outro')crewThreadCaption(d);

    crewThreadFoley(d,CALM||d.book.cinema===false);
    crewThreadFilm(d,v,q,aspect);return;
 }
 if(q.hart&&d.part==='intro'){
    crewHartFilm(d,v,q,aspect);
    return;
 }
 if(d.part==='intro')crewIntroView(d,v,q,aspect);
 else{
    if(d.entrance)crewOpenWarden(v,q,d.entrance,aspect);
    else crewFollow(v,q,dt,aspect,{cinema:d.book.cinema});
    if(d.part==='outro'){
       const t=ss(0,1.313,d.finished),a=crewLead(q);
       v.eye.cut=t*.651;
       if(!CALM){
          const focus=crewV(a.x,a.y+a.height*.707,a.z);
          v.cam.position.lerp(crewPoint(a,-1.686,1.014,2.61),t);
          v.cam.lookAt(focus);
          v.eye.converge=v.cam.position.distanceTo(focus);
          v.cam.updateMatrixWorld();
          crewSightline(v,q,a);
       }
    }
 }
 if(q.carbon){
    if(walking)crewOutingShow(v,q);
    crewCarbonView(v,q,dt);return;
 }
 crewFX(v,q);
 crewExpose(v,q,{fade:d.part==='outro'?ss(.796,1.55,d.finished)*.44:0});
}
function crewFrame(dt){
 const d=companyDesk;if(!d)return;
 const v=d.view,q=d.q,part=d.part;
 const w=Math.max(1,$('view').clientWidth),h=Math.max(1,$('view').clientHeight),aspect=w/h;
 const vertical=aspect<.813||w<664&&aspect<1.18||w<518;
 if(vertical!==d.vertical){d.vertical=vertical;$('company').classList.toggle('crVertical',vertical);d.dirty=true;}
 if(d.pw!==w||d.ph!==h){d.pw=w;d.ph=h;d.dirty=true;}
 d.age+=dt;
 if(Q.preferred==='auto'&&v.level!==crewQuality())crewMatchQuality(v,crewQuality());
 if(d.post){crewLastFrame(d,dt,aspect);return;}
 if(d.crane){crewAlbaChapter(d,dt,aspect);return;}
 if(part==='play'){
    crewDriveClock(d,q,dt,q.carbon?crewTandemTempo(d,q,CALM,dt):1);
    if(q.transfer){crewSoundTransfer(d);return;}
    if(q.pleatSwitch)crewPleatSwitch(d,q);
    crewAudioFrame(d,q);
    crewFXTick(d,q,dt,aspect);
    crewHUD(d,q,dt,aspect);
    if(q.foldTrial){
       if(q.foldTrial.done&&!q.foldTrial.settled)crewBenchBank(d);
       if(q.outcome)crewBenchFinish(d);
       return;
    }
    if(q.port?.save||q.carbon?.save||q.pod?.save||q.pleat?.save)crewStore(d);
    if(q.pleat?.workshop)crewGliderOpen(d,q.pleat.workshop,true);
    else if(q.airOrders&&q.plane){q.airOrders=false;if(q.pod)crewRest(d);else crewAirDesk(d,true);}
    else if((q.carbon||q.port)?.dialog?.kind==='fold')crewBenchOpen(d,(q.carbon||q.port).dialog.id);
    else if((q.carbon||q.port)?.dialog?.kind==='thread')crewOpenThread(d,true);
    else if((q.carbon||q.port)?.dialog?.kind==='antlers')crewOpenAntlers(d,true);
    else if(q.carbon?.dialog)crewCarbonRead(d);
    else if(q.port?.dialog)crewReadPort(d);
    else if(q.outcome)crewFinish(d);
 }else if(part==='gliders'){
    crewGliderFrame(d,aspect);
 }else if(part==='ninth'){
    crewNinthFrame(d,dt,aspect);
 }else if(part==='fold'){
    crewBenchFrame(d,aspect);
 }else if(d.airShow&&part==='airmail'){
    if(d.dirty||!CALM&&d.age-(d.last||0)>.034){
       crewLarkCover(d,aspect);d.dirty=false;d.last=d.age;
    }
 }else if(part==='voyage'){
    crewVoyageFrame(d,dt,aspect);
 }else if(part==='intro'){
    d.introTime+=dt;
    q.clock+=dt*120;
    crewFXTick(d,q,dt,aspect);
 }else if(part==='outro'){
    d.finished+=dt;
    crewFXTick(d,q,dt,aspect);
    if(d.finished>=(q.thread&&q.outcome==='won'?(CALM||d.book.cinema===false?3.317:9.631):CALM?.256:1.216))crewChange(d,'result');
 }else if(part==='mail'){
    d.introTime+=dt;
    if(q.carbon)crewCarbonFilm(d,q,dt,aspect);
    else if(!CALM||d.dirty){crewPortFrame(d,q,dt,aspect);d.dirty=false;}
 }else if(q?.thread&&['thread','threadkeys','options'].includes(part)&&!d.suspended){
    if(d.dirty||!CALM&&d.age-(d.last||0)>.034){
       crewThreadLobby(d,v,q,aspect);d.last=d.age;d.dirty=false;
    }
 }else if(d.returnCity&&part==='wardrobe'){
    crewLobbyParty(d,crewPortLaundry(d),aspect);
 }else if(d.suspended||part==='result'){
    if(part==='atlas'&&d.dirty)(q.carbon?crewCarbonDraw:crewMapDraw)(d);
    if(d.dirty){
       crewFXTick(d,q,0,aspect);
       d.dirty=false;
    }
 }else{
    if(!d.dirty&&d.age-(d.last||0)<(CALM?.09:.025))return;
    d.dirty=false;d.last=d.age;
    crewLobbyParty(d,v,aspect);
 }
}
function followCompanyLink(){
 if(mode==='title'&&(location.hash==='#crane'||location.hash==='#secondsky'||location.hash==='#iro'||location.hash==='#afterimage')){
    const d=openCompany(true,'island');
    if(d){
       crewAlbaOpen(d,'direct',location.hash==='#iro'||location.hash==='#afterimage');
       if(location.hash==='#secondsky')crewSkyScreen(d);
       if(location.hash==='#afterimage')crewMomentOpen(d);
    }
    return;
 }
 if(mode==='title'&&(location.hash==='#press'||location.hash==='#folds'||location.hash==='#bellwater'||location.hash==='#thread'||location.hash==='#pleat'||location.hash==='#skylark'||location.hash==='#sound')){
    const town=location.hash==='#bellwater';
    openCompany(true);
    if(location.hash==='#folds'&&companyDesk)crewEnterFight(companyDesk,'lab',CREW_FOLD_LESSON);
    else if(location.hash==='#pleat'&&companyDesk)crewPleatOpen(companyDesk);
    else if(town&&companyDesk)crewEnterPort(companyDesk);
    else if((location.hash==='#skylark'||location.hash==='#sound')&&companyDesk)crewAirDesk(companyDesk,false,location.hash==='#sound');
    else if(location.hash==='#thread'&&companyDesk)crewOpenThread(companyDesk);
 }
}
$('companyDoor').onclick=()=>openCompany();
$('companyGate').onclick=()=>openCompany();
