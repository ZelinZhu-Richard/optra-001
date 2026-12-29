import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {run} from './duel_bench.mjs';
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const p=new Function(['00_util','42_bestiary','44_duel','45_review','45_foresight','45_rehearsal'].map(read).join('\n')+
  '\nreturn {takePicture,findFold,foldPlan,foldPractice,foldAttempt,foldPracticeStep,duelPicture};')();

function practice(i,lv,tactic,seed=1){
 const tape=[];
 const {d}=run(i,lv,tactic,seed,0,q=>p.takePicture(tape,q));
 return {tape,fold:p.findFold(tape),d};
}
function finish(s){
 for(let i=0;i<720&&s.phase!=='done';i++){
    if(s.phase==='reply'){
       assert.ok(['cut','heavy','gale'].includes(s.reply));
       assert.equal(p.foldAttempt(s,'roll'),false);
       assert.ok(p.foldAttempt(s,s.reply));
    }
    p.foldPracticeStep(s);
 }
 assert.equal(s.phase,'done');
}
test('a rehearsal at the marked beat matches the proven dodge on every court, at speed and with guidance',()=>{
 const courts=new Set(),levels=new Set();
 let tries=0,replies=0,holds=0,perfect=0;
 for(let i=0;i<3;i++)for(let l=0;l<3;l++){
    for(const tactic of ['still','mash','smash','pace','reader']){
       const {d,tape,fold}=practice(i,l,tactic,10);
       if(!fold){
          assert.equal(p.foldPractice(tape,fold),null);
          holds++;
          continue;
       }
       const before=JSON.stringify([d,tape]);
       const play=(timed)=>{
          const s=p.foldPractice(tape,fold,timed);
          const start=JSON.stringify(s.d);
          if(timed){
             while(s.d.real<fold.when&&s.phase==='lead')p.foldPracticeStep(s);
             assert.equal(s.d.real,fold.when);
          }else{
             for(let j=0;j<1440;j++)p.foldPracticeStep(s);
             assert.equal(JSON.stringify(s.d),start);
          }
          assert.notEqual(s.d,tape.find(a=>a.real===fold.when));
          assert.equal(p.foldAttempt(s,'cut'),false);
          assert.ok(p.foldAttempt(s,'roll',timed?fold.move.x:0,timed?fold.move.y:0));
          assert.equal(p.foldAttempt(s,'roll'),false);
          finish(s);
          assert.ok(['answer','clear'].includes(s.reason),JSON.stringify([i,l,tactic,s.reason]));
          assert.equal(s.d.record.damage,s.damage);
          assert.equal(s.perfect,fold.perfect);
          if(s.reply){
             assert.ok(s.hit>0);
             assert.equal(s.reason,'answer');
          }
          assert.equal(JSON.stringify([d,tape]),before);
          return s;
       };
       const slow=play(false),fast=play(true);
       assert.deepEqual(slow.d,fast.d);
       if(slow.perfect)perfect++;
       if(slow.hit)replies++;
       courts.add(i);levels.add(l);tries++;
    }
 }
 assert.equal(courts.size,3);assert.equal(levels.size,3);
 assert.ok(tries>=9&&perfect>=5&&replies>=3&&holds>0);
});
test('the practice clock never takes a failed dodge for a win',()=>{
 const {d,tape,fold}=practice(0,1,'still');
 assert.ok(fold);
 assert.equal(p.foldPractice(tape,{...fold,when:-100}),null);
 const missed=p.foldPractice(tape,fold,true);
 finish(missed);
 assert.equal(missed.reason,'late');assert.deepEqual(missed.d,d);
 assert.equal(p.foldAttempt(missed,'roll'),false);
 const early=p.foldPractice(tape,fold,true);
 p.foldAttempt(early,'roll',0,-1);finish(early);
 assert.ok(['early','busy'].includes(early.reason));
 assert.equal(early.d.outcome,'lost');
 const spread=p.foldPractice(tape,fold);
 assert.ok(p.foldAttempt(spread,'roll',fold.move.x||-.6,fold.move.y||.22));
 assert.equal(spread.d.input.y,fold.move.y||.22);
 const safe=practice(0,0,'trained');assert.equal(safe.d.outcome,'won');
 assert.equal(p.foldPractice(safe.tape,fold),null);
 assert.equal(p.foldAttempt(null,'roll'),false);
});

test('letting the previous stroke finish creates a real opening without cancelling an action',()=>{
 let openings=0,strong=0;
 for(const i of [0,1,2])for(const lv of [0,1,2]){
    for(const kind of ['still','mash','smash','pace','reader','trained']){
       const {d,tape,fold}=practice(i,lv,kind,1);
       const original=JSON.stringify(tape);
       const plan=p.foldPlan(tape,fold);
       if(d.outcome!=='lost'){
          assert.equal(plan,null);
          continue;
       }
       assert.ok(plan);
       if(fold){
          assert.equal(plan.tape,tape);
          assert.equal(plan.fold,fold);
          continue;
       }
       assert.ok(plan.wait>=0&&plan.wait<plan.fold.when);
       assert.equal(plan.tape.at(-1).record.lastMove,d.record.lastMove);
       const start=tape.find(q=>q.real===plan.wait);
       const free=plan.tape.find(q=>q.real===plan.fold.when);
       assert.ok(!free.p.action&&!free.p.stun&&free.stop<=0);
       assert.equal(start.p.swings,free.p.swings);
       assert.ok(tape.some(q=>q.real>plan.wait&&q.p.swings>free.p.swings));
       const s=p.foldPractice(plan.tape,plan.fold,true);
       while(s.d.real<plan.fold.when&&s.phase==='lead')p.foldPracticeStep(s);
       assert.ok(p.foldAttempt(s,'roll',plan.fold.move.x,plan.fold.move.y));
       finish(s);
       if(s.hit)strong++;
       assert.ok(['answer','clear'].includes(s.reason));
       assert.equal(JSON.stringify(tape),original);openings++;
    }
 }
 assert.ok(openings>=18&&strong>=5);
 const {tape}=practice(0,1,'still');
 assert.equal(p.foldPlan(tape.slice(-2),null),null);
});

test('every silver input frame accepts the displayed direction even when the attack sequence changes',()=>{
 let frames=0,beats=0;
 for(const i of [0,1,2])for(const l of [0,1,2])for(const t of ['still','mash','smash','pace']){
    const {tape,fold}=practice(i,l,t,1),plan=p.foldPlan(tape,fold);
    if(!plan)continue;
    const ref=p.foldPractice(plan.tape,plan.fold,true),[begin,end]=ref.gate;
    assert.ok(begin<=plan.fold.when&&end>=plan.fold.when);
    assert.ok(begin>ref.start&&end<ref.last.real);
    const {x,y}=plan.fold.move;
    const before=JSON.stringify(plan.tape);
    for(const frame of plan.tape){
       if(frame.real<begin||frame.real>end)continue;
       const s={...ref,d:p.duelPicture(frame)};
       assert.ok(p.foldAttempt(s,'roll',x,y));
       finish(s);
       assert.equal(s.damage,s.d.record.damage);
       assert.ok(['answer','clear'].includes(s.reason));
       assert.ok(s.d.events.some(e=>e.type==='roll'&&e.id>frame.next));
       frames++;
    }
    assert.equal(JSON.stringify(plan.tape),before);
    beats++;
 }
 assert.ok(beats>=18&&frames>=250);
});
