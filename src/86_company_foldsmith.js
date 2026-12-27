function crewBenchSelect(d,n){
 const q=d.q,shore=q?.port||q?.carbon;
 if(!shore||q.foldTrial||q.outcome||!['wardrobe','atlas'].includes(d.part))return;
 if(d.part==='wardrobe'&&(!d.returnCity||d.trial))return;
 const p=crewBenches(q).find(e=>e.id===n);
 if(!p)return;
 d.book.foldPin=q.book.foldPin=d.book.foldPin===n?-1:n;
 if(d.returnCity)crewEndFitting(d);
 if(d.backAtlas==='mail'&&shore.dialog){
    shore.dialog=null;d.view.cam.clearViewOffset();d.view.eye.start=true;
    if(q.carbon){d.view.reel=null;crewCarbonCloseFilm(d.view);}
 }
 crewStore(d);
 const previous=d.book.foldPin===-1;
 crewUnpause(d);crewChime('wear',n%4);
 crewSay(d,previous?'Story route restored':CREW_BEASTS[n].animal+'  ·  '+p.place,1.921,3);
}

function crewBenchOpen(d,id){
 const q=d.q,c=q.port||q.carbon;
 if(c?.dialog?.kind!=='fold'||d.foldTrip||crewFoldNear(q)?.id!==id){
    if(c?.dialog?.kind==='fold')c.dialog=null;
    return;
 }
 c.dialog=c.focus=null;
 crewStore(d);crewSilence(d);
 d.foldTrip={id,home:q,eye:d.view.eye,mode:'offer',since:d.age,result:0};
 d.view.eye=crewLens(crewLead(q));d.suspended=true;
 crewChange(d,'fold','foldtry');
}
function crewBenchTry(d){
 const t=d.foldTrip;
 const q=crewFoldStart(t.home,t.id);
 if(!q){crewBenchLeave(d);return;}
 crewSilence(d);
 t.mode='trial';t.since=d.age;t.result=0;t.last=false;
 d.q=q;d.suspended=false;d.retreat=false;
 crewReadyPortrait(d);
 crewResetHUD(d);
 crewChange(d,'play');crewChime('wear',t.id%4);
}
function crewBenchBank(d,passive=false){
 const t=d.foldTrip,q=d.q;
 if(!t||!q.foldTrial?.done||q.foldTrial.settled)return false;
 const prior=t.home.book.foldBest[t.id];
 const full=t.home.book.folds===255;
 if(!crewFoldSettle(t.home,q))return false;
 t.result=q.foldTrial.elapsed;t.record=!prior||prior>t.result;
 t.last=!full&&d.book.folds===255;
 return crewKeepRecord(d,store,passive);
}
function crewBenchRestore(d){
 const t=d.foldTrip;
 if(!t)return;
 if(d.q!==t.home){
    crewBenchBank(d);
    d.q=t.home;
    crewReadyPortrait(d);crewResetHUD(d);
    d.overlay.cursor=d.q.serial;
 }
 d.suspended=true;d.carry=0;
}
function crewBenchFinish(d){
 const t=d.foldTrip;
 t.mode=d.q.outcome;t.since=d.age;
 crewSilence(d);
 crewBenchRestore(d);crewStore(d);
 if(t.last&&t.mode==='won'){crewNinthStart(d);return;}
 crewChange(d,'fold',t.mode==='won'?'foldwear':'foldtry');
 crewChime(t.mode==='won'?'victory':'wear',t.id%4);
}
function crewBenchLeave(d,wear=false){
 const t=d.foldTrip;if(!t)return;
 crewBenchRestore(d);
 const q=d.q,i=t.id;
 if(wear&&crewArmOwned(d.book,i,4)){
    crewHandArms(d.book,i)[i%4]=d.trialArms[i]=4;
    crewRefit(q,i,4);
 }
 d.foldTrip=null;
 if(d.view.cam.view?.enabled)d.view.cam.clearViewOffset();
 d.view.eye=t.eye;d.view.eye.start=true;d.view.eye.cut=0;
 if(q.carbon)d.view.coastFade=0;
 crewClear(q);crewStore(d);
 crewUnpause(d);
 if(wear)crewSay(d,CREW_ROSTER[i].name+'  ·  '+CREW_BEASTS[i].name+' equipped',2.183,4);
}
function crewBenchCommand(d,word){
 if(!d.foldTrip)return false;
 if(d.part==='play'){
    if(['atlas','guide','island','back','pause'].includes(word))crewRest(d);
    return true;
 }
 if(d.part==='ninth'){crewNinthCommand(d,word);return true;}
 if(d.part!=='fold')return true;
 if(word==='foldletter')crewNinthStart(d,true);
 if(word==='foldtry')crewBenchTry(d);
 if(word==='foldwear')crewBenchLeave(d,true);
 if(word==='foldback')crewBenchLeave(d);
 if(word==='back')crewMenuBack(d);
 if(word==='resume'&&d.q.foldTrial)crewUnpause(d);
 return true;
}
function crewBenchFrame(d,aspect){
 const t=d.foldTrip;
 if(d.q.foldTrial){
    if(d.dirty){crewFXTick(d,d.q,0,aspect);d.dirty=false;}
    return;
 }
 if(!d.dirty&&(CALM||d.age-d.last<.032))return;
 d.last=d.age;d.dirty=false;
 const v=d.view,q=t.home;
 const p=crewBenches(q)[t.id%4],time=CALM?0:d.age-t.since;
 crewShowActors(v,q);crewHideParty(v);
 for(const r of v.foes.values())r.mesh.visible=false;
 const {pet}=crewBenchSeat(v,q,p,q.clock/120+time,true);
 const short=d.vertical,spin=p.turn+Math.PI+.493*Math.cos(time*.466);
 const reach=short?Math.max(6.236,3.44/aspect):Math.max(3.114,4.372/aspect);
 const at=crewV(p.x,p.y+1.568,p.z),eye=crewVec(crewPoint({...p,yaw:spin},0,1.836+Math.sin(time*.57)*.142,reach+.421*ss(1.192,0,time)));
 crewViewTrim(q,at,eye);
 crewViewSet(v,at,eye,aspect,41.818,short?0:.237,short?-.293:0);
 pet.aperture.w=0;
 v.eye.cut=.382;
 if(q.carbon)crewCarbonView(v,q,0,p);
 else{crewFX(v,q);crewExpose(v,q,{bloom:.239,blur:.419});}
}
