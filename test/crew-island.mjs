import {test} from 'node:test';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
import assert from 'node:assert/strict';
const C=crewBoot(),W=boot('2026-12-25',C),K=C.CREW_KEY;
function land(x=0,z=187,lead=0,won=16383){
 const p=W.journal.carbon;
 Object.assign(p,{visited:true,lead,won});
 Object.assign(W.P,{x,y:W.groundAt(x,z),z,yaw:0});
 const q=C.crewCarbonBegin(W.quirePaper(true),C.crewReadRecord(),p,W.P,{quiet:true});
 W.quireLink(q);
 return q;
}
const at=a=>[a.x,a.y,a.z];
function reset(){W.resetRun();Object.assign(W.journal.carbon,W.readCarbonLedger());}
test('A party ascent logs each step on the island route, retains the old letters and saves dry ground mid-climb',()=>{
 reset();
 W.STAT.found.push('thicket','parcel');
 W.STAT.delivered.push('thicket');
 W.P.max+=25;W.P.stam=W.P.max;
 const q=land(0,64,1);
 assert.equal(q.field.paper.reserve,1.25);
 while(q.t<900||!C.crewLead(q).climb){
    C.crewSeriesStep(q,{held:K.jump,y:1});
    assert(q.t<2400);
 }
 assert.deepEqual(at(W.P),at(C.crewLead(q)));
 assert(Math.abs(W.clock-q.t/120)<1e-7);
 assert.equal(W.STAT.t,W.clock);
 assert(W.STAT.climb>8&&W.STAT.track.some(r=>r[3]==='c'));
 const qtime=q.real;
 C.crewCarbonSave(q);
 C.crewCarbonSave(q);
 const s=W.snapshot();
 assert.equal(s.P.state,'ground');
 assert(W.quireLanding(s.P));
 assert.notDeepEqual(at(s.P),at(W.P));
 assert(Math.abs(W.P.y-s.P.y)<35);
 const packed=W.packJourney(s,q.book),clean=W.unpackJourney(packed);
 assert(W.validRecord(clean));
 assert(W.loadRecord(clean));
 assert(W.journal.carbon.active);
 assert.equal(W.journal.carbon.time,qtime);
 assert.equal(W.journal.carbon.lead,1);
 assert.deepEqual(W.STAT.found,['thicket','parcel']);
 assert.deepEqual(W.STAT.delivered,['thicket']);
 assert.equal(W.P.max,125);
 // The island drops the player seven centimetres onto a recovered floor.
 assert.deepEqual(at(W.P),[s.P.x,s.P.y+.07,s.P.z]);
});
test('Match run heats the original grass grid and a second courier skates through to extinguish it',()=>{
 reset();
 const x=132,z=75,id=W.cellOf(x,z);
 let q=land(x,z);
 assert.equal(W.cFire[id],0);
 for(let i=0;i<229;i++)C.crewSeriesStep(q,{tap:i?0:K.ride,y:i<65?1:0});
 assert(W.cFire[id]>.4);
 assert(W.scorched[id]);
 assert(!W.quireLanding({x,z,y:W.groundAt(x,z)}));
 W.quireLeave(q);
 q=land(x,z,2);
 for(let i=0;i<26;i++)C.crewSeriesStep(q,{tap:i?0:K.ride});
 assert.equal(W.cFire[id],0);
 assert(W.cWet[id]>.6);
 assert(W.scorched[id]);
 W.quireLeave(q);
});
test('On the beach the same courier can join, switch, clear a watch, dismiss and resume on foot',()=>{
 reset();
 assert.equal(W.quireStopReason(),'');
 W.P.match=1;
 assert(W.quireStopReason());
 W.P.match=0;
 const q=land(0,187,0,0);
 for(let i=0;i<2000&&!q.carbon.dialog;i++)C.crewSeriesStep(q,{y:i<230?1:0,held:K.cut,tap:i===408?K.miri:0});
 assert.equal(q.carbon.dialog?.kind,'first');
 assert.equal(q.carbon.ledger.won,1);
 assert.equal(q.carbon.ink,100);
 const a=C.crewLead(q),where=at(a);
 assert.equal(a.slot,2);
 assert(W.quireLanding(a));
 C.crewCarbonSave(q,false);
 assert(W.quireLeave(q));
 assert.equal(W.journal.carbon.active,false);
 assert.deepEqual(at(W.P),where);
 const old=W.clock;
 W.advance(.025);
 assert(W.clock>old);
 assert(W.journal.carbon.visited);
 assert(W.validRecord(W.snapshot()));
});
test('Pre-fleet records, malformed progress, and overlapping transit flags recover deterministically',()=>{
 reset();
 const s=structuredClone(W.snapshot());
 delete s.book.carbon;
 assert(W.loadRecord(s));assert.deepEqual(W.journal.carbon,W.readCarbonLedger());
 s.book.carbon={visited:true,active:true,won:8194,dawn:true,lead:44,path:-4,slots:[96,-2,Infinity,101],team:132,strokes:'40'};
 assert(W.loadRecord(s));
 const p=W.journal.carbon;
 assert.equal(p.won,2);assert.equal(p.dawn,false);
 assert.equal(p.lead,0);assert.equal(p.team,0);
 assert.deepEqual(p.slots,[96,0,0,0]);assert.equal(p.strokes,0);
 assert(p.active);
 s.book.ferry={trips:1,away:true};assert(W.loadRecord(s));
 assert(!W.journal.carbon.active&&W.journal.ferry.away);
 const large=W.readCarbonLedger({visited:true,won:1e12});
 assert.equal(large.won,0);
});

test('The Fleet and Marigold appear on the same map and remember independent destinations',()=>{
 reset();
 for(const [id,at] of [['carbon',W.carbonSignal],['bellwater',W.passengerBell]]){
    const p=W.mapGoal(id);
    assert.equal(p,W.placeById(id));
    assert.deepEqual([p.x,p.y,p.z],[at.x,at.y,at.z]);
    W.trip.focus=id;
    const save=structuredClone(W.snapshot());
    assert(W.validRecord(save));
    W.trip.focus='lamp';
    assert(W.loadRecord(save));assert.equal(W.trip.focus,id);
 }
});
