import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';

const b=new Bot('2026-12-29'),{W:w,P:p,IN:h}=b;
const save=()=>w.packJourney(w.snapshot()),load=s=>assert.ok(w.loadRecord(w.unpackJourney(s)));
const seal={wins:1,perfect:0,clean:false,best:[null,29.4,null]};
function station(side=1){
 w.resetRun();
 w.journal.wick={fall:{side,save:2,caught:6,perfect:6},wish:7};
 w.journal.duels={seal:{...seal}};
 w.STAT.found.push('parcel');w.STAT.delivered.push('parcel');w.MAIL[1].openness=1;
 w.trip.focus='court1';
 Object.assign(p,{x:138.847,y:w.groundAt(138.847,60.717),z:60.717,yaw:2.176,
    state:'ground',stam:112.5,max:112.5});
 Object.assign(h,{cam:2.714,x:0,slash:0,cast:0});
}
function go(side){
 station(side);assert.ok(w.redReady());
 h.slash=1;b.tick();assert.equal(w.trip.redStar.tick,1);
}
function swing(cuts=7,backs=7,early=0){
 const q=w.trip.redStar,j=q.next,m=q.marks[j];
 h.x=Math.sin(.013*q.tick);
 if(m&&1<<j&cuts&&m.at-q.tick===(1<<j&early?82:31))h.slash=1;
 if(m?.hit&&1<<j&backs&&q.tick-m.hit===94)h.cast=1;
 b.tick();
}
test('the glowing star can only borrow Quillcut beside the freed warden on a free hand',()=>{
 for(const change of [
    ()=>delete w.journal.wick.wish,()=>delete w.journal.wick,()=>delete w.journal.duels.seal,
    ()=>w.journal.duels.kite={...seal},()=>w.STAT.delivered.length=0,()=>p.x+=2,
    ()=>p.stam=0,()=>p.carry={},()=>p.burning=1,()=>p.on={},()=>p.stun=.1,
    ()=>w.trip.focus='tarn',()=>w.trip.kind='daily',()=>w.trip.noon={},
    ()=>w.trip.classRun={},()=>w.trip.wish={},()=>w.trip.cut={},()=>w.trip.trial=1
 ]){
    station();assert.equal(w.redReady(),true);change();assert.equal(w.redReady(),false,String(change));
 }
 for(const key of ['jump','use','cast','drop','grab','mora']){
    station();h.slash=h[key]=1;b.tick();assert.ok(!w.trip.redStar,key);
 }
 station();w.journal.duels.kite={...seal};w.trip.focus='court0';
 assert.ok(w.redReady());
});
test('all three guards, both swings and a missed return still reach Vesper on foot',()=>{
 for(const side of [-1,1])for(const cuts of [0,1,2,3,4,5,6,7]){
    const calls=[];
    w.onRedStar((signal,q)=>calls.push(signal));
    go(side);
    const q=w.trip.redStar,early=side<0?5:0;
    while(w.trip.redStar)swing(cuts,7,early);
    assert.equal(q.tick,w.redEnd);
    assert.deepEqual(q.marks.map(m=>m.side),[side,-side,side]);
    assert.equal(calls[0],'rise');assert.equal(calls.at(-1),'land');
    assert.equal(calls.filter(c=>c==='incoming').length,3);
    const best=cuts.toString(2).split('1').length-1;
    assert.equal(calls.filter(c=>c==='miss').length,3-best);
    assert.equal(calls.filter(c=>c==='send').length,best);
    assert.deepEqual(w.journal.wick.red,{lit:cuts,gold:cuts&~early,best});
    assert.equal(w.nearestGuardian(),0);assert.equal(w.trip.focus,'court0');
    assert.equal(p.state,'ground');assert.equal(w.STAT.falls,0);
    assert.ok(w.STAT.glide>201);assert.ok(w.STAT.track.some(s=>s[3]==='g'));
    const old=w.journal.wick.red;
    assert.ok(!w.unpackJourney(save()).flight.redStar);
    load(save());assert.deepEqual(w.journal.wick.red,old);
 }
 go();while(w.trip.redStar)swing(7,0);
 assert.equal(w.journal.wick.red.lit,0);
});

