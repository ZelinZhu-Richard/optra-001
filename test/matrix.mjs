import {R} from './routes.mjs';
import {walk} from './route_walk.mjs';
R.walk=walk;
// Test the input-driven summit paths. A date controls wind, showers and visibility.
const days=(process.argv[2]||'2026-12-25').split(',');
const names=(process.argv[3]||'walk,flue,climb,spills').split(','),tot={};
for(const day of days){
 const row=[];
 for(const name of names){
  try{
   const b=R[name](day);
   if(!b.ok||!b.S.done||!Number.isFinite(b.S.t)){
     console.error(day,name,b.log.slice(-4));
     row.push(name+' missed');process.exitCode=1;continue;
   }
   row.push(name+' '+Math.round(b.S.t)+'s');tot[name]=(tot[name]||0)+1;
  }catch(e){console.error(day,name,e);process.exitCode=1;row.push(name+' failed');}
 }
 console.log(day,row.join('   '));
}
console.log('Summit finishes',JSON.stringify(tot),'over',days.length,'dates');
