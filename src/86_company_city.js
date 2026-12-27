/* Only the current shore owns render targets. A transit tears down
   the old stage before preparing the new one. The book and the island
   are independent of the two combat sets. */
function crewTakeStage(d,field){
 if(d.view)crewCloseStage(d.view);
 d.view=crewStage(field,crewQuality());
 d.dirty=true;d.entrance=null;
 d.last=0;d.finished=0;d.audio=null;d.soundSerial=0;d.carry=0;d.reading=0;d.introTime=0;
 d.trial=false;d.suspended=false;
}
function crewEnterPort(d,stop=-1,visitMara=false,sky=false){
 if(d.q?.port){
    if(!Number.isInteger(stop)||stop<0||stop>7||!crewBit(d.book.port.bells,stop))return;
    crewStore(d);
 }
 if(!d.deep||AC)startSound();
 crewSilence(d);
 const q=sky?crewAirArrival(d.book):crewPortBegin(d.book,stop);
 if(visitMara&&crewArchiveAtDesk(q))q.port.dialog={kind:'archive',id:0};
 d.q=q;
 crewTakeStage(d,q.field);
 d.travelTab=0;
 crewReadyPortrait(d);
 crewResetHUD(d);
 crewStore(d);
 if(q.port.dialog)crewReadPort(d);
 else{
    crewChange(d,'play');
    crewChime('port');
 }
}
function crewReadPort(d){
 const q=d.q;
 if(!q?.port?.dialog||d.part==='mail'&&d.suspended)return;
 d.suspended=true;d.reading=0;d.dirty=true;d.introTime=0;
 crewSilence(d);crewStore(d);
 crewChange(d,'mail');
 const k=q.port.dialog.kind;
 if(k==='read')crewLetterFoley(d);
 else if(k==='rescue')crewChime('fall');
 else if(k==='letter'||k==='return'||k==='inked'||k==='birthday')crewChime('victory');
 else crewChime('port');
}
function crewPortBack(d,last=false){
 const q=d.q,p=q.port,scene=p.dialog;
 if(!scene)return;
 const pages=crewPortLines(q,scene);
 if(!last&&d.reading+1<pages.length){
    d.reading++;
    if(scene.kind==='read'||scene.kind==='birthday'&&d.reading===3)crewLetterFoley(d);
    d.introTime=0;crewChange(d,'mail');d.dirty=true;return;
 }
 if(['archive','clock','birthday'].includes(scene.kind)&&crewArchivePage(d,scene,last))return;
 if(scene.kind==='rescue'){
    if(!last&&crewArchiveRetry(q))crewArchiveAgain(d);
    else crewEnterPort(d,p.log.home);
    return;
 }
 if(scene.kind==='read')crewSilence(d);
 p.dialog=null;
 d.view.cam.clearViewOffset();d.view.eye.start=true;
 d.reading=0;d.introTime=0;
 crewUnpause(d);
}
function crewPortAtlas(d){
 if(!d.q?.port)return;
 if(d.part==='atlas'){crewAtlasBack(d);return;}
 if(!['rest','play','mail'].includes(d.part)||d.q.outcome)return;
 d.backAtlas=d.part;
 d.suspended=true;
 crewSilence(d);crewStore(d);
 const stamp=d.q.port.dialog?.kind==='stamp';
 d.travelTab=stamp?2:0;d.atlasStop=d.book.port.home;
 if(stamp)d.stampID=d.q.port.dialog.id;
 crewChange(d,'atlas');
}
function crewAtlasBack(d){
 if(d.backAtlas==='rest'||d.backAtlas==='mail'){crewChange(d,d.backAtlas);return;}
 crewUnpause(d);
}
function crewPortCommand(d,word,n){
 if(word==='land'&&d.part==='voyage'){crewVoyageEnd(d);return true;}
 if(word==='city'&&d.part==='hub'){crewEnterPort(d);return true;}
 if(!d.q?.port)return false;
 const p=d.q.port;
 switch(word){
    case 'archive':crewArchiveInvite(d);return true;
    case 'rewatch':
       if(d.part==='mail'&&p.dialog?.kind==='rescue'&&d.q.archive?.review){
          const r=d.q.archive.review;
          r.seek=CALM?r.last-(r.best?.dt||0):null;
          d.introTime=0;d.dirty=true;
       }
       return true;
    case 'race':
       if(d.part==='mail'&&p.dialog?.kind==='archive'&&p.log.archive.clears)crewArchivePage(d,p.dialog,false,true);
       return true;
    case 'atlas':crewPortAtlas(d);return true;
    case 'sail':
       if(d.part==='rest'||d.part==='mail'&&p.dialog?.kind==='sail')crewSailHome(d);
       return true;
    case 'forward':crewPortBack(d);return true;
    case 'dismiss':crewPortBack(d,true);return true;
    case 'prize':{
       if(d.part!=='mail'||p.dialog?.kind!=='return')return true;
       const gift=crewArmGifts(CREW_ADDRESSES[p.dialog.id].hero,3)[n||0];
       if(!gift||!crewArmOwned(d.book,...gift))return true;
       const [i,k]=gift;
       crewHandArms(d.book,i)[i%4]=d.trialArms[i]=k;crewRefit(d.q,i,k);crewStore(d);
       crewChime('wear',i%4);crewChange(d,'mail',n?'forward':'prize-1');d.dirty=true;
       return true;
    }
    case 'stamp':
       if(d.part==='atlas'&&CREW_STAMPS[n]){d.stampID=n;crewChange(d,'atlas','stamp-'+n);}
       return true;
    case 'wearstamp':
       if(d.part==='atlas'&&crewWearStamp(d.q,n)){
          crewStore(d);crewChime('wear',d.q.front);crewChange(d,'atlas','stamp-'+n);
       }
       return true;
    case 'chart':d.travelTab=n;crewChange(d,'atlas','chart-'+n);return true;
    case 'locate':d.atlasStop=n;d.travelTab=1;crewChange(d,'atlas','locate-'+n);return true;
    case 'track':
       d.book.foldPin=d.q.book.foldPin=-1;
       crewSetCourse(d.q,n===8?-1:n);
       crewStore(d);
       if(d.backAtlas==='mail'){p.dialog=null;d.view.cam.clearViewOffset();d.view.eye.start=true;}
       crewUnpause(d);return true;
    case 'travel':
       if(d.part==='atlas'&&!p.threat&&!p.reward&&crewBit(p.log.bells,n)&&!d.q.outcome)crewEnterPort(d,n);
       return true;
    case 'reequip':
       if(d.part==='rest'&&!p.threat){
          d.trial=false;d.moves=false;d.returnCity=true;
          crewSelectHero(d,crewRole(d.q.ember||crewLead(d.q)));
          crewChange(d,'wardrobe');
       }
       return true;
 }
 return false;
}
addEventListener('pagehide',()=>{
 const d=companyDesk;
 if(d?.q?.port||d?.q?.carbon)crewStore(d,true);
});
function crewRefit(q,i,n){
 const h=q.roster[i];
 if(h.arm===n)return;
 if(q.beasts?.length)q.beasts=q.beasts.filter(b=>b.role!==i);
 h.crumbs=h.coins=h.pips=0;
 if(i===1)q.kite=null;
 if(i===6&&q.stars)q.stars.age=q.stars.life;
 if(i===7)q.answer=null;
 h.arm=n;
}
function crewPortLaundry(d){
 if(!d.fitting){
    d.fitting=crewStage(d.field,crewQuality());
    d.fitting.eye=crewLens(crewLead(d.cover));
 }
 return d.fitting;
}
function crewEndFitting(d){
 if(d.fitting){crewCloseStage(d.fitting);d.fitting=null;}
 d.returnCity=false;d.dirty=true;
}
$('crMap').onclick=()=>crewCommand('atlas');
