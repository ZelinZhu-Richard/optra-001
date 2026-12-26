/* Exercise every possible one-button take in every cut of the film.
   Changing an earlier input rewinds the same simulation a visitor sees. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot();
let count=0,wins=0,safe=0,wrong=0;
for(let i=0;i<8;i++){
   const m=w.minuteTake(i);
   const spans=[];
   for(let t=w.MIN_START;t<=w.MIN_STOP;t++){
      assert(w.minuteSeek(m,w.MIN_CUT,t));count++;
      if(m.seal){
         const prev=spans.at(-1);
         if(prev&&prev[1]===t-1)prev[1]=t;else spans.push([t,t]);
         wins++;
      }
      if(t>=w.MIN_EARLY&&t<=w.MIN_LATE){
         if(!m.seal){wrong++;console.log('Cue missed',m.act.id,t,m.press,w.minuteRead(m));}
         safe++;
      }
   }
   console.log(m.act.id,JSON.stringify(spans),'simulation steps',m.act.first,'–',m.act.last);
   assert(spans.length>0);
   w.minuteSeek(m,w.MIN_CUT,w.MIN_MISS);assert(!m.seal);
   w.minuteSeek(m,w.MIN_CUT,w.MIN_AUTO);assert(m.seal);
}
console.log(JSON.stringify({count,wins,safe,wrong}));
assert.equal(wrong,0);
