/* A continuous journey from the start beach, up Mount Quire, down to
   the water and round to every offshore station. Use movement controls
   and the in-game flight planner. No placements or fixture saves. */
import {walk} from './route_walk.mjs';
import assert from 'node:assert/strict';

const round=n=>+n.toFixed(1);
export function sailAround(day,trace=false,b=walk(day)){
 const {P,IN,W,S}=b;
 assert.ok(S.done,'lamp');
 if(!W.journal.summit)W.freezePostcard();
 const card=structuredClone(W.journal.summit),track=structuredClone(S.track);
 const misses=S.falls;
 b.verbose=trace;
 const more=(n,value)=>b.say(n+(value!==undefined?' '+value:''));
 const check=(flag,m)=>{if(!flag){more(m);assert.fail(b.log.slice(-6).join('\n'));}};
 function reload(){
    const text=W.packJourney(W.snapshot()),s=W.unpackJourney(text);
    assert.ok(s&&W.loadRecord(s));
    assert.deepEqual(W.journal.summit,card);assert.deepEqual(S.track,track);
 }
 function visit(j){
   b.idle(.34);
   const e=W.flightIssue(j);
   check(!e,'flight '+e);
   const r=W.planFlight(j);check(r,'find a flight to '+j.title);
   check(W.endFlight(r),'flight to '+j.title);
   b.idle(.42);more('arrived at',j.title);
 }
 function putOut(q){
    b.idle(.49);b.face(q.x,q.z);IN.y=1;IN.sprint=false;
    let t=0;
    while(!W.canSetSail()&&t++<120*32){
       b.face(q.x,q.z);b.tick(3);
       check(!P.fade,'fell leaving port');
    }
    check(W.canSetSail(),'could not launch');
    b.face(q.x,q.z);IN.y=0;b.grab();
    check(W.isSailing(),'no boat');IN.y=1;more('launched');
 }
 function reach(q,stop=0,last=false){
    const max=34*120;
    for(let t=0;t<max;t+=3){
       if(!W.isSailing()||b.dist(q.x,q.z)<stop)break;
       b.face(q.x,q.z);
       const angle=IN.cam-P.yaw;
       const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
       IN.x=Math.max(-1,Math.min(1,-delta*2.31));
       IN.y=Math.abs(delta)>1.12?-.94:Math.abs(delta)>.43?.62:1;
       IN.sprint=!last&&P.stam>32;
       IN.lookAtSail=false;
       b.tick(3);check(!P.fade,'fell at sea');
    }
    check(last?!W.isSailing():b.dist(q.x,q.z)<stop,'missed waypoint '+round(q.x)+','+round(q.z));
 }
 function land(q){
    reach(q,0,true);IN.x=IN.y=0;IN.sprint=false;
    more('landed by',q.name);
    const register=()=>W.journal.sea.stations.includes(q.id);
    if(q.id==='rook'){
      check(b.go(W.pipeMouth.x,W.pipeMouth.z,{tol:2.3,time:12}),'could not reach the pipes');
      b.idle(.41);b.face(q.x,q.z);
      b.jump();b.tick(30);b.jump();
      for(let t=0;t<480&&!register();t++){
        if(P.state==='glide'&&P.y>55.9&&b.dist(q.entry.x,q.entry.z)<4.5)b.jump();
        b.idle(.04);
      }
      more('rode the wind');
    }
    if(!register())b.go(q.entry.x,q.entry.z,{time:28,tol:1.36,until:register});
    b.idle(.86);
    check(register(),'not at '+q.name);
    check(W.flightStops().includes(W.pilotStop('tide-'+q.id)),'missing flight stop');
    more('post',q.name);
    reload();b.idle(.35);
 }
 b.idle(.42);
 const home=W.airStops[0],peak=W.airStops.at(-1);
 check(b.go(peak.x,peak.z,{tol:.9,time:10}),'blocked at summit');
 visit(home);
 const [bell,glass,rook,hush]=W.SEA_STOPS;
 putOut(bell);
 reach({x:12,z:243},8);
 reload();more('resumed on the water');
 land(bell);
 let previous=bell;
 for(const station of [glass,hush,rook]){
    const t0=Math.atan2(previous.x,previous.z);
    const t1=t0+((Math.atan2(station.x,station.z)-t0+Math.PI*2)%(Math.PI*2));
    const corner=a=>({x:Math.sin(a)*244,z:Math.cos(a)*244});
    putOut(corner(t0));
    for(let i=0;i<=5;i++)reach(corner(t0+(t1-t0)*i/5),11.3);
    land(station);previous=station;
 }
 if(!W.skyIsClear(P))check(b.go(rook.entry.x,rook.entry.z,{tol:1,time:6}),'blocked leaving the shade');
 visit(home);
 check(S.falls===misses,'unexpected rescue');
 assert.deepEqual(W.journal.summit,card);assert.deepEqual(S.track,track);
 check(W.journal.sea.stations.length===4&&W.journal.sea.launches===4,'log');
 return {day,seconds:Math.round(W.clock),posts:W.journal.sea.stations,metres:Math.round(W.journal.sea.distance),rides:W.journal.rides};
}
if(process.argv[1]?.endsWith('tidepost.mjs')){
 const dates=process.argv.length>2?process.argv.slice(2):['2026-12-25'];
 for(const day of dates){
   try{console.log(JSON.stringify(sailAround(day,!!process.env.TRACE)));}
   catch(e){console.log(day,e.message);process.exitCode=1;}
 }
}
