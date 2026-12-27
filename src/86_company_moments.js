function crewMomentOpen(d,i=0){
 if(!d.crane||!d.q?.vigil||d.crane.projecting)return;
 const a=d.crane;
 if(a.demo){crewMomentPage(d,i);return;}
 const job=crewMomentBegin();
 if(!job)return;
 a.projecting=true;
 const src=d.q,valid=()=>companyDesk===d&&d.crane===a&&d.q===src&&d.part==='crane';
 const end=()=>{a.projecting=false;};
 const build=()=>{
    if(!valid()){end();return;}
    const start=performance.now();
    let status=0;
    do{status=crewMomentStep(job,84);}while(!status&&performance.now()-start<8);
    if(!status){
       const note=$('crPage').querySelector('.crRainInfo');
       if(note)note.textContent='Folding the clock…';
       requestAnimationFrame(build);return;
    }
    end();
    if(status<0){crewChange(d,'crane');return;}
    a.demo=job.q;
    crewMomentPage(d,i);
 };
 build();
}
function crewMomentPage(d,i){
 const a=d.crane;
 if(!a?.demo||!Number.isInteger(i)||i<0||i>=CREW_MOMENTS.length)return;
 if(d.watch)crewAfterDispose(d.watch);
 crewSilence(d);crewDropHands(d);
 d.q=a.demo;d.retake=null;d.suspended=false;d.watch=null;
 crewReadyPortrait(d);crewResetHUD(d);
 const {at,angle,lens,tilt,zoom}=CREW_MOMENTS[i];
 a.moment=i;
 crewWatchOpen(d,{lens,tilt,angle,zoom,at,play:false,moment:i},true);
}
function crewMomentPlay(d){
 const i=d.watch.moment;
 d.watch.moment=null;
 d.watch.at=Math.max(0,CREW_MOMENTS[i].at-51);d.watch.play=true;
 d.watch.lens=crewWatchDefault(d);d.watch.angle=-.978;d.watch.tilt=.317;d.watch.zoom=1;
 crewWatchMount(d,'watchplay');
}
function crewMomentAction(d,word){
 const w=d.watch,i=w.moment;
 if(w.print||i==null)return false;
 if(word==='watchprior')word='watchprev';
 if(word==='watchstep')word='watchnext';
 if(word==='watchprev'||word==='watchnext'){
    crewMomentPage(d,(i+(word==='watchnext'?1:2))%3);
 }else if(word==='watchplay')crewMomentPlay(d);
 else return false;
 return true;
}
function crewMomentEnd(d,r){
 const j=r.drill;
 if(j.complete)d.crane.earned=(d.crane.earned||0)|(1<<j.index);
 crewSilence(d);
 if(!muted)crewChime(j.complete?'victory':'fall');
 crewChange(d,'result');
}
