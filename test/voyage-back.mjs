/* Pause and read a full archive in mid crossing, under load, on a wave
   front, and inside the press. The fresh copy must follow the unbroken
   trip tick by tick using exactly the same inputs, including the route
   cache. Timers, cable forces, echoes and the damage history count. */
import {boot} from './core.mjs';
import {makeCrossing,underOrder,divePilot} from './under-route.mjs';
import {pressRound} from './press-run.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function bindTravel(w,d,focus='voyage'){
 w.journal.deep=w.bookmarkDeep(d);
 const save=w.packJourney(w.snapshot());
 assert(save,focus+' archive');
 const unpack=w.unpackJourney(save);
 assert(unpack?.book?.deep,focus+' restore at '+d.q.tick+' / '+JSON.stringify(d.q).slice(0,3450));
 const copy=w.openBookBelow(unpack.book.deep);
 assert.deepEqual(copy.q,JSON.parse(JSON.stringify(d.q)),focus+' state');
 assert.deepEqual(copy.route,d.route,focus+' helm');
 if(d.q.pulse){
    assert.deepEqual(copy.sound.a,d.sound.a,focus+' pressure');
    assert.deepEqual(copy.sound.b,d.sound.b,focus+' history');
    assert.deepEqual(copy.sound.ink,d.sound.ink,focus+' energy');
 }
 return {copy,b:Buffer.byteLength(save)};
}
export function diveArchive(w,seed){
 let archives=0,waves=0,high=0,knots=0,stamps=0;
 let shadow=null;
 const game=Object.create(w);
 for(const key of ['soundingStep','pointBelow','chooseGuide']){
    game[key]=(d,...args)=>{
       const result=w[key](d,...args);
       if(shadow){
          w[key](shadow,...args);
          assert.deepEqual(shadow.q,d.q,'Diverged at tick '+d.q.tick+' '+key);
          assert.deepEqual(shadow.route,d.route,'Helm diverged at tick '+d.q.tick);
       }
       return result;
    };
 }
 const watch=(d,k)=>{
    const name=d.q.shell?'press':d.q.tow?'tow':d.q.run?'race':'free';
    if(!w.readBelow(w.bookmarkDeep(d)))throw Error(name+' at '+d.q.tick+' / '+JSON.stringify(d.q));
    if(d.q.tick%351!==5&&!(d.q.shell&&d.q.tick%157===12)&&!k)return;
    const {copy,b}=bindTravel(w,d,name);
    high=Math.max(b,high);archives++;
    if(d.q.pulse)waves++;
    if(d.q.tow)knots++;
    if(d.q.shell)stamps++;
    shadow=copy;return copy;
 };
 const {d}=makeCrossing(game,seed,underOrder[seed%6],true,d=>watch(d));
 const pilot=divePilot(game,d,d=>watch(d));pilot.sail('shell');pilot.wait(12);
 const r=pressRound(game,d,'counter',v=>watch(v));
 assert.equal(r.e.what,'freed');
 pilot.sail('lamp',11.3);pilot.step({hook:true});
 assert(d.q.lantern);
 const copy=watch(d,true);
 assert(copy.q.lantern&&copy.q.wins===1);
 return {archives,waves,knots,stamps,high,steps:copy.q.tick};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=Number(process.argv[2]||6);
 const total={};
 for(let k=0;k<n;k++){
    const run=diveArchive(w,(10100+14293*k)%65536);
    for(const [j,v] of Object.entries(run))total[j]=j==='high'?Math.max(total[j]||0,v):v+(total[j]||0);
    console.log(k+1,run.archives,run.waves,run.knots,run.stamps,run.high,run.steps);
 }
 console.log(JSON.stringify(total));
}
