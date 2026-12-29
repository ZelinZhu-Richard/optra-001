import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';

const stage=fs.readFileSync(new URL('../src/86_first_light.js',import.meta.url),'utf8');
const guideCode=['00_util','81_first_steer','81_first_thread'].map(file=>
 fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n');
const frame=stage.slice(stage.indexOf('function sparkFrame('),stage.indexOf("$('sparkReel').onclick"));
const g=boot('2026-12-30');
function camera(race=false){
 // Run the actual fixed-step input loop, including idle frames and more
 // than one tick in a frame. Drawing and audio cannot steer the two pilots.
 return new Function('g','race',`
 const {sparkLand,sparkHome,sparkLaunch,sparkNew,sparkStep,morrowRack,morrowTape,morrowWrite,morrowRemember,morrowGuide}=g;
 const down=new Set(),morrowCards=morrowRack(),STEP=1/120;
 let padUI=false,filmT=0,done=false;
 const roundFilm={beat:2},dispatchCut=2.27,dispatchBeach=7,dispatchEnd=9,sparkStage=null;
 const {sparkMarks,sparkLean}=g,CALM=false,pilotNote=()=>{};
 ${guideCode}
 const sparkFlight={q:sparkNew(),paused:false,tape:morrowTape(),clock:0,tap:false,dragX:0,dragY:0,padX:0,padY:0,
    race:race?{run:morrowGuide(-1,false),meet:{}}:null};
 const accents=[],sparkEnd=()=>{done=true;},blank=()=>{},
    sparkWords=blank,sparkPaint=blank,sparkScore=blank,
    dispatchFrame=blank,finSound=blank,sparkAccent=(q,event)=>accents.push([event,q.tick]),morrowLap=blank;
 `+frame+`
 return {f:sparkFlight,cards:morrowCards,down,accents,sparkFrame,done:()=>done,pad:on=>padUI=on};`)(g,race);
}
test('a real opening, recorded across mixed input devices, stays bit-identical through landing',()=>{
 const a=camera(),{f,cards,down}=a;
 const check=g.sparkNew(),tape=g.morrowTape();
 let tick=0,frames=0,guided=0;
 while(!a.done()){
    const t=f.q.t;
    const pad=frames%5>=2;
    a.pad(pad);
    f.tap=t<0&&frames===1||t>=2.82&&frames%17===0||t>=27.7&&t<=27.8;
    f.padX=.82*Math.sin(t*2.1);f.padY=Math.cos(t*2.62);
    f.dragX=.607*Math.sin(t*2);f.dragY=.421*Math.cos(t*4.13);
    const key=frames%4;
    down.clear();down.add(['cr','l','f','cd'][key]);
    const hand={tap:f.tap,steer:(key===0?1:key===1?-1:0)+f.dragX+(pad?f.padX:0),
       dive:(key===2?1:key===3?-1:0)+f.dragY+(pad?f.padY:0)};
    if(frames%29===2){
       const was=structuredClone(f);
       f.paused=true;a.sparkFrame(.1);f.paused=false;
       assert.deepEqual(f,was);
    }
    a.sparkFrame([1/240,1/120,1/30,.137,.018,.023,1/65][frames%7]);
    while(tick<f.q.tick){
       if(check.t<g.sparkLand)g.morrowWrite(tape,hand);
       g.sparkStep(check,hand);tick++;
       hand.tap=false;
    }
    assert.deepEqual(f.q,check);
    if(f.thread?.show){
       assert.equal(f.thread.i,check.next);
       guided++;
    }
    if(check.t<g.sparkLand)assert.equal(cards.first,null);
    else assert.equal(f.tape,null);
    if(++frames>1800)assert.fail('failed to reach the beach');
 }
 assert.ok(guided>95);assert.ok(f.q.ended);assert.equal(f.race,null);
 assert.deepEqual(cards.first,{tape});assert.equal(cards.best,null);
 const solo=g.morrowPilots(cards,1).find(p=>p.kind==='solo').run;
 assert.deepEqual(solo,g.morrowIndex(tape));
 assert.equal(solo.last.t>=g.sparkLand,true);
 assert.equal(solo.last.next,6);
 assert.ok(solo.tape.ticks<f.q.tick);
});
test('a stuttering render cannot round a racing split to the next frame or replay a tap twice',()=>{
 for(const rate of [12,27,47,59.94,120,165]){
    const a=camera(true),{f}=a;
    let frames=0;
    while(!a.done()){
       const t=f.q.t;
       f.tap=f.tap||t<-.72&&frames===3||t>3.51&&!f.q.beat&&t<25||t>=27.57&&!f.q.save;
       f.dragX=Math.cos(1.042*t);f.dragY=.3+Math.sin(t*.763);
       a.sparkFrame(1/rate);
       if(++frames>8000)assert.fail('unfinished race');
    }
    assert.equal(f.turn,undefined);
    const run=f.flight;
    assert.equal(run,a.cards.last);assert.equal(run,a.cards.best);assert.equal(a.cards.first,null);
    assert.deepEqual(run.last,f.q);
    assert.deepEqual(f.race.stars,run.splits.map(k=>k.tick));
    assert.deepEqual(g.morrowRead(g.morrowPack(run)),run);
    assert.equal(f.tape,null);
 }
});

test('an early launch answers on the first accepted tick even under button repeats',()=>{
 for(const t of [-2.27,-1.44,-.323,.095,.41,.415,.472,1.215,3.11]){
    const a=camera(true),{f,accents}=a;
    while(f.q.t<t)a.sparkFrame(1/120);
    const at=f.q.t,tick=f.q.tick;
    const ref=structuredClone(f.q);
    let first=true;
    do{
       f.tap=true;a.sparkFrame(1/120);
       g.sparkStep(ref,{tap:first});first=false;
       assert.deepEqual(f.q,ref);
    }while(!ref.open);
    const delayed=at<.42;
    assert.equal(f.stamp,delayed?at:undefined);
    assert.deepEqual(accents.filter(([s])=>s==='wake'),delayed?[['wake',tick]]:[]);
    assert.deepEqual(accents.filter(([s])=>s==='unfold'),[['unfold',ref.tick]]);
 }
});
