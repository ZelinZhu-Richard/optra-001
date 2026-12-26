/* A single adventure save holds both sides of the sheet. The world
   above stays at its last physics step while the dive is open. */
let diving=null;
function canGoBelow(){
 return canUseGifts()&&!duel&&!squallRun&&!passage&&!airborneShoal&&!paperBird.borrowed&&!diving&&
    (mode==='pause'||mode==='play');
}
function takeWater(d){
 if(pressedSea){
    stitchTrail(pressedSea,STAT.track);
    pressedSea.minnow.root.visible=true;
    return pressedSea;
 }
 const s=newWaterStudio(d);
 drawSeaBed(s);drawQuays(s);drawSeaGarden(s);drawMinnow(s);
 drawShoals(s);drawMetal(s);drawReverse(s,STAT.track);drawAirBelow(s);drawTypesetter(s);
 return pressedSea=s;
}
function openWaterSession(d){
 return {d,s:takeWater(d),part:'',back:'',page:'',origin:mode,first:!journal.deep,started:false,
    held:new Set(),shots:new Set(),stick:null,pointers:new Map(),drag:null,
    carry:0,elapsed:0,time:d.q.tick*DIVE_DT,mark:0,dirty:true,since:0,beat:0,soundAt:0,
    note:'',until:0,quick:'',goals:null,detail:0,cut:null,paused:false,
    aim:flatDiveAim(d.q.p),
    lensState:null,photo:null,fade:0,cues:null,activity:0,highlight:'',chartCache:null};
}
function saveWater(w,active=true){
 if(!w?.started||!isAdventure())return;
 w.since=0;
 journal.deep=bookmarkDeep(w.d,active);
 saveRun();
}
function inviteDive(load=false){
 if(!canGoBelow())return;
 const before=journal.deep;
 if(!load)saveRun();
 startSound();
 const d=openBookBelow(before,Number(DAY.key.replaceAll('-',''))&65535);
 spawnFry(d);
 const w=diving=openWaterSession(d);
 camera.clearViewOffset();switchTo('under');
 w.started=load&&!!before;
 waterLayer(w,w.started?'pause':'ready');
 belowFrame(0,true);
}
function diveOff(w){
 startSound();
 const was=w.first;
 if(!w.started&&!was)w.d.q.visits++;
 w.started=true;w.first=false;
 saveWater(w);canvas.focus({preventScroll:true});
 if(was)playDiveCut(w,'dawn');else waterLayer(w,'helm');
}
function emptyWaterHands(w){
 w.held.clear();w.shots.clear();w.drag=w.stick=null;w.pointers.clear();
 $('bathStick').firstElementChild.style.transform='';
 for(const el of $('bathTouch').querySelectorAll('.pressed'))el.classList.remove('pressed');
}
function waterLayer(w,part){
 if(w.part==='photo'&&part!=='photo')closeWetPhoto(w);
 emptyWaterHands(w);
 w.part=part;w.elapsed=w.carry=0;w.dirty=true;
 w.paused=['pause','chart','log','report','story'].includes(part);
 if(w.paused){pausedAt=performance.now();darkWater(0);}
 if(part==='helm')w.aim.idle=0;
 w.quick='';w.highlight='';pace.mode='';
 silenceWeather();
 if(AC){
    if(w.paused||part==='photo')AC.suspend();
    else if(!document.hidden)AC.resume();
 }
 waterPanels(w);
}
function surfaceAgain(w=diving,home=false){
 if(!w)return;
 saveWater(w,false);emptyWaterHands(w);silenceWeather();
 const goMap=!w.started&&w.origin==='pause';
 diving=null;
 if(AC)AC.resume();
 switchTo('play');camera.fov=CAM.fov;camera.updateProjectionMatrix();
 moveCamera(0);draw(0);
 if(home){goHome();return;}
 if(goMap){pause('atlas');return;}
 grabMouse();
 if(w.started&&w.d.q.clear)say('Bellstep  ·  '+(padUI?'B':touchUI?'Bell':'Q')+' on land, then jump on gold',5.4);
}
function pauseWater(){
 const w=diving;
 if(!w||!w.started||w.paused||w.part==='photo')return;
 w.back=w.part;w.backTime=w.elapsed;
 saveWater(w);waterLayer(w,'pause');
}
function waterContinue(w){
 const back=w.back==='cut'?'cut':'helm';
 waterLayer(w,back);
 if(back==='cut')w.elapsed=w.backTime;
 w.back='';w.backTime=0;
}
function waterChart(w){
 if(!w.started||w.part==='cut')return;
 saveWater(w);
 w.previous=w.part==='pause'?'pause':'helm';
 waterLayer(w,'chart');
}
function toLodge(w){
 const d=w.d,q=d.q;
 if(q.tow)cutCable(d);
 if(q.run)stopCourse(d);
 if(q.shell)departTypesetter(d);
 q.p=minnowBody();
 pointBelow(d,q.focus==='lodge'?aheadBelow(q):q.focus);
 w.aim.yaw=q.p.yaw;w.aim.pitch=w.aim.bank=0;
 w.back='';w.cut=null;w.fade=1;
 saveWater(w);waterLayer(w,'helm');
 floatNotice(w,'Flyleaf stair',2.5);
}
function floatNotice(w,line,seconds=2.62){
 w.note=line;w.until=w.time+seconds;
}
const lowerFilmClock=w=>w.back==='cut'?w.backTime:w.elapsed;
function paintBelow(w,t,plate=null){
 const {s,d}=w,q=d.q;
 s.u.uWakeGlass.value=w.cut?0:1;
 pivotMinnow(s,q,t);
 if(w.cut==='dawn'&&w.cues===1){
    const age=lowerFilmClock(w)-lowerFilms.dawn[0].span;
    s.minnow.pilot.head.rotation.y-=CALM?.76:ss(.36,1.5,age)*ss(3.34,2.26,age)*1.038;
 }
 inkUp(s,d,t);
 floatLetters(s,q,t,STAT.delivered);shineUnder(s,q,t);
 signedFlight(s,q,t,w.cut==='reply'?lowerFilmClock(w):null);
 paintFry(s,d);windMetal(s,d,t);stirAir(s,d,t);
 renderBasin(s,d,t,plate);
}
function belowFrame(dt,force=false){
 const w=diving;
 if(!w)return;
 const {d,s}=w;
 if(!force&&!w.dirty&&w.paused)return;
 w.dirty=false;
 if(!w.paused)w.elapsed+=dt;
 if(w.part==='helm'){
    w.carry+=dt;
    const h=waterControls(w);
    while(w.carry+1e-9>=DIVE_DT){
       w.carry-=DIVE_DT;
       soundingStep(d,h);w.time+=DIVE_DT;w.since+=DIVE_DT;
       h.ping=h.hook=h.dash=h.guide=false;
       w.shots.clear();
       if(d.id>w.mark)readDiveEvents(w);
       if(w.part!=='helm')break;
    }
    if(w.since>5.5)saveWater(w);
 }
 if(w.part==='cut')watchDiveCut(w,dt);
 if(w!==diving)return;
 if(w.part==='helm'||w.part==='ready'||w.part==='photo'||(force&&w.part!=='cut')||!w.lensState||w.paused){
    placeDiveLens(w,dt);
 }
 const offset=w.part==='ready'||w.cut?lowerFilmClock(w):0;
 if(w.part==='photo')exposeWetPhoto(w,force);
 else paintBelow(w,w.time+offset);
 if(w.part==='helm')diveDisplay(w);
 if(w.part==='helm'||w.part==='ready'||w.part==='cut')diveAudio(w,dt);
 if(w.part!=='cut'&&!w.paused){
    w.fade=Math.max(0,w.fade-dt*1.64);
    darkWater(w.fade);
 }
}
