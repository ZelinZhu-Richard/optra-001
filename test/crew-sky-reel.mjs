/* The short film has to be as playable as the uncut battle. Test
   the same 120 Hz clock the viewer runs and the shipped MP4 format. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
import {flight} from './crew-sky-flight.mjs';
const C=crewBoot(),w=boot('2026-12-28',C);
const film=C.crewSkyDemoBegin(w);
const slot=structuredClone(w.snapshot());
assert.equal(C.crewSkyDemoStep(film,24),0);
while(C.crewSkyDemoStep(film,177)===0){}
const q=film.q;
function cut(b){
 const reel=C.crewSkyReel(b);
 assert.ok(reel?.duration>=1&&reel.duration<=3600);
 let last=b.start,i=0;
 for(const m of reel.moments){
    assert.equal(m.start,i);assert.ok(m.start<m.end);
    assert.ok(m.from>=last&&m.from<m.to&&m.to<=b.end);
    if(m.line)assert.ok(m.end-m.start>120,'A full second to read '+m.line[3]);
    last=m.to;i=m.end;
 }
 assert.equal(i,reel.duration);
 last=-1;
 for(let n=0;n<=i;n++){
    const k=C.crewSkyReelAt(reel,n),m=reel.moments[k.i];
    assert.ok(m.start<=n&&m.end>=n);
    assert.ok(k.tick>=last&&m.from<=k.tick&&k.tick<=m.to);
    assert.equal(k.name,m.name);
    last=k.tick;
 }
 assert.equal(last,C.crewSkyPoint(b,b.end,288));
 return {reel,last};
}
test('the title performance starts at the moon and reaches a playable frame with no credit or world change',()=>{
 const {reel,last}=cut(q.watchTape);
 assert.deepEqual([q.real,q.alba.mode,q.stats.damage],[12108,'won',79704]);
 assert.deepEqual([reel.duration,reel.moments.length,last],[3600,12,10895]);
 assert.equal(reel.moments[0].line[3],'There’s a girl still out in this rain.');
 assert.equal(reel.moments[6].line[3],'Her mittens were red.');
 assert.ok(reel.moments.some(m=>m.name==='The flock'));
 assert.equal(C.crewAlbaCredit(q.book,q),false);
 assert.deepEqual(w.snapshot(),slot);
});
test('the highlights keep control in reach after a lost duel, the letter ending or a partial recording',()=>{
 assert.equal(C.crewSkyReel(null),null);
 for(const cfg of [{idle:true,level:2},{home:true,skip:true,level:0}]){
    const f=flight({C,...cfg});
    assert.equal(C.crewSkyReel(f.q.watchTape),null);
    const res=f.run(cfg),b=res.watchTape;
    assert.equal(res.alba.mode,cfg.idle?'retry':'won');
    const {last}=cut(b);
    assert.equal(C.crewAfterRace(res,last).at,last);
    for(const start of [1800,3000,last-900]){
       const partial={...b,start,scenes:b.scenes.slice(),marks:b.marks.filter(m=>m.t>=start)};
       C.crewSkyTrim(partial);
       const {reel}=cut(partial);
       assert.equal(reel.moments[0].line,null);
       assert.ok(reel.moments[0].from>=start);
    }
 }
});
test('both playable movie orientations offer an actual choice at the shutter',()=>{
 const day=boot('2027-05-08',C);
 for(const tall of [false,true]){
    const at=cut(q.watchTape).last;
    const tape=C.crewAfterPack(q,{at,lens:3,tall,angle:-.98,tilt:.337,zoom:1},w.cardCrc);
    const header=w.movieLabel(tape);
    // The movie box follows Deckle's label. We never need a video decoder
    // or a copy of the media samples to leave the film at the right point.
    assert.ok(header.length+8<=w.moviePrefix);
    const bytes=new Uint8Array(header.length+8);
    bytes.set(header);bytes.set([0,0,0,8,109,111,111,118],header.length);
    const data=w.readMovieNegative(bytes,b=>C.crewAfterRead(b,w.cardCrc));
    assert.ok(data?.sky&&data.tall===tall&&data.at===at&&data.lens===3);
    const copy=C.crewAfterLoad(data,day);
    assert.equal(C.crewAfterFeed(copy,24000),1);
    const take=C.crewAfterRace(copy.q,at),next=take.q;
    assert.equal(C.crewBio(C.crewLead(next)).name,'Calder');
    assert.equal(next.real,at);
    const strike=!tall;
    const hand=strike?{held:C.CREW_KEY.cut}:{};
    for(let n=0;n<9000&&!next.watchTape.closed;n++)C.crewSeriesStep(next,hand);
    assert.equal(next.alba.mode,strike?'won':'retry');
    assert.equal(C.crewAlbaCredit(next.book,next),false);
    assert.deepEqual(q.stats,copy.q.stats);
    assert.equal(copy.q.real,q.real);
    bytes[bytes.length-12]^=1;
    assert.equal(w.readMovieNegative(bytes,b=>C.crewAfterRead(b,w.cardCrc)),null);
 }
});
test('hand aiming keeps the original floating point input until lock takes over',()=>{
 const job=C.crewSkyDemoBegin(w);
 assert.equal(C.crewSkyDemoStep(job,1840),0);
 const at=job.q.real;
 for(let j=0;j<93;j++){
    const v={x:Math.sin(j*.17),y:Math.cos(j*.71),yaw:Math.PI*j/97,pitch:1-j/50};
    C.crewSeriesStep(job.q,v);
 }
 assert.equal(C.crewSkyDemoStep(job,23000),1);
 const b=C.crewAfterPack(job.q,{at,lens:2,tilt:.23,zoom:.9,angle:2},w.cardCrc);
 const data=C.crewAfterRead(b,w.cardCrc);
 assert.ok(data.frames.some(f=>f.steer===0&&f.pitch!==0));
 assert.ok(data.frames.some(f=>f.steer===1));
 assert.ok(data.frames.some(f=>f.steer===2));
 const played=C.crewAfterLoad(data,w);
 assert.equal(C.crewAfterFeed(played,23000),1);
 for(const n of [at+1,at+2,at+47,at+92,at+130]){
    const one=C.crewWatchSeek(job.q,null,n),two=C.crewWatchSeek(played.q,null,n);
    assert.deepEqual(two.controls,one.controls);
    assert.deepEqual(C.crewLead(two),C.crewLead(one));
 }
});
