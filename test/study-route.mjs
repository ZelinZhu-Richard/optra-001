/* Drift and rollback checks on the real island. Walk to the dial in a
   different sky each day. Use the player's ordinary movement, the real
   arrows and the borrowed wing before one intentionally missed hit. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {dialWalk} from './noon-route.mjs';

let ticks=0,answers=0,returns=0,dodges=0,wings=0,shots=0,examples=0;
const count=Number(process.argv[2]||365);
assert.ok(Number.isInteger(count)&&count>0&&count<=366);
const acts=new Set();
const tickToEnd=(v,b,keys,slip)=>{
 for(let j=0;!b.ready&&j<1111;j++)v.hourPlayTick(b,keys?.(b.at-b.from),b.at===slip);
 assert.ok(b.ready);
 return b.answer;
};
for(let day=0;day<count;day++){
 const stamp=new Date(Date.UTC(2027,0,1+day)).toISOString().slice(0,10);
 const v=boot(stamp),{P,IN}=v;
 dialWalk(v);
 const i=day%6,attack=v.hourStrokes[i],level=Math.floor(day/6)%3;
 v.setT(v.clock+day*113.611%578);
 v.setWX(v.WX);
 assert.ok(v.startNoon(level,true));
 const n=v.trip.noon;
 n.act=i===5?2:i>2?1:0;n.life=v.noonLife(n);
 const m=v.noonCast(n,attack);
 const leap=i===2||i===3;
 const launch=Math.max(32,Math.floor(m.wind*120)-68);
 for(let step=0;step<980&&!n.stats.hurt;step++){
    IN.jump=+(leap&&(step===launch||step===launch+21));
    IN.grab=+(leap&&step===launch+34);
    IN.nock=+(step%103<83);
    IN.x=step<26?(day%5-2)*.305:0;
    IN.y=step<22?(day%3-1)*.37:0;
    v.step();
 }
 const r=v.hourLast(n);
 assert.equal(r?.kind,attack,stamp);
 const label=stamp+' '+r.kind+' '+level;
 acts.add(attack);shots+=n.stats.shots;
 assert.ok(!r.lethal&&r.len>100&&r.len<=360);
 const world=structuredClone([v.snapshot(),v.clock,v.SKY,P,IN,v.journal,v.STAT]);
 const copy=structuredClone(r);
 const b=v.hourFork(r,0);
 while(!b.ready&&b.at<r.len){
    const original=r.frames[b.at];
    for(const k of ['state','x','y','z','vx','vy','vz','stam','yaw'])
       assert.equal(b.frame.p[k],original.p[k],label+' t='+b.at+' '+k);
    assert.equal(b.frame.n.life,original.n.life,label);
    v.hourPlayTick(b);
    ticks++;
 }
 assert.equal(b.answer,'hit',label);
 assert.equal(b.at,r.len);
 assert.deepEqual(b.stop.n.flying,r.frames.at(-1).n.flying,label);
 const plan=v.hourTrace(r);while(!plan.done)plan.step(8);
 assert.ok(plan.bands.length,label);
 for(const band of plan.bands){
    const result=band.tag==='gold'?'returned':'slipped';
    for(const k of new Set([band.from,band.to-1,Math.floor((band.from+band.to)/2)])){
       const run=v.hourFork(r,k);
       assert.equal(tickToEnd(v,run,null,k),result,label);
       if(result==='returned')returns++;else dodges++;
       answers++;
    }
 }
 const p=v.hourDrill(level,i);
 const example=v.hourFork(p);
 assert.equal(tickToEnd(v,example,()=>v.hourExample(example)),'clear','example '+label);
 if(!i)assert.equal(example.frame.n.stats.white,1);
 if(i===3)assert.equal(example.frame.n.stats.storms,1);
 if(i===5)assert.equal(example.frame.n.stats.beats,1);
 examples++;
 if(i===5||i===4||i===1){
    const run=v.hourFork(p);
    assert.equal(tickToEnd(v,run,t=>({jump:+(t===0||t===26),grab:+(t===35)})),'clear',label);
    assert.equal(run.frame.n.stats.beats,1);
    wings++;
 }
 assert.deepEqual([v.snapshot(),v.clock,v.SKY,P,IN,v.journal,v.STAT],world,label);
 assert.deepEqual(r,copy,label);
 if(day%30===29||day===count-1)console.log(stamp,day+1,'days',acts.size,'moves',ticks,'matching ticks',shots,'shots',answers,'changes',returns,'returns',dodges,'dodges',wings,'wing escapes',examples,'examples');
}
