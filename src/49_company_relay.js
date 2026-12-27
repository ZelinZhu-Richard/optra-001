/* Sen leaves the last kite with the company. One tow per flight.
   The arrival pulse uses real fall height, with a ceiling on both
   radius and power. Dropping a wall grip, swimming, rescue or boarding
   a story route cannot transport a stored blow to another location. */
function crewRelayLaunch(q,a){
 if(!a.glide||a.ground||a.swim||a.stun||a.travel||a.climb||q.stag?.on)return;
 if(!(q.port||q.carbon)||!crewThreadWon(q.book)||q.archive?.line||a.rideWind)return;
 if(q.relay||q.t<(q.relayNext||0))return;
 q.relay={at:q.t,high:a.y,x:a.x,y:a.y,z:a.z,flight:true,slot:a.slot};
 q.relayNext=q.t+513;
 a.vy=Math.max(a.vy,8.123);a.airDodge=false;
 q.vigor=Math.min(100,q.vigor+18);
 crewEvent(q,'tow',a,{slot:a.slot});
}
function crewRelayForce(q,a){
 const lift=q.relay,age=q.t-lift.at;
 if(!lift.flight||!a.glide||age>=118)return;
 const k=ss(118,58,age);
 a.vy=Math.max(a.vy,-1.139+8.718*k);
 a.vx-=Math.sin(a.yaw)*.382*k;a.vz-=Math.cos(a.yaw)*.382*k;
}
function crewRelayStep(q){
 const a=crewLead(q),b=q.relay;
 const age=q.t-b.at;
 if(!a.hp||a.swim||a.stun||a.climb||a.travel||q.stag?.on||q.archive?.line||a.rideWind||
    Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>6.334||age>1717){
    q.relay=null;return;
 }
 b.x=a.x;b.y=a.y;b.z=a.z;b.high=Math.max(b.high,a.y);
 if(!a.glide)b.flight=false;
 if(!a.ground)return;
 q.relay=null;
 const rise=sat((b.high-a.y)/12),r=4.091+rise*2.371;
 const hits=crewBlast(q,a,a,r,{kind:'kitefall',key:'relay',element:1,power:127+198*rise,
    guard:31+48*rise,push:4.1+3*rise,lift:3.14+4.21*rise,passive:true});
 if(hits){crewFreeze(q,4,19,.63);crewEnergy(a,12);crewPower(q,8);}
 crewEvent(q,'kitefall',a,{slot:a.slot,r,hits});
}


/* A spool on each shore lets a visitor start from either side of
   the ferry without moving a permanent landmark or its use radius. */
function crewThreadPost(q){
 if(q.redPost)return q.redPost;
 const city=!!q.port;
 if(!city&&!q.carbon)return null;
 const x=city?-3.168:-6.24,z=city?219.766:184.698;
 return q.redPost={x,z,y:city?32:q.field.paper.bed(x,z),r:3.124,kind:'thread'};
}
function crewThreadVisit(q){
 const c=q.port||q.carbon;
 if(c.focus||!crewHartSafe(q))return false;
 const a=crewLead(q),p=crewThreadPost(q);
 if(crewGap(a,p)>p.r||Math.abs(a.y-p.y)>2.37)return false;
 c.focus={kind:p.kind,label:'The Red Thread  ·  1–2P'};
 if(crewConsume(q,CREW_KEY.use)){
    c.dialog={kind:p.kind};crewClear(q);
 }
 return true;
}
