/* The practice print uses the real island, but never opens a save slot. */
function startRoad(link=false){
 if(mode!=='title'&&!(solarPractice()&&mode==='pause'))return;
 if(!link)startSound();
 openRoadPrint();
 if(!link)grabMouse();
}
function openRoadPrint(){
 if(solarPractice())leaveSunWeather();
 turnPage();visitRoad();prepScene();switchTo('play');
 CAM.idle=1;CAM.pitch=IN.pitch=.177;CAM.yaw=IN.cam=P.yaw;
 moveCamera(1);draw(0);solarHud();
}
function hourToRoad(){
 if(mode!=='noon'||hourDesk.page!=='result'||trip.noon?.scene!=='won')return;
 const loose=noonPractice();
 if(!loose&&(!isAdventure()||!journal.noon?.wins))return;
 hourDesk.guide=false;
 closeNoon('leave');startSound();
 if(loose){
    hourDesk.rival=null;
    if(/^#(?:noon|reprise(?:-[1-6])?)$/.test(location.hash)){
       try{history.replaceState(history.state,'',location.href.split('#')[0]+'#sunroad');}catch{}
    }
    openRoadPrint();grabMouse();
    return;
 }
 // A real victory keeps the courier exactly where the fight ended.
 // Only the map, the view and the choice of target change.
 const b=journal.road??=solarBook();
 b.shown=true;trip.focus=sunRoses[0].id;perchAtDial();
 CAM.yaw=P.yaw;CAM.pitch=-.126;CAM.want=CAM.dist=6.6;
 saveRun();resume();faceMarker(mapGoal());solarHud();
}
$('sunRoadDoor').onclick=()=>startRoad();

const solarHeld=new Set();
function holdSun(key){
 if(mode!=='play'||!solarGround()||!solarSafe()||freeMora()&&!nacreFight()||supperSitting())return;
 if(!solarHeld.size)IN.sunTap=1;
 solarHeld.add(key);IN.sunbow=1;
}
function releaseSun(key,cancel=false){
 if(!solarHeld.delete(key)||solarHeld.size)return;
 if(cancel)solarCancel();
 else IN.sunbow=0;
}
function clearSunHands(){
 solarHeld.clear();solarCancel();
}
const solarButton=$('pSolar');
solarButton.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 try{solarButton.setPointerCapture(e.pointerId);}catch{}
 e.preventDefault();holdSun('touch'+e.pointerId);
});
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 solarButton.addEventListener(name,e=>releaseSun('touch'+e.pointerId,name!=='pointerup'));
}
solarButton.addEventListener('click',e=>{
 if(e.detail===0&&mode==='play'&&solarSafe()&&solarGround())IN.sunTap=1;
});

const solarTally=$('solarStamps');
solarTally.innerHTML=sunRoses.map(q=>`<svg viewBox="-15 -15 30 30" aria-hidden="true">
 <path d="M0 -14 3.4 -8 10 -10 8 -3.4 14 0 8 3.4 10 10 3.4 8 0 14 -3.4 8 -10 10 -8 3.4 -14 0 -8 -3.4 -10 -10 -3.4 -8Z"/>
 <circle r="4.7"/><path class="solarTick" d="M-5 0-1 4 6 -4"/></svg>`).join('');
