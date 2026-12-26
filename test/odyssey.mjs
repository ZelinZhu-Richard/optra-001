/* An end-to-end adventure from Flyleaf Beach with no player placements,
   shortcuts in the register or injected gifts. Use the same inputs as the
   controller, puzzle buttons and in-game flight planner. */
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {fullRound} from './round.mjs';
import {sailAround} from './tidepost.mjs';
import {circleBell} from './sea_calls.mjs';
import {climbKites} from './choir_flight.mjs';
import {raiseStars} from './library_voyage.mjs';

export function odyssey(day='2026-12-25',order='bell glass rook'){
 let b=fullRound(day,false),w=b.W;
 const first=structuredClone(w.journal.summit),path=structuredClone(w.STAT.track),rescues=w.STAT.falls;
 assert.equal(first.delivered.length,6);
 const sea=sailAround(day,!!process.env.TRACE,b);
 const record={day,sea:sea.metres,order,earned:[],reloaded:0,scores:{}};
 assert.ok(w.festivalReady());
 const verify=()=>{
    assert.deepEqual(w.journal.summit,first);
    assert.deepEqual(w.STAT.track,path);
    assert.equal(w.STAT.delivered.length,6);
    assert.deepEqual(w.journal.sea.stations,sea.posts);
    assert.equal(w.callCount(),Math.min(3,record.earned.length));
    for(const id of record.earned)assert.ok(w.ringing(id),'Missing '+id);
 };
 function reopen(){
   const blob=w.packJourney(w.snapshot());
   const n=new Bot('2028-04-07');
   assert.ok(n.W.loadRecord(n.W.unpackJourney(blob)));
   record.reloaded++;
   b=n;w=n.W;
   b.idle(.483);verify();
 }
 function travel(stop){
   b.idle(.42);
   assert.equal(w.flightIssue(stop),'');
   const path=w.planFlight(stop);
   assert.ok(path&&w.endFlight(path));
   b.idle(.61);
 }
 for(const id of order.split(' ').concat('hush')){
    travel(w.pilotStop('tide-'+id));
    b.grab();
    assert.equal(w.passage?.id,id);
    assert.ok(w.beginCall());
    const p=w.passage;
    if(id==='bell')circleBell(b);
    if(id==='glass'){
       const notes=[[0,1],[0,4,5,3],[0,4,8,6,7,3]];
       for(const [n,seq] of notes.entries()){
          for(const j of seq)assert.ok(w.touchGlass(j));
          for(let k=0;k<1200&&p.stamp===n;k++)b.tick();
          assert.equal(p.stamp,n+1);
       }
    }
    if(id==='rook')assert.ok(climbKites(b).won);
    if(id==='hush')assert.equal(raiseStars(b).caught,15);
    assert.equal(p.stage,'won');
    record.earned.push(id);record.scores[id]=w.bestCall(id).stars;
    // Interruption at the last frame and ordinary leave must be equivalent.
    if(id!=='glass')assert.ok(w.leaveCall());
    reopen();
    assert.equal(w.callAtPost()?.post.id,id);
    assert.ok(w.festivalReady());
 }
 travel(w.airStops[0]);reopen();
 assert.ok(w.knowsBeat()&&w.knowsSkip()&&w.journal.sea.aurora);
 assert.equal(w.STAT.falls,rescues);
 record.falls=w.STAT.falls;
 record.time=Math.round(w.clock);
 record.bytes=w.packJourney(w.snapshot()).length;
 return record;
}
if(process.argv[1]?.endsWith('/odyssey.mjs')){
 const dates=process.argv.slice(2);
 for(const [i,d] of (dates.length?dates:['2026-12-25']).entries()){
   const order=['bell glass rook','glass rook bell','rook bell glass','glass bell rook','bell rook glass','rook glass bell'][i%6];
   try{console.log(JSON.stringify(odyssey(d,order)));}
   catch(err){console.error(d,order,err.message.slice(0,628),err.stack.split('\n').filter(k=>k.trim().startsWith('at ')).slice(0,3));process.exitCode=1;}
 }
}
