/* Stress the seams in a postcard. Fork off the demonstration, fork a
   second time, export it, import in a different island runtime, and step
   straight through with the resulting controls. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const total=Number(process.argv[2]||60);
const live=boot('2027-04-06'),other=boot('2027-11-02');
const states=new Set();
let seed=6414,checks=0,actions=0,maxBytes=0;
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
function sample(w,a){
 const {P,skiff,SKY,STAT}=w,b=w.paperBird.flight;
 assert([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam].every(Number.isFinite));
 const k=w.active();
 states.add(P.state);
 return {frame:a.tick,person:[P.state,P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam,P.burning,P.match,P.matches,P.yaw,P.heat,P.fade,STAT.falls],
    swoop:{...w.trip.swoop},stamp:{...w.journal.swoops},
    cable:{...w.lineRide},travel:[STAT.silk||0,STAT.up.silk||0],
    waves:[skiff.crest,skiff.speed,skiff.folding,skiff.impact,skiff.course,w.journal.sea.distance],
    island:[SKY.a,SKY.u,w.clock,w.THINGS.length,w.PL.length,k.map(i=>[i,w.cFuel[i],w.cHeat[i],w.cHot[i],w.cFire[i],w.cReach[i]])],
    bird:b&&[b.x,b.y,b.z,b.cycle,b.beats,b.distance,b.heading,w.returnPost.mask,w.returnPost.tips],
    outcome:{...a.score}};
}
function driveTo(a,n){
 let x=0,y=0,run=false;
 while(a.tick<n){
    if(rand()<.032){
       x=rand()<.34?0:rand()*2-1;y=rand()<.37?0:rand()*2-1;run=rand()<.48;
    }
    const press=rand()<.018,match=rand()<.011;
    if(press||match)actions++;
    a.drive(live.cardWord(x,y,press,match,run));
 }
}
for(let n=0;n<total;n++){
 const index=n%live.postcardActs.length,a=live.makePostcard(index),end=a.act.length;
 a.seek(end);
 // Cross arbitrary keyframes and frequently land exactly on one.
 const point=()=>Math.floor(rand()*(end-3));
 for(let k=0;k<3;k++){
    a.seek(k===1?Math.floor(point()/60)*60:point());
    a.branch();driveTo(a,end);
 }
 const bytes=live.packCard(index,a.words,point());
 maxBytes=Math.max(maxBytes,bytes.length);
 const tape=other.readCardCode(live.cardLinkCode(bytes));
 assert(tape);
 const b=other.makePostcard(tape.index,tape.words);
 const points=[0,tape.shutter,1,59,60,61,point(),point(),point(),point(),point(),point(),end-1,end].sort((x,y)=>x-y);
 const expected=points.map(t=>{
    while(b.tick<t)b.advance();
    return sample(other,b);
 });
 for(let j=0;j<points.length;j++){
    const k=(j*5+9)%points.length;
    a.seek(points[k]);
    assert.deepEqual(sample(live,a),expected[k],'Flight '+n+' '+a.act.id+' at tick '+points[k]);
    checks++;
 }
 if((n+1)%30===0||n===total-1)console.log(JSON.stringify({flights:n+1,branches:3*(n+1),checks,actions,maxBytes,states:[...states]}));
}
