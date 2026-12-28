/* Face a landmark on request. A player with reduced camera motion can
   steer the entire route with the same button, one flower at a time. */
function highBearing(){
 if(!solarGround()||journal.road?.shown===false)return null;
 const b=solarCurrent(),w=highFeet();
 if(w){
    const place=highNext(w);
    if(place)return {...place,...highDock(place)};
    if(highChoice(w))return {...w,...highDesk(w),title:w.i?'Face the landmark':'Face Oriel'};
    return {...w,title:'The postmark'};
 }
 if(b&&b.target>=0&&b.target<6&&!b.taken)return {...sunRoses[b.target+1],...solarPlace(b.target+1)};
 if(b&&highStop(b.target)&&!b.taken)return {...highStop(b.target),...highDock(highStop(b.target))};
 if(trip.focus?.startsWith('sun-rose-')||trip.focus?.startsWith('high-post-')){
    const p=mapGoal();
    if(p?.type==='highpost')return {...p,...highDock(p)};
    return p;
 }
 return null;
}
const highGuideKey=()=>padUI?'LS':touchUI?'Look':'G';
function highLabel(q){
 return q?.title||'The High Post';
}
function highCue(w,keys,r,b){
 const log=highLog(),h=trip.high,act=highChoice(w,h);
 const [bow,jump]=keys,use=touchUI?act:keys[2];
 if(r?.held||r?.queued||r?.ride&&!r?.alight)return null;
 const fresh=r?.arrows.findLast(a=>!a.used&&a.age<solarLast-.5);
 if(r?.alight)return [null,'Landing at '+highLabel(highStop(r.berth)).replace(/^The /,'the ')];
 if(!log||!w)return null;
 if(fresh&&!fresh.blocked)return [jump,'Jump, then open the letter'];
 if(highRead())return [use,act==='Take'?'Take the letter':touchUI?'Keep reading':'Next'];
 if(act==='Read')return [use,log.letter?'Read it again':touchUI?'Oriel’s letter':'Read the letter'];
 if(act==='Begin'||act==='Again')return [use,act==='Again'?'Play again':highWelcomeWords[w.i]];
 if(act==='Return')return [use,'Follow the address'];
 const target=highTarget(solarOrigin(),IN.cam,IN.pitch),q=highNext(w);
 if(q&&q.target===target)return [bow,'Fly to '+q.title.replace(/^The /,'the ')];
 if(q)return [highGuideKey(),'Face '+q.title.replace(/^The /,'the ')];
 if(horiz(P,w)>3.17)return [null,'Go to the centre seal'];
 return null;
}
function highHud(near,win,keys,r,b){
 const w=highFeet(),coast=highStop(b?.target)||highStop(r?.berth);
 const h=trip.high,reading=highRead(h);
 const action=w&&highChoice(w,h);
 const letter=!!(reading&&w);
 const caller=highBearing();
 const guide=!!(caller&&!letter&&!win&&!r?.alight&&!r?.held&&!r?.queued&&
    (w||CALM||!b&&solarPractice()&&!r?.arrows?.some(a=>!a.used)));
 show('airNote',letter);
 if(letter){
    setText('airHand',reading[0]);
    setText('addressText',reading[1]);
 }
 show('highFace',guide);
 if(guide){
    setText('highFaceKey',highGuideKey());
    setText('highFaceName',caller.title);
    const dir=Math.atan2(P.x-caller.x,P.z-caller.z);
    $('highNeedle').style.transform='rotate('+(-angDiff(dir,CAM.yaw))+'rad)';
 }
 if(touchUI&&w){show('pGrab',!!action);if(action)setText('pGrab',action);}
 const port=(w||coast)&&!win;
 show('solarStamps',!port);
 show('highMarks',!!port);
 if(port){
    const place=w||coast,log=highLog();
    const n=highChapters(log);
    setText('solarName',place.title);
    setText('solarTime',log?.letter?n+' / 3 clues':'The lost address');
    for(const [i,e] of Array.from($('highMarks').children).entries()){
       e.classList.toggle('found',highMark(i+1,log));
       e.classList.toggle('now',i+1===place.i);
    }
 }
 return near&&!win&&highCue(w,keys,r,b);
}
$('highFace').onclick=()=>{
 const p=highBearing();
 if(p)faceMarker(p);
 canvas.focus({preventScroll:true});
};
onHigh=(kind,w)=>{
 if(mode!=='play')return;
 if(kind==='step')setText('solarVoice',w.title+'. '+w.hint+'.');
 if(kind==='paper')setText('solarVoice',highRead()?.join('. ')||'');
 if(kind==='letter'||kind==='seal'){
    setText('solarVoice',kind==='seal'?highRead()?.join('. '):'Letter collected. Find the three clues.');
    if(isAdventure())saveT=6.11;
 }
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='paper')noise(.273,.11,'bandpass',2398,744,.192);
 if(kind==='step')sfx('ringKite',w.x,w.y,w.z,.79);
 if(kind==='letter'||kind==='seal')sfx('lamp');
};
