/* A player at Pale Finch after the three seals. Take off, choose each
   flock on the chart, follow it, time a wingbeat, cross the moving deck
   using camera-relative movement and take the reply home. */
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {turns} from './wing-course.mjs';

export function voyage(day,order,delay=.41,reload=true){
 const w=boot(day),{P,IN,returnPost:r,paperBird:bird,step}=w;
 const wait=n=>{while(n-->0)step();};
 const save=()=>{
    if(!reload)return;
    const copy=w.packJourney(w.snapshot());
    const {x,y,z}=P,flags=w.replyRecord(),flight={...bird.flight};
    assert(copy&&w.loadRecord(w.unpackJourney(copy)));
    assert.deepEqual(w.replyRecord(),flags);
    assert.equal(bird.flight.walk,flight.walk);
    assert(Math.abs(bird.flight.answer-flight.answer)<1e-6);
    assert(Math.hypot(P.x-x,P.y-y,P.z-z)<.002,'Shift on load '+day);
 };
 const caught=[],pages=[],times=[];
 let ends=0;
 w.onReturnPost((k,s)=>{
    if(k==='collect'){caught.push(s.flock.index);pages.push(s.page.name);}
    if(k==='answered')ends++;
 });
 wait(12);
 const home={...P},track=w.STAT.track.map(k=>k.slice());
 assert(w.borrowFlight());
 w.shiftHeron({tail:1,port:1,starboard:1,neck:1});
 w.standAtFinch('heart');
 Object.assign(w.unsent,{mask:7,solved:true});
 assert(w.leavePerch());assert(w.skipWingRise());
 wait(56);const start=bird.flight.age;
 for(const index of order){
    assert(w.setSwiftPin(index));
    assert(w.followSwifts());
    let i=0,ready=0,tries=0,min=1000;
    for(;i<120*84;i++){
       const b=bird.flight,k=w.nearestSwift(b);
       assert(b.pursuit&&w.atHelm());
       min=Math.min(min,b.leads[index].dist);
       if(k&&k.flock.index===index){
          if(++ready>=delay*120&&b.rest===0){IN.jump=1;tries++;}
       }else ready=0;
       step();
       if(r.mask&(1<<index))break;
       if(i===235)save();
    }
    assert(r.mask&(1<<index),JSON.stringify({day,order,index,min,tries,delay,x:bird.flight.x,y:bird.flight.y,z:bird.flight.z}));
    assert(!bird.flight.pursuit);
    times.push(Math.round(i/12)/10);
    wait(443);save();
 }
 assert.equal(r.mask,7);assert.deepEqual(caught,order);
 assert(!w.followSwifts());IN.grab=1;wait(58);assert(bird.flight.walk);
 let n=0;
 for(;n<1500&&!w.canReply();n++){
    const g=w.tailSign();
    IN.cam=Math.atan2(P.x-g.x,P.z-g.z);
    IN.y=1;IN.sprint=true;step();
    assert(bird.flight.walk,'Left the deck '+day);
    if(n===367)save();
 }
 IN.y=0;IN.sprint=false;
 assert(w.canReply(),'Could not reach the tail '+day);
 IN.grab=1;step();assert(w.sendingReply());
 wait(679);save();
 wait(1640);
 assert(r.read);assert.equal(ends,1);
 assert(w.atHelm());
 const span=bird.flight.age-start;
 save();assert(w.closeFinch());
 assert(Math.hypot(P.x-home.x,P.y-home.y,P.z-home.z)<.01);
 assert.deepEqual(w.STAT.track,track);
 assert(w.loadRecord(w.unpackJourney(w.packJourney(w.snapshot()))));
 assert(r.read&&r.mask===7&&bird.flight===null);
 return {day,order,delay,pages,times,walk:Math.round(n/12)/10,total:Math.round(span)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const count=+(process.argv[2]||6);
 assert(Number.isInteger(count)&&count>=1&&count<=365);
 for(let i=0;i<count;i++){
    const day=new Date(Date.UTC(2026,11,25)+86400000*Math.floor(i*365/count)).toISOString().slice(0,10);
    console.log(JSON.stringify(voyage(day,turns[i%6],.2+((i*17)%11)*.062)));
 }
}
