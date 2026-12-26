/* A courier stays hands-off after pressing Fan. Use three launch
   surfaces, changing wind and a different opening frame save each day. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot(),{P,IN,caravan:r}=w,days=+process.argv[2]||365;
const rises=[[],[],[]];
let reloads=0,opened=0;
for(let n=0;n<days;n++){
 const day=new Date(Date.UTC(2026,11,25+n)).toISOString().slice(0,10);
 w.setWX(w.makeWeather(day));
 for(let start=0;start<3;start++){
    const label=[day,'sand flight train'.split(' ')[start]].join(' ');
    w.resetRun();w.freshJournal();
    Object.assign(w.journal.line,{lights:7,wins:1,best:[5100,0]});
    if(start===1){
       const a=n*2.398;
       Object.assign(P,{y:P.y+12,state:'glide',vx:9*Math.cos(a),vz:9*Math.sin(a),vy:-5});
    }
    if(start===2){
       const s=w.lineCourse.length*(n*137%365)/365;
       r.offset=s+74;
       w.lineDeck(r.now,w.lineDistance());
       const u=4+n*31%136,p=w.lineSpot(r.now,u,0,.001);
       IN.cam=w.lineHeading(r.now,u);
       Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:-10,vz:0,state:'air',yaw:IN.cam});
       w.step();assert(r.rider,label+' missed');
    }
    const launch=P.y;
    let peak=0;
    IN.fan=1;
    for(let j=0;j<=470;j++){
       w.step();
       if(j===n%39){
          const before={...w.trip.firefly},state=P.state,p={x:P.x,y:P.y,z:P.z};
          const save=w.packJourney(w.snapshot());
          assert(w.loadRecord(w.unpackJourney(save)),label);
          assert.deepEqual(w.trip.firefly,before,label+' gust');
          assert.equal(P.state,state,label+' state');
          assert(Math.hypot(P.x-p.x,P.y-p.y,P.z-p.z)<.001,label+' location');
          reloads++;
       }
       if(j===42){
          assert.equal(P.state,'glide',label+' unfold');
          opened++;
       }
       assert(Number.isFinite(P.y)&&P.y<200);
       peak=Math.max(peak,P.y-launch);
    }
    assert.equal(w.journal.line.flies,1);
    assert.equal(w.STAT.struck,0);
    rises[start].push(peak);
 }
 if(n%60===59||n===days-1){
    const metres=rises.map(nums=>{
       const q=nums.slice().sort((a,b)=>a-b);
       return [q[0],q[q.length>>1],q.at(-1)].map(a=>+a.toFixed(3));
    });
    console.log(JSON.stringify({day,flights:3*(n+1),opened,reloads,metres}));
 }
}
for(const [i,min] of [22,14,10].entries())assert(Math.min(...rises[i])>min,'rise '+i);
