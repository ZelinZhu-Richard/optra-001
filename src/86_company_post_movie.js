/* The negative is an invitation to a tick in the playable film. A
   projection owns one stage, even when drawing a 90 second master. */
function crewLastPlan(size,tick=0){
 const fps=size.rate,frames=fps*CREW_LAST_END/120;
 const tape=crewLastPack(tick);
 if(!tape||!Number.isInteger(frames)||fps<=0||120%fps)throw Error('Invalid print');
 return {...size,min:0,max:CREW_LAST_END,frames,tape,samples:CREW_LAST_END*400,
    keyCuts:CREW_LAST_TIMES.slice(0,-1).map(t=>Math.ceil(t*fps/120))};
}
function crewLastClearRoll(reel){
 if(reel.run?.view)crewCloseStage(reel.run.view);
 reel.run=null;
}
function crewLastPrintFrame(reel,g,t,plan){
 const {width:w,height:h}=plan;
 const m=crewLastSplice(t);
 if(!reel.run||reel.run.i!==m.i||reel.run.through>m.input){
    crewLastClearRoll(reel);
    const r=reel.run=crewLastRoll(m.i,crewLastIsland);
    r.view=crewStage(r.q.field,reel.level);
    crewReadyPortrait(r);
 }
 crewLastWind(reel.run,m.input);
 crewLastProject(reel.run,m,w/h);
 g.drawImage(renderer.domElement,0,0,w,h);
 crewLastCaption(g,w,h,m);
}
async function recordLastPost(job,size,settings,progress){
 const d=job.room,p=d.post;
 const tick=p.pane==='end'?0:p.m.tick;
 const plan=crewLastPlan(size,tick);
 if(!settings.video||p.play||p.printing)throw Error('Not at the projection desk');
 checkPrint(job);
 const reel={level:size.height>=720?2:1};
 const home=d.view.coast&&d.view.sc.parent;
 p.printing=true;
 try{
    await document.fonts.ready;
    checkPrint(job);
    let audio=null;
    if(settings.audio){
       progress(0,plan.frames,0);
       const sound=await crewLastMaster(job,k=>progress(0,plan.frames,k));
       audio=await queueSound(job,sound,settings.audio);
    }
    checkPrint(job);
    if(home)home.remove(d.view.sc);
    const video=await queueRenderedFrames(job,plan,settings.video,progress,plan.keyCuts,
       (g,t)=>crewLastPrintFrame(reel,g,t,plan));
    checkPrint(job);
    const file=movieBlob(video,audio,plan);
    const {post}=await openDeckleMedia(file);
    checkPrint(job);
    if(!post||post.tick!==tick||post.age)throw Error('Missing projection');
    return file;
 }finally{
    crewLastClearRoll(reel);
    if(home&&d.view.sc.parent!==home)home.add(d.view.sc);
    p.printing=false;p.first=true;d.dirty=true;
    if(d===companyDesk&&mode==='company'&&!noPicture){fit();crewFrame(0);Q.skip=25;}
 }
}
