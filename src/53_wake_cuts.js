/* The pilot still flies the recorded route. Only the three edge inputs
   at the knots belong to the player. The film and the live rehearsal use
   this same clock. No island, storage, renderer or frame rate in here. */
const wakeCutNames=['Star','Wing','Moon'];
function wakeCutsDive(k){return 1-wakeReelHands[k*4+2];}
function wakeCutsNew(){
 return {q:wakeReelStart(),head:0,rest:0,marks:[null,null,null],taps:[-1,-1,-1]};
}
function wakeCutsOpen(r){
 const q=r.q;
 return !r.rest&&q.state==='dive'&&!q.hold&&r.taps[q.phase]<0&&q.t<wakeStrike;
}
function wakeCutsRank(r){
 if(!wakeCutsOpen(r))return 0;
 // wakeStep advances the clock before wakeUnbind tests the press.
 // The quill also accepts a buffered press in the approach to gold.
 const q=r.q;
 return wakeCutWindow({state:'dive',t:q.t+1})||+(q.t+1>=96);
}
function wakeCutsStep(r,tap=false,emit){
 if(r.head>=wakeReelEnd)return;
 const i=r.head++;
 if(r.rest){r.rest--;return;}
 const q=r.q,k=q.phase;
 const strike=tap&&wakeCutsRank(r)>0;
 if(strike)r.taps[k]=i;
 const beat=q.state==='dive'?strike:wakeReelHands.includes(i);
 wakeEchoStep(q,{beat,dive:wakeReelHands.includes(-i)},(...event)=>{
    const [e,n]=event;
    if(e==='break'){
       r.marks[k]=n;
       // Silver holds the real flight nine ticks longer. During spare
       // exposures of the recorded impact, leave this take untouched.
       r.rest=23-q.hold;
    }
    if(emit)emit(...event);
 });
}
function wakeCutsFirstMiss(r){
 return r.marks.findIndex(k=>k!==null&&k!==2);
}
function wakeCutsAt(head,taps=[]){
 const r=wakeCutsNew();
 const n=Number.isFinite(head)?clamp(Math.floor(head),0,wakeReelEnd):0;
 while(r.head<n)wakeCutsStep(r,taps[r.q.phase]===r.head);
 return r;
}
function wakeCutsRetry(r,k=wakeCutsFirstMiss(r)){
 if(!Number.isInteger(k)||k<0||k>2||wakeCutsDive(k)>r.head)return wakeCutsNew();
 return wakeCutsAt(wakeCutsDive(k)-92,r.taps);
}

function wakeCutsDue(r){
 return wakeCutsOpen(r)&&wakeCutsRank(r)===2;
}
function wakeCutsLine(r){
 const q=r.q;
 if(!wakeCutsOpen(r))return null;
 return {k:q.phase,rank:wakeCutsRank(r),span:sat((174-q.t)/174)};
}
function wakeCutsFeedback(r){
 const q=r.q,k=q.phase;
 if(q.state!=='dive'||q.t>367||r.taps[k]<0&&r.marks[k]===null)return null;
 if(r.marks[k]===null&&!q.skill)return 'Early';
 return (r.marks[k]??q.skill)===2?'Silver':r.taps[k]>=0?'Early':'Missed';
}
function wakeCutsClock(r,until,hold=false,emit){
 const stop=Number.isFinite(until)?clamp(Math.floor(until),0,wakeReelEnd):0;
 while(r.head<stop){
    if(hold&&wakeCutsDue(r))break;
    wakeCutsStep(r,false,emit);
 }
 return r.head;
}
