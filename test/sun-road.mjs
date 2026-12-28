import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {dialWalk} from './noon-route.mjs';
import {tryRoad} from './sun-road-route.mjs';
const w=boot('2027-03-11'),{P,IN,trip}=w;
const step=(n=1)=>{for(let i=0;i<n;i++)w.step();};
function dial(){
 w.resetRun();w.freshJournal();
 w.journal.noon=w.readNoonBook({wins:1,bests:[{time:33}]});
 dialWalk(w);step(110);
}
function shoot(n=76){
 IN.sunbow=1;step(n);IN.sunbow=0;step();
 return trip.road?.arrows.at(-1);
}
function launch(){
 const b=shoot();step(10);IN.jump=1;step(23);
 IN.jump=1;step(12);assert.equal(P.state,'glide');assert.equal(w.solarCurrent(),b);
 return b;
}
test('the bow lives on the first island only after Oriel, or in a loose practice print',()=>{
 w.resetRun();w.freshJournal();step(12);
 assert.ok(!w.knowsRoad());assert.ok(!shoot());
 assert.ok(!('road' in w.snapshot().flight)&&!('road' in w.journal));
 dial();assert.ok(w.knowsRoad());trip.trial=1;assert.ok(!shoot());
 trip.trial=-1;trip.kind='daily';assert.ok(!shoot());
 trip.kind='adventure';assert.ok(w.startNoon(0,true));assert.ok(!w.solarGround());
 assert.ok(!shoot());assert.ok(!('road' in w.snapshot().flight));
 w.visitRoad();assert.ok(w.solarPractice()&&w.solarGround()&&!w.knowsBeat());
 assert.equal(w.solarTarget(w.solarOrigin()),0);shoot();
 assert.ok(!w.snapshot().flight.road);assert.equal(w.journal.noon,undefined);
});
test('motion of the seed, gravity and crosswind all enter the intercept',()=>{
 dial();
 for(let i=0;i<7;i++){
    const p=w.solarPlace(i);
    assert.ok(!w.mapGoal('sun-rose-7'));assert.equal(w.mapGoal('sun-rose-'+i).x,p.x);
    Object.assign(P,{x:p.x-15,y:p.y-22,z:p.z+32});
    const b=w.solarShot(.72,0,0,i),t=b.span-.039,q=w.solarArc(b,t),a=w.solarPlace(i,w.clock+t);
    assert.ok(Math.hypot(q.x-a.x,q.y-a.y,q.z-a.z)<.001);
    assert.ok(b.perfect);
    for(const k of [.01,.3,.67,1]){
       const f=k*t,v=w.solarNear(b,w.solarArc(b,f),t),u=w.solarTangent(b,f);
       assert.ok(Math.abs(v.t-f)<1e-6&&v.d<1e-5);
       assert.ok(Math.abs(Math.hypot(u.x,u.y,u.z)-1)<1e-10);
    }
 }
 assert.ok(w.solarWhite(.53)&&w.solarWhite(.94)&&!w.solarWhite(.941)&&!w.solarWhite(.529));
});
test('an arrow that hits stone stops at the real surface and cannot bloom through it',()=>{
 dial();
 const b=w.solarShot(.72,0,-1.4,-1);b.target=0;
 for(let k=0;k<180&&!b.blocked;k++)w.solarFly(b,w.STEP);
 assert.ok(b.blocked&&!b.hit);
 const tip=w.solarArc(b,b.tip);
 assert.ok(Math.abs(tip.y-w.groundAt(tip.x,tip.z))<.015);
 const t=b.tip;w.solarFly(b,w.STEP);assert.equal(b.tip,t);
});
test('stay free to paint the air outside the course or hide the flowers',()=>{
 dial();IN.cam=Math.PI;
 const a=shoot(10);assert.equal(a.target,-1);assert.ok(!a.perfect);
 assert.equal(w.journal.road.arrows,1);IN.cam=0;w.journal.road.shown=false;
 assert.equal(w.solarTarget(w.solarOrigin()),-1);
 assert.equal(w.mapGoal('sun-rose-0'),null);
 step(800);assert.ok(!trip.road);assert.equal(w.journal.road.mask,0);
});
test('one current grants one extra beat without consuming or granting the Rookery',()=>{
 dial();const b=launch();assert.ok(w.canBeat()&&!w.knowsBeat());
 IN.grab=1;step();assert.ok(b.beat&&trip.beat>0&&!trip.beaten);
 assert.equal(w.journal.road.beats,1);assert.ok(!w.solarFeather());
 IN.grab=1;step();assert.equal(w.journal.road.beats,1);
 IN.drop=1;step(4);assert.ok(!w.solarCurrent()&&!w.canBeat()&&!trip.beat);
 assert.ok(!trip.beaten&&!w.knowsBeat());
});
test('reversing the stick releases the current, and recent manual aim or reduced motion wins',()=>{
 dial();const b=launch();
 const c={yaw:1.4,pitch:.3,idle:1};w.solarLook(c,.033,true);assert.equal(c.yaw,1.4);
 c.idle=.24;w.solarLook(c,.033,false);assert.equal(c.yaw,1.4);
 c.idle=1;w.solarLook(c,.033,false);assert.ok(c.yaw<1.4&&c.yaw>1.3);
 IN.y=-1;step();assert.ok(!w.solarCurrent()&&b.used);assert.equal(P.state,'glide');
});
test('cancelled or exhausted draws never spend stamina or fire on unpause',()=>{
 dial();IN.sunbow=1;step(84);assert.ok(trip.road.white&&trip.road.held);
 w.solarCancel();step(4);assert.ok(!trip.road&&!w.journal.road);
 P.stam=5;P.rest=0;IN.sunTap=1;step();assert.ok(!w.journal.road);
 P.stam=P.max;IN.sunTap=1;step();assert.equal(w.journal.road.arrows,1);
 step(12);assert.equal(w.journal.road.arrows,1);
});
test('seven early releases, white arrows and wingbeats reach the last petal in one real flight',()=>{
 const r=tryRoad(w);assert.equal(r.queued,6);assert.equal(r.beats,7);
 assert.ok(r.stats.bright&&r.stats.feathers);assert.equal(w.solarNext(),null);
 assert.ok(P.y>135&&P.state==='glide');
 const p=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(w.loadRecord(p));assert.deepEqual(w.journal.road,r.stats);
 step(245);assert.deepEqual(w.journal.road,r.stats);
});
test('tapping works without the beat, with manual aiming or slower frame cadence',()=>{
 for(const options of [{manual:true},{frames:8},{print:true}]){
    const r=tryRoad(w,{...options,draw:6,beat:false});
    assert.ok(r.stats.time>0&&!r.stats.bright&&!r.stats.feathers);
    assert.equal(r.beats,0);
 }
});
test('saving before launch, on the curve, during a wingbeat or with a queued shot preserves every tick',()=>{
 const a=tryRoad(w,{trace:true}),b=tryRoad(w,{trace:true,reload:11});
 assert.ok(b.reloads>20);assert.deepEqual(b.history,a.history);
 assert.deepEqual(b.track,a.track);assert.deepEqual(b.stats,a.stats);
});
test('a hostile flight record cannot invent a bow, an extra flower or a second award',()=>{
 dial();launch();shoot(75);
 const save=structuredClone(w.snapshot());
 assert.ok(save.flight.road.queued);
 for(const spoil of [
    r=>{r.arrows.push(...Array(5).fill(r.arrows[0]));},
    r=>{r.queued.target=r.arrows[0].target;},
    r=>{r.queued.via=6;},r=>{r.ride=-1;},r=>{r.arrows[0].span=Infinity;},
    r=>{r.arrows[0].vx=NaN;},r=>{r.arrows[0].x=10000;},
    r=>{r.arrows[0].target=30;},r=>{r.arrows[0].tip=-.1;},
    r=>{r.arrows[0].taken=true;},r=>{r.order=7;},r=>{r.feet.ny=86;}
 ]){
    const s=structuredClone(save);spoil(s.flight.road);
    const a=w.recordCopy(s);assert.ok(a&&!a.flight.road);assert.equal(a.book.road.mask,0);
 }
 const bad=structuredClone(save);
 delete bad.book.noon;assert.ok(w.loadRecord(bad));
 assert.ok(!w.knowsRoad()&&!trip.road&&!w.journal.road);
 assert.deepEqual(w.solarBook({mask:2047,time:{},arrows:-1,bright:true,feathers:true,best:7}),w.solarBook());
 assert.ok(w.loadRecord(save));assert.ok(trip.road.queued&&!trip.road.held);
 step(130);assert.equal(w.journal.road.mask,1);assert.equal(w.journal.road.arrows,2);
});
