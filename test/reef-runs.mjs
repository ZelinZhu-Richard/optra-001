/* A fair start from any side of Ribbon Reef. Check the recorded boat
   against the fast physical path and the less hurried second run. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function raceExample(w,seed,angle,sprint,elapsed=0){
 const d=w.beginSoundings(seed),q=d.q,gate=d.map.course[0];
 Object.assign(q,{awake:true,flags:1,guided:true,focus:'race',tick:elapsed,p:w.minnowBody(gate)});
 q.p.x+=Math.sin(angle)*11.7;q.p.z+=Math.cos(angle)*11.7;
 q.p.yaw=angle;
 return raceFrom(w,d,sprint);
}
export function raceFrom(w,d,sprint){
 const {q}=d;
 let min=100,interval=-27;
 const points=[];
 for(let j=0;j<3000;j++){
    const h={drive:1,hook:!j};
    if(q.run&&sprint&&!q.p.rest&&w.reefClock(q)>-14&&j-interval>15){h.dash=true;interval=j;}
    w.soundingStep(d,h);
    assert(w.insidePage(d.map,q.p.x,q.p.y,q.p.z));
    if(q.run){
       const t=w.reefClock(q);
       if(t>=0&&t%6===0)points.push({...q.p});
       min=Math.min(min,w.nearestStone(d.map,q.p,3).d);
    }else break;
 }
 assert(!q.run&&q.best&&q.ribbon);
 return {d,points,min};
}
export function checkReef(w,seed){
 const a=raceExample(w,seed,3.12,true),b=raceExample(w,seed,-.159,true);
 assert.deepEqual(a.d.q.ribbon,b.d.q.ribbon);
 const slow=raceExample(w,seed,1.304,false);
 const {q}=a.d;
 assert(q.perfect&&q.best<=w.REEF_GOLD,q.best);
 assert(!slow.d.q.perfect&&slow.d.q.best<=w.REEF_SILVER,slow.d.q.best);
 assert(q.ribbon.splits.length===11&&q.ribbon.splits.at(-1)===q.best);
 let max=0;
 for(const [j,p] of a.points.entries()){
    const k=w.ghostStroke(q.ribbon.ink,6*j);
    max=Math.max(max,Math.hypot(k.x-p.x,k.y-p.y,k.z-p.z));
 }
 assert(max<.00867);assert(a.min>=w.BELL_RADIUS-.01);
 return [q.best,slow.d.q.best,a.points.length,max];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=Number(process.argv[2])||36;
 let slow=0,fast=1e9,gold=0,silver=1e9,poses=0,miss=0;
 for(let i=0;i<n;i++){
    const [s,r,p,m]=checkReef(w,(16313*i+1225)%65536);
    slow=Math.max(slow,r);fast=Math.min(fast,s);gold=Math.max(gold,s);silver=Math.min(silver,r);
    poses+=p;miss=Math.max(miss,m);
    if((i+1)%50===0)console.log(i+1,s,r);
 }
 console.log(JSON.stringify({runs:n*3,fast,gold,silver,slow,poses,miss}));
}
