/* Skylark. One plane under the current courier. The world origin,
   view and landing surfaces are the same as the ones on foot. The
   centre of the hull replaces the courier's foot while seated. */
const CREW_WING_TOP=172;
const crewAirDeck=(q,x,z)=>Math.max(crewWaterline(q,x,z),q.field.floor(x,z));
function crewFlightBlock(q,a=crewLead(q)){
 const c=q.port||q.carbon||q.pleat;
 if(!c||c.dialog||c.reward||q.outcome||q.archive&&q.archive.mode!=='idle')return 'Finish the current journey';
 if(c.threat||a.stun||!a.hp||a.action||q.stag?.drop||q.stag?.dash||(q.people||q.roster).some(h=>h!==a&&h.stay))return 'Take off after the fight';
 if(q.planeReady>q.t)return 'Unfolding the wings';
 if(a.swim||a.climb||a.travel||!a.ground&&!a.glide)return 'Stand on dry ground or glide first';
 if(a.y>CREW_WING_TOP-2)return 'Glide below the cloud line';
 if(crewAirDeck(q,a.x,a.z)>a.y+.569)return 'Find open sky';
 const toe={x:a.x,y:a.y+1.181,z:a.z};
 if(q.field.clip(toe,{...toe,y:a.y+14.667},.48)<1)return 'Move clear of the roof';
 return '';
}
function crewAirArrival(book){
 // Launch at the saved position when possible. An indoor save keeps
 // its mark through the whole flight, even from the fallback pier.
 let q=crewPortBegin(book);
 if(q.port.dialog?.kind==='arrival'){
    q.port.afterFlight=q.port.dialog;q.port.dialog=null;
 }
 if(crewFlightBlock(q)){
    const meet=q.port.afterFlight;
    q=crewPortBegin(book,-1,true);
    q.port.afterFlight=meet;
 }
 crewFlightBegin(q);
 return q;
}
function crewFlightBegin(q){
 const c=q.port||q.carbon||q.pleat,a=crewLead(q);
 if(!c||q.plane||q.foldTrial)return false;
 const reason=crewFlightBlock(q,a);
 if(reason){crewDeny(q,a.slot,reason);return false;}
 if(q.ember)return crewKeeperRetire(q)&&crewFlightBegin(q);
 const air=a.glide,face=q.controls.yaw;
 if(q.stag?.on)crewDismount(q,a);
 if(q.stag)q.stag.fresh=true;
 const initial=Math.max(0,-Math.sin(face)*a.vx-Math.cos(face)*a.vz);
 q.plane={
    sky:crewCloudDeck(q),reflect:0,at:q.t,age:0,air,base:a.y,startX:a.x,startZ:a.z,yaw:face,pitch:0,bank:0,turn:0,
    speed:air?clamp(initial,13,25):0,climb:air?Math.max(1,a.vy):0,
    roll:0,side:1,dodge:0,lock:0,thrust:0,brake:0,silence:0,away:0,
    course:0,trim:0,ground:crewAirDeck(q,a.x,a.z),lift:0,braking:false,
    traveled:0,airflow:0,block:0,guard:0,trails:[],help:0,hurt:0,shot:0
 };
 // Drop any leftover projectiles and area spells once we have left
 // ground combat. A late arrow must never resume under a landing pilot.
 c.focus=null;c.save=true;q.relay=q.kite=null;
 q.spring=q.glider=null;
 q.rainward=q.weatherwire=null;
 if(q.stars)crewPips(q,crewOwner(q,q.stars),-3);
 q.stars=null;
 q.shots.length=q.effects.length=0;
 if(q.beasts)q.beasts.length=0;
 q.ninth=null;
 if(q.carbon){
    c.trace=crewTraceDesk();
    crewCannonTick(q,null);
 }
 a.action=null;a.aim=a.swim=a.ground=a.glide=false;
 a.yaw=face;a.flight=a.kx=a.kz=a.entry=a.sail=a.chain=a.stay=0;
 a.vx=a.vz=a.vy=0;a.deck=-1;a.fade=1;
 q.soft=q.focus=0;
 q.queue.length=0;
 crewEvent(q,'takeoff',a,{slot:a.slot,air});
 return true;
}
function crewWingRelay(q,from,a,timed){
 const f=q.plane;
 a.vx=(from.x-from.ox)*CREW_HZ;a.vy=f.climb;a.vz=(from.z-from.oz)*CREW_HZ;
 a.entry=a.stay=0;a.safety=53;a.flight=22;
 f.cast=q.t;f.shot=0;
 if(timed){
    f.sky.duet={from:crewRole(from),to:crewRole(a),end:q.t+202};
    q.assist=0;
 }
 crewEvent(q,'skyTag',a,{slot:a.slot,from:crewRole(from)});
}
function crewFlightOut(q,reason='glide'){
 const a=crewLead(q),f=q.plane;
 if(!f)return;
 const speed=Math.hypot(a.vx,a.vz);
 if(speed>18){a.vx*=18/speed;a.vz*=18/speed;}
 a.vy=clamp(a.vy*.39+3.184,1.27,8.431);
 a.kx=a.kz=0;a.ground=a.swim=false;a.glide=true;a.flight=26;a.sail=3;
 a.airDodge=false;a.action=null;a.safety=87;
 a.yaw=f.yaw;a.fade=1;q.controls.yaw=f.yaw;
 q.vigor=Math.max(72,q.vigor);
 q.queue.length=0;
 q.plane=null;q.planeReady=q.t+(reason==='glide'?156:517);
 q.glideExit={at:q.t,from:{x:a.x,y:a.y,z:a.z,yaw:f.yaw,pitch:f.pitch,bank:f.bank,vx:a.vx,vy:a.vy,vz:a.vz},reason};
 if(q.stag)q.stag.fresh=true;
 crewEvent(q,'skyExit',a,{slot:a.slot,reason});
 (q.carbon||q.port||q.pleat).save=true;
}


