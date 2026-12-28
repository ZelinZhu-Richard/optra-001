import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {home} from './supper-route.mjs';
import {launch,recall} from './mora-roam-route.mjs';
import {watchPoint} from './mora-survey-route.mjs';

const w=boot('2027-04-26'),{P,IN,trip}=w;
const save=()=>w.unpackJourney(w.packJourney(w.snapshot()));
let post;
function restore(s){
 Object.assign(IN,{x:0,y:0,sprint:false,drop:0,grab:0,mora:0,jump:0,sunbow:0,sunTap:0});
 assert.ok(w.loadRecord(structuredClone(s)));
}
function start(){
 if(!post){home(w);post=save();}
 restore(post);advance(w,51);
}
function watch(x=113,z=58){
 start();assert.ok(w.editMark({x,z}));
 launch(w);use(w);
 assert.ok(w.moraWatching(w.freeMora()));
 return w.freeMora();
}

test('the map cross goes over the island without adding a seventh landing',()=>{
 const r=watch();
 assert.equal(w.moraPorts().length,6);
 assert.equal(w.moraPort(),trip.pin);
 assert.equal(r.leg,1);
 assert.equal(w.moraSight(r).id,'mark');
 assert.deepEqual(r.watch,{x:113,z:58});
 assert.ok(w.moraOnCourse(r));
 const original=structuredClone(w.supperBook());
 advance(w,3500);
 assert.equal(r.leg,4);
 assert.deepEqual(w.supperBook(),original);
 assert.equal(P.state,'air');
 assert.equal(trip.focus,'mark');
 assert.ok(Math.abs(P.y-w.moraViewHeight(r.watch))<.02);
 const d=Math.hypot(P.x-113,P.z-58);
 assert.ok(Math.abs(d-w.moraRadius)<.08);
});
test('move a pin, cross to a port, then move back without recalling Mora',()=>{
 const r=watch(-54,133);
 advance(w,396);
 assert.equal(r.leg,2);
 assert.ok(w.editMark({x:34,z:-168}));
 assert.ok(!w.moraOnCourse(r));
 w.step();
 assert.deepEqual(r.watch,{x:34,z:-168});
 trip.focus=w.supper.id;w.step();
 assert.equal(r.port,4);assert.ok(!r.watch);
 trip.focus='mark';advance(w,2240);
 assert.equal(r.leg,4);
 assert.ok(w.editMark({x:114,z:39}));
 w.step();assert.equal(r.leg,1);
 w.removeMark();w.step();
 assert.equal(r.leg,0);assert.equal(r.port,-1);assert.ok(!r.watch);
 assert.equal(w.freeMora(),r);
});
test('an offshore mark never sends the rider to the fallback landing',()=>{
 start();
 assert.ok(w.editMark({x:224,z:0}));
 launch(w);use(w);
 assert.ok(!w.moraWatching(w.freeMora())&&!w.freeMora().leg);
 assert.equal(trip.focus,'mark');
 for(const p of [null,{x:NaN,z:0},{x:0,z:Infinity},{x:0,z:'4'},{x:0,z:221.001}]){
    assert.ok(!w.moraValidPoint(p));
 }
 assert.ok(w.moraValidPoint({x:0,z:-221}));
});
test('moving, beating or using guide cancels, and dropping from the circle keeps momentum',()=>{
 for(const k of ['x','y','jump','grab','drop']){
    const r=watch(-124,-18);advance(w,3001);
    assert.equal(r.leg,4);
    const before=[P.x,P.y,P.z,P.vx,P.vz];
    IN[k]=1;w.step();IN[k]=0;
    if(k==='drop'){
       assert.ok(!w.moraMounted());assert.equal(P.state,'glide');
       assert.deepEqual([P.x,P.y,P.z,P.vx,P.vz],before);
    }else{
       assert.equal(w.freeMora(),r);assert.equal(r.leg,0);assert.ok(!r.watch);
    }
    assert.equal(trip.focus,'mark');
 }
});
test('a file opened mid-turn has the exact same flight as an uninterrupted survey',()=>{
 watch(137,53);advance(w,1582);
 const file=save();
 assert.equal(file.flight.high.roam.leg,4);
 const flight=()=>{
    const log=[];
    for(let t=0;t<1635;t++){
       w.step();
       const r=w.freeMora();
       log.push([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.yaw,r.turn,r.tick,r.tilt,r.leg]);
    }
    return log;
 };
 const first=flight();restore(file);
 assert.deepEqual(flight(),first);
 recall(w);
});
test('an incorrect pin, mismatched leg or impossible distance cannot pass as a landing',()=>{
 watch(0,0);advance(w,2750);
 const s=save();
 for(const patch of [{leg:3},{port:0},{port:6,watch:null},{watch:{x:-990,z:0}},
    {watch:{x:'0',z:21}},{watch:{x:190,z:0}},{leg:5},{port:27}]){
    const bad=structuredClone(s);
    Object.assign(bad.flight.high.roam,patch);
    restore(bad);
    assert.ok(!w.freeMora(),JSON.stringify(patch));
    assert.equal(w.supperBook().post,15);
 }
 Object.assign(s.flight.high.roam.watch,{y:-50,height:0,landing:true});
 restore(s);
 assert.deepEqual(w.freeMora().watch,{x:0,z:0});
});
test('the outer turn fits inside the chart and the summit approach clears the lamp',()=>{
 for(const q of [w.LAMP,w.supper,{x:w.moraBorder,z:0},{x:0,z:-w.moraBorder}]){
    start();
    const a=watchPoint(w,q,266);
    assert.ok(a.highest<w.moraBorder&&a.clearance>12&&a.restores>4);
    assert.equal(a.laps,1);
 }
});
