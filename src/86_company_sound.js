/* Until a ship makes the opposite light, the old shore owns the
   last safe position. Keep its simulation (including the island's
   journal) stopped. The GPU only needs one coast at a time. */
function crewSoundChange(d,q){
 crewSilence(d);
 if(d.q)d.q.onSample=null;
 d.q=q;d.soundSerial=0;
 crewTakeStage(d,q.field);
 d.travelTab=0;d.stampID=0;d.retreat=false;
 crewReadyPortrait(d);crewResetHUD(d);
 $('crMap').setAttribute('aria-label',q.carbon?'Mount Quire and the Carbon Fleet':q.port?'Bellwater atlas':'Starling Sound');
 crewChange(d,'play');
 crewStore(d);
}
function crewSoundSetOut(d){
 const old=d.q;
 const ravel=(d.origin==='title'?saved()?.book:journal)?.ray?.wins;
 const q=crewSoundStart(old,!!ravel);
 if(!q)return;
 crewStore(d);
 d.haven=old;
 crewSoundChange(d,q);
}
// Title-launched city play only borrows the island when a player
// actually reaches it. A skiff, a dive, a train or a glider has a
// more specific resume procedure than a landing on dry ground.
function crewSoundOccupied(s){
 if(!s)return false;
 return !!(s.book?.deep?.active||s.heron?.fly||s.heron?.aboard||
    s.P?.state!=='ground'||!s.P?.free||s.flight?.silk);
}
function crewSoundIsland(d){
 if(d.origin==='title'){
    const slot=saved();
    if(crewSoundOccupied(slot))return null;
    turnPage();
    if(slot){
       if(!loadRun(slot))return null;
       // loadRecord gives walkers a small fall so the first step
       // can settle them. The sky view parks both feet immediately.
       if(P.state==='air'&&P.vy===0){
          const base=P.y-.07;
          if(quireLanding({...P,y:base})){P.y=base;P.state='ground';}
       }
    }else{
       resetRun();freshJournal();for(const name in said)delete said[name];
    }
    trip.kind='adventure';prepScene();
    if(quireStopReason())return null;
    saveDesk.enter({replace:!slot});
 }else if(quireStopReason())return null;
 d.origin='play';journal.ferry.away=false;
 d.lensHome={near:camera.near,far:camera.far};
 const a={x:P.x,y:P.y,z:P.z,yaw:P.yaw};
 const q=crewCarbonBegin(quirePaper(true),d.book,journal.carbon,a,{clock:Math.round(clock/STEP)});
 quireLink(q);STAT.breakLine=true;STAT.trackT=0;
 return q;
}
function crewSoundCity(d){
 const old=d.haven;
 // The flight has left Mount Quire. Restore the island camera and
 // ground record before we hand the active journey to Bellwater.
 crewCarbonSave(old,false);quireLeave(old,true);
 Object.assign(camera,d.lensHome);camera.clearViewOffset();
 const b=journal.ferry;
 b.flights=Math.min(999999,(b.flights||0)+1);b.away=true;
 saveRun();
 return crewPortBegin(d.book);
}
function crewSoundResumeTrip(d){
 // An occupied island resumes normally, with its existing controls.
 // No temporary carbon record or passenger mark is written over it.
 const origin=d.origin;
 crewSoundDock(d.q,false);
 crewStore(d);
 d.q=null;d.haven=null;
 leaveCompany();
 if(origin==='title')begin(!!saved(),'adventure',false,true);
 else if(origin==='pause')resume();
}
function crewSoundTouchdown(d){
 const from=d.q;
 if(!d.haven||!from.pod||!from.transfer||from.pod.docked)return;
 const city=from.transfer.city,back=from.pod.departed===city;
 const next=back?d.haven:city?crewSoundCity(d):crewSoundIsland(d);
 if(!next){crewSoundResumeTrip(d);return;}
 if(!crewSoundLand(next,from))return;
 d.haven=null;
 crewSoundChange(d,next);
}
function crewSoundTransfer(d){
 if(!d.q?.transfer||d.part!=='play')return;
 if(d.q.transfer.ocean)crewSoundSetOut(d);
 else crewSoundTouchdown(d);
}
function crewSoundHome(d){
 if(!d.haven||!d.q?.pod||d.part!=='rest')return;
 d.q.transfer={ocean:false,city:d.q.pod.departed};
 crewSoundTouchdown(d);
}
