import assert from 'node:assert/strict';
import test from 'node:test';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
/* Issue the same movement and press edges the player can use.
   No calls to damage, posture, rewards or timing helpers to award a goal. */
const trial=(i,level)=>{
 const b=C.crewReadRecord({level}),q=C.crewSeries(b,C.crewBoutInfo('lab',i));
 for(let j=0;j<17300&&q.lesson.flags!==7;j++){
    const a=C.crewLead(q),o=q.foes[0];
    const yaw=C.crewYaw(a,o),d=C.crewGap(a,o),goal=C.crewLessonNext(q);
    const p=o.plan;
    let y=d>o.r+1.31?1:0,tap=0,held=K.cut;
    if(i===0){
       if(!a.skill&&d<4&&q.t%26===0)tap|=K.skill;
       if(q.assist&&!q.tagCool&&a.skill)tap|=a.slot===0?K.sen:K.tuck;
    }
    if(i===1){
       held=0;
       const due=p?.wind-p?.age;
       if(due>0&&due<=10){
          if(goal.key==='perfect')tap=K.evade;
          else if(goal.key==='counter')tap=K.skill;
          else tap=K.sen;
       }
    }
    if(i===2){
       y=0;
       if(goal.key==='return'){
          held=0;
          if(q.shots.some(s=>s.foe&&C.crewGap(s,a)<2.1))tap=K.skill;
       }else{
          if(a.slot!==1)tap=K.sen;
          if(a.ground&&a.slot===1&&goal.key==='flying'){held=0;tap=K.jump;}
       }
    }
    if(i===3){
       if(a.slot!==3){tap=K.orris;held=0}
       else if(goal.key==='charged'||goal.key==='breaks'){
          held=K.heavy;
          if(!C.crewBusy(a))tap=K.heavy;
          if(a.action?.key==='draw'&&a.action.age>C.crewDrawTime(a)+2)held=0;
       }
    }
    if(i===4||i===5){
       if(!a.skill&&q.t%27===0)tap|=K.skill;
       if(a.energy>=100&&q.t%37===19)tap|=K.burst;
       if(q.assist&&!q.tagCool&&a.skill||q.t%357===0)tap|=K.next;
       if(i===5&&goal.key==='clear'){
          tap=held=0;
          if(p?.low&&p.wind-p.age<31&&p.age<p.wind+p.hit){
             if(a.ground||!a.glide&&a.flight>25)tap=K.jump;
          }
       }else if(i===5&&goal.key==='chorus'){held=0;tap=K.chorus;}
    }
    if(i===6){
       if(goal.key==='pressure'&&a.pips===6){held=0;if(!C.crewBusy(a))tap=K.skill;}
       if(goal.key==='ignite'&&q.assist&&!q.tagCool)tap=K.handoff;
    }
    if(i===7){
       if(!a.skill&&d<3.1&&a.ground){held=0;tap=K.skill;}
       if(goal.key==='dive'){
          held=0;
          if(!C.crewBusy(a)&&!a.action)tap=a.ground?K.jump:a.flight>7?K.heavy:0;
       }
    }
    if(i===8){
       y=0;
       if(goal.key==='chart'){tap=K.skill;held=0;}
       if(goal.key==='relay'&&a.role===6){tap=K.handoff;held=0;}
       if(goal.key==='parallax'){
          held=0;
          if(a.role!==6)tap=K.handoff;
          else if(!a.action)tap=q.stars?K.heavy:K.skill;
       }
    }
    if(i===9){
       held=0;
       if(goal.key!=='answer'){
          y=0;
          if(q.shots.some(b=>b.foe&&C.crewGap(b,a)<1.91)){tap=K.skill;}
       }else if(!a.action&&d<3.69)tap=K.heavy;
    }
    if(i===C.CREW_FOLD_LESSON){
       y=0;held=0;
       tap=({0:K.skill,78:K.sen,142:K.skill,220:K.miri,284:K.skill,362:K.heavy})[j]||0;
    }
    C.crewSeriesStep(q,{tap,held,y,yaw});
 }
 return q;
};
test('eleven practice rooms teach thirty-three reachable techniques at every difficulty',()=>{
 for(const level of [0,1,2]){
    let b=C.crewReadRecord({level});
    for(let i=0;i<C.CREW_LABS.length;i++){
       const q=trial(i,level);
       assert.ok(q.real<17300);
       assert.equal(q.lesson.flags,7);
       assert.equal(q.lesson.done,3);
       assert.equal(C.crewLessonNext(q),null);
       assert(C.crewLessonSave(b,q));
       assert(!C.crewLessonSave(b,q));
       b=C.crewReadRecord(JSON.parse(JSON.stringify(b)));
       assert.equal(C.crewStitches(b),3*(i+1));
       assert.equal(C.crewArmCount(b),4);
       assert.equal(C.crewReachPage(b),0);
       assert.equal(q.outcome,null);
    }
    assert.equal(C.crewStitches(b),33);
 }
});
test('a room records personal progress without borrowing another room’s stitches',()=>{
 const b=C.crewReadRecord({practice:[2,7,0,0,-3,'no']});
 const q=C.crewSeries(b,C.crewBoutInfo('lab',0));
 assert.deepEqual(b.practice,[2,7,0,0,0,0,0,0,0,0,0]);
 for(let i=0;i<510;i++)C.crewSeriesStep(q,{y:1,held:K.cut,yaw:C.crewYaw(C.crewLead(q),q.foes[0])});
 assert.equal(q.lesson.flags,1);
 assert.equal(C.crewLessonNext(q).key,'links');
 C.crewLessonSave(b,q);
 assert.deepEqual(b.practice,[3,7,0,0,0,0,0,0,0,0,0]);
 const story=C.crewSeries(b,C.crewBoutInfo('page',0));
 assert.equal(C.crewLessonSave(b,story),false);
 assert.equal(C.crewStitches(b),5);
});
