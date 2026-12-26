import test from 'node:test';
import assert from 'node:assert/strict';
import {D,run} from './duel_bench.mjs';
import {rngOf} from './rng.mjs';
const step=(d,count=1)=>{for(let j=0;j<count;j++)D.duelStep(d);};
const hold=(d,frames)=>{d.b.duration=400;step(d,frames);};

test('All guardian patterns have explicit windups and reactions',()=>{
 const attacks=new Set();
 for(const card of D.GUARDIANS)for(const key of card.score.flat()){
   const m=D.INK_MOVES[key];
   assert.ok(m&&m.wind>=1&&m.span>0&&m.rest>1&&m.damage>0&&m.advice);
   attacks.add(key);
 }
 assert.equal(attacks.size,Object.keys(D.INK_MOVES).length);
});
test('An attack is committed through the hit, then accepts a buffered dodge',()=>{
 const d=D.newDuel();d.p.z=d.b.z+3.2;
 D.orderDuel(d,'heavy');hold(d,15);
 D.orderDuel(d,'roll');hold(d,40);
 assert.equal(d.p.action,'heavy');assert.equal(d.b.hp,d.card.hp);
 hold(d,11);assert.ok(d.b.hp<d.card.hp);
 const hp=d.b.hp;hold(d,30);D.orderDuel(d,'roll');hold(d,28);
 assert.equal(d.b.hp,hp);assert.equal(d.p.action,'roll');
});
test('A perfect fold grants one counter and a late dodge takes damage',()=>{
 const d=D.newDuel();D.orderDuel(d,'roll');hold(d,11);
 D.incoming(d,'wing',d.b.x,d.b.z);D.incoming(d,'wing',d.b.x,d.b.z);
 assert.equal(d.p.hp,100);assert.equal(d.record.perfect,1);assert.ok(d.slow>0&&d.p.reward>0);
 const base=d.b.hp;D.wound(d,'first',1);assert.ok(base-d.b.hp>D.SWORD_MOVES.first.damage);
 assert.equal(d.p.reward,0);
 hold(d,170);D.incoming(d,'wing',d.b.x,d.b.z);assert.ok(d.p.hp<100);
});
test('Breaking a seal exposes exactly one close-range finishing cut',()=>{
 const d=D.newDuel(1);d.p.z=d.b.z+3;
 while(d.b.state!=='stagger'&&d.b.hp>0)D.wound(d,'heavy',1);
 assert.equal(d.b.state,'stagger');const hp=d.b.hp;
 D.orderDuel(d,'cut');step(d,18);assert.equal(d.p.action,'finish');
 step(d,118);assert.equal(hp-d.b.hp,D.SWORD_MOVES.finish.damage);assert.equal(d.b.guard,0);
});
test('Mending spends a patch only on success, gust clears shards',()=>{
 const d=D.newDuel();const heals=d.p.heals;
 D.orderDuel(d,'mend');hold(d,120);assert.equal(d.p.heals,heals);
 d.p.hp=42;D.orderDuel(d,'mend');hold(d,116);assert.equal(d.p.hp,84);assert.equal(d.p.heals,heals-1);
 d.p.ink=100;d.shots.push({x:10,z:1,dx:.2,dz:1,move:'stars'});D.orderDuel(d,'gale');
 hold(d,34);assert.equal(d.p.ink,0);assert.equal(d.shots.length,0);
});
test('The judge uses the same angle and width as the warning paint',()=>{
 assert.equal(D.onStripe(1,-9,0,12,1.1),true);
 assert.equal(D.onStripe(1.52,-9,0,12,1.1),false);
 assert.equal(D.onStripe(-4,0,Math.PI/2,8,1),true);
 const d=D.newDuel();d.b.move='wing';d.b.z=0;d.b.angle=0;
 d.p.z=-4;assert.ok(D.enemyRange(d));d.p.z=4;assert.ok(!D.enemyRange(d));
 const r=rngOf(615);
 for(let i=0;i<200;i++){
   const x=(r()-.5)*19,z=(r()-.5)*19,a=r()*6.28,n=D.ringLength(x,z,a);
   assert.ok(Math.abs(Math.hypot(x-Math.sin(a)*n,z-Math.cos(a)*n)-D.ARENA)<1e-6);
 }
});
test('On every difficulty each guardian can win and be released through movement and attacks',()=>{
 for(let i=0;i<3;i++)for(let level=0;level<3;level++){
    const result=run(i,level,'still');
    assert.equal(result.d.outcome,'lost');
    const battle=run(i,level,'trained',14,0,d=>{
      for(const q of [d.p,d.b])assert.ok(Math.hypot(q.x,q.z)<=D.ARENA+.001);
      assert.ok(d.events.length<=80&&d.shots.length<40&&d.seals.length<15);
    });
    assert.ok(battle.states.includes('change'));assert.equal(battle.d.outcome,'won');
    const last=JSON.stringify(battle.d);
    D.orderDuel(battle.d,'heavy');step(battle.d,200);
    assert.equal(JSON.stringify(battle.d),last);
 }
});
test('A fixed sequence of inputs yields the same battle',()=>{
 const a=run(2,1,'reader',2),b=run(2,1,'reader',2);
 assert.deepEqual(a,b);assert.equal(a.d.outcome,'won');
 assert.equal(run(2,1,'mash',2).d.outcome,'lost');
});

test('Death review keeps a bounded tape, finds a safe input and never changes the recorded duel',()=>{
 for(let i=0;i<3;i++)for(let l=0;l<3;l++){
   const d=D.newDuel(i,l),tape=[];
   for(let n=0;n<18000&&!d.outcome;n++){
      step(d);D.takePicture(tape,d);
   }
   assert.equal(d.outcome,'lost');
   assert.ok(tape.length<=183&&tape.length>170);
   const before=JSON.stringify(tape);
   const pick=D.findFold(tape);
   assert.ok(pick&&pick.path.length>3,GUARDIAN_NAME(d));
   assert.equal(JSON.stringify(tape),before);
   const f=D.duelPicture(D.inkFrameAt(tape,pick.when));
   const damage=f.record.damage;
   const {x,y}=pick.move;
   f.input.x=x;f.input.y=y;D.orderDuel(f,'roll');step(f);
   f.input.x=f.input.y=0;
   while(!f.outcome&&f.real<d.real+.42)step(f);
   assert.equal(f.record.damage,damage);
   assert.ok(f.p.hp>0);
 }
 function GUARDIAN_NAME(d){return d.card.name+' on '+d.rules.name;}
});
test('A locked swing is never advertised as a dodge opportunity',()=>{
 const d=D.newDuel(2);d.p.action='heavy';d.p.stun=.2;
 const tape=[D.duelPicture(d)];
 d.real=.1;d.p.hp=0;d.outcome='lost';D.takePicture(tape,d);
 assert.equal(D.findFold(tape),null);
});

