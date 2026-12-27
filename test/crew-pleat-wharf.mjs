import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {harbour,saveWharf} from './crew-pleat-visit.mjs';
const C=crewBoot();

test('every courier can defend the wharf across all ranks, switching freely on a moving pier',()=>{
 let moving=0,changed=0,tied=0;
 const moves=new Set(),seen=new Set();
 for(let actor=0;actor<8;actor++)for(const level of [0,1,2])for(const style of ['club','all']){
    const run=harbour(C,{actor,level,shape:actor%2?15:0});
    const {q,ward,a,book}=run,b=ward(1),f=C.CREW_WHARF;
    const m=saveWharf(C,run,{style,sample:(v,j,film)=>{
       if(film)return;
       if(b.move)moving++;
       if(v.cut)tied++;
       if(j%11)return;
       seen.add(C.crewRole(a()));
       for(const o of [a(),...q.foes]){
          if(!o.hp||o.gone)continue;
          const p=C.crewPleatLocal(b,o);
          assert.ok(Number.isFinite(p.r+p.s+o.y)&&o.y>=C.CREW_PLEAT.y-.0001&&!o.swim);
          assert.ok(p.r-b.r>f.inner-.11&&p.r-b.r<f.outer+.11&&Math.abs(p.s)<f.half+.11);
          if(o.second)changed++;
          if(o.plan)moves.add(o.plan.key);
       }
    }});
    assert.equal(m.mode,'won');assert.equal(m.wave,2);
    assert.equal(book.pleat.lit,2);
    assert.equal(book.pleat.gold,2*(q.stats.falls===0&&m.held===3));
    assert.equal(C.crewReadRecord(book).pleat.best[1],m.time);
    assert.ok(!b.move&&!q.foes.length&&!q.shots.length&&!q.effects.length&&!q.pleat.threat);
 }
 assert.ok(changed>0&&tied>0&&moving>900);
 assert.equal(seen.size,8);
 for(const k of ['tugHook','clawShut','clawReach','lowTail','tidePool'])assert.ok(moves.has(k),k);
});
test('watching or skipping Garnet’s arrival leaves the same health, cooldowns, combo, targets and time',()=>{
 const results=[];
 for(const variant of ['watch','skip','quiet']){
    const run=harbour(C,{actor:6,level:2});
    let length=0,snapshot=null;
    const {q}=run;
    q.book.cinema=variant!=='quiet';
    const sample=(m,j,frame)=>{
       if(!frame)return;
       length++;
       const state=[q.t,q.clock,q.combo,q.focus,q.tagCool,q.team,
        ...q.heroes.flatMap(a=>[a.hp,a.skill,a.evade,a.energy,a.action?.age]),...q.foes.map(o=>o.hp)];
       if(!snapshot)snapshot=state;
       else assert.deepEqual(snapshot,state);
    };
    const m=saveWharf(C,run,{sample,skip:variant==='skip',style:'all'});
    assert.equal(length,variant==='watch'?338:variant==='skip'?23:0);
    assert.equal(m.mode,'won');
    results.push([m.time,m.gold,m.held,q.stats.damage,q.stats.taken,q.stats.hits,q.stats.perfect,q.stats.kills]);
 }
 assert.deepEqual(results[0],results[1]);assert.deepEqual(results[1],results[2]);
});
test('losing three ropes offers a live retry without awarding a lamp',()=>{
 const run=harbour(C),{q,book,tick,wait,K}=run;
 const miss=saveWharf(C,run,{style:'still'});
 assert.equal(miss.mode,'miss');assert.equal(miss.held,0);
 assert.equal(book.pleat.lit,0);assert.ok(!q.outcome&&!q.pleat.threat);
 wait(31);tick({tap:K.use});
 const m=saveWharf(C,run);
 assert.equal(m.attempt,2);assert.equal(m.mode,'won');
 assert.equal(book.pleat.lit,2);
 wait(43);tick({tap:K.use});
 assert.ok(!q.pleat.active&&!q.focus&&!q.pleat.threat);
});
test('an early tug cannot switch wards and a timed pull preserves the entire attack frame',()=>{
 const {q,ward,tick,meet,K,a}=harbour(C);
 const m=meet(1),b=ward(1);
 tick({tap:K.use});
 assert.ok(!b.move);
 while(m.mode==='play'&&(!m.cut||q.t<m.cut.taut))tick();
 assert.equal(C.crewPleatStatus(q)?.key,'tug');
 tick({tap:K.use});
 assert.equal(m.wins,1);assert.ok(b.move);
 const origin={x:a().x,y:a().y,z:a().z};
 const o=q.foes.find(v=>v.hp>0),field={...origin,age:0},shot={...origin,ox:origin.x,oz:origin.z};
 q.effects.push(field);q.shots.push(shot);
 const aim={...origin};a().action={origin,aim};
 const p=C.crewPlan(q,o,'cross');
 const before=[p,p.mark,aim,origin,field,shot,a(),o,o.from].map(point=>C.crewPleatLocal(b,point).r-b.r);
 const start=b.r;
 for(let i=0;i<157;i++)C.crewPleatShift(q);
 assert.ok(Math.abs(start-b.r)>20);
 const after=[p,p.mark,aim,origin,field,shot,a(),o,o.from].map(point=>C.crewPleatLocal(b,point).r-b.r);
 for(let j=0;j<before.length;j++)assert.ok(Math.abs(before[j]-after[j])<1e-7);
 assert.ok(Math.abs(shot.ox-shot.x)<1e-7);
});
