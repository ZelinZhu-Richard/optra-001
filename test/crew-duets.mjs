import {crewBoot} from './crew-core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const C=crewBoot(),K=C.CREW_KEY,h=C.crewLead;
const fresh=(front=0,arm=0,z=2.35,hand=15,kind='dummy')=>C.crewNew({
 front,hand,pos:{z},book:{otherArms:Array(4).fill(arm)},foes:[[kind,0,0]]
});
function play(q,n,k={}){
 for(let j=0;j<n&&!q.outcome;j++)C.crewStep(q,typeof k==='function'?k(j,q):k);
 return h(q);
}
const fire=(key,hold=0)=>j=>({tap:j?0:key,held:j<hold?key:0});
const events=(q,key)=>q.events.filter(e=>e.type===key);

test('eight playable people share exactly four sets of vitals, including when a reserve scores',()=>{
 for(let hand=0;hand<16;hand++){
    const q=fresh(0,0,2.35,hand);
    assert.equal(new Set(q.roster.map(b=>b.id)).size,8);
    assert.equal(new Set(q.roster.map(b=>C.crewBio(b).name)).size,8);
    for(let i=0;i<4;i++){
       const a=q.heroes[i],b=q.reserve[i];
       assert.equal(a.role,C.crewActorRole(hand,i));
       assert.equal(a.slot,b.slot);
       assert.equal(q.roster[b.role],b);
       assert.equal(a.max,C.crewBio(a).hp);
       a.hp-=89;C.crewMend(q,b,22);
       assert.equal(a.max-a.hp,67);
       a.energy=4;C.crewEnergy(b,27);assert.equal(a.energy,31);
       b.skill=84;a.skill=47;a.burstWait=180;b.dodgeLock=65;
       play(q,5);
       assert.deepEqual([a.skill,b.skill,b.burstWait,a.dodgeLock],[42,79,175,60]);
    }
 }
});
test('a handoff is a real change of body, never a revive or an extra burst',()=>{
 for(let i=0;i<4;i++){
    const q=fresh(i),a=h(q);
    a.hp=33;a.energy=79;a.skill=740;q.focus=q.foes[0].id;
    play(q,1,fire(K.handoff));
    assert.equal(q.front,i);assert.equal(h(q).role,i);assert.equal(q.reserve[i],a);
    assert.equal(h(q).hp,33);assert.equal(h(q).energy,79);
    assert.equal(h(q).skill,0);
    assert.equal(q.focus,q.foes[0].id);
    play(q,110);
    h(q).hp=0;C.crewFall(q,h(q));
    assert.notEqual(q.front,i);assert.equal(a.hp,0);
    assert.equal(q.stats.falls,1);
 }
});
test('the departing actor can finish a skill while the other hand signs in the same colour',()=>{
 for(const mask of [0,15])for(let i=0;i<4;i++){
    const q=fresh(i,0,2.35,mask),old=h(q);
    play(q,4,fire(K.skill));const u=old.action;
    play(q,1,fire(K.handoff));const a=h(q);
    assert.equal(q.hand,mask^1<<i);assert.equal(a.slot,i);
    assert.equal(old.action,u);assert.equal(a.action.key,'tag');
    play(q,215);
    const roles=new Set(events(q,'strike').map(e=>e.role));
    assert.deepEqual(roles,new Set([i,i+4]));
    assert.equal(q.signs,1<<i);
    assert.ok(!old.action&&!old.fade&&!old.stay&&old.skill);
    assert.equal(q.stats.handoffs,1);
    assert.equal(q.stats.links,0);
    assert.equal(q.stats.duets,0);
 }
});
test('timed transfers in all eight directions pay once, only on contact',()=>{
 for(const mask of [0,15])for(let i=0;i<4;i++){
    const q=fresh(i,0,2.35,mask);
    play(q,302,j=>({tap:j===0?K.cut:j===26?K.handoff:0}));
    assert.equal(q.stats.duets,1);assert.equal(q.stats.links,1);
    assert.equal(events(q,'duet').length,1);
    assert.equal(events(q,'duet')[0].fromRole,q.reserve[i].role);
    const solo=fresh(i,0,52,mask);solo.assist=46;
    play(solo,306,fire(K.handoff));
    assert.equal(solo.stats.duets,0);
    assert.equal(solo.stats.handoffs,1);
 }
});
test('two skills and a switch still make all six reactions in either order with every pair of actors',()=>{
 for(const {pair:[i,j],name} of C.CREW_PAIRS)for(const hand of [0,15,1<<i,1<<j]){
    for(const [x,y] of [[i,j],[j,i]]){
       const q=fresh(x,0,2.35,hand);
       play(q,285,j=>({tap:j===0?K.skill:j===63?C.CREW_TAGS[y]:j===122?K.skill:0}));
       assert.ok(q.stats.react[C.CREW_PAIR_ID[x][y]]>0,name+' '+x+' '+y+' '+hand);
       assert.equal(q.signs,1<<i|1<<j);
    }
 }
});
test('partners finish their own strings, full charges, four bursts and the shared seal',()=>{
 for(let i=0;i<4;i++){
    const q=fresh(i);
    play(q,448,{held:K.cut});
    const keys=events(q,'swing').map(e=>e.key),length=C.CREW_CHAIN[4+i];
    assert.deepEqual(keys.slice(0,length),C.CREW_NAMES.slice(0,length));
    assert.equal(keys[length],'one');
    assert.ok(q.stats.damage>900);assert.equal(q.signs,1<<i);
    const amounts=[17,C.crewDrawTime(h(q))+4,143].map(age=>{
       const b=fresh(i);play(b,age+216,fire(K.heavy,age));return b.stats.damage;
    });
    assert.ok(amounts[1]>amounts[2]&&amounts[2]>amounts[0]);
    const u=fresh(i);h(u).energy=100;
    play(u,542,fire(K.burst));assert.ok(u.stats.damage>=815);
    assert.equal(u.stats.bursts[i],1);assert.ok(h(u).burstWait>0);
    const r=fresh(i);r.team=100;r.signs=15;
    play(r,350,fire(K.chorus));assert.equal(r.stats.chorus,1);
    assert.ok(r.stats.damage>1450);
 }
});
test('old books keep all four leads and new weapon rights are derived on import',()=>{
 const b=C.crewReadRecord({otherArms:[1,2,-5,3]});
 assert.equal(b.hand,0);assert.deepEqual(b.otherArms,[1,0,0,0]);
 assert.equal(C.crewArmCount(b,true),12);
 for(let i=0;i<4;i++){
    const n=C.crewArmPage(i+4,2);
    assert.ok(n>=0);
    b.pages[n][0].flags|=1;
    assert.ok(C.crewArmOwned(b,4+i,2));
    b.port.sent|=1<<i;
    assert.ok(C.crewArmOwned(b,4+i,3));
 }
 b.otherArms=[2,3,2,3];b.hand=11;
 const copy=C.crewJoinBooks(C.crewReadRecord(),JSON.parse(JSON.stringify(b)));
 assert.deepEqual(copy.otherArms,b.otherArms);
 assert.equal(copy.hand,11);
 assert.deepEqual(C.crewNew({book:copy}).heroes.map(a=>a.role),[4,5,2,7]);
});

