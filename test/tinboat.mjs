import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot(),step=w.tinStep;
function advance(q,seconds,controller=null){
 for(let j=0;j<Math.round(seconds/step);j++)w.tinNext(q,controller);
}
function check(q){
 for(const k of ['phase','aim','pan','boat','focus','age','t','tide','heave','pitch','lean','vessel','echoTime']){
   assert(Number.isFinite(q[k]),k);
 }
 assert(Math.abs(q.pan)<=1&&Math.abs(q.boat)<=1);
 assert(Math.abs(q.heave)<.34&&Math.abs(q.pitch)<.44&&Math.abs(q.lean)<.74);
}
test('The watch option performs all six chime orders, both search directions and both motion settings',()=>{
 const variants=new Set();
 for(let j=0;j<12;j++){
    const q=w.newTin(j);
    q.calm=j>=6;q.watch=true;variants.add(q.order.join(''));
    const stages=[];
    let last=-2;
    for(let n=0;n<120*45;n++){
       w.tinNext(q);
       if(q.stage!==last){stages.push(q.stage);last=q.stage;}
       if(n%8===0)check(q);
    }
    assert.deepEqual(stages,[-1,0,1,2,3,4]);
    assert.equal(q.gate,3);assert.equal(q.heard,3);
    assert(!q.notes.includes('miss'));
    assert.deepEqual(q.notes.filter(n=>n.startsWith('chime')),q.order.concat(q.order).map(n=>'chime'+n));
    assert.equal(w.tinTrack(q),3.59);
    const frozen=structuredClone(q);advance(q,3);assert.deepEqual(q,frozen);
 }
 assert.equal(variants.size,6);
});
test('Playing through the same scene with digital steering under load needs no solver privileges',()=>{
 const before=JSON.stringify(w.snapshot());
 for(let j=0;j<12;j++){
    const q=w.newTin(j);
    let dir=0,since=-1,answered=-1;
    for(let tick=0;tick<120*79;tick++){
       if(tick%[2,4,8,15][j%4]===0){
          const goal=q.stage===0?q.start:q.stage===1?w.tinTarget(q):0;
          dir=Math.abs(q.aim-goal)>.101?Math.sign(goal-q.aim):0;
          if(q.stage===2&&w.tinOrderReady(q)&&since!==q.heard&&q.age-answered>.35){
             assert(w.tinStrike(q,q.order[since=q.heard]));answered=q.age;
          }
          check(q);
       }
       w.tinNext(q,{x:dir});
       if(q.stage===4)break;
    }
    assert.equal(q.watch,false);assert.equal(q.gate,3);assert.equal(q.stage,4);
    assert.equal(q.heard,3);
 }
 assert.equal(JSON.stringify(w.snapshot()),before);
});
test('Missing a gate keeps earlier gates, repeats that gate and widens its timing window',()=>{
 const q=w.newTin();
 q.watch=true;
 while(q.gate<1&&q.age<33)w.tinNext(q);
 assert.equal(q.gate,1);q.watch=false;
 advance(q,5,{target:-.95});
 assert.equal(q.gate,1);assert.equal(q.miss,1);
 const goal=w.tinTarget(q);
 assert.equal(w.tinTarget(q),w.tinMarks[1]);assert(w.tinGateZ(q)<w.tinTrack(q));
 advance(q,4.32,{target:goal});
 assert.equal(q.gate,2);assert.equal(q.miss,0);
});
test('Hasty, wrong and invalid chimes grant no credit. The same sequence is shown again',()=>{
 const q=w.newTin();q.watch=true;
 advance(q,23.3);q.watch=false;
 assert.equal(q.stage,2);assert.equal(q.shown,0);assert(!w.tinStrike(q,q.order[0]));
 advance(q,3.87);
 assert.equal(q.shown,3);assert(!w.tinOrderReady(q));
 // A key held through the last flash cannot answer the puzzle.
 for(let i=0;i<24&&!w.tinOrderReady(q);i++){
    assert(!w.tinStrike(q,q.order[0]));w.tinNext(q);
 }
 assert(w.tinOrderReady(q));
 for(const j of [-1,3,1.2,'2',undefined,Infinity])assert(!w.tinStrike(q,j));
 assert(w.tinStrike(q,q.order[0]));assert(!w.tinStrike(q,q.order[1]));
 advance(q,.32);assert(w.tinStrike(q,q.order[0]));
 assert(q.oops>0);advance(q,1.34);
 assert.equal(q.heard,0);assert.equal(q.shown,0);
 advance(q,3.61);assert(w.tinOrderReady(q));
 assert(w.tinAgain(q));assert(!w.tinOrderReady(q));
 q.watch=true;advance(q,25.9);assert.equal(q.stage,4);
});
test('An incomplete search can be continued, and takeover preserves the live hull and wave state',()=>{
 const q=w.newTin(1);
 advance(q,8,{target:4});assert.equal(q.stage,0);assert.equal(q.focus,0);
 assert.equal(q.aim,1);
 q.watch=true;advance(q,7);assert.equal(q.stage,1);q.watch=false;
 const {heave,pan,boat}=q;
 w.tinNext(q,{x:-1});
 assert(Math.abs(q.heave-heave)<.049&&Math.abs(q.pan-pan)<.03&&Math.abs(q.boat-boat)<.02);
 assert(Math.abs(w.tinWave(w.tinX(q),w.tinTrack(q),q.tide)-q.heave)<.201);
 q.watch=true;advance(q,42);assert.equal(q.stage,4);
});
