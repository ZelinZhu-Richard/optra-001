/* Inspect the real bones, rotating root, chest and trailing edges.
   skyHeight includes the surrounding cells, trees and solid geometry. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
const w=boot();
const track=w.tailLinks.map((n,i)=>({n,kind:w.tailTypes[i],d:i===0?0:i%2?-1:1,
 rings:Array.from({length:n+1},()=>new Float32Array(15))}));
const rounds=Number(process.argv[2]||3);
const wings=[{nodes:[]},{nodes:[]}],r={},v={},a={};
let total=0,samples=0,min=1e5,furthest=0,hazard=null;
function probe(x,y,z,part){
 w.ravelPoint(r,x,y,z,v);
 const d=v.y-w.skyHeight(v.x,v.z);
 total++;assert(Number.isFinite(d));
 if(d<min){
    min=d;hazard={part,x:v.x,y:v.y,z:v.z,t:r.t};
 }
 furthest=Math.max(furthest,Math.hypot(x,y,z));
}
for(let lap=0;lap<rounds;lap++){
 for(let i=0;i<600;i++){
    const t=(lap+(i+lap%5/5)/600)*w.rayPeriod;
    w.homeFlight(t,r);r.t=t;samples++;
    probe(0,-2,10,'nose');probe(0,-2,-13,'tail');
    for(const side of [-1,1]){
       const list=w.rayHinges(r.beat,side,1,wings[side>0?1:0].nodes);
       for(const [i,pin] of list.entries()){
          const rib=w.mantaRibs[w.mantaRoot+i+1];
          for(const edge of [rib[1],rib[2]]){
             w.rayPin(pin,rib[3]-1.23,edge,a);
             probe(a.x,a.y,a.z,'rib '+i);
          }
       }
    }
    for(const trail of track){
       w.foldStreamers(trail,r,t,1,wings);
       for(let i=0;i<=trail.n;i+=4){
          const index=trail.rings[i];
          for(const j of [0,12])probe(index[j],index[j+1],index[j+2],'ribbon '+trail.kind);
       }
    }
 }
}
console.log(JSON.stringify({rounds,seconds:w.rayPeriod,samples,total,min,hazard,furthest}));
assert(furthest<48&&min>2.5);
