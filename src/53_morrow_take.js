/* A contact sheet for the final lesson. These are the player's poses,
   including the live bank during the save. No race tape can be made
   from the rival's first six stars and a different pilot's catch. */
function morrowStudy(q){
 return {start:q.tick,frames:[morrowClone(q)],hands:[{steer:0,dive:0,tap:false}],
    pressed:0,contact:0,first:0,last:0,middle:0,hero:0};
}
function morrowSilver(book,at){
 // Nothing can speed up the line now. Run the original 120 Hz clock
 // with the catch withheld, including its slow turn through silver.
 const guide=morrowClone(at);
 guide.call=0;guide.queued=false;
 for(let i=0;i<660&&!guide.save;i++){
    sparkStep(guide,{});
    if(sparkWindow(guide)===2){
       if(!book.first)book.first=guide.tick;
       book.last=guide.tick;
       if(!book.middle&&guide.t>=sparkStrike)book.middle=guide.tick;
    }
 }
}
function morrowStudyFrame(book,q,hand){
 if(book.frames.length>=1440||q.tick!==book.start+book.frames.length)return;
 const prior=book.frames[book.frames.length-1];
 if(!book.first&&q.t>=sparkStrike-1.42&&!prior.save)morrowSilver(book,prior);
 if(hand.tap&&!prior.save&&prior.t>=sparkStrike-1.986&&!book.pressed)book.pressed=q.tick;
 if(q.save&&!book.contact)book.contact=q.tick;
 if(!book.hero&&q.save&&q.saveAge>=(q.save<0 ? .45 : .625))book.hero=q.tick;
 book.frames.push(morrowClone(q));
 book.hands.push({steer:clamp(hand.steer||0,-1,1),dive:clamp(hand.dive||0,-1,1),tap:!!hand.tap});
}
function morrowStudyReady(b){
 return !!(b&&b.hero&&b.contact&&b.first&&b.middle&&b.last&&b.hands.length===b.frames.length);
}
function morrowStudySeek(book,tick){
 const i=clamp(Math.round(tick)-book.start,0,book.frames.length-1);
 return {q:morrowClone(book.frames[i]),hand:{...book.hands[i]}};
}
function morrowStudyMark(book){
 const {pressed,first,last,middle}=book;
 if(!pressed)return 'Beat once when the ring turns silver.';
 const seconds=ticks=>morrowTime(Math.abs(ticks),Math.abs(ticks)<12?3:2);
 if(pressed<first)return 'Wait '+seconds(first-pressed)+' longer for silver.';
 if(pressed>last)return 'Beat '+seconds(pressed-last)+' sooner for silver.';
 if(Math.abs(pressed-middle)<=1)return 'Right on the beat.';
 return 'Both points. '+seconds(pressed-middle)+(pressed<middle?' before':' after')+' centre.';
}

function morrowStudyCue(b){
 // The input is read at the start of the step. See the ring before
 // the hit lights up, or the first full frame of silver if we missed.
 return b.pressed?b.pressed-1:b.first;
}
function morrowStudyCompare(run,b,tick){
 // Each flight has its own clock, hold and rescue animation. Match
 // the two close-ups by gesture, never by absolute race time.
 if(tick<b.contact)return Math.max(morrowTakeoff(run,6),run.catchAt-(b.contact-tick));
 const wanted=tick>=b.hero?(run.last.save<0 ? .45 : .625):morrowStudySeek(b,tick).q.saveAge;
 let head=morrowSeek(run,run.catchAt);
 while(head.q.tick<run.tape.ticks-1&&head.q.saveAge<wanted)head=morrowSeek(run,head.q.tick+1,head);
 return head.q.tick;
}
