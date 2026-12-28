/* Run the title performance and both playable endings after a mail
   exchange across a year of Quire weather, without browser storage. */
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
import assert from 'node:assert/strict';
const n=Number(process.argv[2]||365),start=Date.parse('2026-12-28T00:00:00Z');
assert.ok(Number.isInteger(n)&&n>0&&n<=366);
const C=crewBoot(),w=boot('2026-12-28',C),other=boot('2027-04-23',C);
const b=new Set();
let peak=0,wind=0,rain=0;
for(let i=0;i<n;i++){
 const day=new Date(start+i*86400000).toISOString().slice(0,10);
 const wx=w.makeWeather(day);
 const cell=wx.rain[i%wx.rain.length];
 w.setT(process.argv.includes('--rain')?(cell.t0+cell.t1)*.5:0);w.setWX(wx);
 const job=C.crewSkyDemoBegin(w);
 assert.equal(C.crewSkyDemoStep(job,24000),1,day);
 const {q}=job;
 assert.equal(q.alba.mode,'won',day);
 const r=C.crewSkyReel(q.watchTape),at=C.crewSkyReelAt(r,r.duration).tick;
 b.add(at);
 const t=C.crewAfterPack(q,{at,lens:3,zoom:1,angle:0,tilt:.32,tall:!!(i%2)},w.cardCrc);
 peak=Math.max(peak,t.length);
 assert.ok(t.length+64<=w.moviePrefix,day);
 const d=C.crewAfterRead(t,w.cardCrc);
 assert.ok(d);
 const j=C.crewAfterLoad(d,other);
 assert.equal(C.crewAfterFeed(j,24000),1,day);
 assert.deepEqual(j.q.stats,q.stats);
 assert.deepEqual(j.q.alba.pose,q.alba.pose);
 for(const strike of [true,false]){
    const fork=C.crewAfterRace(j.q,at);
    assert.equal(fork.at,at,day);
    for(let k=0;k<9000&&!fork.q.watchTape.closed;k++)
       C.crewSeriesStep(fork.q,strike?{held:C.CREW_KEY.cut}:{});
    assert.equal(fork.q.alba.mode,strike?'won':'retry',day);
    assert.equal(C.crewAlbaCredit(fork.q.book,fork.q),false,day);
 }
 wind=Math.max(wind,d.air.u);rain+=+(d.air.rain>0);
 if(i%24===0||i+1===n)console.log(i+1,day,'damage',q.stats.damage,'max bytes',peak,'distinct stops',b.size,'max wind',wind.toFixed(2),'rainy',rain);
}
