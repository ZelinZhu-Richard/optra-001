import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';
const C=crewBoot(),K=C.CREW_KEY,W=boot('2026-12-27',C),paper=W.quirePaper(),lead=C.crewLead;
function base(city,options={}){
 const b=C.crewReadRecord({port:{visited:true},crane:{rows:[{wins:1}]},...options});
 if(city){const q=C.crewPortBegin(b);q.port.dialog=null;return q;}
 return C.crewCarbonBegin(paper,b,W.readCarbonLedger({visited:true,lead:b.front}),
    {x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
}
function run(q,n,tap=0,held=0){
 for(let i=0;i<n;i++)C.crewSeriesStep(q,{tap:i?0:tap,held});
}
function cast(q){run(q,1,K.keeper);assert.equal(lead(q).role,8);return lead(q);}
function match(glass=0){
 const q=C.crewVigilBegin(C.crewReadRecord(),1,glass);
 delete q.field.after;
 q.foes=[];
 const a=lead(q),o=C.crewFoe(q,'lance',a.x,a.z-2.37,{hp:12000,wait:2000,aware:true});
 q.focus=o.id;return {q,a,o};
}
test('a real crane win is required on either shore. The letter skin is separately gated',()=>{
 for(const city of [false,true]){
    const q=base(city,{crane:{clear:true,guest:true,home:true,rows:[{wins:-2}]}});
    run(q,1,K.keeper);assert.equal(lead(q).role,0);assert.ok(!q.keeper);
    assert.equal(C.crewRoleArm(q.book,8),0);
    const other=base(city,{crane:{guest:true,rows:[{wins:1}]}});
    assert.equal(cast(other).arm,0);
    const signed=base(city,{crane:{guest:true,home:true,rows:[{wins:1}]}});
    assert.equal(cast(signed).arm,1);
    const wing=base(city);
    if(!city){C.crewAlbaBegin(wing,{arrive:false});run(wing,2,K.keeper);assert.notEqual(lead(wing).role,8);}
 }
});
test('a menu return waits through a full switch cooldown, can be superseded and never switches twice',()=>{
 for(const city of [false,true]){
    const q=base(city);
    q.tagCool=74;
    C.crewKeeperReturn(q);run(q,55);
    assert.equal(lead(q).role,0);
    run(q,27);assert.equal(lead(q).role,8);
    C.crewKeeperReturn(q);run(q,137);
    assert.equal(lead(q).role,8);assert.equal(q.stats.switches,1);
    const b=base(city);b.tagCool=41;
    C.crewKeeperReturn(b);run(b,27);run(b,190,K.sen);
    assert.equal(lead(b).role,1);assert.equal(b.stats.switches,1);
 }
});
test('all sixteen formations, both shores and every lead can seat and retire the visitor without touching the original eight',()=>{
 for(const city of [false,true])for(let hand=0;hand<16;hand++){
    const q=base(city,{hand,front:(hand>>1)%4}),home=q.heroes.slice(),reserve=q.reserve.slice();
    const original=q.roster.slice();
    const a=cast(q),ember=home[0];
    assert.equal(q.ember,ember);
    assert.equal(q.people.length,9);
    assert.equal(q.roster.length,8);assert.equal(C.CREW_ROSTER.length,8);
    assert.equal(q.hand,hand);
    assert.ok(!C.crewPartner(a));
    assert.equal(C.crewOwner(q,{role:8}),a);
    for(const k of ['hp','energy','burstWait','evade','rushWait','dodgeLock']){
       a[k]=42;assert.equal(ember[k],42);assert.equal(q.reserve[0][k],42);
       ember[k]=17;assert.equal(a[k],17);
    }
    q.keeper.skill=222;
    run(q,116);assert.equal(a.skill,106);
    run(q,1,hand&1?K.tuck:K.handoff);
    assert.equal(lead(q),ember);
    assert.ok(!q.ember);
    for(let i=0;i<4;i++){
       assert.equal(q.heroes[i],home[i]);assert.equal(q.reserve[i],reserve[i]);
    }
    original.forEach((actor,i)=>assert.equal(q.roster[i],actor));
    assert.equal(q.book.hand,hand);
    assert.equal(q.stats.handoffs,0);
    run(q,108,K.sen);
    assert.equal(a.skill,0);
 }
});
test('a fallen Ember seat cannot be bypassed or revived by switching. A lantern brings it back normally',()=>{
 const {q,a,o}=match(1);
 a.rain=3;a.hp=1;a.safety=0;C.crewHurt(q,a,o,{power:999});
 assert.equal(a.hp,0);assert.equal(a.rain,0);
 assert.equal(q.heroes[0].hp,0);assert.ok(!q.ember);assert.notEqual(q.front,0);
 q.foes=[];run(q,166);run(q,1,K.keeper);
 assert.notEqual(lead(q).role,8);assert.equal(a.hp,0);
 C.crewHealParty(q,35,true);run(q,71);
 assert.equal(cast(q),a);assert.equal(a.hp,q.roster[0].hp);assert.ok(a.hp>0);
});
test('the canopy catches only frontal, parryable threats early in the draw and reflects a projectile once',()=>{
 for(const [age,front,allow,ok] of [[1,true,true,false],[2,true,true,true],[38,true,true,true],
    [39,true,true,false],[20,false,true,false],[18,true,false,false]]){
    const {q,a,o}=match();a.hp-=211;
    C.crewBegin(q,a,'draw');a.action.age=age;
    const n=a.hp,shot={power:80,kind:'shot',dir:front?Math.PI:0,allow};
    C.crewHurt(q,a,o,shot);
    assert.equal(q.stats.parries,Number(ok));
    assert.equal(q.shots.length,Number(ok));
    if(!ok){assert.ok(a.hp<n);continue;}
    assert.equal(a.hp,n+73);
    assert.equal(a.rain,3);
    C.crewHurt(q,a,o,shot);
    assert.equal(q.shots.length,1);
    assert.equal(q.shots[0].ownerRole,8);
    assert.equal(q.shots[0].target,o.id);
 }
});
test('a heavy can spend its rain after switching. The delayed bolts stay with Iro',()=>{
 const {q,a}=match();
 C.crewKeeperCharge(q,a,3);C.crewBegin(q,a,'draw');a.action.age=C.crewDrawTime(a);
 C.crewReleaseDraw(q,a);assert.equal(a.rain,0);assert.equal(a.action.drops,3);
 run(q,203,K.sen);
 assert.equal(lead(q).role,1);
 assert.equal(q.events.filter(e=>e.type==='wireBolt').length,4);
 assert.ok(q.events.some(e=>e.type==='strike'&&e.kind==='rainbolt'&&e.role===8));
});
test('a new wall blocks the exact wire. Each crossing grants at most one pulse per cooldown',()=>{
 const {q,a,o}=match();
 const s={p:{x:0,y:0,z:0,height:1.96},hit:new Map(),paid:0};
 const line=()=>C.crewKeeperLine(q,a,s,s.p,a,false);
 q.field.walls.push({x:0,z:2,r:.66,y:-.1,top:4});
 assert.equal(line(),false);assert.equal(q.stats.hits,0);
 q.field.walls.length=0;
 assert.equal(line(),true);assert.equal(q.stats.hits,1);assert.equal(a.rain,1);
 line();assert.equal(q.stats.hits,1);
 q.t+=79;line();assert.equal(q.stats.hits,2);assert.equal(a.rain,2);
 q.t+=80;o.x=4;line();assert.equal(q.stats.hits,2);
 o.x=0;a.x=25;assert.equal(line(),false);assert.equal(q.stats.hits,2);
});
test('Rain glass discharges once per new colour. The crimson parasol gives healing instead',()=>{
 for(const arm of [0,1]){
    const {q,a}=match(arm);
    run(q,92,K.skill);
    assert.equal(q.weatherwire.wire.arm,arm);assert.ok(a.rain>0);
    run(q,130,K.sen);run(q,111,K.miri);run(q,114,K.sen);
    assert.equal(q.weatherwire.wire.marks,arm?7:1);
    const bolts=q.events.filter(e=>e.type==='wireBolt');
    assert.equal(bolts.length,arm?2:0);
    for(const bolt of bolts)assert.equal(bolt.arm,arm);
 }
});
test('the cage holds its own geometry and collapses once after the caster leaves',()=>{
 const {q,a}=match();
 run(q,212,K.burst);
 const e=q.weatherwire.eye;
 assert.equal(e.nodes.length,3);
 assert.ok(e.live.every(Boolean));assert.equal(a.energy,0);
 run(q,421,K.miri);assert.equal(lead(q).role,2);
 assert.equal(q.events.filter(e=>e.type==='wireEnd').length,1);
 assert.ok(!q.weatherwire);
});
test('air desk, archive and stag recover the correct equipped pilot without a free dodge',()=>{
 for(const city of [false,true])for(const hand of [0,15]){
    for(const pass of ['air','mount','archive']){
       if(pass==='archive'&&!city)continue;
       const q=base(city,{hand,hart:{rows:[[{clears:1,flags:1}]]}});
       const home=lead(q),a=cast(q);run(q,100);
       assert.equal(a.safety,0);assert.equal(a.role,8);
       const ok=pass==='air'?C.crewFlightBegin(q):pass==='archive'?C.crewArchiveStart(q):C.crewMount(q,a);
       assert.ok(ok,pass);
       assert.equal(lead(q),home);assert.ok(!q.ember);
       assert.equal(q.hand,hand);
       assert.equal(lead(q).role,hand===15?4:0);
       assert.equal(a.fade,0);
       run(q,12,K.keeper);assert.equal(lead(q),home);
    }
 }
});
