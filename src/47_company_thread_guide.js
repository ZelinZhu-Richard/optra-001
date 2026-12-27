/* The solo courier only issues ordinary movement and button samples.
   They see the same committed attacks and moving shots as the player.
   Stick to one side of a target until a route around it is complete,
   rather than doubling back when the other end takes a small step. */
function crewThreadWarning(q,b){
 for(const o of q.foes){
    const p=o.plan;
    if(!p||!o.hp||p.spent||p.both&2||p.form==='arrows'||p.form==='support'||p.age>p.wind+2)continue;
    const left=p.wind-p.age;
    if(left>26||!crewGate(p,b,0,b.r+.186))continue;
    return {o,left,low:p.low,dx:b.x-o.x,dz:b.z-o.z};
 }
 for(const shot of q.shots){
    if(!shot.foe||shot.dead||shot.age<5)continue;
    const x=shot.x-b.x,z=shot.z-b.z,d=shot.r+b.r;
    const dx=Math.sin(shot.yaw),dz=Math.cos(shot.yaw);
    const line=dx*x+dz*z,side=dz*x-dx*z;
    if(Math.abs(side)>d+.147||line<0||line>shot.speed*.214+d)continue;
    return {o:shot,dx:dz,dz:-dx,left:(line-d)*120/shot.speed};
 }
 return null;
}
function crewThreadPath(q,b,a,o){
 const t=q.thread,m=t.assist;
 const x=b.x-o.x,z=b.z-o.z,near=Math.max(.01,Math.hypot(x,z));
 const flank=Math.atan2(o.x-a.x,o.z-a.z);
 const theta=Math.atan2(x,z);
 const aim=angDiff(flank,theta);
 // Select a tangent to reach the opposite side without pushing the
 // other courier into the enemy. Allow a ranged partner more room.
 if(m.foe!==o.id||!m.circle){
    m.foe=o.id;m.circle=aim>=0?1:-1;
 }
 if(Math.abs(aim)<1.7)m.circle=0;
 const turn=m.circle?.962*m.circle:clamp(aim,-1.029,1.029);
 const ranged=crewRanged(b);
 const r=o.r+(ranged?4.629:1.064);
 const radius=Math.abs(aim)>1.067?Math.min(near+.811,Math.max(r,o.r+2.01)):r;
 const tx=o.x+radius*Math.sin(theta+turn),tz=o.z+radius*Math.cos(theta+turn);
 return {x:tx,z:tz,d:near,far:Math.abs(aim)>.56};
}
function crewThreadGuide(q){
 const t=q.thread,m=t.assist;
 const b=crewLead(q),a=crewThreadPlayer(q,0),k=CREW_KEY;
 if(t.cross||!b.hp||q.outcome)return {};
 if(m.think===q.t)return m.repeat;
 m.think=q.t;
 const o=crewThreadTarget(q);
 let yaw=o?crewYaw(b,o):a.yaw;
 let tap=0,held=0;
 const steer=(x,z)=>{
    const dx=x-b.x,dz=z-b.z,mag=Math.hypot(dx,dz);
    const w=mag<.341?0:1/Math.max(1.22,mag);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const stick={x:(dx*c-dz*s)*w,y:(-dx*s-dz*c)*w,held,yaw};
    m.repeat=stick;return {...stick,tap};
 };
 if(!a.hp||t.unpick){
    if(crewGap(a,b)>7&&b.ground&&!crewBusy(b)&&crewDodgeAvailable(b)&&q.vigor>45)tap|=k.evade;
    return steer(a.x,a.z);
 }
 const storm=crewThreadWarnStorm(q,b);
 if(storm&&!b.stun){
    if(storm.low&&storm.left>12&&b.ground&&!crewBusy(b))tap=k.jump;
    else if(storm.left<11&&crewDodgeAvailable(b)&&q.vigor>=22){
       tap=k.evade;
       return steer(b.x+storm.dz,b.z-storm.dx);
    }
    if(tap)return steer(b.x,b.z);
 }
 if(!o||o.sail)return steer(a.x+(a.x>0?-2.733:2.733),a.z+.213);
 q.focus=o.id;
 const p=crewThreadPath(q,b,a,o);
 const alarm=crewThreadWarning(q,b);
 if(alarm&&!b.stun){
    if(alarm.low&&alarm.left>12&&b.ground&&!crewBusy(b))tap=k.jump;
    else if(alarm.left<12&&alarm.left>=1&&crewDodgeAvailable(b)&&q.vigor>=22){
       tap=k.evade;
       return steer(b.x+alarm.dz,b.z-alarm.dx);
    }
 }
 const other=q.heroes[crewThreadMate(q,b.slot)],near=p.d-o.r;
 const inRange=near<(crewRanged(b)?21:2.042);
 const cast=crewFormOf(b)?.cinema&&crewBusy(b);
 const live=q.t-b.lastHit;
 const calling=b.hp<b.max*.28&&other.hp>other.max*.47;
 const opening=q.t>=106&&(!t.tutor||q.t>=250||t.spark[0]);
 if(!tap&&!cast&&!b.stun&&opening){
    if(!q.tagCool&&!other.stay&&!other.entry&&other.hp>0&&
       (calling||q.t>(m.passAt??838)&&!(q.signs>>other.slot&1))){
       tap=CREW_TAGS[other.slot];m.passAt=q.t+714;
    }else if(!q.tagCool&&live<25&&q.t>(m.pairAt??374)&&!q.reserve[b.slot].stay&&
       !q.reserve[b.slot].entry&&q.t-b.entry>38){
       tap=k.handoff;m.pairAt=q.t+677;
    }else if(!crewBusy(b)&&inRange&&(!p.far||!t.spark[1]&&crewRanged(b))){
       if(b.energy>=100&&!b.burstWait&&near<8.66&&(!o.spool||o.open))tap=k.burst;
       else if(!b.skill&&near<8.9)tap=k.skill;
       else held=k.cut;
    }
 }
 return steer(p.x,p.z);
}
