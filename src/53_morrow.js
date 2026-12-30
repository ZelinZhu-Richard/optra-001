/* Race the Dawn. A rival runs on the courier's own 120 Hz clock.
   Record the values the flight actually consumes, after adding the
   different hands, before stepping the spark. A held input only needs
   one run. Nothing in the island's tape, save or clock is borrowed. */
const morrowLimit=6000,morrowStride=24;
function morrowTape(){
 return {ticks:0,runs:[]};
}
function morrowWrite(tape,input){
 const steer=clamp(input.steer||0,-1,1),dive=clamp(input.dive||0,-1,1);
 const tap=!!input.tap;
 const prev=tape.runs[tape.runs.length-1];
 if(tape.ticks>=morrowLimit)return;
 tape.ticks++;
 if(prev&&prev.steer===steer&&prev.dive===dive&&prev.tap===tap)prev.until++;
 else tape.runs.push({steer,dive,tap,until:tape.ticks});
}
function morrowPoints(q){
 // Each centre and a catch on silver are worth two. A rim or an
 // earlier catch is one. Vesper can still bring the spark home.
 return q.caught+q.perfect+Math.max(0,q.save);
}
function morrowClone(q){
 return {...q,marks:q.marks.slice()};
}
function morrowIndex(tape){
 if(!tape||!Number.isInteger(tape.ticks)||tape.ticks<1||tape.ticks>morrowLimit)return null;
 const q=sparkNew(),checkpoints=[],splits=[];
 let at=0,ring=0,opening=0,catchAt=0;
 for(let k=0;k<tape.ticks;k++){
    const run=tape.runs[at];if(!run||run.until<=k||q.t>=sparkLand)return null;
    if(k%morrowStride===0)checkpoints.push({at,q:morrowClone(q)});
    sparkStep(q,run);
    if(q.open&&!opening)opening=q.tick;
    if(q.next>ring){
       splits.push({tick:q.tick,x:q.x,h:sparkHeight(q),mark:q.marks[ring],score:morrowPoints(q)});
       ring++;
    }
    if(q.save&&!catchAt)catchAt=q.tick;
    if(run.until===q.tick)at++;
 }
 if(q.t<sparkLand||ring!==6||!catchAt||at!==tape.runs.length)return null;
 return {tape,checkpoints,splits,opening,catchAt,last:q,score:morrowPoints(q),time:splits[5].tick};
}
function morrowSeek(run,tick,head=null){
 const n=clamp(Math.round(tick),0,run.tape.ticks);
 if(!head||head.run!==run||head.q.tick>n||head.q.tick+morrowStride<n){
    const a=run.checkpoints[Math.min(Math.floor(n/morrowStride),run.checkpoints.length-1)];
    head={run,q:morrowClone(a.q),at:a.at};
 }
 while(head.q.tick<n){
    const cmd=run.tape.runs[head.at];
    sparkStep(head.q,cmd);
    if(head.q.tick===cmd.until)head.at++;
 }
 return head;
}
function morrowCompare(a,b){
 return a.score-b.score||b.time-a.time;
}
function morrowTime(ticks,precision=2){
 return (ticks/120).toFixed(precision)+' s';
}
function morrowGuide(side,quick){
 const tape=morrowTape(),q=sparkNew();
 // Two post runners. Lark leaves the high star as a chance to pass.
 // Starling flies the centres and dives at the edges of each current.
 const outside=quick?[0,0,0,0,0,0]:[0,2.52,-2.78,2.9,-5.28,2.5];
 const beats=quick?[4,5.64,8.29,10.75,13.9,15.42,17.3,19.96,22.2]:[11.64,17.45];
 let next=0;
 while(q.t<sparkLand&&q.tick<morrowLimit){
    const i=q.next,t=q.t;
    const tx=i<6?(sparkMarks[i][1]-outside[i])*(i===1?side:1):0;
    const dx=tx-q.x-.109*q.vx;
    const steer=Math.abs(dx)>.576?Math.sign(dx):0;
    const dive=quick&&i<6&&sparkMarks[i][0]-t>1.02?1:0;
    let tap=!q.open&&t>.957||!q.save&&t>sparkStrike-(quick?.118:.398);
    if(t>=beats[next]){tap=true;next++;}
    const cmd={steer,dive,tap};
    morrowWrite(tape,cmd);sparkStep(q,cmd);
 }
 return morrowIndex(tape);
}

// A still with a different shutter remains a guest, even if its score,
// crossing time and every control are identical to Tuck's.
function morrowSameShot(run,film){
 if(!run||!film||film.shutter!==run.shutter||film.tape.ticks!==run.tape.ticks)return false;
 const a=film.tape.runs,b=run.tape.runs;
 return a.length===b.length&&a.every((v,i)=>v.until===b[i].until&&v.steer===b[i].steer&&
    v.dive===b[i].dive&&v.tap===b[i].tap);
}
