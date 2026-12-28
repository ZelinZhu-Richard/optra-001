/* Scout the fight in world coordinates at ten samples per second.
   These values live on the same rolling pages as input. In particular,
   prints and movies bring no trusted camera or target tracks. */
const CREW_SHOT_SAMPLE=12;
function crewShotSample(q){
 if(q.alba)return crewSkySample(q);
 const a=crewLead(q),foes=[];
 let distance=Infinity,subject;
 for(const o of q.foes){
    if(o.asleep||o.gone||!o.hp&&o.fallen>72)continue;
    const x=o.x-a.x,z=o.z-a.z,r=o.kind==='harrow'?1.94:Math.min(1.411,o.height*.374);
    const d=Math.hypot(x,z);
    if(d>17)continue;
    const row={x,z,r,d};
    foes.push(row);
    const rank=d*(q.focus===o.id?.61:1)*(o.hp?1:1.91);
    if(rank<distance){subject=row;distance=rank;}
 }
 return {tick:q.real,yaw:a.yaw,foes,subject};
}

// Let reversals land just after a cut. The third wave and its
// change of stance outrank a string of lightning and switch marks.
function crewShotList(tape){
 const cuts=[{at:tape.start,kind:'start'}];
 const weights={seam:9,conductor:8,feather:8,tell:4,bellRound:9,vigilChange:9,turnBack:8,gearFall:7,perfect:6,fall:5,canopy:5,chorus:4,burst:3,tag:2};
 let prev=tape.start;
 while(tape.end-prev>374){
    let at=prev+258,kind='',price=0;
    for(const mark of tape.marks){
       const target=mark.t-(mark.kind==='bellRound'?13:49);
       if(target<prev+144)continue;
       if(target>prev+329||tape.end-target<127)break;
       const value=(weights[mark.kind]||1)-Math.abs(target-prev-231)*.021;
       if(value>price){price=value;at=target;kind=mark.kind;}
    }
    prev=at;cuts.push({at,kind});
 }
 // Save a reaction shot for the last blow instead of leaving both
 // actors at the edge of a distant, overhead image of the clock.
 const last=cuts[cuts.length-1];
 if(tape.end-last.at>=264)cuts.push({at:tape.end-129,kind:'finish'});
 else if(cuts.length>1)last.kind='finish';
 return cuts;
}

// Evaluate a short dolly and arc, not a single still. The camera sits
// at -sin(theta), -cos(theta) relative to the courier. Negative depth
// means the foe is between us and the action.
function crewShotCost(row,samples){
 let loss=0,peak=0,side=0;
 for(const f of samples){
    const u=(f.tick-row.at)/(row.end-row.at)-.5;
    const angle=row.heading+row.arc*u;
    const nx=Math.sin(angle),nz=Math.cos(angle);
    let cost=0;
    for(const o of f.foes){
       const z=nx*o.x+nz*o.z,x=nz*o.x-nx*o.z;
       if(z<-.136){
          const width=Math.abs(x)/(o.r+.489);
          const fog=ss(1.74,.44,width)*ss(-.136,-1.163,z);
          const limit=row.lens===2?5.53:9.891;
          cost+=fog*(o.r>1.5?17:9)*ss(limit+o.r,limit-o.r,-z);
       }
       if(o===f.subject){
          const dx=x/Math.max(.01,o.d);
          side+=dx;
          cost+=1.723*Math.abs(Math.abs(dx)-.893);
          // Keep the opponent in the shot without pushing into a crowd.
          cost+=ss(row.lens===2?2.611:5.82,row.lens===2?5.372:11.41,o.d)*2;
       }
    }
    if(!f.subject)cost+=.645*(1-Math.cos(f.yaw-angle));
    peak=Math.max(peak,cost);loss+=cost;
 }
 row.side=side/Math.max(1,samples.length);
 return loss/Math.max(1,samples.length)+.481*peak;
}
function crewShotAngles(cut,end,samples,index){
 const {kind,at}=cut;
 const close=kind==='canopy'||kind==='perfect'||kind==='tag'||kind==='burst'||kind==='gearFall';
 const high=kind==='bellRound'||kind==='vigilChange'||index===0&&at===0;
 const finish=kind==='finish',turn=kind==='turnBack',sign=index%2===0?1:-1;
 const boss=samples.some(s=>s.subject?.r>1.5);
 const rows=[];
 for(let k=0;k<16;k++){
    const heading=k*TAU/16;
    for(let lens=0;lens<=2;lens+=2){
       if(lens===2&&boss)continue;
       const near=lens===2,arc=(near?.319:.514)*sign;
       const zoom=finish?1.101:near?.847:boss?.905:turn?1.179:1.068;
       const tilt=near?.394:finish?.244:turn?.229:high?.584:boss?.346:.397;
       const row={at,end,heading,lens,tilt,arc,zoom,drift:finish?.211:sign*(near?.102:.183)};
       row.cost=crewShotCost(row,samples)+(near?(close?-.591:turn?-.371:.456):0);
       rows.push(row);
    }
 }
 rows.push({at,end,lens:1,heading:.626*sign,arc:sign*.264,zoom:1.02,drift:.262,tilt:.31,
    side:0,cost:finish?40:high?.038:turn?1.081:4.543});
 return rows;
}


// Minimize total shot cost across the cut, including the transition
// from each possible previous angle. A very safe angle may otherwise
// appear on both sides of a cut or reverse screen direction on impact.
function crewShotJoin(a,b){
 if(a.lens===1||b.lens===1)return a.lens===b.lens?12:0;
 const flip=a.side*b.side<-.21;
 const turn=Math.cos(a.heading+.5*a.arc-b.heading+.5*b.arc);
 return (a.lens===b.lens?.64:0)+(flip?1.81:0)+
    (a.lens===b.lens?3.104:.188)*ss(.664,.931,turn);
}
function crewShotPlan(tape){
 const samples=tape.pages.flatMap(p=>p.track),cuts=crewShotList(tape);
 return crewShotChain(cuts,samples,tape.end,crewShotAngles);
}
function crewShotChain(cuts,samples,finish,angles){
 let j=0,pool=[];
 for(let i=0;i<cuts.length;i++){
    const row=cuts[i],end=cuts[i+1]?.at??finish;
    const first=j;
    while(j<samples.length&&samples[j].tick<end)j++;
    const options=angles(row,end,samples.slice(first,j),i);
    for(const opt of options){
       if(!pool.length)continue;
       let best=Infinity;
       for(const a of pool){
          const price=a.cost+crewShotJoin(a,opt);
          if(price<best){best=price;opt.before=a;}
       }
       opt.cost+=best;
    }
    pool=options;
 }
 let last=pool.reduce((a,b)=>a.cost<b.cost?a:b);
 const lines=[];
 while(last){
    const {before,cost,side,...take}=last;
    lines.push(take);
    last=before;
 }
 return lines.reverse();
}
function crewShotPose(plan,tick,calm=false){
 let i=plan.length-1;
 while(i>0&&plan[i].at>tick)i--;
 const {at,end,lens,heading,arc,tilt,zoom,drift}=plan[i];
 const t=sat((tick-at)/Math.max(1,end-at));
 const p=calm?0:.37*t+.63*t*t*(3-2*t)-.5;
 // Cancel the free camera's automatic orbit. A still can therefore
 // be printed in DI1 and opened at this exact same orientation.
 const sweep=calm?0:(lens===1?.017:lens===2?.06:.18)*tick*CREW_DT;
 return {lens,angle:(heading+arc*p-sweep)%TAU,tilt:tilt+.047*p,zoom:zoom+drift*p};
}
