/* The watch borrows the live island, never its save slot. The held
   party keeps its enemies, location, stamina and clocks. Only one
   renderer and set of shadow maps are resident at a time. */
function crewAlbaOpen(d,from='',borrow=false){
 if(!d||d.crane||d.post||d.foldTrip||d.q&&!d.q.carbon&&!d.q.port)return false;
 const local=d.origin==='play'||d.origin==='pause';
 const anchor=local?{S:STAT,book:journal}:saved();
 const mail=crewAlbaMail(anchor?.S,anchor?.book);
 const parked={q:d.q,eye:d.view?.eye,from:from||d.part,reading:d.reading,
    suspended:d.suspended,focus:d.focusPoint,prior:d.soundSerial,
    near:camera.near,far:camera.far,fov:camera.fov,zoom:camera.zoom};
 crewDropHands(d);crewSilence(d);
 d.crane={parked,mail,started:false,elapsed:0,mode:'',cut:'',lead:d.q?.front??d.book.front,
    level:d.book.level,hand:d.q?.hand??d.book.hand,banner:'',practice:false,
    sample:0,drop:-1,saved:true,dirty:true};
 const root=$('company');
 root.classList.add('crCloud');
 root.setAttribute('aria-label','One More Circle');
 $('crHelp').setAttribute('aria-label','Duel controls');
 $('crHelp').title='Duel controls (H)';
 if(borrow)crewVigilSetup(d);
 else crewAlbaPrepare(d,true);
 return true;
}
function crewAlbaPrepare(d,menu=false,again=false){
 d.retake=null;
 $('company').setAttribute('aria-label','One More Circle');
 const a=d.crane,b=crewReadRecord(d.book);
 b.front=a.lead;b.level=a.level;b.hand=a.hand;
 // The expedition's plate and gear are available. No charges,
 // party wounds or position can cross back over this boundary.
 const field=quirePaper(false,true);
 const paper=readCarbonLedger({visited:true,lead:a.lead});
 const pos={x:0,y:field.bed(0,187),z:187,yaw:0};
 const q=crewCarbonBegin(field,b,paper,pos,{quiet:true});
 const w=crewAlbaBegin(q,{t:menu?2391:930,arrive:true,letter:a.mail.given,
    home:a.mail.home||b.crane.home,soft:CALM||!b.cinema});
 crewSilence(d);crewDropHands(d);
 // Release effects and rig caches bound to the previous field.
 crewTakeStage(d,q.field);
 d.q=q;
 a.mode='';a.banner='';a.cut='';a.sample=0;a.drop=-1;a.started=!menu;a.elapsed=0;
 d.overlay.end=0;d.retreat=false;
 crewReadyPortrait(d);crewResetHUD(d);
 const v=d.view;
 v.cam.far=1700;
 if(menu){
    w.mode='cover';
    w.storm=.121;w.gaze=.291;
    crewAlbaBoard(q,w.keeper,0,-.12,w.pose.yaw+Math.PI);
    crewAlbaBoard(q,crewLead(q),0,6.7);
    const who=w.keeper.iro.film;
    who.chin=.033;who.soft=.57;
    crewChange(d,'crane');
 }else{
    if(!muted)startSound();
    crewWatchRecord(q);
    if(again||a.practice)w.skip=true;
    crewChange(d,'play');
 }
 crewAlbaCurtainUI(d,q,true);
}
function crewAlbaExit(d){
 const a=d?.crane;
 if(!a)return;
 const park=a.parked;
 if(d.watch)crewAfterDispose(d.watch);
 d.retake=null;d.watch=null;
 crewSilence(d);crewDropHands(d);
 const root=$('company');
 root.classList.remove('crCloud','crCloudFilm','crCloudCatch','crCinema');
 root.setAttribute('aria-label','The Drowned Press');
 root.style.removeProperty('--cut');delete root.dataset.circle;
 $('crHelp').setAttribute('aria-label','Combat guide');
 $('crHelp').title='Combat guide (H)';
 show('crRain',false);
 Object.assign(camera,{near:park.near,far:park.far,zoom:park.zoom,fov:park.fov});
 camera.clearViewOffset();camera.updateProjectionMatrix();
 if(location.hash==='#crane'||location.hash==='#secondsky'||location.hash==='#iro'||location.hash==='#afterimage'){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 d.q=park.q;d.crane=null;d.retreat=false;d.suspended=false;
 if(park.from==='direct'){
    if(!d.q){leaveCompany();return;}
 }
 crewTakeStage(d,d.q?.field||d.field);
 d.suspended=park.suspended;d.reading=park.reading;d.focusPoint=park.focus;
 if(d.q)crewReadyPortrait(d);
 d.view.eye=park.eye||crewLens(crewLead(d.q||d.cover));
 crewResetHUD(d);
 d.soundSerial=d.q?.serial||park.prior||0;
 if(d.q){
    d.overlay.cursor=d.q.serial;
    crewFXTick(d,d.q,0,(d.pw||innerWidth)/(d.ph||innerHeight));
    if(park.from==='play'){d.suspended=true;crewUnpause(d);}
    else crewChange(d,park.from,'crane');
 }else crewChange(d,'hub','crane');
}
function crewAlbaSkip(d){
 const w=d?.q?.alba;
 if(d?.crane&&d.part==='play'&&w&&w.mode!=='duel'&&w.mode!=='lift'){
    w.skip=true;d.carry=Math.max(d.carry,1);
    return true;
 }
 return false;
}
function crewAlbaBack(d){
 if(d.watch){crewWatchCommand(d,'watchquit');return;}
 if(d.retake&&d.part==='result'){crewAfterBack(d,true);return;}
 if(d.part==='play'){crewRest(d);return;}
 if(d.part==='rest'){crewUnpause(d);return;}
 if(d.part==='rainhelp'){
    crewChange(d,d.suspended?'rest':'crane','rainhelp');return;
 }
 crewAlbaExit(d);
}
function crewAlbaCommand(d,action){
 if(/^moment-[012]$/.test(action)){crewMomentPage(d,Number(action.slice(-1)));return;}
 if(d.watch){crewWatchCommand(d,action);return;}
 const a=d.crane,[word,arg]=action.split('-'),n=Number(arg);
 switch(word){
    case 'back':crewAlbaBack(d);return;
    case 'resume':crewUnpause(d);return;
    case 'rainquit':crewAlbaExit(d);return;
    case 'watch':crewWatchOpen(d);return;
    case 'skyshow':crewSkyScreen(d);return;
    case 'aftershow':crewMomentOpen(d);return;
    case 'afterexample':
       if(d.retake?.drill){crewMomentPage(d,d.retake.drill.index);crewMomentPlay(d);}
       return;
    case 'afteropen':crewAfterPick(d);return;
    case 'afteragain':crewAfterStart(d,true);return;
    case 'afterback':crewAfterBack(d,true);return;
    case 'afterecho':if(d.retake)d.retake.draw=!d.retake.draw;break;
    case 'vigil':crewVigilSetup(d);return;
    case 'vigilgo':if(d.q?.vigil)crewVigilSetup(d,false);return;
    case 'canopy':crewVigilChoose(d,n);return;
    case 'calliro':crewTakeIro(d);return;
    case 'raindesk':crewAlbaPrepare(d,true);return;
    case 'rainstart':if(d.part==='crane')crewAlbaPrepare(d);return;
    case 'rainagain':crewAlbaPrepare(d,false,true);return;
    case 'rainstory':crewAlbaPrepare(d);return;
    case 'rainlead':
       if(!Number.isInteger(n)||n<0||n>=8||d.part!=='crane')return;
       a.lead=n%4;a.hand=(a.hand&~(1<<a.lead))|((n>>2)<<a.lead);break;
    case 'rainlevel':a.level=(a.level+1)%3;break;
    case 'guide':case 'atlas':
       if(d.part==='play')crewRest(d);
       if(d.part==='rainhelp'){crewAlbaBack(d);return;}
       crewChange(d,'rainhelp');return;
    case 'rainhelp':crewChange(d,'rainhelp');return;
    case 'rainmotion':d.book.cinema=!d.book.cinema;crewKeepRecord(d,store);break;
    case 'raincues':d.book.cues=!d.book.cues;crewKeepRecord(d,store);break;
    case 'mute':toggleAudio();if(!muted){startSound();crewChime('port');}break;
    default:return;
 }
 crewChange(d,d.part,action);
}
function crewAlbaKey(d,e){
 if(d.watch)return crewWatchKey(d,e);
 const key=e.code;
 if(d.part==='play'){
    if(['Enter','Space','KeyF'].includes(key)&&!e.repeat&&crewAlbaSkip(d)){
       e.preventDefault();return true;
    }
    if(['KeyH','KeyM'].includes(key)){
       e.preventDefault();if(!e.repeat)crewAlbaCommand(d,'guide');return true;
    }
 }
 if(d.part==='crane'&&d.q?.vigil){
    if(key==='Digit1'||key==='Digit2'){
       e.preventDefault();if(!e.repeat)crewVigilChoose(d,key==='Digit2'?1:0);return true;
    }
    return false;
 }
 if(d.part==='crane'&&['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8'].includes(key)){
    e.preventDefault();
    if(!e.repeat)crewAlbaCommand(d,'rainlead-'+(Number(key.slice(5))-1));
    return true;
 }
 return false;
}
function crewAlbaChapter(d,dt,aspect){
 if(d.q?.vigil)return crewVigilFrame(d,dt,aspect);
 if(d.part==='vigilfilm'&&d.watch)return crewWatchFrame(d,dt,aspect);
 const a=d.crane,q=d.q,w=q.alba,v=d.view;
 const play=d.part==='play',cover=d.part==='crane',score=d.part==='result';
 if(!play&&!d.dirty&&(!score&&!cover||CALM||d.age-a.sample<.033))return;
 if(play){
    if(!d.retake||!crewAfterWait(d,d.retake,dt)){
       crewDriveClock(d,q,dt);
       if(d.retake)crewAfterAdvance(d.retake);
    }
    if(a.mode!==w.mode){
       const status=w.mode;
       a.mode=status;
       // A display frame can contain several simulation steps. Release
       // stale inputs even when we arrive partway into the next shot.
       crewDropHands(d);
       if(status!=='lift'&&status!=='duel'){
          crewResetHUD(d);d.overlay.cursor=q.serial;
       }
       if(status==='won'||status==='retry'){
          if(crewAlbaCredit(d.book,q))a.saved=crewKeepRecord(d,store);
          crewSilence(d);
          crewChime(status==='won'?'victory':'fall');
          crewChange(d,'result');
       }
    }
    if(d.part==='play'&&!d.retake?.hold)crewAudioFrame(d,q);
 }else if((score||cover)&&!CALM){
    const delta=d.age-a.sample;
    a.elapsed+=Math.min(.087,delta)*120*(cover?.531:.737);
    while(a.elapsed>=1){crewStep(q);a.elapsed--;}
 }
 a.sample=d.age;
 // No simulation on the shore advances while the watch is in the air.
 const t=liveT;
 try{
    liveT=w.t*CREW_DT;
    crewFXTick(d,q,play?dt:0,aspect);
 }finally{liveT=t;}
 if(d.part==='play'&&(w.mode==='duel'||w.mode==='lift'))crewHUD(d,q,dt,aspect);
 crewAlbaCurtainUI(d,q);
 d.dirty=false;
}
$('crRainSkip').onclick=()=>crewAlbaSkip(companyDesk);
$('crRainPause').onclick=()=>crewRest();
