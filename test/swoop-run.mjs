/* Launch from the same beach on each date. Use one match and two jumps.
   Hold one bearing, no further steering. Check for gold once per 30Hz
   input frame. On a miss, start again and try a new bearing. */
import {boot} from './core.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export function lowPass(w,day,yaw,limit=2.24){
 w.resetRun();w.freshJournal();w.setWX(w.makeWeather(day));
 const {P,IN,trip}=w;trip.kind='adventure';
 let air=false,peak=0,climb=0,ticks=0;
 const route=[],flips=[];
 for(let i=0;i<3336;i++){
    ticks++;
    if(i===240)IN.use=1;
    if(i===516||i===552)IN.jump=1;
    if(i===880){IN.y=1;IN.cam=yaw;}
    if(i>=924&&i%4===0){
       const q=trip.swoop;
       const dive=IN.sprint;
       if(q?.armed&&q.depth<=limit)IN.sprint=false;
       else if(!q||q.tick===w.swoopTicks)IN.sprint=!P.feathered||P.bank>0;
       if(dive!==IN.sprint)flips.push(i);
    }
    w.step();
    if(P.state==='glide')air=true;
    else if(air)break;
    peak=Math.max(peak,P.y);
    const q=trip.swoop;
    if(q?.tick===1){
       assert.equal(q.chain,route.length+1);
       route.push({i,x:P.x,y:P.y,z:P.z,low:q.low});
    }
    if(route.length===3){
       climb=Math.max(climb,P.y-route[2].y);
       if(i-route[2].i>=102)break;
    }
 }
 return {day,yaw,peak,ticks,route,flips,climb,book:w.journal.swoops};
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const total=Number(process.argv[2])||365,w=boot();
 const bearings=[-.86,-1.2,.65,-.47,.41,0,-1.47,1.36,-.2,1.05,.79,
    -.73,-.51,-1.03,.57,.21,-1.36,.99,-.11,.12,1.23,-.38,-.95,-.62];
 const misses=[];
 let attempts=0,max=0,gold=0,n=0,steps=0,first=0,elapsed=0,rise=99;
 for(let j=0;j<total;j++){
    const day=new Date(Date.UTC(2026,11,25+j)).toISOString().slice(0,10);
    let k=0,win=false;
    for(const a of bearings){
       attempts++;k++;
       const r=lowPass(w,day,a);
       steps+=r.ticks;
       if(r.route.length<3||r.climb<5)continue;
       assert.equal(r.book.total,3);
       assert.equal(r.book.best,3);
       assert.equal(r.book.gold,r.route.filter(q=>q.low).length);
       assert.equal(r.flips.length,6,day+' · every light has to work');
       assert.ok(r.route.every((q,i)=>q.i===r.flips[2*i+1]));
       n++;win=true;
       gold+=r.book.gold;elapsed=Math.max(elapsed,r.ticks);rise=Math.min(rise,r.climb);
       max=Math.max(k,max);if(k===1)first++;
       if(j===0)console.log(JSON.stringify(r));
       break;
    }
    if(!win){misses.push(day);console.log('miss',j,day);}
    if((j+1)%50===0)console.log('Flight days',j+1,'attempts',attempts);
 }
 console.log(JSON.stringify({n,total,attempts,first,max,gold,steps,elapsed,rise,misses}));
 assert.deepEqual(misses,[]);
}
