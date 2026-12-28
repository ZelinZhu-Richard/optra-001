import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {petalRoute} from './petal-route.mjs';
import {tryRoad} from './sun-road-route.mjs';

const w=boot('2027-03-26'),{P,IN,trip}=w;
const advance=n=>{while(n-->0)w.step();};
test('waiting on a flower follows its clock, restores breath and never awards a second flower',()=>{
 const a=petalRoute(w,{stops:1,hold:107});
 assert.equal(a.beats,1);
 const start=P.stam,then=w.clock;
 for(let t=0;t<4050;t++){
    w.step();
    if(t%30)continue;
    const q=w.solarPlace(0);
    assert.ok(Math.hypot(P.x-q.x,P.y-q.y-1.093,P.z-q.z)<1.57);
    assert.ok(P.stam>0&&P.stam<=P.max&&trip.road.petal);
 }
 assert.ok(P.stam>start+19&&w.clock>then+33);
 assert.equal(w.solarCurrent().target,0);
 assert.equal(w.journal.road.mask,1);
 assert.equal(w.journal.road.arrows,1);
 assert.equal(w.journal.road.beats,1);
 assert.equal(P.state,'glide');
});
test('a deliberate turn, dive or folded letter lets go, and an early release never stops',()=>{
 for(const key of ['x','y','sprint','drop','jump']){
    petalRoute(w,{stops:1,hold:133});
    IN[key]=1;advance(6);IN[key]=0;
    assert.ok(!trip.road?.petal&&!w.solarCurrent(),key);
    assert.equal(P.state,['jump','drop'].includes(key)?'air':'glide',key);
    assert.equal(w.journal.road.mask,1);
 }
 const swift=tryRoad(w,{draw:73});
 assert.equal(swift.history.filter(a=>a[1]==='rest').length,0);
 assert.ok(swift.stats.bright&&swift.stats.feathers);
});
test('each flower accepts a late draw with a fixed camera or with reduced motion',()=>{
 for(const options of [
    {print:true,calm:true,draw:8,gap:64,beat:false},
    {print:false,calm:true,draw:110,gap:704},
    {calm:false,draw:83,gap:130,jump:59,twice:51}
 ]){
    const finished=petalRoute(w,options);
    assert.equal(finished.stalls.length,6);
    assert.ok(w.journal.road.time>650);
    assert.equal(w.journal.road.feathers,options.beat!==false);
 }
});
test('a perched save follows the exact same trajectory as an uninterrupted flight',()=>{
 const options={gap:501,record:true};
 const a=petalRoute(w,options),b=petalRoute(w,{...options,restore:105});
 assert.ok(b.saved>20);
 assert.deepEqual(b.positions,a.positions);
});
test('an unearned or remote perch cannot survive loading or corrupt the original climb',()=>{
 petalRoute(w,{stops:1,hold:424});
 const healthy=structuredClone(w.snapshot());
 assert.ok(healthy.flight.road.petal);
 for(const damage of [
    r=>{r.ride=0;},r=>{r.petal=-1;},r=>{r.petal=242;},r=>{r.petal=.5;},
    r=>{r.latest=1;},r=>{r.flight=0;},r=>{r.arrows.at(-1).taken=false;}
 ]){
    const s=structuredClone(healthy);
    damage(s.flight.road);
    const copy=w.recordCopy(s);
    assert.ok(!copy.flight.road);
    assert.equal(copy.book.road.mask,1);
 }
 const fresh=structuredClone(healthy);fresh.P.x=-71;
 assert.ok(!w.recordCopy(fresh).flight.road);
});
test('free aim releases the petals without revoking the bow',()=>{
 petalRoute(w,{stops:2,hold:362});
 w.journal.road.shown=false;advance(4);
 assert.ok(!trip.road.petal&&!w.solarCurrent());
 IN.sunbow=1;advance(50);
 assert.equal(trip.road.aim.target,-1);
 assert.equal(w.journal.road.mask,3);
});
