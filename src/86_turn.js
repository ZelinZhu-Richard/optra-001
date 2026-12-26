/* The Endless Letter can be ridden on a loose sheet from the cover,
   or in the margin of the active adventure. The loose sheet never
   enters the adventure slot, including on a tab close during a race. */
const LOOSE_TURN='deckle-endless-v1';
let ribbonRide=null;
const onLoosePaper=()=>mode==='loop'&&ribbonRide?.home;
const turnToday=()=>Number(today().key.replaceAll('-',''))&65535;
const turnMenuPart=t=>['desk','pause','end','replace'].includes(t);
function openRibbon(shared=null,error=''){
 const home=mode==='title';
 if(!home&&!canGoBelow())return;
 if(!home)saveRun();
 const owner=home?{turn:checkTurns(store.get(LOOSE_TURN))}:journal;
 const live=turnSummary(owner.turn?.live);
 const seed=shared?.q.seed??turnToday(),level=shared?.q.level??live?.level??0;
 const r=ribbonRide={home,origin:mode,shared,owner,seed,level,showGhost:true,stage:takeLetterStage(),
    baseline:owner.turn?.live||null,conflict:false,
    held:new Set(),pointers:new Map(),stick:null,roll:false,drag:null,reading:false,
    run:null,q:twinPilot(seed,level),ghost:null,practice:false,watch:false,better:false,
    t:0,at:0,age:0,head:0,carry:0,save:0,startAt:0,pausedAt:0,dawn:CALM?4:0,fade:0,
    spin:0,tilt:.26,zoom:1,guide:true,part:'',back:'',help:'',error,dirty:true,
    lock:false,rate:1,chain:0,score:0,last:null,view:null,note:-1,stamp:-1};
 switchTo('loop');camera.clearViewOffset();
 turnScene(r,'desk');
 turnFrame(0,true);
}
function fileTurn(r){
 if(r.home){
    const mine=r.owner.turn,latest=checkTurns(store.get(LOOSE_TURN));
    const {slot,conflict}=joinTurnRecords(mine,latest,r.baseline);
    r.conflict=conflict;
    mine.best=slot.best;
    const saved=store.set(LOOSE_TURN,slot);
    if(!conflict)r.baseline=slot.live;
    if(twinDone(r.q)){
       if(r.better&&turnCode(r.run)!==slot.best[r.level])r.better=false;
       if(conflict){r.owner.turn=slot;r.baseline=slot.live;}
    }
    return saved&&(!conflict||twinDone(r.q));
 }
 saveRun();
 return lastSaved;
}
function tuckTurn(r){
 if(!r?.run||r.watch||r.practice||twinDone(r.run.q)||r.run.q.tick===0)return;
 const v=r.owner.turn||(r.owner.turn={best:[null,null]});
 v.live=turnCode(r.run);
 v.rival=r.shared&&r.ghost===r.shared?turnCode(r.ghost):null;
 r.save=0;r.stored=fileTurn(r);
}
function leaveTurn(r=ribbonRide){
 if(!r)return;
 tuckTurn(r);
 freeTurnHands(r);silenceWeather();
 if(AC&&!document.hidden)AC.resume();
 ribbonRide=null;
 if(r.home){
    if(location.hash==='#turn'||location.hash.startsWith('#turn=')){
       try{history.replaceState(null,'',location.pathname+location.search);}catch{}
    }
    switchTo('title');refreshTitle();
    if(!minuteReturn()&&padUI)padFocus($('turnDoor'));
    return;
 }
 renewMarble();switchTo('play');
 camera.fov=CAM.fov;camera.updateProjectionMatrix();moveCamera(0);draw(0);
 if(r.origin==='pause'&&(!r.run||!r.run.q.tick||r.watch)){
    pause('atlas');
    if(padUI)padFocus($('legend').querySelector('[data-turn]'));
 }else{
    grabMouse();
    if(hasMarble())say('Marble follows the edge of your letter. Jump and glide.',4.28);
 }
}
function turnScene(r,part){
 freeTurnHands(r);
 r.part=part;r.age=0;r.carry=0;r.dirty=true;pace.mode='';
 r.lock=false;r.help='';r.stamp=-1;
 const held=part==='pause'||part==='atlas'||part==='replace';
 if(held||part==='end')silenceWeather();
 if(AC){
    if(held)AC.suspend();
    else if(!document.hidden)AC.resume();
 }
 turnPanels(r);
}
function prepareTurn(r,kind,shared,course=r?.seed){
 if(!r||r!==ribbonRide)return;
 const watch=kind==='watch',live=kind==='resume',branch=kind==='practice';
 if(kind==='new'&&r.owner.turn?.live&&r.part!=='replace'){
    r.beforeReplace=r.part;r.requestedCourse=course;turnScene(r,'replace');return;
 }
 startSound();
 const run=shared||(live&&unpackTurn(r.owner.turn?.live))||openTurn(course,r.level);
 r.latest=null;r.watch=watch;r.practice=branch;r.run=run;r.level=run.q.level;
 r.seed=run.q.seed;r.head=watch?0:run.q.tick;r.q=watch?readTurn(run,0):run.q;
 r.rate=1;r.score=r.q.score;r.better=false;r.save=0;r.last=null;
 r.seenPairs=r.q.both;r.lastNote=-1;r.boosted=r.q.spent;r.bound=r.q.next;
 r.dry=0;r.cue='';r.beat=0;r.record=turnSummary(r.owner.turn?.best[r.level]);
 if(live&&r.owner.turn?.rival)r.shared=unpackTurn(r.owner.turn.rival);
 const opponent=r.shared?.q;
 r.ghost=watch||branch?null:opponent?.seed===r.seed&&opponent?.level===r.level?r.shared:
    r.record?.seed===r.seed?unpackTurn(r.owner.turn.best[r.level]):null;
 if(live||branch||CALM){turnScene(r,'fly');return;}
 r.startAt=r.dawn;r.at=r.t;
 if(r.part!=='desk')r.startAt=3;
 turnScene(r,'enter');
}
function completeTurn(r){
 if(!r.watch&&!r.practice){
    r.better=noteTurn(r.run,r.owner);r.stored=fileTurn(r);
 }
 r.at=r.t;
 if(CALM){turnScene(r,'end');return;}
 turnScene(r,'return');
}
function turnDesk(r){
 tuckTurn(r);
 r.run=null;r.watch=r.practice=false;
 r.q=twinPilot(r.seed,r.level);r.head=0;r.ghost=null;r.dawn=4;
 r.error='';turnScene(r,'desk');
}
function pauseTurn(){
 const r=ribbonRide;
 if(!r||!['fly','enter','return'].includes(r.part))return;
 r.frozenAt=motionSeconds(r);r.back=r.part;r.pausedAt=r.age;r.stopImage=r.view;r.wasHold=r.lock;
 tuckTurn(r);turnScene(r,'pause');
}
function continueTurn(r){
 const prev=r.back,age=r.pausedAt;
 turnScene(r,prev||'fly');r.age=age;r.lock=!!r.wasHold;
}
function skipTurnCut(r){
 if(r.part==='enter'){turnScene(r,'fly');return;}
 if(r.part==='return')turnScene(r,'end');
}
function takeTurn(r){
 if(!r?.watch)return;
 const a=forkTurn(r.run,r.q.tick);
 if(!a)return;
 prepareTurn(r,'practice',a);
}
function seekTurn(r,tick){
 if(!r?.watch)return;
 r.q=readTurn(r.run,tick);r.head=r.q.tick;r.carry=0;
 r.bound=r.q.next;r.score=r.q.score;r.boosted=r.q.spent;
 r.stamp=-1;r.dirty=true;r.last=null;r.beat=0;
}
function turnPhotoTable(r){
 if(!r||r.part==='atlas')return;
 tuckTurn(r);
 r.frozenAt=motionSeconds(r);r.fromAtlas=r.part;r.lastAge=r.age;r.savedHold=r.lock;
 r.spin=.17;r.zoom=1;r.tilt=.217;
 turnScene(r,'atlas');
}
function backFromTable(r){
 const prev=r.fromAtlas,age=r.lastAge,held=r.savedHold;
 turnScene(r,prev);r.age=age;r.lock=!!held;
}
addEventListener('pagehide',()=>{if(ribbonRide)tuckTurn(ribbonRide);});
$('turnDoor').onclick=()=>{startSound();openRibbon();};
