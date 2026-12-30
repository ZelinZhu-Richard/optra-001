import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=k=>readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const model=['00_util','53_blackwater','53_wake_cuts','53_wake_echo','53_wake_reel',
 '58_movie','58_wake_stamp'].map(read).join('\n');
const tape=read('58_turn_code').split('function readPressTape')[1].split('// A second title')[0];
const input=read('86_film_input').split('async function openDeckleMedia')[1].split('let titleDrags')[0];
const run=new Function('const STEP=1/120,filmTapeLimit=66304;\n'+model+
 '\nfunction readPressTape'+tape+'\nasync function openDeckleMedia'+input+
 '\nreturn {wakeCutsNew,wakeCutsStep,wakeCutsClock,wakeCutsAt,wakeCutsRetry,wakeCutsFirstMiss,wakeCutsDue,'+
 'wakeCutsRank,wakeCutsFeedback,wakeCutsLine,wakeReelAt,wakeReelStep,wakeReelHands,wakeTwinLights,'+
 'wakeEchoStep,wakeCutRead,wakeCutStamp,openDeckleMedia,isoBox,isoJoin,moviePrefix,movieLabel}')();
const {wakeCutsNew:start,wakeCutsStep:step,wakeCutsClock:advance,wakeCutsAt:at,
 wakeReelHands:hands,wakeCutsRank:rank,wakeTwinLights:twin}=run;
