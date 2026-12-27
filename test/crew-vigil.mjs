import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {speaker} from './crew-speaker.mjs';

const C=crewBoot(),K=C.CREW_KEY,lead=C.crewLead;
const trial=(level=1,arm=0,raw={})=>C.crewVigilBegin(C.crewReadRecord(raw),level,arm);

import {plan} from './crew-vigil-controls.mjs';
function finish(q,solo=false,audio=null){
 for(let i=0;i<18000&&!q.outcome;i++){
    C.crewSeriesStep(q,plan(C,q,solo));
    if(audio&&i%7===0)audio.pump(q,7/120);
 }
 return q.outcome;
}
test('a new book borrows both weapons, all gear returns to its owner and each clock has a single score',()=>{
 const b=C.crewReadRecord({hand:0,arms:[2,2,1,2],port:{visited:true},crane:{rows:[]}}),initial=JSON.stringify(b);
 for(let level=0;level<3;level++)for(let glass=0;glass<2;glass++){
    const q=C.crewVigilBegin(b,level,glass);
    assert.equal(lead(q).role,8);
    assert.equal(lead(q).arm,glass);
    assert.equal(C.crewVigilCredit(b,q),false);
    assert.equal(finish(q), 'won');
    assert.equal(q.vigil.round,2);
    assert.ok(q.vigil.turn>0&&q.vigil.damage>0);
    assert.equal(q.vigil.inks,15);assert.ok(q.vigil.crown.second);
    assert.equal(q.vigil.crown.locks,0);
    assert.equal(C.crewVigilCredit(b,q),true);assert.equal(C.crewVigilCredit(b,q),false);
    const row=b.vigil[level*2+glass];
    assert.equal(row.clears,1);
    assert.equal(row.best,q.real);
    assert.equal(row.flags,C.crewVigilFlags(q));
    assert.equal(row.damage,q.vigil.damage);
    assert.ok(!b.crane.clear);
 }
 const back=C.crewReadRecord(JSON.parse(JSON.stringify(b)));
 assert.deepEqual(back.vigil,b.vigil);
 back.vigil=C.crewVigilBook(null);
 assert.equal(JSON.stringify(back),initial);
});
test('independent saves combine badges, fastest clocks and scores without inventing wins',()=>{
 const a=C.crewReadRecord({vigil:[{clears:5,best:3388,flags:5,damage:3120}]});
 const b=C.crewReadRecord({vigil:[{clears:3,best:1979,flags:6,damage:789},{clears:0,flags:15,best:3}]});
 for(const merged of [C.crewJoinBooks(a,b),C.crewJoinBooks(b,a)]){
    assert.deepEqual(merged.vigil[0],{clears:5,best:1979,flags:7,damage:3120});
    assert.deepEqual(merged.vigil[1],{clears:0,best:0,flags:0,damage:0});
    assert.ok(!merged.crane.clear);
 }
 assert.deepEqual(C.crewVigilBook({length:680}),C.crewVigilBook());
});
test('a parry reflects one full sweep and every foe can be struck only once per sweep',()=>{
 const q=trial(),h=lead(q),m=q.vigil,o=q.foes[0];
 q.foes=[o];o.x=3;o.z=-3;o.wait=3000;o.hp=o.max=9000;
 const degree=Math.atan2(h.x,h.z);
 m.clock=degree-.303;
 for(let j=0;j<44&&!m.back;j++)C.crewStep(q,{tap:j?0:K.heavy,held:K.heavy});
 assert.equal(m.turn,1);assert.ok(m.back>0);assert.equal(h.rain,3);
 const start=m.clock;
 while(m.back)C.crewStep(q);
 assert.ok(Math.abs(start-m.clock-Math.PI*2)<m.pace*1.3);
 assert.equal(m.eyes,1);assert.equal(m.hit.size,1);
 assert.equal(q.events.filter(e=>e.type==='turnBack').length,1);
});
test('standing outside the sector, jumping and taking the hit have separate outcomes',()=>{
 const q=trial(),h=lead(q),m=q.vigil;
 assert.equal(C.crewVigilOverlap(h,Math.PI),false);
 h.y=1.21;assert.equal(C.crewVigilOverlap(h,0),false);
 h.y=0;assert.equal(C.crewVigilOverlap(h,0),true);
 m.clock=-m.pace;
 C.crewStep(q);const n=q.stats.taken;
 assert.ok(n>0);assert.equal(m.turn,0);
 for(let i=0;i<5;i++)C.crewStep(q);
 assert.equal(q.stats.taken,n);
});
test('an actual duel drives the clock, the party and Iro’s transient audio through the production sound scheduler',()=>{
 const q=trial(2,1),sound=speaker(C);
 assert.equal(finish(q,true,sound),'won');sound.pump(q);
 assert.ok(q.vigil.turn&&q.stats.parries&&q.stats.bursts[0]&&q.vigil.crown.volley);
 assert.ok(sound.calls.length>88);
 assert.ok(sound.amps.every(n=>Number.isFinite(n)&&n>=0));
 sound.api.stop(sound.d);
});
function signature(q){
 return JSON.stringify([q.t,q.real,q.focus,q.seed,q.next,q.front,q.hand,q.vigor,q.stats,q.vigil.clock,
    q.vigil.turn,q.vigil.inks,q.vigil.crown?.locks,q.vigil.crown?.volley,q.keeper.rain,q.outcome,
    q.people.map(h=>[h.role,h.x,h.y,h.z,h.hp,h.energy,h.skill,h.stay,h.entry,h.action?.age]),
    q.foes.map(b=>[b.id,b.x,b.y,b.z,b.hp,b.phase,b.plan?.age])]);
}
test('100-second tape seeks out of order through hit stop, pause edges, all partners and the last boss',()=>{
 for(const level of [0,1,2]){
    const q=trial(level,1,{hand:15});
    assert.equal(C.crewWatchRecord(q),true);
    const states=new Map(),read=()=>states.set(q.real,signature(q));
    read();
    for(let i=0;i<18000&&!q.outcome;i++){
       if(i%1019===311)C.crewClear(q);
       C.crewSeriesStep(q,plan(C,q,false));
       if(q.real%177===0||q.real%300<3)read();
    }
    read();
    assert.equal(q.outcome,'won');assert.ok(q.watchTape.marks.length);
    let reel;
    const ticks=[...states.keys()];
    for(const t of [...ticks.filter((_,i)=>i%2),...ticks.reverse(),q.real]){
       reel=C.crewWatchSeek(q,reel,t);
       assert.ok(signature(reel)===states.get(t),'drift at '+t);
       assert.ok(reel.vigil.crown==null||reel.foes.includes(reel.vigil.crown.boss));
       assert.ok(!reel.watchTape);
    }
    const hp=q.roster[0].hp;
    reel.keeper.hp=1;
    assert.equal(reel.roster[4].hp,1);
    assert.equal(q.keeper.hp,hp);
    assert.ok(signature(q)===states.get(q.real));
 }
});
test('a loss also replays and a long idle session retains a bounded window with a valid first seek',()=>{
 const q=trial(2,0),store=C.crewReadRecord();
 C.crewWatchRecord(q);
 for(let i=0;i<22000&&!q.outcome;i++)C.crewSeriesStep(q,{});
 assert.equal(q.outcome,'lost');
 assert.equal(C.crewVigilCredit(store,q),false);
 assert.equal(signature(C.crewWatchSeek(q,null,Infinity)),signature(q));
 const p=trial();p.foes.length=0;p.field.after=undefined;
 C.crewWatchRecord(p);
 for(let i=0;i<14520;i++)C.crewStep(p);
 const b=p.watchTape;
 assert.equal(b.pages.length,40);assert.ok(b.start>0);
 assert.equal(C.crewWatchSeek(p,null,-1).real,b.start);
 assert.equal(C.crewWatchSeek(p,null,p.real).real,p.real);
 assert.ok(b.pages.every(x=>x.frames.length===1&&x.track.length<=25));
 const samples=b.pages.flatMap(x=>x.track),shots=C.crewShotPlan(b);
 assert.ok(samples.length<=1000);
 assert.equal(samples[0].tick,b.start);
 assert.equal(shots[0].at,b.start);
 assert.equal(shots.at(-1).end,b.end);
 assert.ok(shots.every(s=>[s.tilt,s.zoom,s.heading,s.arc].every(Number.isFinite)));
});
