import assert from 'node:assert/strict';
import test from 'node:test';
import {boot} from './core.mjs';

const W=boot('2026-12-29'),{P,IN,trip,STAT,unsent,paperBird,ferryGaps:gaps}=W;
const bytes=()=>W.packJourney(structuredClone(W.snapshot()));
const reload=b=>assert.ok(W.loadRecord(W.unpackJourney(b)));
function ready(){
 W.resetRun();W.freshJournal();W.onFerry(()=>{});
 trip.kind='adventure';trip.focus='court0';
 W.journal.duels.kite={wins:1,best:[4381,null,null],clean:true,perfect:2};
 W.wakeSave({finish:1554,knots:3,hp:2,marks:3,level:0},W.journal);
 const a=W.guardiansHome[0];
 Object.assign(P,a,{state:'ground',ny:1,yaw:1.6,matches:2,stam:49,wet:.14,safe:[[a.x,a.y,a.z]]});
 Object.assign(IN,{x:0,y:0,gust:1,jump:0,grab:0,use:0,drop:0});
}
function boarding(calm=false){
 ready();assert.ok(W.ferryReady());
 assert.ok(W.ferryJoin(calm));
 assert.ok(!IN.gust&&paperBird.borrowed&&unsent.aboard);
 assert.equal(W.ferryJoin(),false);
 return unsent.crossing;
}
function traverse(q,options={}){
 const {fast=false,steer=true,auto=false,wait=0,offset=2.824,speed=1,flap=false,stop=0,sample=()=>{}}=options;
 const step=fast?()=>W.ferryTick(q):()=>W.step();
 let aimed=0,launch=0;
 for(let i=0;i<7200&&unsent.crossing;i++){
    if(q.phase==='deck'&&q.tick>=W.ferryStart+wait){
       const next=W.ferryReach[aimed]||0;
       IN.x=steer?Math.max(-1,Math.min(1,(next-q.lane)*1.52)):0;
       IN.y=speed;
       if(!auto&&launch<3&&q.s>=gaps[launch]-offset){IN.jump=1;launch++;}
       if(q.s>gaps[aimed]+.85)aimed++;
       if(W.ferryNear(q)){
          if(fast)q.ring=true;else IN.grab=1;
       }
    }
    if(q.phase==='sky'){
       IN.x=flap?1:-1;
       IN.jump=+flap;
    }
    step();sample(q);
    if(stop&&q.tick>=stop)break;
 }
 return q;
}
test('only the rescued night boat at Vesper’s post accepts R, and the other hands have priority',()=>{
 ready();
 const ok=bytes();
 for(const key of ['grab','jump','use','drop','cast','roll','slash','fan','wing','mora']){
    IN[key]=1;assert.equal(W.ferryJoin(),false,key);assert.equal(IN[key],1);IN[key]=0;
 }
 assert.equal(ok,bytes());
 for(const change of [()=>trip.kind='daily',()=>trip.trial=1,()=>P.state='air',()=>P.tired=true,
    ()=>P.on=1,()=>P.burning=2,()=>P.stun=2,()=>P.match=2,()=>P.carry={kind:'iron'},
    ()=>P.x+=4,()=>Object.assign(P,W.guardiansHome[2]),()=>trip.focus='mark',()=>trip.focus='road',
    ()=>trip.cut={},()=>trip.classRun={},()=>trip.barrel={},()=>trip.sling={},()=>trip.redStar={},
    ()=>trip.road={ride:true},()=>trip.firefly={},()=>trip.high={game:{}},()=>trip.noon={},
    ()=>W.journal.wick.wake.show=false,()=>delete W.journal.duels.kite,()=>delete W.journal.wick.wake]){
    ready();change();
    assert.equal(W.ferryJoin(),false,String(change));
    assert.ok(!unsent.crossing&&!paperBird.borrowed&&IN.gust);
 }
 ready();IN.gust=0;
 assert.ok(!W.ferryJoin());
});
test('the three leaps, bell, beats and Fly back leave the original flight and the climbing clock alone',()=>{
 for(const calm of [false,true]){
    const q=boarding(calm);
    const before=structuredClone(unsent.returnTo),t=STAT.t;
    const events=[];
    W.onFerry(e=>events.push(e));
    traverse(q,{flap:true,wait:31,sample:()=>{
       assert.ok([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.yaw].every(Number.isFinite));
       assert.equal(unsent.mask,0);
       assert.equal(STAT.t,t);
    }});
    assert.ok(!unsent.crossing&&paperBird.borrowed&&!paperBird.flight);
    assert.equal(events.filter(e=>e==='jump').length,3);
    assert.equal(events.filter(e=>e==='bell').length,1);
    assert.equal(events.includes('flap'),!calm);
    assert.equal(q.helm,calm?0:W.ferrySpan);
    assert.equal(P.state,'ground');assert.ok(Math.hypot(P.x-W.finch.x,P.z-W.finch.z)<3);
    assert.deepEqual([q.lit,q.gold],[7,7]);
    assert.deepEqual([W.journal.wick.wake.lamps,W.journal.wick.wake.stars],[7,7]);
    assert.ok(W.closeFinch());
    for(const k of ['x','z','y','matches','wet','yaw','stam','max'])assert.equal(P[k],before[k],k);
    assert.equal(paperBird.borrowed,false);
 }
});
test('320 wave timings and three stick lengths clear the gold lines even when the boards move apart',t=>{
 let gold=0;
 for(let i=0;i<320;i++){
    const q=boarding(true),speed=[.53,.793,1][i%3];
    q.tick+=i*53;W.ferryShape(q);q.h=W.ferrySpot(q,0).y;
    traverse(q,{fast:true,speed,steer:i%2===0});
    assert.equal(q.lit,7,'lamps at '+i);
    assert.equal(q.phase,'sky');
    assert.deepEqual(q.misses,[0,0,0],'miss at '+i);
    if(i%2)assert.equal(q.gold,0);
    if(q.gold===7)gold++;
 }
 assert.ok(gold>=148);t.diagnostic(gold+' of 160 steered trips lit all three in gold');
});
test('a fall gives no letter, the thread finds the last safe plank and repeated falls call a lift',()=>{
 for(const speed of [1,.627]){
    const q=boarding();
    const events=[];
    W.onFerry(e=>events.push([e,q.gap,q.lit]));
    traverse(q,{speed,auto:true,steer:false});
    assert.deepEqual(q.misses,[2,2,2]);
    assert.deepEqual(events.filter(e=>e[0]==='catch').map(e=>e[2]),[0,0,1,1,3,3]);
    assert.equal(events.filter(e=>e[0]==='help').length,3);
    assert.deepEqual([q.lit,q.gold],[7,0]);
    assert.ok(!unsent.crossing&&paperBird.borrowed);
 }
});
test('an interrupted crossing saves the pier, the real launch spot and only the lights already posted',()=>{
 const saves=[];
 const q=boarding();unsent.mask=3;W.journal.ferry.trips=4;
 const at=STAT.t;
 saves.push([bytes(),false]);
 traverse(q,{sample:()=>{
    if(q.tick%181===0||q.phase==='sky'&&q.helm===0)saves.push([bytes(),q.phase==='sky']);
 }});
 for(const [b,posted] of saves){
    const raw=W.unpackJourney(b);
    assert.equal(raw.heron.recall,'shore');assert.equal(raw.heron.visiting,true);
    assert.deepEqual(raw.book.ferry,{trips:4,away:false});
    assert.doesNotMatch(b.replace('"ferry":{"trips":4,"away":false}',''),/crossing|ferry|bones|leaping|kindled/i);
    assert.deepEqual([raw.P.x,raw.P.z,raw.P.state],[13.4,173.5,'ground']);
    reload(b);
    assert.equal(STAT.t,at);assert.equal(unsent.mask,3);assert.ok(!unsent.solved);
    assert.ok(!unsent.crossing&&paperBird.borrowed);
    assert.deepEqual(W.journal.ferry,{trips:4,away:false});
    assert.equal(W.journal.wick.wake.lamps,posted?7:undefined);
    assert.ok(W.closeFinch());assert.deepEqual([P.x,P.z],[13.4,173.5]);
 }
});
test('Land, the existing chart, a completed wing and reset are separate exits',()=>{
 for(const tick of [0,311,463,647,916,1091,1224,1799]){
    const q=boarding();
    unsent.mask=7;unsent.solved=true;
    if(tick)traverse(q,{stop:tick});
    IN.drop=IN.grab=IN.jump=1;W.step();
    assert.ok(!unsent.crossing&&paperBird.borrowed&&unsent.solved);
    assert.equal(unsent.mask,7);assert.ok(!IN.drop&&!IN.grab&&!IN.jump);
    assert.equal(W.journal.wick.wake.lamps,q.phase==='sky'?7:undefined);
    assert.ok(W.closeFinch()&&W.borrowFlight()&&W.closeFinch());
 }
 boarding(true);W.resetRun();assert.ok(!paperBird.borrowed&&!unsent.crossing);
});
test('old wake records stay sparse, corrupt masks are pruned and rematches keep the posted lights',()=>{
 ready();
 const kite=W.journal.duels.kite,r=W.journal.wick.wake;
 const copy=v=>W.wickRecord({wake:{...r,...v}},false,kite).wake;
 assert.deepEqual(copy({}),r);
 for(const lamps of [8,15,7.5,'2',0,-4,null,NaN])assert.deepEqual(copy({lamps,stars:1}),r);
 for(const stars of [7,8,3.23,0,4,-2,'1'])assert.deepEqual(copy({lamps:3,stars}),{...r,lamps:3});
 Object.assign(r,{lamps:3,stars:1});
 assert.deepEqual(copy({}),r);
 W.wakeSave({finish:1561,knots:3,hp:3,marks:2,level:1},W.journal);
 assert.deepEqual([r.wins,r.lamps,r.stars],[2,3,1]);
});
