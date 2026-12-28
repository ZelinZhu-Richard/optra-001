import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {exposeFlight,sunPrintSource} from './sun-film-take.mjs';
import {advance, use} from './high-mail-route.mjs';
import {saveNacre} from './nacre-route.mjs';

const w=boot('2027-02-11'),{P,IN,trip}=w;
const pose=()=>[P.x,P.y,P.z,P.vx,P.vy,P.vz,P.yaw,P.state,P.stam,w.clock];
const paper=w.cleanPrint();
function seek(n){
 w.printFlight(paper);
 w.sunProject(paper,n);
 assert.equal(paper.tick,n);
 assert.ok(w.solarPractice());
}

test('the short is made from the checked-in inputs of one complete, reproducible journey',()=>{
 const tape=exposeFlight(),sky=w.filmWeather();
 assert.equal(sunPrintSource(tape),fs.readFileSync(new URL('../src/52_sun_take.js',import.meta.url),'utf8'));
 assert.notEqual(sky.key,tape.day);
 w.printFlight(paper);
 for(const [t,x,y,z,state] of tape.marks){
    w.sunProject(paper,t);
    assert.deepEqual([P.x,P.y,P.z,P.state],[x,y,z,state]);
    assert.equal(w.filmWeather(),sky);
 }
 w.sunProject(paper,paper.end);
 assert.equal(paper.cursor,paper.data.byteLength);
 assert.equal(w.nacreLog().wins,1);
 assert.equal(w.supperBook().post,15);
 assert.equal(w.supperBook().stars,127);
 assert.equal(w.highLog().mora.wins,1);
 assert.deepEqual(w.solarLeaf(),{});
 assert.equal(w.filmWeather(),sky);
});
test('all cuts run forwards, with no tick outside the recorded actions',()=>{
 let tick=0,frames=0;
 assert.equal(w.sunScenes.length,18);
 for(const [i] of w.sunScenes.entries()){
    const cut=w.sunFootage(i);
    assert.equal(cut.at,frames);
    assert.equal(w.sunSection(frames),i);
    assert.equal(w.sunSection(frames+cut.frames-.001),i);
    assert.ok(cut.tick>=tick);
    tick=cut.tick+cut.frames*cut.speed;frames+=cut.frames;
 }
 assert.equal(frames,w.sunLength);assert.ok(tick<=paper.end);
 assert.equal(w.sunSection(frames),17);
});
test('different frame rates and a backwards seek land on the same flights, glass and fight phases',()=>{
 const entries=w.sunScenes.map((_,i)=>w.sunFootage(i).tick+12);
 w.printFlight(paper);
 const groundTruth=entries.map(t=>{w.sunProject(paper,t);return pose();});
 w.printFlight(paper);
 for(const [i,t] of entries.entries()){
    while(paper.tick<t)w.sunProject(paper,Math.min(t,paper.tick+1+(i*9447+paper.tick)%107));
    assert.deepEqual(pose(),groundTruth[i]);
 }
 seek(entries[5]);
 assert.equal(w.inQuayGlass(),true);assert.deepEqual(pose(),groundTruth[5]);
});
test('taking over keeps every foot and feather but cannot create a practice record',()=>{
 for(const t of [128,218,444,1193,1502]){
    seek(t);
    const before=pose();
    assert.ok(w.takeTheLetter());
    assert.deepEqual(pose(),before);
    assert.ok(!IN.sunbow&&!IN.grab&&!IN.jump&&!IN.mora);
    assert.ok(!trip.road?.finish&&!trip.road?.order&&!w.journal.road?.time);
    assert.ok(!w.swiftBook()?.best);
    advance(w,172);
    assert.ok(!trip.road?.order&&!w.journal.road?.time);
    assert.deepEqual(w.solarLeaf(),{});
 }
});
test('a viewer can turn a page, change a duel, or complete the rescue themselves',()=>{
 seek(1902);w.takeTheLetter();assert.equal(w.highRead(),w.highLetters[0]);
 use(w);assert.equal(w.highRead(),w.highLetters[1]);
 seek(12362);w.takeTheLetter();
 const g=trip.high.game;
 assert.equal(g.kind,0);
 const before=g.life;advance(w,61);
 assert.ok(g.life<before);
 // A handover after the player has already swung keeps the blade.
 seek(12398);w.takeTheLetter();
 const returned=trip.high.game;
 assert.ok(returned.cut);
 advance(w,24);
 assert.equal(returned.life,before);assert.equal(returned.state,'open');
 seek(31932);w.takeTheLetter();
 assert.equal(w.nacreFight().state,'fight');
 assert.equal(saveNacre(w).g.state,'free');
 assert.ok(w.nacreLog().clear);assert.deepEqual(w.solarLeaf(),{});
});
test('a practice screening cannot enter a saved adventure or leave inputs armed',()=>{
 w.resetRun();w.freshJournal();
 const before=pose(),log=structuredClone(w.journal);
 assert.equal(w.takeTheLetter(),false);
 assert.deepEqual(pose(),before);assert.deepEqual(log,w.journal);
});

