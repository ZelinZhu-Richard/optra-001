import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {silverRun} from './sun-swift-route.mjs';
import {tryRoad} from './sun-road-route.mjs';
import {petalRoute} from './petal-route.mjs';
import {finishAscent} from './sun-bookmark-route.mjs';

const w=boot('2027-03-26');
test('the swift samples a complete practice flight, including the precise last interval',()=>{
 const print=silverRun(w,{print:true,draw:77});
 assert.equal(w.swiftBook().best,print);
 assert.equal(w.swiftBook().rival,null);
 assert.equal(w.swiftDelta(),null);
 assert.deepEqual(w.swiftPoint(print,-18),w.swiftPoint(print,0));
 assert.deepEqual(w.swiftPoint(print,1e6),w.swiftPoint(print,print.end));
 assert.ok(print.step===6&&print.line.length<1100);
});
test('the seven splits compare with the old rival even when the new flight wins',()=>{
 const slower=silverRun(w,{print:true,beat:false});
 const quicker=silverRun(w,{race:true});
 assert.ok(w.swiftDelta()<0);
 assert.equal(w.swiftBook().rival,slower);
 assert.equal(w.swiftBook().best,quicker);
 const late=silverRun(w,{race:true,draw:15,beat:false});
 assert.ok(w.swiftDelta()>0);
 assert.equal(w.swiftBook().rival,quicker);
 assert.equal(w.swiftBook().best,quicker);
 assert.equal(w.swiftBook().run,late);
 assert.ok(w.backToStamp(w.noonDial.id));
 assert.ok(!w.swiftBook().rival&&!w.swiftBook().run);
 assert.equal(w.swiftBook().best,quicker);
});
test('the practice record is locked to a full attempt, separate from a petal rejoin',()=>{
 petalRoute(w,{print:true,stops:4});
 assert.equal(w.backToStamp(w.noonDial.id,true),false);
 assert.equal(w.backToStamp(w.sunRoses[1].id,true),false);
 assert.ok(w.backToStamp(w.sunRoses[1].id));
 finishAscent(w,2);
 assert.equal(w.swiftBook().best,null);
 assert.ok(w.backToStamp(w.noonDial.id));
 finishAscent(w,0);
 const best=w.swiftBook().best;
 assert.ok(best.end);
 assert.ok(w.backToStamp(w.noonDial.id,true));
 assert.ok(w.backToStamp(w.sunRoses[2].id));
 finishAscent(w,3);
 assert.equal(w.swiftBook().best,best);
 assert.equal(w.swiftDelta(),null);
});
test('a long wait on a petal preserves positions and bounds the memory of each line',()=>{
 const print={step:6,line:[0,0,0],end:0},prev=[w.P.x,w.P.y,w.P.z];
 for(let t=6;t<=170000;t+=6){
    w.P.x=t;w.P.y=t/2;w.P.z=-t;
    w.swiftInk(print,t);
    assert.ok(print.line.length<=6144);
 }
 for(let i=0;i<=print.line.length/3-1;i++){
    const t=print.step*i;
    const p=w.swiftPoint(print,t);
    assert.equal(p.x,t);assert.equal(p.y,t/2);assert.ok(p.z===-t);
 }
 [w.P.x,w.P.y,w.P.z]=prev;
});
test('no trail follows the courier into a new print or a real adventure',()=>{
 silverRun(w,{print:true});
 assert.ok(w.swiftBook().best);
 assert.deepEqual(w.solarLeaf(),{});
 w.visitRoad();assert.equal(w.swiftBook(),undefined);
 tryRoad(w,{draw:81});
 assert.equal(w.swiftBook(),null);
 assert.ok(!/swift|splits|rival/.test(JSON.stringify(w.journal.road)));
});
