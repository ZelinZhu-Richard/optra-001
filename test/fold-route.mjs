/* Real input flight and throws. When the lamp stays dark for 3 seconds,
   try a higher arc with the next match without restarting the challenge. */
import {boot} from './core.mjs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export function runFoldCourse(w,index,options={}){
 w.resetRun();w.freshJournal();
 const {trip,IN,P}=w;
 w.prepareTrial(index);
 const q=w.journal.pages,first={x:P.x,y:P.y,z:P.z};
 trip.armed=true;
 const path=[];
 let last=0,t=0,arc=null;
 if(options.aim!==undefined)IN.pitch=options.aim;
 if(options.offset)IN.cam+=options.offset;
 for(let j=0;j<7000&&trip.result===null;j++){
    if(index===4){
       if(j===(options.strike??26))IN.use=1;
       if(j===(options.throw??210)){arc=w.matchFlight();IN.use=1;}
       if(!options.strict&&!trip.slip.finish&&j>=570){
          if(j===570){IN.pitch=.553;IN.use=1;}
          if(j===750){arc=w.matchFlight();IN.use=1;}
       }
       if(options.cross)IN.y=1;
    }else{
       IN.y=1;
       if(index===5)IN.x=trip.gate===1&&j-t<(options.left??119)?-1:trip.gate===2&&j-t<(options.right??138)?1:0;
       if(options.dive&&q.walk)IN.sprint=true;
    }
    w.step();
    if(last!==trip.gate){
       last=trip.gate;t=j;
       path.push([t,P.x,P.y,P.z]);
    }
 }
 return {ok:trip.result,clock:w.clock,passes:q.walk+q.fly,sparks:q.sparks,
    gates:path.length,where:first,reason:trip.slip.wrong,path,arc,lit:w.LAMPWICK.burning};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=Number(process.argv[2]||12),counts=[0,0,0],retry=[];
 const day=i=>new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10);
 let worst=0,extra=0;
 for(let j=0;j<n;j++){
    const stamp=day(j);
    w.setWX(w.makeWeather(stamp));
    for(let k=0;k<3;k++){
       const index=k+3;
       const q=runFoldCourse(w,index);
       if(q.ok){
          counts[k]++;
          worst=Math.max(q.clock,worst);
          assert.equal(q.gates,w.TRIALS[index].gates.length);
          assert.equal(q.passes,[1,0,3][k]);
          if(index===4){
             assert(q.sparks===1||q.sparks===2);assert(q.lit>.5);
             extra+=q.sparks-1;
             assert(q.arc.points.at(-1)[1]>117);assert(w.P.z>184&&w.P.y<5);
          }
       }else{
          retry.push([stamp,index,q.reason]);
          if(retry.length<=6)console.log('Miss',...retry.at(-1));
       }
    }
    if((j+1)%45===0||j+1===n)console.log(j+1,counts.join('/'),worst.toFixed(3),retry.length);
 }
 assert.equal(retry.length,0);
 console.log('Full courses',n*3,'dates',day(0),day(n-1),'no restarts, second matches',extra);
}
