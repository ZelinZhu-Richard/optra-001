/* Optional endurance test for pedestrian paths. Synthetic fires land
   at the foot of a moving resident or on the edge they intend to use.
   Only hazards, weather time and save/load are controlled here. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';

const count=Number(process.argv[2]||365);
assert(Number.isSafeInteger(count)&&count>0&&count<=730);
const epoch=Date.UTC(2026,11,25);
let alarms=0,steps=0,minGap=100,maxStep=0,shelter=0,rain=0,loads=0,fireCount=0,drift=0;
for(let dayIndex=0;dayIndex<count;dayIndex++){
 const day=new Date(epoch+dayIndex*86400000).toISOString().slice(0,10);
 const w=boot(day);
 w.openVillages();
 const v=w.village;
 let masked=-1,avoided=0,first=0;
 for(let t=0;t<2200;t++){
    w.readWeather((dayIndex*67.94)%553+t/10);
    if(t%90===28){
       const p=v.all[(dayIndex*19+Math.floor(t/90)*7)%30];
       masked=(t%180===28?p.at:p.next?.to||p.at).cell;
       w.cFire[masked]=1;
       fireCount++;
    }else if(t%90===80){
       w.cFire[masked]=0;masked=-1;
    }
    w.stepVillages(.1);
    for(const p of v.all){
       const {x,y,z,who}=p;
       assert(y>w.waterAt(x,z)&&y===w.groundAt(x,z));
       assert(!w.nearSurface(x,y+.55,z,.365)&&!w.nearSurface(x,y+1.36,z,.36));
       assert(!w.enclosedByHome(x,y,z));
       const d=Math.hypot(x-p.ox,y-p.oy,z-p.oz);
       maxStep=Math.max(maxStep,d);
       if(!(d<.458))throw Error(day+' '+who.name+' moved '+d);
       if(p.mood===2){alarms++;avoided++;}
       if(w.SKY.rain>.5){rain++;if(p.at.roof)shelter++;}
       for(const q of v.all){
          if(q.who.id<=who.id||Math.abs(x-q.x)>2.02||Math.abs(z-q.z)>2.02)continue;
          const gap=Math.hypot(x-q.x,y-q.y,z-q.z);
          if(!(gap>1.2))throw Error(day+' '+who.name+' and '+q.who.name+' gap '+gap);
          minGap=Math.min(minGap,gap);
       }
       steps++;
    }
    if((t+dayIndex)%373===152){
       const before=v.all.map(p=>[p.x,p.y,p.z]);
       const packed=w.packJourney(w.snapshot());
       assert(w.loadRecord(w.unpackJourney(packed)));
       assert.equal(v.all.length,30);
       for(const [i,p] of v.all.entries()){
          const [x,y,z]=before[i];
          drift=Math.max(drift,Math.hypot(x-p.x,y-p.y,z-p.z));
       }
       if(!(drift<1e-8))throw Error('restore drift on '+day+' at '+t+' ticks');
       loads++;
    }
    if(!t)first=steps;
 }
 assert(avoided>0);
 if(dayIndex%10===0||dayIndex+1===count)console.log(JSON.stringify({day,n:dayIndex+1,avoided,positions:steps-first+30}));
}
console.log(JSON.stringify({forecasts:count,steps,fireCount,alarms,minGap,maxStep,shelter,rain,loads,drift}));
