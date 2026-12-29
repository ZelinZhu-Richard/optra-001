import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const g=boot('2026-12-29');
const {morrowTape,morrowWrite,morrowIndex,morrowSeek,morrowGuide,morrowPoints,morrowPack,morrowRead,
 morrowCompare,morrowOpenCode,morrowCode,morrowLimit,morrowBytes,sparkNew,sparkStep,sparkLand,sparkMarks}=g;
function flight(control,each=()=>{}){
 const tape=morrowTape(),q=sparkNew();
 each(q);
 while(q.t<sparkLand&&q.tick<morrowLimit){
    const input=control(q);
    morrowWrite(tape,input);sparkStep(q,input);
    each(q);
 }
 const run=morrowIndex(tape);
 assert.ok(run);
 assert.deepEqual(q,run.last);
 return run;
}
const flick=q=>({steer:1.07*Math.sin(q.tick*.0134),dive:Math.cos(q.tick*.08),tap:q.tick%31===0});
test('a flight with moving hands and a held spark can be wound in either direction at every step',()=>{
 const prior=JSON.stringify([g.STAT,g.P,g.journal,g.trip]);
 const other=boot('2026-09-03'),inDay=g.morrowGuide(1,true);
 for(const play of [flick,q=>({steer:q.t<6?0:-1,dive:q.t>2&&q.t<22?1:0,tap:q.tick===3||q.t>27.639&&!q.save})]){
    const states=[];
    const live=flight(play,q=>states.push({...q,marks:[...q.marks]}));
    const bytes=morrowPack(live);
    const seen=other.morrowRead(bytes);
    assert.deepEqual(live,seen);
    let head;
    for(let i=0;i<states.length;i++){
       head=morrowSeek(seen,i,head);assert.deepEqual(head.q,states[i]);
    }
    for(let i=states.length-1;i>=0;i--){
       head=morrowSeek(seen,i,head);
       assert.deepEqual(head.q,states[i]);
    }
    assert.deepEqual(morrowSeek(seen,1e6).q,live.last);
    head=morrowSeek(seen,4100);head.q.marks.fill(0);
    assert.deepEqual(morrowSeek(seen,4100).q,states[4100]);
    assert.deepEqual(morrowSeek(inDay,123,head).q,morrowSeek(inDay,123).q);
 }
 assert.equal(JSON.stringify([g.STAT,g.P,g.journal,g.trip]),prior);
});
test('a tied score depends only on the time to the sixth star, before the catch slows the clock',()=>{
 for(const side of [-1,1]){
    const lark=morrowGuide(side,false),starling=morrowGuide(side,true);
    assert.equal(lark.score,7);assert.equal(starling.score,14);
    for(const r of [lark,starling]){
       assert.equal(r.last.side,side);
       assert.ok(r.opening>0&&r.opening<r.splits[0].tick);
       assert.ok(r.catchAt>r.time&&r.catchAt<r.tape.ticks);
       assert.equal(r.time,r.splits[5].tick);
       assert.ok(r.splits.every((v,i)=>morrowSeek(r,v.tick-1).q.next===i&&morrowSeek(r,v.tick).q.next===i+1));
       assert.equal(r.score,morrowPoints(r.last));
       assert.equal(morrowCompare(r,r),0);
    }
    assert.ok(morrowCompare(lark,starling)<0);
    let wins=0;
    for(let trim=0;trim<37;trim++){
       const run=flight(q=>{
          const i=q.next,t=q.t;
          const x=(sparkMarks[i]?.[1]||0)*(i===1?side:1);
          const steer=Math.sign(x-q.x-.103*q.vx);
          const dive=i<6&&sparkMarks[i][0]-t>(.19+trim*.057)?1:0;
          const tap=t>=1.13&&!q.open||t>3.44&&!q.beat&&(t<18.02||t>19.73&&t<24.082)||t>27.62&&!q.save;
          return {steer,dive,tap};
       });
       if(morrowCompare(run,starling)>0){
          assert.equal(run.score,14);assert.ok(run.time<starling.time);wins++;
       }
    }
    assert.ok(wins>=5,'the fastest full-score opponent is beatable on either shore');
 }
});
test('holds need only a few bytes and an active stick keeps each partial deflection, down to the last bit',()=>{
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const slow=flight(()=>({dive:-1,steer:1})),busy=flight(flick);
 assert.ok(slow.tape.ticks>5000&&slow.tape.ticks<morrowLimit);
 assert.equal(morrowPack(slow).length,12);
 assert.equal(morrowCode(busy),'');
 for(const r of [slow,busy,morrowGuide(-1,true),morrowGuide(1,false)]){
    const bytes=morrowPack(r);
    assert.ok(bytes.length<=morrowBytes);
    if(r!==busy)assert.deepEqual(morrowOpenCode(morrowCode(r)),r);
    const sheet=g.stampPng(png,bytes);
    assert.equal(g.readCardPng(sheet),null);
    assert.deepEqual(g.readPaperPng(sheet,morrowBytes,g.readPressTape).dawn,r);
    const offset=new Uint8Array(bytes.length+14);offset.set(bytes,7);
    assert.deepEqual(morrowRead(offset.subarray(7,-7)),r);
 }
});
test('a changed, unfinished, overlong or noncanonical race cannot set a score',()=>{
 const original=morrowPack(flight(()=>({})));
 const seal=(array,put)=>{
    const view=new DataView(array.buffer);
    put(view);
    view.setUint32(array.length-4,g.cardCrc(array,0,array.length-4));return array;
 };
 for(const bad of [null,'',{},new Uint8Array(),new ArrayBuffer(9),new Uint8Array(morrowBytes+1),
       original.slice(0,-1),new Uint8Array([...original,0])])assert.equal(morrowRead(bad),null);
 for(const bad of [null,0,'','%00','a'.repeat(2000),'☀',morrowCode(morrowGuide(1,true))+'!'])assert.equal(morrowOpenCode(bad),null);
 for(let i=0;i<original.length;i++){
    const wrong=original.slice();wrong[i]^=1;
    assert.equal(morrowRead(wrong),null);
 }
 for(const n of [0,1,7,1681,4715,4717,6001,65535]){
    const wrong=seal(original.slice(),d=>{d.setUint16(3,n);d.setUint16(6,n);});
    assert.equal(morrowRead(wrong),null);
 }
 const duplicate=seal(new Uint8Array([...original.slice(0,8),224,0,8,0,0,0,0]),d=>d.setUint16(6,4708));
 assert.equal(morrowRead(duplicate),null);
 const fields=morrowPack(flight(()=>({steer:.255,dive:.232})));
 for(const value of [NaN,Infinity,-Infinity,0,-0,1,-1,1+1e-8,-2]){
    for(const offset of [8,16])assert.equal(morrowRead(seal(fields.slice(),d=>d.setFloat64(offset,value))),null);
 }
 assert.equal(morrowRead(seal(original.slice(),d=>d.setUint8(5,254))),null);
 assert.equal(morrowRead(seal(original.slice(),d=>d.setUint8(2,0))),null);
});
