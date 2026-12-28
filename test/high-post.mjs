import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {tryRoad} from './sun-road-route.mjs';
import {toIsland,allPorts} from './high-post-route.mjs';

const w=boot('2027-01-06'),{P,trip,IN,highPost:home}=w;
const step=n=>{for(let i=0;i<n;i++)w.step();};
const floor=q=>!!w.nearSurface(q.x+.312,q.y+.07,q.z-.391,.19);

test('the islands are physical only in the open edition and never accumulate colliders',()=>{
 const groups=w.groupOn.length;
 assert.ok(!w.highOpen());
 for(const q of w.highStops)assert.equal(floor(q),false);
 tryRoad(w);
 assert.equal(w.groupOn.length,groups+1);
 for(const q of w.highStops){
    assert.ok(floor(q));
    assert.equal(w.mapGoal(q.id),q);
 }
 const opened=w.groupOn.length;
 for(let i=0;i<4;i++)w.openHighLand();
 assert.equal(w.groupOn.length,opened);
 w.visitRoad();
 assert.equal(w.highOpen(),false);
 assert.equal(w.mapGoal(home.id),null);
 for(const q of w.highStops)assert.equal(floor(q),false);
 tryRoad(w,{print:true});
 assert.equal(w.groupOn.length,opened);
 assert.equal(floor(home),true);
 w.resetRun();w.freshJournal();
 for(const q of w.highStops)assert.equal(floor(q),false);
});
test('the last petal opens a real current and leaves the courier free to fold',()=>{
 tryRoad(w);
 const r=trip.road,b=r.arrows.at(-1);
 assert.equal(w.journal.road.arrows,7);
 assert.equal(b.target,home.target);
 assert.ok(b.welcome&&r.completed);
 assert.ok(Math.hypot(P.x-home.x,P.z-home.z)>30);
 step(60);
 assert.equal(w.solarCurrent(),b);
 const c={yaw:.193,pitch:.472,idle:5},old={...c};
 w.solarLook(c,.84,true);
 assert.deepEqual(c,old);
 w.solarLook(c,.03,false);
 assert.ok(c.pitch<old.pitch);
 IN.jump=1;step(10);
 assert.notEqual(P.state,'glide');
 assert.ok(!trip.road.ride&&!trip.road.alight);
});
test('sail to all four landings and back across a real save and reload',()=>{
 const route=allPorts(w,{beat:true,manual:true,draw:68,reload:115});
 assert.equal(w.highFeet(),home);
 assert.equal(w.journal.road.arrows,11);
 assert.ok(route.reloads>=8);
 step(990);
 const before=w.snapshot(),s=w.unpackJourney(w.packJourney(before));
 assert.ok(s);
 assert.ok(!s.flight.road);
 w.visitRoad();
 assert.ok(!floor(home));
 assert.equal(w.loadRecord(s),true);
 assert.ok(floor(home));
 step(121);
 assert.equal(w.highFeet(),home);
 assert.ok(Math.hypot(P.x-before.P.x,P.z-before.P.z)<.36);
});
test('malformed approaches and undelivered flowers cannot forge a ride',()=>{
 tryRoad(w);
 step(70);
 const a=w.snapshot();
 assert.ok(a.flight.road?.ride);
 const shot=a.flight.road.arrows.at(-1);
 for(const f of [v=>{v.book.road.mask=63;},v=>{v.flight.road.arrows.at(-1).target=11;},
    v=>{v.flight.road.berth=10;v.flight.road.alight=4;},v=>{v.flight.road.arrows.at(-1).age=Infinity;}]){
    const s=structuredClone(a);f(s);
    const copy=w.recordCopy(s);
    assert.ok(copy&&!copy.flight.road);
 }
 assert.equal(shot.target,home.target);
 assert.ok(w.recordCopy(a).flight.road);
});
test('opposite harbours are reached through a neighbour and never with a ghost arrow',()=>{
 tryRoad(w);
 toIsland(w,0,{fromGate:true});
 toIsland(w,1);
 const far=w.highStops[3];
 IN.cam=Math.atan2(P.x-far.x,P.z-far.z);IN.pitch=0;
 assert.notEqual(w.solarTarget(w.solarOrigin()),far.target);
 toIsland(w,2,{draw:9});
 toIsland(w,3,{draw:65});
 assert.equal(w.highFeet(),far);
});

test('a letter may be taken from the landing seal, tracked, saved and reread only in this edition',()=>{
 tryRoad(w);
 toIsland(w,0,{fromGate:true});step(88);
 assert.equal(w.highChoice(),'Read');assert.equal(w.highLog().seen,1);
 for(const page of w.highLetters){
    IN.grab=1;step(44);assert.deepEqual(w.highRead(),page);
    assert.ok(!w.highLog().letter);
 }
 IN.grab=1;step(22);
 assert.ok(w.highLog().letter);assert.ok(!w.highRead());
 assert.equal(w.highNext(),w.highStops[1]);
 assert.equal(w.mapGoal(),w.highStops[1]);
 const taken=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(taken.book.road.high.letter);
 w.visitRoad();step(6);
 assert.ok(!w.highLog()&&!trip.high);
 assert.ok(w.loadRecord(taken));step(45);
 assert.equal(w.highNext(),w.highStops[1]);
 toIsland(w,1);
 step(12);
 assert.equal(w.highChoice(),'Begin');
 assert.equal(w.highLog().seen,3);
 assert.ok(w.highLog().letter);
});
test('an address cannot contain unread impressions or a seal before it has been posted',()=>{
 for(const [seen,letter,marks] of [[15,false,0],[7,true,3],[5,true,2],[14,true,0],[16,true,0],[0,true,0]]){
    const stamp=w.highBook({seen,letter,marks:7,gold:7});
    assert.equal(stamp.marks,marks);
    assert.equal(stamp.gold,marks);
 }
 const v=w.solarBook({mask:31,high:{seen:15,letter:true,marks:7}});
 assert.equal(v.high,undefined);
});
