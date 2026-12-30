import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {D,control} from './duel_bench.mjs';
import {rngOf} from './rng.mjs';

const b=new Bot('2026-12-29'),{W:w,IN:h}=b;
const fresh=()=>{
 w.resetRun();
 w.journal.wick={fall:{side:-1,save:2,caught:6,perfect:6}};
 w.journal.duels={};
};
const state=()=>JSON.stringify([w.trip,w.STAT,w.journal,b.P,w.clock]);

test('the borrowed red thread flies the same curve as the opening on every tick and lands on the same beat',()=>{
 for(const tap of [0,150,151,211,212,249,252,253,259,260]){
    fresh();
    const live=[],practice=[];
    w.onSling((e,q)=>live.push([e,q.tick]));
    assert.ok(w.slingStart(true));
    const real=w.trip.sling,copy=w.morrowSwing();
    const emit=(e,q)=>practice.push([e,q.tick]);
    emit('draw',copy);
    assert.deepEqual(copy,real);
    for(let i=1;i<=384;i++){
       if(i===tap)h.jump=1;
       b.tick();
       assert.equal(w.slingBeat(copy,i===tap,emit),i);
       assert.deepEqual(copy,real);
       assert.deepEqual(w.slingPlace(copy),w.slingPlace(real));
    }
    assert.deepEqual([...practice,['post',384]],live);
    assert.equal(w.trip.sling,null);
 }
 w.onSling(()=>{});
});

test('the first valid press holds and the two diamonds coincide for precisely frames 212 through 252',()=>{
 fresh();
 const before=state();
 for(let tap=0;tap<=384;tap++){
    const q=w.morrowSwing(),calls=[];
    for(let i=1;i<=384;i++)w.slingBeat(q,i===tap,(e,m)=>calls.push([e,m.tick]));
    const grade=tap<151||tap>259?0:tap>=212&&tap<=252?2:1;
    assert.equal(w.slingGrade(q),grade);
    assert.equal(q.roll,grade?tap:0);
    assert.deepEqual(calls[0],['cue',151]);
    assert.deepEqual(calls.at(-2),[grade?'through':'shield',260]);
    assert.deepEqual(calls.at(-1),['wing',365]);
    assert.equal(calls.filter(([e])=>e==='roll').length,Number(!!grade));
 }
 const early=w.morrowSwing(),steps=[];
 for(let i=1;i<=384;i++)w.slingBeat(early,i===180||i===221,e=>steps.push(e));
 assert.deepEqual(steps,['cue','roll','through','wing']);
 assert.equal(early.roll,180);
 assert.equal(state(),before);
});

test('a private two-cord duel carries only this pilot, their catch and roll without touching island records',()=>{
 fresh();
 const before=state(),normal=w.newDuel(0,0),template=structuredClone(normal);
 for(const side of [-1,1])for(const save of [-1,1,2])for(const roll of [null,0,1,2]){
    const take={side,save,caught:6,perfect:4},d=w.morrowTether(roll,take);
    take.side=-take.side;take.save=0;
    assert.deepEqual(d.dawn,{side,save,roll});
    assert.equal(d.p.ink,roll===2?100:roll===1?60:36);
    assert.equal(d.b.hp,240);
    assert.deepEqual(d.card,{...normal.card,hp:240,poise:70,shift:.55});
    assert.deepEqual(d.rules,normal.rules);
    const frame=D.duelPicture(d);
    assert.deepEqual(frame.dawn,d.dawn);
    d.b.hp=1;d.p.ink=0;d.card.hp=12;
    assert.equal(frame.b.hp,240);
    assert.equal(w.morrowTether(roll,take).b.hp,240);
 }
 assert.equal(normal.card.hp,504);
 assert.equal(normal.card.poise,118);
 assert.equal(normal.card.shift,.46);
 assert.deepEqual(w.newDuel(0,0),template);
 assert.deepEqual(normal,template);
 assert.equal(state(),before);
});

test('only a live unhurt rescue earns silver, and the first missed step is the one offered again',()=>{
 const d=w.newDuel(0,0);
 d.outcome='won';
 assert.equal(w.morrowSilverWing(d),false);
 assert.equal(w.morrowEncore(d),'retry');
 for(const side of [-1,1])for(const save of [-1,1,2])for(const roll of [null,0,1,2])
 for(const outcome of ['','lost','won'])for(const damage of [0,1,50]){
    const a=w.morrowTether(roll,{side,save});
    a.outcome=outcome;
    a.record.damage=damage;
    a.p.hp=100; // A patch may restore health, never the unhurt mark.
    const beat=save===2,swing=roll===null||roll===2;
    assert.equal(w.morrowSilverWing(a),outcome==='won'&&beat&&swing&&!damage);
    assert.equal(w.morrowEncore(a),outcome!=='won'?'retry':!beat?'beat':!swing?'swing':'retry');
 }
});

test('no idle win, both wing breaks for beginners and a clean rescue with the ordinary dodge and blade',()=>{
 fresh();
 const before=state();
 for(const side of [-1,1])for(const roll of [null,0,1,2])
 for(const style of ['still','mash','smash','reader','trained']){
    const d=w.morrowTether(roll,{side,save:2}),rng=rngOf(5);
    const phase=new Set();
    for(let i=0;i<120*65&&!d.outcome;i++){
       if(i%10===0)control(d,style,rng);
       w.duelStep(d);
       phase.add(d.b.phase);
    }
    if(style==='still'){
       assert.equal(d.outcome,'lost');
       assert.equal(w.morrowSilverWing(d),false);
       continue;
    }
    assert.equal(d.outcome,'won');
    assert.deepEqual([...phase],[0,1]);
    assert.ok(d.real>6&&d.real<18);
    if(roll===2&&(style==='reader'||style==='trained')){
       assert.equal(d.record.damage,0);
       assert.ok(w.morrowSilverWing(d));
    }
    if(style==='mash'||style==='smash')assert.ok(!w.morrowSilverWing(d));
 }
 assert.equal(state(),before);
});
