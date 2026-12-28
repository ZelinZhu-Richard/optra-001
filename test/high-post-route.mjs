// Approach every island using the same bow as a player. Do not set
// the courier's coordinates, change weather midflight, or snap to land.
import {boot} from './core.mjs';
import {tryRoad} from './sun-road-route.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
function recover(w){
 const {P,trip}=w;
 const s=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(s?.flight?.road,'could not pack a dock arrival');
 const at=[P.x,P.y,P.z,P.vx,P.vy,P.vz,trip.road?.berth];
 assert.ok(w.loadRecord(s));
 assert.deepEqual([P.x,P.y,P.z,P.vx,P.vy,P.vz,trip.road?.berth],at);
}
export function toIsland(w,index,options={}){
 const {trip,IN,P}=w,t=w.highStops[index];
 const at=()=>[index,P.x,P.y,P.z,P.state,trip.road?.ride,w.solarCurrent()?.target,trip.road?.berth].join(' ');
 const aim=()=>{
    const d=w.highDock(t);
    IN.cam=Math.atan2(P.x-d.x,P.z-d.z);
    IN.pitch=Math.atan2(d.y-P.y,Math.hypot(P.x-d.x,P.z-d.z))-.163;
 };
 if(!options.fromGate){
    IN.x=IN.y=0;
    for(let i=0;i<85;i++)w.step();
    assert.ok(w.highFeet(),'walked off the deck '+at());
    aim();
    assert.equal(w.solarTarget(w.solarOrigin()),t.target,'wrong harbour '+at());
    IN.sunbow=1;
    for(let i=0;i<(options.draw||75);i++)w.step();
    IN.sunbow=0;w.step();
    const a=trip.road?.arrows.at(-1);
    assert.ok(a&&a.target===t.target,'bow never fired '+at());
 }
 let reloads=0,arrival=0;
 for(let j=0;j<960;j++){
    IN.jump=+(!options.fromGate&&(j===12||j===34));
    IN.grab=+(options.beat&&w.solarFeather()&&trip.road.join>.22);
    IN.y=options.forward||0;
    if(!options.fromGate&&Math.hypot(P.x-t.x,P.z-t.z)>7)aim();
    w.step();
    if(w.highFeet()===t)return {frames:j,reloads};
    if(j>43&&P.state==='ground')assert.fail('grounded too soon '+at());
    if(trip.road?.alight)arrival++;
    if(options.reload&&((trip.road?.ride&&j===78)||arrival===50)){recover(w);reloads++;}
 }
 assert.fail('missed landing '+at());
}
export function allPorts(w,options={}){
 tryRoad(w,options);
 let reloads=0,frames=0;
 for(const [i,target] of [0,1,2,3,0].entries()){
    const p=toIsland(w,target,{...options,fromGate:i===0,forward:i===0?options.forward:0});
    reloads+=p.reloads;frames+=p.frames;
 }
 return {reloads,frames};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=Number(process.argv[2]||10),w=boot();
 let reloads=0,landings=0,max=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    try{
       const r=allPorts(w,{day,time:i*429.21%3611,draw:[84,9,68,124,49][i%5],
          frames:[1,2,4,8][i%4],manual:i%9===4,forward:i%3===1?.46:0,beat:i%4!==1,reload:i%8===0?113:0});
       landings+=5;reloads+=r.reloads;max=Math.max(max,r.frames/120);
    }catch(e){console.error(day);throw e;}
 }
 console.log({skies:n,landings,reloads,max});
}
