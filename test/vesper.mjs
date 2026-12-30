import assert from 'node:assert/strict';
import test from 'node:test';
import {flyleaf,postmarks} from './vesper-route.mjs';

const w=flyleaf(),{P,IN,trip,STAT}=w;
const save=()=>JSON.parse(JSON.stringify(w.snapshot()));
const blank=save(),restart=()=>{assert.ok(w.loadRecord(blank));w.onHawk(()=>{});};
const tick=n=>{for(let i=0;i<n;i++)w.step();};

test('a rescued Vesper needs open ground, spare grip and an empty saddle',()=>{
 for(const [name,change] of [
    ['missing rescue',()=>delete w.journal.duels.kite],
    ['daily',()=>trip.kind='daily'],['course',()=>trip.trial=0],
    ['hanging',()=>P.state='hang'],['glide',()=>P.state='glide'],
    ['cargo',()=>P.carry={}],['on a flower',()=>P.on={}],
    ['match',()=>P.match=1],['fire',()=>P.burning=.25],
    ['tired',()=>P.tired=true],['stamina',()=>P.stam=4],['tumble',()=>P.tumble=1],
    ['old flight',()=>trip.star={}],['Mora',()=>trip.high={roam:{}}],
    ['noon',()=>trip.noon={}],['bow',()=>trip.road={held:true}],
    ['sling',()=>trip.sling={}],['letter',()=>trip.high={reading:0}],
    ['out at sea',()=>P.z=236]
 ]){
    restart();change();
    assert.ok(w.hawkRefusal(),name);
    const before={...P};
    assert.equal(w.hawkLaunch(),false,name);
    assert.deepEqual(P,before,name);
    assert.ok(!trip.hawk,name);
 }
 restart();assert.ok(w.hawkLaunch());assert.equal(w.hawkLaunch(),false);
 w.resetRun();assert.equal(trip.hawk,null);
});

test('a map pin faces the correct page or the house, without taking it out of the bag',()=>{
 for(let i=0;i<6;i++)for(const found of [true,false]){
    restart();
    const m=w.MAIL[i];trip.focus=m.id;
    if(found)STAT.found.push(m.id);
    assert.ok(w.hawkLaunch());assert.equal(trip.hawk.to,i);
    assert.equal(w.hawkTarget(i),found?m:w.postBoxFor(m.id));
    assert.ok(Math.abs(w.hawkBearing(w.hawkTarget(i)))<1e-6);
    IN.grab=1;w.step();assert.equal(trip.hawk.to,(i+1)%6);
    assert.equal(trip.focus,m.id);
    assert.equal(STAT.found.length,+found);assert.equal(STAT.delivered.length,0);
 }
});

test('the route follows six addresses with left and right alone and leaves all their puzzles intact',()=>{
 for(const day of ['2026-12-25','2026-12-29']){
    const a=flyleaf(day),events=[],marks=[];
    a.onHawk((event,q)=>{events.push(event);if(event==='centre'||event==='open')marks.push(q.last);});
    const q=postmarks(a,q=>{
       assert.ok(a.P.y>=a.waterAt(a.P.x,a.P.z)-.02);
       assert.ok(a.P.y>=a.groundAt(a.P.x,a.P.z)-.031);
       assert.ok(Math.hypot(a.P.x,a.P.z)<221.01);
       assert.ok(q.marks.length<=7);
    });
    assert.deepEqual(marks.slice(0,6).sort(),[0,1,2,3,4,5]);assert.equal(marks[6],6);
    assert.equal(q.gold,127);assert.equal(events.filter(s=>s==='open').length,1);
    assert.equal(a.STAT.falls,0);assert.equal(a.STAT.done,0);
    assert.equal(a.STAT.found.length,0);assert.equal(a.STAT.delivered.length,0);
    assert.equal(a.P.matches,3);assert.equal(a.P.stam,100);
    assert.ok(a.STAT.track.length>70&&a.STAT.glide>600);
    assert.ok(a.postBoxFor('parcel').held);assert.ok(!a.ROPES[0].cut);
    a.IN.grab=1;a.step();assert.equal(q.lit,127);
    for(let j=0;j<927;j++)a.step();
    a.IN.grab=1;a.step();assert.equal(q.lit,0);assert.equal(q.gold,0);assert.deepEqual(q.marks,[]);
 }
});

test('an early wingbeat is buffered once, aiming elsewhere still allows a seal directly under the bird',()=>{
 const first=()=>{
    restart();assert.ok(w.hawkLaunch());const q=trip.hawk;
    while(q.inside<0&&q.tick<1800)w.step();
    assert.equal(q.inside,0);return q.tick;
 };
 // A beat changes horizontal speed. The two adjacent attempts at
 // ticks 832 and 833 both reach the thicket at tick 877 in this wind.
 const plain=first();
 for(const [open,offset,expect] of [[877,-45,0],[877,-44,1],[plain,0,1],[plain,12,1]]){
    restart();w.hawkLaunch();const q=trip.hawk;
    tick(open-81);IN.grab=1;w.step();assert.notEqual(q.to,0);
    tick(open+offset-1-q.tick);IN.jump=1;w.step();
    if(q.tick<open)tick(open-q.tick);
    if(offset<0)assert.equal(expect?q.at:q.tick,open);
    assert.equal(q.lit,expect,String(offset));
    IN.jump=1;w.step();assert.equal(q.lit,1);
    tick(94);IN.jump=1;w.step();assert.equal(q.marks.length,1);
 }
});