const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
test('a playable still remembers even a fractional frame, with no imported controls',()=>{
 for(const [i] of w.sunScenes.entries()){
    const cut=w.sunFootage(i);
    for(const frame of [cut.at,cut.at+.25,cut.at+cut.frames-.25]){
       const note=w.sunEnvelope(frame);
       assert.equal(note.length,18);
       const png=w.stampPng(pixel,note);
       const open=w.readPaperPng(png,w.cardTapeLimit,w.readPressTape);
       assert.deepEqual(open,{sun:{frame,movie:false}});
       assert.equal(w.sunSection(open.sun.frame),i);
    }
 }
});
test('the full movie carries the very same input changes the game knows how to play',()=>{
 const data=w.sunEnvelope(0,true);
 const head=Buffer.concat([w.movieLabel(data),Buffer.from([0,0,0,8,109,111,111,118])]);
 assert.ok(head.length<=w.moviePrefix);
 assert.deepEqual(w.readMovieNegative(head,w.readPressTape),{sun:{movie:true,frame:0}});
 assert.deepEqual(data.subarray(14,-4),new Uint8Array(paper.data.buffer));
});
test('reject a bad time, edition, flag, damaged file or changed action',()=>{
 for(const value of [NaN,-1,Infinity,'18',null,1.1+w.sunLength]){
    assert.equal(w.sunEnvelope(value),null);
 }
 assert.equal(w.sunEnvelope(1,true),null);
 for(const bytes of [w.sunEnvelope(3.75),w.sunEnvelope(0,true)]){
    for(const n of new Set([0,1,2,3,4,5,6,8,10,13,14,15,16,bytes.length>>1,bytes.length-1])){
       const damaged=bytes.slice();damaged[n]^=32;
       assert.equal(w.readSunEnvelope(damaged),null);
       assert.equal(w.readSunEnvelope(bytes.subarray(0,n)),null);
    }
 }
 const old=w.sunEnvelope(0,true);
 old[300]^=4;
 new DataView(old.buffer).setUint32(old.length-4,w.cardCrc(old,0,old.length-4));
 assert.equal(w.readSunEnvelope(old),null);
});

test('an audible flower, parry or wingbeat always plays a real note of the day',()=>{
 const source=fs.readFileSync(new URL('../src/70_audio.js',import.meta.url),'utf8');
 const notes=[];
 const {sfx,scaleFor}=new Function('WX','record',source+`
   const mode='play',hourDetached=false,P={x:1,y:0,z:4};
   AC={state:'running',currentTime:0};
   noise=()=>{};tone=record;
   return {sfx,scaleFor};`)(paper.weather,(a,b)=>{notes.push(a,b);});
 const pitch=scaleFor();
 const strength=[.483,.474,.79,.81,.83,1.08,1.12,1.36,1.382,1.42,1.57,1.25,
    ...Array.from({length:7},(_,i)=>.62+i*.28),
    ...Array.from({length:6},(_,i)=>.91+i*.133),0,1,2,3,4,5,6];
 for(const x of strength){
    notes.length=0;
    // The original kite passes a zero-based gate index with no location.
    sfx('ringKite',Number.isInteger(x)?undefined:1,0,4,x);
    assert.equal(notes.length,8);
    assert.ok(notes.every(n=>Number.isFinite(n)&&n>0));
    if(Number.isInteger(x))assert.equal(notes[0],pitch(6+x*2));
 }
});

test('the paused slider reaches each playable tick in its own shot, including the last frame',()=>{
 let times=0;
 for(const [i] of w.sunScenes.entries()){
    const shot=w.sunFootage(i),end=w.sunCutLimit(shot);
    assert.equal(w.sunCutFrame(shot,-1),shot.at);
    assert.equal(w.sunCutFrame(shot,end+1),w.sunCutFrame(shot,end));
    for(let n=0;n<=end;n++){
       const frame=w.sunCutFrame(shot,n);
       assert.equal(w.sunSection(frame),i);
       assert.equal(w.sunCutStep(shot,frame),n);
       assert.equal(w.sunCutStep(shot,frame+.001),n);
       assert.equal(w.readSunEnvelope(w.sunEnvelope(frame)).frame,frame);
       times++;
    }
 }
 assert.equal(times,w.sunScenes.reduce((n,s)=>n+s[2]*s[3],1));
 const last=w.sunFootage(w.sunScenes.length-1);
 assert.equal(w.sunCutFrame(last,w.sunCutLimit(last)),w.sunLength);
});
