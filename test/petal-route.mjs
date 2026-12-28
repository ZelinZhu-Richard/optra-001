// A slower reader waits for each flower to open, looks around and
// draws the next shot from the moving seat. Only use player inputs.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {dialWalk} from './noon-route.mjs';
export function petalRoute(w,opts={}){
 const {P,trip,IN}=w;
 if(opts.print)w.visitRoad();
 else{
    w.resetRun();w.freshJournal();
    w.journal.noon=w.readNoonBook({wins:1,bests:[{time:51}]});
    dialWalk(w);
 }
 if(opts.day){w.setT(opts.time);w.setWX(w.makeWeather(opts.day));}
 const cam={yaw:IN.cam,pitch:IN.pitch,idle:1};
 const drag=opts.drag||0,jump=opts.jump??32,twice=opts.twice??32;
 const next=opts.gap??241,draw=opts.draw??77;
 const n=opts.stops||6;
 let first=-1,tick=0,last=-1,shots=0,rest=0,held=0,beats=0,saved=0;
 const stalls=[],positions=[];
 w.onRoad((kind,b)=>{
    if(kind==='fire'){if(first<0)first=tick;shots++;}
    if(kind==='rest'){rest++;last=tick;stalls.push(b.target);}
    if(kind==='beat')beats++;
 });
 const debug=()=>JSON.stringify({day:opts.day,time:opts.time,tick,shots,first,last,stalls,curr:w.solarCurrent()?.target,mask:w.journal.road?.mask,p:[P.x,P.y,P.z,P.state]});
 for(;tick<5100+next*n+(opts.hold||0)&&!w.solarFull();tick++){
    const b=w.solarCurrent(),r=trip.road;
    if(opts.stops&&r?.petal&&rest===n&&tick-last>=(opts.hold??next))break;
    const j=tick-first;
    IN.jump=+(first>=0&&(j===jump||j===jump+twice));
    IN.grab=+(opts.beat!==false&&w.solarFeather()&&r.join>.21);
    IN.x=IN.y=0;IN.sprint=false;
    if(!held&&!r?.held&&shots<(opts.stops||7)&&(!shots||r?.petal&&tick-last>=next))held=draw;
    IN.sunbow=+(held>0);if(held)held--;
    if(tick%2===0)w.solarLook(cam,2*w.STEP,!!opts.calm);
    IN.cam=cam.yaw+drag;IN.pitch=cam.pitch;
    const x=P.x,y=P.y,z=P.z;
    w.step();
    if(Math.hypot(P.x-x,P.y-y,P.z-z)>.69)assert.fail(debug());
    if(opts.record)positions.push([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam,P.state,trip.road?.petal]);
    if(trip.road?.petal&&opts.restore&&!trip.road.held&&tick%opts.restore===0){
       const data=w.unpackJourney(w.packJourney(w.snapshot()));
       if(!data?.flight?.road?.petal)assert.fail('lost perch '+debug());
       assert.ok(w.loadRecord(data)&&trip.road?.petal);
       saved++;
    }
    if(tick>420&&P.state==='ground')break;
 }
 w.onRoad(()=>{});
 assert.deepEqual(stalls,Array.from({length:n},(_,i)=>i),debug());
 assert.equal(w.journal.road?.mask,opts.stops?(1<<n)-1:127,debug());
 if(!opts.stops){
    assert.equal(shots,7,debug());
    assert.equal(trip.road?.order,7,debug());
    assert.ok(w.highOpen());
 }
 return {tick,beats,saved,stalls,positions};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=Number(process.argv[2]||10);
 let landings=0,beats=0,saves=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    const print=i%8===2;
    const q=petalRoute(w,{day,print,time:i*64.61%3605,draw:[77,48,123,9,80][i%5],jump:16+i%91,twice:19+i%42,
       gap:[24,173,91,244,682,307][i%6],beat:i%4!==0,calm:i%3===0,restore:print?0:148});
    landings+=q.stalls.length;beats+=q.beats;saves+=q.saved;
 }
 console.log({days:n,landings,beats,saves});
}
