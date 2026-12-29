import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {stairPost,stairPilot} from './stair-route.mjs';

const b=new Bot('2026-12-29'),{W:w,P:p,IN:h}=b;
stairPost(b,-1);
const copy=structuredClone;
const save=()=>w.unpackJourney(w.packJourney(w.snapshot()));
const beach=save();
function stand(){
 assert.ok(w.loadRecord(copy(beach)));b.idle(.415);
 assert.ok(w.stairReady());
}
function take(){
 stand();h.grab=1;b.tick();
 const q=w.trip.stair;
 assert.ok(q);assert.equal(q.tick,1);return q;
}
function same(){
 const q=copy(w.trip.stair),a=save();
 const spot=()=>[p.x,p.y,p.z,p.yaw,p.vx,p.vy,p.vz,p.stam,w.clock,w.STAT.t];
 const from=spot();
 h.grab=h.jump=h.slash=h.drop=1;
 assert.deepEqual(a.flight.stair,q);
 assert.ok(w.loadRecord(a));assert.deepEqual(w.trip.stair,q);
 assert.deepEqual(spot(),from);
 assert.equal(h.grab|h.jump|h.slash|h.drop,0);
}
test('the shrine, missing words, unsafe launches and hands in use retain priority',()=>{
 for(const send of [()=>{delete w.journal.duels.wyrm;},()=>{w.journal.wick.north.lit=62;},
    ()=>p.carry={},()=>p.on={},()=>p.burning=1,()=>p.match=1,()=>p.tired=true,
    ()=>p.stam=0,()=>p.state='air',()=>p.stun=1,()=>p.fade=1,()=>w.trip.trial=1,
    ()=>w.trip.star={},()=>w.trip.north={},()=>w.trip.sling={},()=>p.z+=4]){
    stand();send();assert.equal(w.stairReady(),false);
 }
 stand();
 const post=w.guardiansHome[2];assert.ok(b.go(post.x,post.z,{tol:1.18,time:5}));b.idle(.22);
 assert.equal(w.nearestGuardian(),2);assert.ok(!w.stairReady());
});
test('a dropped climb immediately returns the ordinary wing, including during a recovery',()=>{
 for(const k of [1,72,159,346,747,2027,3082]){
    take();b.idle(0);
    for(let j=1;j<k;j++){
       const q=w.trip.stair;
       if(k===747)h.y=1;
       else stairPilot(w,q);
       b.tick();
    }
    same();
    if(k===747)assert.ok(w.trip.stair.slip);
    h.drop=h.jump=h.slash=h.grab=1;b.tick();
    assert.equal(w.trip.stair,null);
    assert.equal(p.state,'glide');assert.equal(h.grab|h.jump|h.drop|h.slash,0);
    assert.ok(!w.journal.wick.stair);assert.ok(!save().flight.stair);
 }
});
test('every tear offers a second try, then a bridge. Stop and inspect it without advancing',()=>{
 take();
 let fallen=0,back=0;
 w.onStair((n,q)=>{if(n==='fall')fallen++;if(n==='back')back++;});
 const seen=new Set();
 while(w.trip.stair){
    const q=w.trip.stair;
    assert.ok(q.tick<25300);
    if(q.slip===134||q.slip===1||q.slip===w.stairRescue-1)same();
    if(q.tries===2&&!q.slip&&!seen.has(q.next)){
       seen.add(q.next);
       b.idle(2.7);same();
       assert.equal(w.stairCrack(w.trip.stair).bridge,true);
       assert.equal(w.trip.stair.next,q.next);
    }
    h.y=1;b.tick();
 }
 assert.equal(fallen,12);assert.equal(back,12);assert.equal(seen.size,6);
 assert.equal(w.journal.wick.stair.clean,0);
 assert.deepEqual(save().book.wick.stair,{runs:1,lit:0,gold:0,clean:0,best:0});
 w.onStair(()=>{});
});
test('the quill needs a real jump, lateral reach and timing',()=>{
 const q=w.stairNew(p);
 q.tick=3600;q.s=w.stairBells[0].at;
 assert.equal(w.stairWindow(q),0);
 q.lift=w.stairSpring/2;
 for(const [x,d,grade] of [[0,0,2],[1.47,0,2],[1.53,0,1],[2.38,0,0],[0,4.905,1],[0,4.93,0],[0,-1.45,1],[0,-2.56,0]]){
    q.s=w.stairBells[0].at-d;q.x=x;
    assert.equal(w.stairWindow(q),grade);
 }
 q.s=w.stairBells[0].at;
 w.stairAdvance(q,0,1,false,true);
 assert.equal(q.gold,1);assert.equal(q.lit,1);assert.equal(w.stairWindow(q),0);
});
test('the player controls pace, can back up and can save on the approach or after the catch',()=>{
 const q=take();
 b.idle(4.1);assert.equal(q.s,0);same();
 for(let i=0;i<2;i++){
    h.y=1;b.tick(135);assert.ok(w.trip.stair.s>7.3);
    h.y=-1;b.tick(535);assert.equal(w.trip.stair.s,0);
 }
 let seen=0;
 while(w.trip.stair){
    const r=w.trip.stair;
    if(r.tick%271===0||r.flash===113||r.lift===w.stairSpring-1||r.power===142){
       same();seen++;
    }
    stairPilot(w,r,7.53,1);
    b.tick();
 }
 assert.ok(seen>=28);
 assert.equal(w.journal.wick.stair.gold,63);
 assert.equal(w.STAT.done,0);
 assert.ok(!w.journal.summit);
});
test('loaded saves derive position from the back and reject invented motion or unearned stamps',()=>{
 take();h.y=1;b.tick(298);
 const a=save();
 assert.ok(a.flight.stair);
 for(const edit of [j=>j.flight.stair.tick=-1,j=>j.flight.stair.from[0]+=20,j=>j.P.x+=.23,
    j=>j.flight.stair.slip=8,j=>j.flight.stair.lift=144,j=>j.flight.stair.gold=1,
    j=>j.flight.stair.lit=4,j=>j.flight.stair.tries=7,j=>j.flight.stair.next=5,
    j=>j.flight.stair.run=-1,j=>j.flight.stair.dx=1e10,j=>j.flight.stair.s=336,
    j=>j.flight.north={},j=>j.flight.star={},j=>j.flight.sling={},j=>j.flight.silk={},
    j=>j.book.wick.north.lit=61,j=>delete j.book.duels.wyrm]){
    const v=copy(a);edit(v);
    const clean=w.unpackJourney(w.packJourney(v));
    assert.ok(clean);assert.ok(!clean.flight.stair);
 }
 const record={runs:2,lit:27,gold:10,clean:1,best:3};
 assert.deepEqual(w.stairRecord(record),record);
 for(const bad of [{gold:56},{runs:0},{lit:128},{clean:3},{best:6},{lit:0,best:1,gold:0}])
    assert.ok(!w.stairRecord({...record,...bad}));
});
test('mixed input over every part of the coil can always be saved, even on a jump that turns back',t=>{
 const origin={...w.stairTail,y:w.groundAt(w.stairTail.x,w.stairTail.z)};
 let worst=0,seed=2187,tried=0,lim=0,short=false;
 const rv=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<16;i++){
    const q=w.stairNew(origin);
    let x=0,y=0;
    while(q.s<w.stairHead&&q.tick<18674){
       const from=w.stairSpot(q);
       if(q.tick%46===0){x=rv()*2-1;y=i===0?1:rv()<.3?rv()*2-1:.52+rv()*.48;}
       w.stairAdvance(q,x,y,i>1&&rv()<.009,i>1&&rv()<.018);
       if(q.s>=w.stairHead)break;
       const at=w.stairSpot(q);
       const speed=Math.hypot(at.x-from.x,at.y-from.y,at.z-from.z)*120;
       if(speed>worst)worst=speed;
       if(!q.lift&&q.lit&(1<<q.next)&&!q.tries)short=true;
       assert.ok(w.stairRead(q));
       assert.ok(!w.nearSurface(at.x,at.y+1.1,at.z,.385));
       tried++;
    }
    lim=Math.max(lim,q.tick);
 }
 assert.ok(short);assert.ok(worst<27);assert.ok(tried>1e5);assert.ok(lim<18674);
 t.diagnostic(JSON.stringify({worst,tried,lim}));
});
