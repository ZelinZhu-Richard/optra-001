import {crewBoot} from './crew-core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const c=crewBoot(),k=c.CREW_KEY;
function room(front=0,kind='dummy',z=2.35){
 return c.crewNew({front,pos:{z},foes:[[kind,0,0]]});
}
function ticks(q,n,driver=()=>({})){
 for(let i=0;i<n&&!q.outcome;i++)c.crewStep(q,driver(q,i));
 return q;
}
const events=(q,name)=>q.events.filter(e=>e.type===name);
const strike=(q,key,held=0)=>c.crewStep(q,{tap:key,held});
test('each fighter finishes a different chain and signs in their own colour',()=>{
 for(let i=0;i<4;i++){
    const q=room(i),a=q.heroes[i];
    ticks(q,448,()=>({held:k.cut}));
    assert.equal(q.signs,1<<i);
    const keys=events(q,'swing').map(e=>e.key);
    const n=c.CREW_CHAIN[i];
    assert.equal(keys[n],'one');
    assert.deepEqual(keys.slice(0,n),c.CREW_NAMES.slice(0,n));
    assert.equal(q.stats.blows.filter(Boolean).length,1);
    assert.ok(q.stats.blows[i]>694);
    assert.equal(!!q.stats.shots,i===1);
    assert(a.energy>50);
 }
});
test('all six pairs can be played in both orders using only ordinary buttons',()=>{
 for(let n=0;n<6;n++){
    const {pair:[a,b],name}=c.CREW_PAIRS[n];
    for(const [owner,reply] of [[a,b],[b,a]]){
       const q=room(owner);
       ticks(q,265,(_,i)=>({tap:i===0?k.skill:i===63?c.CREW_TAGS[reply]:i===122?k.skill:0}));
       assert(q.stats.react[n]>0,name+' '+owner);
       assert.equal(q.stats.react.filter(Boolean).length,1);
       assert.equal(q.signs,1<<owner|1<<reply);
       assert.equal(q.stats.casts[owner],1);
       assert.equal(q.stats.casts[reply],1);
    }
 }
});
test('leaving a swing does not remove the physical attack before its active frame',()=>{
 const q=room();
 strike(q,k.skill);ticks(q,5);
 const edge=q.heroes[0].action;
 strike(q,k.sen);
 assert.equal(q.front,1);
 assert.equal(q.heroes[0].action,edge);
 assert.equal(q.heroes[0].action.hits,0);
 ticks(q,119);
 assert(edge.hits>0);
 assert(q.stats.blows[0]>0&&q.stats.blows[1]>0&&q.stats.react[0]);
 assert.equal(q.heroes[0].fade,0);
});
test('a skilled release strikes harder than letting the ring pass, with each class',()=>{
 for(let i=0;i<4;i++){
    const fire=(age)=>{
       const q=room(i);
       ticks(q,age,(_,j)=>({tap:j?0:k.heavy,held:k.heavy}));
       ticks(q,143);
       return [q.stats.damage,q.stats.charged];
    };
    const n=c.crewDrawTime(room(i).heroes[i]);
    const early=fire(23),peak=fire(n+4),late=fire(n+54);
    assert.equal(early[1],0);assert.equal(peak[1],1);assert.equal(late[1],0);
    assert(peak[0]>late[0]&&late[0]>early[0],i+' '+[early,peak,late]);
 }
});
test('skill, sweep, draw and four ordinary signatures supply a finisher, which spends the seal once',()=>{
 const q=room(),map=new Map([[1,k.skill],[29,k.sen],[92,k.skill],[128,k.miri],[196,k.skill],[277,k.orris],[350,k.skill]]);
 const used=new Set();
 while(q.t<418){
    const t=q.t+1;
    const tap=used.has(t)?0:map.get(t);
    used.add(t);c.crewStep(q,{tap});
 }
 assert.equal(q.signs,15);assert.equal(q.team,100);
 const damage=q.stats.damage;
 ticks(q,322,(_,i)=>({tap:i%60?0:k.chorus}));
 assert.equal(q.stats.chorus,1);
 assert(q.stats.damage-damage>=806);
 assert.equal(q.stats.switches,3);
 assert(q.stats.links>=1);assert(q.stats.react.filter(Boolean).length>=3);
 assert.equal(events(q,'chorus').length,1);
});
test('a physical step clear of the swing and a dodge through it share a precise reward window',()=>{
 for(const level of [0,1,2])for(const advance of [1,6,c.CREW_STORY[level].window,c.CREW_STORY[level].window+1]){
    for(const direction of [-1,1]){
       const q=c.crewNew({level,pos:{z:2.37},foes:[['snip',0,0]]});
       ticks(q,154,w=>{
          const p=w.foes[0].plan;
          return p&&p.wind-p.age===advance?{y:direction,tap:k.evade}:{};
       });
       assert.equal(q.stats.taken,0);
       assert.equal(q.stats.perfect,+(advance<=q.rules.window),level+' / '+advance+' / '+direction);
    }
 }
 const away=room(0,'snip',6);
 strike(away,k.evade);ticks(away,80);
 assert.equal(away.stats.perfect,0);
});
test('parry a bolt back to its owner, intercept a cut and switch on impact',()=>{
 for(const [kind,age,button,event] of [['quill',17,k.skill,'parry'],['snip',16,k.skill,'parry'],['snip',5,k.sen,'cross']]){
    const q=room(0,kind,2.37);
    let fired=false;
    ticks(q,204,w=>{
       const p=w.foes[0].plan;
       if(fired||!p||p.wind-p.age!==age)return {};
       fired=true;return {tap:button};
    });
    assert.equal(events(q,event).length,1);
    assert.equal(q.stats.taken,0);
    assert.equal(q.stats.parries,1);
    assert(q.stats.damage>0);
    if(kind==='quill')assert(events(q,'shot').some(e=>e.kind==='return'));
 }
});
test('each burst spends only its own charge, without hitting through a pause',()=>{
 for(let i=0;i<4;i++){
    const q=room(i),a=q.heroes[i];
    strike(q,k.burst);assert.equal(q.stats.bursts[i],0);
    a.energy=100;strike(q,k.burst);
    assert.equal(a.energy,0);assert.equal(q.stats.bursts[i],1);
    assert.equal(c.crewProtected(a),true);
    const at=q.t;
    c.crewFreeze(q,18);ticks(q,18);
    assert.equal(q.t,at);
    ticks(q,281);
    assert(q.stats.damage>302);
    for(const b of q.heroes)if(b!==a)assert.equal(b.energy,0);
 }
});
