/* A first voyage using the standard pilot fish. Only the throttle,
   guide, chart selection, sonar and hook are used for the crossings. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export const underOrder=[
 ['chord','race','tow'],['race','tow','chord'],['tow','chord','race'],
 ['tow','race','chord'],['race','chord','tow'],['chord','tow','race']
];
const format=a=>[a.x,a.y,a.z].map(k=>+k.toFixed(2)).join(' ');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function divePilot(w,diver,after=()=>{}){
 const stats={distance:0,knocks:0,hits:0,snaps:0,stretch:0,slack:0,load:0,water:0,min:4,maxSpeed:0};
 const hit={};
 const step=h=>{
    w.soundingStep(diver,h);
    const {q,map,log}=diver;
    const p=q.p;
    if(q.tow){
       const ps=[p,...q.tow.line,q.cargo];
       stats.hits++;
       let length=0;
       for(let i=0;i<ps.length-1;i++)length+=dist(ps[i],ps[i+1]);
       stats.stretch=Math.max(stats.stretch,length/q.tow.rest);
       stats.load=Math.max(stats.load,q.tow.load);
    }
    const event=log.at(-1);
    if(event?.tick===q.tick){
       if(event.what==='knock')stats.knocks++;
       if(event.what==='snap')stats.snaps++;
    }
    const gap=w.nearestStone(map,p,w.BELL_RADIUS,hit).d;
    stats.min=Math.min(stats.min,gap);
    stats.maxSpeed=Math.max(stats.maxSpeed,Math.hypot(p.vx,p.vy,p.vz));
    stats.distance=q.metres;
    assert(Number.isFinite(gap)&&gap>w.BELL_RADIUS-.038,'Collision at '+format(p)+' tick '+q.tick+' gap '+gap);
    assert(w.insidePage(map,p.x,p.y,p.z));
    after(diver,stats);
 };
 const wait=n=>{for(let i=0;i<n;i++)step({});};
 const failure=goal=>{
    const q=diver.q;
    throw Error('Seed '+q.seed+' at '+q.tick+': '+goal+' near '+format(q.p)+' / '+format(w.whereBelow(diver))+' / '+JSON.stringify(diver.route?.path)+' flags '+q.flags+' / '+diver.log.slice(-4).map(a=>a.what).join(', '));
 };
 const sail=(key,range=3,timeout=4150)=>{
    w.pointBelow(diver,key);
    if(!diver.q.guided)w.chooseGuide(diver,true);
    for(let n=0;n<timeout;n++){
       const q=diver.q;
       if(q.focus!==key||!q.run&&dist(q.p,w.whereBelow(diver))<range)return;
       step({drive:1});
    }
    failure(key);
 };
 const pulse=()=>{
    const q=diver.q;
    wait(Math.max(0,195-(q.tick-q.last)));
    step({ping:true});wait(160);
 };
 return {sail,pulse,step,wait,stats,failure};
}
export function makeCrossing(w,seed,order,collect=true,after){
 const d=w.beginSoundings(seed);
 const {sail,pulse,step,wait,stats,failure}=divePilot(w,d,after);
 pulse();if(!d.q.awake)failure('gate');
 for(const mission of order){
    if(mission==='chord'){
       sail('chord',1.5);wait(36);pulse();
       if(!(d.q.flags&1))failure('chord');
    }else if(mission==='race'){
       sail('race',4);step({hook:true});sail('race',0,3400);
       if(!(d.q.flags&2)||d.q.run||!d.q.races)failure('race');
    }else{
       sail('tow',11);step({hook:true});
       if(!d.q.tow)failure('attach');
       sail('tow',0,3650);
       if(!(d.q.flags&4))failure('tow');
    }
 }
 assert.equal(d.q.flags,7);
 if(collect){
    const n=seed%6;
    for(let i=0;i<6;i++){
       const j=(n+(seed%2?i:5-i))%6,key='low-'+w.MAIL[j].id;
       sail(key,8.33);wait(52);pulse();
       if(!(d.q.houses&1<<j))failure(key);
    }
    assert.equal(d.q.houses,63);
 }
 return {d,stats};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),runs=Number(process.argv[2]||12);
 assert(Number.isInteger(runs)&&runs>0&&runs<=2000);
 let min=10,max=0,load=0,fastest=1e9,slowest=0,travel=0,knocks=0,steps=0,tow=0;
 const errors=[];
 for(let i=0;i<runs;i++){
    const seed=(i*14293+655)%65536;
    try{
       const {d,stats}=makeCrossing(w,seed,underOrder[i%6]);
       const {q}=d;
       min=Math.min(min,stats.min);max=Math.max(max,stats.stretch);
       load=Math.max(load,stats.load);travel+=q.metres;steps+=q.tick;tow+=stats.hits;
       fastest=Math.min(fastest,q.best);slowest=Math.max(slowest,q.best);
       knocks+=stats.knocks;
       if(i%10===0)console.log(i+1,q.tick,Math.round(q.metres),q.best,stats.stretch.toFixed(3),stats.knocks);
    }catch(e){errors.push(i);if(errors.length<13)console.log(e.message);}
 }
 console.log(JSON.stringify({runs,steps,tow,knocks,travel,fastest,slowest,min,max,load,errors}));
 if(errors.length)process.exitCode=1;
}
