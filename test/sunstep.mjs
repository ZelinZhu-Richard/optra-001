import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot('2026-12-25'),{IN,P,trip}=w;
function fresh(learned=true){
 w.resetRun();w.freshJournal();trip.kind='adventure';IN.cam=0;
 if(learned)w.journal.noon=w.readNoonBook({wins:2,bests:[{time:47,medals:9}]});
 for(let i=0;i<5;i++)w.step();
}
function walk(when=26,reload=0,span=225,idle=0){
 fresh();
 for(let i=0;i<idle;i++)w.step();
 const marks=[];
 for(let i=0;i<span;i++){
    IN.x=1;IN.y=0;IN.cam=0;IN.jump=+(i===when);IN.roll=+(i===0);
    w.step();
    const e=trip.sun;
    if(reload&&(i+1)%reload===0){
       const payload=w.packJourney(w.snapshot());
       assert.ok(payload);
       assert.ok(w.loadRecord(w.unpackJourney(payload)));
       assert.deepEqual(w.readSun(e),w.readSun(trip.sun));
    }
    marks.push([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam,P.state,trip.sun?.tick,trip.sun?.vault]);
 }
 return marks;
}
test('the first courier, rehearsals and daily climbs cannot use an unearned dash',()=>{
 fresh(false);assert.ok(!w.knowsSun());IN.roll=1;w.step();assert.ok(!trip.sun);
 assert.ok(!('sun' in w.snapshot().flight));
 fresh();trip.kind='daily';IN.roll=1;w.step();assert.ok(!trip.sun);
 fresh();w.visitNoon(0,true);IN.roll=1;w.step();assert.ok(!trip.sun);
});
test('the white beat of Sunstep creates an arc, then the original sky is available',()=>{
 const low=walk(5),high=walk(26),late=walk(41),no=walk(-1);
 assert.equal(high[0][6],P.max-w.sunPrice);
 assert.ok(high[26][4]>13&&high[26][4]<14);
 assert.ok(earlyHeight(low)<earlyHeight(high)-1.5&&earlyHeight(late)<earlyHeight(high)-1.5);
 assert.ok(no[41][0]>6&&no[41][7]==='ground'&&high[185][0]>19);
 assert.ok(w.sunWhite(18)&&w.sunWhite(36)&&!w.sunWhite(17)&&!w.sunWhite(37));
 function earlyHeight(series){return Math.max(...series.map(p=>p[1]));}
 walk(26,0,76);IN.jump=1;w.step();assert.equal(P.state,'glide');
});
test('save, quit and import during the rush or the vault reproduce the foot path',()=>{
 for(const i of [-1,26,38]){
    const base=walk(i,0,157,1490);
    const back=walk(i,13,157,1490);
    for(let k=0;k<base.length;k++){
       for(let j=0;j<7;j++)assert.ok(Math.abs(base[k][j]-back[k][j])<1e-7,'mismatch '+[i,k,j,base[k][j],back[k][j]]);
       assert.deepEqual(back[k].slice(7),base[k].slice(7));
    }
 }
});
test('Sunstep leaves the earned roll, bell, and flight controls available',()=>{
 fresh();w.journal.ray={wins:1};w.journal.deep={q:{clear:true}};
 IN.drop=1;w.step();assert.ok(trip.chord&&!trip.sun);
 IN.roll=1;IN.x=1;w.step();assert.ok(trip.sun&&trip.chord);
 for(let i=0;i<23;i++)w.step();
 IN.jump=1;w.step();assert.ok(P.vy>=13.96);
 for(let i=0;i<24;i++)w.step();
 IN.jump=1;w.step();assert.ok(w.canBarrel());IN.roll=1;w.step();
 assert.ok(trip.barrel);assert.ok(trip.sun);
});
test('a burning coat, empty stamina or a forged gift never authorize a vault',()=>{
 fresh();P.burning=.98;IN.roll=1;w.step();assert.ok(!trip.sun);
 fresh();P.stam=6;IN.roll=1;w.step();assert.ok(!trip.sun);
 fresh();IN.roll=1;w.step();const x=w.snapshot(),q=structuredClone(x.flight.sun);
 assert.equal(w.readSun({...q,tick:1e8}),null);assert.equal(w.readSun({...q,yaw:Infinity}),null);
 x.book.noon={wins:999};assert.ok(w.loadRecord(x));assert.ok(!trip.sun&&!w.knowsSun());
});
test('stamina, direction and cooldown work on a long run of repeated presses',()=>{
 fresh();
 for(let i=0;i<w.sunWait;i++){
    IN.x=Math.cos(i/36);IN.y=Math.sin(i/36);IN.roll=1;
    w.step();
    assert.equal(trip.sun?.tick,i);
    assert.ok(Number.isFinite(P.x+P.y+P.z)&&P.stam>=0);
 }
 w.step();assert.ok(!trip.sun);
});
