import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

const w=boot(),print=w.cleanPrint(),{trip,IN}=w;
const clips=[
 [8490,'Parry',g=>g.next===2&&g.passed&&g.swings===1&&!g.misses],
 [11992,'Jump',g=>g.life===6&&g.replies===1],
 [12340,'Parry',g=>g.life===6&&g.state==='open'],
 [31927,'Guard',g=>g.life===5&&g.state==='back'&&g.parries===1]
];
function land(t){
 w.printFlight(print);
 w.sunProject(print,t);assert.equal(print.tick,t);
 assert.ok(w.takeTheLetter());
 return w.sunFirstBeat();
}

for(const [t,type,won] of clips)test(type+' from the film at '+t+' accepts the first button, once, across frame rates',()=>{
 for(const hz of [15,60,144]){
    const f=land(t);
    assert.equal(f?.type,type);
    const dest=w.sunThreat().left+25,frame=1/hz;
    const tick=f.g.tick;
    let pressed=0;
    for(let j=0;f.g.tick-tick<dest&&j<6*hz;j++){
       if(j===Math.floor(hz*.35)){
          assert.ok((f.g.tick-tick)<6,'room to react');
          IN[type==='Jump'?'jump':'grab']=1;
       }
       const was=f.done;
       const dt=was?frame:w.sunBreath(f,frame,IN);
       if(!was&&f.done){
          assert.ok(w.sunThreat()?.ready);
          assert.ok(IN[type==='Jump'?'jump':'grab']);
          pressed++;
       }
       w.advance(dt);
    }
    assert.equal(pressed,1);
    assert.ok(won(f.g),'missed on '+hz+' Hz '+[f.g.tick,f.g.life,f.g.state,f.g.passed,f.g.swings,f.g.replies]);
    assert.ok(!IN.jump&&!IN.grab);
 }
});

test('taking over is optional, no free action, and normal speed always returns',()=>{
 const f=land(12340),start=f.g.tick;
 let full=0;
 for(let j=0;j<210;j++){
    const dt=w.sunBreath(f,1/60,IN);
    assert.ok(dt<=1/60&&dt>0);
    if(dt===1/60)full++;
    w.advance(dt);
    if(j===65)assert.equal(f.g.life,6);
 }
 assert.ok(full>85&&f.g.tick-start>180);
 assert.equal(f.g.life,5);assert.equal(f.g.parries,0);
});
test('a committed parry, airborne jump and caught hook never take a second press',()=>{
 for(const t of [12398,12060,32007]){
    assert.equal(land(t),null);
    assert.ok(w.sunThreat()?.guard);
 }
});
test('leaving, changing the film and a fresh adventure disarm a queued press',()=>{
 let f=land(31927);
 IN.grab=1;
 w.sunBreath(f,.02,IN);assert.ok(f.queued&&!IN.grab);
 IN.drop=1;
 assert.equal(w.sunBreath(f,.02,IN),.02);assert.ok(f.done);
 f=land(12340);IN.slash=1;w.sunBreath(f,.02,IN);
 assert.ok(f.queued&&!IN.slash);
 land(12340);
 assert.equal(w.sunStillHere(f),null);
 w.resetRun();w.freshJournal();
 assert.equal(w.sunFirstBeat(),null);
});
