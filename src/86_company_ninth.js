function crewNinthRender(d,clock,aspect){
 const t=d.foldTrip,v=d.view,q=t.home,p=crewBenches(q)[t.id%4];
 crewShowActors(v,q);
 const shot=crewNinthPicture(v,q,p,clock,aspect);
 if(q.carbon)crewCarbonView(v,q,0,shot.focus,shot);
 else{
    crewNinthLight(v,q,shot);
    crewExpose(v,q,{bloom:.264,blur:.331,fade:shot.fade});
 }
 return shot;
}

function crewNinthStart(d,replay=false){
 const t=d.foldTrip;
 if(!t||d.book.folds!==255||d.q!==t.home||d.q.foldTrial)return;
 crewSilence(d);
 t.last=false;
 const direct=!replay&&d.book.cinema===false;
 t.letter={time:0,paused:false,quiet:CALM,done:direct,heard:-1};
 t.since=d.age;d.dirty=true;
 $('company').classList.toggle('crNinthAfter',direct);
 crewChange(d,'ninth',direct?'foldcontinue':'foldhold');
 d.view.cam.clearViewOffset();
 crewNinthFrame(d,0,d.view.cam.aspect);
}
function crewNinthFinish(d){
 const m=d.foldTrip.letter;
 crewSilence(d);
 m.done=true;d.dirty=true;
 d.foldTrip.since=d.age;
 $('company').classList.add('crNinthAfter');
 crewChange(d,'ninth','foldcontinue');
 crewChime('port');
}
function crewNinthReturn(d){
 const t=d.foldTrip;
 crewSilence(d);t.letter=null;t.since=d.age;
 $('company').classList.remove('crNinthAfter');
 crewChange(d,'fold',t.mode==='won'?'foldwear':'foldtry');
}
function crewNinthHold(d,passive=false){
 const m=d.foldTrip.letter;
 if(m.done||passive&&(m.quiet||m.paused))return;
 crewSilence(d);
 if(m.quiet){
    const k=crewNinthClock(m.time).index;
    if(k===4){crewNinthFinish(d);return;}
    m.time=CREW_NINTH_SHOTS[k+1].start+.001;
 }else m.paused=!m.paused;
 d.dirty=true;
 crewChange(d,'ninth','foldhold');
}
function crewNinthCommand(d,word){
 const m=d.foldTrip.letter;
 if(word==='foldhold'&&!m.done)crewNinthHold(d);
 else if(word==='foldagain'&&m.done)crewNinthStart(d,true);
 else if(word==='foldskip'||word==='foldcontinue'||word==='back'){
    if(m.done)crewNinthReturn(d);else crewNinthFinish(d);
 }
}
function crewNinthFrame(d,dt,aspect){
 const t=d.foldTrip,m=t.letter;
 if(m.done){
    if(!d.dirty&&(CALM||d.age-d.last<.032))return;
    d.dirty=false;d.last=d.age;
    const clock=crewNinthClock(13.646);
    clock.time+=CALM?0:d.age-t.since;clock.after=true;clock.portrait=d.vertical;
    crewNinthRender(d,clock,aspect);
    return;
 }
 if(!m.paused&&!m.quiet)m.time+=dt;
 if(m.time>=CREW_NINTH_LENGTH){crewNinthFinish(d);return;}
 if(!d.dirty&&(m.paused||m.quiet))return;
 d.dirty=false;
 const clock=crewNinthClock(m.time,m.quiet);
 crewNinthRender(d,clock,aspect);
 crewNinthSubtitles(m,clock);
 if(!m.paused)crewNinthSound(d,m,clock);
}
