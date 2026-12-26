/* Walk out of Flyleaf with three wet envelopes. The normal controls
   cover every step from spawn, including two bridge jumps and a fire.
   Calls at the four doors are the real dialogue actions. */
import {Bot} from './bot.mjs';
import {gutter,gate,flueJump} from './routes.mjs';
import assert from 'node:assert/strict';
export function washed(day,verbose=false){
 const b=new Bot(day);
 b.verbose=verbose;
 const {W,P,S,IN}=b,stops=[];
 W.openVillages();
 const meet=(id)=>{
   let time=W.clock;
   while(W.clock-time<40){
     const p=W.village.all[id];
     if(W.streetTalker()===p){
        b.say('Met '+p.who.name);stops.push([p.who.name,+W.clock.toFixed(1)]);
        if(!id)assert(W.takeRainPost(p));else assert(W.giveRainPost(p).given);
        assert(W.loadRecord(W.unpackJourney(W.packJourney(W.snapshot()))));
        return;
     }
     const d=b.dist(p.x,p.z);b.face(p.x,p.z);IN.x=0;IN.sprint=false;
     IN.y=d<.62?0:d<3?.32:1;
     b.tick(6);
     if(d>2&&W.clock-time>4.5&&P.speed<.66){
        const a=p.place.nearest(P.x,P.z),course=W.walkRoute(a,p.at);
        if(course.length){const to=course[Math.min(1,course.length-1)].to;b.go(to.x,to.z,{time:1.12,tol:.71});}
     }
   }
   const p=W.village.all[id];b.say('stuck '+p.who.name+' '+p.x+', '+p.y+', '+p.z);
   throw Error(b.log.join('\n'));
 };
 const via=(points)=>{for(const [x,z] of points){b.go(x,z,{time:24});b.say('way '+x+', '+z);}};
 meet(0);meet(1);
 via(W.LOWPATH.slice(1));gutter(b);via([[105,71],[121,64]]);
 meet(3);via([[126,60],...W.MIDPATH.slice(3),...W.HIGHPATH.slice(1,10)]);
 gate(b);via(W.HIGHPATH.slice(11,17));flueJump(b);
 via([...W.HIGHPATH.slice(18,22),[-64,-69],[-72,-57],[-72,-45],[-70,-30]]);
 meet(8);assert(W.hasRainGrip());
 return {day,stops,falls:S.falls};
}
const count=Number(process.argv[2]||12);
assert(Number.isSafeInteger(count)&&count>=1&&count<=730);
const epoch=Date.UTC(2026,11,25),errors=[];
for(let n=0;n<count;n++){
 const day=new Date(epoch+n*86400000).toISOString().slice(0,10);
 try{console.log(JSON.stringify({n:n+1,...washed(day)}));}
 catch(e){errors.push(day);console.error(day,e.message);process.exitCode=1;}
}
console.log(JSON.stringify({count,errors}));
