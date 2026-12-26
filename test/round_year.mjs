/* Optional extended suite. Run one six-delivery circuit in each story
   order, on each daily forecast. One day takes several seconds of CPU. */
import {fullRound} from './round.mjs';
import assert from 'node:assert/strict';
const epoch=Date.parse((process.argv[2]||'2026-12-25')+'T00:00:00Z');
const days=Number(process.argv[3]||365);
assert.ok(Number.isFinite(epoch)&&Number.isInteger(days)&&days>=1&&days<=730);
const t=performance.now();
const errors=[];
for(let i=0;i<days;i++){
  const day=new Date(epoch+i*86400000).toISOString().slice(0,10);
  const result={day,n:i+1};
  for(const order of ['mail','lamp']){
    try{
      const b=fullRound(day,order==='lamp');
      result[order]={time:Math.round(b.W.clock),falls:b.S.falls,detours:b.log.filter(l=>l.includes('TIMEOUT')||l.includes('STUCK')).length};
    }catch(e){
      result[order]=false;errors.push({day,order,error:e.message});
      console.error(JSON.stringify(errors.at(-1)));
      process.exitCode=1;
    }
  }
  result.elapsed=Math.round((performance.now()-t)/1000);
  console.log(JSON.stringify(result));
}
console.log(JSON.stringify({attempts:days*2,misses:errors.length,errors}));
