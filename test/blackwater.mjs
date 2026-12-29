import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const W=boot('2026-12-29'),{wakeNew,wakeStep,wakeHit,wakeCutWindow,wakeNeed,wakeRules}=W;
W.advance(.61);
const source=structuredClone(W.snapshot());
function fly(q,gold=true){
 const h=wakeHit(q),dive=q.state==='ride'&&q.charge>=wakeNeed(q);
 let steer=0,beat=wakeCutWindow(q)>=(gold?2:1);
 if(h){
    if(h.beat)beat=h.ready&&h.d<=(gold?4:23);
    else steer=(h.a.which*(gold?.703:.973)-q.x)*4.5;
 }
 return {steer,beat,dive};
}
function sail(level,fn=fly,side=1,emit=()=>{}){
 const q=wakeNew(level,side);
 for(let i=0;i<120*146&&!['lost','won'].includes(q.state);i++)wakeStep(q,fn(q),emit);
 return q;
}
test('three changing movements, two bearings and three speeds allow an unbroken flight',()=>{
 for(let i=0;i<3;i++)for(const side of [-1,1])for(const gold of [false,true]){
    const events=[],q=sail(i,q=>fly(q,gold),side,(e,k)=>events.push([e,k]));
    assert.equal(q.state,'won');
    assert.equal(q.knots,3);assert.equal(q.damage,0);assert.equal(q.high,q.good);
    assert.ok(q.parries>=4&&q.dodges>=2);
    assert.equal(q.marks,gold?3:0);
    if(gold)assert.equal(q.perfect,q.good);
    assert.deepEqual(events.filter(e=>e[0]==='ride'),[['ride',0],['ride',1],['ride',2]]);
    for(const e of ['dive','break','full'])assert.equal(events.filter(row=>row[0]===e).length,3);
    assert.ok(q.finish>=120*31&&q.finish<=120*110);
 }
});
test('holding the wingbeat works on Story. Random pounding and idle flight lose on Tempest',()=>{
 const easy=sail(0,q=>({dive:q.charge===wakeNeed(q),held:true}));
 assert.equal(easy.state,'won');assert.equal(easy.damage,0);
 const lost=sail(2,q=>({dive:true,beat:q.tick%13===0}));
 assert.equal(lost.state,'lost');assert.equal(lost.hp,0);
 const idle=sail(1,()=>({}));assert.equal(idle.state,'lost');
 const keep=structuredClone(idle);wakeStep(idle,{beat:true});assert.deepEqual(idle,keep);
});
test('a quill hits on the advertised frame with late grace and exactly one result',()=>{
 for(let l=0;l<3;l++){
    const r=wakeRules[l];
    for(const n of [r.beat+1,r.beat,r.silver+1,r.silver,0,-r.grace,-r.grace-1]){
       const q=wakeNew(l);wakeStep(q,{dive:true});wakeStep(q);
       const contact=q.lane.end;
       while(q.at<=contact+r.grace+1)wakeStep(q,{beat:q.at+1===contact-n});
       const grade=n>r.beat||n< -r.grace?0:n>r.silver?1:2;
       assert.equal(q.last.grade,grade);assert.equal(q.charge,grade);
       assert.equal(q.damage+q.parries,1);
       assert.equal(q.last.when,grade===0?contact+r.grace:contact-Math.min(n,0));
    }
 }
});
test('all doors can be reached from the wrong edge after a human reaction delay',()=>{
 for(const [phase,song] of W.wakeSongs.entries()){
    for(let bar=0;bar<song.length;bar++){
       const [kind]=song[bar];
       if(kind==='wave'||kind==='quill')continue;
       for(const side of [-1,1]){
          const q=Object.assign(wakeNew(2),{phase,state:'ride',x:side,vx:2.43*side,bar});
          wakeStep(q);const lane=q.lane;
          while(!lane.done)wakeStep(q,q.at<53?{}:fly(q));
          assert.equal(q.last.grade,2,kind);
          assert.equal(q.damage,0);
       }
    }
 }
});
test('stepping clear of the locked quill is safe and yields no free counter',()=>{
 const q=wakeNew();wakeStep(q,{dive:true});wakeStep(q);
 while(!q.lane.done)wakeStep(q,{steer:q.lane.locked?1:0});
 assert.equal(q.misses,1);assert.equal(q.charge+q.damage,0);
});
test('dive input is caught during the parry hold and its three silver slices restore hearts',()=>{
 const q=wakeNew(1);q.hp=1;
 let taps=0;
 for(let i=0;i<120*85&&q.state!=='won';i++){
    const u=fly(q);
    if(u.dive){u.dive=q.hold===9;if(u.dive)taps++;}
    wakeStep(q,u);
 }
 assert.equal(q.state,'won');assert.equal(q.hp,4);assert.equal(taps,3);
});
test('controller recordings give the same motion and results through pause and frame drops',()=>{
 const tape=[],q=sail(2,q=>{const u=fly(q);tape.push(u);return u;});
 for(const n of [1,2,4,8,27]){
    const a=wakeNew(2);
    for(let i=0;i<tape.length;i+=n){
       for(const u of tape.slice(i,i+n))wakeStep(a,u);
    }
    assert.deepEqual(q,a);
 }
});
test('only freeing Blackfin with Vesper earns sea glass. Repeat saves only improve the chosen difficulty',()=>{
 const q=sail(1),s=structuredClone(source);
 assert.equal(W.wakeSave(q,s.book),null);
 s.book.duels.kite={wins:1,best:[null,56,null],clean:false,perfect:0};
 assert.equal(W.wakeSave(sail(1,()=>({})),s.book),null);
 assert.deepEqual(W.wakeSave(q,s.book),{first:true,faster:false});
 assert.equal(W.wakeSave(q,s.book),null);
 assert.deepEqual(W.wakeSave(sail(1,x=>fly(x,false)),s.book),{first:false,faster:false});
 const r=W.recordCopy(s);
 assert.equal(r.book.wick.wake.wins,2);assert.deepEqual(r.book.wick.wake.best,[null,q.finish,null]);
 assert.ok(W.wickStory(s.S,r.book,r.heron,null).earned.includes('surf'));
 assert.ok(W.loadRecord(r));assert.deepEqual(W.snapshot().book.wick,r.book.wick);
 delete s.book.duels.kite;
 assert.equal(W.recordCopy(s).book.wick,undefined);
 const bad={wake:{wins:7,best:[-3,0,NaN]}};
 assert.equal(W.wickRecord(bad,false,r.book.duels.kite),null);
 assert.deepEqual(W.recordCopy(source).book.duels,{});
});
