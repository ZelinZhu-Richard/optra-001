import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rngOf} from './rng.mjs';
import {control} from './duel_bench.mjs';
const files=['00_util','42_bestiary','44_duel','45_review','45_foresight','45_silver','45_rally','45_star_dive'];
const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const T=new Function(files.map(read).join('\n')+
  '\nreturn {newDuel,duelPicture,orderDuel,duelStep,silverRead,duelDanger,duelEvent,incoming,wound,starDiveCall,starDiveOffer,starDiveGrade,starDiveLine,starDivePress,starDiveOpen,starDiveClose,rallyCall,betweenDuelists,SWORD_MOVES,DUEL_DT,ARENA}')();

function step(d,stop,n=800){
 for(let i=0;i<n;i++){
    if(stop(d))return i;
    T.duelStep(d);
 }
 throw Error('Did not reach '+stop+' at '+d.real);
}
function fold(i=0,l=1,at=7.1){
 const d=T.newDuel(i,l);
 d.p.z=at;d.b.z=0;d.b.duration=40;
 d.input.x=1;
 T.orderDuel(d,'roll');T.duelStep(d);
 T.incoming(d,'wing',0,0);
 assert.equal(d.record.perfect,1);
 return d;
}
test('the wing waits for a real perfect roll to finish and a late call can still board',()=>{
 for(const i of [0,1,2])for(const side of [-1,1]){
    const d=T.newDuel(i);
    d.p.blink=1;d.p.reward=2;
    assert.equal(T.starDiveOffer(d,side),false);
    T.orderDuel(d,'dive');T.duelStep(d);assert.equal(d.p.action,'');
    const q=fold(i),before=structuredClone(q);
    for(const other of [0,2,NaN])assert.equal(T.starDiveCall(q,other),false);
    assert.equal(T.starDiveOffer(q,side),true);assert.deepEqual(q,before);
    const copy=T.duelPicture(q);
    assert.ok(T.starDiveCall(q,side));
    assert.equal(T.starDiveCall(q,-side),false);
    while(!q.dive.jump){
       assert.equal(q.p.action,'roll');assert.deepEqual(q.p,copy.p);
       T.duelStep(q);T.duelStep(copy);
    }
    assert.equal(q.dive.jump.side,side);assert.equal(q.p.action,'dive');
    assert.equal(copy.p.action,'');
    assert.ok(T.starDiveCall(copy,side));
    assert.equal(T.rallyCall(copy,side),false);
 }
});
test('a following ray, an unreachable target or a keeper changing phase vetoes the invitation',()=>{
 for(const side of [-1,1]){
    const d=fold(2,2);
    d.b.state='strike';d.b.move='storm';
    const lock=T.duelPicture(d);
    lock.b.state='change';assert.equal(T.starDiveOffer(lock,side),false);
    const far=fold();far.p.z=15;far.b.z=-14;
    assert.equal(T.starDiveOffer(far,side),false);
    const ink=fold(2,2);
    // When grace expires the second front reaches the rolling boots.
    ink.shots.push({x:ink.p.x+4.811,z:ink.p.z+4.254,dx:0,dz:-10,life:2,move:'stars'});
    const q=T.duelPicture(ink);
    step(q,x=>x.record.damage>0,130);
    assert.equal(T.starDiveOffer(ink,side),false);
    assert.equal(ink.record.damage,0);
    step(q,x=>x.p.hurt<=0);assert.equal(T.starDiveOffer(q,side),false);
 }
});
test('first stroke commits on either side of gold, light for damage or heavy for the seal',()=>{
 const {starDiveGrade:grade,starDiveOpen:a,starDiveClose:b}=T;
 assert.deepEqual([grade(a-1e-12),grade(a),grade(b),grade(b+1e-12)],[1,2,2,1]);
 for(let i=0;i<=2;i++)for(const side of [-1,1])for(const l of [0,1,2]){
    const d=fold(i,l);
    assert.ok(T.starDiveCall(d,side));
    step(d,x=>!!x.dive.jump);
    const early=T.duelPicture(d),late=T.duelPicture(d),skip=T.duelPicture(d);
    step(d,x=>x.p.age>=a);
    const hit=(f,key,hot)=>{
       const other=key==='cut'?'heavy':'cut';
       T.orderDuel(f,key);
       const event=f.dive.stroke;
       assert.equal(event.k,hot?2:1);
       T.orderDuel(f,other);
       assert.equal(f.dive.stroke,event);
       step(f,x=>x.p.spent);
       const e=f.events.find(e=>e.dive===f.dive.jump.id);
       assert.equal(e.text,String(Math.round((key==='cut'?29:16)*1.46*(hot?1.64:1)*f.rules.force)));
       assert.equal(f.b.guard,(key==='cut'?14:36)*(hot?1.64:1));
       assert.equal(e.gold,hot);assert.equal(e.stroke,key);
       assert.equal(f.p.reward,0);
       assert.equal(f.record.cuts,1);assert.equal(f.record.hits,1);
       assert.equal(f.dives.hits,1);assert.equal(f.dives.gold,Number(hot));
       assert.ok(f.p.age>=T.SWORD_MOVES.dive.wind);
       assert.equal(f.p.action,'dive');assert.equal(f.stop,hot?.104:.072);
       step(f,x=>!x.dive);
       assert.equal(f.record.hits,1);assert.equal(f.p.action,'');
       return f;
    };
    const saved=structuredClone(d),light=hit(T.duelPicture(d),'cut',true);
    const heavy=hit(T.duelPicture(d),'heavy',true);
    assert.ok(light.b.hp<heavy.b.hp&&light.b.guard<heavy.b.guard);
    assert.deepEqual(d,saved);
    hit(early,'cut',false);step(late,x=>x.p.age>b);hit(late,'heavy',false);
    step(skip,x=>!x.dive);
    assert.equal(skip.record.hits,0);assert.equal(skip.b.guard,0);assert.equal(skip.p.reward,0);
    assert.ok(skip.events.some(e=>e.type==='alight'));
 }
});
test('the air counter can open a real seal and end the duel without a second impact',()=>{
 for(const side of [-1,1]){
    const d=fold(1);
    d.b.guard=d.card.poise-52;d.b.guardHold=3.16;
    assert.ok(T.starDiveCall(d,side));
    step(d,x=>x.dive.jump&&x.p.age>=.268);
    T.orderDuel(d,'heavy');
    const other=T.duelPicture(d);other.b.phase=1;other.b.hp=5;
    step(other,x=>x.outcome==='won');
    assert.equal(other.record.hits,1);
    assert.equal(other.events.filter(e=>e.type==='free').length,1);
    step(d,x=>x.b.state==='stagger');
    assert.equal(d.record.stagger,1);
    assert.equal(T.rallyCall(d,side),false);
    step(d,x=>!x.dive);T.orderDuel(d,'cut');T.duelStep(d);
    assert.equal(d.p.action,'finish');
    step(d,x=>x.p.spent);
    assert.equal(d.events.filter(e=>e.type==='sealbreak').length,1);
 }
});

