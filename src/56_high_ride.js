/* Never accept position from a ride as authority. Reconstruct the
   point on the seam from the elapsed time, lean and stroke, then
   compare it to the saved boots. A bad flight leaves the book alone. */
function nightCopy(v,p,log){
 const u=v.ride;
 if(!log.mora?.invited||v.game||p.state!=='air'||typeof u.back!=='boolean'||
    v.here!==(u.back?4:0)||u.back&&!log.supper?.visited||
    !solarInt(u.tick,0,nightSpan-1)||!solarWithin(u.x,-3.34,3.34)||!solarWithin(u.z,-3.34,3.34)||
    Math.hypot(u.x,u.z)>(u.back?3.332:3.173)||!solarWithin(u.lane,-8.17,8.17)||
    !solarWithin(u.turn,-11.93,11.93)||!solarInt(u.beat,-1,u.tick)||
    !solarInt(u.caught,0,solarAll)||!solarInt(u.perfect,0,solarAll)||
    u.caught&~log.supper?.stars||u.perfect&~u.caught)return {};
 const {back,tick,lane,turn,beat,caught,perfect,x,z}=u;
 const r={back,tick,lane,turn,beat,caught,perfect,x,z,...nightBow()};
 if(!solarInt(u.sent,0,15)||!solarInt(u.whitePost,0,15)||u.sent&~log.supper.post||
    u.whitePost&~u.sent||u.whitePost&~log.supper.white||!solarInt(u.flash,0,162)||
    !solarInt(u.last,-1,3)||u.flash&&u.last<0||!solarWithin(u.kick,0,.276)||
    (!r.back||!log.supper.home)&&(u.sent||u.shot||u.flash||u.kick||u.last!==-1)||
    nightLamps.some(a=>r.tick<a.begin&&(u.sent&1<<a.i||u.last===a.i)))return {};
 for(const k of ['sent','whitePost','last','flash','kick'])r[k]=u[k];
 if(u.shot){
    const a=nightLamps[u.stamp],b=solarBoltCopy(u.shot);
    if(!solarInt(u.stamp,0,3)||!a||!b||b.id!==1||b.target!==-1||b.hit||b.used||b.taken||
       b.beat||b.inside||b.tip===b.span&&b.age-b.span>.221)return {};
    const sent=tick-Math.round(b.age*120);
    if(!solarInt(sent,a.begin,a.end)||distanceTo(nightLine(nightSpan-sent),b)>10.13)return {};
    if(!b.blocked&&distanceTo(solarArc(b,b.span),nightLamp(a,sent+120*b.span))>3.82)return {};
    r.shot=b;r.stamp=a.i;
 }else if(u.stamp!==-1)return {};
 if(supperStars.some(a=>nightUntil(r,a)>0&&caught&1<<a.i)||
    beat>=0&&nightBank(beat)<=.2||distanceTo(nightSeat(r),p)>.029)return {};
 const feet=solarFeet(v.feet);
 if(!feet)return {};
 return {high:{...highNew(),here:v.here,feet,ride:r}};
}
function supperCopy(v,p,log){
 const feet=solarFeet(v.feet),book=log.supper;
 if(!feet||!book?.visited||!log.mora?.invited||v.game||p.state!=='ground'||
    !bySupper(p,.11)||!solarInt(v.knock,0,3)||!solarInt(v.wait,0,456)||!solarInt(v.film,0,1141)||
    !solarInt(v.age,0,120*86400)||!solarInt(v.notice,0,340)||!!v.knock!==!!v.wait||
    v.knock&&(book.open||horiz(p,supperDoor)>3.61||v.knock===3&&v.wait>118)||
    !solarInt(v.page,-1,(v.secret?supperSecret:supperWords).length-1)||
    v.secret&&(!book.home||!supperGold(log))||v.film&&(!book.home||v.page!==-1)||
    (v.page>=0||v.film)&&(!book.open||horiz(p,supperSeat)>5.02||p.x<supper.x+8.21))return {};
 const {knock,wait,film,age,notice,page}=v;
 return {high:{...highNew(),here:4,feet,knock,wait,film,age,notice,page,secret:v.secret===true}};
}
function restoreNight(h,s){
 const p=s.P,q=nightSeat(h.ride);
 if(nearSurface(q.x,q.y+.561,q.z,.288))return;
 const {feet,...runtime}=h;
 Object.assign(P,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,state:'air',vx:p.vx,vy:p.vy,vz:p.vz,dive:0,flare:0},feet);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT;
 solarClear();trip.high=runtime;
}
