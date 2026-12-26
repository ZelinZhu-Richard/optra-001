
/* Only the last few seconds of the current contest are held in memory.
   A death review is a recorded run, not a second round of live combat. */
function duelPicture(d){
 return {...d,p:{...d.p},input:{...d.input},record:{...d.record},
    b:{...d.b,mark:d.b.mark&&{...d.b.mark}},shots:d.shots.map(s=>({...s})),
    seals:d.seals.map(s=>({...s})),events:d.events.slice()};
}
function takePicture(tape,d){
 const prev=tape.at(-1);
 if(prev&&!d.outcome&&d.real-prev.real<1/60-.000001)return;
 tape.push(duelPicture(d));
 if(tape.length>183)tape.shift();
}
function inkFrameAt(tape,seconds){
 let start=0,end=tape.length-1;
 while(end>start){
    const mid=Math.ceil((start+end)/2);
    if(tape[mid].real>seconds)end=mid-1;
    else start=mid;
 }
 return tape[start];
}
const FOLDS_TO_TRY=[
  {key:'A',x:-1,y:0,name:'left'},{key:'D',x:1,y:0,name:'right'},
  {key:'W',x:0,y:1,name:'forward'},{key:'S',x:0,y:-1,name:'back'},
  {key:'WA',x:-1,y:1,name:'forward left'},{key:'WD',x:1,y:1,name:'forward right'},
  {key:'SA',x:-1,y:-1,name:'back left'},{key:'SD',x:1,y:-1,name:'back right'}
];
/* Rewind and try short branches with the same hit simulation, including
   the arena rim, lingering hazards, stun and the player's commitments.
   Only draw a proposed fold when one of those branches survived intact. */
function findFold(tape){
 const end=tape.at(-1);
 if(end?.outcome!=='lost')return null;
 let best=null;
 for(const ahead of [.174,.121,.221,.283,.328,.416,.528,.632,.751,.918,1.072,1.29]){
   const frame=inkFrameAt(tape,end.real-ahead);
   if(frame.p.action||frame.p.stun>0||frame.stop>0||frame.outcome)continue;
   for(const move of FOLDS_TO_TRY){
      const ghost=duelPicture(frame);
      loosenGrip(ghost);ghost.input.x=move.x;ghost.input.y=move.y;orderDuel(ghost,'roll');
      let path=[[ghost.p.x,ghost.p.z]],tick=0;
      while(!ghost.outcome&&ghost.real<end.real+.42&&ghost.record.damage===frame.record.damage&&tick<220){
         duelStep(ghost);
         if(tick%4===0&&ghost.p.action==='roll')path.push([ghost.p.x,ghost.p.z]);
         ghost.input.x=ghost.input.y=0;tick++;
      }
      if(ghost.outcome==='lost'||ghost.record.damage!==frame.record.damage||path.length<4)continue;
      const length=Math.hypot(path.at(-1)[0]-path[0][0],path.at(-1)[1]-path[0][1]);
      const perfect=ghost.record.perfect>frame.record.perfect;
      const score=(perfect?1.7:0)+(move.key.length===1?.33:0)+length*.12-ahead;
      if(!best||score>best.score)best={move,path,when:frame.real,score,perfect};
   }
   if(best&&best.score>2.18)break;
 }
 return best;
}

