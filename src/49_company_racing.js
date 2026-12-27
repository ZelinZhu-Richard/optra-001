/* Wind slalom. No timeout and no collision with the hoops. A missed
   hoop remains open. Every choice of route starts at its first gate. */
function crewRoadSelect(q,id,guide=true){
 const f=q.plane,route=CREW_AIRWAYS[id];
 if(!f||q.pod||route&&route.city!==!!q.port)return false;
 f.runway=null;
 if(f.sky?.mission||route){f.sky=crewCloudDeck(q);f.reflect=f.guard=f.hurt=f.shot=0;}
 if(!route){f.race=null;f.lock=0;return true;}
 const row=q.book.air.roads[id];
 const marks=crewWaypoints(id);
 f.race={id,marks,at:q.t,lap:-1,gate:0,aim:marks[0],seals:marks.filter(m=>m.roll).length,twists:0,centres:0,
    splits:[],poses:[],reel:q.book.air.show?crewWingDecode(row.strip,row.best):null,old:row.best,record:0,
    delta:0,boost:0,passed:null,assist:0,place:0,miss:0,done:0};
 f.lock=guide?1:0;
 crewEvent(q,'course',crewLead(q),{course:id,guide});
 return true;
}
function crewWayDot(p,g){
 return (p.x-g.x)*g.normal.x+(p.y-g.y)*g.normal.y+(p.z-g.z)*g.normal.z;
}
function crewCrossHoop(a,g){
 const now=crewWayDot(a,g);
 const prev=(a.ox-g.x)*g.normal.x+(a.oy-g.y)*g.normal.y+(a.oz-g.z)*g.normal.z;
 if(prev*now>0&&Math.abs(now)>.806)return Infinity;
 const u=prev===now?1:sat(prev/(prev-now));
 const dx=lerp(a.ox,a.x,u)-g.x,dy=lerp(a.oy,a.y,u)-g.y,dz=lerp(a.oz,a.z,u)-g.z;
 const d=Math.hypot(dx,dy,dz);
 if(prev*now>0&&d>g.r*.87)return Infinity;
 return d;
}
function crewFinishRace(q,f,r){
 const route=CREW_AIRWAYS[r.id],a=crewLead(q),log=q.book.air,b=log.roads[r.id];
 const elapsed=q.t-r.lap;
 const fast=!b.best||elapsed<b.best;
 const flags=1|(elapsed<=route.pace*120?2:0)|(r.twists===r.seals?4:0);
 const paint=crewLiveryMask(q.book.air);
 const earned=flags&~b.flags;
 b.flags|=flags;b.clears++;b.centres=Math.max(b.centres,r.centres);
 if(fast){
    b.splits=r.splits.slice();
    b.best=elapsed;b.role=crewRole(a);
    if(elapsed%CREW_SKY_FRAME&&elapsed<=CREW_SKY_REEL)r.poses.push(crewFlightFrame(q));
    b.strip=elapsed<=CREW_SKY_REEL?crewWingEncode(r.poses):'';
 }
 r.flags=flags;r.earned=earned;r.done=q.t;r.record=fast;r.aim=null;
 r.poses.length=0;r.reel=null;
 f.lock=0;
 (q.port||q.carbon).save=true;
 crewPower(q,24+8*crewCount(flags));
 for(const h of q.heroes)crewEnergy(h,27);
 crewEvent(q,'finishLine',a,{time:elapsed,flags,fast,course:r.id});
 crewLiveryEarn(q,paint);
}
function crewRaceTick(q,f,a){
 const r=f.race;
 if(!r||r.done)return;
 if(r.boost)r.boost--;
 const g=r.aim;
 if(f.lock)r.assist++;
 const elapsed=q.t-r.lap;
 if(r.lap>=0&&elapsed<=CREW_SKY_REEL&&!(elapsed%CREW_SKY_FRAME))r.poses.push(crewFlightFrame(q));
 const d=crewCrossHoop(a,g);
 if(d>g.r+.632){
    if(d<g.r+12&&(!r.miss||q.t-r.miss>217)){
       r.miss=q.t;
       crewEvent(q,'missHoop',a,{course:r.id});
    }
    return;
 }
 if(!r.gate){r.lap=q.t;r.poses.push(crewFlightFrame(q));}
 r.splits.push(q.t-r.lap);
 r.delta=r.old?q.t-r.lap-q.book.air.roads[r.id].splits[r.gate]:0;
 const bull=d<g.r*.38,twist=!!(f.roll&&g.roll);
 if(bull)r.centres++;
 if(twist)r.twists++;
 r.passed={g,at:q.t,twist,bull};
 r.boost=twist?173:bull?119:63;
 crewEvent(q,'hoop',g,{gate:r.gate,bull,twist,course:r.id});
 r.aim=r.marks[++r.gate];
 if(!r.aim)crewFinishRace(q,f,r);
}
/* Trim for a moving point in crosswind. The pilot can override either
   axis. This controller uses the same bank and elevator as manual play,
   including the wait to reverse a steep climb. */
function crewTrimCourse(q,a,f,g,c,pull){
 const d=crewGap(a,g);
 const cf=Math.cos(f.yaw),sf=Math.sin(f.yaw);
 const speed=Math.max(12,f.speed);
 const wx=(q.climate.windX||0)*.48,wz=(q.climate.windZ||0)*.48;
 const wind=clamp((wx*cf-wz*sf)/speed,-.219,.219);
 const delta=angDiff(crewYaw(a,g)+wind,f.yaw);
 const seek=delta-f.turn*.157;
 const climb=(g.y-a.y-f.climb*.231)/Math.max(.385,d/speed-.154);
 const turn=-clamp(seek*2.654,-1,1);
 const tight=ss(.358,1.474,Math.abs(delta));
 const push=.36-1.37*tight;
 const offset=clamp(climb/17.571,-1,1);
 return [Math.abs(c.x)>.114?c.x:turn,Math.abs(c.y)>.114?c.y:push,pull||offset];
}
function crewTrackFlight(q,f,a){
 const book=q.book?.air;
 if(!book)return;
 const meters=Math.floor(f.traveled);
 book.distance+=meters-(f.meters||0);
 if(!q.pod)book.visits|=q.port?1:2;
 book.pilots|=1<<crewRole(a);
 f.meters=meters;
}
