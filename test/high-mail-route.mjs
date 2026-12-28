// Start at the sundial with an earned bow. Keep the same courier alive
// through the climb, Oriel's message, the archipelago and the return.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {tryRoad} from './sun-road-route.mjs';
import {toIsland} from './high-post-route.mjs';
export const advance=(w,n=1)=>{for(let i=0;i<n;i++)w.step();};
export const use=w=>{w.IN.grab=1;advance(w,2);};
export function takeLetter(w,options={}){
 tryRoad(w,options);
 toIsland(w,0,{fromGate:true});advance(w,90);
 for(const line of w.highLetters){
    use(w);
    assert.deepEqual(w.highRead(),line);
 }
 use(w);assert.equal(w.highLog()?.letter,true);
}
export function getPeaches(w,opts={}){
 const {trip,IN}=w;
 if(w.highFeet()?.i!==1)toIsland(w,1,opts);
 advance(w,80);
 if(!trip.high?.game)use(w);
 const g=trip.high.game;
 assert.equal(g?.kind,1);
 for(let guard=0;guard<6500&&trip.high?.game;guard++){
    const arm=w.dawnTurns[g.hit];
    const age=g.tick-g.start;
    if(g.delay||!arm)IN.sunbow=0;
    else{
       const [period,peak]=arm;
       const release=peak-(opts.lead??14);
       const elapsed=(age-release+period)%period;
       IN.sunbow=+(elapsed>=period-(opts.draw??77));
    }
    w.step();
 }
 IN.sunbow=0;
 assert.ok(w.highMark(1),'orchard still closed '+JSON.stringify(g));
 assert.equal(g.hit,6);
 assert.deepEqual(w.highRead(),w.highFragments[0]);
 use(w);
 return g;
}
export function runMail(w,options={}){
 takeLetter(w,options);
 const g=getPeaches(w,options);
 assert.equal(g.shots,6);
 return {peaches:g.white,ticks:g.tick};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=Number(process.argv[2]||6),w=boot();
 let white=0,fast=Infinity,slow=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    try{
       const q=runMail(w,{day,time:i*429.21%3611,draw:[84,9,68,124,49][i%5],frames:[1,2,4,8][i%4],
          print:i%13===0,beat:i%3!==1,lead:[3,19,15,32,21][i%5]});
       white+=q.peaches;fast=Math.min(fast,q.ticks);slow=Math.max(slow,q.ticks);
    }catch(e){console.error(day);throw e;}
 }
 console.log({days:n,white,fast:fast/120,slow:slow/120});
}
