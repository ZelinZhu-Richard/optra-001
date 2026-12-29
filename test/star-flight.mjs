import assert from 'node:assert/strict';
import test from 'node:test';
import {Bot} from './bot.mjs';
import {starBridge,starLand,starDoor,starPilot} from './star-route.mjs';

const b=new Bot('2026-12-29'),{W:w,IN:h,P:p}=b;
const save=()=>JSON.parse(JSON.stringify(w.snapshot()));
const courier=()=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.stam,p.state,p.matches,w.clock];
const key=()=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.stam,p.state,p.matches,w.trip.star?.tick];
starBridge(b);b.tick(27);
const kite=save();
const fromKite=()=>{
 assert.ok(w.loadRecord(kite));
 assert.ok(w.starCatch());
};
const lift=()=>{
 fromKite();h.grab=1;b.tick();assert.equal(w.trip.star.tick,1);
};
test('three kites and a free hawk leave a choice at the same moving eye',()=>{
 for(const [name,change] of [
    ['missing wing',()=>{delete w.journal.duels.kite;}],
    ['unlit',()=>{w.lineRide.lit=false;}],['no current',()=>{w.journal.silk=0;}],
    ['trial',()=>{w.trip.trial=0;}],['postcard',()=>{w.trip.kind='postcard';w.trip.silk=true;}],
    ['daily',()=>{w.trip.kind='daily';}],['another run',()=>{w.lineRide.id=5;}],
    ['different kite',()=>{w.lineRide.id=1;}],['burning',()=>{p.burning=.1;}],
    ['landing',()=>{p.state='ground';}],['ability busy',()=>{w.trip.chord={};}]
 ]){
    fromKite();change();assert.ok(!w.starCatch(),name);
 }
 fromKite();
 const old=save();assert.equal(old.flight.star,undefined);
 assert.equal(old.book.wick?.coast,undefined);
 h.grab=h.jump=1;b.tick();assert.equal(p.state,'glide');assert.ok(!w.trip.star);
 fromKite();h.drop=h.grab=1;b.tick();assert.equal(p.state,'air');assert.ok(!w.trip.star&&!w.onSilkLine());
 lift();assert.equal(w.clock,kite.clock+w.STEP);assert.ok(!w.onSilkLine());
 assert.ok(!w.canUseSilk()&&!w.solarSafe()&&!w.facingTransit()&&!w.canFan());
 assert.equal(w.trip.star.beat,-144,'the boarding press does not also cut');
});
test('an early or late strike has to meet the actual cord and gold needs a close beat',()=>{
 const pilot=(age,slip=0)=>{
    const q=w.starNew(p),at=w.starLights[0].at;
    q.lane=slip;
    for(let i=1;i<=at+w.starLate;i++)w.starStick(q,0,i===at-age);
    return q;
 };
 for(const age of [-12,-11,0,23,24,68,69]){
    const a=pilot(age);
    const ready=age<=68&&age>=-11;
    assert.equal(a.lit,+ready);assert.equal(a.gold,+(ready&&age<=23));
    assert.equal(a.marks[0].grade,!ready?0:age<=23?2:1);
    assert.equal(a.marks[0].wide,false);
 }
 for(const d of [-1,1]){
    assert.equal(pilot(8,1.183*d).gold,1);
    assert.equal(pilot(8,1.185*d).gold,0);
    assert.equal(pilot(8,2.71*d).lit,1);
    assert.ok(pilot(8,2.711*d).marks[0].wide);
 }
 const a=w.starNew(p);a.tick=178;
 w.starStick(a,.51,true);assert.equal(a.beat,179);
 for(let i=0;i<95;i++){w.starStick(a,0,true);assert.equal(a.beat,179);}
 w.starStick(a,0,true);assert.equal(a.beat,275);
});
test('jump or let go returns the current point and momentum to the original glider without awarding the crossing',()=>{
 for(const age of [1,278,461,856,1200,2055])for(const button of ['jump','drop']){
    lift();b.tick(age-1);
    const before=courier();
    h[button]=h.grab=1;b.tick();
    assert.equal(w.trip.star,null);
    assert.equal(p.state,'glide');
    assert.deepEqual([p.x,p.y,p.z,p.vx,p.vy,p.vz],[...before.slice(0,4),Math.max(-9,before[4]),before[5]]);
    assert.equal(before[7],p.stam);assert.equal(w.journal.wick?.coast,undefined);
    assert.equal(h.jump|h.drop|h.grab,0);
    assert.equal(save().flight.star,undefined);
 }
});
test('a mid-slice archive rebuilds each steering sample and contact and preserves the next velocity',()=>{
 lift();let checked=0;
 while(w.trip.star){
    const q=w.trip.star;
    starPilot(b);
    if([1,177,423,438,439,460,512,874,1050,1439,1755,2100,2137].includes(q.tick)){
       const before=courier(),old=structuredClone(q),copy=w.unpackJourney(w.packJourney(w.snapshot()));
       b.tick();const next=key();
       assert.ok(w.loadRecord(copy));assert.deepEqual(courier(),before);assert.deepEqual(w.trip.star,old);
       starPilot(b);b.tick();assert.deepEqual(key(),next);checked++;
    }else b.tick();
 }
 assert.equal(checked,13);
 assert.deepEqual(w.journal.wick.coast,{flights:1,lit:15,gold:15,best:4});
 b.idle(1.52);
 const after=save();assert.equal(after.flight.star,undefined);
 assert.ok(w.loadRecord(after));assert.deepEqual(w.journal.wick.coast,after.book.wick.coast);
});
test('bad or stale wings recover on land without losing the original guardian or granting lights',()=>{
 lift();b.tick(905);const good=save();
 for(const change of [
   s=>s.flight.star.tape+='?',s=>s.flight.star.tape='',
   s=>s.flight.star.tape='A'.repeat(w.starEnd),s=>s.flight.star.tape=30,
   s=>s.flight.star.launch[2]=null,s=>s.flight.star.launch[4]=99,s=>s.flight.star.launch[3]+=55,
   s=>s.flight.star.launch.push(2),s=>s.flight.star.launch=null,
   s=>s.P.x+=2,s=>s.P.free=false,s=>s.book.silk=6,s=>s.flight.silk=kite.flight.silk
 ]){
    const raw=structuredClone(good);
    change(raw);assert.ok(w.loadRecord(raw));
    assert.ok(!w.trip.star&&w.journal.duels.kite);
    assert.equal(w.journal.wick?.coast,undefined);
    assert.ok(p.y>=w.groundAt(p.x,p.z));
 }
 for(const light of [{flights:1,lit:3,gold:8,best:2},{flights:1,lit:2,gold:0,best:3},{flights:0,lit:1,gold:0,best:1}]){
    const raw=structuredClone(kite);raw.book.wick={coast:light};
    assert.ok(w.loadRecord(raw));assert.equal(w.journal.wick?.coast,undefined);
 }
});
test('an idle flight still reaches Carmine, pays no lamps and records real flight distance',()=>{
 lift();
 const start=w.STAT.glide,focus=w.trip.focus;
 b.idle(19.1);
 assert.equal(w.nearestGuardian(),1);assert.equal(w.trip.focus,focus);
 assert.ok(w.STAT.glide>298+start);
 assert.deepEqual(w.journal.wick.coast,{flights:1,lit:0,gold:0,best:0});
});
test('from Flyleaf to the lantern maker with Quillcut and all three matches, including a prize on a second day',()=>{
 const route=new Bot('2027-02-11');
 const {ride}=starLand(route,{delay:61,fast:true,late:97,offset:8});
 assert.equal(ride.gold,15);starDoor(route);
 const next=new Bot('2027-02-12').W;
 assert.ok(next.loadRecord(next.unpackJourney(route.W.packJourney(route.W.snapshot()))));
 assert.equal(next.journal.wick.coast.gold,15);
 assert.ok(next.STAT.delivered.includes('parcel'));
});