test('Calder builds heat per fist, spends it at impact and can leave the furnace behind',()=>{
 for(let arm=0;arm<4;arm++){
    const q=fresh(0,arm);
    play(q,181,{held:K.cut});const a=play(q,45);
    assert.equal(a.pips,6);
    const before=q.stats.damage;
    play(q,59,fire(K.heavy,56));
    assert.equal(a.pips,6);
    play(q,175);
    assert.equal(a.pips,0);assert.ok(q.stats.damage-before>570);
    assert.equal(q.effects.some(e=>e.kind==='coal'),arm===0);
    assert.equal(events(q,'steam').length,1);
    assert.equal(events(q,'steam')[0].count,6);
    if(arm===2)assert.ok(q.stats.damage-before>760);
 }
});
test('vault, air juggling, a charged plunge and the Tailwind rebound use the same physics as the court',()=>{
 for(const arm of [0,1,2,3]){
    const q=fresh(1,arm,2.35,15,'lance'),a=h(q);q.foes[0].hp=9000;
    play(q,191,j=>({tap:j?0:K.skill,held:K.cut}));
    assert.ok(a.y>2&&a.pips===3);
    if(arm===0)assert.ok(a.skill<180);
    play(q,116,fire(K.heavy,59));
    assert.equal(a.pips,0);
    assert.equal(events(q,'ring').filter(e=>e.kind==='plunge').length,1);
    assert.equal(a.vy>6,arm===1);
 }
});
test('a lance diving from sixty metres can leave the lead, hit the ground once, recover and switch back',()=>{
 const q=fresh(1,1),a=h(q);a.y=61;a.ground=false;a.pips=3;
 play(q,465,j=>({tap:j===0?K.heavy:j===30?K.handoff:0}));
 assert.equal(events(q,'ring').filter(e=>e.kind==='plunge').length,1);
 assert.ok(!a.action&&!a.stay&&!a.pips);
 assert.equal(C.crewHandoff(q),true);
 assert.equal(h(q),a);
});
test('Vale casts four physical rays with the chart. Umbra trades persistent stars for an implosion',()=>{
 for(let arm=0;arm<4;arm++){
    const q=fresh(2,arm,6.8);
    play(q,123,fire(K.skill));const chart=q.stars;
    assert.equal(chart.nodes.length,3);assert.equal(chart.lines.length,3);
    assert.equal(chart.life,arm===2?1000:760);
    const n=q.stats.damage;
    play(q,180,fire(K.heavy,78));
    assert.equal(events(q,'ray').length,4);assert.ok(q.stats.damage-n>610);
    assert.equal(!!q.stars,arm!==1);
    if(arm===1)assert.ok(q.stats.damage-n>950);
    for(const e of events(q,'ray'))assert.ok([e.to.x,e.to.y,e.to.z].every(Number.isFinite));
 }
});
test('a moving edge heals a crossing and walls stop the ray',()=>{
 const q=fresh(2,0,6.8),a=h(q);play(q,102,fire(K.skill));
 const [u,v]=q.stars.nodes;
 a.hp-=283;a.x=(u.x+v.x)*.5;a.z=(u.z+v.z)*.5;
 const hp=a.hp;play(q,12);
 assert.equal(a.hp-hp,74);
 const p=fresh(2,0,7.1),b=h(p);C.crewBegin(p,b,'heavy');
 p.field.walls.push({x:0,y:-1,z:3.61,r:1.64,top:7});
 play(p,148);const e=events(p,'ray')[0];
 assert.ok(e.to.z>4.92);
 assert.equal(p.stats.damage,0);
});
test('Fenna guards from the front, reflects an on-time bolt and takes a late hit',()=>{
 const catchAt=start=>{
    const q=fresh(3,0,7.1,15,'quill');
    play(q,277,j=>({tap:j===start?K.heavy:0,held:j>=start?K.heavy:0}));
    return q;
 };
 const early=catchAt(131),on=catchAt(178),late=catchAt(188);
 assert.equal(early.stats.blocks,1);assert.equal(early.stats.parries,0);
 assert.equal(on.stats.blocks,1);assert.equal(on.stats.parries,1);
 assert.equal(h(on).pips,2);
 assert.ok(on.foes[0].hp<early.foes[0].hp);
 assert.equal(late.stats.blocks,0);assert.ok(h(late).hp<h(on).hp);
 const p=fresh(3,1,2.1);play(p,27,fire(K.heavy,27));
 const a=h(p);
 C.crewHurt(p,a,{x:a.x,z:a.z+2,y:a.y,id:42},{kind:'cut',power:50});
 assert.equal(p.stats.blocks,0);assert.equal(a.hp,a.max-50);
});
test('each fourth tool gives something different to the other member of its own pair',()=>{
 for(let i=0;i<4;i++){
    const q=fresh(i,3),a=h(q);
    a.pips=C.CREW_PIP_MAX[i];a.hp-=491;a.energy=15;
    if(i===2)play(q,46,fire(K.skill));
    const before=a.hp;
    play(q,1,fire(K.handoff));
    assert.equal(q.front,i);assert.equal(h(q).role,i);
    if(i===0){assert.equal(a.hp-before,258);assert.equal(a.energy,39);}
    if(i===1)assert.equal(q.shots.filter(b=>b.ownerRole===5).length,3);
    if(i===2)assert.equal(q.stars.fast,q.t+360);
    if(i===3){assert.equal(q.ward,384);assert.equal(q.answer.n,3);}
 }
});

