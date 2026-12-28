import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {tryRoad} from './sun-road-route.mjs';

export function silverRun(w,o={}){
 const prior=o.race?w.swiftBook().best:null;
 const frozen=prior&&structuredClone(prior);
 const event=[];
 const {stats,history,track}=tryRoad(w,{...o,trace:true,observe:()=>{
    const i=w.trip.road?.order;
    if(i&&i!==event.length){
       event.push(w.trip.road.ticks);
       if(prior)assert.equal(w.swiftDelta(),event[i-1]-prior.splits[i-1]);
       else assert.equal(w.swiftDelta(),null);
    }
 }});
 const {run,rival,best}=w.swiftBook();
 const start=history.find(q=>q[1]==='fire')[0];
 assert.equal(run.end,track.length-start);
 assert.equal(run.end,w.trip.road.finish);
 assert.deepEqual(run.splits,event);
 assert.equal(run.splits.length,7);
 assert.equal(run.splits[6],run.end);
 assert.equal(rival,prior);
 if(prior)assert.deepEqual(prior,frozen);
 assert.equal(stats.time,best.end);
 assert.equal(best,prior&&prior.end<=run.end?prior:run);
 for(let tick=0;tick<run.end;tick++){
    const p=w.swiftPoint(run,tick+1);
    const a=track[start+tick];
    const d=Math.hypot(p.x-a[0],p.y-a[1],p.z-a[2]);
    if((tick+1)%run.step===0||tick+1===run.end)assert.equal(d,0);
    else assert.ok(d<.18,'swift left its line by '+d);
 }
 return run;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=Number(process.argv[2]||8),w=boot();
 let samples=0,won=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    const first=silverRun(w,{print:true,day,time:i*439.21%3611,draw:[84,9,68,124,49][i%5],beat:i%2===0});
    const second=silverRun(w,{race:true,draw:[18,71,92,82,113][i%5],beat:i%3!==0,frames:[1,2,4,8][i%4]});
    if(second.end<first.end)won++;
    samples+=first.end+second.end;
    if(i%50===49)console.log(i+1,samples,won);
 }
 console.log({days:n,races:n,wins:won,samples});
}
