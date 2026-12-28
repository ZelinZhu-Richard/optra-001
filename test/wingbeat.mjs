/* The two flights belong to one island. Verify the actual old archive as
   well as the new title entrance, using the 120 Hz game step in both. */
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {boot} from './core.mjs';
import {rookPost} from './rook-v1.mjs';

const w=boot('2027-03-22');
const {P,IN,trip,paperBird:bird,returnPost:reply}=w;
const step=n=>{while(n-->0)w.step();};
const fromV1=()=>assert.ok(w.loadRecord(w.unpackJourney(rookPost)));
test('The original three-star Rookery save restores solo Tuck with his summit, course and Upstroke',()=>{
 const old=JSON.parse(rookPost).world;
 fromV1();
 assert.equal(trip.kind,'adventure');
 assert.equal(w.journal.carbon.active,false);
 assert.deepEqual(w.STAT.up,old.S.up);
 assert.deepEqual(w.STAT.track,old.S.track);
 assert.deepEqual(w.journal.summit,old.book.summit);
 assert.deepEqual(w.journal.sea,old.book.sea);
 assert.deepEqual(w.bestCall('rook'),{wins:1,time:28.875,seals:7,stars:3});
 assert.equal(w.STAT.done,old.S.done);
 assert.ok(Math.hypot(P.x-old.P.x,P.z-old.P.z,P.y-old.P.y)<.1);
 assert.ok(w.knowsBeat());
 // Jump off the Rookery pier and unfold the letter, with no inventory changes.
 IN.y=1;IN.cam=P.yaw+Math.PI;IN.jump=1;step(36);
 IN.jump=1;step(5);
 assert.equal(P.state,'glide');
 assert.ok(w.canBeat());
 const y=P.y;IN.grab=1;step(148);
 assert.ok(P.y>y+17&&trip.beaten&&!w.canBeat());
 assert.ok(w.loadRecord(w.unpackJourney(w.packJourney(w.snapshot()))));
 assert.ok(w.knowsBeat()&&trip.beaten&&!w.canBeat());
});
test('Beat the wings begins at the helm before the first input and uses the real flight, cooldown and deck',()=>{
 fromV1();
 assert.ok(w.flyWingbeat()&&w.atHelm());
 const b=bird.flight;
 assert.equal(trip.kind,'wingbeat');
 assert.ok(!w.knowsBeat()&&w.unsent.solved&&bird.borrowed&&!w.unsent.returnTo);
 const y=b.y,s=b.speed;
 for(let i=0;i<120;i++){IN.jump=1;step(1);}
 assert.equal(b.beats,1);assert.ok(b.y>y+7&&b.speed>s+3);
 IN.grab=1;step(96);assert.ok(b.walk);
 IN.cam=w.birdYaw(b)-Math.PI/2;IN.y=1;step(820);IN.y=0;
 assert.match(w.stoodOnSheet().p.name,/starboard/);
 IN.drop=1;step(80);assert.ok(w.atHelm());
 IN.jump=1;step(60);assert.equal(b.beats,2);
 IN.drop=1;step(48);assert.ok(!bird.flight&&bird.borrowed);
 assert.ok(w.leavePerch());step(902);assert.ok(w.atHelm());
 assert.equal(bird.flight.beats,0);
});
test('A practice flock can be caught, replayed and left without bringing its seals or reply into the old world',()=>{
 fromV1();
 const old=w.packJourney(w.snapshot());
 assert.ok(w.flyWingbeat()&&w.followSwifts());
 for(let n=0;n<120*80&&!reply.mask;n++){
    const b=bird.flight;
    if(w.nearestSwift(b)&&!b.rest)IN.jump=1;
    w.step();
 }
 assert.ok(reply.mask);
 assert.ok(w.flyWingbeat()&&w.atHelm());
 assert.equal(reply.mask,0);
 assert.equal(bird.flight.beats,0);
 assert.ok(w.loadRecord(w.unpackJourney(old)));
 assert.equal(trip.kind,'adventure');
 assert.equal(w.unsent.mask,0);assert.ok(!bird.flight&&!bird.borrowed);
 assert.ok(w.knowsBeat()&&!trip.beaten);
 assert.equal(w.STAT.done,JSON.parse(rookPost).world.S.done);
 assert.deepEqual(w.bestCall('rook'),JSON.parse(rookPost).world.book.sea.chimes.rook);
});
