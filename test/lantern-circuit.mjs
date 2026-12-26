/* Hold a material point through one 120 s loop per forecast, run across
   the eight seams and leave through the free-flight controller. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
const w=boot(),{P,IN,caravan:r}=w;
const total=+process.argv[2]||365;
const log={days:0,lapTicks:0,wetTicks:0,roofs:0,drift:0,farthest:0,jumps:0,air:0};
function start(day,s,u,v){
 w.resetRun();w.freshJournal();w.setWX(w.makeWeather(day));
 r.offset=s+74;
 const p=w.lineSpot(w.lineDeck(r.now,s),u,v,.002);
 IN.cam=w.lineHeading(r.now,u);
 Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:-11.4,vz:0,state:'air',yaw:IN.cam});
 w.step();assert(r.rider,day+' approach');
}
for(let n=0;n<total;n++){
 const day=new Date(Date.UTC(2026,11,25+n)).toISOString().slice(0,10);
 const s=w.lineCourse.length*((n*137/365)%1);
 start(day,s,17+(n*91)%110,Math.cos(n*.92)*3.85);
 for(let i=0;i<115;i++)w.step();
 assert(r.rider,day+' landing');
 const {u,v}=r.rider;
 for(let i=0;i<14400;i++){
    w.step();log.lapTicks++;
    assert(r.rider&&P.state==='ground',day+' step '+i);
    if(P.wet>.03)log.wetTicks++;
    log.drift=Math.max(log.drift,Math.abs(r.rider.u-u),Math.abs(r.rider.v-v));
 }
 assert(log.drift<.01);
 start(day,s,5,0);IN.y=1;
 const seen=new Set();
 for(let i=0;i<3500&&r.rider?.u<139;i++){
    const {car,v}=r.rider;
    log.farthest=Math.max(log.farthest,Math.abs(v));
    seen.add(car);w.step();
 }
 assert.equal(seen.size,9,day);log.roofs+=seen.size;
 assert(r.rider&&r.rider.u>=139);
 start(day,s,46,0);IN.y=1;IN.sprint=n%3===0;
 for(let j=0;j<117;j++)w.step();
 IN.jump=1;w.step();assert.equal(P.state,'air');
 for(let k=0;k<175&&!r.rider;k++)w.step();
 assert(r.rider&&P.state==='ground',day+' jumping');log.jumps++;
 IN.sprint=false;
 for(let j=0;j<40;j++)w.step();
 IN.jump=1;w.step();
 for(let j=0;j<22;j++)w.step();
 IN.jump=1;w.step();assert.equal(P.state,'glide');log.air++;
 assert(!r.rider&&!w.STAT.falls);log.days++;
 if(log.days%30===0||log.days===total)console.log(day,JSON.stringify(log));
}
