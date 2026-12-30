/* A rack of race cards for this visit only. Imports and practice never
   enter the standings. The ordinary opening leaves only a folded tape,
   so no second simulation runs on the way down to Flyleaf Beach. */
function morrowRack(){
 return {first:null,last:null,best:null,mail:null,film:null};
}
function morrowRemember(rack,f){
 if(f.drill||!f.tape||f.tape.ticks!==f.q.tick||f.q.t<sparkLand)return null;
 const tape=f.tape;f.tape=null;
 if(!f.race){
    rack.first={tape};return null;
 }
 const run=morrowIndex(tape);
 if(!run)return null;
 rack.last=run;
 if(!rack.best||morrowCompare(run,rack.best)>0)rack.best=run;
 return run;
}
function morrowPilots(rack,side){
 const list=[];
 if(rack.first&&!rack.first.last)rack.first=morrowIndex(rack.first.tape);
 function add(name,label,run,kind){
    if(!run||list.some(item=>item.run===run))return;
    list.push({name,label,run,kind});
 }
 add('Lark','Post runner',morrowGuide(side,false),'lark');
 add('Starling','Champion',morrowGuide(-side,true),'starling');
 add('Tuck','Under Her Wing',rack.film,'film');
 add('Guest','From a letter',rack.mail,'guest');
 add('Your flight','From the opening',rack.first,'solo');
 add('Your best','This visit',rack.best,'best');
 add('Last run','This visit',rack.last,'recent');
 return list;
}
function morrowStars(run){
 return [...run.last.marks,Math.max(0,run.last.save)];
}
function morrowLine(run,i){
 return i===6?run.catchAt:run.splits[i].tick;
}
function morrowStation(i){
 return i===6?'The spark':i===4?'High star':i===1?'The fork':'Star '+(i+1);
}
function morrowTip(run){
 const marks=morrowStars(run);
 return marks.indexOf(Math.min(...marks));
}
// The ghost still flies on the same clock when the two routes separate.
// Show only the points actually collected at this instant.
function morrowLead(run,tick){
 if(tick>=run.catchAt)return run.score;
 for(let i=5;i>=0;i--)if(tick>=run.splits[i].tick)return run.splits[i].score;
 return 0;
}
function morrowAdvice(run,i,beat='E',dive='W'){
 if(i===6)return run.last.save===2?'On silver. Both points are yours.':
    run.last.save>0?'Wait for silver before you tap '+beat+'.':'Tap '+beat+' as the ring closes on the spark.';
 const split=run.splits[i],target=sparkMarks[i];
 const offset=split.x-target[1]*(i===1?run.last.side:1),height=split.h-target[2];
 if(split.mark===2)return i===5?'Clean centre. The clock stops here.':
    i===4?'Right on the beat. The lift carried you through.':'Clean centre. '+(dive==='W'?'Hold W':dive==='stick up'?'Push up':'Drag up')+' to dive between stars.';
 if(!i&&!run.last.manual&&!run.last.guided&&!run.last.beats)return 'Unfold the letter yourself to score a clean centre.';
 if(i===4&&height<-.886){
    const snap=morrowSeek(run,split.tick).q;
    return snap.beat>0&&snap.flow<.39&&snap.beat>1?'Beat a little earlier. Aim for the silver wings.':
       'Keep a beat ready. Tap '+beat+' as the wings turn silver.';
 }
 if(Math.abs(offset)>=Math.abs(height)*.79)return 'Pass a little farther '+(offset<0?'right':'left')+'. Let go to hold your line.';
 return height>0?'Come in lower. Save your beat for the next stretch.':'Ease out of the dive a little earlier.';
}
// A tick is shorter than a hundredth. Show thousandths if the two
// clocks would round to the same time for two different arrivals.
function morrowPrecision(run,other){
 return run.time!==other.time&&morrowTime(run.time)===morrowTime(other.time)?3:2;
}
function morrowLesson(run,other){
 if(run.score<14)return {i:morrowTip(run)};
 // Separate time lost in one stretch from the total at that split.
 let delta=0,i=-1;
 for(let j=0;j<6;j++){
    const span=r=>r.splits[j].tick-(j?r.splits[j-1].tick:0);
    const lost=span(run)-span(other);
    if(lost>delta){i=j;delta=lost;}
 }
 return {i,delta};
}
function morrowDecision(run,other){
 const d=morrowCompare(run,other);
 if(!d)return {title:'Dead heat',why:'Level on points and time'};
 const gap=Math.abs(run.score-other.score);
 const title=d>0?'You won':gap>2?'Rival won':'Just behind';
 const why=gap?gap+' point'+(gap===1?'':'s')+' apart':'Tied on points · '+morrowTime(Math.abs(run.time-other.time),morrowPrecision(run,other))+' apart';
 return {title,why};
}

// Start on the far side of the previous star with exactly the bank,
// carry and remaining wing cooldown that the recording had there.
function morrowTakeoff(run,i){
 return i?run.splits[i-1].tick+6:Math.ceil(sparkLaunch*120)+1;
}
function morrowSight(run,i){
 const start=morrowTakeoff(run,i);
 return i===0?Math.max(start,run.opening-32):Math.max(start,morrowLine(run,i)-(i===6?79:i===4?183:118));
}
function morrowCurrent(run,tick){
 for(let i=0;i<6;i++)if(tick<=run.splits[i].tick+81)return i;
 return 6;
}
function morrowHand(head){
 const {tape}=head.run;
 const before=tape.runs[head.at-1];
 return before?.until===head.q.tick?before:tape.runs[head.at];
}
function morrowSignal(q){
 return !q.open?'Falling':q.t-q.opened<.32?'Unfold':q.save&&q.saveAge<.88?(q.save<0?'Vesper':'Catch'):
    q.beat>beatSpan-.326?'Beat':'';
}
