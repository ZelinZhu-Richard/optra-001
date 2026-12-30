/* Tuck's crossing. A positive tick starts a Beat, a negative one
   starts a Dive. The value names the completed step before the tap.
   No positions or outcomes are copied into a live crossing. */
const wakeReelHands=[759,823,-874,1060,2086,2150,-2215,2401,3081,3145,-3483,3669];
const wakeReelEnd=4980;
const wakeReelSplits=[721,2062,3330];
const wakeReelMarks=[0,361,1365,2706,3871,wakeReelEnd];
function wakeReelStart(){
 const q=wakeNew(0,-1);
 q.echo=wakeEcho(true);
 return q;
}
function wakeReelStep(q,emit){
 if(q.tick>=wakeReelEnd)return;
 const beat=wakeReelHands.includes(q.tick),dive=wakeReelHands.includes(-q.tick);
 wakeEchoStep(q,{beat,dive},emit);
}
function wakeReelAt(tick){
 const q=wakeReelStart(),stop=Number.isFinite(tick)?clamp(Math.floor(tick),0,wakeReelEnd):0;
 for(let i=0;i<stop;i++)wakeReelStep(q);
 return q;
}
function wakeReelNext(tick,direction){
 const t=tick+(direction<0?-18:0);
 if(direction<0)return wakeReelMarks.findLast(n=>n<t)??0;
 return wakeReelMarks.find(n=>n>t)??wakeReelEnd;
}
function wakeReelTime(n){
 return (n/120).toFixed(3);
}
function wakeReelLead(delta){
 return delta===0?'Level':wakeReelTime(Math.abs(delta))+' s '+(delta<0?'ahead':'behind');
}
