/* Lead a world-space projectile on a flapping surface. A straight
   arrow only inherits deck velocity at release. In particular it
   does not teleport up when a distant wing rises through its path. */
function crewAlbaDrift(q,a){
 const w=q.alba,r=a.feather;
 if(r&&(r.t===q.t||r.t<q.t&&!a.ground&&q.t-r.t<166)){
    return {x:r.dx,y:a.ground?r.dy:0,z:r.dz};
 }
 // A partner who left the stage can still fire a delayed volley.
 return {x:w.pose.x-w.last.x,y:w.pose.y-w.last.y,z:w.pose.z-w.last.z};
}
function crewAlbaIntercept(q,target,p,speed,drift,assist=0){
 const w=q.alba,goal=w.sight||(w.sight={});
 const height=(target.height||0)*.51;
 const r=target.feather;
 const attached=target.ground&&r?.t===q.t;
 let x,z,clearance;
 if(attached){
    x=r.x;z=r.z;
    if(assist&&(target.vx||target.vz)){
       const loc=crewAlbaUnder(w.pose,target.x+target.vx*assist,target.z+target.vz*assist,w.mark);
       x=loc.x;z=loc.z;
    }
    clearance=height+(target.iro?.height||0);
 }else{
    const loc=crewAlbaUnder(w.pose,target.x,target.z,w.mark);
    if(loc.edge< -1||target.y-loc.y>7||target.y-loc.y< -1)return null;
    x=loc.x;z=loc.z;clearance=height+target.y-loc.y+clamp((target.vy||0)*assist,-1,1);
 }
 const future=w.forecast||(w.forecast=crewAlbaFrame());
 const step=speed*CREW_DT;
 // Solve |seat(t) - origin - launchWind*t| = muzzleSpeed*t.
 // Crew arrows move once on the firing tick. The target has
 // already moved this tick, hence the one-tick offset.
 const remaining=t=>{
    const pose=t<=1?w.pose:crewAlbaPose(future,w.t+t-1,w.bank);
    crewAlbaPoint(pose,x,z,clearance,goal);
    goal.x-=drift.x*t;goal.y-=drift.y*t;goal.z-=drift.z*t;
    return Math.hypot(goal.x-p.x,goal.y-p.y,goal.z-p.z)-step*t;
 };
 let lo=0,d=remaining(0);
 let hi=clamp(d/step,1,315),err=remaining(hi);
 // On an upstroke the loose end can be faster than an arrow.
 // Expand until an interception is bracketed. If the target is
 // receding too quickly, let the arrow miss in its direction.
 for(let j=0;err>0&&hi<315&&j<8;j++){
    if(err<.013)return goal;
    lo=hi;d=err;hi=Math.min(315,hi+Math.max(5,1.12*err/step));
    err=remaining(hi);
 }
 if(err>0){remaining(Math.min(24,crewGap(p,target)/step));return goal;}
 for(let j=0;j<9&&err<-.013;j++){
    const t=lerp(lo,hi,clamp(d/(d-err),.112,.888));
    const e=remaining(t);
    if(Math.abs(e)<.013)return goal;
    if(e>0){lo=t;d=e;}
    else{hi=t;err=e;}
 }
 return goal;
}
function crewAlbaArrowWall(q,b){
 const w=q.alba,r=b.r*.32;
 const a={x:b.ox,y:b.oy,z:b.oz};
 if(b.y<crewWaterline(q,b.x,b.z)-.12||w.field.clip(a,b,r)<1)return true;
 const old=b.born===q.t?w.pose:w.last;
 return !!crewAlbaSweep(old,w.pose,a,b,r,false,1,w.ray);
}

/* On Alba, a courier bends a long shot over the predicted rise of
   the intervening creases. Solve for the least extra loft that
   clears those stations. Keep testing the actual flight against
   both wing poses so a new gust can still knock an arrow down. */
function crewAlbaLoft(q,b,lead){
 const w=q.alba,d=b.drift,speed=b.speed*CREW_DT;
 const distance=Math.hypot(lead.x-b.x,lead.y-b.y,lead.z-b.z);
 if(distance<4.16)return;
 const span=distance/speed;
 const limit=Math.min(6.7,distance*.251);
 let loft=Math.min(1.37,2.57*(span*CREW_DT)**2);
 for(let j=1;j<8;j++){
    const k=j/8,t=span*k;
    const p=crewAlbaPose(w.forecast,w.t+Math.max(0,t-1),w.bank);
    const x=lerp(b.x,lead.x,k)+d.x*t,z=lerp(b.z,lead.z,k)+d.z*t;
    const u=crewAlbaUnder(p,x,z,w.mark);
    if(u.edge<-.05)continue;
    const clearance=u.y+.358+b.r*.36-lerp(b.y,lead.y,k)-d.y*t;
    loft=Math.max(loft,clearance/(4*k*(1-k)));
 }
 b.loft={span,peak:Math.min(loft,limit),lift:0,at:{}};
}
function crewAlbaStraight(b){
 const a=b.loft.at;
 a.x=b.x;a.z=b.z;a.y=b.y-b.loft.lift;
 return a;
}
function crewAlbaArc(b){
 const s=b.loft,t=(b.age+1)/s.span;
 const next=4*s.peak*t*(1-t);
 b.y+=next-s.lift;s.lift=next;
}
