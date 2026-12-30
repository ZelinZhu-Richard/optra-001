/* The prologue can also be flown from Film studio. A rehearsal owns neither
   the adventure's save desk nor a slot in the postcard library. */
const morrowCards=morrowRack();
let sparkFlight=null;
function sparkTitle(reel=false,link=false,board=null){
 if(mode!=='title')return;
 startSound();resetRun();freshJournal();trip.kind=reel?'dispatchReel':'sparkReel';
 prepScene();
 if(reel){startDispatch();return;}
 sparkStart(true,link,board?{board}:null);
}
function sparkStart(rehearsal=false,link=false,options=null){
 const q=sparkNew(),r=roundFilm;
 sparkFlight={q,rehearsal,tape:morrowTape(),reply:replyBook(),spout:eddaBook(),paused:false,bound:false,guide:0,
    clock:0,tap:false,hand:null,padX:0,padY:0,dragX:0,dragY:0,...options};
 sparkFlight.thief=magpieStart(sparkFlight,CALM);
 filmT=0;r.beat=-1;r.rustled=false;
 moveCamera(1);r.home.copy(camera.position);r.back.copy(camera.quaternion);
 switchTo('firstLight');canvas.focus({preventScroll:true});beginHillScore();
 for(const e of $('sparkMarks').children)e.className='';
 show('sparkBreak',false);show('sparkStick',false);
 $('sparkTools').inert=$('sparkControl').inert=false;
 if(sparkStage)for(const w of sparkStage.ribbons)w.history=null;
 packetStow();morrowClothes(sparkFlight);
 if(sparkFlight.board){morrowBill(sparkFlight.board);return;}
 sparkFrame(0);sparkSoundIcon();
 if(link||CALM)sparkPause(true,true);
}
function sparkRelease(){
 down.clear();
 if(!sparkFlight)return;
 Object.assign(sparkFlight,{dragX:0,dragY:0,tap:false,padX:0,padY:0,hand:null});
 show('sparkStick',false);
}
function sparkEnd(skip=false){
 if(!sparkFlight)return;
 const {rehearsal,q,race,board,thief}=sparkFlight;
 const dive=!skip&&q.t>=sparkLand?sparkFlight.dive:null;
 if(race?.meet&&!board){morrowFinish(sparkFlight,skip);return;}
 if(sparkFlight.rescue){morrowRescueBack(sparkFlight.rescue);return;}
 if(board)morrowLeave(board);
 sparkRelease();sparkFlight=null;finShut();packetStow();
 if(sparkStage)sparkStage.root.visible=false;
 for(const m of roundFilm.letters)m.visible=false;
 roundFilm.slips.visible=roundFilm.bird.visible=false;
 hillQuiet();hillSong.score=null;silenceWeather();
 if(!dive){closeFolds();letter.open=0;letter.grp.visible=false;}
 filmT=0;clearHands();
 camera.position.copy(roundFilm.home);camera.quaternion.copy(roundFilm.back);
 camera.fov=58;camera.updateProjectionMatrix();
 if(rehearsal){
    if(location.hash==='#firstlight'||board&&(location.hash==='#under-her-wing'||location.hash==='#silver-feather'||/^#dawn(?:-|$)/.test(location.hash)))try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
    goHome();
    if(board?.fromSilver)$('silverDoor').focus({preventScroll:true});
    return;
 }
 switchTo('play');
 if(everLocked&&!locked)dragLook=true;
 if(!skip||q.t>=sparkLand)sparkDelivered(magpieHome(q,thief));
 if(dive)flyIntoSling(dive);
 draw(0);guidance(0);drawBag();drawVane(0);drawStrip(0);
}
function sparkDelivered(q){
 if(!isAdventure()||trip.trial>=0||q.t<sparkLand)return;
 const {side,save,caught,perfect}=q;
 journal.wick={...journal.wick,fall:{side,save,caught,perfect}};
 saveRun();
 sparkLandmark(q);
}
function sparkSoundIcon(){
 $('sparkMute').querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 $('sparkMute').setAttribute('aria-label',muted?'Sound on':'Mute sound');
}
function sparkKeys(){
 const f=sparkFlight;
 if(f.rescue||f.drill?.follow){morrowRescueKeys(f);return;}
 if(!f.rehearsal&&f.q.t>=sparkLand){
    const touch=touchHints(),fire=padUI?'X':'F',jump=padUI?'A':'Space';
    const route=touch?'Hold the flight button to light the grate and fly. Or tap it, then tap Jump and Open.':
       'Hold '+fire+' to light the grate and fly. Or tap '+fire+', then press '+jump+' twice.';
    const help=CALM?'':touch?' Tap Help Vesper to follow the thread.':
       ' Press '+(padUI?'Y':'E')+' to follow Vesper’s thread.';
    setText('sparkGuide','At the red flags, choose your way up. '+route+help);
    return;
 }
 if(f.q.save&&diveAhead(f)){
    const dive=padUI?'press RB':touchUI?'tap Dive to Vesper':'press X';
    setText('sparkGuide','You freed the red swallow. When it offers its thread, '+dive+' to dive to Vesper. Or float down to the grate and choose your own way up.');
    return;
 }
 const steer=padUI?'Move the stick':touchUI?'Drag on the left':'Use A and D or the arrow keys';
 const action=padUI?'press Y':touchUI?'tap the wing button':'press E';
 const toy=pocketOpen(sparkFlight);
 const open=padUI?'Press A':touchUI?toy?'Tap Light the way':'Tap Unfold':'Press Space';
 const start=toy&&sparkFlight.q.queued?'Your letter will open as you dive. ':
    open+(toy?' to light the little lamp and unfold as you dive. ':' to open the letter. ');
 const invite=!CALM&&!sparkFlight.drill&&sparkFlight.q.t<eddaLast&&!sparkFlight.spout?.note;
 const wake=invite?' Beat on silver to wake Edda.':'';
 const claim=sparkFlight.thief&&sparkFlight.q.t<sparkStrike+.2?' A silver beat can win back two lost stars.':'';
 setText('sparkGuide',start+steer+' through the stars and '+action+' to beat your wings.'+wake+(sparkFlight.drill?'':' After the third star, match your partner’s beat.')+' Catch the spark when the ring closes.'+claim+(sparkFlight.race?' '+morrowGuideText():''));
}
function sparkPause(on,first=false){
 const f=sparkFlight;if(!f)return;
 if(f.board){if(on)morrowHold(f.board);return;}
 if(f.paused===on)return;
 f.paused=on;sparkRelease();show('sparkBreak',on);
 $('sparkTools').inert=$('sparkControl').inert=on;
 if(on){
    hillQuiet();silenceWeather();sparkKeys();
    setText('sparkResume',first?'Take flight':'Resume');
    setText('sparkOut',f.rescue?'Your catch':f.drill?.follow?'Back to film':f.race?'Back to race':f.rehearsal?'Back to title':'Land on the beach');
    setText('sparkRetry','Fly again');show('sparkRetry',!first);
    f.guide=0;sparkMenu(0);
 }else{
    startSound();canvas.focus({preventScroll:true});
 }
}
function sparkMenu(delta){
 const list=Array.from($('sparkBreak').querySelectorAll('button:not([hidden])'));
 const f=sparkFlight;
 f.guide=(f.guide+delta+list.length)%list.length;
 for(let i=0;i<list.length;i++)list[i].classList.toggle('sel',i===f.guide&&padUI);
 list[f.guide].focus({preventScroll:true});
}
function sparkBeginAgain(){
 if(!sparkFlight)return;
 if(sparkFlight.rescue){morrowRescueRepeat(sparkFlight.rescue);return;}
 if(sparkFlight.race?.meet){morrowStart(sparkFlight.race.meet,sparkFlight.drill?.i,sparkFlight.drill?.follow);return;}
 const practice=sparkFlight.rehearsal;
 if(sparkStage)sparkStage.root.visible=false;
 closeFolds();letter.open=0;letter.grp.visible=false;
 sparkStart(practice);
 if(sparkFlight.paused)sparkPause(false);
}
function sparkTap(){
 if(!sparkFlight||sparkFlight.paused||sparkFlight.board||sparkFlight.drill?.count>0)return;
 sparkFlight.tap=true;
 if(AC?.state!=='running')startSound();
}
// The last orbit is on the beach already. A match lit here has exactly
// the same cost and result as a match lit on the next ordinary frame.
function sparkAshore(){
 return mode==='firstLight'&&(!sparkFlight.rehearsal||!!sparkFlight.rescue)&&sparkFlight.q.t>=sparkStrike+.266;
}
function sparkCanLight(f){
 return f&&!f.rehearsal&&f.q.t>=sparkLight;
}
function sparkMatch(hand){
 const f=sparkFlight;
 if(!f||f.paused||!sparkCanLight(f))return;
 sparkEnd();IN.use=1;matchGrip(hand);
}
function sparkPull(){
 const f=sparkFlight;
 if(f?.paused||!sparkCanLight(f)||CALM)return;
 sparkEnd();
 slingStart();
}
function sparkActionPress(pointer){
 if(offerDive(sparkFlight))callDive(sparkFlight);
 else if(sparkCanLight(sparkFlight))sparkMatch(pointer);
 else sparkTap();
}
function sparkKey(e){
 const f=sparkFlight;if(!f)return;
 if(f.board){morrowKey(f.board,e);return;}
 const c=e.code,action=['Space','Enter','KeyE'].includes(c);
 if(f.paused){
    if(e.repeat)return;
    if(c==='Escape'||c==='KeyP'){e.preventDefault();sparkPause(false);return;}
    if(c==='KeyR'&&!$('sparkRetry').hidden){e.preventDefault();sparkBeginAgain();return;}
    if(c==='Tab'){
       const here=Array.from($('sparkBreak').querySelectorAll('button:not([hidden])')).indexOf(document.activeElement);
       if(here>=0)f.guide=here;
       e.preventDefault();sparkMenu(e.shiftKey?-1:1);return;
    }
    if(KEY[c]){e.preventDefault();sparkMenu(['f','l','cu','cl'].includes(KEY[c])?-1:1);}
    return;
 }
 if(c==='Tab')return;
 if(e.target?.matches('button')&&['Space','Enter'].includes(c))return;
 if(KEY[c]){
    if(['l','r','cl','cr'].includes(KEY[c]))f.arrows=c.startsWith('Arrow');
    down.add(KEY[c]);e.preventDefault();return;
 }
 if(e.repeat){if(action)e.preventDefault();return;}
 if(c==='KeyX'&&offerDive(f))callDive(f);
 else if(sparkCanLight(f)&&c==='KeyF')sparkMatch('key');
 else if(c==='KeyE'&&sparkCanLight(f)&&!CALM)sparkPull();
 else if(action)sparkTap();
 else if(c==='KeyP')sparkPause(true);
 else if(c==='Escape'||c==='KeyF'||c==='KeyM'){
    const normal=!f.rehearsal;
    sparkEnd(true);
    if(normal&&c==='KeyF')IN.use=1;
    if(normal&&c==='KeyM')pause('atlas');
 }else return;
 e.preventDefault();
}
function sparkPad(f,dt){
 const r=sparkFlight;if(!r)return;
 if(r.board){morrowPad(r.board,f,dt);return;}
 if(r.paused){
    if(f.tap&(PAD.b|PAD.menu))sparkPause(false);
    else if(f.tap&PAD.a){
       const el=document.activeElement;
       if($('sparkBreak').contains(el)&&el.matches('button'))el.click();else sparkPause(false);
    }
    else if(f.nav)sparkMenu(f.nav==='up'||f.nav==='left'?-1:1);
    return;
 }
 r.padX=f.x;r.padY=f.y;
 if(f.tap&PAD.b)sparkEnd(true);
 else if(f.tap&PAD.menu)sparkPause(true);
 else if(f.tap&PAD.rb&&offerDive(r))callDive(r);
 else if(f.tap&PAD.x&&sparkCanLight(r))sparkMatch('pad');
 else if(f.tap&PAD.y&&sparkCanLight(r)&&!CALM)sparkPull();
 else if(f.tap&(PAD.a|PAD.x|PAD.y))sparkTap();
}
function sparkWords(q,input,guide=null){
 if(sparkFlight.rescue){morrowRescueWords(sparkFlight);return;}
 const t=q.t,slim=camera.aspect<.73,window=sparkWindow(q),visit=t>=sparkLand;
 const rise=t>18.736&&t<20.5,high=t>=sparkLiftStart&&t<sparkLiftEnd;
 const match=sparkCanLight(sparkFlight),dive=offerDive(sparkFlight);
 const fork=t>5.51&&t<sparkParting;
 const lesson=pilotLesson(q,guide,sparkFlight.pair?.window);
 const coach=!sparkFlight.race&&!sparkFlight.drill&&(t>8.867&&t<11.19||t>20.93&&t<22.81&&q.caught<4);
 const breath=t>=0&&t<5.83&&!CALM&&!sparkFlight.drill&&sparkFlight.spray;
 const correct=breath&&eddaOffLine(q,breath);
 const call=!correct&&breath?.ready;
 // When the first star still belongs to the sextant, it is not
 // yet a steering target. Let the silver downbeat finish first.
 const wait=breath&&!breath.grade&&breath.stage<2.432;
 const helm=q.open&&t-q.opened>(correct?.811:.95)&&!call&&!wait&&(t<sparkParting||coach||!!lesson);
 const tip=helm&&pilotCue(q,input,fork,padUI,touchUI,CALM,guide?.line);
 // Present Unfold the moment the swallow leaves the seal. Space,
 // Y / A or a tap already latches the first possible opening here.
 const wake=pocketOpen(sparkFlight);
 const reach=t<0&&!CALM&&!sparkFlight.drill&&(t>=-.581||!sparkFlight.race);
 const duet=sparkFlight.pair,reply=duet?.window;
 const thief=sparkFlight.thief,stolen=magpieFrame(q,thief);
 const prompt=match||dive||call||reply||(t>=0||reach)&&t<sparkLand&&!q.queued&&(!q.open||rise||touchUI&&t<24.02||t>25.77&&!q.save);
 const line=sparkFlight.drill?'':t<0?reach&&!wake?'':'Six letters lost. One last spark.':
    t>=11.231&&t<replyAsk?thief&&q.caught<2?'Hey! That’s my starlight!':'The night clerk gave us her last light.':
    duet?.paired&&duet.age>=.62&&duet.age<1.858&&t<15.81?duet.gold?'In perfect time!':duet.blue?'Lune answered!':'Marble answered!':
    t>=15.81&&t<18.38?'Vesper! Follow that spark.':
    t>=22.9&&t<25.44?'Blackfin’s after the spark!':
    q.save&&q.saveAge>1.418&&t<30.892?'The ink caught Vesper!':
    q.saveAge>.245&&q.saveAge<=1.418&&thief?.win[2]&&q.caught+thief.count===6?'All six stars. And the spark!':
    q.save&&q.saveAge>.245&&q.saveAge<=1.418?q.save===2?'A perfect catch!':q.save>0?'You caught it!':'Vesper caught it!':
    visit&&!match&&t<37.72?CALM||hillClassic?'Carry the light back to the summit.':
       q.save<0?'My turn to catch you, Vesper.':'Hold on, Vesper. I see the thread!':'';
 const heading=sparkFlight.drill?'':t>8.66&&t<11.23?sparkLanes[+(q.side<0)]:t>=30.87&&t<34.27?'Flyleaf Beach':'';
 const showScore=q.open&&t-q.opened>.725&&t<26.2||t>29.16&&t<34.3&&!sparkClose(q);
 const learning=t>=11.23&&t<25.44&&!CALM&&!sparkFlight.race&&!sparkFlight.drill&&pilotLearning(q);
 $('sparkControl').classList.toggle('wake',wake);
 $('sparkWord').classList.toggle('overHand',t>=0&&t<sparkLand&&(!q.save&&touchUI||prompt||learning));
 if(touchUI)show('sparkStick',!!sparkFlight.hand&&q.open&&!q.save&&!visit);
 show('sparkPlace',!!heading);show('sparkWord',!!line);
 show('sparkControl',prompt);show('sparkFork',fork);show('sparkMarks',showScore);show('sparkChime',showScore);
 if(fork){
    const lane=sparkLean(q),tag=$('sparkFork');
    tag.firstElementChild.classList.toggle('chosen',lane<0);
    tag.lastElementChild.classList.toggle('chosen',lane>0);
 }
 const pair=match&&!CALM;
 show('sparkRescue',pair);
 $('sparkControl').classList.toggle('hasThread',!!pair);
 if(pair)setTextSlingKey();
 show('sparkHelm',helm&&!touchUI);
 if(helm&&!touchUI){
    const cue=$('sparkHelm');
    pilotLabel(cue,tip,padUI,sparkFlight.arrows);
    cue.style.opacity=lesson||(coach?(t<12?ss(8.867,9.145,t)*ss(11.19,10.96,t):ss(20.93,21.137,t)*ss(22.81,22.55,t)):
       ss(.95,1.27,t-q.opened)*ss(sparkParting,sparkParting-.26,t));
 }
 if(heading){
    const place=$('sparkPlace');
    const home=magpieHome(q,thief);
    place.firstElementChild.textContent=t<12?'Above Mount Quire':sparkAward(home)+'  ·  '+home.caught+' / 6';
    place.lastElementChild.textContent=heading;
    place.style.opacity=t<12?ss(8.66,9.1,t)*ss(11.23,10.819,t):ss(30.87,31.44,t)*ss(34.27,33.6,t);
 }
 if(line)setText('sparkWord',line);
 if(showScore){
    const marks=$('sparkMarks');
    for(let i=0;i<q.next;i++){
       const e=marks.children[i],name=thief?.lit&1<<i?'reclaimed':['lost','fleck','pure'][q.marks[i]];
       if(e.className!==name)e.className=name;
    }
    marks.setAttribute('aria-label',(q.caught+(thief?.count||0))+' of six stars caught. '+q.perfect+' perfect.'+(thief?.count?' '+thief.count+' won back.':''));
    const echo=!!breath?.grade&&!q.next;
    const streak=echo?breath.age:t-q.last,k=q.marks[q.next-1];
    const label=echo?(breath.grade===2?'The library wakes!':'Edda answers!'):k?(q.streak>=3?q.streak+' in a row':k===2?'Perfect':'Caught'):(q.next>1?'Keep flying':'');
    const since=thief?.count?(q.tick-thief.glow)*STEP:10;
    const back=since<1.478,age=back?since:streak;
    setText('sparkChime',back?(thief.last.stars.length===2?'Two stars back!':'Star won back!'):label);
    $('sparkChime').style.opacity=ss(0,.085,age)*(back?ss(1.478,1.038,since):ss(1.116,.762,streak));
    $('sparkChime').style.transform='translateY('+(CALM?0:4*ss(.32,0,age))+'px)';
 }
 if(prompt){
    const b=$('sparkAction');
    const keycap=dive?(padUI?'RB':'X'):match?(padUI?'X':'F'):padUI?(q.open?'Y':'A'):(q.open?'E':'Space');
    const action=dive?'Dive to Vesper':match?'Hold to fly':wake?'Light the way':!q.open?'Unfold your letter':t>24?'Catch the spark':
       reply?(CALM?'Beat with ':'Roll with ')+(duet.blue?'Lune':'Marble'):
       rise&&t<sparkLiftStart&&!q.beat?'Rise on silver':'Beat your wings';
    if(b.firstElementChild.textContent!==keycap)b.firstElementChild.textContent=keycap;
    if(b.lastElementChild.textContent!==action)b.lastElementChild.textContent=action;
    b.classList.toggle('ready',match||dive||!q.open||!!window||call===2||(!!reply||high)&&!q.beat);
    b.classList.toggle('charging',t<24&&q.beat>0);b.style.setProperty('--rearm',(100-100*q.beat/beatSpan)+'%');
    b.classList.toggle('smallBeat',touchUI&&q.open&&t<24&&!rise&&!reply&&!call);
    b.classList.toggle('silver',window===2||call===2||(reply===2||high)&&!q.beat);
    setText('sparkHint',dive||match||wake?'':!q.open?'Catch it, Tuck!':t>24?window===2?'Now!':window?'Catch on silver':'Watch the ring close':
       call?(call===2?'Now!':'Wake Edda on silver'):
       reply?(q.beat?'':reply===2?'Now!':t<replySilver?(CALM?'On silver':'Watch the lights meet'):'Together!'):
       rise?(q.beat?'':high?'Now!':t<sparkLiftStart?'High star ahead':''):
       helm?tip.words:'');
    if(stolen&&!stolen.win)magpieHint(stolen,q,reply,rise,high,window);
 }
 const fade=Math.max(ss(.49,-.04,t)*ss(-.64,-.01,t)*.28,q.hit*.19,q.impact*.51);
 $('sparkWash').style.opacity=CALM?0:fade;
 const letterbox=ss(1,-.17,t)+ss(32,35.1,t)*ss(38,36.6,t);
 $('sparkFlight').style.setProperty('--bar',(letterbox*(slim?2.8:5.17)).toFixed(2)+'vh');
}
function sparkFrame(dt){
 const f=sparkFlight;if(!f)return;
 if(f.board){morrowBoardFrame(f,dt);return;}
 if(f.paused||f.drill&&morrowWait(f,dt))return;
 if(f.rescue?.line){morrowRescueSwing(f,dt);return;}
 const q=f.q;
 const has=(a,b)=>+(down.has(a)||down.has(b));
 const input={steer:has('r','cr')-has('l','cl')+f.dragX+(padUI?f.padX:0),
    dive:has('f','cu')-has('b','cd')+f.dragY+(padUI?f.padY:0),tap:f.tap};
 f.clock+=Math.min(.1,dt);
 while(f.clock>=STEP&&!q.ended){
    if(input.tap&&!q.open&&!q.queued&&q.t<.42){
       f.stamp=q.t;sparkAccent(q,'wake');
    }
    if(f.tape)morrowWrite(f.tape,input);
    sparkStep(q,input,(e,g)=>{
       if(e==='beat'){f.reply?.beat(q);f.spout?.beat(q);}
       const gift=f.thief&&magpiePress(q,f.thief,e,g);
       if(gift)magpieSound(gift);
       sparkAccent(q,e,g);
    });
    if(f.drill?.study)morrowStudyFrame(f.drill.study,q,input);
    pilotListen(f,q,input);
    if(f.tape&&q.t>=sparkLand)f.flight=morrowRemember(morrowCards,f);
    if(f.race&&q.next&&!f.race.stars?.[q.next-1]){
       f.race.stars=f.race.stars||[];f.race.stars[q.next-1]=q.tick;
    }
    input.tap=f.tap=false;f.clock-=STEP;
    if(f.drill&&morrowDone(f))return;
    if(f.rescue){
       if(!f.dive&&offerDive(f))callDive(f);
       if(q.t>=sparkLand){morrowRescueCast(f);return;}
    }
    if(f.dive&&q.t>=sparkLand){sparkEnd();return;}
    if(f.race?.meet&&!f.drill&&q.t>=sparkLand){sparkEnd();return;}
 }
 if(q.ended){sparkEnd();return;}
 finSound(f,q);
 const guide=f.thread;
 if(q.t<0||q.t>=sparkLand){
    if(sparkStage)sparkStage.root.visible=false;
    const opening=q.t<0;
    filmT=opening?(q.t+sparkLaunch)/sparkLaunch*(dispatchCut-.001):
       lerp(dispatchBeach,dispatchEnd-.002,sat((q.t-sparkLand)/(sparkHome-sparkLand)));
    if(!opening&&roundFilm.beat!==2){letter.open=0;closeFolds();POSE.sq=.57;}
    dispatchFrame(0,true,dt);
 }else{
    sparkPaint(q,dt,guide);sparkScore(q);
 }
 sparkWords(q,input,guide);
 if(f.race?.meet)morrowLap(f);
}
$('sparkReel').onclick=()=>studioPlay(()=>sparkTitle());
$('postReel').onclick=()=>studioPlay(()=>sparkTitle(true));
$('sparkPause').onclick=()=>sparkPause(true);
$('sparkResume').onclick=()=>sparkPause(false);
$('sparkSkip').onclick=$('sparkOut').onclick=()=>sparkEnd(true);
$('sparkRetry').onclick=sparkBeginAgain;
$('sparkMute').onclick=()=>{toggleAudio();sparkSoundIcon();canvas.focus({preventScroll:true});};
$('sparkRescue').onclick=e=>{if(!e.detail)sparkPull();};
$('sparkRescue').onpointerdown=e=>{
 e.preventDefault();if(e.pointerType==='touch'&&!touchUI)setTouch(true);sparkPull();
};
$('sparkAction').onclick=e=>{if(!e.detail)sparkActionPress();};
$('sparkAction').onpointerdown=e=>{
 e.preventDefault();if(e.pointerType==='touch'&&!touchUI)setTouch(true);sparkActionPress(e.pointerId);
};
$('sparkHands').onpointerdown=e=>{
 const f=sparkFlight;if(!f||f.paused||f.board)return;
 e.preventDefault();
 if(e.pointerType==='touch'&&!touchUI)setTouch(true);
 if(e.clientX>innerWidth*.52&&e.pointerType==='touch'){sparkTap();return;}
 if(f.hand)return;
 f.hand={id:e.pointerId,x:e.clientX,y:e.clientY,move:0};
 $('sparkHands').setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'){
    const s=$('sparkStick');s.style.left=e.clientX-46+'px';s.style.top=e.clientY-46+'px';
    s.firstElementChild.style.transform='none';s.hidden=!f.q.open||!!f.q.save;
 }
};
$('sparkHands').onpointermove=e=>{
 const f=sparkFlight,h=f?.hand;if(!h||h.id!==e.pointerId)return;
 const x=e.clientX-h.x,y=h.y-e.clientY,d=Math.hypot(x,y);
 h.move=Math.max(h.move,d);f.dragX=x/Math.max(36,d);f.dragY=y/Math.max(36,d);
 $('sparkStick').firstElementChild.style.transform='translate('+f.dragX*34+'px,'+-f.dragY*34+'px)';
};
$('sparkHands').onpointerup=$('sparkHands').onpointercancel=$('sparkHands').onlostpointercapture=e=>{
 const f=sparkFlight,h=f?.hand;if(!h||h.id!==e.pointerId)return;
 if(e.type==='pointerup'&&h.move<9)sparkTap();
 f.hand=null;f.dragX=f.dragY=0;show('sparkStick',false);
};
