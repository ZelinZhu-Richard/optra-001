import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot();
const {MIN_CUT,MIN_START,MIN_STOP,MIN_AUTO,MIN_MISS,MIN_END}=w;
const words=u=>new Uint16Array(8).fill(u);
const film=(hands,rates=[2,3,4,7,5,12,1,3,2])=>{
 const r=w.minuteStrip(hands);let k=0;
 for(let t=0;t<MIN_END;t+=rates[k++%rates.length])assert(w.minuteCross(r,t));
 assert(w.minuteCross(r,MIN_END));return r;
};
test('the minute maps every score tick to a forward-moving physical clock',()=>{
 assert.equal(MIN_END,60*120);
 for(const a of w.minuteActs){
    let s=a.first;
    for(let t=0;t<=MIN_CUT;t++){
       const p=w.minuteClock(a,t);assert(Number.isInteger(p));
       assert(p>=s&&p-s<=5);s=p;
    }
    assert.equal(s,a.last);assert.equal(w.minuteClock(a,w.MIN_EARLY),a.lo);
    assert.equal(w.minuteClock(a,w.MIN_LATE),a.hi);
    assert.equal(w.minuteClock(a,0),a.first);
 }
});
test('eight pilot successes are worth zero player stamps',()=>{
 const p=film(w.minutePilot());
 assert.deepEqual(Array.from(p.proof),Array(8).fill(2));
 assert.deepEqual(w.minuteScore(p),{checked:8,seals:0,attempts:0,guided:8});
 const silent=film(words(MIN_MISS),[5,8,1]);
 assert.deepEqual(Array.from(silent.proof),Array(8).fill(1));
 assert.deepEqual(w.minuteScore(silent),{checked:8,seals:0,attempts:0,guided:0});
});
test('eight timed inputs run at uneven frame rates and only the edited scene loses its mark',()=>{
 const hands=Uint16Array.from([373,412,460,381,201,402,413,431]);
 const r=film(hands,[9,1,3,7,5,4,1,8]);
 assert.deepEqual(w.minuteScore(r),{checked:8,seals:8,attempts:8,guided:0});
 assert.equal(w.minuteChoice(r,3,227),true);
 assert.equal(w.minuteScore(r).seals,7);assert.equal(w.minuteScore(r).checked,7);
 assert(w.minuteShow(r,3*840+125));assert(w.minuteShow(r,3*840+839));
 assert.ok(r.m.unit.data.falls>0);w.minuteProof(r);
 assert.equal(r.proof[3],1);assert.equal(w.minuteScore(r).checked,8);
 w.minuteChoice(r,3,381);w.minuteProof(r);assert.deepEqual(hands,r.hands);
 assert.equal(w.minuteScore(r).seals,8);assert.equal(r.m.unit.data.falls,0);
});
test('backwards seeks and late changes regenerate the same physical ending in all eight scenes',()=>{
 for(let i=0;i<8;i++){
    const m=w.minuteTake(i);
    const result=t=>{
       const n=m.unit.data;
       return [m.seal,w.minuteRead(m),m.press,t,n.tick,
          m.act.card!==undefined?[w.P.x,w.P.y,w.P.z,n.score.high,n.score.hit]:
          i===2?[n.x,n.y,n.z,n.left,n.perfect]:i===3?[n.done,n.stamp,n.falls]:i===5?[n.s,n.dx,n.h,n.score]:
          [n.p.x,n.p.y,n.t,n.p.life,n.score.perfect]];
    };
    w.minuteSeek(m,MIN_CUT,413);
    const goal=result(413);assert(goal[0]);
    w.minuteSeek(m,107,413);w.minuteSeek(m,648,413);
    w.minuteSeek(m,MIN_CUT,413);assert.deepEqual(result(413),goal);
    w.minuteSeek(m,215,MIN_MISS);
    w.minuteSeek(m,MIN_CUT,MIN_MISS);assert.equal(m.seal,false);
    w.minuteSeek(m,MIN_CUT,MIN_START);assert.equal(m.seal,false);
    w.minuteSeek(m,MIN_CUT,MIN_STOP);assert.equal(m.seal,false);
    w.minuteSeek(m,428,413);w.minuteSeek(m,MIN_CUT,413);
    assert.deepEqual(result(413),goal);
 }
});
test('a valid crest outside the suggested cue wins on the water',()=>{
 const a=w.minuteTake(4);
 for(const t of [224,401,585]){
    assert(w.minuteSeek(a,840,t));assert(a.seal);
    assert.equal(a.unit.data.score.stamps,2);
 }
 for(const t of [285,510]){w.minuteSeek(a,840,t);assert(!a.seal);}
});
test('nine bits per scene hold every allowed intervention and two neutral choices',()=>{
 for(let t=0;t<=65535;t++){
    const ok=t===MIN_MISS||t===MIN_AUTO||t>=MIN_START&&t<=MIN_STOP;
    assert.equal(w.minuteValid(t),ok);if(!ok)continue;
    const hands=Uint16Array.from([t,MIN_AUTO,MIN_MISS,MIN_START,MIN_STOP,411,294,t]);
    const shutter=t%(MIN_END+1),b=w.minutePack(hands,shutter);
    assert.equal(b.length,18);assert.deepEqual(w.minuteUnpack(b),{hands,shutter});
    const c=w.minuteCode(hands,shutter);
    assert.equal(c.length,24);assert.deepEqual(w.minuteReadCode(c),{hands,shutter});
 }
 assert.equal(w.minuteCode(w.minutePilot()),'RE0BAADt7e3t7e3t7f9gEp5E');
});
test('unknown formats, impossible press slots, corrupt bytes and illegal seeks are rejected',()=>{
 const pilot=w.minutePilot();
 for(const n of [-1,.4,NaN,Infinity,MIN_END+1])assert.equal(w.minutePack(pilot,n),null);
 for(const x of [null,[],{},words(0),words(647),[402,412,418,464,512,460,237,0.4]]){
    assert.equal(w.minutePack(x),null);assert.equal(w.minuteStrip(x),null);
 }
 const b=w.minutePack(pilot);
 for(let j=0;j<18;j++){
    const v=b.slice();v[j]^=1;assert.equal(w.minuteUnpack(v),null);
    assert.equal(w.minuteUnpack(b.slice(0,j)),null);
 }
 for(const [j,value] of [[0,88],[2,2],[5,255],[4,65]]){
    const v=b.slice();v[j]=value;new DataView(v.buffer).setUint32(14,w.cardCrc(v,0,14));
    assert.equal(w.minuteUnpack(v),null);
 }
 for(const c of [null,'abc','x'.repeat(25),'%'.repeat(24),' '.repeat(24)])assert.equal(w.minuteReadCode(c),null);
 const r=w.minuteStrip();assert.equal(w.minuteShow(r,NaN),false);
 assert.equal(w.minuteChoice(r,8,414),false);assert.equal(w.minuteChoice(r,-1,414),false);
 assert.equal(w.minuteChoice(r,2,0),false);assert.deepEqual(r.hands,pilot);
});
test('PNG and MP4 embed the exact same shutter and score without embedding game state',()=>{
 const hands=Uint16Array.from([361,355,435,462,210,MIN_AUTO,MIN_MISS,400]);
 const tape=w.minutePack(hands,3725),packet={hands,shutter:3725};
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const paper=w.stampPng(png,tape);
 const movie=Buffer.concat([w.movieLabel(tape),w.isoBox('moov')]);
 assert.equal(movie.length,82);assert.deepEqual(w.readMovieNegative(movie,w.readPressTape),{minute:packet});
 assert.deepEqual(w.readPaperPng(paper,18,w.readPressTape),{minute:packet});
 assert.equal(w.readMovieNegative(movie),null);assert.equal(w.readCardPng(paper),null);
 for(let j=0;j<movie.length;j++)assert.equal(w.readMovieNegative(movie.subarray(0,j),w.readPressTape),null);
});


