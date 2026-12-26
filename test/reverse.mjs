import {boot} from './core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {raceExample,raceFrom,checkReef} from './reef-runs.mjs';
import {divePilot} from './under-route.mjs';
import {bindTravel} from './voyage-back.mjs';
const w=boot();
test('A late grab, a recalled bell and a coasting hull cannot start a tow inside one another',()=>{
 for(const reach of [0,.68,1.39,2.81,5.47,7.23,18.72]){
    const d=w.beginSoundings(765),q=d.q;
    Object.assign(q,{awake:true,flags:3,best:1481,races:1,guided:true,focus:'tow'});
    q.p={...w.minnowBody(w.CASTING),z:w.CASTING.z+reach,vz:-6.18};
    w.soundingStep(d,{hook:true});
    assert(q.tow,'grab at '+reach);
    for(let i=0;i<2650&&q.flags!==7;i++)w.soundingStep(d,{drive:1});
    assert.equal(q.flags,7);
    assert(!d.log.some(e=>e.what==='snap'));
 }
});
test('Guide leaves casting room even with the throttle held past arrival',()=>{
 const d=w.beginSoundings(1685);
 const {step,sail,pulse,wait}=divePilot(w,d);
 pulse();w.chooseGuide(d,true);sail('tow',11);
 let gap=99;
 for(let n=0;n<460;n++){
    step({drive:1});
    const {p,cargo}=d.q;
    gap=Math.min(gap,Math.hypot(p.x-cargo.x,p.y-cargo.y,p.z-cargo.z));
 }
 assert(gap>4.5,'standoff '+gap);
 step({hook:true});assert(d.q.tow);
 wait(8);w.returnBell(d);assert(!d.q.tow);
 wait(4);step({hook:true});assert(d.q.tow);
 sail('tow',0);assert(d.q.flags&4);
});
test('The twelve rings award completion without boost, gold for a timed launch and equal times from either side',()=>{
 for(const seed of [7,1405,35241,39418])checkReef(w,seed);
});
test('The fastest lap survives being raced against, including a restart and a save in the starting gate',()=>{
 const {d}=raceExample(w,132,2.39,true);
 const first=structuredClone(d.q.ribbon),best=d.q.best;
 assert(w.returnToReef(d));
 w.soundingStep(d,{hook:true});assert(w.reefClock(d.q)<0);
 for(let n=0;n<90;n++)w.soundingStep(d,{drive:1});
 const {copy}=bindTravel(w,d);
 assert(w.returnToReef(copy));
 raceFrom(w,copy,false);
 assert.deepEqual(copy.q.ribbon,first);assert.equal(copy.q.best,best);
 assert.equal(copy.q.races,2);
 const restored=bindTravel(w,copy).copy;
 assert.deepEqual(restored.q.ribbon,first);
 assert(w.returnToReef(restored));
 for(let n=0;n<850;n++)w.soundingStep(restored,{drive:1,hook:n===0});
 assert(w.reefCompare(restored.q)>0);
 const fork=bindTravel(w,restored).copy;
 assert.deepEqual(fork.q.run,restored.q.run);
});
test('Slow laps have bounded tape, smooth turns through north and a clean ending',()=>{
 const {q}=w.beginSoundings();
 q.run={ink:'',start:0};
 for(let i=0;i<=w.REEF_MAX+600;i+=6){
    q.tick=i;q.p.yaw=i%12?-3.107:3.107;
    w.windReel(q);
 }
 assert.equal(q.run.ink.length,12*(1+w.REEF_MAX/6));
 const midway=w.ghostStroke(q.run.ink,3);
 assert(Math.abs(Math.cos(midway.yaw)+1)<.00002);
 assert.equal(w.ghostStroke(q.run.ink,w.REEF_MAX+6),null);
 assert.equal(w.ghostStroke(q.run.ink,-3),null);
});
test('Corrupt carbon paper cannot erase a race victory or execute a frame outside the sea',()=>{
 const {d}=raceExample(w,1200,1.25,true);
 for(const mute of [
    r=>r.ink+='x',r=>r.ink='!'+r.ink.slice(1),r=>r.splits[0]=0,
    r=>r.splits[1]=r.splits[0],r=>r.ink='/'.repeat(12)+r.ink.slice(12)
 ]){
    const book=structuredClone(w.bookmarkDeep(d));
    mute(book.q.ribbon);const recovered=w.openBookBelow(book);
    assert.equal(recovered.q.ribbon,null);assert.equal(recovered.q.best,d.q.best);
 }
});
