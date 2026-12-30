/* Side by Side. Use the very same hands, hair, outfits, foot planting
   and wing rigs as a player switch. Borrow only genuinely empty seats.
   Close the aperture before reusing a seat for play or a close-up. */
function crewOutingBetween(m,q,tick){
 const p=m.person,b=m.before;
 if(b?.id!==p||tick>=3)return p;
 const k=clamp(tick/3,0,1);
 const x=lerp(b.x,p.x,k),z=lerp(b.z,p.z,k);
 let y=lerp(b.y,p.y,k);
 if(!p.glide){
    const floor=crewOutingSafe(q.field,p,x,z,y+.155);
    if(floor==null||Math.abs(floor-y)>.166)return p;
    y=floor;
 }
 return {...p,x,y,z,yaw:b.yaw+angDiff(p.yaw,b.yaw)*k,stride:lerp(b.stride,p.stride,k)};
}
function crewOutingShow(v,q){
 if(!q.carbon||q.plane||q.alba||q.foldTrial||q.stag?.on||q.outcome||q.carbon.dialog)return;
 const a=crewOutingUpdate(q),h=crewLead(q);
 if(!v.outingActors)v.outingActors=[];
 const eye=crewV(h.x,h.y+h.height*.869,h.z);
 const center=crewV(h.x,h.y+h.height*.518,h.z).applyMatrix4(v.cam.matrixWorldInverse);
 const depth=Math.max(.1,-center.z);
 for(const m of a.mates){
    const o=m.person;
    if(!o?.fade||o.slot===q.front||o.role!==crewRole(q.heroes[o.slot]))continue;
    if((q.people||q.roster).some(u=>u.slot===o.slot&&u.fade))continue;
    let p=crewOutingBetween(m,q,q.t-a.last.t);
    const leap=crewOutingLeap(p,q.field,q.t);
    if(leap)p={...p,...leap};
    const rig=crewSeat(v,p),time=q.clock*CREW_DT+p.slot*.791;
    rig.mesh.visible=true;
    const side=m.seat===1?-1:1;
    const reach=leap?{side,point:crewPoint(p,side*.524,p.height*.921,.337,crewV()),amount:ss(0,17,p.flight)}:null;
    crewPose(rig,p,time,{floor:q.field.floor,wind:q.climate.windX,relax:p.glide?0:1,reach});
    // Once they catch their breath, look back at the leader.
    if(!p.glide){
       const look=ss(2.4,.476,Math.hypot(p.vx,p.vz))*(.79+.204*Math.sin(time*1.27));
       rig.j.neck.rotation.y+=clamp(angDiff(crewYaw(p,h),p.yaw),-.54,.54)*look;
       rig.j.neck.rotation.x+=clamp((eye.y-p.y-p.height*.853)/crewGap(h,p),-.227,.213)*look;
       if(rig.j.pupil1)crewHillGaze(rig,eye,look);
    }
    rig.aperture.set(center.x/depth,center.y/depth,depth+.38,h.height*.596);
    let wing=null;
    if(p.sail){
       if(!v.sails)v.sails=[];
       crewSailCourier(v,q,p);wing=v.sails[p.slot];
       wing.show.x*=p.fade;wing.aperture.copy(rig.aperture);
    }
    v.outingActors.push({rig,p,wing});
 }
}
function crewOutingInk(fx,v,q){
 for(const {p} of v.outingActors){
    crewFootInk(fx,q,p);
    if(CALM||p.fade>=1)continue;
    // Two white folds close over the wax as each figure slips away.
    const c=crewDyeFor(p.slot),k=p.fade,u=Math.sin(Math.PI*k);
    const hinge=crewPolar(p,p.yaw+Math.PI,.279,p.height*(1.16-.814*k));
    const wing=.54*u,tip=.224*Math.sin(TAU*k),alpha=.935*u;
    for(const d of [-1,1]){
       const a=crewPolar(hinge,p.yaw+1.13*d,wing,tip);
       const b=crewPolar(hinge,p.yaw+2.21*d,wing*.68,tip*.364);
       const tail=crewPolar(hinge,p.yaw+Math.PI,wing*.497,-.084);
       fx.paint.band(hinge,a,b,tail,0xfff8dd,alpha);
       fx.add.dash(a,hinge,.023,c,alpha);
    }
    fx.add.card(hinge,.114,.14,c,alpha,5,k);
 }
}
