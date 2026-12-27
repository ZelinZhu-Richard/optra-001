/* Playback, takeovers and free rewind have their own transport. A seek
   simulates silently, without dispatching a chain of old sounds or notes. */
const cardDesk={
 reel:null,seeking:false,running:false,manual:false,armed:false,connection:false,own:false,foreign:false,
 glass:false,dirty:true,carry:0,rewind:false,slow:0,held:new Set(),jump:false,use:false,
 pointer:null,x:0,y:0,forecast:null,age:0,latest:null
};
function quietSteps(fn){
 const d=cardDesk;
 d.seeking=true;
 try{fn();}finally{d.seeking=false;}
}
function cardClockAt(t){
 const seconds=Math.floor(t/12);
 return Math.floor(seconds/600)+':'+String(Math.floor(seconds/10)%60).padStart(2,'0')+'.'+seconds%10;
}
function returnCard(){
 if(mode!=='postcard')return;
 const d=cardDesk;
 holdCard();d.reel=null;d.held.clear();
 if(location.hash.startsWith('#postcard=')||location.hash==='#hill'){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 WX=d.forecast;d.forecast=null;BITS.length=smokes.length=0;fallLeaves.clear();
 liveT=d.age;simClock=0;burntCells=0;
 goHome();skyClothes();onSim(0);
 if(!minuteReturn()&&padUI)padFocus($('openCards'));
}
function cardSyncTrack(){
 const a=cardDesk.reel,ticks=$('cardTicks');
 ticks.replaceChildren();
 let last=-30;
 for(let i=0;i<a.words.length;i++){
    const edge=a.act.id==='swallow'?i>0&&(a.words[i]^a.words[i-1])&4096:a.words[i]&3072;
    if(!edge||i-last<18)continue;
    const stop=document.createElement('i');
    stop.style.left=(100*i/a.words.length)+'%';
    ticks.append(stop);last=i;
 }
}
function loadCard(index=0,record=null,fromLink=false){
 if(mode!=='title'&&mode!=='postcard')return;
 const d=cardDesk;
 if(mode==='title'){d.forecast=WX;d.age=liveT;d.glass=false;}
 if(!fromLink)startSound();
 switchTo('postcard');
 cardHandsOff();d.slow=0;d.own=d.manual=d.armed=d.connection=false;d.rewind=false;d.carry=0;
 d.foreign=!!record;
 quietSteps(()=>{
    d.reel=makePostcard(index,record?.words);
    if(trip.swallow){
       prepScene();d.reel.follow(leafReplay());
       if(record)d.reel.seek(record.shutter);
    }else{
       if(record)d.reel.seek(record.shutter);
       prepScene();
    }
    skyClothes();
 });
 const a=d.reel,{act}=a;
 setText('cardTitle',act.name);setText('cardPlace',act.place);setText('cardTask',act.goal);
 setText('cardIssue','0'+(index+1)+' / 0'+postcardActs.length);
 $('cardSeek').max=String(act.length);
 d.running=!record;d.dirty=true;
 d.latest=null;
 cardSyncTrack();syncCardPose();cardInfo();
 $('cardTake').blur();if(document.activeElement?.id==='openCards')document.activeElement.blur();
}
function flipCard(direction){
 loadCard((cardDesk.reel.index+postcardActs.length+direction)%postcardActs.length);
}
function cardHandsOff(){
 const d=cardDesk;
 d.held.clear();d.jump=d.use=false;d.diving=null;d.x=d.y=0;d.pointer=null;
 $('cardStick').firstElementChild.style.transform='translate(0,0)';
}
function syncCardPose(){
 const d=cardDesk;
 d.dirty=true;
 BITS.length=smokes.length=0;fallLeaves.clear();
 if(trip.firstPost){printPage();drawSlipstream.clear();hillPrints.reset();}
 if(trip.swallow)printPage();
 else{letter.open=+(P.state==='glide');closeFolds();}
 skyPost.reset();
 SHIFT.x=SHIFT.y=SHIFT.z=0;
 cardShot(d.reel);
 onSim(0);growth.fill(1);drawPlants(true);paintState(1);
 for(const q of LT){
    if(q.to){[q.x,q.y,q.z]=q.to;q.k=Math.min(q.to[3],2.3);}
    else q.k=0;
 }
 if(trip.swallow)return;
 const time=clock;
 POSE.ph=POSE.cph=POSE.sq=0;
 poseTuck(.48,time);moveScarf(.65);foldLetter(.43,time);
}
function holdCard(){
 const d=cardDesk;
 d.running=d.rewind=false;d.carry=0;cardHandsOff();silenceWeather();
 if(d.reel)cardInfo();
}
function seekCard(n){
 const d=cardDesk;
 if(mode!=='postcard'||!d.reel)return;
 d.running=d.manual=d.armed=d.connection=false;d.carry=d.slow=0;
 cardHandsOff();silenceWeather();
 quietSteps(()=>d.reel.seek(n));
 syncCardPose();cardInfo();
}
function toggleCard(){
 const d=cardDesk;
 if(d.running){holdCard();return;}
 if(d.reel.tick===d.reel.act.length)seekCard(0);
 if(d.armed)takeCard();
 d.running=true;
 startSound();cardInfo();
}
function armCard(){
 const d=cardDesk,a=d.reel;
 if(d.manual||d.armed){
    // See what you did, including the approach to your first input.
    seekCard(0);d.running=true;cardInfo();return;
 }
 if(connectionReady(a)){
    seekCard(a.act.cue);
    d.armed=d.connection=true;d.slow=1.46;
    cardInfo();$('cardTake').blur();return;
 }
 const end=a.tick===a.act.length;
 if(end)seekCard(a.act.cue);
 if(end||d.running){takeCard();d.slow=end?2.21:1.2;}
 else{holdCard();d.armed=true;}
 cardInfo();$('cardTake').blur();
}
function takeCard(){
 const d=cardDesk,a=d.reel;
 if(!a||d.rewind)return;
 if(a.tick===a.act.length)seekCard(a.act.cue);
 if(!d.manual){
    const here=a.tick;
    // Plot the untaken path before taking the scissors to the tape.
    quietSteps(()=>{a.seek(a.act.length);a.seek(here);});
    a.branch();cardSyncTrack();d.own=true;d.foreign=false;
    d.manual=true;syncCardPose();
 }
 d.armed=false;d.running=true;
}
function cardWordNow(){
 const d=cardDesk,f=controller.frame;
 const k=code=>d.held.has(code)?1:0;
 const x=k('KeyD')-k('KeyA')+d.x+f.x,y=k('KeyW')-k('KeyS')+d.y+f.y;
 // The swallow card flies straight until steered. Each tap changes
 // pitch once. After a rewind, use the last played input as the latch.
 const swallow=d.reel.act.id==='swallow';
 const run=swallow?!!IN.sprint!==!!d.jump:k('ShiftLeft')||k('ShiftRight')||f.run||d.diving!=null;
 const v=cardWord(x,swallow?0:y,!swallow&&d.jump,d.use,run);
 d.jump=d.use=false;return v;
}
function cardKey(e){
 const d=cardDesk,a=d.reel,k=e.code;
 if(e.altKey||!a)return;
 if(k==='Escape'){e.preventDefault();if(!e.repeat)returnCard();return;}
 if(!['Space','KeyR','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyF','KeyX','KeyP','KeyT','KeyV','ArrowLeft','ArrowRight','BracketLeft','BracketRight'].includes(k))return;
 if(k==='Space'&&e.target.matches('button:focus-visible')&&!d.manual&&!d.armed)return;
 e.preventDefault();
 if(k==='ArrowLeft'||k==='ArrowRight'){
    seekCard(a.tick+(k==='ArrowLeft'?-1:1)*(e.shiftKey?1:30));return;
 }
 if(e.repeat)return;
 // Shift also modifies arrow-key scrubbing. It must not cut the tape.
 if(k==='ShiftLeft'||k==='ShiftRight'){d.held.add(k);return;}
 if(k==='KeyT'){toggleCardGlass();return;}
 if(k==='KeyV'){printCard();return;}
 if(k==='KeyP'){toggleCard();return;}
 if(k==='BracketLeft'||k==='BracketRight'){flipCard(k==='BracketLeft'?-1:1);return;}
 if(k==='KeyR'){
    seekCard(a.tick-12);d.rewind=true;return;
 }
 if(k==='KeyF'&&a.index!==1&&a.act.id!=='hill'||k==='KeyX'&&a.index!==3||d.rewind)return;
 startSound();takeCard();d.held.add(k);
 if(k==='Space')d.jump=true;
 if(k==='KeyF'||k==='KeyX')d.use=true;
}
function cardPad(f){
 const d=cardDesk,{tap,held}=f;
 if(tap&PAD.b){returnCard();return;}
 if(tap&PAD.menu){toggleCard();return;}
 if(tap&PAD.view){printCard();return;}
 if(tap&PAD.rs){toggleCardGlass();return;}
 if(tap&(PAD.lb|PAD.rb)){flipCard(tap&PAD.lb?-1:1);return;}
 if(held&PAD.lt){
    if(!d.rewind){seekCard(d.reel.tick-12);d.rewind=true;}
    return;
 }
 if(d.rewind){d.rewind=false;cardInfo();return;}
 if(tap&PAD.y){armCard();return;}
 if(tap&(PAD.a|PAD.x)||d.reel.tick<d.reel.act.length&&(f.x||f.y)){
    takeCard();
    if(tap&PAD.a)d.jump=true;
    if(tap&PAD.x)d.use=true;
 }
}
function toggleCardGlass(){
 cardDesk.glass=!cardDesk.glass;cardDesk.dirty=true;cardInfo();
}
$('openCards').onclick=()=>loadCard();
$('cardPrev').onclick=()=>flipCard(-1);$('cardNext').onclick=()=>flipCard(1);
$('cardClose').onclick=returnCard;$('cardPlay').onclick=toggleCard;
$('cardSeek').oninput=e=>seekCard(+e.target.value);
$('cardRewind').onclick=()=>seekCard(cardDesk.reel.tick-240);
$('cardTake').onclick=armCard;$('cardGlass').onclick=toggleCardGlass;
$('cardSound').onclick=()=>{toggleAudio();if(!muted)startSound();cardInfo();};
function cardScreenButton(e,verb){
 e.preventDefault();if(cardDesk.rewind)return;
 startSound();takeCard();cardDesk[verb]=true;
}
$('cardJump').onpointerdown=e=>cardScreenButton(e,'jump');
$('cardFire').onpointerdown=e=>{
 if(!trip.firstPost||P.state!=='glide'){cardScreenButton(e,'use');return;}
 e.preventDefault();
 if(cardDesk.rewind)return;
 startSound();takeCard();
 cardDesk.diving=e.pointerId;
 try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
};
for(const type of ['pointerup','pointercancel','lostpointercapture']){
 $('cardFire').addEventListener(type,e=>{if(cardDesk.diving===e.pointerId)cardDesk.diving=null;});
}
const cardStick=$('cardStick');
function dragCardStick(e){
 const d=cardDesk;if(d.pointer!==e.pointerId)return;
 const r=cardStick.getBoundingClientRect(),rate=r.width*.36;
 const v=padVector((e.clientX-r.left-r.width/2)/rate,-(e.clientY-r.top-r.height/2)/rate,.08);
 d.x=v.x;d.y=v.y;
 cardStick.firstElementChild.style.transform='translate('+v.x*rate+'px,'+-v.y*rate+'px)';
}
cardStick.onpointerdown=e=>{
 e.preventDefault();const d=cardDesk;if(d.pointer!==null)return;
 startSound();takeCard();d.pointer=e.pointerId;
 try{cardStick.setPointerCapture(e.pointerId);}catch{}
 dragCardStick(e);
};
cardStick.onpointermove=dragCardStick;
cardStick.onlostpointercapture=cardStick.onpointercancel=cardStick.onpointerup=e=>{
 const d=cardDesk;if(d.pointer!==e.pointerId)return;
 d.pointer=null;d.x=d.y=0;cardStick.firstElementChild.style.transform='translate(0,0)';
};
function cardFrame(elapsed){
 const d=cardDesk,a=d.reel;if(!a||d.rendering)return;
 if(d.rewind){
    const t=Math.round(elapsed*360);
    if(a.tick>0)seekCard(a.tick-Math.max(1,t));
 }
 if(!d.running&&!d.dirty)return;
 let dt=0;
 if(d.running){
    let factor=d.slow>0?.46+.54*(1-ss(0,.61,d.slow)):1;
    if(d.manual&&trip.swallow&&trip.swoop?.fall&&a.score.stamps<3){
       // Only slow the presentation clock. The ink still records every
       // decision at 120 Hz, even if two landings are very close.
       const q=trip.swoop;
       factor=Math.min(factor,q.armed?.26:lerp(.49,1,ss(7,13,q.depth)));
    }
    d.slow=Math.max(0,d.slow-elapsed);
    d.carry+=elapsed*120*factor;
    const stamp=a.score.stamps;
    while(d.carry>=1&&a.tick<a.act.length){
       if(d.manual){
          const word=cardWordNow(),changed=trip.swallow&&IN.sprint!==!!(word&4096);
          a.drive(word);
          if(changed||word&3072)cardSyncTrack();
       }else a.advance();
       dt+=STEP;d.carry--;
    }
    if(d.diving!=null&&P.state!=='glide')d.diving=null;
    if(stamp<a.score.stamps){
       if(a.index===0)pipChirp();
       if(!trip.swallow&&!trip.firstPost&&(a.index!==3||a.score.stamps===3))sfx(a.score.stamps===3?'letter':'pick');
       puff(P.x,P.y+1,P.z,13,'star');
    }
    if(a.tick===a.act.length){
       d.slow=0;d.manual=false;holdCard();
    }else soundscape(dt);
 }
 if((trip.swallow||trip.firstPost)&&inked!==STAT.track.length)inkPage();
 cardShot(a);liveT=clock-dt;draw(dt);cardPen(a,d.glass);cardInfo();d.dirty=false;
}
