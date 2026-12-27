/* Starling Sound. The airfields keep local coordinates, +X is east
   in all three frames. We change frame at the lit banks of fog. The
   flight sim, pilot, roll phase, speed and airflow go right through. */
const CREW_SOUND_SPAN=746;
function crewSoundBeacon(city,sea=false){
 const x=sea?(city?1:-1)*CREW_SOUND_SPAN:city?-247:153;
 const z=sea?0:city?118:110;
 return {x,y:72,z,r:sea?36:27,city:!!city,arch:true};
}
function crewSoundChart(q,guide=true){
 if(!q.plane||!(q.carbon||q.port))return false;
 crewRoadSelect(q,-1);
 const f=q.plane;
 f.lock=+!!guide;
 f.runway=crewSoundBeacon(!!q.port);
 crewEvent(q,'mailway',crewLead(q),{city:!q.port});
 return true;
}
function crewSoundCloud(q){
 const f=q.plane,g=f?.runway;
 const a=crewLead(q),p=q.pod;
 let k=q.fogArrival!=null?ss(119,8,q.t-q.fogArrival):0;
 if(g&&f.age>70)k=Math.max(k,ss(g.r+34,g.r+1,crewAirDistance(a,g))*ss(70,139,f.age));
 if(p&&q.t>354)for(const exit of p.gates){
    const toward=ss(1.762,1.243,Math.abs(angDiff(crewYaw(a,exit),f.yaw)));
    k=Math.max(k,ss(exit.r+32,exit.r+1,crewAirDistance(exit,a))*ss(354,422,q.t)*toward);
 }
 return k;
}
function crewSoundShore(q,a,f){
 if(!f.runway||f.age<146||q.transfer)return;
 if(crewAirDistance(a,f.runway)<=f.runway.r){
    q.transfer={ocean:true,city:!!q.port};q.airOrders=false;
 }
}
// On a return trip the pilot may have traded seats with a partner.
// Keep each town's spell charge and equipment ledger independent.
function crewSoundReceive(q,from,gate,side){
 const old=crewLead(from),prev=from.plane;
 for(let i=0;i<4;i++)if((q.hand^from.hand)>>i&1)crewFlipHand(q,i);
 q.book.hand=q.hand;
 for(const b of q.roster)b.fade=0;
 q.front=from.front;
 const a=crewLead(q);
 const heading=-side*Math.PI*.5;
 const delta=angDiff(prev.yaw,heading);
 const yaw=heading+clamp(delta,-.48,.48);
 const low=crewWingTop(q,gate.x,gate.z,8);
 const y=clamp(old.y,Math.max(52,low+9),94);
 Object.assign(a,{x:gate.x,y,z:gate.z,yaw,vx:-Math.sin(yaw)*prev.speed,vy:prev.climb,vz:-Math.cos(yaw)*prev.speed,
    ground:false,glide:false,swim:false,kx:0,kz:0,deck:-1,safety:31,entry:0,stay:0,action:null,flight:180,fade:1});
 crewRemember(a);
 const f=q.plane={...prev,sky:crewCloudDeck(q),base:y,startX:a.x,startZ:a.z,ground:low,
    at:q.t,air:true,yaw,away:0,trim:0,low:0,block:0,braking:false,first:92,hard:0,cast:null,
    guard:0,reflect:0,hurt:0,shot:0,silence:0,lock:0,race:null,runway:null,trails:[],unlocks:null};
 q.airOrders=false;q.transfer=null;q.queue.length=0;q.events.length=0;
 q.controls.yaw=q.controls.dir=yaw;
 q.tagCool=from.tagCool;
 q.glideExit=null;q.fogArrival=q.t;
 if(q.stag){q.stag.show=0;q.stag.fresh=true;}
 if(q.carbon){
    q.carbon.trace=crewTraceDesk();
    q.field.paper.follow?.(q,a);
 }
 return f;
}
function crewSoundStart(from,ravel=false){
 if(!from?.transfer?.ocean||!from.plane||!(from.port||from.carbon))return null;
 const city=!!from.port;
 const field=crewSoundField(from.book);
 const q=crewNew({field,book:from.book,level:from.level,front:from.front,
    hand:from.hand,stage:'field',clock:from.clock});
 q.pod={departed:city,city:!city,gates:[crewSoundBeacon(false,true),crewSoundBeacon(true,true)],ravel,
    notes:0,gold:0,save:false,docked:false,boost:0,rest:0,call:null,reply:null,spent:-1,sung:-1,view:0,swell:0};
 const f=crewSoundReceive(q,from,q.pod.gates[+city],city?-1:1);
 f.lock=from.plane.lock;
 crewSoundAir(q);
 crewSoundAim(q);crewFlockStart(q);
 crewEvent(q,'seaPass',crewLead(q),{city:!city});
 return q;
}
function crewSoundLand(q,from){
 if(!from?.pod||!from.transfer||from.transfer.ocean||from.pod.docked||!q||!q.carbon&&!q.port)return false;
 const city=!!q.port;
 if(city!==from.transfer.city)return false;
 const c=q.port||q.carbon;
 if(c.dialog){
    if(c.dialog.kind!=='arrival'&&c.dialog.kind!=='call')return false;
    c.afterFlight=c.dialog;c.dialog=null;
 }
 c.focus=null;c.save=true;
 const f=crewSoundReceive(q,from,crewSoundBeacon(city),city?1:-1);
 crewSoundDock(from,city);
 const log=from.pod;
 f.landfall={at:q.t,home:log.departed===city,express:!!log.express,notes:log.notes,gold:log.gold,time:from.t,reward:log.reward||null};
 crewEvent(q,'landfall',crewLead(q),{city});
 return true;
}
