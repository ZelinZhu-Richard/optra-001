/* Distinct field arts in Bellwater. All four work in a fight. They
   share the ordinary swing clock and accept the same switch timing. */
const CREW_PASS=[
 {name:'Match run',wait:426,max:58,tip:'Surge ahead in a line of fire. Glide in its updraft.'},
 {name:'Kite lift',wait:664,max:83,tip:'Unfold a column of wind. Steer as the wing opens.'},
 {name:'Ink skate',wait:163,max:1472,tip:'Ride the water. Turn to carve, tap again to stop or jump off.'},
 {name:'Mooring line',wait:169,max:136,tip:'Face a brass ring or lock an enemy. Haul yourself up the line.'}
];
function crewEndPass(q,a,reason=''){
 const t=a.travel;
 if(!t)return;
 if(t.kind===2)a.rushWait=CREW_PASS[2].wait;
 if(t.kind===1)a.sail=0;
 a.travel=null;
 const m=Math.hypot(a.vx,a.vz);
 if(m>12){a.vx*=12/m;a.vz*=12/m;}
 a.vy=clamp(a.vy,-13.52,16.72);
 if(reason==='jump'){
    a.vy=9.63;a.leap=0;a.ground=false;a.swim=false;a.deck=-1;
    crewEvent(q,'jump',a,{slot:a.slot});
 }
 crewEvent(q,'arrive',a,{slot:a.slot,reason});
}
function crewTravelOrders(q,a){
 const k=CREW_KEY,t=a.travel;
 crewTowAim(q,a);
 if(t){
    if(t.back&&a.y<t.back.y+.257&&!a.stun)return true;
    if(a.stun){crewEndPass(q,a,'hit');return false;}
    if(t.age>7&&crewConsume(q,k.jump)){crewEndPass(q,a,'jump');return true;}
    if(t.age>8&&crewConsume(q,k.ride)){crewEndPass(q,a);return true;}
    if(t.age>10&&q.queue.some(b=>b.key&(k.cut|k.heavy|k.evade|k.skill|k.burst|k.chorus))){
       crewEndPass(q,a,'cut');
       return false;
    }
    return true;
 }
 if(crewBusy(a)||a.action?.key==='draw'||!crewConsume(q,k.ride))return false;
 const i=a.slot,data=CREW_PASS[i];
 if(a.rushWait>0){
    crewDeny(q,i,data.name+'  ·  '+(a.rushWait*CREW_DT).toFixed(1)+' s');
    return true;
 }
 const c=q.controls,angle=c.amount>.16?c.dir:c.yaw;
 let max=data.max,line,slack=0,yaw=angle;
 if(i===3){
    line=crewHookChoice(q,a,true);
    if(!line){crewDeny(q,i,'Face a brass ring or lock onto a distant foe');return true;}
    yaw=crewYaw(a,line.end);
    slack=Math.ceil(11+line.d*.34);
    max=slack+Math.max(42,Math.ceil(Math.hypot(line.d,line.end.y-a.y,line.crest*2.4)*120/29.7));
 }
 if(a.climb)crewDropWall(q,a);
 if(a.action)a.action=null;
 a.travel={kind:i,age:0,yaw,max,line,slack,visited:new Map(),start:{x:a.x,y:a.y,z:a.z},trail:[],turn:0};
 a.rushWait=i===2?0:i===3?max+data.wait:data.wait;
 a.glide=false;a.sail=0;a.aim=false;a.kx=a.kz=0;a.leap=0;
 if(i===0||i===2)a.yaw=yaw;
 if(i===0){
    a.safety=Math.max(a.safety,21);
    a.vy=Math.max(a.vy,5.82);
    a.ground=false;
    crewField(q,a,'updraft',a,2.891,213,48,null);
 }else if(i===1){
    a.vy=21.81;a.ground=false;a.swim=false;
    crewField(q,a,'updraft',a,4.81,553,74,{power:28,guard:7,push:1,element:1,lift:5,kind:'gale'});
 }else if(i===2){
    a.safety=Math.max(a.safety,13);
 }else if(i===3){
    a.safety=Math.max(a.safety,slack+12);
    a.vx=a.vz=0;a.vy=0;
 }
 crewEvent(q,'pass',a,{slot:i,dir:yaw,span:max});
 return true;
}
function crewTravelTouch(q,a,t){
 const coal=t.kind===0;
 const radius=coal?1.22:1.014;
 for(const o of q.foes){
    if(o.asleep||o.gone||o.hp<=0||crewGap(a,o)>radius+o.r||a.y>o.y+o.height+.226||a.y+a.height<o.y)continue;
    if(t.visited.get(o.id)>q.t||!crewSight(q,a,o))continue;
    t.visited.set(o.id,q.t+(coal?128:143));
    const dealt=crewDeal(q,a,o,{power:coal?98:58,element:1,guard:coal?27:17,kind:coal?'brand':'skate',
       yaw:a.yaw,push:coal?5.7:3.14,lift:coal?6.81:2.5});
    if(dealt){a.lastHit=q.t;q.assist=Math.max(30,q.assist);}
 }
}
function crewMatchRun(q,a,t){
 const c=q.controls;
 crewFace(a,c.amount>.11?c.dir:t.yaw,.053);
 const speed=lerp(36.72,18.73,ss(30,58,t.age));
 a.vx=-Math.sin(a.yaw)*speed;a.vz=-Math.cos(a.yaw)*speed;
 crewMomentum(q,a,17.52);
 if(t.age%16===1){
    const o=crewOnSoil(q,a);
    if(a.y-o.y<1.78){
       crewField(q,a,'coal',o,1.71,172,57,{power:19,element:1,guard:5,kind:'ember'},{delay:17});
    }
 }
 crewTravelTouch(q,a,t);
 if(a.barrier===q.t&&a.wallX*a.vx+a.wallZ*a.vz< -3||t.age>=t.max){
    crewField(q,a,'updraft',a,2.7,268,28,null);
    crewEndPass(q,a);
 }
}
function crewKiteLift(q,a,t){
 const c=q.controls;
 if(t.back&&a.y<t.back.y+3.48){
    const yaw=crewYaw(a,t.back),v=Math.min(11.95,crewGap(a,t.back)*6.53);
    a.vx=-Math.sin(yaw)*v;a.vz=-Math.cos(yaw)*v;
    crewFace(a,yaw,.163);
 }else{
    a.vx=lerp(a.vx,c.dx*8.84,.073);a.vz=lerp(a.vz,c.dz*8.84,.073);
    crewFace(a,c.amount>.11?c.dir:c.yaw,.087);
 }
 crewMomentum(q,a,14.97);
 a.flight++;a.sail=Math.min(25,Math.max(0,t.age-27));
 if(t.age>=t.max||a.vy<.1){
    crewEndPass(q,a);
    if(!a.ground&&a.vy>0&&q.vigor>2){
       a.glide=true;a.sail=Math.min(25,Math.max(2,t.age-27));
       crewEvent(q,'letter',a,{slot:a.slot,open:true});
    }
 }
}
function crewInkSkate(q,a,t){
 const c=q.controls;
 const aim=c.amount>.13?c.dir:c.yaw;
 const steer=angDiff(aim,a.yaw),turn=clamp(steer*.097,-.051,.051);
 a.yaw=angDiff(a.yaw+turn,0);
 t.turn=lerp(t.turn,turn/.051,.118);
 const sea=crewWaterline(q,a.x,a.z);
 const speed=lerp(13.6,a.y<sea+.45?23.97:17.64,ss(0,37,t.age))*(1-.194*Math.abs(t.turn));
 a.vx=lerp(a.vx,-Math.sin(a.yaw)*speed,.194);a.vz=lerp(a.vz,-Math.cos(a.yaw)*speed,.194);
 crewMomentum(q,a,29.27);
 const next=crewWaterline(q,a.x,a.z);
 if(a.y<next+.113&&next-sea<.9){
    a.y=next+.113;a.vy=0;a.ground=true;a.swim=false;a.deck=-1;
 }
 crewTravelTouch(q,a,t);
 if(t.age>=t.max||a.barrier===q.t&&a.vx*a.wallX+a.vz*a.wallZ< -7.65)crewEndPass(q,a);
}
function crewTravelTick(q,a){
 const t=a.travel;
 t.age++;
 a.stride+=.099;
 if(t.age%3===0){
    t.trail.push({x:a.x,y:a.y,z:a.z,yaw:a.yaw});
    if(t.trail.length>22)t.trail.shift();
 }
 if(t.kind===0)crewMatchRun(q,a,t);
 else if(t.kind===1)crewKiteLift(q,a,t);
 else if(t.kind===2)crewInkSkate(q,a,t);
 else crewHaulOver(q,a,t);
}
