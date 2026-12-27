import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY,W=boot(undefined,C),S=W.quirePaper();
const h=C.crewLead,step=C.crewSeriesStep;
const base=(city=false,options={})=>{
 const b=C.crewReadRecord({port:{visited:true},...options});
 if(city){let q=C.crewPortBegin(b);q.port.dialog=null;return q;}
 return C.crewCarbonBegin(S,b,W.readCarbonLedger({visited:true,lead:b.front}),{x:0,z:187,y:S.bed(0,187),yaw:0},{quiet:true});
};

function homeAt(i){
 const r=base(i>3),a=h(r),p=C.crewBenches(r)[i%4];
 Object.assign(a,{x:p.x,y:p.y,z:p.z,yaw:p.turn,ground:true});
 return r;
}
const bench=i=>C.crewFoldStart(homeAt(i),i);
const play=(q,n,key=0,hold=0)=>{for(let j=0;j<n&&!q.outcome;j++)step(q,{tap:!j?key:0,held:j<hold?key:0})}
const tryJob=(i,q)=>{
 if(i===4)play(q,201,K.cut,166);
 play(q,i===5?73:i===6?218:i===7?147:123,K.skill);
 if(i===2)play(q,94,K.tuck);
 if(i===3)play(q,88,K.cut,42);
 if(i===5)play(q,148,K.cut,118);
 play(q,463,K.heavy,i===1?101:36);
}

test('the same use key finds all eight benches on real static ground, clear of the story posts',()=>{
 for(let i=0;i<8;i++){
    const p=homeAt(i),a=h(p),c=p.port||p.carbon;
    C.crewRemember(a);
    play(p,191);
    assert.equal(c.threat,0);
    assert.equal(c.focus.kind,'fold');
    assert.equal(c.focus.id,i);
    assert.ok(a.ground&&!a.swim&&!a.climb);
    play(p,1,K.use);
    assert.deepEqual(c.dialog,{kind:'fold',id:i});
    const q=C.crewFoldStart(p,i);
    assert.ok(q);
    assert.ok(q.field.floor===p.field.floor);
    assert.ok(q.field.clip===p.field.clip);
    assert.equal(h(q).role,i);
    assert.equal(h(q).arm,4);
    assert.equal(C.crewFlightBegin(q),false);
    assert.ok(!C.crewFoldStart(q,i));
 }
});
test('eight input routes clear at all three difficulty levels without spending any real gear, time or energy',()=>{
 for(let level=0;level<3;level++)for(let i=0;i<8;i++){
    const home=homeAt(i);
    home.level=level;
    const snapshot=()=>JSON.stringify([home.t,home.clock,home.roster,home.foes,home.book,(home.port||home.carbon).ledger]);
    const before=snapshot(),q=C.crewFoldStart(home,i);
    assert.ok(!C.crewFoldSettle(home,q));
    tryJob(i,q);
    assert.ok(q.outcome==='won',i+' / '+level);
    assert.equal(q.events.filter(e=>e.type==='madeFold').length,1);
    assert.ok(snapshot()===before);
    assert.ok(C.crewFoldSettle(home,q));
    assert.ok(!C.crewFoldSettle(home,q));
    assert.ok(C.crewArmOwned(home.book,i,4));
    assert.equal(C.crewRoleArm(home.book,i),0);
    assert.ok(C.crewFoldGold(home.book,i));
    const b=C.crewReadRecord(JSON.parse(JSON.stringify(home.book)));
    assert.equal(b.folds,1<<i);
    assert.equal(b.foldBest[i],q.foldTrial.elapsed);
    assert.ok(C.crewArmOwned(b,i,4));
 }
});
test('Twinned Tides rewards any other courier, including a same-colour handoff',()=>{
 for(const role of [0,1,3,4,5,6,7]){
    const home=homeAt(2);
    home.hand=role>=4?15:0;
    const q=C.crewFoldStart(home,2);
    play(q,97,K.skill);
    play(q,72,role===6?K.handoff:C.CREW_TAGS[role%4]);
    play(q,381,K.heavy,25);
    assert.equal(h(q).role,role);
    assert.equal(q.outcome,'won');
 }
 const q=bench(2);
 play(q,110,K.skill);play(q,167,K.heavy,28);
 assert.equal(q.foldTrial.done,0);
 assert.ok(q.foldTrial.miss>0);
});
test('wrong timing cannot print a weapon. Redirection, exit and a fresh attempt leave the save unchanged',()=>{
 for(const i of [1,3,4,5,6,7]){
    const p=homeAt(i);
    const q=C.crewFoldStart(p,i);
    if(i>=6)q.foldTrial.foe.wait=512; // No projectile or stored shield hit.
    play(q,87,K.skill);
    play(q,169,K.heavy,4);
    assert.equal(q.foldTrial.done,0,i+' premature win');
    h(q).x=q.foldTrial.bench.x+28;
    play(q,12);
    assert.equal(q.outcome,'away');
    assert.ok(!C.crewFoldSettle(p,q));
    assert.equal(p.book.folds,0);
    const r=C.crewFoldStart(p,i);
    assert.ok(!r.beasts?.length);
    assert.equal(r.real,0);
 }
});
test('a slower replay does not replace a record and the same stamp cannot cross to a different shore',()=>{
 const home=homeAt(0),q=C.crewFoldStart(home,0);
 tryJob(0,q);
 assert.ok(!C.crewFoldSettle(homeAt(0),q));
 assert.ok(C.crewFoldSettle(home,q));
 const best=home.book.foldBest[0],r=C.crewFoldStart(home,0);
 play(r,23);tryJob(0,r);
 assert.ok(r.foldTrial.elapsed>best);
 assert.ok(C.crewFoldSettle(home,r));
 assert.equal(home.book.foldBest[0],best);
 const b=C.crewReadRecord({folds:3,foldBest:[520,411,7,-3]});
 assert.equal(b.foldBest[2],0);
 const merged=C.crewJoinBooks(home.book,b);
 assert.deepEqual(merged.foldBest.slice(0,3),[best,411,0]);
});

function air(i,city=true,level=1){
 const book=C.crewReadRecord({port:{visited:true,lead:i%4},front:i%4,hand:i>=4?15:0,folds:255,level,arms:[4,4,4,4],otherArms:[4,4,4,4]});
 const q=city?C.crewPortBegin(book):C.crewCarbonBegin(S,book,W.readCarbonLedger({visited:true,lead:book.front}),{x:0,z:187,yaw:0,y:S.bed(0,187)},{quiet:true});
 step(q,{tap:K.fly});
 C.crewNightBegin(q,0);for(let t=0;t<226;t++)step(q,{});
 return q;
}
test('rolling with a living lining fires one weaker guided twin per shot in both skies',()=>{
 for(const city of [false,true])for(let i=0;i<8;i++){
    const q=air(i,city),f=q.plane,s=f.sky,gun=C.CREW_AIR_GUNS[i];
    assert.equal(h(q).role,i);
    assert.ok(C.crewSkyLook(f,s.target));
    const before=s.rounds.length;
    step(q,{tap:K.evade,held:K.cut});
    const volley=s.rounds.slice(before);
    assert.equal(volley.length,2*(gun.count||1));
    for(let j=0;j<volley.length;j+=2){
       const main=volley[j],copy=volley[j+1];
       assert.ok(!main.passive&&copy.passive);
       assert.equal(main.turn,gun.turn*1.49);
       assert.equal(main.power,gun.damage);
       assert.equal(copy.power,gun.damage*.56);
       assert.equal(copy.kind,'copy');
       assert.equal(copy.turn,7.42);
       assert.equal(copy.arm,4);
    }
 }
});
