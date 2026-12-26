import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {circleBell,standAtPost} from './sea_calls.mjs';

const roundTrip=b=>{
 const s=b.W.snapshot(),text=b.W.packJourney(s);
 assert.ok(text);
 const next=new Bot('2027-04-17');
 const data=next.W.unpackJourney(text);
 assert.ok(next.W.loadRecord(data));
 next.idle(.42);
 return next;
};
test('No course opens before ignition or far below the post',()=>{
 const b=new Bot(),{W,P}=b,{entry}=W.belfry;
 Object.assign(P,entry,{state:'ground'});b.idle(.9);b.grab();
 assert.ok(!W.passage&&!W.callAtPost());
 assert.ok(b.dist(entry.x,entry.z)>50,'Unlit voyages turn back at the reef');
 W.STAT.done=W.STAT.t;W.freezePostcard();
 Object.assign(P,entry,{state:'ground',fade:0});
 b.idle(.7);assert.equal(W.callAtPost()?.post.id,'bell');
 W.trip.kind='daily';assert.equal(W.callAtPost(),null);W.trip.kind='adventure';
 P.y-=2.17;assert.equal(W.callAtPost(),null);P.y=entry.y;
 P.burning=1;assert.equal(W.callAtPost(),null);
});
test('Both ends of the twelve moving gates stay navigable together with the skiff approaches',()=>{
 const W=new Bot().W;
 for(let t=0;t<230;t+=1.166){
   let prev=W.bellGate(11,t);
   for(let i=0;i<12;i++){
     const a=W.bellGate(i,t),g=W.bellCourse[i];
     for(const side of [-1,1]){
       for(let j=0;j<=12;j++){
          const u=j/12;
          const x=prev.x*(1-u)+u*a.x+side*g.dz*g.r;
          const z=prev.z*(1-u)+u*a.z-side*g.dx*g.r;
          assert.ok(W.saltWater(x,z),'gate '+(i+1)+' at '+t.toFixed(1));
          assert.ok(Math.hypot(x,z)<W.TIDE_LIMIT-37);
       }
     }
     prev=a;
   }
 }
});
test('The watch waits for the first sustained input and a page reload returns to the post',()=>{
 const b=standAtPost(),{P,W,IN}=b;
 b.grab();assert.equal(W.passage.stage,'offer');W.beginCall();
 assert.equal(P.state,'sail');
 b.idle(7);assert.equal(W.passage.elapsed,0);
 IN.y=1;b.tick(171);assert.ok(W.passage.elapsed>1);
 const n=roundTrip(b);
 assert.ok(!n.W.passage);assert.equal(n.P.state,'ground');
 assert.ok(n.W.callAtPost());assert.equal(n.W.callCount(),0);
 assert.ok(W.leaveCall());assert.equal(P.state,'ground');
 assert.equal(W.callAtPost().post.id,'bell');
});
test('E restores the approach to a missed gate. The clock keeps running and the boat never needs to respawn on land',()=>{
 const b=standAtPost(),{P,W,IN}=b;
 b.grab();W.beginCall();
 IN.y=1;b.tick(548);
 const p=W.passage,last=p.stamp,elapsed=p.elapsed;
 assert.ok(last>=1);b.grab();
 assert.equal(p.stamp,last);
 assert.equal(p.resets,1);assert.ok(p.elapsed>elapsed);
 assert.equal(P.state,'sail');
 assert.equal(W.skiff.speed,0);
 const q=circleBell(b);
 assert.equal(q.stage,'won');
});
test('A first lap without a jump rings the bell. Replaying and collecting the three seals improves the same record',()=>{
 const b=standAtPost('bell','2027-08-28',471),{W}=b;
 const postcard=JSON.stringify(W.journal.summit),track=JSON.stringify(W.STAT.track);
 const first=circleBell(b,{jump:false,trim:false});
 assert.equal(first.stage,'won');assert.equal(first.marks,0);
 const time=first.result.time;
 assert.ok(first.result.first&&time>20);
 assert.equal(W.bestCall('bell').wins,1);
 assert.ok(W.beginCall());const second=circleBell(b);
 assert.equal(second.stage,'won');
 assert.equal(second.marks,7);assert.equal(second.result.added,7);
 assert.ok(!second.result.first);
 const c=W.bestCall('bell');
 assert.equal(c.wins,2);assert.equal(c.stars,3);
 assert.equal(c.time,Math.min(second.result.time,time));
 assert.equal(c.seals,7);assert.equal(W.callCount(),1);
 const other=roundTrip(b);
 assert.deepEqual(other.W.bestCall('bell'),c);
 assert.ok(!other.W.passage);assert.equal(other.P.state,'ground');
 assert.ok(W.leaveCall());assert.ok(!W.leaveCall());assert.equal(W.callCount(),1);
 assert.equal(JSON.stringify(W.journal.summit),postcard);
 assert.equal(JSON.stringify(W.STAT.track),track);
});
test('Celebratory bursts only leave a crest after a win and are disabled for competitive laps',()=>{
 const b=standAtPost(),{W,P,IN}=b;
 const race=circleBell(b);assert.ok(race.result);
 W.beginCall();IN.y=1;
 b.tick(148);W.skiff.crest=.41;b.jump();b.tick(246);
 assert.equal(W.skiff.surge,0);
 W.leaveCall();
 const a=W.bellGate(3,0);
 Object.assign(P,{x:a.x,z:a.z,y:-.63,state:'swim',yaw:0,vx:0,vz:0,vy:0});
 b.grab();assert.ok(W.isSailing());
 IN.y=1;b.tick(110);W.skiff.crest=.41;b.jump();assert.ok(W.skiff.crestFlight);
 for(let i=0;i<440&&!W.isSailing();i++)b.tick();
 assert.ok(W.isSailing());assert.ok(W.skiff.surge>2);
 const n=roundTrip(b);
 assert.ok(n.W.skiff.surge>1.2);
 b.tick(360);assert.equal(W.skiff.surge,0);
});
test('Old or corrupted logbook entries cannot create calls at unvisited stations',()=>{
 const b=standAtPost(),{W}=b;
 const fake={wins:30,time:22,seals:7,stars:3};
 const log={...W.journal.sea,chimes:{glass:fake,hush:fake,bell:{...fake,wins:-2},rook:fake}};
 assert.deepEqual(W.copySeaLog(log,1).chimes,{});
 log.chimes.bell=fake;
 assert.deepEqual(W.copySeaLog(log,0).chimes,{});
 assert.deepEqual(W.copySeaLog(log,1).chimes,{bell:fake});
});