test('a dive, a bank and a wingbeat have independent effects and a fixed-step replay',()=>{
 const run=(x,y,beat=false,sprint=false)=>{
    restart();w.hawkLaunch();IN.y=1;tick(481);
    IN.x=x;IN.y=y;IN.jump=+beat;IN.sprint=sprint;
    tick(76);
    return [P.x,P.y,P.z,P.yaw,P.vx,P.vy,P.vz,P.speed];
 };
 const plain=run(0,0);
 assert.deepEqual(run(1,0,true),run(1,0,true));
 assert.ok(run(1,0)[3]<plain[3]&&run(-1,0)[3]>plain[3]);
 assert.ok(run(0,1)[1]>plain[1]&&run(0,-1)[1]<plain[1]);
 assert.ok(run(0,-1)[7]>plain[7]&&run(0,0,false,true)[7]>plain[7]);
 assert.ok(run(0,0,true)[1]>plain[1]);
});

test('a diver at the lip of Vellum Falls banks back out through the clear channel',()=>{
 restart();w.hawkLaunch();tick(244);
 Object.assign(P,{x:97.24,y:51.48,z:-47.601,yaw:8.41,vx:.442,vy:-7.35,vz:-.39,speed:.59});
 IN.y=-1;
 tick(87);assert.ok(P.z< -48.11);assert.ok(P.speed>1);
 assert.ok(P.y>w.waterAt(P.x,P.z));assert.equal(STAT.falls,0);
});

test('letting go keeps the position and opens a letter, also in the existing version two save and archive',()=>{
 for(const n of [180,410,750,1141,1523]){
    restart();assert.ok(w.hawkLaunch());tick(n);
    const q=trip.hawk,before=save();
    assert.ok(w.validRecord(before));assert.equal(before.v,2);
    assert.deepEqual(Object.keys(before.flight),Object.keys(blank.flight));
    assert.ok(!('hawk' in before.flight));assert.equal(before.P.state,'glide');
    assert.equal(trip.hawk,q);assert.equal(P.state,'air');
    IN.drop=IN.grab=IN.jump=IN.use=IN.roll=IN.mora=IN.wing=1;w.step();
    const props=p=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.state,p.stam,p.matches];
    assert.deepEqual(props(P),props(before.P));
    assert.equal(P.state,'glide');assert.equal(trip.hawk,null);
    for(const k of ['drop','grab','jump','use','roll','mora','wing'])assert.equal(IN[k],0);
    assert.ok(w.loadRecord(w.recordCopy(before)));
    assert.equal(trip.hawk,null);assert.deepEqual(props(P),props(before.P));
 }
});

test('a drop on a fresh stamp offers the real puzzle and honours a custom map pin',()=>{
 for(const [pin,focus] of [['lamp','thicket'],['mark','mark']]){
    restart();trip.focus=pin;w.hawkLaunch();const q=trip.hawk;
    while(q.inside<0&&q.tick<1810)w.step();
    IN.jump=1;w.step();assert.equal(q.last,0);
    IN.drop=1;w.step();assert.equal(trip.focus,focus);assert.equal(P.state,'glide');
    assert.deepEqual(STAT.found,[]);
 }
});

test('the direct dive, rescue and free flight meet at the same patch of sand',()=>{
 for(const side of [-1,1])for(const roll of [0,w.slingSilver]){
    w.resetRun();w.freshJournal();w.journal.wick={fall:{side,save:2,caught:6,perfect:6}};
    w.journal.duels={};
    assert.ok(w.slingStart(true));
    for(let i=0;i<w.slingSpan;i++){IN.jump=+(i+1===roll);w.step();}
    assert.equal(w.nearestGuardian(),0);
    assert.equal(w.hawkLaunch(),false);
    const d=w.newDuel(0,1);
    d.outcome='won';d.b.hp=0;d.real=62;
    assert.ok(w.recordDuel(d)?.first);
    const position=[P.x,P.y,P.z];
    assert.ok(w.hawkLaunch());assert.deepEqual([P.x,P.y,P.z],position);
    tick(240);
    assert.equal(STAT.struck,0);assert.equal(STAT.falls,0);
    assert.equal(w.journal.wick.fall.side,side);
    assert.ok(P.y>position[1]+7);assert.ok(w.trip.hawk);
    assert.equal(w.feathersLeft(),1);
 }
});
