import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {harbour,playGarden,playHands} from './crew-pleat-visit.mjs';
const C=crewBoot();

test('all three phrases can be played by every courier with camera and stick moving independently',()=>{
 for(let i=0;i<8;i++)for(const help of ['','error','again']){
    const run=harbour(C,{actor:i,level:i%3,shape:i*2});
    const m=playGarden(C,run,help),l=run.book.pleat;
    assert.equal(m.mode,'won');
    assert.equal(m.round,3);
    assert.equal(m.remind,+(help==='again'));assert.equal(m.errors,+(help==='error'));
    assert.equal(l.lit,4);assert.equal(l.gold,help?0:4);
    assert.equal(C.crewReadRecord(run.book).pleat.best[2],m.time);
    assert.ok(run.a().ground);
 }
});
test('Gilt House accepts every order, with manual or automatic copies and either camera setting',()=>{
 const orders=[[0,1,2],[1,0,2],[0,2,1],[2,0,1],[2,1,0],[1,2,0]];
 let id=0;
 for(const order of orders)for(const quick of [false,true])for(const cinema of [false,true]){
    const run=harbour(C,{actor:id%8,shape:id++%16,raw:{cinema}});
    let changed=0,seen=0;
    const m=playHands(C,run,{order,quick,sample:(m,j)=>{
       if(j%12)return;
       const b=run.ward(3);
       for(const e of m.friends){
          if(!e.here)continue;
          seen++;if(b.move)changed++;
          const pos=C.crewHourLocal(b,e.here);
          for(const key of ['h','u','s'])assert.ok(Math.abs(pos[key]-e.here[key])<1e-5);
          assert.ok(e.tape.length<=C.CREW_HOUR_TAPE+70);
       }
    }});
    assert.equal(m.mode,'won');assert.ok(m.gold);assert.equal(m.turns,3);
    assert.equal(m.corrections,0);assert.ok(seen>10);
    if(cinema)assert.ok(changed>20);
    assert.equal(run.book.pleat.lit,8);
    assert.equal(run.book.pleat.gold,8);
    assert.equal(C.crewReadRecord(run.book).pleat.best[3],m.time);
    assert.ok(!('u' in run.a())&&!('h' in run.a()));
 }
});
test('waiting does not consume a walk, rewinds keep shadows, a fall can be recovered',()=>{
 const run=harbour(C,{actor:7}),{q,K,tick,wait,meet,ward}=run,m=meet(3);
 wait(1231,K.use);
 assert.equal(m.frame,0);assert.equal(m.ready,false);assert.ok(!ward(3).move&&!ward(3).open);
 assert.ok(!C.crewPleatStatus(q));
 tick({x:.372,tap:K.skill|K.heavy});wait(21);tick({tap:K.use});
 assert.equal(m.mode,'rewind');assert.equal(m.corrections,1);
 wait(120);
 assert.equal(m.mode,'play');assert.ok(!m.walk.length);
 tick({x:.272});wait(1100);
 assert.equal(m.corrections,2);
 assert.ok(!m.walk.length);
 const result=playHands(C,run);
 assert.equal(result.mode,'won');assert.ok(!result.gold);
 assert.equal(run.book.pleat.gold,0);
 assert.equal(run.book.pleat.lit,8);
 const r=harbour(C,{actor:3});
 const again=playHands(C,r,{slip:true});
 assert.equal(again.mode,'won');assert.equal(again.corrections,1);
 assert.equal(again.turns,3);assert.ok(!again.gold);
});
