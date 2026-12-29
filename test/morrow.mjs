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

test('the post runners and the local rack keep skips, training runs and borrowed scores separate',()=>{
 const R=g.morrowRack();
 const practice=morrowGuide(-1,false),perfect=morrowGuide(1,true);
 assert.equal(g.morrowPilots(R,1).length,2);
 const fresh=run=>({tape:run.tape,q:run.last});
 for(const attempt of [{...fresh(practice),drill:{}},{...fresh(perfect),q:morrowSeek(perfect,777).q},
     {...fresh(perfect),q:{...perfect.last,tick:perfect.last.tick+2}}]){
    g.morrowRemember(R,attempt);assert.deepEqual(R,g.morrowRack());
 }
 const first=fresh(practice);
 assert.equal(g.morrowRemember(R,first),null);
 assert.equal(first.tape,null);
 assert.equal(R.first.tape,practice.tape);assert.equal(R.first.last,undefined);
 const deck=g.morrowPilots(R,1);
 assert.deepEqual(deck.map(a=>a.kind),['lark','starling','solo']);
 assert.deepEqual(deck[2].run.last,practice.last);
 assert.ok(R.first.last);
 assert.equal(R.last,null);assert.equal(R.best,null);
 R.mail=perfect;
 const race=run=>g.morrowRemember(R,{...fresh(run),race:{run:perfect}});
 const a=race(practice);
 assert.equal(R.best,a);assert.equal(R.last,a);
 assert.equal(g.morrowPilots(R,-1).length,5);
 const b=race(perfect);assert.equal(R.best,b);
 const c=race(practice);assert.equal(R.last,c);assert.equal(R.best,b);
 assert.equal(R.mail,perfect);assert.equal(g.morrowPilots(R,-1).length,6);
 assert.equal(g.morrowDecision(a,c).title,'Dead heat');
 assert.equal(g.morrowDecision(b,a).title,'You won');
 assert.equal(g.morrowDecision(c,b).title,'Rival won');
 assert.ok(g.morrowDecision(b,{...b,time:b.time-1}).why.includes('0.01 s'));
});
test('a split never awards points for a future star or a rescue nobody has flown yet',()=>{
 for(const run of [morrowGuide(1,true),morrowGuide(-1,false)]){
    const stars=g.morrowStars(run);
    for(let i=0;i<=6;i++){
       assert.ok(g.morrowStation(i)&&g.morrowAdvice(run,i));
       const tick=g.morrowLine(run,i);
       assert.equal(g.morrowLead(run,tick)-g.morrowLead(run,tick-1),stars[i]);
    }
    assert.equal(stars[g.morrowTip(run)],Math.min(...stars));
    let head=null;
    for(let t=0;t<=run.tape.ticks;t++){
       head=morrowSeek(run,t,head);
       assert.equal(g.morrowLead(run,t),morrowPoints(head.q));
    }
 }
});

test('a selected shutter survives the title reader, links and resending, and cannot change the result',()=>{
 const run=morrowGuide(1,true),first=g.morrowTakeoff(run,0);
 for(const t of [first,run.opening,run.splits[2].tick-71,run.time,run.catchAt+25,run.tape.ticks-1]){
    const data=morrowPack(run,t);
    const {dawn}=g.readPressTape(data);
    assert.deepEqual(dawn,{...run,shutter:t});
    assert.deepEqual(morrowSeek(dawn,dawn.shutter).q,morrowSeek(run,t).q);
    assert.deepEqual(morrowPack(dawn),data);
    assert.deepEqual(morrowOpenCode(morrowCode(dawn)),dawn);
    const bad=data.slice();bad[5]^=1;
    assert.equal(morrowRead(bad),null);
 }
 for(const t of [0,first-1,run.tape.ticks,6000,65535]){
    assert.equal(morrowPack(run,t),null);
    const bytes=morrowPack(run,run.time),view=new DataView(bytes.buffer);
    view.setUint16(5,t);
    view.setUint32(bytes.length-4,g.cardCrc(bytes,0,bytes.length-4));
    assert.equal(morrowRead(bytes),null);
 }
 assert.equal(morrowPack(run,first+.1),null);
 assert.equal(morrowPack(run,NaN),null);
});
test('a practice takeoff keeps the real hand, bank, lift, velocity and cooldown just after the last star',()=>{
 for(const run of [morrowGuide(-1,true),morrowGuide(-1,false),morrowGuide(1,false),flight(flick),
    flight(q=>({steer:1,dive:-1,tap:q.tick===1})),flight(()=>({steer:0,dive:1})),flight(()=>({}))]){
    const pristine=morrowPack(run);
    for(let i=0;i<7;i++){
       const start=g.morrowTakeoff(run,i),finish=g.morrowLine(run,i);
       const lens=g.morrowSight(run,i);
       assert.ok(start<=lens&&lens<finish);
       assert.equal(g.morrowCurrent(run,lens),i);
       const q=morrowSeek(run,start).q;
       assert.equal(q.next,i);assert.equal(q.save,0);
       assert.ok(q.t>0);
       let at=run.tape.runs.findIndex(v=>v.until>start),head=null;
       for(let tick=start+1;tick<=finish;tick++){
          head=morrowSeek(run,tick,head);
          const hand=g.morrowHand(head);
          assert.equal(hand,run.tape.runs[at]);
          if(hand.until===tick)at++;
          sparkStep(q,hand);
          assert.equal(q.beat,head.q.beat);
          assert.equal(q.bank,head.q.bank);
       }
       assert.deepEqual(q,morrowSeek(run,finish).q);
       assert.equal(i===6?Math.max(q.save,0):q.marks[i],g.morrowStars(run)[i]);
       assert.ok(g.morrowAdvice(run,i).length<90);
       q.marks.push(-1);q.x=9999;
    }
    assert.deepEqual(morrowPack(run),pristine);
    assert.deepEqual(run,morrowIndex(run.tape));
 }
});

test('a one-tick finish is legible and points to the exact stretch where the rival got away',()=>{
 const rival=morrowGuide(1,true);
 function trim(k){
    const inputs=structuredClone(rival.tape.runs);
    for(const cmd of inputs)if(cmd.dive)cmd.dive=1-k*.003;
    let i=0;
    return flight(q=>{
       if(inputs[i]?.until===q.tick)i++;
       return inputs[i]||{};
    });
 }
 const a=trim(7),b=trim(8);
 assert.equal(a.score,14);assert.equal(b.score,14);
 assert.equal(b.time-a.time,1);
 assert.equal(g.morrowTime(a.time),g.morrowTime(b.time));
 const places=g.morrowPrecision(a,b);
 assert.equal(places,3);
 assert.notEqual(g.morrowTime(a.time,places),g.morrowTime(b.time,places));
 assert.equal(morrowCompare(a,b),1);
 assert.ok(g.morrowDecision(a,b).why.includes('0.008 s'));
 const {i,delta}=g.morrowLesson(b,a);
 let last=0;
 for(let j=0;j<6;j++){
    const diff=b.splits[j].tick-a.splits[j].tick;
    assert.ok(delta>=diff-last);
    if(j===i)assert.equal(delta,diff-last);
    last=diff;
 }
 assert.ok(delta>0&&i>=0&&i<6);
 assert.equal(g.morrowLesson(a,a).i,-1);
});
