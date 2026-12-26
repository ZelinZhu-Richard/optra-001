import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot();
const {P,IN,STAT,paperBird:bird}=w;
const step=n=>{for(let i=0;i<n;i++)w.step();};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function near(a,b=0,d=.000001){
   assert(Math.abs(a-b)<d,`Expected ${a} within ${d} of ${b}`);
}
const point=p=>({x:p.x,y:p.y,z:p.z});
function moored(){
   w.resetRun();step(11);assert(w.borrowFlight());
   w.shiftHeron({tail:1,port:1,starboard:1,neck:1});
   Object.assign(w.unsent,{mask:7,solved:true});
}
function takeoff(){
   moored();assert(w.leavePerch());
   const b=bird.flight;
   assert(w.skipWingRise());return b;
}
function measure(){
 for(const p of bird.pages){
    const [a,b,c,d]=p.corners;
    near(distance(a,b),p.b0*2);near(distance(c,d),p.b1*2);
    if(p.parent){
       const root=p.parent;
       const pair=p.origin?[root.corners[p.side<0?0:2],root.corners[p.side<0?3:1]]:[root.corners[3],root.corners[2]];
       near(distance(a,pair[0]));near(distance(b,pair[1]));
    }
    const from=w.midSheet(p,.373,.128);
    const u=w.fromSheet(p,from.x,from.y,from.z);
    near(u.h,.128);near(u.u,p.span*.373);near(u.v,p.sweep*.373);
    const d1=w.rayHit(from.x,from.y,from.z,-p.nx,-p.ny,-p.nz,.27);
    near(d1,.128,.00009);
    assert.equal(w.RAY.solid,p.group);
 }
}
test('The pier comes free without a discontinuity and every seam and ray stays on the flying mesh',()=>{
 moored();
 const prev=bird.pages.flatMap(p=>p.corners.map(point));
 assert(w.leavePerch());
 bird.pages.flatMap(p=>p.corners).forEach((v,i)=>near(distance(v,prev[i])));
 const b=bird.flight;
 let lowest=Infinity;
 for(let i=0;i<220;i++){
    step(12);measure();
    assert.equal(w.stoodOnSheet()?.p.name,'breast');
    for(const p of bird.pages)for(const v of p.corners)lowest=Math.min(lowest,v.y-Math.max(0,w.groundAt(v.x,v.z)));
 }
 assert(lowest>-.005);
 assert(b.age>w.riseSpan);
 assert(b.y>176&&b.z<75);
 assert.equal(STAT.done,0);
});
test('A bank preserves point velocities at the inside and outside ends of a crease',()=>{
 const b=takeoff();IN.x=-1;IN.y=.2;
 step(87);assert(b.roll<-.284);
 const p=bird.byName.port3;
 const old=p.corners.map(point);step(1);
 for(let i=0;i<4;i++){
   const dir=p.local[i];
   const v=w.sheetVelocity(p,dir[0],dir[1],{},dir[2]);
   for(const k of ['x','y','z'])near((p.corners[i][k]-old[i][k])*120,v[k]);
 }
 measure();
});
test('Skipping takes exactly the same departure path as watching. An interrupted rise resumes on the same tick',()=>{
 const fast=takeoff();
 const skip=w.migrationRecord();
 assert.equal(fast.speed,31.6);
 moored();assert(w.leavePerch());step(581);
 const before=point(P),saved=w.snapshot();
 assert(w.loadRecord(saved));near(distance(before,P));
 while(bird.flight.age<w.riseSpan)step(1);
 assert.deepEqual(w.migrationRecord(),skip);
});
test('An airborne walk uses ordinary footsteps, saves over the outer wing and comes back to the helm',()=>{
 takeoff();step(424);IN.grab=1;step(164);
 assert(bird.flight.walk);
 IN.cam=w.birdYaw(bird.flight)-Math.PI*.5;IN.y=1;
 step(110*13);IN.y=0;
 const old=point(P);
 const mark=w.snapshot();
 assert.equal(mark.heron.foot[0],'starboard3');
 const bag=w.packJourney(mark);
 assert(bag);
 assert(w.loadRecord(w.unpackJourney(bag)));
 assert(bird.flight.walk);
 near(distance(old,P));
 assert.equal(w.stoodOnSheet()?.p.name,'starboard3');
 IN.drop=1;step(2);
 assert(w.atHelm());
 assert.equal(w.stoodOnSheet()?.p.name,'breast');
});
test('A wingbeat adds energy once and ignores input during recovery',()=>{
 const b=takeoff();step(62);
 const y=b.y,speed=b.speed;
 for(let i=0;i<160;i++){IN.jump=1;step(1);}
 assert.equal(b.beats,1);assert(b.speed>speed+2);assert(b.y>y+7);
 step(193);IN.jump=1;step(2);
 assert.equal(b.beats,2);
});
test('A borrowed ride can end in the sky or at the pier. The original route and matches stay intact',()=>{
 for(const dock of [true,false]){
    const b=takeoff();const old=point(w.unsent.returnTo),route=JSON.stringify(STAT.track),time=STAT.t;
    step(1475);assert(b.age>20);
    if(dock){
       IN.drop=1;step(1);assert(!bird.flight);assert(w.isHeronZone());
       assert.equal(w.stoodOnSheet()?.p.name,'breast');
       assert(w.leavePerch());
    }
    assert(w.closeFinch());
    assert(!bird.flight);assert(!w.isHeronZone());
    near(distance(old,P));assert.equal(P.matches,3);assert.equal(JSON.stringify(STAT.track),route);assert.equal(STAT.t,time);
 }
});
test('Restoring a sail-in ride uses a valid sea anchor and never replaces the summit postcard',()=>{
 w.resetRun();STAT.t=STAT.done=195.5;w.freezePostcard();
 const stamp=JSON.stringify(w.journal.summit);
 w.shiftHeron({tail:1,port:1,starboard:1,neck:1});
 w.standAtFinch('heart');
 Object.assign(w.unsent,{mask:7,solved:true});
 assert(w.leavePerch());assert(w.skipWingRise());
 IN.y=1;step(1500);
 const s=w.snapshot();assert(bird.flight.y>240);
 assert(w.validRecord(s));assert(w.loadRecord(s));assert(w.atHelm());
 assert(w.moorHeron());assert(!w.closeFinch());
 assert.equal(JSON.stringify(w.journal.summit),stamp);
 assert(w.tideOpen());assert.equal(w.unsent.mask,7);
});
test('A forged position is discarded without losing the letter or the return ticket',()=>{
 takeoff();const save=w.snapshot();
 for(const fly of [{age:21,x:0,y:-1000},{age:1e300},{...save.heron.fly,x:650},{...save.heron.fly,y:1},{...save.heron.fly,heading:'bad'}]){
   const s=structuredClone(save);s.heron.fly=fly;
   assert(w.loadRecord(s));
   assert(!bird.flight);
   assert.equal(w.unsent.solved,true);assert(w.closeFinch());
 }
});
test('An idle pilot can put down the controls for a full circuit. Ridge lift and coast turns keep every page clear',()=>{
 const b=takeoff();
 let low=Infinity,high=-Infinity,edge=0;
 for(let k=0;k<1100;k++){
    step(11);edge=Math.max(edge,Math.hypot(b.x,b.z));high=Math.max(high,b.y);
    for(const p of bird.pages){
      for(const q of p.corners)low=Math.min(low,q.y-Math.max(0,w.groundAt(q.x,q.z)));
    }
    if(k%30===0)measure();
 }
 assert(edge<=w.airRim+.01);
 assert(high>208&&high<338);
 assert(low>29,`Minimum clearance ${low}`);
});