test('choosing a cue takes the remaining untouched shots without erasing the past',()=>{
 const d=w.minuteAudience(),r=d.reel;
 assert.equal(d.auto,true);
 w.minuteCross(r,112);assert.equal(w.minuteSlot(d),'ready');assert(!w.minuteHand(d));
 w.minuteCross(r,840+463);assert.equal(w.minuteSlot(d),'gold');assert(w.minuteHand(d));
 assert.equal(d.auto,false);assert.deepEqual(Array.from(r.hands),[MIN_AUTO,463,...Array(6).fill(MIN_MISS)]);
 w.minuteCross(r,840+464);assert.equal(w.minuteSlot(d),'taken');assert(!w.minuteHand(d));
 assert.deepEqual(w.minuteCredit(d),{own:0,medals:0});
 w.minuteCross(r,1680+312);assert.deepEqual(w.minuteCredit(d),{own:1,medals:1});
 assert.equal(w.minuteSlot(d),'early');assert(w.minuteHand(d));
 w.minuteLend(d,true);assert.equal(r.hands[2],312);assert.equal(r.hands[3],MIN_AUTO);
 w.minuteCross(r,2520+466);assert.equal(w.minuteSlot(d),'pilot');assert(!w.minuteHand(d));
 assert.deepEqual(w.minuteCredit(d),{own:2,medals:1});
 assert(w.minuteRedo(d,2));assert.deepEqual(w.minuteCredit(d),{own:1,medals:1});
 assert.equal(r.hands[1],463);assert.equal(r.hands[2],MIN_MISS);
 assert(!w.minuteRedo(d,8));assert(!w.minuteRedo(d,-1));
});
test('imported decisions can be recut but never claimed as personal bests',()=>{
 const d=w.minuteAudience(words(388)),r=d.reel;
 for(let i=0;i<=8;i++)w.minuteCross(r,i*840);
 assert.equal(w.minuteScore(r).seals,8);assert.equal(w.minuteSlot(d),'home');
 assert.deepEqual(w.minuteCredit(d),{own:0,medals:0});
 w.minuteRedo(d,3);w.minuteCross(r,2520+470);
 assert.equal(w.minuteSlot(d),'late');assert(w.minuteHand(d));
 w.minuteCross(r,3360);assert.deepEqual(w.minuteCredit(d),{own:1,medals:1});
 assert.equal(r.hands[4],388);
 w.minuteRedo(d,4);w.minuteCross(r,3360+647);assert.equal(w.minuteSlot(d),'missed');
 assert(!w.minuteHand(d));
});

