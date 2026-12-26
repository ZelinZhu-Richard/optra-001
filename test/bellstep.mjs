import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const w=boot(),{P,IN,trip}=w;
function shore(won=true){
 w.resetRun();w.freshJournal();
 if(!won)return;
 const d=w.beginSoundings(729);
 Object.assign(d.q,{awake:true,flags:7,clear:true,wins:1,record:4379,best:1548,races:1});
 w.journal.deep=w.bookmarkDeep(d,false);
 assert(w.readBelow(w.journal.deep));
}
const frames=n=>{for(let i=0;i<n;i++)w.step();};
const cast=()=>{IN.drop=1;w.step();};
const jump=()=>{IN.jump=1;w.step();return P.vy;};
const copy=()=>JSON.parse(JSON.stringify(w.snapshot()));
test('The bell follows the height of folded paper and can go around a ledge',()=>{
 const at={x:0,y:0,z:0};
 const flat=w.soundLand(at,()=>0);
 const ramp=w.soundLand(at,x=>x*.75);
 const cliff=w.soundLand(at,(x,y,z)=>x>1&&x<4&&Math.abs(z)<2?21:0);
 const xx=10*w.bellPitch;
 for(const f of [flat,ramp,cliff]){
    assert.equal(f.height.length,w.bellN);
    assert(f.distance.every(x=>Number.isFinite(x)&&x>=0));
    assert.equal(w.echoTravel(f,0,0),0);
    assert.equal(w.echoTravel(f,17,0),Infinity);
 }
 for(let i=0;i<360;i++){
    const r=i*Math.PI/180;
    const d=w.echoTravel(flat,xx*Math.cos(r),xx*Math.sin(r));
    assert(d>xx-.001&&d<xx*1.031);
 }
 const d=w.echoTravel(cliff,xx,0);
 assert(d>7.8&&d<10,'the wave takes the shorter way around high ground');
 assert(Math.abs(w.echoTravel(ramp,xx,0)-8)<1e-5);
});
test('A standing, walking or sprinting courier can meet the returning wave',()=>{
 const arrivals=[];
 for(let k=0;k<3;k++){
    shore();IN.y=k===0?0:1;IN.sprint=k===2;
    cast();
    while(!w.bellInTune(w.bellPhase())&&trip.chord.tick<180)w.step();
    arrivals.push(trip.chord.tick);
    assert(w.bellInTune(w.bellPhase()));
    const before=P.stam,y=P.y;
    assert(jump()>19);assert(trip.chord.spent);
    assert(before-P.stam>=8.99);
    frames(111);
    assert(P.y-y>7.85);
    assert.equal(P.state,'air');
    jump();assert.equal(P.state,'glide');
 }
 assert(arrivals[0]>arrivals[1]+15&&arrivals[1]>arrivals[2]+5);
});
test('An early jump gets a smaller lift, a late one stays normal, and a note only plays once',()=>{
 shore();cast();frames(12);assert.equal(jump(),10.56);
 assert(trip.chord.spent);
 frames(178);cast();assert(trip.chord.tick>190);assert.equal(jump(),7.1);
 frames(w.bellWait);assert.equal(trip.chord,null);
 cast();assert.equal(trip.chord.tick,0);
 frames(185);assert.equal(jump(),7.1);
});
test('The Typesetter alone grants Bellstep and fire still rolls out first',()=>{
 shore(false);cast();assert.equal(trip.chord,null);assert.equal(jump(),7.1);
 for(const block of [()=>trip.trial=0,()=>trip.kind='postcard',()=>P.stam=8,
    ()=>P.tired=true,()=>P.on={kind:'boat'},()=>P.match=1,()=>P.stun=.3,()=>IN.use=1]){
    shore();block();cast();assert.equal(trip.chord,null);
 }
 shore();P.burning=1;cast();
 assert.equal(P.burning,0);assert(P.tumble>0);assert.equal(trip.chord,null);
 shore();IN.jump=1;cast();assert.equal(P.vy,7.1);assert.equal(trip.chord,null);
});
test('Mid-echo restoration rebuilds the sheet from a bounded origin and clock',()=>{
 for(const tick of [0,22,75,125,140,165,172,263,439]){
    shore();cast();frames(tick);
    const save=copy(),b=save.flight.chord;
    assert(b);assert.equal(b.tick,tick);assert.equal(b.field,undefined);
    const active=w.bellInTune(w.bellPhase());
    assert(w.loadRecord(save));assert.equal(trip.chord.tick,tick);
    assert.equal(w.bellInTune(w.bellPhase()),active);
    if(active)assert(jump()>19);
 }
 shore();cast();frames(12);
 const save=copy(),b=save.flight.chord;
 for(const bad of [{tick:-1},{tick:.7},{tick:w.bellWait},{x:800},{y:'0'},{z:null},{spent:1}]){
    save.flight.chord={...b,...bad};
    assert(w.loadRecord(save));assert.equal(trip.chord,null);
 }
 save.flight.chord=b;save.book.deep=null;
 assert(w.loadRecord(save));assert.equal(trip.chord,null);
});

test('A midair save continues the impulse without adding lift or spending twice',()=>{
 function flight(reopen=-1){
    shore();cast();frames(133);jump();
    for(let i=0;i<158;i++){
       w.step();
       if(i===reopen){
          const s=copy(),state=[P.x,P.y,P.z,P.vy,P.stam];
          assert(w.loadRecord(s));
          assert.deepEqual([P.x,P.y,P.z,P.vy,P.stam],state);
          assert(trip.chord.spent);assert.equal(w.bellPhase(),-Infinity);
       }
    }
    return [P.y,P.vy,P.stam];
 }
 const expected=flight();
 for(const n of [1,23,54,118,149])assert.deepEqual(flight(n),expected);
});
