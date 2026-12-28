// Only the earned pin can call Mora. Neither a journal target nor a
// saved path may supply the player's position or a new landing point.
function roamCopy(v,p,log){
 const u=v.roam,feet=solarFeet(v.feet);
 if(!log.mora?.invited||log.supper?.post!==15||!feet||v.ride||v.game||v.here!==-1||
    p.state!=='air'||p.y<-.42||p.y>moraSky+4||Math.hypot(p.x,p.z)>moraBorder+.003||
    !solarInt(u.tick,0,1e9)||!solarInt(u.beat,-1,u.tick)||!solarWithin(u.turn,-11.93,11.93)||
    !solarInt(u.leg,0,4)||!solarInt(u.port,-1,moraPencil)||!!u.leg!==(u.port!==-1)||
    !solarWithin(u.tilt,-1.574,1.574)||!solarInt(u.warn,0,218)||!solarWithin(u.low,0,1))return {};
 const {tick,beat,turn,leg,port,tilt,warn,low}=u;
 const roam={tick,beat,turn,leg,port,tilt,warn,low};
 if(u.pearl===true&&log.nacre?.wins&&beat>=137&&tick-beat<238&&!leg)roam.pearl=true;
 if(moraWatching(u)){
    if(leg===3||!moraValidPoint(u.watch)||leg===4&&horiz(p,moraCircle(u.watch))>34.42)return {};
    roam.watch={x:u.watch.x,z:u.watch.z};
 }else if(leg===4||u.watch||leg===3&&horiz(p,moraBerth(moraPorts()[port]))>2.131)return {};
 if(leg===2&&p.y<moraSky-5)return {};
 if(u.nacre){
    if(leg!==4||roam.watch.x!==nacreSite.x||roam.watch.z!==nacreSite.z)return {};
    roam.nacre=nacreCopy(u.nacre,p,log.nacre);
    if(!roam.nacre)return {};
 }
 return {high:{...highNew(),feet,roam}};
}
function restoreRoam(h,s){
 const p=s.P;
 if(!moraEarned()||p.y<groundAt(p.x,p.z)-.034||p.y<waterAt(p.x,p.z)-.487||
    nearSurface(p.x,p.y+P.r,p.z,P.r*.75)||nearSurface(p.x,p.y+1.193,p.z,.258)||
    enclosedByHome(p.x,p.y,p.z))return;
 const {feet,...runtime}=h;
 Object.assign(P,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,state:'air',vx:p.vx,vy:p.vy,vz:p.vz,dive:0,flare:0},feet);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT;
 solarClear();trip.high=runtime;
}
