/* Three responses to the same attack score. No stats or targets are
   edited once the machine is awake. Measure contact clearance at every
   tick, verify no clean stamp registers as a hit, and force retries. */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
function steeringInk(w,d,style='counter'){
 const {q}=d,b=q.shell;
 const h={};
 const r=b.stamp?.hit-b.t;
 const ready=q.tick-q.last>=116;
 if(style==='hold'){h.drive=-1;return h;}
 if(b.t<b.freeze){
    if(b.r>18.041)h.drive=1;
    if(Math.abs(b.h)>1.287)h.rise=-Math.sign(b.h);
    return h;
 }
 if(r>0&&r<24&&style!=='clumsy'){
    if(ready&&style!=='dodge')h.ping=true;
    else if(!q.p.rest&&style!=='counter')h.dash=true;
    else if(!q.p.rest&&q.tick-q.last>=47)h.dash=true;
 }
 if(b.rope){
    h.drive=-1;
    if(!q.p.rest&&(!(r>0)||r>221)&&style!=='dodge')h.dash=true;
 }else{
    if(!b.shine&&ready&&(!(r>0)||r>133))h.ping=true;
    if(b.r>=17.64)h.drive=1;
    if(b.shine&&!b.rope&&b.r<18.76)h.hook=true;
 }
 if(style==='dodge'&&r>42&&r<152){
    const k=b.stamp.kind;
    if(k===0||k===2)h.turn=1;
    if(k===1||k===2)h.rise=b.stamp.y>0?-1:1;
 }
 return h;
}
export {steeringInk};
export function pressRound(w,d,style='counter',watch=()=>{}){
 const {q}=d;
 assert(w.readyTypesetter(q));
 w.soundingStep(d,{hook:true});
 assert(q.shell);
 let high=0,min=5;
 const ring=[0,0,0,0],hit={};
 const trace=[];
 for(let j=0;j<12200&&q.shell;j++){
    const b=q.shell,h=steeringInk(w,d,style);
    if(h.turn||h.drive||h.dash||h.ping||h.hook||h.rise)trace.push([b.t,h]);
    const last=d.id;
    w.soundingStep(d,h);
    const p=q.p;
    min=Math.min(min,w.nearestStone(d.map,p,4.88,hit).d);
    assert(w.insidePage(d.map,p.x,p.y,p.z));
    high=Math.max(high,Math.hypot(p.vx,p.vy,p.vz));
    if(last!==d.id){
       for(let i=d.log.length-1;i>=0&&d.log[i].id>last;i--){
          const v=d.log[i];
          if(v.what==='tell')ring[v.kind]++;
       }
    }
    watch(d,j,h);
 }
 const e=d.log.at(-1);
 assert(!q.shell,'timeout');
 assert(min>w.BELL_RADIUS-.001);
 assert(high<36);
 return {time:e.elapsed,events:ring,min,high,trace,e};
}
export function atPress(w,seed,assist=false){
 const d=w.beginSoundings(seed);
 Object.assign(d.q,{awake:true,flags:7,guided:assist,p:w.minnowBody(w.BATH_HAIL),focus:'shell'});
 return d;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=Number(process.argv[2]||24);
 assert(n>0&&Number.isInteger(n)&&n<=4000);
 let steps=0,parries=0,dodges=0,fast=Infinity,slow=0,spills=0,min=20,high=0,perfect=0;
 const events=[0,0,0,0],errors=[];
 for(let i=0;i<n;i++){
    const seed=(14401*i+1225)%65536;
    const style=i%2?'counter':'dodge';
    try{
       const d=atPress(w,seed,i%4<2);
       if(i%10===0){
          const l=pressRound(w,d,'hold');
          assert.equal(l.e.what,'spilled');assert.equal(d.q.wins,0);assert(!d.q.clear);
          spills++;steps+=l.time;
       }
       const r=pressRound(w,d,style);
       assert.equal(r.e.what,'freed');assert.equal(d.q.wins,1);assert.equal(d.q.record,r.time);
       assert(d.q.clear);
       if(r.e.damage===0)perfect++;
       steps+=r.time;parries+=r.e.parries;dodges+=r.e.dodges;
       fast=Math.min(r.time,fast);slow=Math.max(r.time,slow);min=Math.min(min,r.min);high=Math.max(high,r.high);
       for(let k=0;k<4;k++)events[k]+=r.events[k];
       if(i%30===0)console.log(i+1,r.e.what,r.time,perfect,errors.length);
    }catch(e){errors.push({i,seed,style,error:String(e)});}
 }
 console.log(JSON.stringify({n,perfect,steps,fast,slow,events,parries,dodges,spills,min,high,errors:errors.slice(0,12)}));
 assert.equal(errors.length,0);
}
