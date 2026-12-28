/* Start a real visit, vary the initial turn, roll, pitch and beat phase,
   then fly using the same inputs as the player. Saves go through the
   full journey archive, including its world validation. */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';

export function perch(day){
 const w=boot(day);
 for(let j=0;j<12;j++)w.step();
 const {x,y,z}=w.P,track=w.STAT.track.map(p=>p.slice());
 assert.ok(w.borrowFlight());
 w.shiftHeron({tail:1,port:1,starboard:1,neck:1});
 w.standAtFinch('heart');Object.assign(w.unsent,{mask:7,solved:true});
 assert.ok(w.leavePerch()&&w.skipWingRise());
 return {w,x,y,z,track};
}
export function postRelay(w){
 const {P}=w,b=w.paperBird.flight;
 const before=b&&w.saveWingRelay(b.relay);
 const pos=[P.x,P.y,P.z],reply=w.replyRecord(),race=w.unsent.race;
 const bundle=w.packJourney(w.snapshot());
 assert.ok(bundle&&w.loadRecord(w.unpackJourney(bundle)));
 assert.deepEqual(w.replyRecord(),reply);
 assert.deepEqual(w.unsent.race,race);
 const after=w.paperBird.flight;
 if(before){
   assert.equal(P.state,'glide');assert.ok(after?.relay);
   assert.deepEqual(w.saveWingRelay(after.relay),before);
   assert.ok(Math.hypot(P.x-pos[0],P.y-pos[1],P.z-pos[2])<.00001);
 }else if(b)assert.ok(w.atHelm());
}
export function rescue(day,i=0,perfect=false){
 const {w,x,y,z,track}=perch(day);
 const {P,IN,step,paperBird:bird}=w;
 const ticks=64+i*127%844;
 for(let j=0;j<ticks;j++){
    IN.x=Math.sin(.05*i+j*.015);IN.y=Math.cos(2.11*i-j*.0053);
    if((i+j)%356===0)IN.jump=1;
    step();
 }
 IN.x=IN.y=0;
 const story=w.replyRecord();
 IN.gust=1;step();assert.ok(bird.flight.relay);
 let launched=-1,peak=0,height=0,shots=0;
 for(let j=0;j<120*116;j++){
    const b=bird.flight,r=b.relay;
    assert.ok(r,'left the heron');
    if(r.home)break;
    if(launched!==r.n&&r.time>.84&&r.time%1<.04){
       postRelay(w);launched=r.n;
    }
    const a=bird.flight.relay;
    // A human reaction delay instead of the first possible tick.
    const press=perfect?a.dist<=5.91:a.near;
    if(a.n<3&&!a.rest&&j%5===0&&(press||a.rise>12.5&&a.gap<19)){
       IN[(i%2)?'grab':'jump']=1;shots++;
    }
    step();
    peak=Math.max(peak,Math.hypot(a.a,a.d));height=Math.max(height,a.h);
    if(j%120===0)assert.ok(w.readWingRelay(a.home?null:w.saveWingRelay(a))?.trace||a.home,'out of record at '+day+' '+a.time);
    assert.ok(Number.isFinite(P.x+P.y+P.z+P.speed+P.yaw));
 }
 const r=bird.flight.relay;
 assert.ok(r.home,'no landing on '+day+' '+[r.n,r.rise,r.gap,r.time]);
 assert.equal(r.n,3);assert.ok(w.unsent.race);
 if(perfect)assert.equal(r.centres,3);
 assert.deepEqual(w.replyRecord(),story);
 const packet=w.wingPrintPack(w.unsent.race.best,w.unsent.race.trace);
 assert.ok(packet);
 const visitor=w.readPressTape(packet).wing;
 assert.ok(visitor,'unreadable flight on '+day);
 assert.deepEqual(visitor.trace,w.unsent.race.trace);
 assert.ok(Math.abs(visitor.best-r.time)<.001);
 const result={day,shots,perfect:r.centres,time:+r.time.toFixed(2),rank:r.rank,radius:Math.ceil(peak),height:Math.ceil(height)};
 postRelay(w);
 assert.ok(w.atHelm()&&w.closeFinch());
 assert.ok(Math.hypot(P.x-x,P.y-y,P.z-z)<.01);
 assert.deepEqual(w.STAT.track,track);
 postRelay(w);
 assert.ok(w.unsent.race.pennant&&bird.flight===null);
 return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const count=+(process.argv[2]||12);
 assert(Number.isInteger(count)&&count>=1&&count<=365);
 for(let i=0;i<count;i++){
    const day=new Date(Date.UTC(2026,11,25)+86400000*Math.floor(i*365/count)).toISOString().slice(0,10);
    console.log(JSON.stringify(rescue(day,i,process.argv.includes('--perfect'))));
 }
}
