import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const g=boot('2026-12-30');
const film=g.morrowTuck();
const {morrowSeek,morrowTakeoff,morrowStudy,morrowStudyFrame,morrowStudyReady,morrowStudySeek,
 morrowStudyCue,morrowStudyCompare,morrowStudyMark,sparkStep,sparkWindow,sparkStrike}=g;
const from=r=>morrowSeek(r,morrowTakeoff(r,6)).q;
const input=(q,dive=0)=>({steer:1.9*Math.cos(q.tick*.023),dive,tap:false});
function play(run,handle){
 const q=from(run),b=morrowStudy(q);
 while(!morrowStudyReady(b)&&q.tick-b.start<1440){
    const h=handle(q);sparkStep(q,h);
    morrowStudyFrame(b,q,h);h.tap=false;
 }
 assert.equal(morrowStudyReady(b),true);
 assert.equal(b.hero,q.tick);
 assert.equal(b.frames.length,b.hero-b.start+1);
 return b;
}
// Let the rescue pass without input, independently of the lesson. A dive
// at the start of this stretch changes the tick at which silver arrives.
function reference(run,dive){
 const q=from(run),silver=[];
 let mid=0,buffer=0;
 while(!q.save){
    if(!buffer&&q.t>=sparkStrike-1.986)buffer=q.tick+1;
    sparkStep(q,input(q,dive));
    if(sparkWindow(q)===2)silver.push(q.tick);
    if(!mid&&q.t>=sparkStrike)mid=q.tick;
 }
 return {first:silver[0],last:silver.at(-1),middle:mid,buffer,miss:q.tick};
}
test('silver is exact to one tick for both flocks, on a dive and during a climb',()=>{
 for(const run of [film,g.morrowGuide(1,false),g.morrowGuide(-1,true)])for(const dive of [-1,.375,1]){
    const {first,last,middle}=reference(run,dive);
    for(const press of [first-1,first,first+1,middle,last-1,last,last+1]){
       const b=play(run,q=>({...input(q,dive),tap:q.tick+1===press}));
       assert.deepEqual([b.first,b.last,b.middle,b.pressed,b.contact],[first,last,middle,press,press]);
       assert.equal(morrowStudyCue(b),press-1);
       assert.equal(morrowStudySeek(b,press-1).q.save,0);
       assert.equal(morrowStudySeek(b,press).q.save,press>=first&&press<=last?2:1);
       assert.equal(morrowStudySeek(b,press).hand.tap,true);
       const feedback=morrowStudyMark(b);
       if(press===first-1)assert.match(feedback,/0\.008 s longer/);
       if(press===last+1)assert.match(feedback,/0\.008 s sooner/);
       if(press===middle)assert.match(feedback,/Right on/);
       if(press===first||press===last)assert.match(feedback,/Both points/);
    }
 }
});
test('the queued tap owns the cue while a flap outside the buffer does not',()=>{
 const {buffer}=reference(film,-.25);
 const b=play(film,q=>({...input(q,-.25),tap:q.tick>=buffer-1}));
 assert.equal(b.pressed,buffer);
 assert.ok(b.contact>buffer);
 assert.equal(morrowStudySeek(b,b.pressed).q.save,0);
 assert.ok(morrowStudySeek(b,b.pressed).q.call>0);
 assert.equal(b.frames.at(-1).save,1);
 assert.equal(morrowStudyMark(b),'Wait '+g.morrowTime(b.first-buffer)+' longer for silver.');
 const miss=play(film,q=>({...input(q,-.25),tap:q.tick+1===buffer-1}));
 assert.equal(miss.pressed,0);
 assert.equal(miss.frames.at(-1).save,-1);
 assert.equal(sparkWindow(morrowStudySeek(miss,morrowStudyCue(miss)).q),2);
 assert.match(morrowStudyMark(miss),/once/);
});
test('missed, late and early grabs show the corresponding close-up without changing the film',()=>{
 const packed=g.morrowPack(film,film.shutter),rack=g.morrowRack();
 const before=JSON.stringify([g.P,g.journal,g.trip,g.STAT,rack,film]);
 const {miss,buffer,last,first}=reference(film,0);
 for(const tick of [0,buffer,first,last+1,miss]){
    const b=play(film,q=>({...input(q),tap:q.tick+1===tick}));
    const end=b.frames.at(-1);
    assert.equal(end.save,tick===0||tick===miss?-1:tick===first?2:1);
    assert.equal(morrowStudyCompare(film,b,b.hero),film.shutter);
    assert.equal(morrowStudyCompare(film,b,b.contact-1),film.catchAt-1);
    assert.ok(morrowStudyCompare(film,b,b.start)>=morrowTakeoff(film,6));
    assert.equal(morrowStudyCompare(film,b,b.contact),film.catchAt);
    assert.equal(morrowStudySeek(b,b.hero-1).q.saveAge<(end.save<0 ? .45 : .625),true);
    const drill={study:b};
    assert.equal(g.morrowRemember(rack,{q:end,tape:film.tape,drill}),null);
 }
 assert.equal(JSON.stringify([g.P,g.journal,g.trip,g.STAT,rack,film]),before);
 assert.deepEqual(g.morrowPack(film,film.shutter),packed);
 const read=boot('2026-01-18').morrowRead(packed);
 assert.deepEqual(read.last,film.last);
 assert.equal(read.shutter,film.shutter);
});
test('the practice strip keeps every actual pose and partial stick without sharing mutable copies',()=>{
 const hand=q=>({steer:Math.sin(q.tick*.045)*1.8,dive:Math.cos(q.tick*.712)*1.4,
    tap:q.t>=sparkStrike-.035&&q.t<sparkStrike+.01});
 const run=g.morrowGuide(1,true),b=play(run,hand);
 const state=from(run),frames=[];
 while(state.tick<b.hero){
    const h=hand(state);
    sparkStep(state,h);
    frames.push({q:structuredClone(state),h});
 }
 for(const {q,h} of frames.reverse()){
    const got=morrowStudySeek(b,q.tick);
    assert.deepEqual(got.q,q);
    for(const key of ['steer','dive'])assert.equal(got.hand[key],Math.max(-1,Math.min(1,h[key])));
    assert.equal(got.hand.tap,h.tap);
    got.q.marks[0]=-100;got.hand.tap=!h.tap;
    const copy=morrowStudySeek(b,q.tick);
    assert.deepEqual(copy.q,q);
    assert.equal(copy.hand.tap,h.tap);
 }
 assert.deepEqual(morrowStudySeek(b,0).q,from(run));
 assert.deepEqual(morrowStudySeek(b,1e6).q,state);
});
test('incomplete lessons, duplicate steps and out-of-order samples cannot create a result',()=>{
 const q=from(film),b=morrowStudy(q);
 morrowStudyFrame(b,q,{});
 morrowStudyFrame(b,{...q,tick:q.tick+2},{});
 assert.equal(b.frames.length,1);
 assert.equal(morrowStudyReady(),false);
 assert.equal(morrowStudyReady(b),false);
 for(let i=0;i<1600;i++){
    sparkStep(q,{});
    morrowStudyFrame(b,q,{});
 }
 assert.equal(b.frames.length,1440);
 assert.equal(b.hands.length,1440);
});
