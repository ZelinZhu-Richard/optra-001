/* The screening borrows the combat controls and renderer. It never
   owns the adventure or uses an expedition's map and save commands. */
function crewLastOpen(deep=false,item=null){
 if(mode!=='title'||companyDesk||document.querySelector('dialog[open]'))return;
 const d=openCompany(deep,'island');
 if(!d)return;
 d.lensHome={near:camera.near,far:camera.far,fov:camera.fov,zoom:camera.zoom};
 const p=d.post={tick:0,m:null,run:null,play:null,echo:null,rate:1,guide:true,pane:'',
    stamps:crewPostRead(store.get(CREW_POST_KEY)),peek:0,hold:false,deep,dirty:true,first:true,
    printing:false,mark:'',call:'',shelf:0,pulse:0,filmClock:0,stamp:0,returnAt:0};
 const root=$('company');
 root.classList.add('crPost');
 root.setAttribute('aria-label','The Last Post');
 show('postDeck',true);
 crewLastFilm(d,item?.tick||0,deep||!!item?.tick);
 if(item?.age)crewLastPlayBack(d,item,true);
 return d;
}
function crewLastLink(){
 if(mode!=='title')return;
 const pick=/^#post(?:-([1-8]))?$/.exec(location.hash);
 if(pick)crewLastOpen(true,{tick:CREW_LAST_TIMES[(+pick[1]||1)-1]});
}
addEventListener('hashchange',crewLastLink);
function crewLastLeave(d){
 const p=d.post;if(!p||p.printing)return;
 crewLastQuiet(d);crewDropHands(d);
 const root=$('company');
 root.classList.remove('crPost','crThread','crCity','crOnHold','crIsland','crOversea','crCinema','crLocal');
 root.setAttribute('aria-label','The Drowned Press');
 root.style.removeProperty('--cut');delete root.dataset.post;delete root.dataset.play;
 show('postDeck',false);
 $('postFilm').width=$('postFilm').height=1;
 if(/^#post(?:-[1-8])?$/.test(location.hash)){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 Object.assign(camera,d.lensHome);camera.clearViewOffset();camera.updateProjectionMatrix();
 d.q=null;d.post=null;leaveCompany();
 if(padUI)padFocus($('minuteDoor'));
}
function crewLastIsland(){
 return {paper:quirePaper(),ledger:readCarbonLedger({visited:true})};
}
function crewLastStage(d,i,to,fresh=false){
 const p=d.post;
 if(!p.run||fresh||p.run.i!==i||p.run.through>to){
    if(d.view)crewCloseStage(d.view);
    const r=p.run=crewLastRoll(i,crewLastIsland);
    d.q=r.q;
    d.view=r.view=crewStage(d.q.field,crewQuality());
    crewReadyPortrait(r);
    d.soundSerial=0;crewResetHUD(d);
    p.first=true;p.lastShot=-1;
 }
 const r=p.run;
 crewLastWind(r,to,p.first?null:crewLastCuePass);
 d.dirty=true;
 return r;
}
function crewLastCuePass(){/* Keep new events until this frame has its voice. */}
function crewLastFace(d){
 const p=d.post;
 return p.echo?'echo':p.play?'play':'watch';
}
function crewLastLayout(d,focus=true){
 const p=d.post,root=$('company'),deck=$('postDeck');
 const face=crewLastFace(d),menu=!!p.pane,playing=face==='play';
 d.part=menu?'post':face;
 root.dataset.part=d.part;root.dataset.post=face;
 deck.dataset.face=face;
 root.classList.toggle('crThread',!!d.q.thread&&playing);
 root.classList.toggle('crCity',!!(d.q.port||d.q.carbon)&&playing);
 root.classList.toggle('crOversea',!!d.q.pod&&playing);
 root.classList.toggle('crIsland',!!d.q.carbon&&playing);
 root.classList.remove('crOnHold','crCinema','crLocal');
 root.style.setProperty('--cut','0');
 show('crPage',menu);
 show('crArea',playing&&!menu);
 show('crInk',playing&&!menu);
 show('postFilm',!playing);
 show('postTask',playing&&!menu);
 show('postGlass',!playing&&!menu);
 d.dirty=true;p.mark='';
 crewControlStyle();
 if(menu){crewLastMenu(d);return;}
 $('crPage').replaceChildren();
 if(focus)canvas.focus({preventScroll:true});
}
function crewLastHands(d){
 // Clearing an input device must not empty a future pilot's combat
 // queue. A live player gets a fresh input edge after any pause.
 const q=d.q;d.q=null;
 try{crewDropHands(d);}finally{d.q=q;}
 if(d.post.play&&!d.post.echo)d.post.play.reset=true;
}
function crewLastFilm(d,tick,hold=false){
 const p=d.post;
 const m=crewLastSplice(tick);
 const fresh=!!p.play;
 crewLastQuiet(d);crewLastHands(d);
 p.tick=m.tick;p.m=m;p.hold=hold;p.pane='';p.play=p.echo=null;
 p.first=true;p.finish=0;p.peek=d.age+4.2;p.shelf=m.i;
 crewLastStage(d,m.i,m.input,fresh);
 crewLastLayout(d);
}
function crewLastPrepare(d,from){
 const p=d.post;
 crewLastQuiet(d);crewLastHands(d);
 const r=crewLastStage(d,p.m.i,from,!!p.play||p.run?.through!==from);
 p.play=crewLastBegin(r,p.guide);
 p.hold=false;p.pane='';p.finish=0;p.first=true;
 p.stamp=0;p.call='';p.notice='';p.ready=true;
 return p.play;
}
function crewLastSetHands(d){
 const p=d.post;
 const v=d.view,q=d.q;
 $('company').dataset.play=String(p.play.i);
 // A camera from a reading shot is never a combat camera.
 v.postmark=0;v.postCloud=0;
 if(q.pod)q.pod.view=0;
 v.eye=crewLens(crewLead(q));
 if(q.plane)v.eye.yaw=q.plane.yaw;
 else if(p.play.i===0){v.eye.yaw=-1.98;v.eye.pitch=.036;}
 else if(p.play.guide)v.eye.yaw=crewLastPilot(p.play.i,q).yaw??v.eye.yaw;
 d.controls=crewHandle();d.carry=0;
 crewResetHUD(d);d.overlay.cursor=d.soundSerial=q.serial;
 d.overlay.hero=q.front;p.ready=true;
 crewLastLayout(d);
 crewLastTip(d);
 if(!muted)startSound();
}
function crewLastTake(d,full=false){
 const p=d.post,m=p.m;
 if(p.printing)return;
 if(p.echo&&!full){
    // Continue the very same simulation, even between the press
    // and the hit. Imported controls never confer a local medal.
    if(p.play.result){crewLastAgain(d,360);return;}
    p.play.borrowed=!!p.echo.borrowed;
    p.play.reset=true;p.play.guide=p.guide;
    p.echo=null;p.pane='';p.hold=false;p.first=true;
    crewLastQuiet(d);
 }else{
    p.echo=null;
    const start=crewLastOffer(m.i,m.input,full);
    crewLastPrepare(d,start);
    if(!full&&start!==m.input)p.notice='Back to the last move';
 }
 crewLastSetHands(d);
}
function crewLastAgain(d,back=0){
 const p=d.post,old=p.play;
 if(!old||p.printing)return;
 const target=back?Math.max(0,old.age-back):0;
 p.echo=null;
 const play=crewLastPrepare(d,old.from);
 if(target){
    crewLastReplay(play,old.strip,target);
    play.reset=true;play.borrowed=!!old.borrowed;
    play.guide=p.guide;p.notice='Back '+((old.age-target)/120).toFixed(1)+' s';
 }
 crewLastSetHands(d);
}
function crewLastPlayBack(d,item,borrowed=false,cursor=0,hold=false){
 const p=d.post;
 if(p.printing||!item?.age)return;
 const play=crewLastPrepare(d,item.from);
 p.echo={age:item.age,from:item.from,strip:item.strip,borrowed};
 play.borrowed=borrowed;
 if(cursor)crewLastReplay(play,item.strip,cursor);
 d.soundSerial=d.q.serial;
 p.hold=hold||p.deep;p.deep=false;
 p.ready=false;p.peek=d.age+4.07;
 crewLastLayout(d);
}
function crewLastWatch(d,dt){
 const p=d.post;
 if(p.first)dt=0;
 if(p.hold&&!p.first&&!d.dirty)return;
 const step=p.hold?0:Math.min(.106,dt)*120*p.rate;
 if(p.echo){
    if(!p.hold){
       d.carry+=step;
       const to=Math.min(p.echo.age,p.play.age+Math.floor(d.carry));
       d.carry%=1;
       crewLastReplay(p.play,p.echo.strip,to,true,crewLastCuePass);
    }
 }else{
    p.tick=Math.min(CREW_LAST_END,p.tick+step);
    const m=p.m=crewLastSplice(p.tick);
    crewLastStage(d,m.i,m.input);
 }
 const q=d.q,v=d.view;
 if(p.echo){
    crewShowActors(v,q);crewFollow(v,q,dt,d.pw/d.ph,{snap:p.first||p.hold,calm:CALM,cinema:d.book.cinema});
    if(q.carbon)crewCarbonView(v,q,0);
    else{crewFX(v,q);crewExpose(v,q);}
 }else crewLastProject(p.run,p.m,d.pw/d.ph,CALM);
 if(!p.hold){
    if(p.echo)crewAudioFrame(d,q);
    else crewLastMusic(d);
 }
 crewLastOverlay(d);
 d.dirty=p.first=false;
 const done=p.echo?p.play.result||p.play.age>=p.echo.age:p.tick>=CREW_LAST_END;
 if(done&&!p.hold){
    p.finish+=dt;
    if(p.finish>(p.echo?.643:1.462))crewLastSheet(d,p.echo?'watched':'end');
 }
}
function crewLastProject(run,m,aspect,calm=false){
 const {q,view:v}=run;
 if(q.pod)q.pod.view=1;
 crewShowActors(v,q);
 crewLastCamera(v,run,m,aspect,calm);
 if(q.carbon)crewCarbonView(v,q,0);
 else{crewFX(v,q);crewExpose(v,q,{bloom:.234,blur:.147,calm});}
}
function crewLastLive(d,dt,aspect){
 const p=d.post,l=p.play,q=d.q;
 const src=crewReadInput(d,dt);
 if(p.ready&&(src.x||src.y||src.held||src.tap))p.ready=false;
 d.carry=p.ready?0:Math.min(13,d.carry+dt*120);
 const slices=crewInputSlices(d.controls,src,Math.floor(d.carry));
 let index=0;
 while(d.carry>=1&&!l.result){
    crewLastCapture(l,slices?slices[index]:src);
    d.carry--;index++;
    d.controls.tap=src.tap=0;
 }
 if(p.ready)d.controls.sampleAt=performance.now();
 if(l.result&&!p.stamp){
    p.stamp=d.age+.0001;
    if(l.i===0)d.view.postCloud=0;
    if(l.grade&&!l.borrowed){
       const post=p.stamps=crewLastMerge(p.stamps,store.get(CREW_POST_KEY));
       crewLastCollect(post,l);
       p.local=!store.set(CREW_POST_KEY,post);
    }
    crewSilence(d);crewChime(l.grade?'victory':'fall');
 }else if(!p.stamp&&!p.ready)crewAudioFrame(d,q);
 crewFXTick(d,q,dt,aspect);crewHUD(d,q,dt,aspect);
 crewLastTip(d);
 p.first=d.dirty=false;
 if(p.stamp&&d.age-p.stamp>.623)crewLastSheet(d,'result');
}
function crewLastFrame(d,dt,aspect){
 const p=d.post;
 if(p.printing)return;
 if(p.seek!=null&&p.slide){crewLastSlide(d,p.seek,true);p.seek=null;}
 if(!p.pane){
    if(p.play&&!p.echo)crewLastLive(d,dt,aspect);
    else crewLastWatch(d,dt);
    return;
 }
 if(!d.dirty)return;
 if(p.play)crewFXTick(d,d.q,0,aspect);
 else crewLastProject(p.run,p.m,aspect,CALM);
 if(!p.play||p.echo)crewLastOverlay(d);
 d.dirty=false;
}
