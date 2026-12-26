/* The same inputs can be watched from a new position. The camera
   never writes to the active chase or to the player's saved journal. */
const stormAngles=['Pilot view','Wingtip','Chase cam'];
const stormRates=[1,.5,.25,1.5];
function openStormReview(){
 const s=squallRun;
 if(!s?.book.end||!['loss','pause','result'].includes(s.part))return;
 const lost=s.part==='loss';
 s.from=s.part;s.returnAt=s.time;s.angle=0;s.speed=lost?1:0;
 s.rewatch=true;s.head=lost?Math.max(s.book.start,s.book.end-480):s.book.start;
 stormLayer(s,'review');
 const input=$('raySlider');
 input.min=s.book.start;input.max=s.book.end;
 updateReview(s);playStormReview(s,0,true);
}
function updateReview(s){
 if(!s||s.part!=='review')return;
 const n=Math.round(s.head);
 $('raySlider').value=n;
 const stamp=fmtRace(n/120);
 $('raySlider').setAttribute('aria-valuetext',stamp+' of '+fmtRace(s.book.end/120));
 setText('rayClock',stamp+' / '+fmtRace(s.book.end/120));
 setText('rayReelTitle',s.from==='loss'&&s.angle===0?'Last pass · Wind Sight':'Flight review');
 setText('rayRolling',s.rewatch?'Pause':n===s.book.end?'Replay':'Play');
 setText('rayAngle',stormAngles[s.angle]);
 setText('raySpeed',['1× speed','½ speed','¼ speed','1½ speed'][s.speed]);
 show('rayScope',!s.angle);
}
function changeReview(n){
 const s=squallRun;if(s?.part!=='review')return;
 if(n==='angle')s.angle=(s.angle+1)%stormAngles.length;
 else if(n==='speed')s.speed=(s.speed+1)%stormRates.length;
 else if(n==='play'){
    if(!s.rewatch&&s.head>=s.book.end)s.head=s.book.start;
    s.rewatch=!s.rewatch;
 }else if(Number.isFinite(n)){
    s.head=clamp(Math.round(n),s.book.start,s.book.end);
    s.rewatch=false;
 }
 s.dirty=true;
 updateReview(s);
}
function reviewStormLens(s,q){
 const reel=clamp(1-$('rayReel').getBoundingClientRect().top/innerHeight,0,.456);
 if(s.angle)return {...reviewPair(q,currentRay(q),s.angle,camera.aspect,reel,CALM),reel};
 return {sight:stormForecast(s,q,s.from==='loss'),reel};
}
function playStormReview(s,dt,force=false){
 if(!s.rewatch&&!s.dirty&&!force)return;
 s.dirty=false;
 if(s.rewatch){
    s.head=Math.min(s.book.end,s.head+dt*120*stormRates[s.speed]);
    if(s.head>=s.book.end)s.rewatch=false;
 }
 const q=seekChase(s.book,s.head);
 const lens=reviewStormLens(s,q);
 updateReview(s);
 if(!s.angle)rayStatus(s,q,true);
 stormPicture(q,lens);
}
function closeStormReview(){
 const s=squallRun;if(s?.part!=='review')return;
 stormLayer(s,s.from);
 s.time=s.returnAt;s.rewatch=false;s.angle=0;
 squallFrame(0,true);
}
$('rayRolling').onclick=()=>changeReview('play');
$('raySpeed').onclick=()=>changeReview('speed');
$('rayAngle').onclick=()=>changeReview('angle');
$('rayReturn').onclick=closeStormReview;
$('raySlider').oninput=e=>changeReview(+e.target.value);
