/* The third ring calls one of the two pilots. An answer is a time on the
   existing tape, never an extra input, score, beat or save field. */
const replyAsk=12.956,replyLast=15.249,replySilver=14.243;
function replyWindow(t){
 if(t<replyAsk||t>replyLast)return 0;
 return Math.abs(t-replySilver)<.394?2:1;
}
function replyBook(){
 return {
    note:null,
    beat(q){
       const grade=replyWindow(q.t);
       if(this.note||!q.side||!grade)return;
       this.note={tick:q.tick,side:q.side,grade};
    }
 };
}
// A poster or an imported rival can jump over the whole call in a single
// frame. Read its accepted stroke once from the third-ring checkpoint.
const replyIndex=new WeakMap();
function replyRead(run){
 if(!replyIndex.has(run)){
    const book=replyBook();
    const head=morrowSeek(run,run.splits[2].tick);
    while(head.q.t<=replyLast&&!book.note&&head.q.tick<run.tape.ticks){
       const count=head.q.beats;
       morrowSeek(run,head.q.tick+1,head);
       if(head.q.beats!==count)book.beat(head.q);
    }
    replyIndex.set(run,book.note);
 }
 return replyIndex.get(run);
}
function replySeat(q,note,quiet){
 if(!q.side||q.t<=11.63||q.t>=21.92)return null;
 const t=q.t,side=q.side,blue=side<0;
 const age=note&&q.tick>=note.tick?(q.tick-note.tick)*STEP:-1;
 const paired=age>=0,gold=paired&&note.grade===2;
 const u=sat((age-.058)/.987);
 const lean=ss(.013,.233,age)*ss(1.153,.787,age);
 // Ease under the wing, accelerate around its tip and hang for a
 // fraction of a beat at the top. Keep the lens above the horizon.
 const phase=ss(0,1,u)+.084*Math.sin(TAU*u)*Math.sin(Math.PI*u);
 const arc=quiet?0:ss(.009,.431,age)*ss(1.124,.638,age);
 const enter=ss(11.63,13.474,t);
 const leave=paired?ss(19.314,21.92,t):ss(replyLast,16.657,t);
 const next=paired?ss(.993,1.984,age):0;
 return {age,side,blue,paired,gold,arc,enter,leave,next,lean,
    turn:quiet?0:phase*TAU*side,window:paired?0:replyWindow(t)};
}
