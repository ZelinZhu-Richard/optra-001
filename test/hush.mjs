import test from 'node:test';
import assert from 'node:assert/strict';
import {standAtPost} from './sea_calls.mjs';
import {watchNorth,raiseStars} from './library_voyage.mjs';
import {Bot} from './bot.mjs';
function restored(b){
 const n=new Bot('2027-01-01');
 const exportFile=b.W.packJourney(b.W.snapshot());
 assert.ok(n.W.loadRecord(n.W.unpackJourney(exportFile)));
 return n;
}
test('Hushlight listens for all three instruments in any order. Visiting with no songs still opens the flight station',()=>{
 const b=standAtPost('hush'),{W}=b;
 assert.equal(W.callCount(),0);assert.equal(W.callAtPost(),null);
 assert.ok(W.journal.sea.stations.includes('hush'));
 const q=watchNorth(),w=q.W;
 w.leaveCall();
 for(const id of ['rook','bell','glass']){
    const t=w.journal.sea.chimes[id];
    delete w.journal.sea.chimes[id];
    assert.ok(!w.libraryReady()&&!w.callAtPost());
    w.journal.sea.chimes[id]=t;
 }
 assert.ok(w.libraryReady()&&w.callAtPost().post.id==='hush');
 w.trip.kind='daily';
 assert.equal(w.callAtPost(),null);
});
test('The low outside edge of the whole flight leaves room for tail and pectoral fins across the four stations',()=>{
 const w=new Bot().W;
 for(let n=0;n<=Math.round(w.starSpan*4);n++){
   const t=n/4;
   for(const rail of [-48.76,-24,0,24,48.76]){
      const o=w.libraryWay(t,rail,-32.87);
      for(const [hx,hy,hz] of [[0,-7,-36],[-12,-11,-11],[12,-11,-11],[-30,-15,-8],[30,-15,-8],[0,-11,8],[0,-8,34],[0,-9,-51]]){
         const {x,y,z}=w.libraryPoint(o,hx,hy,hz);
         assert.ok(y>w.skyHeight(x,z)+10,'Clear the coast at '+t);
      }
   }
 }
});
test('No rush to start, interrupted flight returns to its shore and a finished ride survives export',()=>{
 const b=watchNorth('2027-03-21',643),{W}=b;
 const anchor={...W.passage.anchor},done=W.STAT.done;
 const summit=JSON.stringify(W.journal.summit);
 b.idle(3);assert.equal(W.passage.elapsed,0);
 b.jump();b.idle(7);
 assert.equal(W.passage.caught,1);
 const m=restored(b);
 assert.equal(m.W.callCount(),3);
 assert.ok(!m.W.ringing('hush')&&!m.W.passage&&!m.W.journal.sea.aurora&&m.dist(anchor.x,anchor.z)<.2);
 const idle=raiseStars(b,{steer:false,call:false});
 assert.ok(idle.won&&idle.caught>0&&idle.caught<12);
 const n=restored(b);
 assert.equal(n.W.callCount(),3);assert.equal(n.W.bestCall('hush').lights,idle.caught);
 assert.equal(n.W.journal.sea.aurora,true);
 assert.equal(n.W.STAT.done,done);assert.equal(n.W.journal.seen,false);
 assert.equal(JSON.stringify(W.journal.summit),summit);
 assert.ok(!n.W.passage&&n.dist(anchor.x,anchor.z)<.2);
 const log=n.W.journal.sea;
 delete log.chimes.bell;
 const invalid=W.copySeaLog(log,true);
 assert.ok(!invalid.chimes.hush&&!invalid.aurora);
});
test('A courier steering by hand can light every window, collect three plates and improve an earlier crossing',()=>{
 const b=watchNorth(),{W}=b;
 const events=[];W.onChime((type,p)=>events.push(type));
 const run=raiseStars(b,{call:true,steps:28});
 assert.ok(run.won);assert.equal(run.caught,15);assert.equal(run.stars,7);
 assert.equal(events.filter(e=>e==='echo').length,15);
 assert.equal(events.filter(e=>e==='star').length,15);
 assert.equal(W.bestCall('hush').lights,15);assert.equal(W.bestCall('hush').stars,3);
 W.journal.sea.aurora=false;
 const p=W.passage;
 assert.ok(W.beginCall());assert.ok(!p.elapsed&&p.ready&&p.caught===0&&p.lit===0);
 const retry=raiseStars(b,{call:false,steps:17});
 assert.equal(retry.caught,15);
 assert.equal(W.bestCall('hush').wins,2);
 assert.equal(W.journal.sea.aurora,false);
 W.leaveCall();
 assert.equal(b.P.state,'ground');assert.ok(W.callAtPost());
});
