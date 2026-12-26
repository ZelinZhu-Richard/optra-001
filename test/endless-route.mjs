/* A physical pilot. Hold left, right or neither in Breeze. In a gale
   choose a stick angle. Tap boost on the way out of every stamped arch. */
import {boot} from './core.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
export function chaseSeals(w,q,how=q.level?'stick':'keys'){
 const g=q.gates[q.next],keys=how==='keys';
 const near=g&&g.s-q.s<(keys?1.58:1.91)*w.twinRules[q.level].pace;
 const x=!near?0:keys?Math.abs(g.dx)>16?Math.sign(g.dx):0:g.dx/23;
 const h=!near||keys?0:g.dh/10.3;
 const m=q.marks.at(-1);
 const boost=q.tick===34||m&&q.time-m.time>.127&&q.spent<=q.hits;
 return w.twinWord({x,h,boost});
}
export function turnRound(w,seed,level,options={}){
 const r=w.openTurn(seed,level),q=r.q;
 let travel=0,clear=1e3,err=0,tick=0,reflected=0;
 let p=w.turnWorld(q.s,q.x,q.h);
 const step=options.audit||(()=>{});
 const ghost=r.track;
 while(!w.twinDone(q)){
    const at=q.time;
    const command=options.hand?options.hand(q):chaseSeals(w,q,options.style);
    assert(w.writeTurn(r,command));
    const v=w.turnWorld(q.s,q.x,q.h);
    const distance=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z);
    travel+=distance;
    const span=q.time-at;
    if(span>1e-5)err=Math.max(err,Math.abs(distance/span/q.speed-1));
    if(q.s>=w.TURN_SPAN&&q.tick%19===0){
       const past=w.matchTrace(r,q.s,true);
       assert(past&&past.tick<q.tick&&ghost.length);
       const a=w.matchTrace(r,q.s-w.TURN_SPAN);
       assert(Math.abs(a.x+past.x)<1e-9);
       reflected++;
    }
    const gap=q.h-w.turnGround(q.s,q.x);
    clear=Math.min(gap,clear);
    step(r);
    p=v;tick++;
 }
 assert.equal(tick,q.tick);
 assert(clear>7);
 assert(Math.abs(q.length-travel)<.125,'Arc error '+(q.length-travel));
 assert(err<.013,'Speed error '+err);
 return {r,travel,clear,err,tick,reflected};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=Number(process.argv[2]||12);
 assert(n>0&&n<=4096&&Number.isInteger(n));
 let best=100,slow=0,min=1000,worst=0,count=0,probes=0,dist=0,records=0,maxBytes=0;
 for(let j=0;j<n;j++)for(let level=0;level<=1;level++){
    const day=(j*12313+49916)&65535;
    const a=turnRound(w,day,level);
    const {q}=a.r;
    const label=j+' level '+level+' scores '+q.marks.map(m=>m.gap.toFixed(1)).join(' ');
    assert.equal(q.hits,12,label);assert.equal(q.both,6,label);
    assert(q.spent>=12);
    if(level)assert.equal(q.gilt,12,label);
    const bytes=w.sealTurn(a.r);const replica=w.decodeTurn(bytes);
    assert.deepEqual(replica.q,q);
    const instant=day%q.tick;
    assert.deepEqual(w.readTurn(a.r,instant),w.readTurn(replica,instant));
    best=Math.min(best,q.time);slow=Math.max(slow,q.time);
    min=Math.min(min,a.clear);worst=Math.max(worst,a.err);
    dist+=a.travel;count+=a.tick;probes+=a.reflected;records++;
    maxBytes=Math.max(maxBytes,bytes.length);
    if(j%25===0&&!level)console.log(j+1,q.tick,q.hits,q.gilt,worst.toFixed(5));
 }
 console.log(JSON.stringify({records,best,slow,min,worst,count,probes,dist,maxBytes}));
}