test('every offered trajectory lands in moving fights on the three courts at all speeds',t=>{
 let checks=0,count=0,rounds=0;
 const courts=[0,0,0];
 for(const i of [0,1,2])for(const level of [0,1,2])for(const seed of [0,3,11,26]){
    const rand=rngOf(31*seed+4),d=T.newDuel(i,level);
    const side=seed%2?1:-1;
    let next=0,wait=0,rides=0;
    for(let n=0;n<36000&&!d.outcome;n++){
       if(n>=next&&!(d.dive&&!d.p.spent)){
          control(d,'trained',rand,.136);next=n+Math.round(9+12*rand());
          if(d.p.action==='roll')d.input.held='';
       }
       const offer=T.starDiveOffer(d,side);
       wait=offer?wait+1:0;
       if(wait>=12+seed){
          assert.ok(T.starDiveCall(d,side));
          rides++;wait=0;
       }
       if(d.dive?.jump&&!d.dive.stroke&&d.p.age>=T.starDiveOpen+.074)
          T.orderDuel(d,rand()<.5?'cut':'heavy');
       T.duelStep(d);
       if(d.dive){
          assert.ok(Math.hypot(d.p.x,d.p.z)<=T.ARENA+1e-6);
          assert.ok(Number.isFinite(d.p.yaw));
          checks++;
       }
    }
    assert.ok(d.outcome);
    assert.equal(d.dives?.gold||0,rides);
    assert.ok(rides<=d.record.perfect);
    courts[i]+=rides;count+=rides;rounds++;
 }
 assert.ok(count>75&&courts.every(n=>n>0));
 t.diagnostic(JSON.stringify({rounds,count,courts,checks}));
});