const dives=[875,2216,3484],hits=[1082,2423,3691],end=4980;
const perfect=[1060,2401,3669];
test('with the recorded three taps every game tick and every emitted event is unchanged',()=>{
 const r=start(),q=run.wakeReelAt(0),a=[],b=[];
 const emit=s=>(...args)=>s.push(args);
 for(let i=0;i<end;i++){
    step(r,perfect.includes(i),emit(a));run.wakeReelStep(q,emit(b));
    assert.deepEqual(r.q,q);assert.equal(r.head,i+1);
 }
 assert.deepEqual(a,b);assert.deepEqual(r.taps,perfect);assert.equal(r.q.finish,3330);
 assert.equal(run.wakeCutsFirstMiss(r),-1);assert.ok(twin(r.q));
 const final=structuredClone(r);
 step(r,true,emit(a));assert.deepEqual(final,r);assert.deepEqual(a,b);
});
test('at all 27 outcomes a native replay of the resulting inputs agrees at every impact and the final tick',()=>{
 for(const a of [0,1,2])for(const b of [0,1,2])for(const c of [0,1,2]){
    const choices=[a,b,c],r=start(),q=run.wakeReelAt(0);
    const taps=choices.map((grade,k)=>grade===2?perfect[k]:grade===1?dives[k]+120:-1);
    let rest=0;
    for(let i=0;i<end;i++){
       const tap=taps.includes(i);
       step(r,tap);
       if(!rest){
          const beat=tap||hands.some((n,j)=>n===i&&j%4!==3);
          run.wakeEchoStep(q,{beat,dive:hands.includes(-i)});
       }else rest--;
       if(hits.includes(i+1)){
          const k=hits.indexOf(i+1);
          assert.equal(r.marks[k],choices[k]);
          assert.deepEqual(q,r.q);
          rest=choices[k]===2?0:9;
       }
       assert.equal(r.rest,rest);
    }
    assert.deepEqual(q,r.q);
    assert.deepEqual(r,at(end,taps));
    assert.deepEqual(r.taps,taps);
    assert.deepEqual(r.marks,choices);
    assert.equal(r.q.damage,0);assert.equal(r.q.knots,3);
    assert.equal(twin(r.q),a+b+c===6);
    assert.equal(r.q.echo.perfect,3);
    assert.equal(r.q.tick,end-9*(3-r.q.marks));
    assert.equal(run.wakeCutsFirstMiss(r),choices.findIndex(n=>n!==2));
 }
});
test('each displayed opening agrees with the engine at every tick, including the buffered edge',()=>{
 for(let k=0;k<3;k++){
    const begin=at(dives[k],perfect);
    for(let age=0;age<=207;age++){
       const r=structuredClone(begin);
       advance(r,dives[k]+age);
       const accepted=rank(r),hint=run.wakeCutsLine(r);
       assert.equal(accepted,age<95||age===207?0:age<174?1:2);
       assert.equal(hint?.rank??0,accepted);
       assert.equal(run.wakeCutsDue(r),accepted===2);
       step(r,true);
       advance(r,hits[k]);
       assert.equal(r.marks[k],accepted);
       assert.equal(r.taps[k],accepted?dives[k]+age:-1);
       assert.equal(run.wakeCutsFeedback(r),['Missed','Early','Silver'][accepted]);
    }
 }
});
test('pause on silver cannot overshoot a window, even in a single jump to the end',()=>{
 const r=start();
 for(let k=0;k<3;k++){
    const n=advance(r,Infinity,true);assert.equal(n,r.head);
    assert.equal(advance(r,end,true),dives[k]+174);
    const frame=structuredClone(r);
    advance(r,end,true);advance(r,NaN);assert.deepEqual(r,frame);
    step(r,true);assert.equal(r.q.skill,2);
 }
 advance(r,end,true);
 assert.equal(r.head,end);assert.ok(twin(r.q));
});
test('a retry rewinds the first missed seal, preserving earned choices and dropping later ones',()=>{
 const premise=[1049,2312,3690];
 const old=at(end,premise),saved=structuredClone(old);
 const r=run.wakeCutsRetry(old);
 assert.equal(r.head,2216-92);assert.deepEqual(old,saved);
 assert.deepEqual(r.taps,[1049,-1,-1]);assert.deepEqual(r.marks,[2,null,null]);
 assert.deepEqual(run.wakeCutsRetry(start(),2),start());
 assert.deepEqual(run.wakeCutsRetry(old,-2),start());
 advance(r,end,true);step(r,true);advance(r,end,true);step(r,true);advance(r,end,true);
 assert.ok(twin(r.q));assert.deepEqual(run.wakeCutsRetry(r),start());
});
test('the first accepted tap wins, holding and repeated taps cannot promote gold to silver',()=>{
 const r=start();
 for(let i=0;i<end;i++)step(r,true);
 assert.deepEqual(r.taps,[970,2311,3579]);
 assert.deepEqual(r.marks,[1,1,1]);assert.equal(twin(r.q),false);
 assert.deepEqual(at(-13,perfect),start());assert.deepEqual(at(NaN,perfect),start());
 assert.deepEqual(at(end+1,perfect),at(end,perfect));
});
test('a Twin Lights movie invites the three cuts from a bounded prefix and no video samples',async()=>{
 const {wakeCutStamp:stamp,wakeCutRead:readStamp,movieLabel,isoJoin,isoBox,openDeckleMedia}=run;
 const original=stamp();
 assert.equal(original.length,34);assert.ok(readStamp(original));
 const head=isoJoin([movieLabel(original),isoBox('moov'),isoBox('mdat')]);
 let slices=0;
 const file={size:500000000,slice:(a,b)=>{
    slices++;assert.equal(a,0);assert.equal(b,66560);
    return new Blob([head]);
 }};
 assert.deepEqual(await openDeckleMedia(file),{cuts:true});assert.equal(slices,1);
 for(let i=0;i<head.length-8;i++)assert.ok(!(await openDeckleMedia(new Blob([head.slice(0,i)]))).cuts);
 for(let i=0;i<original.length;i++){
    const invalid=original.slice();invalid[i]^=1;
    assert.equal(readStamp(invalid),false);
    assert.equal(readStamp(original.subarray(0,i)),false);
    const f=new Blob([movieLabel(invalid),isoBox('moov')]);
    assert.ok(!(await openDeckleMedia(f)).cuts);
 }
 assert.equal(readStamp(isoJoin([original,new Uint8Array(1)])),false);
 assert.equal(readStamp([]),false);
});