test('results never flash a premature miss on the last few metres and do not drag the playhead',()=>{
 for(const val of [MIN_AUTO,361,463,MIN_MISS,MIN_START,MIN_STOP]){
    const r=w.minuteStrip(words(val));
    for(let i=0;i<8;i++){
       const base=i*840,success=[MIN_AUTO,361,463].includes(val);
       w.minuteShow(r,base+w.MIN_PRINT-1);const m=r.m;
       const before=w.minuteResult(r);assert.notEqual(before,1);
       w.minuteShow(r,base+w.MIN_PRINT);
       const snapshot=w.minuteRead(m);
       assert.equal(r.at,base+w.MIN_PRINT);assert.equal(m.step,w.MIN_PRINT);
       assert.equal(w.minuteResult(r),success?2:1);
       for(let j=w.MIN_PRINT+9;j<840;j+=13){
          w.minuteShow(r,base+j);assert.equal(w.minuteResult(r),success?2:1);
       }
       w.minuteShow(r,base+w.MIN_PRINT);
       assert.equal(w.minuteRead(m),snapshot);
       assert.equal(w.minuteProof(r),success);
    }
 }
});

test('24 and 30 fps movies use the same sample clock and stamps, including the silent takes',()=>{
 const h=new Uint16Array([370,MIN_MISS,MIN_AUTO,463,203,344,401,MIN_START]);
 const a=w.minutePlan(h,6439,{rate:24}),b=w.minutePlan(h,6439,{rate:30});
 assert.equal(a.frames,1440);assert.equal(b.frames,1800);
 assert.equal(a.samples,2880000);assert.deepEqual(a.tape,b.tape);
 assert.equal(a.samples,b.samples);
 assert.equal(a.keyCuts[8],1344);assert.equal(b.keyCuts[8],1680);
 assert.deepEqual(w.minuteUnpack(b.tape),{hands:h,shutter:6439});
 assert.throws(()=>w.minutePlan(h,0,{rate:0}));
 assert.throws(()=>w.minutePlan(h,-1,{rate:30}));
 const notes=w.minuteNotes(a);assert.deepEqual(notes,w.minuteNotes(b));
 assert.equal(notes.filter(v=>v.what==='beat').length,120);
 assert.equal(notes.filter(v=>v.what==='press').length,6);
 assert.equal(notes.filter(v=>v.what==='fly').length,7);
 const victories=notes.filter(v=>v.what==='win');
 assert.equal(victories.length,6);
 for(const {i,at}of victories){
    const t=at-i*840,m=w.minuteTake(i);
    assert.ok(t<=w.MIN_PRINT);
    if(t<w.MIN_PRINT){
       w.minuteSeek(m,t,h[i]);assert(m.seal);
       w.minuteSeek(m,t-1,h[i]);assert(!m.seal);
    }else{
       w.minuteSeek(m,840,h[i]);assert(m.seal);
    }
 }
 h.fill(65535);
 assert.notEqual(a.hands[0],h[0]);
 assert.equal(w.minuteNotes(w.minutePlan(h,0,{rate:24})).length,120);
});

