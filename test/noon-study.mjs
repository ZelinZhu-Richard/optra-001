import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {dialWalk} from './noon-route.mjs';

const w=boot('2026-12-28');
function beforeAfter(a){
 return structuredClone([a.P,a.IN,a.SKY,a.clock,a.trip,a.STAT,a.journal,
    a.THINGS.map(p=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.load,p.wet,p.burning,p.heat,p.gone])]);
}
function loseTo(a,kind,level=1,move=()=>{}){
 assert.ok(a.visitNoon(level,true));
 const n=a.trip.noon;
 n.coat=1;
 n.act=['paw','roar'].includes(kind)?0:kind==='eclipse'?2:1;
 n.life=a.noonLife(n);
 a.noonCast(n,kind);
 for(let j=0;j<875&&!a.noonEnded(n);j++){
    move(a,j,n);a.step();
 }
 assert.equal(n.scene,'lost',kind);
 const reel=a.hourLast(n);
 assert.equal(reel.kind,kind);
 assert.equal(reel.level,level);
 assert.ok(reel.lethal);
 assert.ok(reel.len<=a.hourFrameCount&&reel.frames.length===reel.len+1);
 return reel;
}
function runOut(a,b,tap=-1,controls){
 while(!b.ready&&b.at<b.reel.len+845)a.hourPlayTick(b,controls?.(b),b.at===tap);
 assert.ok(b.ready,'infinite branch');
 const p=b.frame.p;
 for(const k of ['x','y','z','vx','vy','vz','stam','yaw'])assert.ok(Number.isFinite(p[k]),k);
 return b.answer;
}
function repeat(a,reel){
 const run=a.hourFork(reel);
 while(!run.answer&&run.at<reel.len){
    const p=run.frame.p,b=reel.frames[run.at];
    for(const k of ['x','y','z','vx','vy','vz','state','stam'])assert.equal(p[k],b.p[k],k+' at '+run.at);
    assert.equal(b.n.life,run.frame.n.life);
    assert.equal(run.frame.n.bow,b.n.bow);
    a.hourPlayTick(run);
 }
 assert.equal(run.answer,'hit');
 assert.equal(run.at,reel.len);
 assert.equal(run.stop.n.move.kind,reel.kind);
 assert.equal(run.stop.p.x,reel.point.x);assert.equal(run.stop.p.z,reel.point.z);
 return run;
}
function scan(a,r){
 const plan=a.hourTrace(r);
 for(let i=0;!plan.done&&i<100;i++)plan.step(3);
 assert.ok(plan.done);
 for(const b of plan.bands)for(let i=b.from;i<b.to;i++){
    assert.equal(plan.probes[i],b.tag);
    const f=a.hourFork(r,i);
    const expected=b.tag==='gold'?'returned':'slipped';
    assert.equal(runOut(a,f,i),expected,r.kind+' from '+i);
    assert.equal(f.pressed,i);
 }
 return plan;
}
for(const kind of Object.keys(w.noonAttacks))test('The last '+kind+' replays at record speed and its marked interventions work in all three difficulties',()=>{
 for(let level=0;level<3;level++){
    const r=loseTo(w,kind,level);
    const snap=beforeAfter(w),memory=structuredClone(r);
    repeat(w,r);
    const plan=scan(w,r);
    assert.ok(plan.bands.some(b=>b.tag==='gold'));
    const last=r.frames.at(-1);
    w.hourWith(last,()=>{
       const hot=w.noonPattern(last.n).find(z=>z.key===r.key);
       assert.ok(hot&&!hot.spent&&w.noonZone(hot,last.p).hit);
    });
    assert.deepEqual(beforeAfter(w),snap);
    assert.deepEqual(r,memory);
    assert.equal(w.hourLast(w.trip.noon),r);
 }
});

test('A moving courier can break away from the recording and dodge instead of returning a hit',()=>{
 const r=loseTo(w,'paw',1,(a,i)=>{a.IN.x=i<33?1:0;});
 repeat(w,r);
 const run=w.hourFork(r,0);
 const result=runOut(w,run,-1,()=>({x:1,sprint:true}));
 assert.equal(result,'clear');
 assert.ok(Math.hypot(run.frame.p.x-r.point.x,run.frame.p.z-r.point.z)>6);
 assert.equal(w.trip.noon.scene,'lost');
 assert.equal(w.trip.noon.coat,0);
 assert.ok(!w.journal.noon);
});

test('Jump, unfold and use the borrowed Rookery beat inside an alternate ending',()=>{
 const r=loseTo(w,'roar');
 const run=w.hourFork(r,r.len-103);
 const result=runOut(w,run,-1,b=>{
    const t=b.at-b.from;
    return {jump:+(t===0||t===21),grab:+(t===35)};
 });
 assert.equal(result,'clear');
 assert.equal(run.frame.n.stats.beats,1);
 assert.equal(w.trip.noon.stats.beats,0);
 assert.equal(w.trip.beat,0);
});

