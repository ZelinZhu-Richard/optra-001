/* Test a change with the moving roof, the player's speed, gusts,
   cooldown, the actual cast and the original stick samples intact.
   Tick k denotes the press between poses k−1 and k. A timing band
   may have holes. Never join disjoint sets of successful presses. */
const ticketMiss=e=>!!e&&(e.type==='hurt'||e.type==='miss');
function ticketTrialHand(s,t,press,centre=false){
 const i=t-s.base-1,at=t===press,d=caravan.duty;
 let w=s.raw[i]??(s.raw.at(-1)&2047);
 if(s.move==='spark')w=w&~4096|(at?4096:0);
 if(s.move==='thread')w=w&~2048|(at?2048:0);
 if(s.side&&press>0&&t>=press){
    const clear=d.v*s.side>=(d.move==='wing'?d.lane*s.side+2.61:1.67);
    // One lane change. Release the stick after crossing into safety.
    w=w&~2047|(clear?0:ticketStick(s.side,0));
 }
 if(centre&&s.move==='spark'&&Math.abs(d.v-d.lane)>.75)w=w&~31|(d.v<d.lane?15:17);
 return w;
}
function ticketLesson(q,e=q.events.at(-1)){
 if(!ticketMiss(e)||q.tick!==e.tick)return null;
 const j=q.events.findLast(v=>v.tick<e.tick&&v.type==='charge');
 if(!j||j.move!==e.move||j.stage!==e.stage)return null;
 const origin=ticketAnchor(q),base=Math.max(j.tick,e.tick-(e.move==='spark'?96:138));
 const s={base,charge:j.tick,hit:e.tick,move:e.move,side:0,raw:q.words.slice(base,e.tick),samples:[],
    tape:[],tried:0,steps:0,windows:[],perfect:[],best:null,done:false,centre:false};
 const tmp={...q,onBeat:null,events:q.events.slice(),anchors:q.anchors.slice()};
 try{
    if(!ticketSeek(tmp,base)||!caravan.duty)return null;
    if(e.move==='wing'||e.move==='split')s.side=caravan.duty.lane>=0?-1:1;
    ticketSeedLesson(s,tmp);
 }finally{ticketBack(q,origin);}
 return s;
}
function ticketSeedLesson(s,tmp){
 s.tape.length=0;s.prefix=[];
 for(let t=s.base+1;t<=s.hit;t++){
    const d=caravan.duty;
    if(!d||d.phase!=='cast'&&d.phase!=='charge')break;
    s.tape.push(ticketAnchor(tmp));
    const word=ticketTrialHand(s,t,-1,s.centre);
    s.prefix.push(word);ticketHands(t,word);ticketKernel();tmp.tick=t;
 }
}
function ticketCandidate(s,at,path=false){
 const a=s.tape[at];if(!a)return 0;
 ticketBack({},a);
 const t0=a.tick+1,damage=caravan.duty.damage;
 const steps=path?s.prefix.slice(0,at):null;
 for(let t=t0;t<=s.hit+132;t++){
    const word=ticketTrialHand(s,t,t0,s.centre);
    ticketHands(t,word);ticketKernel();s.steps++;
    const d=caravan.duty;
    if(!d||d.damage!==damage||d.phase==='rescue'||d.stage!==a.train.duty.stage)return 0;
    if(path)steps.push(word);
    const yes=s.move==='spark'?d.phase==='return':d.phase==='quiet';
    if(yes){
       if(path)s.fix=Uint16Array.from(steps);
       return s.move==='spark'&&d.arm?2:1;
    }
    if(d.phase!=='cast'&&d.phase!=='charge')return 0;
 }
 return 0;
}
function ticketBands(samples,base,grade){
 const windows=[];
 for(let i=0;i<samples.length;i++){
    if(samples[i]<grade)continue;
    let j=i;while(j+1<samples.length&&samples[j+1]>=grade)j++;
    windows.push({first:base+i+1,last:base+j+1});
    i=j;
 }
 return windows;
}
/* Small batches keep a slow-motion replay moving. Each call leaves
   every physical state where the viewer had it, even halfway through
   another operation on the same timeline. */
function ticketConsider(s,q,budget=770){
 if(!s||s.done)return true;
 const origin=ticketAnchor(q),limit=s.steps+Math.max(1,budget);
 try{
    do{
       if(s.samples.length<s.tape.length){
          s.samples.push(ticketCandidate(s,s.samples.length));
          s.tried++;continue;
       }
       s.windows=ticketBands(s.samples,s.base,1);s.perfect=ticketBands(s.samples,s.base,2);
       if(!s.windows.length&&s.move==='spark'&&!s.centre&&s.tape.length){
          s.centre=true;s.samples.length=0;
          const tmp={};ticketBack(tmp,s.tape[0]);ticketSeedLesson(s,tmp);continue;
       }
       const bands=s.perfect.length?s.perfect:s.windows;
       for(const w of bands){
          if(!s.best||w.last-w.first>s.best.last-s.best.first)s.best=w;
       }
       if(s.best){
          s.press=Math.floor((s.best.first+s.best.last)/2);
          if(!ticketCandidate(s,s.press-s.base-1,true))s.best=null;
       }
       s.done=true;s.tape.length=0;
       break;
    }while(s.steps<limit);
 }finally{ticketBack(q,origin);}
 return s.done;
}
function ticketSplice(q,s){
 if(!s?.done||!s.best||!s.fix?.length||!ticketSeek(q,s.base))return false;
 for(const w of s.fix)if(!ticketTick(q,w))return false;
 const d=caravan.duty;
 return !!d&&d.move===s.move&&d.phase===(s.move==='spark'?'return':'quiet');
}
