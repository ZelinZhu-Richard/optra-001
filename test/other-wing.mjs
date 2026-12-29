import {strict as assert} from 'node:assert';
import test from 'node:test';
import fs from 'node:fs';
import {boot} from './core.mjs';

const W=boot('2026-12-29'),{P,STEP,trip,IN,STAT,unsent,paperBird}=W;
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const {wingmateCourse,wingmateScore}=new Function('STEP',read('00_util')+read('65_wingmates')+
 'return {wingmateCourse,wingmateScore}')(STEP);
const saved=()=>W.packJourney(structuredClone(W.snapshot()));
const reload=s=>assert.ok(W.loadRecord(W.unpackJourney(s)));
function seals(day=0,side=-1,transfer=false){
 W.setWX(W.makeWeather(new Date(Date.UTC(2026,11,29+day)).toISOString().slice(0,10)));
 W.resetRun();W.freshJournal();trip.kind='adventure';trip.focus='lamp';W.onOtherWing(()=>{});
 W.journal.wick={fall:{side,save:2,caught:6,perfect:6}};
 let w;
 W.onFirstClass((event,q)=>{
    if(event==='begin')w={...wingmateCourse(q,P,side),book:W.journal};
    else if(event==='caught')wingmateScore(w,q);
 });
 Object.assign(IN,{x:0,y:0,cam:0,jump:0,use:1,sprint:0});
 for(let i=0;i<1730&&!w;i++){
    if(i===72||i===113)IN.jump=1;
    if(i>=187)IN.y=1;
    W.step();
 }
 assert.ok(w,'grate did not launch on '+day);
 const q=w.q;
 for(let j=0;j<q.gates[4].due+472&&q===trip.classRun&&!q.end;j++){
    IN.x=W.classBearing(q.hand,j*STEP,q.axis,q.beat);
    IN.y=Math.sqrt(1-IN.x**2);W.step();
 }
 assert.ok(w.paired>=3&&w.q.end>0,'seals on '+day);
 assert.equal(W.otherCan(w),false);
 IN.y=1;IN.x=0;
 for(let i=0;i<94;i++)W.step();
 assert.equal(W.otherCan(w),!transfer,'notice on '+day);
 return w;
}
function beach(){
 assert.ok(W.closeFinch());
 assert.ok(!paperBird.borrowed&&!unsent.crossing);
 assert.equal(P.x,0);assert.equal(P.z,187);
 assert.equal(P.state,'ground');assert.equal(P.y,W.groundAt(0,187));
}
test('The flock requires three shared seals from this exact flight and the active adventure',()=>{
 const w=seals();
 const check=()=>assert.equal(W.otherCan(w),true);
 for(const bad of [null,{...w,paired:2},{...w,side:1},{...w,book:{...w.book}},{...w,q:{...w.q}}]){
    const before=saved();
    assert.equal(W.otherJoin(bad),false);
    assert.equal(saved(),before);
 }
 for(const [subject,key,bad] of [[P,'stam',1],[P,'dive',.34],[P,'on',{}],[P,'burning',1],[P,'match',1],
    [trip,'kind','postcard'],[trip,'kind','daily'],[trip,'focus','road'],[trip,'focus','mark'],
    [trip,'trial',0],[trip,'firefly',{}],[trip,'barrel',{}],[trip,'sling',{}],[trip,'stair',{}],
    [w.q,'end',3.6],[paperBird,'borrowed',true],[W.journal,'wick',null]]){
    const old=subject[key];subject[key]=bad;
    assert.equal(W.otherJoin(w),false,key);
    subject[key]=old;check();
 }
 while(trip.classRun)W.step();
 assert.equal(W.otherCan(w),false);
 assert.ok(!unsent.crossing&&!paperBird.borrowed);
});
test('Landing on the moving train after three paired seals preserves the through ticket',()=>{
 const w=seals(132,-1,true);
 assert.equal(w.paired,3);
 assert.equal(P.state,'ground');assert.equal(trip.classRun,null);
 assert.ok(W.caravan.rider&&W.caravan.through);
 assert.ok(W.journal.firstClass.changes);
 assert.equal(W.otherJoin(w),false);
 assert.ok(!unsent.crossing&&!paperBird.borrowed);
});
test('A downstroke is exactly one input, two tight strokes can overlap, silver boundaries are inclusive',()=>{
 for(const [off,g] of [[-77,0],[-76,1],[-28,1],[-27,2],[36,2],[37,1],[79,1],[80,0]]){
    assert.equal(W.otherGrade(off),g);
    const q=W.otherNew({side:1},P);
    for(let i=1;i<=W.otherBeat(0)+80;i++)W.otherWind(q,1,i===W.otherBeat(0)+off);
    assert.deepEqual([q.next,q.lit,q.gold,q.marks[0].grade],[1,+!!g,+(g===2),g]);
 }
 const q=W.otherNew({side:1},P);let height=0,max=0;
 for(let i=0;i<W.otherSpan;i++){
    W.otherWind(q,-1,true);
    max=Math.max(max,Math.abs(height-q.lift));height=q.lift;
    assert.ok(q.beats.length<=4&&q.lift>=0);
 }
 assert.equal(q.marks.length,6);
 assert.ok(max<.137,'one tick vertical jump '+max);
 assert.ok(q.marks.every(m=>m.side===-1));
});
test('The approach survives real daily winds, both turns, every stroke and missing all six. The climb and old letter wait',t=>{
 let samples=0;
 for(let i=0;i<16;i++){
    const w=seals(i===6?352:i*22,i%2?-1:1),n=STAT.t,match=P.matches,marks=structuredClone(W.journal.firstClass);
    const here={x:P.x,y:P.y,z:P.z};
    assert.ok(W.otherJoin(w));
    const q=unsent.crossing;
    assert.equal(W.otherJoin(w),false);
    const start=W.otherBody(q);
    assert.deepEqual([start.x,start.y,start.z],[here.x,here.y,here.z]);
    const idle=i%4===3;
    let launch=0;
    for(let j=1;j<=W.otherSpan;j++){
       IN.x=i%2?Math.cos(j*.013):i%4-1;
       IN.jump=+(!idle&&q.next<6&&j===W.otherBeat(q.next)+i-14);
       if(IN.jump)launch++;
       W.step();
       assert.ok(Number.isFinite(P.x+P.y+P.z+P.yaw+P.speed));
       if(j%9===2&&j<2190){
          assert.ok(P.y>W.groundAt(P.x,P.z)+1.38);
          assert.equal(!!W.nearSurface(P.x,P.y+1,P.z,1.087),false,'collision on '+[i,j]);
          samples++;
       }
    }
    const all=idle?0:63;
    assert.deepEqual([launch,q.next,q.lit,q.gold],[idle?0:6,6,all,all]);
    assert.deepEqual([P.state,unsent.recall,unsent.mask,unsent.solved,STAT.t,P.matches],['ground','shore',0,false,n,match]);
    assert.deepEqual(W.journal.firstClass,marks);
    assert.ok(!unsent.crossing&&paperBird.borrowed&&!paperBird.flight);
    beach();assert.equal(P.matches,match);
 }
 t.diagnostic(samples+' checks against terrain and the collision mesh');
});
test('Saving between any pair of beats opens the visit on the pier. All previous seals and the return berth survive',()=>{
 const w=seals();
 unsent.mask=3;unsent.elapsed=159;unsent.intent='neck';
 const count=P.matches,stam=P.stam;
 assert.ok(W.otherJoin(w));
 const saves=[saved()],at=STAT.t;
 for(let i=1;i<W.otherSpan;i++){
    IN.x=-1;IN.jump=+(i===W.otherBeat(unsent.crossing.next));
    W.step();
    if(i%232===6||i===W.otherSpan-1)saves.push(saved());
 }
 for(const bytes of saves){
    const data=W.unpackJourney(bytes);
    assert.ok(W.validRecord(data));assert.equal(data.heron.visiting,true);
    assert.equal(data.heron.recall,'shore');assert.equal(data.flight.classRun,null);
    assert.deepEqual([data.P.x,data.P.z,data.P.state],[0,187,'ground']);
    assert.doesNotMatch(bytes,/otherWing|crossing|swallows|wingmate/);
    reload(bytes);
    assert.equal(STAT.t,at);assert.equal(unsent.mask,3);
    assert.ok(!unsent.crossing&&unsent.aboard&&paperBird.borrowed);
    assert.ok(Math.hypot(P.x-W.finch.x,P.z-W.finch.z)<3);
    beach();assert.deepEqual([P.stam,P.matches],[stam,count]);
 }
});
test('Land, Fly back, reset and the old chart are independent exits',()=>{
 for(const path of ['land','back','reset']){
    const w=seals();assert.ok(W.otherJoin(w));
    for(let i=0;i<708;i++)W.step();
    if(path==='land'){
       IN.drop=1;W.step();
       assert.ok(!unsent.crossing&&paperBird.borrowed);
       assert.equal(P.state,'ground');
       assert.equal(IN.drop,0);beach();
    }else if(path==='back')beach();
    else W.resetRun();
    assert.ok(!unsent.crossing&&!paperBird.borrowed);
    assert.ok(W.borrowFlight());
    assert.ok(paperBird.borrowed&&!unsent.crossing);
    beach();
 }
});
