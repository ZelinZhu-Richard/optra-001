import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {perch,postRelay,rescue} from './wing-relay-route.mjs';
import {rookPost} from './rook-v1.mjs';

const w=boot('2027-03-22');
const {paperBird:bird,P,IN,unsent,trip}=w;
const wait=ticks=>{for(let j=0;j<ticks;j++)w.step();};
function fresh(){
 assert.ok(w.flyWingbeat());
 assert.ok(w.atHelm());
 IN.gust=1;w.step();
 assert.ok(bird.flight.relay&&bird.flight.walk);
 assert.equal(P.state,'glide');
 return bird.flight.relay;
}
function near(r,tolerance){
 for(let i=0;i<4000;i++){
    if(!r.rest&&r.dist<tolerance)return;
    if(!r.rest&&r.rise>12.5&&r.gap<19)IN.jump=1;
    w.step();
 }
 assert.fail('lost the ribbon');
}
function clearance(r,precision=false){
 const points=[];
 for(let j=0;j<3;j++){
    near(r,precision?5.9:12.5);
    points.push(r.time);IN[j%2?'grab':'jump']=1;w.step();
    assert.equal(r.n,j+1);
 }
 for(let j=0;j<2000&&!r.home;j++)w.step();
 assert.ok(r.home);assert.ok(w.stoodOnSheet());
 assert.ok(unsent.race&&unsent.race.trace);
 return points;
}

