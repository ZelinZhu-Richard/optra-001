function crewVigilSetup(d,cover=true){
 d.retake=null;d.watch=null;
 const a=d.crane;
 if(a.glass==null)a.glass=crewRoleArm(d.book,8);
 const q=crewVigilBegin(d.book,a.level,a.glass);
 crewSilence(d);crewDropHands(d);
 crewTakeStage(d,q.field);d.q=q;
 a.sample=d.age;a.cut='';a.mode='';a.saved=true;
 const root=$('company');
 root.classList.remove('crCloudFilm','crCloudCatch');delete root.dataset.circle;
 root.setAttribute('aria-label','Borrowed Thunder');
 show('crRain',false);
 crewReadyPortrait(d);crewResetHUD(d);
 if(cover)crewChange(d,'crane');
 else{
    crewWatchRecord(q);
    if(!muted)startSound();
    crewChange(d,'play');
    crewLiveWords(d,'Borrowed Thunder. Catch the red hand with heavy. Defeat three waves.');
 }
}
function crewVigilChoose(d,n){
 const a=d.crane;
 if(!a||!d.q?.vigil||d.part!=='crane'||(n!==1&&n!==0))return;
 a.glass=n;
 d.q.keeper.arm=d.q.vigil.glass=n;
 // A loan never awards or equips anything in the adventure. The
 // returning-letter ending lets the player wear either choice there.
 if(d.book.crane.home){
    d.book.crane.guest=!!n;
    const q=a.parked.q;
    if(q?.book?.crane?.home){
       q.book.crane.guest=!!n;
       if(q.keeper)q.keeper.arm=n;
    }
    a.saved=crewKeepRecord(d,store);
 }
 crewChange(d,'crane','canopy-'+n);d.dirty=true;
}
function crewVigilFrame(d,dt,aspect){
 if(d.part==='vigilfilm'&&d.watch)return crewWatchFrame(d,dt,aspect);
 const v=d.view,q=d.q,m=q.vigil,a=d.crane;
 if(d.part==='play'){
    if(d.retake)return crewAfterFrame(d,d.retake,dt,aspect);
    crewDriveClock(d,q,dt);crewAudioFrame(d,q);
    if(q.outcome){
       if(crewVigilCredit(d.book,q))a.saved=crewKeepRecord(d,store);
       crewSilence(d);crewChime(q.outcome==='won'?'victory':'fall');
       crewChange(d,'result');
    }else{
       crewFXTick(d,q,dt,aspect);crewHUD(d,q,dt,aspect);
       d.dirty=false;return;
    }
 }
 const pose=d.part==='crane'||d.part==='result';
 if(!d.dirty&&(!pose||CALM||d.age-a.sample<.033))return;
 a.sample=d.age;
 if(pose)crewVigilPortrait(d,q,v,aspect);
 else crewFXTick(d,q,0,aspect);
 d.dirty=false;
}
function crewTakeIro(d){
 const q=d.crane?.parked?.q;
 if(!q||!d.book.crane.clear||!crewRainStreet(q)||!q.heroes[0].hp)return;
 crewAlbaExit(d);
 if(d.q!==q)return;
 if(d.part==='rest')crewUnpause(d);
 crewKeeperReturn(q);
}