test('a mid-shot seal can be kept when jumping away and is cleared by a retake',()=>{
 let early=0;
 for(let i=0;i<8;i++){
    const r=w.minuteStrip(words(412)),d={reel:r,own:new Uint8Array(8)};
    d.own[i]=1;
    const check=x=>w.minuteShow(r,i*MIN_CUT+x);
    check(142);assert.equal(w.minuteCredit(d).medals,0);
    for(let u=154;u<w.MIN_PRINT;u+=7){
       check(u);
       if(r.m.seal){
          early++;assert.equal(w.minuteCredit(d).medals,1);
          assert.equal(w.minuteResult(r),2);
          w.minuteShow(r,((i+3)%8)*MIN_CUT+230);
          assert.equal(w.minuteCredit(d).medals,1);
          check(u);assert.equal(w.minuteResult(r),2);
          check(204);assert.equal(w.minuteResult(r),0);
          break;
       }
    }
    check(w.MIN_PRINT);assert.equal(w.minuteCredit(d).medals,1);
    assert(w.minuteProof(r));assert(r.m.seal);
    assert(w.minuteRedo(d,i));assert.equal(w.minuteCredit(d).medals,0);
    assert.equal(w.minuteResult(r),0);assert.equal(r.proof[i],0);
 }
 assert.ok(early>=4);
});

test('a personal best remembers earned choices, never a pilot or a visiting film',()=>{
 const d=w.minuteAudience(words(412));
 assert.equal(w.minuteKeep(d),null);
 const r=d.reel;r.hands[0]=MIN_AUTO;r.hands[1]=MIN_MISS;r.hands[3]=MIN_START;
 for(let i=0;i<8;i++){
    w.minuteScene(r,i);w.minuteProof(r);
    d.own[i]=i<5?1:0;
 }
 assert.deepEqual(w.minuteCredit(d),{own:3,medals:2});
 const b=w.minuteKeep(d);assert.equal(b.medals,2);
 const h=w.minuteSaved(JSON.parse(JSON.stringify(b))).hands;
 assert.deepEqual(Array.from(h),[MIN_MISS,MIN_MISS,412,MIN_MISS,412,MIN_MISS,MIN_MISS,MIN_MISS]);
 for(const slot of [null,{},'oops',{medals:2,code:'no'},{...b,medals:4},{...b,code:w.minuteCode(h,317)},{medals:8,code:w.minuteCode(w.minutePilot())}]){
    assert.equal(w.minuteSaved(slot),null);
 }
 const f=film(h);
 assert.deepEqual(w.minuteScore(f),{checked:8,seals:2,attempts:2,guided:0});
});
