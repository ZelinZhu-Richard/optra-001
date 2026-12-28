function crewSkyScreen(d){
 const a=d.crane;
 if(!a||!d.q?.alba||a.folding||d.part!=='crane')return;
 const open=demo=>{
    crewSilence(d);crewDropHands(d);
    a.skyDemo=demo;d.q=demo;d.retake=null;d.suspended=false;
    crewReadyPortrait(d);crewResetHUD(d);
    crewSkyHighlights(d);
 };
 if(a.skyDemo){open(a.skyDemo);return;}
 const job=crewSkyDemoBegin();
 if(!job)return;
 const src=d.q;
 a.folding=true;
 const build=()=>{
    if(companyDesk!==d||d.crane!==a||d.q!==src||d.part!=='crane'){
       a.folding=false;return;
    }
    const start=performance.now();
    let status;
    do{status=crewSkyDemoStep(job,96);}while(!status&&performance.now()-start<7);
    if(!status){
       const note=$('crPage').querySelector('.crRainInfo');
       if(note)note.textContent='Gathering the flock…';
       requestAnimationFrame(build);return;
    }
    a.folding=false;
    if(status<0){crewChange(d,'crane');return;}
    open(job.q);
 };
 build();
}
function crewSkyHighlights(d){
 const reel=crewSkyReel(d.q.watchTape);
 if(!reel)return;
 const at=reel.moments[0].from;
 crewWatchOpen(d,{reel,at,lens:3,rate:2,reelTime:0,play:!CALM&&d.book.cinema!==false},true);
}
function crewSkyAdvance(w,dt){
 if(w.play&&!w.drag)w.reelTime+=Math.min(.1,dt)*120*CREW_WATCH_SPEED[w.rate];
 const reel=w.reel;
 if(w.reelTime>=reel.duration){
    w.reelTime=reel.duration;
    if(w.play){w.play=false;crewWatchClean(w,false);}
 }
 const step=crewSkyReelAt(reel,w.reelTime);
 w.at=step.tick;w.chapter=step.i;
}
function crewSkyAction(d,word){
 const w=d.watch;
 if(w.print)return false;
 if(!w.reel){
    if(word!=='watchcut'||!d.q.alba)return false;
    crewSkyHighlights(d);return true;
 }
 switch(word){
    case 'watchcut':case 'watchfull':
       crewWatchOpen(d,{at:w.q?.real??w.at,lens:w.lens,angle:w.angle,tilt:w.tilt,zoom:w.zoom,play:false},true);
       return true;
    case 'watchplay':
       if(w.reelTime>=w.reel.duration)w.reelTime=0;
       w.play=!w.play;
       if(w.play&&!muted)startSound();
       break;
    case 'watchprev':case 'watchprior':case 'watchnext':case 'watchstep':{
       const forward=word==='watchnext'||word==='watchstep',list=w.reel.moments;
       const i=clamp((w.chapter??0)+(forward?1:-1),0,list.length-1);
       w.reelTime=forward&&i===w.chapter?w.reel.duration:list[i].start;
       break;
    }
    case 'watchsound':toggleAudio();if(!muted)startSound();crewWatchMount(d,'watchsound');return true;
    default:return false;
 }
 d.dirty=true;
 return true;
}
