import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot(undefined,C),paper=W.quirePaper();
const lead=C.crewLead,tick=C.crewSeriesStep;
function start(id,raw={},guide=true){
 const route=C.CREW_AIRWAYS[id];
 const book=C.crewReadRecord({port:{visited:true},...raw});
 const q=route.city?C.crewPortBegin(book):C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true}),
    {x:0,z:187,yaw:0,y:paper.bed(0,187)},{quiet:true});
 tick(q,{tap:K.fly});
 assert.ok(q.plane);
 assert.ok(C.crewRoadSelect(q,id,guide));
 return q;
}
function race(q,gas=1,twist=true,observer=null){
 const r=q.plane.race;
 for(let t=0;t<13500&&!r.done;t++){
    const f=q.plane;
    const roll=twist&&r.aim.roll&&!f.roll&&C.crewGap(lead(q),r.aim)<=f.speed*.312;
    const input={y:gas,tap:roll?K.evade:0};
    tick(q,input);
    if(observer)observer(q,r);
 }
 assert.ok(r.done,'Finish on '+C.CREW_AIRWAYS[r.id].name);
 return r;
}
for(const [id,road] of C.CREW_AIRWAYS.entries())test(road.name+' crosses every actual opening in a crosswind and stores an accurate ghost',()=>{
 const q=start(id),advance=q.field.before;
 q.field.before=s=>{advance(s);s.climate.windX=id%2?7:-7;s.climate.windZ=-5;};
 const ref=new Map();
 const r=race(q,1,true,(q,r)=>{
    if(r.lap>=0)ref.set(q.t-r.lap,C.crewFlightFrame(q));
 });
 assert.equal(r.gate,road.marks.length);
 assert.equal(r.twists,r.seals);
 assert.equal(r.miss,0);
 assert.equal(r.flags,7);
 assert.equal(q.book.air.rolls,r.seals);
 const saved=C.crewReadRecord(JSON.parse(JSON.stringify(q.book)));
 const best=saved.air.roads[id];
 assert.equal(best.flags,7);
 assert.equal(best.best,r.done-r.lap);
 assert.ok(best.best<=road.pace*120);
 assert.equal(best.strip.length,(1+Math.ceil(best.best/C.CREW_SKY_FRAME))*12);
 assert.deepEqual(best.splits,r.splits);
 const reel=C.crewWingDecode(best.strip,best.best);
 let last=0,worst=0;
 for(const [t,pose] of ref){
    const b=C.crewGhostPose(reel,t,best.best);
    const dist=Math.hypot(b.x-pose.x,b.y-pose.y,b.z-pose.z);
    worst=Math.max(worst,dist);
    if(t%C.CREW_SKY_FRAME===0||t===best.best){
       assert.ok(dist<.029);
       for(const k of ['yaw','bank','pitch'])assert.ok(Math.abs(Math.sin((b[k]-pose[k])*.5))<.0062);
    }
    if(t)assert.ok(Math.abs(b.bank-last)<.291);
    last=b.bank;
 }
 assert.ok(worst<1.34,'maximum ghost drift '+worst);
 assert.equal(C.crewGhostPose(reel,best.best+1,best.best),null);
 assert.ok(saved.air.distance>651);
 assert.equal(saved.air.visits,road.city?1:2);
});
test('course selection does not move the pilot, steal the other coast or start a timer before the first gate',()=>{
 const q=start(1,{},false),f=q.plane;
 const p=lead(q),x=p.x,z=p.z;
 assert.equal(f.lock,0);assert.equal(f.race.lap,-1);
 assert.equal(C.crewRoadSelect(q,3),false);
 assert.equal(f.race.id,1);
 assert.equal(C.crewRoadSelect(q,0,true),true);
 assert.equal(p.x,x);assert.equal(p.z,z);
 for(let i=0;i<80;i++)tick(q,{});
 assert.equal(f.race.lap,-1);
 tick(q,{tap:K.lock});assert.equal(f.lock,0);
 tick(q,{tap:K.lock});assert.equal(f.lock,1);
 const g=f.race.aim;
 assert.ok(C.crewCrossHoop({...g,ox:g.x,oy:g.y,oz:g.z+1,z:g.z-1},g)<.01);
 assert.ok(C.crewCrossHoop({...g,ox:g.x+30,x:g.x+30,oy:g.y,oz:g.z+1,z:g.z-1},g)>g.r);
 const r=race(q,0,false);
 assert.equal(r.flags,1);
 assert.equal(f.lock,0);
 assert.ok(q.book.air.roads[0].best);
 assert.ok(C.crewRoadSelect(q,-1));
 assert.equal(f.race,null);
});
test('a faster delivery takes the strip, stamp rights survive and a malformed strip cannot spoil a good split',()=>{
 const q=start(2),r=race(q,0,true),old=C.crewReadRecord(q.book);
 assert.equal(r.flags,5);
 const other=start(2,{air:old.air,hand:1});
 assert.ok(other.plane.race.reel);
 const fast=race(other,1,false),newer=other.book;
 assert.ok(fast.record&&fast.delta<0);
 assert.equal(fast.flags,3);assert.equal(newer.air.roads[2].flags,7);
 const row=newer.air.roads[2],copy=structuredClone(newer);
 assert.equal(row.role,4);
 copy.air.roads[2].strip='!'+row.strip.substring(1);
 const safe=C.crewReadRecord(copy);
 assert.equal(safe.air.roads[2].strip,'');
 assert.equal(safe.air.roads[2].best,row.best);
 assert.equal(C.crewReadRecord({air:{roads:[null,{},7]}}).air.roads[0].best,0);
 assert.ok(!C.crewWingDecode('A'.repeat(row.strip.length),row.best));
 for(const join of [C.crewJoinBooks(newer,old),C.crewJoinBooks(old,newer),C.crewJoinBooks(safe,newer)]){
    assert.equal(join.air.roads[2].strip,row.strip);
    assert.equal(join.air.roads[2].flags,7);
    assert.deepEqual(join.air.roads[2].splits,row.splits);
    assert.equal(join.air.pilots,17);
 }
});
test('the first air desk honours a returning pilot, and a new arrival still receives the introduction on landing',()=>{
 const old=C.crewReadRecord({port:{visited:true,lead:1},hand:2}),q=C.crewAirArrival(old);
 assert.equal(C.crewRole(lead(q)),5);assert.ok(q.plane);
 const b=C.crewReadRecord(),story=C.crewAirArrival(b);
 assert.ok(story.plane&&story.port.afterFlight);
 for(let i=0;i<83;i++)tick(story,{});
 tick(story,{tap:K.fly});
 tick(story,{tap:K.jump});
 for(let i=0;i<330&&!story.port.dialog;i++)tick(story,{});
 assert.equal(story.port.dialog?.kind,'arrival');
});
for(const paint of [0,C.CREW_PIPER])test((paint?'Piper':'Skylark')+' ghost fits the live mount and vanishes when the pilot steps out',()=>{
 const q=start(0);
 const r=race(q);
 // A stored Skylark flight can race against a newly earned Piper.
 q.book.air.sound.notes=q.book.air.sound.gold=511;
 assert.ok(C.crewLiveryApply(q.book,paint));
 const p=start(0,{air:q.book.air}),v=C.crewStage(p.field,0);
 assert.equal(p.book.air.paint,paint);
 C.crewReadyPortrait({view:v,q:p});
 const draw=()=>{
    C.crewShowActors(v,p);C.crewFollow(v,p,.026,1.6);C.crewFX(v,p);
 };
 const order=new Set();
 for(let i=0;i<2701;i++){
    tick(p,{});
    if(i%68===0){
       draw();order.add(v.airHoops.findIndex(g=>g.visible));
       assert.equal(v.airHoops.filter(g=>g.visible).length,1);
    }
 }
 assert.equal(order.size,2);
 assert.ok(v.runner.mesh.visible);
 assert.equal(!!v.runner.living,!!paint);
 assert.ok(v.runner.mesh.geometry===v.lark.mesh.geometry,'The replay follows the current mount');
 assert.ok(v.runner.mesh.material!==v.lark.mesh.material);
 assert.ok(v.runner.mesh.material.transparent);
 assert.equal(p.plane.race.old,r.done-r.lap);
 tick(p,{tap:K.fly});draw();
 assert.ok(!v.runner.mesh.visible&&v.airHoops.every(g=>!g.visible));
 C.crewCloseStage(v);
});
