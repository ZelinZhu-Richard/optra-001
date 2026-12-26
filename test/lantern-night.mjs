/* Two complete shifts per forecast. The pilot gets the same time to
   impact as the visual countdown, and only touches the normal inputs. */
import {boot} from './core.mjs';
import {flyTheLine} from './lantern-pilot.mjs';
import assert from 'node:assert/strict';
const w=boot(),total=+process.argv[2]||365;
const tally={days:0,shifts:0,lights:0,parries:0,hits:0,reloads:0,perfect:0,fastest:[99999,99999],slowest:[0,0]};
for(let n=0;n<total;n++){
 const day=new Date(Date.UTC(2026,11,25+n)).toISOString().slice(0,10);
 const s=w.lineCourse.length*((n*137/365)%1);
 for(let expert=0;expert<2;expert++){
    w.setWX(w.makeWeather(day));
    const run=(n+expert)%2===0;
    const q=flyTheLine(w,expert,s,{
       run,fan:.12+(n%20)*.011,spring:.282+(n%23)*.011,
       hand(d,i){
          if(i!==(n*1331)%4368)return;
          const now={...d},archive=w.packJourney(w.snapshot());
          assert(w.loadRecord(w.unpackJourney(archive)),day+' ticket');
          assert.deepEqual(w.caravan.duty,now);tally.reloads++;
       }
    });
    assert(q.won,day+' '+expert+' '+run+' '+q.last);
    assert.equal(q.rescues,0,day+' rescues');
    assert.equal(q.damage,0,day+' '+expert+' hits');
    const parries=q.events.filter(v=>v==='perfect'||v==='answer').length;
    assert.equal(parries,expert?10:7);
    assert.equal(w.journal.line.best[expert],q.time);
    tally.shifts++;tally.hits+=q.damage;tally.lights+=3;tally.parries+=parries;
    tally.perfect+=q.perfect;
    tally.fastest[expert]=Math.min(q.time,tally.fastest[expert]);
    tally.slowest[expert]=Math.max(q.time,tally.slowest[expert]);
 }
 tally.days++;
 if(n===total-1||tally.days%30===0)console.log(day,JSON.stringify(tally));
}
