
/* Evaluate a sequence of daily skies using the real controls.
   The direct road and guided road are guarantees. Free-form fire and climbing
   attempts are reported separately, with enough evidence to reproduce misses. */
import {R} from './routes.mjs';
import {walk} from './route_walk.mjs';
import {followSwallow} from './guide.mjs';
import assert from 'node:assert/strict';
const first=process.argv[2]||'2026-12-25';
const epoch=Date.parse(first+'T00:00:00Z');
const count=Number(process.argv[3]||365);
const names=(process.argv[4]||'guide,walk,climb,flue,spills').split(',');
const inputs={...R,guide:followSwallow,walk};
assert.ok(Number.isFinite(epoch)&&Number.isInteger(count)&&count>=1&&count<=730);
assert.ok(names.every(n=>Object.hasOwn(inputs,n)));
const report=Object.fromEntries(names.map(n=>[n,{passes:0,misses:[],times:[]}]));
const start=performance.now();
for(let j=0;j<count;j++){
 const date=new Date(epoch+j*86400000).toISOString().slice(0,10),times={};
 for(const k of names){
   let b;
   try{
     b=inputs[k](date);
     if(b.ok&&b.S.done&&Number.isFinite(b.S.t)){
       report[k].passes++;
       report[k].times.push(b.S.done);
       times[k]=Math.round(b.S.done);
     }else throw Error('Did not reach lamp');
   }catch(e){
     report[k].misses.push(date);times[k]=null;
     console.log(JSON.stringify({name:k,date,error:e.message,last:b?.log?.slice(-7)}));
     if(k==='walk'||k==='guide'||!b)process.exitCode=1;
   }
 }
 console.log(JSON.stringify({day:j+1,date,elapsed:Math.round((performance.now()-start)/1000),times}));
}
for(const [name,{passes,misses,times}] of Object.entries(report)){
 times.sort((a,b)=>a-b);
 console.log(JSON.stringify({name,passes,misses,range:[times[0],times.at(-1)],median:times[Math.floor(times.length*.5)]}));
}

