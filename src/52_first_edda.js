/* Edda passes after the letter opens and offers her light. Judge
   the accepted impulse, not a render frame or a button held down.
   Only the existing wingbeat can lift the pilot or advance a race. */
function eddaOffset(q){
 // Let the lens clear the automatic unfold before the silver cue.
 return 1.031*ss(1.39,3.19,q.opened);
}
// Leave time to settle at the first star, even at full pitch up.
const eddaLast=4.83;
function eddaInvitation(q){
 if(!q.open||q.t>=eddaLast||q.t<q.opened+.618)return 0;
 const age=q.t-eddaOffset(q);
 if(age<2.055||age>4.123)return 0;
 return age>=3.125&&age<=3.931?2:1;
}
// Leave room for the release cue if a player is already steering
// beyond the centre. The ring still closes and accepts their stroke.
function eddaOffLine(q,m){
 return !q.next&&m.stage>2.41&&Math.abs(q.x+.109*q.vx)>2.94;
}
function eddaBook(){
 return {
    note:null,
    beat(q){
       const grade=eddaInvitation(q);
       if(grade&&!this.note)this.note={grade,tick:q.tick,stage:q.t-eddaOffset(q)};
    }
 };
}
// A viewer can jump straight to the answer. The clock advances at
// normal speed until 3.2 s. Start a little before the first invite
// and listen for the same change in accepted beats as on a live run.
const eddaNotes=new WeakMap();
function eddaRead(run){
 if(eddaNotes.has(run))return eddaNotes.get(run);
 const book=eddaBook();
 const head=morrowSeek(run,Math.floor((sparkLaunch+1.98)/STEP));
 while(head.q.t<eddaLast&&head.q.tick<run.tape.ticks&&!book.note){
    const count=head.q.beats;
    morrowSeek(run,head.q.tick+1,head);
    if(head.q.beats!==count)book.beat(head.q);
 }
 eddaNotes.set(run,book.note);
 return book.note;
}
function eddaMoment(q,note){
 const age=note&&q.tick>=note.tick?STEP*(q.tick-note.tick):-1;
 const hit=age>=0;
 const stage=q.t-eddaOffset(q);
 const grade=hit?note.grade:0;
 const ready=hit||q.beat>0||stage>3.89||q.t>=eddaLast-.055?0:eddaInvitation(q);
 return {age,stage,ready,grade,start:hit?note.stage:0};
}
