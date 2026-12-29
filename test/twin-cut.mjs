import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {control} from './duel_bench.mjs';
import {rngOf} from './rng.mjs';
const src=['00_util','42_bestiary','44_duel','45_review','45_foresight','45_silver','45_rally'].map(name=>
 readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {newDuel,orderDuel,duelStep,rallyGate,rallyCall,rallyDive,duelPicture,silverRead,duelEvent}=new Function(src+
 '\nreturn {newDuel,orderDuel,duelStep,rallyGate,rallyCall,rallyDive,duelPicture,silverRead,duelEvent}')();
function step(d,count=1){
 for(let i=0;i<count;i++)duelStep(d);
}
function near(i=0,level=1){
 const d=newDuel(i,level);
 d.b.duration=23;d.b.z=0;d.p.z=d.card.radius+1;
 return d;
}
function opening(i,level,age=.51){
 const d=near(i,level);orderDuel(d,'heavy');
 for(let n=0;n<320;n++){
    step(d);
    if(rallyGate(d)?.age>=age)return d;
 }
 assert.fail('heavy cut never opened');
}
test('one or two cuts give no shortcut, a connected third does, a miss gives none',()=>{
 for(const close of [false,true]){
    const d=near();
    if(!close)d.p.z=13;
    d.input.held='cut';
    for(let i=0;i<137;i++){
       step(d);
       assert.equal(!!rallyGate(d),close&&d.record.hits===3);
    }
    assert.equal(!!rallyGate(d),close);
    d.input.held='';step(d,220);
    assert.equal(rallyCall(d,1),false);
 }
});
test('the charged answer, heavy, gust and final stroke open a call even on cloned frames',()=>{
 for(let i=0;i<3;i++)for(let level=0;level<3;level++)for(const key of ['cut','heavy','gale','finish']){
    const d=near(i,level);
    if(key==='cut')d.p.reward=1.1;
    if(key==='gale')d.p.ink=100;
    if(key==='finish')d.b.state='stagger';
    orderDuel(d,key==='finish'?'cut':key);step(d,81);
    assert.equal(d.record.hits,1);
    assert.ok(rallyGate(d));
    assert.deepEqual(rallyGate(structuredClone(d)),rallyGate(d));
 }
});
test('one edge on either shoulder, one hit on the beat, with no cancellation or borrowed reward',()=>{
 for(const side of [-1,1])for(const [age,damage,crack] of [[0,8,7],[.428,18,17],[.802,18,17],[.84,8,7],[1.151,8,7]]){
    const d=opening(0,1,age),{p,b}=d;
    const copy=structuredClone(d);
    assert.equal(rallyCall(d,0),false);assert.deepEqual(d,copy);
    orderDuel(d,'roll');p.reward=1.21;
    const base=duelPicture(d),hp=b.hp,guard=b.guard;
    assert.equal(rallyCall(d,side),true);assert.equal(rallyCall(d,-side),false);
    assert.deepEqual(d.p,base.p);assert.deepEqual(d.input,base.input);
    assert.equal(d.rally.text,side===1?'Marble':'Lune');
    const replay=duelPicture(d),frozen=structuredClone(replay);
    for(let n=0;n<90&&d.rally;n++){
       assert.equal(rallyCall(d,side),false);step(d);step(base);
       assert.deepEqual(d.p,base.p);assert.deepEqual(d.input,base.input);
    }
    assert.deepEqual(replay,frozen);
    assert.equal(d.rally,undefined);
    assert.ok(p.reward>0);
    assert.equal(b.hp,hp-damage);assert.equal(b.guard,guard+crack);
    assert.equal(d.pair.cuts,1);assert.equal(d.pair.gold,Number(damage===18));
    assert.equal(d.record.hits,2);
    step(d,152);assert.equal(rallyGate(d),null);
 }
});
test('ring timing is fixed in duel time through hit-stop, slow motion and a queued roll',()=>{
 const d=opening(0,1,.41);
 assert.equal(rallyGate(d).grade,1);
 d.stop=.1;d.slow=.32;orderDuel(d,'roll');
 const first=rallyGate(d);
 step(d,12);assert.deepEqual(rallyGate(d),first);
 step(d,7);assert.equal(rallyGate(d).grade,2);
 const before=structuredClone(d);
 assert.equal(rallyCall(d,1),true);
 assert.deepEqual(d.input,before.input);
 const a=duelPicture(d),b=structuredClone(a);
 for(let i=0;i<130;i++){
    const frame=structuredClone(a);
    silverRead(a);assert.deepEqual(a,frame);
    step(a);step(b);assert.deepEqual(a,b);
 }
 assert.equal(a.pair.gold,1);
});
test('a gold wing clears only quills along its actual curve, on either side',()=>{
 for(const side of [-1,1])for(const good of [false,true]){
    const d=opening(2,1,good?.49:.975);d.p.z=11;
    rallyCall(d,side);
    const f=rallyDive(d.rally,d.b,d.card.radius,.52);
    d.shots=[{...f,move:'stars',dx:0,dz:0},{x:8*side,z:-7,dx:.1,dz:.1,move:'stars'}];
    step(d,85);assert.equal(d.shots.length,good?1:2);
    assert.equal(d.events.filter(e=>e.type==='scatter').length,Number(good));
    assert.equal(d.p.hp,100);
 }
});
test('the companion can open a seal and leave the finishing stroke to the player',()=>{
 for(const i of [0,1,2]){
    const d=opening(i);d.b.guard=d.card.poise-12;
    rallyCall(d,-1);step(d,49);
    assert.equal(d.b.state,'stagger');assert.equal(d.record.stagger,1);
    assert.equal(rallyGate(d),null);
    orderDuel(d,'cut');step(d,11);assert.equal(d.p.action,'finish');
    step(d,61);assert.equal(d.record.hits,3);assert.equal(d.b.guard,0);
    assert.equal(d.b.state,'recover');
 }
});
test('an incoming phase change is invulnerable and an interrupted invitation closes',()=>{
 const d=opening(2);
 assert.equal(rallyCall(d,1),true);
 const hp=d.b.hp;
 d.b.hp=10;
 step(d,58);assert.ok(hp>10);assert.equal(d.b.state,'change');assert.equal(d.b.hp,10);assert.equal(d.rally,undefined);assert.equal(d.pair,undefined);
 assert.equal(d.events.at(-1).type,'lift');
 for(const type of ['stagger','hurt','turn']){
    const q=opening(1);
    duelEvent(q,type);assert.equal(rallyCall(q,1),false);
 }
});
test('a winning paired strike fires exactly once, and no input follows the last frame',()=>{
 const d=opening(2);d.b.phase=1;d.b.hp=10;
 rallyCall(d,-1);step(d,80);
 assert.equal(d.outcome,'won');assert.equal(d.events.at(-1).type,'free');
 assert.equal(d.b.hp,0);
 const end=structuredClone(d);
 assert.equal(rallyCall(d,-1),false);step(d,300);
 assert.deepEqual(d,end);
});
test('first encounter through the dragon at every difficulty, mirrored paths and live flight snapshots',()=>{
 let gold=0,open=0,wins=0;
 for(const index of [0,1,2])for(const level of [0,1,2])for(const side of [-1,1]){
    const rand=rngOf(1),d=newDuel(index,level);
    let replay=null;
    for(let i=0;i<24000&&!d.outcome;i++){
       if(!(i%12))control(d,'trained',rand,.1);
       const call=rallyGate(d);
       if(call?.grade===2){
          assert.equal(rallyCall(d,side),true);open++;
          replay=duelPicture(d);
       }
       if(replay)Object.assign(replay.input,d.input);
       step(d);
       if(replay){
          step(replay);
          if(!d.rally||d.outcome){
             assert.deepEqual(replay,d);replay=null;
          }
       }
    }
    assert.ok(d.outcome);assert.ok(d.pair?.gold>0);
    gold+=d.pair.gold;
    if(d.outcome==='won')wins++;
 }
 assert.ok(wins>=12);
 assert.ok(gold>=80&&gold<=open);
});
