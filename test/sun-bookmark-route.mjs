// An interrupted climb can reach the Post, but only a fresh continuous
// crossing can set a record. Vary the flower, weather and time away.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {petalRoute} from './petal-route.mjs';
import {advance} from './high-mail-route.mjs';
import {toIsland} from './high-post-route.mjs';

export function finishAscent(w,i,opts={}){
 const {IN,P,trip}=w;
 const cam={yaw:IN.cam,pitch:IN.pitch,idle:1};
 let jump=-1;
 const lifted=!!i;
 const draw=opts.draw||83;
 let target=i,shots=0;
 const scene=()=>JSON.stringify([opts.day,i,target,shots,w.solarCurrent()?.target,trip.road?.petal,P.x,P.y,P.z]);
 for(let t=0;t<6800;t++){
    if(target===7&&trip.road?.latest===6)break;
    if(t%2===0)w.solarLook(cam,2*w.STEP,false);
    IN.cam=cam.yaw;IN.pitch=cam.pitch;
    const r=trip.road;
    if(!r?.held&&target<7&&(!lifted&&!shots||r?.petal&&w.solarCurrent()?.target===target-1))IN.sunbow=1;
    if(r?.held&&r.bow>=draw/120){
       assert.equal(r.aim.target,target,scene());
       shots++;target++;IN.sunbow=0;
       if(!lifted&&shots===1)jump=t;
    }
    if(jump>=0&&(t-jump===23||t-jump===49))IN.jump=1;
    if(w.solarFeather()&&r.join>.27)IN.grab=1;
    const x=P.x,y=P.y,z=P.z;
    w.step();
    assert.ok(Math.hypot(x-P.x,y-P.y,z-P.z)<.69,scene());
 }
 assert.equal(shots,7-i,scene());
 assert.equal(trip.road?.latest,6,scene());
 assert.equal(trip.road?.order,lifted?0:7,scene());
 toIsland(w,0,{fromGate:true});advance(w,22);
 assert.equal(w.highFeet(),w.highPost);
 return shots;
}
export function interrupted(w,k,o={}){
 petalRoute(w,{...o,print:true,stops:k,gap:72});
 const {P,IN}=w;
 const mark=w.sunRoses[k-1];
 assert.equal(w.roadBookmarks().last,mark);
 IN.drop=1;advance(w,14);
 assert.ok(!w.trip.road?.petal);
 assert.equal(w.roadPage(),mark);
 if(o.skip)w.setT(w.clock+o.skip);
 const before=w.clock;
 assert.ok(w.backToStamp(mark.id));
 assert.equal(w.clock,before);
 assert.equal(w.solarCurrent().target,k-1);
 assert.equal(P.state,'glide');
 assert.ok(!w.trip.road.order&&!w.trip.road.ticks&&!w.trip.road.flight);
 const rest=w.solarPlace(k-1);
 assert.ok(Math.hypot(P.x-rest.x,P.z-rest.z)<.001);
 advance(w,38);
 const shots=finishAscent(w,k,o);
 assert.equal(w.journal.road.time,0);
 assert.ok(!w.journal.road.bright&&!w.journal.road.feathers);
 return shots;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot();
 const n=+(process.argv[2]||12);
 let shots=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    shots+=interrupted(w,1+i%6,{day,time:i*357.173%3812,draw:[84,111,45,8,147][i%5],skip:i*.763});
    if(i%50===49)console.log(i+1,shots);
 }
 console.log({runs:n,shots});
}
