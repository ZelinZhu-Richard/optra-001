/* This screening owns a loose practice print for its whole life.
   Returning from a scene projects the print again up to that shot. */
let sunReel=null;
const sunFilmReturns=new WeakMap();
function leaveSunWeather(){
 show('firstBeat',false);
 const seat=sunFilmReturns.get(journal);
 if(!seat)return;
 if(WX===seat.sky)WX=seat.daily;
 readWeather(clock);castLee(true);
}
function sunCinemaRow(icon){
 const back=sunFilmReturns.has(journal);
 if(!back&&(journal.road?.arrows||trip.road||trip.high||horiz(P,noonDial)>9))return '';
 return '<button data-play-sun>'+icon('▶','#8b331c')+'<span>'+(back?'Back to the film':'Watch &amp; take over')+'</span><b>18 scenes →</b></button>';
}
function sunDirection(d){
 const k=d.shot;
 const [bow,jump,hand]=solarKeys();
 if(k<3){
    if(d.tick<112)return 'Hold '+bow+'. Release on white, then press '+jump+' twice.';
    if(P.state!=='glide')return jump+' opens the letter in midair.';
    return 'Draw with '+bow+' before each flower. Release on white.';
 }
 if(k===3)return 'Keep reading with '+(touchUI?'Next':hand)+'. Find three clues to Oriel’s address.';
 if(k===4)return 'Release '+bow+' as the peach crosses the gold arc.';
 if(k===5)return 'Move until the panes line up. Press '+(touchUI?'Lock':hand)+' to join them.';
 if(k===6)return jump+' clears a low wave. '+(touchUI?'Parry':hand)+' returns the high one.';
 if(k<=10){
    const g=trip.high?.game;
    if(g?.state==='rise')return 'When Mora opens her wings, draw with '+bow+'.';
    if(g?.state==='shift')return 'Watch for two waves. Jump the low one. Return the high one.';
    if(g?.state==='open')return 'Get close and press '+(touchUI?'Cut':hand)+' to cut the knot.';
    if(g?.state==='lens')return 'Stand in gold and fire '+bow+' through the seal.';
    return 'Shoot with '+bow+'. '+jump+' clears red waves. '+(touchUI?'Parry':hand)+' returns blue ones.';
 }
 if(k<=12)return 'Steer through the stars. Press '+(touchUI?'Beat':jump)+' for the high ones.';
 if(k===13)return 'Deliver a reply by firing '+bow+' at the moving lantern.';
 if(k===14)return 'Follow the bell or steer away to fly wherever you like.';
 const dredge=nacreFight();
 if(dredge?.state==='open')return dredge.shot?'Watch the arrow. Draw again if a clasp remains.':'Release '+bow+' on white to cut the glowing clasp.';
 if(dredge?.state==='back')return 'Hook returned. Draw with '+bow+' when the clasp opens.';
 if(dredge?.state==='free')return 'Dive and beat your wings for a pearl wake.';
 if(dredge?.state==='fight'){
    const v=nacreAttack(dredge);
    if(v.left>0){
       const [key,cue]=nacreCue(dredge,v);
       return (key?key+'  ·  ':'')+cue;
    }
 }
 return 'Return the hook with '+(touchUI?'Guard':hand)+'. Then fire '+bow+' at the clasp.';
}
function findSunMoment(tick){
 const d=sunReel;
 if(!d||!Number.isFinite(tick))return;
 if(!d.held)holdSunFilm(true);
 const frame=sunCutFrame(d.cut,tick);
 if(d.frame===frame)return;
 d.frame=frame;d.dirty=d.seeking=true;
 sunBillText(d);
}
function stepSunMoment(direction){
 const d=sunReel;
 if(d)findSunMoment(sunCutStep(d.cut,d.frame)+direction);
}
function showSunMoment(d){
 show('sunLoupe',d.held);
 if(!d.held)return;
 const slider=$('sunSlide'),c=d.cut;
 const now=sunCutStep(c,d.frame),end=sunCutLimit(c);
 if(+slider.max!==end)slider.max=end;
 if(+slider.value!==now)slider.value=now;
 const t=(now/(c.speed*30)).toFixed(2);
 const reading=t+' seconds into '+c.title;
 if(slider.getAttribute('aria-valuetext')!==reading)slider.setAttribute('aria-valuetext',reading);
 setText('sunInstant',t+' s');
}
function sunBillText(d){
 const k=d.shot;
 const elapsed=Math.min(sunLength,Math.floor(d.frame)),last=d.frame>=sunLength;
 const title=d.cut.title;
 const time=Math.floor(elapsed/30);
 setText('sunSceneNo','The Sun Road   ·   '+String(k+1).padStart(2,'0')+' / '+sunScenes.length);
 setText('sunSceneName',title);
 setText('sunCounter',Math.floor(time/60)+':'+String(time%60).padStart(2,'0'));
 const reel=$('sunCuts');
 if(d.listed!==k){
    d.listed=k;
    Array.from(reel.children).forEach((b,j)=>{
       b.classList.toggle('seen',j<k);
       b.setAttribute('aria-current',j===k?'step':'false');
       b.style.removeProperty('--frame');
    });
 }
 reel.children[k].style.setProperty('--frame',clamp((elapsed-d.cut.at)/d.cut.frames,0,1));
 const reading=d.seeking?'':d.held&&!last?sunDirection(d):
    k===3?highRead()?.[1]||'':k===7?moraWords[3][1]:k===10?moraEnding[0][1]:
    k===11?moraEnding[1][1]:last?'The island is yours.':'';
 show('sunCaptions',!!reading);
 if(reading)setText('sunCaptions',reading);
 const audio=AC&&AC.state==='running'&&!muted;
 const bind=(id,label,icon)=>{
    const b=$(id);
    if(b.getAttribute('aria-label')!==label||b.title!==label){
       b.title=label;b.setAttribute('aria-label',label);
       b.querySelector('use').setAttribute('href','#i'+icon);
    }
 };
 bind('sunHold',last?'Replay':d.held?'Play':'Pause',last?'Undo':d.held?'Play':'Hold');
 bind('sunAudio',audio?'Mute':'Enable sound',audio?'Sound':'Mute');
 const atEnd=k===sunScenes.length-1;
 const join=$('sunJoin');
 join.querySelector('kbd').hidden=touchUI&&!padUI;
 join.querySelector('kbd').textContent=padUI?'Y':'E';
 const caption=atEnd&&last?'Fly with Mora':'Play this scene';
 if(join.querySelector('span').textContent!==caption)join.querySelector('span').textContent=caption;
 $('sunStill').disabled=d.seeking||!!d.printing;
 join.disabled=d.seeking;show('sunTurning',d.seeking);
 $('sunShow').classList.toggle('holding',d.held);
 showSunMoment(d);
}
function startSunFilm(link=false,postcard=null){
 const resumePrint=mode==='pause'&&solarPractice()&&openPage==='atlas';
 if(!resumePrint&&mode!=='title')return;
 const seat=resumePrint?sunFilmReturns.get(journal):null;
 if(seat)leaveSunWeather();
 if(!link)startSound();
 turnPage();switchTo('sunshow');
 show('sunNotice',false);
 const frame=seat?.at??postcard?.frame??0,shot=sunSection(frame);
 const cuts=$('sunCuts');
 if(!cuts.children.length)for(const [i,s] of sunScenes.entries()){
    const b=document.createElement('button');
    b.setAttribute('aria-label','Scene '+(i+1)+'. '+s[0]);b.title=s[0];
    b.onclick=()=>turnSunFilm(i);
    cuts.appendChild(b);
 }
 sunReel={...cleanPrint(),shot,cut:sunFootage(shot),frame,held:CALM||!!seat||!!postcard&&!postcard.movie,listed:-1,seeking:true,dirty:true};
 printFlight(sunReel);prepScene();
 $('sunHold').focus({preventScroll:true});
 sunFilmFrame(0);
}
function holdSunFilm(hold){
 const d=sunReel;
 if(!d)return;
 if(!hold&&d.frame>=sunLength)turnSunFilm(0);
 d.held=hold;
 if(hold)silenceWeather();
 sunBillText(d);
}
function turnSunFilm(i){
 const d=sunReel;
 if(!d)return;
 const count=sunScenes.length;
 d.shot=(i+count)%count;d.cut=sunFootage(d.shot);d.frame=d.cut.at;
 d.dirty=d.seeking=true;
 silenceWeather();sunBillText(d);
}
function sunFilmFrame(dt){
 const d=sunReel;
 if(!d)return;
 if(!d.held&&!d.seeking)d.frame=Math.min(sunLength,d.frame+dt*30);
 const k=sunSection(d.frame);
 if(k!==d.shot){
    d.shot=k;d.cut=sunFootage(k);d.dirty=true;
 }
 const cut=d.cut,target=cut.tick+sunCutStep(cut,d.frame);
 if(target<d.tick){printFlight(d);prepScene();}
 // A cut still plays all intervening inputs. Carry long seeks across
 // display frames. No music, camera triggers or skipped scene dialogue
 // should spill across the cut.
 if(d.dirty&&d.tick<cut.tick){
    const start=performance.now(),was=muted;
    muted=true;
    try{
       do{sunProject(d,Math.min(d.tick+68,cut.tick));}
       while(d.tick<cut.tick&&performance.now()-start<8);
    }finally{muted=was;}
    if(d.tick<cut.tick){
       if(!d.seeking){d.seeking=true;silenceWeather();sunBillText(d);}
       return;
    }
 }
 const was=mode,weather=WX,quiet=muted;
 try{
    // Borrow the live lens and stage for this synchronous exposure
    // only. The film never dispatches inputs, writes a save or runs
    // the adventure menu and interaction handlers.
    mode='play';WX=d.weather;
    const before=d.tick;
    if(d.held||target-before>16)muted=true;
    sunProject(d,target);
    const delta=(d.tick-before)*STEP;
    if(d.dirty)cutSunCamera(d);
    if(!d.held)soundscape(dt);
    directSunFilm(d,delta);
    draw(delta);
 }finally{mode=was;WX=weather;muted=quiet;}
 d.dirty=d.seeking=false;
 if(d.frame>=sunLength&&!d.held)holdSunFilm(true);
 sunBillText(d);
}
function joinSunFilm(){
 const d=sunReel;
 if(!d||d.seeking||!takeTheLetter())return;
 const first=sunFirstBeat();
 sunFilmReturns.set(journal,{at:d.frame,sky:d.weather,daily:WX,first});
 WX=d.weather;readWeather(clock);castLee(true);
 sunReel=null;startSound();clearHands();switchTo('play');
 if(location.hash==='#sunfilm')try{history.replaceState(history.state,'',location.href.split('#')[0]+'#sunroad');}catch{}
 CAM.idle=1.1;CAM.bearing=null;CAM.postShot=null;
 CAM.dist=CAM.want=6.6;
 CAM.yaw=IN.cam=d.hand[2];CAM.pitch=IN.pitch=d.hand[3];
 if(d.shot===0&&d.tick===0){
    const q=solarPlace(0);
    CAM.yaw=IN.cam=Math.atan2(P.x-q.x,P.z-q.z);
    CAM.pitch=IN.pitch=.177;
 }
 if(d.shot===3&&highRead()){
    const q=highCounterCat();
    CAM.yaw=IN.cam=Math.atan2(P.x-q.x,P.z-q.z);
    CAM.pitch=IN.pitch=-.156;
 }
 if(trip.high?.game?.kind===1)CAM.yaw=IN.cam=dawnTree().yaw;
 moveCamera(.32);draw(0);solarHud();
 const guide=first?first.type+' the first '+(first.type==='Guard'?'hook':'wave')+'. Press early to queue. ':'';
 setText('solarVoice',d.cut.title+'. Practice. '+guide+'Open the map to return to the film.');
 paintFirstBeat();
 grabMouse();
}
function firstBeatTime(dt){
 if(!solarPractice())return dt;
 const f=sunFilmReturns.get(journal)?.first;
 return f&&!f.done?sunBreath(f,dt,IN):dt;
}
function paintFirstBeat(){
 const f=solarPractice()&&sunFilmReturns.get(journal)?.first;
 const a=sunStillHere(f),on=!!a&&!$('chimeGate').hidden;
 show('firstBeat',on);
 if(!on)return;
 const line=f.queued?f.type+' queued':a.ready?f.type+' now!':'Tap early to queue';
 if(!touchUI&&!a.ready&&!f.queued)setText('solarCue','Queue '+f.type.toLowerCase());
 else setText('solarCue',line);
 if(f.queued)show('solarKey',false);
 setText('firstBeat',f.queued?'On the white band':f.age<1.83?'First move   ·   Slow motion':'First move');
 $('firstBeat').classList.toggle('set',f.queued||a.ready);
}
function leaveSunFilm(){
 if(!sunReel)return;
 sunReel=null;goHome();
 if(padUI)padFocus($('matinee'));
}
function sunFilmKey(e){
 if(e.code==='Tab'||e.altKey||e.isComposing)return;
 if(e.code==='Enter'&&e.target?.tagName==='BUTTON')return;
 if(e.target===$('sunSlide')&&/^(Arrow|Home|End|Page)/.test(e.code))return;
 if(e.code==='Comma'||e.code==='Period'){
    e.preventDefault();stepSunMoment((e.code==='Comma'?-1:1)*(e.shiftKey?12:1));return;
 }
 const fn={KeyP:pressSunScene,Space:()=>holdSunFilm(!sunReel.held),KeyE:joinSunFilm,Escape:leaveSunFilm,
    ArrowLeft:()=>turnSunFilm(sunReel.shot-1),ArrowRight:()=>turnSunFilm(sunReel.shot+1)}[e.code];
 if(!fn)return;
 e.preventDefault();if(!e.repeat)fn();
}
function sunFilmPad(f){
 if(f.tap&PAD.b)leaveSunFilm();
 else if(f.tap&PAD.y)joinSunFilm();
 else if(f.tap&PAD.x)pressSunScene();
 else if(f.tap&(PAD.a|PAD.menu))holdSunFilm(!sunReel.held);
 else if(f.tap&PAD.lb)turnSunFilm(sunReel.shot-1);
 else if(f.tap&PAD.rb)turnSunFilm(sunReel.shot+1);
 else if(f.nav==='left'||f.nav==='right'){
    const n=f.nav==='left'?-1:1;
    if(sunReel.held)stepSunMoment(n);
    else turnSunFilm(sunReel.shot+n);
 }
}
$('sunSlide').oninput=e=>findSunMoment(e.target.valueAsNumber);
$('sunBill').onclick=()=>studioPlay(()=>startSunFilm());
$('sunJoin').onclick=joinSunFilm;
$('sunLeave').onclick=leaveSunFilm;
$('sunPrev').onclick=()=>turnSunFilm(sunReel.shot-1);
$('sunNext').onclick=()=>turnSunFilm(sunReel.shot+1);
$('sunHold').onclick=()=>holdSunFilm(!sunReel.held);
$('sunAudio').onclick=()=>{
 if(AC&&AC.state==='running'&&!muted)toggleAudio();
 else{if(muted)toggleAudio();startSound();}
 sunBillText(sunReel);
};
addEventListener('blur',()=>{if(mode==='sunshow')holdSunFilm(true);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='sunshow')holdSunFilm(true);});
