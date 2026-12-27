import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {harbour} from './crew-pleat-visit.mjs';
const C=crewBoot(),K=C.CREW_KEY;
test('every courier catches the letter kite and lands in both shapes of all four streets',()=>{
 for(let actor=0;actor<8;actor++)for(const shape of [0,15])for(const shift of [1,77,151]){
    const {q,tick,wait,book,meet,a}=harbour(C,{actor,shape});
    const m=meet(0);
    assert.equal(m.mode,'tow');
    assert.ok(C.crewRole(a())===actor);
    wait(14);wait(shift,K.use);tick({tap:K.jump});
    let cmd=0,check=0;
    for(let j=0;j<5000&&m.mode!=='won';j++){
       const g=m.gates?.[m.next];
       if(g&&g.d-m.progress<.59*m.speed)cmd=g.side;
       tick({x:cmd});
       if(m.mode==='ribbon'){
          const p=a();
          if(m.progress<m.span-3)assert.ok(p.y>q.field.floor(p.x,p.z));
          assert.ok(Number.isFinite(p.yaw+p.vx+p.vy+p.vz));
          assert.ok(p.glide&&!q.plane&&!p.swim);
          ++check;
       }
    }
    assert.equal(m.mode,'won');
    assert.ok(check>2700&&check<3600);
    assert.equal(m.heart,9);
    assert.equal(book.pleat.lit,1);
    assert.equal(book.pleat.gold,+(shift===77));
    assert.equal(C.crewReadRecord(book).pleat.best[0],m.time);
    wait(21);tick({tap:K.use});
    assert.ok(!q.pleat.active&&a().ground);
 }
});
test('hands off misses six ribbons, the player can try again or walk back out',()=>{
 const {q,tick,meet,wait,a}=harbour(C);
 const m=meet(0);
 wait(30);wait(72,K.use);tick({tap:K.jump});
 wait(3964);
 assert.equal(m.mode,'miss');assert.equal(m.hits,3);
 assert.equal(q.book.pleat.lit,0);
 tick({tap:K.jump});
 assert.equal(q.pleat.active.mode,'tow');
 wait(23);wait(207,K.use);
 assert.equal(q.pleat.active.mode,'miss');
 tick({tap:K.evade});
 assert.ok(a().ground&&!q.pleat.active&&!q.outcome);
});
test('four lanterns can be declined, replay data cannot grant unfinished lamps',()=>{
 const {q,tick,meet,book}=harbour(C);
 for(const i of [0,2,1,3]){
    const m=meet(i,false);assert.equal(m.i,i);
    tick({tap:K.evade});assert.ok(!q.pleat.active);
 }
 assert.equal(book.pleat.lit,0);
 const foreign=C.crewReadRecord({pleat:{lit:83,best:[37],pearls:77,gold:6,reply:true,clear:true}});
 assert.equal(foreign.pleat.lit,0);
 assert.deepEqual(foreign.pleat.best,[0,0,0,0]);
 assert.ok(!(foreign.pleat.pearls||foreign.pleat.clear||foreign.pleat.reply||foreign.pleat.gold));
 const old=C.crewReadRecord({pleat:{visited:true,lit:1,shape:9,pin:3,best:[709],pearls:6}});
 const card=C.crewReadRecord({pleat:{visited:true,lit:5,shape:12,pin:0,best:[818,42,693],pearls:12}});
 const both=C.crewJoinBooks(old,card).pleat;
 assert.equal(both.shape,12);assert.equal(both.pin,0);assert.equal(both.pearls,14);
 assert.deepEqual(both.best,[709,0,693,0]);
 assert.deepEqual(C.crewJoinBooks(card,{edition:1}).pleat,card.pleat);
});
test('the hidden pearls can be taken from the water beneath a raised leaf, including one in each direction',()=>{
 const {q,book,ward,tick,a}=harbour(C,{shape:15});
 for(let i=0;i<4;i++){
    const b=ward(i),r=C.CREW_PLEAT.hub+C.CREW_PLEAT.span*Math.cos(b.theta);
    Object.assign(a(),C.crewPleatPoint(b,r,9,-4.791),{ground:false,deck:-1});
    const yaw=Math.atan2(-b.dx,-b.dz);
    for(let j=0;j<560&&!(book.pleat.pearls&1<<i);j++)tick({x:-1,yaw});
    assert.ok(a().swim&&book.pleat.pearls&1<<i);
    tick({tap:K.use});
    assert.ok(a().ground&&!a().swim&&C.crewGap(a(),C.CREW_PLEAT)<2);
 }
 assert.equal(C.crewReadRecord(book).pleat.pearls,15);
 assert.equal(book.pleat.reply,false);
});
