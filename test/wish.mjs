import assert from 'node:assert/strict';
import test from 'node:test';
import {Bot} from './bot.mjs';

const b=new Bot('2026-12-29'),{P:p,W:w,IN:h}=b;
const save=()=>w.packJourney(w.snapshot());
function porch(side=1,x=114.16,z=91.04){
 w.resetRun();w.journal.duels={};
 w.journal.wick={fall:{side,save:2,caught:6,perfect:5}};
 w.STAT.found.push('parcel');w.STAT.delivered.push('parcel');
 w.MAIL.find(m=>m.id==='parcel').openness=1;
 Object.assign(p,{x,y:w.groundAt(x,z),z,max:112.5,stam:112.5,state:'ground'});
 h.grab=0;h.x=0;
}

function launch(side=1){
 porch(side);assert.ok(w.wishReady());
 h.grab=1;w.step();
 assert.equal(w.trip.wish.tick,1);assert.equal(p.state,'air');
}
const at=()=>[p.state,p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.stam,
 w.trip.wish?.tick,w.trip.wish?.omega,w.trip.wish?.angle,w.trip.wish?.lit,
 w.STAT.t,w.STAT.lantern,w.STAT.trackT,w.trip.focus,w.clock];
const weigh=()=>{const q=w.trip.wish;h.x=q?w.wishSide(q):0;w.step();};
const load=data=>assert.ok(w.loadRecord(w.unpackJourney(data)));
test('the lantern is optional and cannot borrow the delivery key, a marked hike or a busy hand',()=>{
 for(const stop of [
    ()=>delete w.journal.wick,()=>w.journal.duels.seal={wins:1},()=>w.trip.kind='postcard',()=>w.trip.kind='daily',
    ()=>w.trip.trial=0,()=>w.STAT.delivered.length=0,()=>w.MAIL[1].openness=.99,()=>p.x+=7,
    ()=>w.trip.focus='falls',()=>p.stam=0,()=>p.match=1,()=>p.tumble=.03,()=>p.stun=1,()=>p.carry={},
    ()=>p.on={},()=>p.burning=1,()=>p.state='air',()=>w.trip.chord={},()=>w.trip.firefly={},()=>w.trip.sling={},
    ()=>w.trip.north={},()=>w.trip.star={},()=>w.trip.cut={},()=>w.trip.stair={},()=>w.trip.wish={}
 ]){
    porch();assert.ok(w.wishReady(),String(stop));stop();assert.equal(w.wishReady(),false,String(stop));
 }
 porch();w.step();assert.ok(!w.trip.wish);
 for(const key of ['use','jump','drop','cast']){
    porch();h.grab=1;h[key]=1;w.step();assert.ok(!w.trip.wish);
 }
});
test('both swings clear the arch and the road at the full pendulum limits, including an off-centre launch',()=>{
 let count=0;
 const check=(v,last,n)=>{
   assert.ok(v.y>=w.groundAt(v.x,v.z)-.016);
   assert.ok(!w.nearSurface(v.x,v.y+.652,v.z,.468));
   assert.ok(!w.nearSurface(v.x,v.y+1.247,v.z,.479));
   assert.ok(Math.hypot(v.x-last.x,v.y-last.y,v.z-last.z)<.34,'tick '+n);
   count++;
 };
 for(let i=-21;i<=21;i++)for(let j=-21;j<=21;j++){
    const x=113.5+i*.25,z=88.6+j*.25;
    if(Math.hypot(x-115,z-88)>=4.1&&Math.hypot(x-111,z-89)>=3.68)continue;
    const q=w.wishNew({x,z,y:w.groundAt(x,z)},1);
    let last=w.wishSpot(q);
    for(let n=1;n<=155;n++){
       const pos=w.wishSpot(q,n);check(pos,last,n);last=pos;
    }
 }
 for(let i=-12;i<=12;i++){
    const q=w.wishNew({x:114,z:91,y:w.groundAt(114,91)},1);
    let last=w.wishSpot(q);
    for(let n=1;n<=w.wishEnd;n++){
       const pos=w.wishSpot(q,n,i*1.139/12);check(pos,last,n);last=pos;
    }
 }
 assert.equal(count,1209*155+25*w.wishEnd);
});
test('three lights require real contact, and missing any or all still lands within reach of the duel',()=>{
 for(const side of [-1,1])for(const mask of [0,1,2,3,4,5,6,7]){
    const events=[];
    w.onWish((e,q)=>{
       events.push(e);
       if(e==='light'){
          const a=w.wishLamp(q,q.next-1);
          assert.ok(Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)<=1.452);
       }
    });
    launch(side);
    while(w.trip.wish){
       const q=w.trip.wish;
       h.x=(mask&1<<q.next?1:-1)*w.wishSide(q);
       w.step();
    }
    assert.deepEqual(events,['rise',...[0,1,2].map(k=>mask&1<<k?'light':'miss'),'land']);
    assert.equal(w.journal.wick.wish,mask);assert.equal(w.nearestGuardian(),1);
    assert.ok(w.STAT.lantern>115&&w.STAT.glide===0&&w.STAT.falls===0);
    assert.ok(w.STAT.track.some(s=>s[3]==='l'));assert.equal(w.trip.focus,'court1');
    assert.deepEqual(w.STAT.delivered,['parcel']);
    const x=p.x,y=p.y,z=p.z;
    load(save());assert.equal(w.journal.wick.wish,mask);
    // Ordinary ground saves wake seven centimetres up to settle on the island.
    assert.deepEqual([p.x,p.y,p.z,p.state],[x,y+.07,z,'air']);
    h.x=0;for(let i=0;i<30;i++)w.step();
    assert.equal(w.nearestGuardian(),1);
 }
 w.onWish(()=>{});
});
test('the stick tape reproduces taut and slack frames, incl. a victory via the map while aloft',()=>{
 for(const side of [-1,1]){
    launch(side);const checkpoints=[];
    while(w.trip.wish){
       const q=w.trip.wish,n=q.tick;
       if(n===536)w.journal.duels.seal={wins:1,best:[22,null,null],perfect:4,clean:true};
       if(n===1||n===536||n%23===0||n===w.wishEnd-1||q.marks.includes(n))
          checkpoints.push([save(),at(),q.tape]);
       weigh();
       if(checkpoints.at(-1)?.[2].length===n)checkpoints.at(-1).push(at());
    }
    for(const [s,a,inputs,before] of checkpoints.reverse()){
       load(s);assert.deepEqual(at(),a);
       assert.equal(w.trip.wish.tape,inputs);weigh();assert.deepEqual(at(),before);
    }
 }
});
test('a jump or a drop on either side leaves the moving lamp on a free glide',()=>{
 for(const n of [1,18,135,381,418,688,981,1152,1268])for(const key of ['jump','drop']){
    launch();while(w.trip.wish.tick<n)weigh();
    const q=w.trip.wish,foot=[p.x,p.y,p.z],marks=w.journal.wick.wish;
    h[key]=1;w.step();assert.equal(w.trip.wish,null);assert.equal(p.state,'glide');
    assert.deepEqual([p.x,p.y,p.z],foot);assert.equal(h[key],0);assert.equal(q.tick,n);
    assert.equal(w.journal.wick.wish,marks);assert.equal(w.trip.focus,'lamp');
    assert.ok(!w.unpackJourney(save()).flight.wish);
 }
});
test('a damaged bridle loses only the ride and cannot write its own position or lights',()=>{
 launch();while(w.trip.wish.tick<671)weigh();
 for(const change of [
    s=>s.flight.wish.from[0]-=16,s=>s.flight.wish.from[1]+=.91,s=>s.flight.wish.from=[0,0],
    s=>s.flight.wish.tape='',s=>s.flight.wish.tape='a'.repeat(w.wishEnd),
    s=>s.flight.wish.tape+='!',s=>s.flight.wish.tape='9'.repeat(28),
    s=>s.flight.wish.tape='p'.repeat(671),s=>s.P.z+=.067,s=>s.P.stam=0,s=>s.P.free=false,
    s=>s.S.delivered=[],s=>s.flight.star={},s=>s.flight.north={},s=>s.flight.sling={},s=>s.flight.stair={},
    s=>s.flight.silk={},s=>s.flight.classRun={},s=>s.P.vx=202,
 ]){
    const raw=structuredClone(w.snapshot());change(raw);
    const o=w.unpackJourney(w.packJourney(raw));assert.ok(o);assert.ok(!o.flight.wish,String(change));
    assert.deepEqual(o.S.found,['parcel']);
 }
 const raw=structuredClone(w.snapshot());
 raw.book.wick.wish=255;raw.flight.wish.lit=7;
 const s=w.unpackJourney(w.packJourney(raw));
 assert.equal(s.book.wick.wish,undefined);assert.equal(s.flight.wish.lit,undefined);
 assert.ok(w.loadRecord(s));assert.equal(w.trip.wish.lit,1);
});
