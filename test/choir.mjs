import test from 'node:test';
import assert from 'node:assert/strict';
import {standAtPost} from './sea_calls.mjs';
import {climbKites} from './choir_flight.mjs';
import {Bot} from './bot.mjs';
function copy(b){
 const n=new Bot('2027-06-28');
 const blob=b.W.packJourney(b.W.snapshot());
 assert.ok(blob&&blob.length<n.W.MAX_ARCHIVE_BYTES);
 assert.ok(n.W.loadRecord(n.W.unpackJourney(blob)));
 return n;
}
test('Seven moving drums play in order, with braking, manual drops, seals and a replay',()=>{
 const b=standAtPost('rook'),{W,P}=b;
 const post={...P},atHome=W.STAT.done,log=[];
 W.onChime((e,p)=>log.push([e,p.stamp]));
 const f=climbKites(b,{dive:true});
 assert.ok(f.won&&f.n===7&&f.strokes>=6);
 assert.deepEqual(log.filter(e=>e[0]==='chord').map(e=>e[1]),[0,1,2,3,4,5,6]);
 assert.equal(f.seals,7);assert.equal(W.callCount(),1);
 assert.ok(!W.inChoir()&&!W.knowsBeat());
 const n=copy(b);
 assert.ok(n.W.knowsBeat()&&!n.W.passage&&n.dist(post.x,post.z)<.21);
 assert.equal(n.W.bestCall('rook').stars,3);
 assert.equal(n.W.STAT.done,atHome);
 W.beginCall();
 const g=climbKites(b,{dive:false,calm:true,reaction:23});
 assert.ok(g.won&&g.strokes===g.attempts);
 assert.equal(W.bestCall('rook').wins,2);
 assert.equal(W.bestCall('rook').time,Math.min(f.elapsed,g.elapsed));
 assert.ok(W.leaveCall()&&W.knowsBeat()&&b.dist(post.x,post.z)<.02);
 assert.equal(W.STAT.done,atHome);
});
test('No running clock on the perch and a miss or manual retry preserves earlier notes',()=>{
 const b=standAtPost('rook','2026-12-27',381),{W,P,IN}=b;
 b.grab();assert.ok(W.beginCall());
 b.idle(8);
 const p=W.passage;
 assert.equal(p.elapsed,0);assert.equal(p.ready,true);assert.equal(P.state,'ground');
 assert.equal(climbKites(b,{stop:2}).n,2);
 const marks=p.marks;
 b.idle(.45);b.grab();assert.ok(p.ready&&p.stamp===2);
 const n=p.resets;
 IN.jump=1;IN.y=-1;IN.cam=P.yaw;
 for(let i=0;i<1400&&p.resets===n;i++)b.tick();
 assert.equal(p.resets,n+1);
 assert.equal(p.stamp,2);assert.equal(p.marks,marks);
 assert.ok(p.ready&&P.y>73&&P.y<77&&P.stam===P.max);
 assert.ok(!W.canBeat()&&!W.canSkip());
 const restored=copy(b);
 assert.equal(restored.W.passage,null);
 assert.ok(!restored.W.ringing('rook')&&restored.dist(p.anchor.x,p.anchor.z)<.14);
});
function openLetter(){
 const b=standAtPost('rook','2026-12-28'),{W,P,IN}=b;
 W.journal.sea.chimes.rook={wins:1,time:32,stars:1,seals:1};
 Object.assign(P,{state:'glide',x:228,z:202,y:31,vx:0,vy:-2,vz:-7.28,wet:0,yaw:0,dive:0,airT:1,stam:100});
 IN.y=1;IN.cam=0;W.skiff.catching=true;
 return b;
}
test('Upstroke stays earned, works once per landing and cannot be refilled by reopening a letter or reloading',()=>{
 const b=openLetter(),{P,W}=b;
 const start=P.y;
 assert.ok(W.canBeat());b.grab();b.tick(29);
 assert.ok(!W.canBeat()&&W.beatPose()>.5&&P.vy>7);
 const n=copy(b);
 assert.ok(n.W.trip.beaten&&!n.W.canBeat()&&n.W.skiff.catching);
 assert.equal(n.W.trip.beat,W.trip.beat);
 n.tick(170);
 assert.ok(n.P.y-start>15,'The rook should lift the letter well clear of a cottage');
 assert.equal(n.W.trip.beat,0);
 n.grab();assert.ok(!n.W.canBeat()&&n.W.trip.beat===0);
 b.jump();b.tick(38);
 assert.equal(P.state,'air');b.jump();b.tick(30);
 assert.ok(P.state==='glide'&&P.y<start+10&&!W.canBeat());
 b.jump();for(let i=0;i<600&&!W.isSailing();i++)b.tick();
 assert.ok(W.isSailing());b.idle(.5);
 assert.equal(W.trip.beaten,false);
 b.jump();b.tick(30);b.jump();b.tick(10);
 assert.ok(W.canBeat()&&P.state==='glide');
});
test('Upstroke respects modes, empty pleats and hands. Mirror Skip and Upstroke can chain',()=>{
 const b=openLetter(),{W,P,IN}=b;
 assert.ok(W.canBeat());
 for(const settings of [{state:'air'},{state:'swim'},{state:'sail'},{stam:4},{burning:.7},{tired:true},{on:{}},{stun:.21}]){
   const save={...P};Object.assign(P,settings);assert.equal(W.canBeat(),false);Object.assign(P,save);
 }
 for(const k of ['daily','trial']){W.trip.kind=k;assert.ok(!W.canBeat());}
 W.trip.kind='adventure';
 W.journal.sea.chimes.glass={wins:1,time:43,turns:12,stars:3,seals:7};
 W.journal.sea.stations.push('glass');
 P.y=1.71;
 assert.ok(W.canSkip()&&W.canBeat());
 IN.grab=IN.use=1;b.tick(51);
 assert.ok(W.trip.reflection>0&&W.canBeat());
 b.tick(141);b.grab();assert.ok(W.trip.beaten);
 b.tick(181);assert.ok(P.y>28&&P.state==='glide');
 delete W.journal.sea.chimes.rook;
 assert.ok(!W.knowsBeat());
});
