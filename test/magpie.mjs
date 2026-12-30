import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';
const g=boot('2026-12-29');
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const api=new Function('g',`
 const {STEP,sparkStrike,sparkMarks,sparkLiftStart,sparkLiftEnd}=g;
 ${read('52_first_reply')}
 ${read('52_magpie')}
 return {magpieStart,magpiePress,magpieFrame,magpieHome,magpiePin,magpieArrival};`)(g);
const {magpieStart,magpiePress,magpieFrame,magpieHome,magpiePin,magpieArrival}=api;
const silver=[14.23,19.729,27.603],early=[13.094,18.914,26.512];
function flight(beats=[],bank=0,pitch=0,open=true){
 const input=[...beats],q=g.sparkNew(),r=magpieStart({}),tape=g.morrowTape();
 while(q.t<g.sparkLand){
    const tap=q.tick===4&&open||q.t>=input[0]&&input.shift()>0;
    const cmd={tap,steer:q.next===1||q.next===3?bank:-bank*.246,dive:pitch};
    g.morrowWrite(tape,cmd);
    g.sparkStep(q,cmd,(e,p)=>{
       const before=structuredClone(q);
       const gift=magpiePress(q,r,e,p);
       if(gift){
          assert.equal(magpieFrame(q,r).win,gift);
          for(const i of gift.stars)assert.equal(q.marks[i],0);
       }
       assert.deepEqual(q,before);
    });
 }
 const run=g.morrowIndex(tape),bytes=g.morrowPack(run);
 assert.deepEqual(run.last,q);
 assert.equal(run.score,g.morrowPoints(q));
 assert.deepEqual(g.morrowRead(bytes).last,q);
 assert.deepEqual(g.morrowPack(g.morrowRead(bytes)),bytes);
 return {r,q,home:magpieHome(q,r)};
}
test('three silver wingbeats can get all five missed stars home without a single change to the race',()=>{
 const {q,r,home}=flight(silver);
 assert.deepEqual(q.marks,[2,0,0,0,0,0]);
 assert.deepEqual(r.win.map(h=>h.stars),[[1,2],[3],[4,5]]);
 assert.equal(r.lit,62);
 assert.equal(home.caught,6);
 assert.equal(home.perfect,1);
 assert.equal(g.sparkAward(home),'Keeper of the light');
 assert.equal(g.sparkAward(q),'Spark catcher');
 assert.deepEqual(home,{...q,caught:6});
});
test('one early beat opens one lock, leaves the other visible and never credits the same light twice',()=>{
 const {r,home}=flight([early[0],14.67,early[1],early[2]]);
 assert.deepEqual(r.win.map(h=>h.cargo),[[1,2],[2,3],[3,4]]);
 assert.deepEqual(r.win.map(h=>h.stars),[[1],[2],[3]]);
 assert.equal(home.caught,4);assert.equal(home.save,1);
 const short=flight([12.91,13.01]);
 assert.equal(short.r.count,0,'a beat on cooldown is not a second stroke');
 const late=flight([15.3,20.491,28.1]);
 assert.equal(late.r.count,0,'letting Vesper save the spark never awards a recovery');
});
test('a spectator, a poster, practice, calm and a rival keep the original score',()=>{
 for(const key of ['board','race','rehearsal','drill']){
    const r=magpieStart({[key]:true});
    assert.equal(r,null);
    assert.equal(magpiePress(null,r,'beat'),undefined);
    assert.equal(magpieFrame(null,r),undefined);
 }
 assert.equal(magpieStart({},true),null);
 const {q,r,home}=flight([],0,0,false);
 assert.equal(home,q);assert.equal(r.count,0);assert.equal(home.caught,1);
 const perfect={...q,t:14.193,marks:[2,2,2],caught:3,perfect:3};
 assert.equal(magpiePress(perfect,r,'beat'),undefined);
 assert.equal(magpieFrame(perfect,r),undefined);
 assert.equal(magpieHome(perfect,r),perfect);
});
test('only the incoming pin blooms, and the last two arrive before the reverse even on the early hold',()=>{
 for(const times of [silver,early]){
    const {q,r}=flight(times);
    let socket=1;
    assert.equal(magpiePin(q,r,0),null);
    for(const h of r.win){
       assert.equal(h.socket,socket);
       for(const i of h.stars.keys()){
          const seconds=magpieArrival(h.slot,i);
          const tick=h.tick+seconds/g.STEP;
          assert.ok(Math.abs(magpiePin({tick},r,socket++)-.351)<1e-12);
          if(h.slot===2)assert.ok(seconds<.237+.097);
       }
    }
 }
});
test('across both flocks and both vertical extremes the tape is exact and one ring can light only one pin',()=>{
 for(const b of [-1,-.207,.128,1])for(const d of [-1,0,1]){
    const {q,r,home}=flight(d===0?early:silver,b,d);
    const slots=r.win.flatMap(v=>v?.stars||[]);
    assert.equal(new Set(slots).size,r.count);
    assert.equal(home.caught,r.count+q.caught);
    assert.equal(home.perfect,q.perfect);
    assert.ok(home.caught<=6);
    assert.equal(magpieFrame(q,r),undefined);
 }
});

test('the live input loop delivers one accent per rescue through a pause, a dropped frame and a save hold',()=>{
 const stage=read('86_first_light');
 const frame=stage.slice(stage.indexOf('function sparkFrame('),stage.indexOf("$('sparkReel').onclick"));
 const run=new Function('g','api',`
   ${read('00_util')}
   const {STEP,sparkLand,sparkLaunch,sparkHome,sparkNew,sparkStep,morrowRack,morrowTape,morrowWrite,morrowRemember}=g;
   const {magpieStart,magpiePress}=api;
   const down=new Set(),morrowCards=morrowRack(),padUI=false;
   let filmT=0,done=false;
   const roundFilm={beat:2},dispatchCut=2.27,dispatchBeach=7,dispatchEnd=9,sparkStage=null;
   const sparkFlight={q:sparkNew(),paused:false,tape:morrowTape(),clock:0,tap:false,
      thief:magpieStart({}),dragX:0,dragY:0,padX:0,padY:0};
   const accents=[],sparkEnd=()=>{done=true;},blank=()=>{},
      pilotListen=blank,sparkWords=blank,sparkPaint=blank,sparkScore=blank,
      dispatchFrame=blank,finSound=blank,sparkAccent=blank,magpieSound=g=>accents.push(g);
   ${frame}
   return {f:sparkFlight,accents,sparkFrame,morrowCards};`)(g,api);
 const {f,accents,sparkFrame}=run;
 let i=0;
 while(f.q.t<g.sparkLand){
    f.tap=!f.q.tick||f.q.t>=silver[i]&&++i>0;
    if(f.tap){
       f.paused=true;
       const before=structuredClone(f);
       sparkFrame(.1);assert.deepEqual(f,before);
       f.paused=false;
    }
    sparkFrame([.017,.108,1/144,.026][f.q.tick%4]);
 }
 assert.equal(f.thief.count,5);
 assert.deepEqual(accents,f.thief.win);
 assert.deepEqual(accents.map(h=>h.power),[2,2,2]);
 const solo=g.morrowPilots(run.morrowCards,1).find(p=>p.kind==='solo').run;
 assert.equal(solo.last.caught,1);
 assert.equal(solo.last.perfect,1);
});
