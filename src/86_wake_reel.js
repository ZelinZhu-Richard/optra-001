/* A crossing from the title. Nothing on the island is active, even
   when taking the reins in the middle of a turn or a hit stop. */
function openWakeReel(studio=false){
 if(mode!=='title'||duel||wakeTrip||noPicture||document.querySelector('dialog[open]'))return;
 resetRun();freshJournal();trip.kind='wakeRace';prepScene();
 wakeCross(0,-1,null,{studio,waiting:false});
}
function followWakeReel(){
 if(location.hash==='#twin-lights')openWakeReel();
 else if(location.hash==='#three-cuts')wakeCutInvite();
}
addEventListener('hashchange',followWakeReel);
$('wakeDoor').onclick=()=>studioPlay(()=>openWakeReel(true));
function wakeReelCover(f){
 wakeFreeHands(f);
 f.part='cover';f.clock=f.breath=f.cadence=0;
 f.q=wakeReelStart();f.race.waiting=false;
 f.view.wings=null;
 show('wakeCover',true);show('wakeReel',false);
 show('wakePanel',false);show('wakeField',false);
 show('wakeVolume',true);show('wakeYours',false);show('wakePace',false);
 $('wakeClose').lastElementChild.textContent=f.race.studio?'Film studio':'Game menu';
 wakeBindings();wakeShow(f);$('wakeRace').focus({preventScroll:true});
}
function wakeReelExit(f){
 for(const id of ['wakeCover','wakeVolume','wakeReel','wakeYours','wakePace'])show(id,false);
 if(location.hash==='#twin-lights'||location.hash==='#three-cuts'){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 goHome();
 if(f.race.studio){studioBill();$('wakeDoor').focus();}
 else $('silverDoor').focus({preventScroll:true});
}
function wakeReelWatch(){
 const f=wakeTrip;if(f?.part!=='cover')return;
 startSound();wakeFreeHands(f);
 f.q=wakeReelStart();f.part='film';f.score=null;f.clock=0;f.race.paused=false;
 f.view.wings=null;
 show('wakeCover',false);show('wakeReel',true);
 wakeBindings();wakeShow(f);$('wakeTake').focus({preventScroll:true});
}
function wakeReelPause(f,on){
 if(f.part!=='film')return;
 if(!on&&f.q.tick===wakeReelEnd){f.q=wakeReelStart();f.view.wings=null;}
 f.clock=0;f.score=null;f.race.paused=on;
 if(on){hillQuiet();silenceWeather();}
 else startSound();
 wakeReelBindings(f);
}
function wakeReelSeek(f,tick){
 if(f.part!=='film')return;
 wakeReelPause(f,true);
 f.q=wakeReelAt(tick);f.view.wings=null;
 wakeShow(f);
}
function wakeReelShow(f){
 if(f.part==='cover'){
    const t=CALM?1:sat(f.breath/6.7);
    const q={...f.q,t:8+46*ss(0,1,t),at:26+t*318,jacket:true};
    wakePicture(f.view,q);
    return;
 }
 wakePicture(f.view,f.q);
 wakeReelBindings(f);
}
function wakeReelFrame(f,dt){
 if(f.part==='cover'){
    if(CALM||f.breath>=6.7)return;
    f.cadence+=dt;
    if(f.cadence>=1/30){
       f.breath+=f.cadence;f.cadence=0;wakeReelShow(f);
    }
    return;
 }
 if(f.race.paused)return;
 f.clock+=Math.min(.1,dt);
 while(f.clock>=STEP&&f.q.tick<wakeReelEnd){
    wakeReelStep(f.q,(e,n)=>wakeAccent(f.q,e,n));
    f.clock-=STEP;
 }
 if(f.q.tick===wakeReelEnd)wakeReelPause(f,true);
 else wakeScore(f);
 wakeReelShow(f);
}
function wakeReelTake(){
 const f=wakeTrip;if(f?.part!=='film')return;
 wakeReelPause(f,true);
 if(f.q.knots<3)f.race.cross=f.q;
 wakeLaunch();
}
function wakeReelPlay(f){
 const r=f.race;
 r.waiting=!!r.cross;
 f.q=r.cross||wakeReelStart();r.cross=null;
 r.entry=f.q.tick;r.split=null;
 show('wakeCover',false);show('wakeReel',false);show('wakeVolume',false);
}
function wakeReelResume(f){
 if(f?.part!=='play'||!f.race?.waiting)return;
 f.race.waiting=false;
 show('wakeYours',false);canvas.focus({preventScroll:true});
}
$('wakeYours').onclick=()=>wakeReelResume(wakeTrip);
function wakeReelBindings(f){
 if(f.race.waiting)wakeReelPace(f);
 const play=!f.race.paused,button=$('wakeScreen');
 const sound=$('wakeVolume');
 sound.setAttribute('aria-label',muted?'Sound on':'Mute sound');
 sound.querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 if(f.part!=='film')return;
 const ended=f.q.knots===3;
 const time=t=>Math.floor(t/7200)+':'+String(Math.floor(t/120)%60).padStart(2,'0');
 const clock=time(f.q.tick);
 setText('wakeClock',clock+' / '+time(wakeReelEnd));
 $('wakeSeek').value=f.q.tick;
 $('wakeSeek').setAttribute('aria-valuetext',clock);
 const label=play?'Pause film':f.q.tick===wakeReelEnd?'Replay film':'Resume film';
 if(button.title!==label){
    button.title=label;button.setAttribute('aria-label',label);
    button.querySelector('use').setAttribute('href',play?'#iHold':f.q.tick===wakeReelEnd?'#iLoop':'#iPlay');
 }
 const take=$('wakeTake');
 take.firstElementChild.hidden=touchHints();
 take.firstElementChild.textContent=padUI?'Y':'T';
 const act=ended?'Race Tuck':'Take over';
 if(take.lastElementChild.textContent!==act)take.lastElementChild.textContent=act;
}
function wakeReelSplit(f){
 const q=f.q;
 f.race.split={at:q.tick,delta:q.tick-q.start-wakeReelSplits[q.knots-1]};
}
function wakeReelPace(f){
 const {q,race:r}=f,wait=r.waiting;
 const split=r.split;
 const mark=split&&q.tick-split.at<181,ride=q.state==='ride';
 show('wakeYours',wait);
 if(wait)setText('wakeYours',touchHints()?'Tap to resume':padUI?'RB  ·  Resume flight':'T  ·  Resume flight');
 show('wakePace',!!mark||ride);
 if(mark||ride){
    const elapsed=q.tick-q.start;
    setText('wakePace',mark?wakeReelLead(split.delta):wakeReelTime(elapsed)+' / '+wakeReelTime(wakeReelSplits[2]));
    $('wakePace').classList.toggle('lead',!!mark&&split.delta<=0);
 }
}
function wakeReelResult(f){
 const q=f.q,s=q.finish-wakeReelSplits[2];
 const relay=f.race.entry>q.start;
 const title=relay?'Joined Tuck':!s?'Dead heat':s<0?'You beat Tuck':'Tuck got there first';
 const badge=wakeTwinLights(q)?'Three silver cuts. Two birds home. ':'';
 const mark=relay?'You took over at '+wakeReelTime(f.race.entry)+' s. Fly from the start for a full time.':
    'Hold Beat to guard. Release and tap again on silver to charge a dive sooner.';
 $('wakeStats').innerHTML=`<div><span><b>${wakeReelTime(q.finish)}</b>${relay?'Together':'Your time'}</span>
    <span><b>${wakeReelTime(wakeReelSplits[2])}</b>Tuck</span><span><b>${q.echo.perfect}</b>Silver echoes</span></div>
    <p>${title}${s?'  ·  '+wakeReelLead(s):''}</p><p>${badge}${mark}</p>`;
}

function wakeReelTurn(f,d){
 const ids=f.part==='film'?['wakeIndex','wakeVolume','wakeScreen','wakeSeek','wakeTake']:
    ['wakeClose','wakeVolume','wakeRace','wakeSee','wakeCutPick'];
 const n=Math.max(0,ids.indexOf(document.activeElement?.id));
 $(ids[(n+d+ids.length)%ids.length]).focus({preventScroll:true});
}
function wakeReelKey(f,e){
 const c=e.code,film=f.part==='film';
 const seek=document.activeElement===$('wakeSeek');
 if(c==='Escape'||c==='KeyP'){
    e.preventDefault();if(!e.repeat)wakeBack();return;
 }
 if(c==='Tab'){
    e.preventDefault();wakeReelTurn(f,e.shiftKey?-1:1);return;
 }
 if(c==='ArrowRight'||c==='ArrowLeft'||c==='ArrowUp'||c==='ArrowDown'){
    e.preventDefault();
    const d=c==='ArrowLeft'||c==='ArrowUp'?-1:1;
    if(film&&(seek||c==='ArrowRight'||c==='ArrowLeft')){
       wakeReelSeek(f,e.shiftKey?wakeReelNext(f.q.tick,d):f.q.tick+d*120);
    }else wakeReelTurn(f,d);
    return;
 }
 if(film&&['Home','End'].includes(c)){
    e.preventDefault();wakeReelSeek(f,c==='Home'?0:wakeReelEnd);return;
 }
 if(!['KeyK','KeyT','KeyE','Space','Enter'].includes(c))return;
 e.preventDefault();if(e.repeat)return;
 if(film&&c==='KeyT')wakeReelTake();
 else if(film&&(c==='KeyK'||c==='Space'||seek))wakeReelPause(f,!f.race.paused);
 else if(c==='Enter'&&document.activeElement?.matches('#inkWake button'))document.activeElement.click();
 else if(c==='KeyE'||c==='Enter'||c==='Space'){
    if(film)wakeReelTake();
    else wakeLaunch();
 }
}
function wakeReelPad(f,s){
 const film=f.part==='film';
 if(s.tap&PAD.b){wakeBack();return;}
 if(film&&s.tap&(PAD.menu|PAD.x)){
    wakeReelPause(f,!f.race.paused);return;
 }
 if(s.tap&PAD.y){
    if(film)wakeReelTake();else wakeReelWatch();
    return;
 }
 if(s.tap&PAD.a){
    const el=document.activeElement;
    if(el?.matches('#inkWake button'))el.click();
    else if(film)wakeReelTake();
    else wakeLaunch();
    return;
 }
 if(s.nav){
    const d=s.nav==='left'||s.nav==='up'?-1:1;
    if(film&&(s.nav==='left'||s.nav==='right'))wakeReelSeek(f,wakeReelNext(f.q.tick,d));
    else wakeReelTurn(f,d);
 }
}
$('wakeClose').onclick=()=>wakeReturn(true);
$('wakeRace').onclick=()=>wakeLaunch();
$('wakeSee').onclick=wakeReelWatch;
$('wakeVolume').onclick=()=>{toggleAudio();wakeBindings();};
$('wakeIndex').onclick=()=>wakeReturn();
$('wakeScreen').onclick=()=>{
 const f=wakeTrip;if(f?.part==='film')wakeReelPause(f,!f.race.paused);
};
$('wakeTake').onclick=wakeReelTake;
$('wakeSeek').oninput=e=>{
 const f=wakeTrip;if(f?.part==='film')wakeReelSeek(f,+e.target.value);
};