test('A body still replays when the original miss came from above during a shot',()=>{
 const r=loseTo(w,'ray',1,(a,i)=>{
    a.IN.jump=+(i===86||i===110);
    a.IN.grab=+(i===127);
    a.IN.nock=+(i%97<80);
 });
 assert.equal(r.frames.at(-1).p.state,'glide');
 const run=repeat(w,r);
 assert.ok(run.frame.n.stats.beats&&run.frame.n.stats.shots);
 assert.deepEqual(run.stop.n.flying,r.frames.at(-1).n.flying);
});

test('Six strokes uses genuine casts at the chosen difficulty without waking the island',()=>{
 const v=boot('2026-12-29');
 dialWalk(v);
 const before=beforeAfter(v);
 for(const i of [-1,6,1.1,'2',NaN])assert.equal(v.hourDrill(1,i),null);
 for(const level of [-1,3,1.1,'1',NaN])assert.equal(v.hourDrill(level,1),null);
 for(let level=0;level<3;level++){
    for(const [i,kind] of v.hourStrokes.entries()){
       const r=v.hourDrill(level,i);
       assert.equal(r.kind,kind);
       assert.equal(r.level,level);
       assert.equal(r.frames.at(-1).n.coat,1);
       assert.ok(r.lethal&&r.len>0&&r.len<=v.hourFrameCount);
       const run=v.hourFork(r,0);
       assert.equal(runOut(v,run),'hit');
       assert.equal(run.at,r.len);
       const plan=v.hourTrace(r);plan.step(r.len);
       const b=plan.bands.find(b=>b.tag==='gold');
       assert.ok(b);
       const when=(b.from+b.to-1)>>1;
       const trail=v.hourPath(r,when);
       assert.equal(trail.length,11);
       const take=v.hourFork(r,when);
       for(let j=0;j<40;j++)v.hourPlayTick(take,null,!j);
       assert.equal(take.frame.p.x,trail[10].x);
       assert.equal(take.frame.p.y,trail[10].y);
       assert.equal(take.frame.p.z,trail[10].z);
       assert.equal(runOut(v,take),'returned');
       const tutor=v.hourFork(r);
       assert.equal(runOut(v,tutor,-1,b=>v.hourExample(b)),'clear',kind);
       const stats=tutor.frame.n.stats;
       if(!i)assert.equal(stats.white,1);
       if(i===3)assert.equal(stats.storms,1);
       if(i===5)assert.equal(stats.beats,1);
       if(kind==='scythe'||kind==='eclipse')assert.ok(r.len-b.from>[.295,.199,.161][level]*120,'early perfect return');
    }
 }
 assert.deepEqual(beforeAfter(v),before);
 assert.equal(v.trip.noon,null);
});

test('The paused adventure keeps its last heart loss in memory and none of it reaches a save',()=>{
 const v=boot('2027-03-09');
 dialWalk(v);
 assert.ok(v.startNoon(0,true));
 const n=v.trip.noon;
 while(!n.stats.hurt&&n.seconds<7)v.step();
 const r=v.hourLast(n);
 assert.ok(r&&!r.lethal);
 assert.equal(n.coat,9);
 assert.equal(r.len,360);
 const save=structuredClone(v.snapshot());
 const before=beforeAfter(v);
 const run=v.hourFork(r,r.len-2);
 assert.equal(runOut(v,run,r.len-2),'returned');
 assert.equal(n.stats.parries,0);
 assert.deepEqual(beforeAfter(v),before);
 assert.deepEqual(v.snapshot(),save);
 assert.ok(v.loadRecord(v.unpackJourney(v.packJourney(save))));
 assert.equal(v.trip.noon.stats.hurt,1);
 assert.equal(v.trip.noon.coat,9);
 assert.equal(v.hourLast(v.trip.noon),null);
});

test('A cut between seals never splices the previous actor into a short clip',()=>{
 const v=boot('2027-04-18');
 v.visitNoon(2,true);
 const n=v.trip.noon;
 for(let i=0;i<160;i++)v.step();
 n.act=1;
 n.turn=0;n.move=null;v.noonCast(n,'ray');
 for(let i=0;i<270&&!n.stats.hurt;i++)v.step();
 const r=v.hourLast(n);
 assert.ok(r.len>100&&r.len<230);
 assert.ok(r.frames.every(f=>f.n.act===1));
 repeat(v,r);
});

test('When Slip is on cooldown the timeline promises no return',()=>{
 const r=loseTo(w,'paw',2,(a,j,n)=>{if(j===1)n.step=3;});
 const plan=w.hourTrace(r);
 plan.step(r.len);
 assert.deepEqual(plan.bands,[]);
 repeat(w,r);
});

test('A failed nested view cannot strand the courier in someone else’s memory',()=>{
 const r=loseTo(w,'paw');
 const snap=beforeAfter(w);
 const calls=[];
 w.onNoon(k=>calls.push(k));
 assert.throws(()=>w.hourWith(r.frames[1],()=>{
    assert.equal(w.clock,r.frames[1].clock);
    w.hourWith(r.frames[3],()=>{throw new Error('lost page');});
 }),/lost page/);
 assert.deepEqual(beforeAfter(w),snap);
 assert.equal(w.hourLast(w.trip.noon),r);
 w.visitNoon(0,true);
 assert.deepEqual(calls,['ready']);
 w.onNoon(()=>{});
});
