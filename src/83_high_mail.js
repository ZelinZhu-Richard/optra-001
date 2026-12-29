/* Face a landmark on request. A player with reduced camera motion can
   steer the entire route with the same button, one flower at a time. */
function highBearing(){
 if(!solarGround()||moraMounted()||trip.high?.here===4&&inSupper())return null;
 if(nacreOpen()&&canCallMora())return nacreSite;
 if(supperOpen()){
    const w=highFeet();
    if(w===supper||w===highPost&&!highRead()&&(!trip.focus||[highPost.id,supper.id].includes(trip.focus))){
       const m=supperLocation();
       if(m&&horiz(P,m)>2.763)return {...m,type:'highpost',title:m===supperDoor?'Face the door':m===supperSeat?'Face the table':'Face the landing'};
       return null;
    }
 }
 if(trip.high?.game)return highTrialTarget(trip.high.game);
 if(journal.road?.shown===false)return null;
 const b=solarCurrent(),w=highFeet();
 if(w){
    const place=highNext(w);
    if(place)return {...place,...highDock(place)};
    if(highChoice(w))return {...w,...highDesk(w),title:w.i?'Face the landmark':'Face Oriel'};
    return {...w,title:'The postmark'};
 }
 if(b&&b.target>=0&&b.target<6&&(!b.taken||trip.road.petal))return {...sunRoses[b.target+1],...solarPlace(b.target+1)};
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
 if(nacreOpen()&&canCallMora())return [moraKey(),'Call Mora to the bell'];
 if(w===supper)return supperCue(h,keys,act);
 if(act==='Ride')return [use,'Fly home with Mora'];
 if(r?.ride&&highStop(b?.target))return [null,'Bound for '+highStop(b.target).title.replace(/^The /,'the ')];
 if(r?.ride&&!r?.alight)return null;
 const fresh=r?.arrows.findLast(a=>!a.used&&a.age<solarLast-.5);
 if(r?.alight)return [null,'Landing at '+highLabel(highStop(r.berth)).replace(/^The /,'the ')];
 if(!log||!w)return null;
 if(fresh&&!fresh.blocked)return [jump,'Press twice to glide'];
 if(act==='Answer')return [use,'Answer the door'];
 if(act==='Keep')return [use,'Keep the invitation'];
 if(act==='Retry')return [use,'Resume the second knot'];
 if(act==='Open')return [use,'Open the invitation'];
 if(highRead())return [use,act==='Take'?'Take the letter':touchUI?'Keep reading':'Next'];
 if(act==='Read')return [use,log.letter?'Read it again':touchUI?'Oriel’s letter':'Read the letter'];
 if(act==='Begin')return [use,highWelcomeWords[w.i]];
 if(act==='Return')return [use,'Follow the address'];
 const target=highTarget(solarOrigin(),IN.cam,IN.pitch),q=highNext(w);
 if(q&&q.target===target)return [bow,'Fly to '+q.title.replace(/^The /,'the ')];
 if(q)return [highGuideKey(),'Face '+q.title.replace(/^The /,'the ')];
 if(act==='Again')return [use,w.i?'Play again':'Face Mora again'];
 if(horiz(P,w)>3.17)return [null,'Go to the centre seal'];
 return null;
}
function highHud(near,win,keys,r,b){
 document.body.classList.remove('onMora','moraPilot');
 const w=highFeet(),coast=highStop(b?.target)||highStop(r?.berth);
 const h=trip.high,reading=highRead(h);
 const action=w&&highChoice(w,h);
 const letter=!!(reading&&w);
 const atSupper=w===supper;
 document.body.classList.toggle('atSupper',atSupper);
 document.body.classList.toggle('starDinner',atSupper&&!!h?.film);
 const caller=highBearing();
 const seek=caller?.type==='sunrose'&&(!b||r?.petal)&&
    Math.abs(angDiff(Math.atan2(P.x-caller.x,P.z-caller.z),CAM.yaw))>.69;
 const guide=!!(caller&&!letter&&!win&&!r?.alight&&!r?.held&&!r?.queued&&
    (!h?.game||Math.abs(angDiff(Math.atan2(P.x-caller.x,P.z-caller.z),CAM.yaw))>.601)&&
    (w||CALM||seek||!b&&solarPractice()&&!r?.arrows?.some(a=>!a.used)));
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
 if(document.body.classList.contains('highTask')||!$('highExit').hidden&&!atSupper){
    show('highExit',false);
    show('moraTitle',false);show('moraMeasure',false);show('chimeGate',false);
    document.body.classList.remove('highTask','inQuay','inTower','inMora','moraFilm');
 }
 document.body.classList.toggle('supperStory',atSupper&&supperInStory(h));
 if(atSupper&&!supperInStory(h)&&!h?.film)show('highExit',false);
 if(atSupper&&h?.here===4)supperHud(h);
 return near&&!win&&highCue(w,keys,r,b);
}
$('highFace').onclick=()=>{
 const p=highBearing();
 if(p)faceMarker(p);
 canvas.focus({preventScroll:true});
};
onHigh=(kind,w,g)=>{
 if(mode!=='play')return;
 edgeSound(kind,g);
 if(w===nacreSite)return nacreSound(kind,g);
 if(kind==='offer'||kind==='watch'||kind==='circle'||kind==='perch'||w===supper||w?.who||kind==='lift'||kind==='moor'||kind==='let-fly')nightSound(kind,w,g);
 if(kind==='let-fly'&&g?.leg===4&&moraMarked()&&!CALM)faceMarker(moraMarked());
 if(g?.kind===0||kind==='invited')moraSound(kind,w,g);
 if(kind==='task'){
    const a=highTrialTarget(g);
    if(a)faceMarker(a);
    setText('solarVoice',highWelcomeWords[w.i]+'. '+(w.i===1?'Release in the gold arc.':''));
 }
 if(kind==='guide')setText('solarVoice',quayState(g).hint);
 if(kind==='aligned')setText('solarVoice','Aligned. Join the glass.');
 if(kind==='tell')setText('solarVoice',highKnocks[g.next].high?'High wave. Parry.':'Low wave. Jump.');
 if(kind==='repeat')setText('solarVoice','Missed. Try this knock again.');
 if(kind==='return'||kind==='over')setText('solarVoice',g.perfect?'Perfect knock.':'Knock returned.');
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
 if(kind==='swing')noise(.231,.115,'bandpass',484,2449,.133);
 if(kind==='knock')noise(.555,.171,'lowpass',448,88,.81);
 if(kind==='tell')tone(389,highKnocks[g.next].high?941:112,.273,.09,'sine',0,.36);
 if(kind==='repeat')noise(.42,.155,'lowpass',931,131,.27);
 if(kind==='return'||kind==='over')sfx('ringKite',w.x,w.y,w.z,g.perfect?1.57:1.25);
 if(kind==='shade')noise(.217,.076,'lowpass',1521,218,.145);
 if(kind==='picked')sfx('ringKite',w.x,w.y+5,w.z,.91+g.hit*.133);
 if(kind==='paper')noise(.273,.11,'bandpass',2398,744,.192);
 if(kind==='step')sfx('ringKite',w.x,w.y,w.z,.79);
 if(kind==='letter'||kind==='seal')sfx('lamp');
};