function crewPilotTick(q){
 const c=q.controls,k=CREW_KEY,f=q.plane;
 const slot=crewReadyTag(q);
 if(slot>=0)crewTag(q,slot);
 else if(q.queue.some(v=>v.key===k.handoff)&&crewHandoff(q))crewConsume(q,k.handoff);
 const a=crewLead(q);
 f.age++;
 for(const key of ['dodge','roll','guard','reflect','hurt','shot','silence'])if(f[key])f[key]--;
 if(!q.pod&&f.age>35&&crewConsume(q,k.fly)){
    crewFlightOut(q);return;
 }
 if(crewConsume(q,k.ride))q.airOrders=true;
 const held=c.held,s=f.sky;
 for(const k of ['recover','blink','watch','echo','heater','lance','orbit','moon','flare'])if(s[k])s[k]--;
 if(s.stats)s.stats.age=q.t-s.born;
 if(s.mission?.index)crewIndexMove(q,a,f,s.mission);
 if(s.mission?.ship)crewLibraryMove(q,f,s.mission);
 crewSkyPatrol(q,f,a);
 if(!f.dodge&&crewConsume(q,k.evade)){
    if(q.book?.air)q.book.air.rolls++;
    s.stats.rolls++;
    f.roll=80;f.dodge=193;f.side=Math.sign(c.x)||-f.side;
    crewEvent(q,'skyRoll',a,{slot:a.slot});
 }
 const rise=crewConsume(q,k.jump)||!!(held&k.jump),sink=crewConsume(q,k.heavy)||!!(held&k.heavy);
 f.brake=damp(f.brake,Math.max(0,-c.y),4.75,CREW_DT);
 const pull=Number(rise)-Number(sink);
 if((q.pod||f.runway||f.race?.aim||s.mission&&!s.mission.finish)&&crewConsume(q,k.lock)){
    f.lock=+!f.lock;
    crewEvent(q,'skyFollow',a,{lock:f.lock});
 }
 const other=!q.pod&&crewConsume(q,k.aim);
 const target=s.foes.length?crewWindTarget(q,a,f,other):null;
 const goal=f.runway||q.pod?.aim;
 const sticks=goal&&f.lock?crewTrimCourse(q,a,f,goal,c,pull):
    f.race?.aim&&f.lock?crewTrimCourse(q,a,f,f.race.aim,c,pull):
    f.lock&&s.mission?.index?crewIndexCourse(q,a,f,c,pull,target):
    f.lock&&target?crewAeroCourse(q,f,a,c,pull,target):
    f.lock&&s.mission?.ship?crewFlyCompany(q,f,a,c,pull):[c.x,c.y,pull];
 crewWingMove(q,a,f,...sticks);
 crewTrackFlight(q,f,a);
 crewRaceTick(q,f,a);
 if(q.pod)crewSoundTick(q,f,a);
 else crewAeroOrders(q,a,f,target);
 if(f.runway)crewSoundShore(q,a,f);
 if(s.zones.length)crewAirWeather(q,f,a);
 if(s.rounds.length)crewAirProjectiles(q,f,a);
 if(s.hull<=0){
    crewFlightOut(q,'repair');return;
 }
 crewNightTick(q,f,a);
 if(s.hull<=0){crewFlightOut(q,'repair');return;}
 if(!(q.t%3)){
    f.trails.push({x:a.x,y:a.y,z:a.z,yaw:f.yaw,pitch:f.pitch,bank:f.bank,t:q.t,roll:f.roll,side:f.side,open:f.open,clock:q.clock,climb:f.climb,brake:f.brake});
    if(f.trails.length>41)f.trails.shift();
 }
 if(q.stag){
    q.stag.fresh=true;q.stag.show=Math.max(0,q.stag.show-.041);
 }
}
function crewAirborne(q){
 const k=CREW_KEY;
 if(!q.plane&&(q.port||q.carbon||q.pleat)&&crewConsume(q,k.fly)){
    if(q.pleat)crewPleatLaunch(q);else crewFlightBegin(q);
 }
 if(!q.plane)return false;
 // The terrain advances in field.before. Continue patrols below
 // us without drawing a whole district into a low pass.
 for(const o of q.foes)crewFoeStep(q,o);
 crewPilotTick(q);
 if(q.pod){
    if(q.pod.landing)crewPleatArrive(q);
    return true;
 }
 crewStampsTick(q);
 q.field.paper?.follow?.(q,crewLead(q));
 if(!(q.t%563))(q.port||q.carbon).save=true;
 if(q.onSample)q.onSample(q);
 return true;
}
