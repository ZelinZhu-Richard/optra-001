function crewOpenAntlers(d,dock=false){
 const q=d.q,c=q?.port||q?.carbon;
 if(!c||d.part!==(dock?'play':'rest'))return;
 if(dock){
    c.dialog=null;
    crewRest(d);
 }
 d.fromDock=dock;
 crewChange(d,'antlers');
}
// The active renderer owns one stage at a time. Keep the old
// simulation and camera settings. Rebuild only its disposable meshes.
function crewLeaveTrail(d){
 const trip=crewHartPause(d.q);
 if(!trip)return false;
 crewStore(d);crewSilence(d);
 trip.eye=d.view.eye;d.hartTrip=trip;
 crewTakeStage(d,d.field);
 d.fromDock=false;
 return true;
}
function crewBackToTrail(d,ride=false){
 const trip=d.hartTrip;
 if(!trip)return;
 d.hartTrip=null;
 crewSilence(d);
 const q=d.q=crewHartWake(trip,ride);
 crewTakeStage(d,q.field);
 crewReadyPortrait(d);crewResetHUD(d);
 d.view.eye=trip.eye;d.view.eye.start=true;
 d.overlay.cursor=q.serial;d.soundSerial=q.serial;
 crewStore(d);
 crewChange(d,'play');
 if(ride&&q.stag?.on)crewEvent(q,'mount',crewLead(q),{slot:q.front,rank:q.stag.rank});
 else if(crewHartRank(d.book)>trip.rank)crewSay(d,'Aster is waiting for your call.',3.17,5);
 crewChime('port');
}