test('The optional leap never takes the helm, a normal beat or a walk away',()=>{
 w.flyWingbeat();wait(10);
 IN.jump=1;wait(41);
 assert.ok(w.atHelm()&&bird.flight.beats===1);
 IN.grab=1;wait(84);
 assert.ok(bird.flight.walk&&!w.launchWingRelay());
 IN.drop=1;wait(56);assert.ok(w.atHelm());
 assert.ok(w.launchWingRelay());
 assert.ok(!w.launchWingRelay()&&!w.followSwifts());
 IN.drop=1;wait(48);
 assert.ok(w.atHelm()&&!bird.flight.relay&&w.stoodOnSheet());
 assert.equal(trip.beat,0);
 IN.drop=1;wait(31);assert.equal(bird.flight,null);
 assert.ok(!w.launchWingRelay());
});
test('An idle courier cannot rescue a swift, earn a star or run out of room',()=>{
 const r=fresh();wait(120*95);
 assert.equal(r.n,0);assert.equal(r.beats,0);assert.equal(unsent.race,null);
 assert.ok(r.trace.stride===30);
 assert.ok(w.readWingTrace(r.trace,r.time,0));
 assert.ok(Math.hypot(r.a,r.d)<95&&P.y>90&&P.stam===P.max);
});
test('Three well-timed presses release three birds and the glider settles on the moving breast',()=>{
 const r=fresh(),start={...bird.flight},flags=w.replyRecord();
 clearance(r);
 assert.equal(r.beats,3);assert.equal(r.rank,2);assert.ok(r.time<32);
 assert.ok(Math.hypot(start.x-bird.flight.x,start.z-bird.flight.z)>100);
 assert.equal(w.stoodOnSheet().p.name,'breast');
 assert.equal(bird.flight.beats,0);
 assert.deepEqual(w.replyRecord(),flags);
 assert.ok(!w.showWingTrace(r));
 wait(604);
 assert.ok(w.atHelm()&&w.stoodOnSheet()&&unsent.race.pennant);
 assert.ok(w.launchWingRelay());const next=bird.flight.relay;
 assert.equal(w.showWingTrace(next),unsent.race.trace);
 clearance(next,true);
 assert.equal(next.centres,3);assert.equal(unsent.race.rank,3);
 assert.ok(unsent.race.best<next.time,'the best time must not be replaced by a slower three-star run');
 assert.ok(w.splitFlight(next).includes('behind'));
});
test('Camera-relative manual steering, a dive and the same beat earn a full score without guidance',()=>{
 const r=fresh();
 IN.use=1;w.step();assert.ok(!r.guide);
 let peak=0;
 for(let j=0;j<120*72&&!r.home;j++){
    IN.cam=P.yaw;IN.y=r.gap>=3?1:0;
    IN.sprint=r.rise< -8;
    if(j%6===0&&!r.rest&&r.n<3&&(r.dist<=6||r.rise>12&&r.gap<16))IN.jump=1;
    w.step();peak=Math.max(peak,P.dive);
 }
 assert.ok(peak>.9&&r.home&&r.n===3);assert.equal(r.rank,3);
});
test('A deliberate miss recovers with no reset and a queued beat fires only once',()=>{
 const r=fresh();
 wait(212);IN.jump=1;wait(6);
 assert.ok(r.queue&&r.rest);wait(62);
 assert.equal(r.beats,1);assert.equal(r.n,0);assert.equal(r.queue,0);
 clearance(r);
 assert.equal(r.n,3);assert.ok(r.beats>3&&r.home);
});
test('A bad saved pose returns to the helm and a malformed racing line does not spoil a valid flight',()=>{
 const {w:j}=perch('2027-08-09');
 assert.ok(j.launchWingRelay());for(let i=0;i<247;i++)j.step();
 const s=j.snapshot();
 for(const bad of [{h:Infinity},{n:-1},{d:980},{rest:5},{va:NaN},{guide:15},{n:1,beats:0},{time:'2'},{glow:2}]){
    const entry=structuredClone(s.heron);Object.assign(entry.fly.relay,bad);
    assert.ok(!j.readHeronRecord(entry,true).fly.relay);
 }
 const broken=structuredClone(s);broken.heron.fly.relay.trace={path:[4,5],stride:0};
 assert.ok(j.loadRecord(broken));assert.equal(j.P.state,'glide');
 assert.equal(j.paperBird.flight.relay.trace,null);
 s.heron.fly.relay.a=-364;
 assert.ok(j.loadRecord(s));assert.ok(j.atHelm());
 assert.ok(j.stoodOnSheet());
});
test('The real V1 Rookery courier can arrive, reload during the rescue and return to the same island with Upstroke',()=>{
 assert.ok(w.loadRecord(w.unpackJourney(rookPost)));
 wait(36);
 assert.ok(w.knowsBeat());
 const old={x:P.x,y:P.y,z:P.z,track:structuredClone(w.STAT.track),rook:w.bestCall('rook')};
 assert.ok(w.borrowFlight());
 w.shiftHeron({tail:1,port:1,starboard:1,neck:1});
 w.standAtFinch('heart');Object.assign(w.unsent,{mask:7,solved:true});
 assert.ok(w.leavePerch()&&w.skipWingRise()&&w.launchWingRelay());
 near(bird.flight.relay,6);IN.grab=1;wait(37);
 postRelay(w);assert.equal(bird.flight.relay.n,1);
 const r=bird.flight.relay;
 near(r,10);IN.jump=1;wait(42);near(r,10);IN.grab=1;wait(24);
 postRelay(w);wait(1600);assert.ok(w.atHelm()&&unsent.race);
 unsent.race.echo=unsent.race.pennant=false;postRelay(w);
 assert.ok(w.closeFinch());postRelay(w);assert.ok(w.knowsBeat());
 assert.ok(!unsent.race.echo&&!unsent.race.pennant);
 assert.deepEqual(w.STAT.track,old.track);assert.deepEqual(w.bestCall('rook'),old.rook);
 assert.ok(Math.hypot(old.x-P.x,old.z-P.z,old.y-P.y)<.11);
 assert.ok(w.flyWingbeat());assert.ok(!unsent.race);
});
test('A complete packet contains only three splits and bounded motion, never game progress',()=>{
 const r=fresh();clearance(r,true);
 const own=unsent.race,bytes=w.wingPrintPack(own.best,own.trace);
 assert.ok(bytes.length<=4340&&bytes.length>100);
 const record=w.readPressTape(bytes).wing;
 assert.deepEqual(Object.keys(record).sort(),['best','echo','trace']);
 assert.deepEqual(record.trace,own.trace);
 assert.ok(Math.abs(own.best-record.best)<1e-6);
 for(const h of [0,1,2,3,6,9,17,18,bytes.length-4,bytes.length-1])assert.ok(!w.wingPrintRead(bytes.subarray(0,h)));
 for(const j of [0,1,2,3,4,8,12,16,20,21,26,bytes.length-4]){
    const b=bytes.slice();b[j]^=127;
    assert.equal(w.wingPrintRead(b),null,'offset '+j);
 }
 fresh();unsent.rival=record;assert.equal(w.relayOpponent(),record);
 assert.equal(unsent.race,null);assert.ok(!w.heronRecord().rival);
 clearance(bird.flight.relay);
 assert.ok(unsent.race.best<record.best);
 assert.equal(w.relayOpponent(),record);assert.ok(!w.heronRecord().rival);
 w.flyWingbeat();assert.ok(!unsent.rival&&!unsent.race);
});
test('Storage remains bounded for an hour and keeps the split markers as the line thins',()=>{
 const g=w.newWingTrace(),r={trace:g,time:0,a:0,d:0,h:4};
 for(let i=0;i<=3600*120;i+=15){
    r.time=i/120;r.d=6*Math.sin(r.time);
    w.stitchWingTrace(r);
    if([300,900,2880].includes(i))g.splits.push(i);
 }
 assert.ok(w.readWingTrace(g,3600,3));
 assert.ok(g.path.length<=2160&&g.stride>15);
 assert.deepEqual(g.splits,[300,900,2880]);
 assert.ok(w.tracePlace(g,3578).d<=6);
 assert.ok(!w.readWingTrace(g,Infinity,3));
});
for(let i=1;i<=3;i++){
 const day='2027-0'+(i*3)+'-15';
 test('Three-star weather circuit with four midair saves · '+day,()=>{
    assert.equal(rescue(day,17*i,true).rank,3);
 });
}
