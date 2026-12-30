import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
const g=boot('2026-12-30'),film=g.morrowTuck();
const read=unit=>fs.readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
const part=(unit,fn)=>read(unit).match(new RegExp('function '+fn+'\\([\\s\\S]*?\\n\\}'))[0];

// Run the live frame loop without a canvas or speakers. Observe each
// way out of the last ring. Any unexpected trip to the desk fails.
const booth=new Function('world','sparkFlight','CALM',[
 'const {STEP,sparkStep,sparkLand,morrowStudyFrame,morrowStudyReady,slingGrade}=world;',
 'const down=new Set(),padUI=false,log=[],none=()=>{};',
 'const sparkPaint=none,sparkWords=none,sparkScore=none,sparkAccent=none,finSound=none,pilotListen=none,morrowLap=none,morrowClothes=none,morrowRescueTitle=none;',
 'function morrowRescueCourt(s){log.push("court");}',
 'function morrowRescueCast(f){log.push("thread");}',
 'function morrowFinish(f,skip){log.push("desk");}',
 'function callDive(f){log.push("dive");f.dive={tick:f.q.tick,at:f.q.t};}',
 part('53_morrow','morrowClone'),
 ...['diveFriend','diveAhead','offerDive'].map(f=>part('74_first_swoop',f)),
 part('86_morrow_rescue','morrowRescueJoin'),
 part('86_morrow_hands','morrowWait'),
 part('86_morrow_hands','morrowDone'),
 part('86_first_light','sparkFrame'),
 'return {tick:sparkFrame,log};'
].join('\n'));

const pilots=[film,g.morrowGuide(1,true),g.morrowGuide(-1,false)];
function start(run,follow={},quiet=false){
 const from=g.morrowTakeoff(run,6),q=g.morrowSeek(run,from).q;
 const study=g.morrowStudy(q),desk={viewer:{station:6}};
 const f={q,drill:{i:6,count:0,result:null,study,follow},rehearsal:true,race:{run,meet:desk},
    clock:0,dragX:.71,dragY:-.23,paused:false,tap:false};
 return {...booth(g,f,quiet),f,study,desk,q};
}
function fly(a,delay,rate){
 const {f,log,tick}=a;
 let pressed=false;
 for(let i=0;i<rate*18&&!log.includes('thread')&&!log.includes('desk')&&!log.includes('court');i++){
    if(f.paused)return;
    if(!pressed&&!f.q.save&&f.q.t>=g.sparkStrike+delay)pressed=f.tap=true;
    tick(1/rate);
 }
}
test('one flight from star six to the thread keeps the live courier and the fractions of a tick across the catch',()=>{
 for(const run of pilots){
    const packed=g.morrowPack(run);
    for(const [delay,grade] of [[-.39,1],[-.08,2],[.116,1],[20,-1]])for(const fps of [12,24,30,60,90,144]){
       const a=start(run);
       const {f,q,desk,study}=a;
       fly(a,delay,fps);
       assert.deepEqual(a.log,['dive','thread']);
       assert.equal(f.q,q);
       assert.equal(q.save,grade);
       assert.equal(f.rescue.previous.board,desk);
       assert.equal(f.rescue.book,study);
       assert.ok(f.dive.at>=31.206&&f.dive.at<31.206+g.STEP);
       assert.equal(f.race,null);assert.equal(f.drill,null);
       assert.ok(!f.tape);
       assert.equal(f.dragX,.71);assert.equal(f.dragY,-.23);
       assert.ok(f.clock>=0&&f.clock<1/fps);
       assert.deepEqual(f.rescue.previous.q,study.frames.at(-1));
       assert.notEqual(f.rescue.previous.q,q);
       assert.notEqual(f.rescue.previous.q.marks,q.marks);
       // Compare with a fresh uninterrupted run all the way to the sand.
       const proof=g.morrowSeek(run,study.start).q;
       const hand={steer:.71,dive:-.23,tap:false};
       let time;
       while(proof.t<g.sparkLand){
          hand.tap=proof.tick+1===study.pressed;
          g.sparkStep(proof,hand);
          if(!time&&proof.t>=31.206)time=proof.tick;
       }
       assert.equal(f.dive.tick,time);
       assert.deepEqual(q,proof);
    }
    assert.deepEqual(g.morrowPack(run),packed);
 }
});

test('a film interlude owns only the held close-up, even with spare steps in the same render frame',()=>{
 for(const run of pilots)for(const delay of [-.32,-.111,.114,20]){
    const cues=[],a=start(run,{interlude(f){cues.push(f.q.tick);f.paused=true;}});
    fly(a,delay,24);
    const {f,study}=a;
    assert.deepEqual(cues,[study.hero]);
    assert.deepEqual(f.q,study.frames.at(-1));
    const pose=structuredClone(f.q),clock=f.clock;
    for(let i=0;i<96;i++)a.tick(.1);
    assert.deepEqual(f.q,pose);assert.equal(f.clock,clock);
    f.paused=false;
    fly(a,20,24);
    assert.deepEqual(cues,[study.hero]);assert.deepEqual(a.log,['dive','thread']);
    assert.deepEqual(study.frames.at(-1),pose);
 }
});

test('Calm goes straight to the court, and a single lesson always returns to the desk',()=>{
 for(const run of pilots)for(const delay of [-.15,20]){
    const a=start(run,{interlude(){assert.fail('unexpected cut');}},true);
    fly(a,delay,30);
    assert.deepEqual(a.log,['court']);
    assert.equal(a.f.rescue.line,null);
    assert.equal(a.q.tick,a.study.hero);
    for(const calm of [false,true]){
       const single=start(run,null,calm);
       fly(single,delay,30);
       assert.deepEqual(single.log,['desk']);
       assert.equal(single.f.rescue,undefined);
       assert.equal(single.study.hero,single.f.q.tick);
    }
 }
});
