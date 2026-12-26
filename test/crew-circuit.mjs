import {crewBoot} from './crew-core.mjs';
import assert from 'node:assert/strict';
const w=crewBoot(),k=w.CREW_KEY;
const count=Math.max(1,Number(process.argv[2]||96));
let steps=0,falls=0,links=0,turns=0,mixes=0,shots=0,guards=0,furthest=0;
function verify(q){
 assert.ok(q.team>=0&&q.team<=100&&q.vigor>=0&&q.vigor<=100);
 assert.ok(q.signs>=0&&q.signs<=15&&q.front>=0&&q.front<=3);
 assert(q.shots.length<88&&q.events.length<=400&&q.effects.length<82);
 for(const o of [...q.foes,...q.heroes]){
    const dist=Math.hypot(o.x,o.z);
    furthest=Math.max(furthest,dist);
    assert(dist<=36.001&&Math.abs(o.y)<41,'body outside court '+dist+' '+o.y);
    const finite=o.yaw+o.vx+o.vy+o.vz+o.kx+o.kz+o.hp+o.max+o.stride;
    assert(Number.isFinite(finite),'body at '+q.real);
    assert(o.hp>=0&&o.hp<=o.max);
    if(!o.foe)assert(o.energy>=0&&o.energy<=100&&o.skill>=0&&o.slot<4);
    if(o.plan)assert(Number.isFinite(o.plan.dir));
 }
 for(const o of [...q.shots,...q.effects,...q.events.slice(-20)]){
    assert(Number.isFinite(o.x+o.z+o.y),'event '+o.type+' '+o.kind+' '+q.t);
 }
}
for(let row=1;row<=count;row++){
 let seed=(row*3190178181)>>>0;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>0)/4294967296;
 const pick=rows=>rows[Math.floor(rand()*rows.length)];
 const units=Object.keys(w.CREW_FOES).filter(n=>n!=='dummy'&&n!=='harrow');
 const foes=Array.from({length:row%8+2},(_,i)=>{
    const a=i*2.52+row;
    return [i===0&&row%4===0?'harrow':pick(units),Math.sin(a)*(4+i),Math.cos(a)*(4+i),{elite:rand()<.34}];
 });
 const arms=Array.from({length:4},()=>pick([0,1,2]));
 const field=w.crewCourt();
 if(row%2)field.walls.push({x:7,z:2.76,y:-1,r:.67,top:5},{x:-7,z:-.57,y:-.1,r:.75,top:6});
 const opt={level:row%3,field,front:row%4,foes,book:{arms},seed};
 const q=w.crewNew(opt);
 let last=0,held=0,yaw=0,x=0,y=0;
 for(let i=0;i<4250&&!q.outcome;i++){
    let tap=0;
    if(i>=last){
       last+=Math.floor(3+rand()*79);x=rand()*2-1;y=rand()*2-1;yaw+=rand()*2-1;
       held=pick([0,k.cut,k.cut,k.heavy]);tap=pick([k.cut,k.evade,k.skill,k.heavy,k.jump,k.tuck,k.sen,k.miri,k.orris,k.lock,k.aim,k.next,k.prev,k.chorus,k.burst,k.evade,k.skill]);
    }
    w.crewStep(q,{x,y,yaw,tap,held});
    steps++;
    if(i%23===0)verify(q);
 }
 verify(q);falls+=Number(q.outcome==='lost');links+=q.stats.links;turns+=q.stats.switches;
 mixes+=q.stats.react.reduce((a,b)=>a+b,0);shots+=q.stats.shots;guards+=q.stats.parries+q.stats.perfect;
 if(row%60===0||row===count)console.log({row,steps,falls,links,turns,mixes,shots,guards,furthest});
}
