/* Ticket to the three launch marks. After placing the boots, this pilot
   sends only ordinary controls through the complete island simulation. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

export function atKite(w,r,heading=true){
 w.resetRun();
 const {P:p,IN:h,silkRuns}=w,[x,z]=silkRuns[r].start;
 const f=w.skyfish[r*3],yaw=heading?Math.atan2(x-f.x,z-f.z):0;
 Object.assign(p,{x,z,y:w.groundAt(x,z),yaw});
 h.cam=yaw;
 for(let i=0;i<9;i++)w.step();
 assert.equal(p.state,'ground');
 return w;
}
export function cross(w,r,{delay=46,fast=false,steer=false,after=()=>{}}={}){
 const {P:p,IN:h,lineRide:q}=atKite(w,r);
 h.sprint=fast;
 let due=0,last=-1,best=0,casts=0,stretch=0,peak=0;
 for(let i=0;i<=1490;i++){
    const f=w.silkTarget();
    if(due<0&&f&&f.key!==last){due=i+delay;last=f.key;}
    if(i===due){h.cast=1;due=-1;casts++;}
    if(steer){
       h.y=1;
       const eye=w.skyfish[q.id];
       if(eye)h.cam=eye.heading;
    }
    const {x,y,z}=p;
    w.step();
    const speed=Math.hypot(p.vx,p.vy,p.vz);
    assert.ok(speed<38.00001&&Math.hypot(p.x-x,p.y-y,p.z-z)<.329,'No teleport or step above the physical limit');
    assert.ok(!p.fade&&p.stam>0&&p.stam<=p.max);
    if(w.onSilkLine()){
       const end=w.eyeAt(w.skyfish[q.id]);
       stretch=Math.max(stretch,w.silkDist(p,end)-q.radius);
       best=Math.max(best,speed);
    }
    after(w,i);
    peak=Math.max(peak,p.y);
    if(q.mask===7){
       assert.equal(casts,3);assert.equal(q.group,r);assert.equal(q.id,r*3+2);
       assert.equal(p.state,'air');assert.ok(w.journal.silk&1<<r);
       assert.ok(stretch<.005,'Tether overreach '+stretch);
       return {time:(i+1)/120,peak,best,stretch};
    }
 }
 assert.fail('Missed a kite on '+w.DAY.key+' '+w.silkRuns[r].name+' mask='+q.mask);
}
export function glideCurrent(w,r,delay=21){
 const {P:p,IN:h,silkPaths}=atKite(w,r,false);
 const out=silkPaths[r].at(4);
 assert.ok(w.journal.silk&1<<r);
 let nearest=1e4,top=0;
 for(let i=0;i<1300;i++){
    if(i===0||i===delay)h.jump=1;
    w.step();
    const d=Math.hypot(p.x-out[0],p.y+1.4-out[1],p.z-out[2]);
    nearest=Math.min(d,nearest);top=Math.max(p.y,top);
    if(nearest<3&&d>nearest+.25)break;
 }
 assert.ok(nearest<5,w.DAY.key+' '+w.silkRuns[r].name+' missed exit by '+nearest);
 assert.equal(h.x,0);assert.equal(h.y,0);assert.equal(p.state,'glide');
 return {nearest,top};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const count=Number(process.argv[2]||3);
 assert.ok(Number.isInteger(count)&&count>0&&count<=730);
 let high=0,error=0,worst=0,fast=1e3;
 for(let i=0;i<count;i++){
    const day=new Date(Date.UTC(2026,11,25+Math.floor(i*365/count))).toISOString().slice(0,10),w=boot(day);
    const trials=[];
    for(let r=0;r<3;r++){
       const m=i*3+r;
       const s=cross(w,r,{delay:[29,68,130,44,11,92,155][m%7],fast:m%2===1,steer:m%4>=2});
       trials.push([+s.time.toFixed(2),Math.round(s.peak)]);
       high=Math.max(high,s.peak);error=Math.max(error,s.stretch);fast=Math.min(fast,s.time);
    }
    assert.equal(w.journal.silk,7);
    const saved=w.packJourney(w.snapshot());
    assert.ok(saved&&w.loadRecord(w.unpackJourney(saved)));
    assert.equal(w.journal.silk,7);
    const ends=[];
    for(let r=0;r<3;r++){
       const f=glideCurrent(w,r,16+(i*3+r)%53);
       ends.push(+f.nearest.toFixed(2));worst=Math.max(worst,f.nearest);
    }
    console.log(JSON.stringify({day,n:i+1,trials,ends}));
 }
 console.log(JSON.stringify({runs:count*3,glides:count*3,high,error,worst,fast}));
}