function hideSolarHud(){
 clearSolarOverlay();solarButton.hidden=true;show('callMora',false);
}
function clearSolarOverlay(){
 show('sunHud',false);
 document.body.classList.remove('sunFlying','sunLesson','highTask','inQuay','inTower','inMora','inNacre','moraFilm','onMora','moraPilot','atSupper','starDinner','supperStory');
}
const solarKeys=()=>padUI?[solarPractice()||inMora()||nightFlying()||nacreFight()||trip.high?.game?.kind===1?'RB':'RT + RB','A','Y']:touchUI?['Bow','Jump','Beat']:['U','Space','E'];
const solarTime=t=>t?(t/120).toFixed(2)+' s':'';
function solarRequest(r,book,b,keys){
 const [bow,jump]=keys,a=r?.arrows.at(-1);
 if(P.tired||P.stam<solarPrice+4)return ['','Rest on dry ground'];
 if(r?.held){
    if(sunPrint?.obstacle)return ['','Blocked  ·  Aim higher'];
    if(r.white)return [bow,'Release now'];
    return [bow,r.bow>.94?'Release to fire':'Release on white'];
 }
 if(a?.blocked&&a.age<1.8)return [bow,'A shorter current  ·  Aim higher'];
 if(P.state==='ground'||P.state==='air'){
    if(a&&!a.used&&a.age<solarLast-.5)return [jump,P.state==='air'?'Again to glide':'Press twice to glide'];
    if(solarPractice()&&!highFeet()&&horiz(P,noonDial)>12&&roadPage()){
       return [touchUI?'Map':padUI?'View':'M','Rejoin at a stamp'];
    }
    return [bow,book?.arrows?'Draw a new current':'Hold to draw the bow'];
 }
 if(r?.petal&&b){
    const i=b.target+1;
    if(solarTarget(solarOrigin())!==i)return [highGuideKey(),'Face the next flower'];
    return [bow,'Draw for flower '+(i+1)];
 }
 if(r?.queued)return [null,'Next shot ready'];
 if(r?.ride&&b?.target===6)return [null,'Through the last flower'];
 if(r?.ride&&b?.target>=0&&!b.taken)return [bow,'Draw again to fly through'];
 if(r?.ride)return [null,'Ride the current'];
 if(r?.order===7)return ['','Fly on'];
 if(a&&!a.used&&a.age<1.1)return [null,'Glide into the current'];
 return [bow,'Aim for a flower'];
}
function swiftGap(delta){
 return delta===0?'Even':solarTime(Math.abs(delta))+(delta<0?' ahead':' behind');
}
function swiftName(book){
 if(!book?.rival)return 'Sun Road  ·  Practice';
 const lag=swiftDelta(book);
 if(lag===null)return 'Silver swift  ·  '+solarTime(book.rival.end);
 return '✦ '+book.run.splits.length+'  ·  '+swiftGap(lag);
}
function solarHud(){
 document.body.classList.toggle('inNacre',mode==='play'&&!!nacreFight());
 const free=mode==='play'&&solarGround()&&!islandCompany;
 if(!free){
    if(solarHeld.size)clearSunHands();
    if(!$('sunHud').hidden||!solarButton.hidden||!$('callMora').hidden)hideSolarHud();
    return;
 }
 const r=trip.road,book=journal.road,b=solarCurrent(),lesson=solarPractice();
 const focus=trip.focus?.startsWith('sun-rose-')&&journal.road?.shown!==false;
 const near=highRegion();
 moraCallButton();
 const visible=!!(lesson||near||r?.held||r?.ride||r?.prize||r?.queued||r?.arrows.some(a=>!a.used)||focus&&solarSafe()&&distanceTo(P,mapGoal()||noonDial)<=solarRange);
 solarButton.hidden=!touchUI||!solarSafe();
 if(solarButton.hidden&&[...solarHeld].some(k=>k.startsWith('touch')))clearSunHands();
 if(!solarButton.hidden){
    solarButton.classList.toggle('white',!!r?.white);
    solarButton.classList.toggle('drawn',!!r?.held);
 }
 if(!visible){
    if(!$('sunHud').hidden)clearSolarOverlay();
    return;
 }
 if($('sunHud').hidden){
    show('sunHud',true);
    document.body.classList.add('sunFlying');
    document.body.classList.toggle('sunLesson',lesson);
 }
 if(freeMora()){roamHud(freeMora());return;}
 if(nightFlying()){nightHud(nightFlying());return;}
 const rival=lesson&&swiftBook()?.rival;
 const mask=book?.mask||0,stamp=r?.order?((1<<r.order)-1):rival?0:mask;
 const win=r?.prize>0&&r.completed&&!highFeet();
 const again=r?.flight&&r.order>0&&book?.time;
 setText('solarName',lesson?swiftName(swiftBook()):'The Sun Road');
 setText('solarTime',r?.order?solarTime(r.ticks):rival&&swiftBook().run?.end?solarTime(swiftBook().run.end):solarPop(stamp)+' / 7');
 solarTally.setAttribute('aria-label',solarPop(stamp)+' of seven flowers');
 for(const [i,m] of Array.from(solarTally.children).entries()){
    m.classList.toggle('bloom',!!(stamp&1<<i));
    m.classList.toggle('aiming',b?.target===i||r?.aim?.target===i);
 }
 show('solarWin',win);
 if(win){
    const gap=lesson&&r.order===7?swiftDelta():null;
    setText('solarLaurel',gap!==null?gap<0?'You beat the swift':gap===0?'Side by side':'The swift arrived first':
       r.record?'Best flight':r.order===7?'One unbroken flight':'All seven flowers');
    setText('solarBest',r.order===7?solarTime(r.finish):'The Sun Road');
    const map=touchUI?'Map':padUI?'View':'M';
    setText('solarStory',gap!==null?swiftGap(gap)+'  ·  '+map+' to race again':
       lesson&&r.record&&swiftBook()?.best?map+'  ·  Race your best on the map':
       r.bright===solarAll&&r.feathers===solarAll?'Seven white shots  ·  Seven wingbeats':
       r.bright===solarAll?'Seven white shots':again?'Best  ·  '+solarTime(book.time):'A letter is waiting above the clouds.');
 }
 const keys=solarKeys(),[key,call]=highHud(near,win,keys,r,b)||solarRequest(r,book,b,keys);
 show('solarHint',!win&&solarSafe());
 show('solarDraw',!!r?.held);
 $('solarDraw').classList.toggle('white',!!r?.white);
 if(r?.held){
    $('solarDraw').style.setProperty('--draw',Math.min(100,100*r.bow/1.18)+'%');
 }
 show('solarKey',!!key);
 if(key)setText('solarKey',key);
 setText('solarCue',call);
 const flap=!!(b&&solarFeather());
 show('solarBeat',flap);if(flap)setText('solarBeat',touchUI?'Beat':keys[2]+'  Beat');
}
onRoad=(kind,b)=>{
 if(mode!=='play')return;
 if(kind==='white'){setText('solarVoice','Release now');}
 if(kind==='wall')setText('solarVoice','Blocked. Aim higher.');
 if(kind==='catch')setText('solarVoice','Current caught. '+solarKeys()[2]+' to beat your wings.');
 if(kind==='ready')setText('solarVoice','Next shot ready');
 if(kind==='rest')setText('solarVoice',sunRoses[b.target].title+'. Rest here. Draw for flower '+(b.target+2)+' or steer out to glide.');
 if(['seal','home','finish','again'].includes(kind)){
    const gap=swiftDelta();
    setText('solarVoice',sunRoses[b.target].title+'. '+(gap===null?solarPop(journal.road.mask)+' of seven flowers.':swiftGap(gap)+'.'));
 }
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='fire'){
    noise(.154,.137,'bandpass',940,4312,.673);
    tone(484,147,.159,.061,'triangle',0,.078);
 }else if(kind==='catch')noise(.61,.098,'bandpass',426,1290,.65);
 else if(kind==='white')tone(1086,1357,.124,.043,'sine',0,.493);
 else if(kind==='wall')noise(.2,.143,'lowpass',891,149,.563);
 else if(kind==='ready')tone(442,662,.14,.024,'triangle',0,.21);
 else if(kind==='bloom')sfx('ringKite',undefined,undefined,undefined,.62+b.target*.28);
 else if(kind==='home'||kind==='finish')sfx('lamp');
};
