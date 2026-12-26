/* Long session test. Run with: node test/soak.mjs 43200
   The same instance stays alive on both sides of UTC midnight. A separate
   instance opens a copy of the latest save with the new forecast. Writing
   the two progress records is optional and local to this project. */
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {performance} from 'node:perf_hooks';
import {Bot} from './bot.mjs';
import {walk} from './route_walk.mjs';

const seconds=Number(process.argv[2]||60);
assert.ok(Number.isFinite(seconds)&&seconds>0&&seconds<=86400);
const timed=process.argv.includes('--real-time');
const retain=process.argv.includes('--save-fixture');
const iso=()=>new Date().toISOString(),day=()=>iso().slice(0,10);
const stamp=day();
const start=performance.now();
const walker=new Bot(stamp),summit=walk(stamp);
assert.ok(summit.S.done);
summit.W.freezePostcard();
const card=JSON.stringify(summit.W.journal.summit),line=JSON.stringify(summit.S.track);
const track=[[7,172],[13,164],[34,140],[54,116],[46,125],[37,136],[22,152],[8,173],[1,183]];
let point=0,lap=0,step=0,reloads=0,rain=0,prevRain=0,recordBytes=0;
let lastSample=-700,lastAt=0,slip=0;
let reader=new Bot(stamp).W;
const checks=(b)=>{
 const {P,W}=b;
 assert.ok([P.x,P.y,P.z,P.stam,P.vx,P.vy,P.vz,W.clock,W.SKY.u].every(Number.isFinite));
 assert.ok(P.y>=W.groundAt(P.x,P.z)-.125);
 assert.ok(W.SKY.rain>=0&&W.SKY.rain<=1);
};
const verify=()=>{
 const date=day();
 if(reader.DAY.key!==date)reader=new Bot(date).W;
 for(const [name,instance] of [['open',walker],['lit',summit]]){
   const record=JSON.stringify(instance.W.snapshot());
   recordBytes=Math.max(recordBytes,Buffer.byteLength(record));
   assert.ok(reader.loadRecord(JSON.parse(record)));
   assert.equal(reader.DAY.key,date);
   assert.equal(instance.W.DAY.key,stamp);
   for(let i=0;i<60;i++)reader.step();
   if(name==='lit'){
     assert.equal(JSON.stringify(reader.journal.summit),card);assert.equal(JSON.stringify(reader.STAT.track),line);
     assert.ok(reader.LAMPWICK.burning>0);
   }else assert.ok(!reader.STAT.done);
   if(retain){
     mkdirSync('test/out',{recursive:true});
     writeFileSync('test/out/'+name+'.json',record);
   }
   reloads++;
 }
};
const limit=Math.round(seconds*120);
console.log('Began',iso(),stamp,'seconds',seconds,'real time',timed);
while(step<limit){
 if(timed){
   const wait=step/120*1000-(performance.now()-start);
   if(wait>0)await delay(wait);
 }
 const stop=Math.min(limit,step+30);
 while(step<stop){
  const {W,P,IN}=walker;
  if(step%5===0){
   let [x,z]=track[point];
   const d=walker.dist(x,z);
   if(d<1.6){
     point=(point+1)%track.length;
     if(point===0)lap++;
     [x,z]=track[point];lastAt=step;slip=0;
   }
   // A simple walk, sprint and short hop loop with an escape from corners.
   const stuck=step-lastAt;
   if(stuck>120*14){
     point=(point+1)%track.length;slip++;lastAt=step;
   }
   walker.face(x,z);IN.y=1;IN.x=stuck>960?Math.sign(Math.cos(step/48)):0;
   IN.sprint=P.stam>35&&point%3===1;
   if((step%805===0||stuck>880&&step%125===0)&&P.state==='ground')IN.jump=1;
   if(stuck>930&&P.state==='climb')IN.drop=1;
  }
  W.step();summit.tick();
  checks(walker);checks(summit);
  if(W.SKY.rain>.15&&!prevRain)rain++;
  prevRain=W.SKY.rain>.15;
  assert.ok(slip<=6,'Repeatedly trapped along the low path');
  step++;
 }
 if(step-lastSample>=120*120||step===limit){
   verify();lastSample=step;
   const stats={at:iso(),elapsed:Math.round((performance.now()-start)/1000),sim:step/120,lap,stepsEach:step,rain,seed:walker.W.DAY.key,loadDay:reader.DAY.key,reloads,recordBytes,trim:walker.S.trim||0,route:walker.S.track.length,summitTime:summit.S.done,rssMB:Math.round(process.memoryUsage().rss/1048576)};
   console.log(JSON.stringify(stats));
 }
}
assert.equal(JSON.stringify(summit.W.journal.summit),card);
assert.equal(JSON.stringify(summit.S.track),line);
assert.ok(lap>0||seconds<180);
console.log('Long session passed',iso());