test('a timed tag keeps its duet even if the arrow or star lands long after recovery',()=>{
 for(const i of [1,2])for(const z of [18,25]){
    const q=fresh(i,0,z,i===2?0:15);
    q.assist=39;
    const a=play(q,68,fire(K.handoff));
    assert.equal(q.stats.duets,0);
    assert.equal(a.action,null);
    assert.equal(q.shots.length,1);
    const b=q.shots[0],promise=b.hit.duet;
    assert.equal(promise.from,q.reserve[i].role);
    assert.ok(!promise.spent);
    play(q,145,fire(K.skill));
    assert.equal(q.stats.duets,1);
    assert.equal(events(q,'duet').length,1);
    assert.ok(promise.spent);
 }
});
test('a volley spends a single duet and cannot borrow credit from a subsequent handoff',()=>{
 const q=fresh(1,0,17);
 q.assist=29;
 const a=play(q,31,fire(K.handoff));
 const arrow=q.shots[0],promise=arrow.hit.duet;
 q.shots.push({...arrow,id:++q.next,crossed:new Set()});
 assert.equal(promise,a.action.duet);
 play(q,87);
 assert.equal(q.stats.ranged,2);assert.equal(q.stats.duets,1);
 const q2=fresh(1,0,17);
 const actor=play(q2,16,fire(K.handoff));
 assert.equal(q2.shots[0].hit.duet,null);
 const arm={from:5,spent:false};
 actor.action.duet=arm;
 actor.action.age=0;
 q2.shots[0].speed=125;
 play(q2,16);
 assert.equal(q2.stats.ranged,1);
 assert.ok(!arm.spent);assert.equal(q2.stats.duets,0);
});
