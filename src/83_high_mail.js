/* Face a landmark on request. A player with reduced camera motion can
   steer the entire route with the same button, one flower at a time. */
function highBearing(){
 if(!solarGround())return null;
 if(trip.high?.game)return highTrialTarget(trip.high.game);
 if(journal.road?.shown===false)return null;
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
 if(r?.held||r?.queued)return null;
 if(r?.ride&&highStop(b?.target))return [null,'Bound for '+highStop(b.target).title.replace(/^The /,'the ')];
 if(r?.ride&&!r?.alight)return null;
 const fresh=r?.arrows.findLast(a=>!a.used&&a.age<solarLast-.5);
 if(r?.alight)return [null,'Landing at '+highLabel(highStop(r.berth)).replace(/^The /,'the ')];
 if(!log||!w)return null;
 if(fresh&&!fresh.blocked)return [jump,'Jump, then open the letter'];
 if(highRead())return [use,act==='Take'?'Take the letter':touchUI?'Keep reading':'Next'];
 if(act==='Read')return [use,log.letter?'Read it again':touchUI?'Oriel’s letter':'Read the letter'];
 if(act==='Begin')return [use,highWelcomeWords[w.i]];
 if(act==='Return')return [use,'Follow the address'];
 const target=highTarget(solarOrigin(),IN.cam,IN.pitch),q=highNext(w);
 if(q&&q.target===target)return [bow,'Fly to '+q.title.replace(/^The /,'the ')];
 if(q)return [highGuideKey(),'Face '+q.title.replace(/^The /,'the ')];
 if(act==='Again')return [use,'Play again'];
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
 if(h?.game)return highTrialHud(h,r,keys);
 if(!$('highExit').hidden){
    show('highExit',false);
    document.body.classList.remove('highTask','inQuay');
 }
 return near&&!win&&highCue(w,keys,r,b);
}
$('highFace').onclick=()=>{
 const p=highBearing();
 if(p)faceMarker(p);
 canvas.focus({preventScroll:true});
};
onHigh=(kind,w,g)=>{
 if(mode!=='play')return;
 if(kind==='task'){
    const a=highTrialTarget(g);
    if(a)faceMarker(a);
    setText('solarVoice',highWelcomeWords[w.i]+'. '+(w.i===1?'Release in the gold arc.':''));
 }
 if(kind==='guide')setText('solarVoice',quayState(g).hint);
 if(kind==='aligned')setText('solarVoice','Aligned. Join the glass.');
 if(kind==='shade')setText('solarVoice','The peach was in shade.');
 if(kind==='picked')setText('solarVoice',g.hit+' of six peaches.');
 if(kind==='step')setText('solarVoice',w.title+'. '+w.hint+'.');
 if(kind==='paper')setText('solarVoice',highRead()?.join('. ')||'');
 if(kind==='letter'||kind==='seal'){
    setText('solarVoice',kind==='seal'?highRead()?.join('. '):'Letter collected. Find the three clues.');
    if(isAdventure())saveT=6.11;
 }
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='aligned')tone(846,1062,.213,.043,'sine',0,.51);
 if(kind==='glass')sfx('ringKite',w.x,w.y,w.z,1.382);
 if(kind==='slide')noise(.36,.084,'bandpass',672,2832,.47);
 if(kind==='shade')noise(.217,.076,'lowpass',1521,218,.145);
 if(kind==='picked')sfx('ringKite',w.x,w.y+5,w.z,.91+g.hit*.133);
 if(kind==='paper')noise(.273,.11,'bandpass',2398,744,.192);
 if(kind==='step')sfx('ringKite',w.x,w.y,w.z,.79);
 if(kind==='letter'||kind==='seal')sfx('lamp');
};

function highTrialTarget(g){
 if(g.kind===1)return {...dawnTree(),type:'highpost',title:'The peach dial'};
 return null;
}
function highTrialCue(h,r,keys){
 const g=h.game,[bow]=keys;
 if(g.kind===1){
    const fired=g.bolt&&g.bolt.tip<g.bolt.span;
    setText('solarName','Dawn Orchard');
    setText('solarTime',g.hit+' / 6 peaches');
    if(g.delay)return [null,g.hit===6?'The peach stone':g.bolt?.perfect?'White shot':'Peach caught'];
    if(fired)return [null,'In flight'];
    if(g.fault>0&&!r?.held)return [null,'In shade  ·  Try the gold arc'];
    const ready=!!r?.held;
    const shot=ready?r.aim:dawnShot(g,.73);
    const now=g.tick+shot.span*120;
    const arc=dawnOrbit(g,now);
    if(ready&&arc.lit)return [bow,r.white?'Release on white!':'Release now'];
    if(ready)return [bow,'Wait for sunlight'];
    const draw=arc.lit||dawnOrbit(g,now+83).lit;
    return [bow,draw?'Draw now':'Shoot in the gold arc'];
 }
 if(g.kind===2){
    const state=quayState(g),help=!!g.help;
    const key=touchUI?(state.ready?'Lock':'Hint'):keys[2];
    const move=touchUI?'Move':padUI?'Left stick':'WASD';
    const icon=g.glued?'Joined':state.ready?(state.exact?'Perfect fit':'Aligned'):'Walk to align';
    setText('solarName',state.q.name);
    setText('solarTime',g.plate+1+' / 3  ·  '+icon);
    const text=state.ready?'Join the glass':help?state.hint:g.stamp>590?'Get a hint':'Match the gold and blue tips';
    if(g.glued)return [null,g.plate===2?'The sail sets out':'Glass joined'];
    return [state.ready||!help&&g.stamp>590?key:move,text];
 }
 return null;
}
function highTrialHud(h,r,keys){
 const g=h.game;
 document.body.classList.toggle('highTask',!!g);
 document.body.classList.toggle('inQuay',g?.kind===2);
 show('highExit',!!g);
 if(!g)return;
 setText('highExit',touchUI?'Leave':(padUI?'B':'Q')+'  ·  Leave');
 show('highMarks',false);show('solarStamps',false);
 solarButton.hidden=!touchUI||g.kind!==1;
 if(touchUI){
    const lens=g.kind===2;
    show('pGrab',lens&&!g.glued);show('pDrop',false);
    if(lens)setText('pGrab',quayState(g).ready?'Lock':'Hint');
 }
 return highTrialCue(h,r,keys);
}
$('highExit').onclick=()=>{
 if(mode!=='play'||!trip.high?.game)return;
 IN.drop=1;
 canvas.focus({preventScroll:true});
};
