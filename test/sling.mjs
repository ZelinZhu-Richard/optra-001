import assert from 'node:assert/strict';
import test from 'node:test';
import {Bot} from './bot.mjs';

const b=new Bot('2026-12-29'),{P:p,W:w,IN:h}=b;
function beach(side=-1,save=2){
 w.resetRun();
 w.journal.wick={fall:{side,save,caught:6,perfect:6}};
 w.journal.duels={};
}
const route=()=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.yaw,p.state,p.stam,p.matches,w.STAT.t,w.STAT.glide,
 w.trip.sling?.roll,w.trip.sling?.tick];
const saved=()=>w.packJourney(w.snapshot());
const load=record=>assert.ok(w.loadRecord(w.unpackJourney(record)));
const eq=(a,c)=>assert.ok(Math.abs(a-c)<1e-9,a+' != '+c);
test('the red thread never claims the grate without the hawk, an empty hand and a fresh landing',()=>{
 for(const block of [
    ()=>{w.journal.wick=undefined;},()=>{w.journal.duels.kite={wins:1};},
    ()=>{w.trip.trial=0;},()=>{w.trip.focus='road';},()=>{w.trip.kind='postcard';},
    ()=>{w.STAT.struck=1;},()=>{w.STAT.glide=1;},()=>{w.STAT.found.push('parcel');},
    ()=>{w.STAT.t=44;},()=>{p.stam=3;},()=>{p.on={};},()=>{p.stun=.1;},()=>{p.tumble=.1;},
    ()=>{p.z+=3;},()=>{p.match=1;},()=>{p.state='glide';},()=>{p.carry={};},()=>{p.burning=1;}
 ]){
    beach();assert.ok(w.slingReady());block();const was=route();
    assert.equal(w.slingStart(),false,String(block));assert.deepEqual(route(),was);
 }
 beach();b.use();assert.equal(w.STAT.struck,1);assert.equal(p.matches,2);assert.ok(!w.slingReady());
});

test('both branches of the opening can ride to the real post with all three matches and without taking a glide',()=>{
 for(const side of [-1,1])for(const save of [-1,1,2])for(const hit of [0,150,151,211,212,246,252,253,259,260]){
    beach(side,save);
    const prior=JSON.stringify(w.journal),events=[];
    w.onSling((e,q)=>events.push([e,q.tick]));
    assert.ok(w.slingStart());assert.ok(!w.slingStart());
    const q=w.trip.sling;
    for(let tick=1;tick<=w.slingSpan;tick++){
       if(tick===hit)h.jump=1;
       b.tick();
       if(tick<w.slingSpan)assert.equal(p.state,'air');
    }
    assert.equal(w.slingGrade(q),w.slingWindow(hit));
    assert.deepEqual(events.at(-1),['post',w.slingSpan]);
    assert.equal(events.filter(([e])=>e==='roll').length,+!!w.slingWindow(hit));
    assert.equal(events.filter(([e])=>e==='shield').length,+!w.slingWindow(hit));
    assert.equal(w.trip.sling,null);
    assert.equal(w.nearestGuardian(),0);
    assert.equal(w.silkTarget()?.key,0);
    assert.equal(p.state,'ground');eq(p.y,w.groundAt(p.x,p.z));
    assert.equal(p.stam,p.max);assert.equal(p.matches,3);assert.equal(w.STAT.struck,0);
    assert.equal(w.STAT.glide,0);assert.equal(w.STAT.falls,0);eq(w.clock,w.slingSpan*w.STEP);
    assert.deepEqual(JSON.stringify(w.journal),prior);
    assert.equal(w.STAT.track.length,7);
    assert.ok(p.safe.every(a=>Array.isArray(a)));
    b.idle(.71);assert.equal(w.nearestGuardian(),0);
 }
 w.onSling(()=>{});
});

test('the curve clears the ground and both of the courier’s collision probes across the launch strip',()=>{
 beach();
 const p=w.guardiansHome[0];
 let n=0;
 for(let i=0;i<41;i++){
    const a=i*2.3999632,r=i/41*1.626,x=r*Math.sin(a),z=187+r*Math.cos(a);
    const y=w.groundAt(x,z);
    for(const roll of [0,w.slingEarly,192,w.slingSilver,w.slingStrike,w.slingLate]){
       const q={x,z,y,tick:0,roll};
       let last=w.slingPlace(q,0);
       for(let j=1;j<=w.slingSpan;j++){
          const pt=w.slingPlace(q,j),floor=w.groundAt(pt.x,pt.z);
          assert.ok(pt.y>=floor);
          const dx=pt.x-last.x,dy=pt.y-last.y,dz=pt.z-last.z;
          assert.ok(Math.hypot(dx,dy,dz)<.183);
          assert.ok(!w.nearSurface(pt.x,pt.y+.615,pt.z,.465));
          assert.ok(!w.nearSurface(pt.x,pt.y+1.26,pt.z,.465));
          last=pt;n++;
       }
       assert.ok(Math.hypot(last.x-p.x,last.y-p.y,last.z-p.z)<2.45);
    }
 }
 assert.equal(n,w.slingSpan*41*6);
});

test('each tick survives a packed save, including both edges of the roll and the last step onto sand',()=>{
 for(const tap of [0,w.slingSilver]){
    beach();assert.ok(w.slingStart());
    const stamps=[],frames=[];
    for(let j=1;j<=w.slingSpan;j++){
       if(j===tap)h.jump=1;
       b.tick();frames[j]=route();
       if(j<w.slingSpan)stamps[j]=saved();
    }
    for(let j=1;j<w.slingSpan;j++){
       load(stamps[j]);assert.deepEqual(route(),frames[j]);
       if(j+1===tap)h.jump=1;
       b.tick();assert.deepEqual(route(),frames[j+1]);
    }
 }
});

test('a bad swing is dropped without forfeiting the rest of the record',()=>{
 beach();assert.ok(w.slingStart());b.tick(116);
 const stamp=saved();
 for(const change of [
    {tick:0},{tick:117},{tick:116.5},{tick:w.slingSpan},{roll:4},{roll:211},{roll:-1},
    {x:42},{y:25},{z:170},{z:'187'},{roll:'0'}
 ]){
    const record=w.unpackJourney(stamp);
    Object.assign(record.flight.sling,change);
    assert.ok(w.loadRecord(record));
    assert.ok(!w.trip.sling);
    assert.equal(p.matches,3);assert.equal(w.journal.wick.fall.save,2);
 }
});

test('dropping the line at height returns the real glider and cancels the duel',()=>{
 for(const n of [1,62,139,219,248,307,378]){
    beach();
    let landed=false;w.onSling(e=>{if(e==='post')landed=true;});
    assert.ok(w.slingStart());b.tick(n);
    const high=p.y-w.groundAt(p.x,p.z)>1.16;
    h.drop=1;b.tick();
    assert.ok(!w.trip.sling);
    if(high)assert.equal(p.state,'glide');
    assert.equal(h.drop,0);assert.equal(p.matches,3);
    b.tick(441);assert.ok(!landed);
 }
 w.onSling(()=>{});
});