test('a moving counter restores the same hands, lean, impulse and outcome from its inputs',()=>{
 const at=()=>{
    const q=w.trip.redStar;
    return [p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.stam,p.state,w.clock,w.STAT.t,w.STAT.trackT,w.trip.focus,
       q?.next,q?.tick,q?.drift,q?.lane,q?.lit,q?.gold,q?.tape,JSON.stringify(q?.marks)];
 };
 for(const side of [-1,1]){
    go(side);
    for(const tick of [1,95,352,486,518,612,616,655,681,902,1036,1247,1381,1467,1612,1705]){
       while(w.trip.redStar.tick<tick)swing();
       const data=save(),now=at();
       swing();const next=at();
       load(data);assert.deepEqual(at(),now);
       swing();assert.deepEqual(at(),next);
    }
    swing();assert.deepEqual(w.journal.wick.red,{lit:7,gold:7,best:3});
 }
});
test('no single or repeated key can do both halves of a counter',()=>{
 const run=mode=>{
    go();
    const q=w.trip.redStar;
    while(w.trip.redStar){
       h.cast=+(mode!==1);h.slash=+(mode!==2);
       b.tick();
    }
    return q;
 };
 assert.equal(run(1).lit,0);assert.equal(run(2).lit,0);
 const mash=run(3);
 assert.equal(mash.lit,7);assert.equal(mash.gold,0);
 for(const m of mash.marks){
    assert.equal(m.cut,m.at-104);assert.equal(m.wing,m.hit+37);
 }
 for(const t of [-13,-12,49,50,104,105])assert.equal(w.redDeflect(t),t< -12||t>104?0:t>49?1:2);
 for(const t of [36,37,78,79,134,135])assert.equal(w.redAnswer(t),t<37||t>134?0:t<79?1:2);
});
test('leaving the star early keeps the ordinary glider, the old mark and the chosen destination',()=>{
 for(const n of [3,248,593,910,1458,1706]){
    go();
    const mark=w.journal.wick.red={lit:3,gold:1,best:2};
    while(w.trip.redStar.tick<n)swing();
    h[n%2?'drop':'jump']=1;b.tick();
    assert.equal(p.state,'glide');assert.equal(w.trip.redStar,null);
    assert.deepEqual(w.journal.wick.red,mark);assert.equal(w.trip.focus,'court1');
    assert.ok(!w.unpackJourney(save()).flight.redStar);
 }
});
test('an impossible riding record cannot set progress or move the courier',()=>{
 go();while(w.trip.redStar.tick<813)swing();
 const valid=save();
 for(const change of [
    r=>r.flight.redStar.from[0]+=1,r=>r.flight.redStar.from.pop(),r=>r.flight.redStar.tape='',
    r=>r.flight.redStar.tape+='!',r=>r.flight.redStar.tape+='8',r=>r.flight.redStar.tape='a'.repeat(w.redEnd),
    r=>r.flight.wish={},r=>delete r.book.duels.seal,r=>delete r.book.wick.wish,r=>r.P.z-=1
 ]){
    const record=w.unpackJourney(valid);change(record);
    const copy=w.unpackJourney(w.packJourney(record));
    assert.ok(copy&&!copy.flight.redStar,String(change));
    assert.ok(!copy.book.wick?.red);
 }
 for(const invalid of [{lit:0,gold:1,best:0},{lit:7,gold:2,best:0},{lit:2,gold:2,best:2},
    {lit:-1,gold:2,best:1},{lit:8,gold:0,best:1},{lit:1.1,gold:1,best:1},{}])assert.equal(w.redRecord(invalid),undefined);
});

test('every open patch by the post and both carving limits clear the folds back to Flyleaf',()=>{
 const post=w.guardiansHome[1];
 let starts=0;
 function clear(a,last,n){
    assert.ok(a.y>=w.groundAt(a.x,a.z)-.017);
    assert.ok(!w.nearSurface(a.x,a.y+.652,a.z,.468));
    assert.ok(!w.nearSurface(a.x,a.y+1.247,a.z,.479));
    if(n>23&&n<w.redEnd-31)assert.ok(!w.nearSurface(a.x,a.y+.276,a.z,.395));
    assert.ok(Math.hypot(a.x-last.x,a.y-last.y,a.z-last.z)<.34);
 }
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
    const x=post.x+.212*i,z=post.z+.212*j,y=w.groundAt(x,z);
    if(Math.hypot(x-post.x,y-post.y,z-post.z)>3.22||w.nearSurface(x,y+.81,z,.49))continue;
    const q=w.redBoat({x,y,z},1);starts++;
    let prev=w.redSpot(q);
    for(let n=1;n<=95;n++){
       const a=w.redSpot(q,n);clear(a,prev,n);prev=a;
    }
 }
 assert.ok(starts>=690);
 for(let i=-19;i<=19;i++){
    const q=w.redBoat({x:138.847,y:w.groundAt(138.847,60.717),z:60.717},1);
    let prev=w.redSpot(q);
    for(let n=1;n<=w.redEnd;n++){
       const a=w.redSpot(q,n,i*.275);
       clear(a,prev,n);prev=a;
    }
 }
});