function highTrialTarget(g){
 if(g.kind===1)return {...dawnTree(),type:'highpost',title:'The peach dial'};
 if(g.kind===3){
    const w=highBelfry();return {...w,z:w.z-15.51,y:w.y-1.42,title:'The three bells'};
 }
 return null;
}
function highTrialCue(h,r,keys){
 const g=h.game,[bow]=keys;
 if(g.kind===0)return moraCue(g,r,keys);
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
 if(g.kind===3)return belfryCue(g,keys);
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
 document.body.classList.toggle('inTower',g?.kind===3);
 document.body.classList.toggle('inMora',g?.kind===0);
 show('highExit',!!g);
 if(!g)return;
 setText('highExit',touchUI?'Leave':(padUI?'B':'Q')+'  ·  Leave');
 show('highMarks',false);show('solarStamps',false);
 solarButton.hidden=!touchUI||g.kind!==1&&!(g.kind===0&&['battle','open','lens'].includes(g.state));
 if(touchUI){
    const lens=g.kind===2;
    show('pGrab',lens&&!g.glued);show('pDrop',false);
    if(lens)setText('pGrab',quayState(g).ready?'Lock':'Hint');
    if(g.kind===3){show('pGrab',true);setText('pGrab','Parry');}
 }
 return highTrialCue(h,r,keys);
}
$('highExit').onclick=()=>{
 if(mode!=='play'||!trip.high?.game&&!moraMounted()&&!supperInStory(trip.high)&&!trip.high?.film)return;
 IN.drop=1;
 canvas.focus({preventScroll:true});
};

function belfryCue(g,keys){
 const a=belfryWave(g),q=a.q;
 const count=g.next+Number(g.passed);
 setText('solarName','The Last Belfry');
 setText('solarTime',count+' / 9 knocks  ·  '+g.bright+' perfect');
 const meter=$('chimeGate');
 meter.hidden=!!g.wait;
 meter.classList.toggle('hot',!q.high);
 meter.classList.toggle('strike',a.ready);
 const first=q.high?32:71,last=q.high?-9:16;
 meter.style.setProperty('--from',((156-first)*100/176)+'%');
 meter.style.setProperty('--to',((last+20)*100/176)+'%');
 meter.style.setProperty('--hand',(sat((156-a.until)/176)*100)+'%');
 const parry=touchUI?'Parry':keys[2],jump=keys[1];
 if(g.wait){
    if(!g.passed)return q.high?[parry,'Try the high wave again']:[jump,'Try the low wave again'];
    if(count===9)return [null,'All three bells'];
    return [null,g.perfect?'Perfect knock':q.high?'Sent back':'Cleared'];
 }
 if(q.high&&a.guard&&g.cut+Math.max(0,Math.ceil(a.until))<=(g.retries>=2?47:37))return [null,'Guard up'];
 if(!q.high&&a.jumping&&a.until<44)return [null,'Over the wave'];
 return q.high?[parry,a.ready?'Parry now':'High wave  ·  Parry on white']:[jump,a.ready?'Jump now':'Low wave  ·  Jump on white'];
}
