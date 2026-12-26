/* Editorial cameras. They set the lens after the normal view has
   steered the courier. No change to a hand, foot or second of play. */
function ticketCut(j){
 const bed=caravan.now,d=caravan.duty;
 const pan=(a,b)=>ss(a,b,j);
 function from(q,f,o,fov=45,roll=0){
    const a=lineOffset(q,f[0],f[1],f[2]),b=lineOffset(q,o[0],o[1],o[2]);
    railShot(a.x,a.y,a.z,b.x,b.y,b.z,fov,roll);
 }
 function perch(u,v=0){
    const q=lineSpot(bed,u,v,0),seg=Math.max(0,Math.min(8,Math.floor(u/16)));
    const l=bed.joints[seg],r=bed.joints[seg+1];
    const t=u/16-seg,axis=linePoint(lerp(l.s,r.s,t));
    return lineBasis(q,axis.tx,axis.ty,axis.tz,lerp(l.bank,r.bank,t));
 }
 if(j<10){
    const q=linePoint(lineLiftStart+(j-10)*lanternSpeed/30);
    lineBasis(q,q.tx,q.ty,q.tz,0);
    const head=lineOffset(q,17,0,1);
    const a=(10-j)/10,k=.149;
    railShot(P.x-1.74-.24*a,P.y+1.17-.123*a,P.z+6.92-.06*a,lerp(P.x,head.x,k),
       lerp(P.y+1,head.y,k*.949),lerp(P.z,head.z,k),59-a*1.127);
    return;
 }
 if(j<213)return;
 if(j<261){
    const t=pan(195,279);
    from(perch(letterSeat,letterEdge),[-3.84+t*.638,-.461-1.21*t,1.139+.318*t],
       [-.18,-.303,.926],35+6.1*t,.028-.062*t);return;
 }
 if(j<362||!d&&j<1891)return;
 if(j<442){
    const t=pan(357,461);
    from(perch(30.5),[-5.03+3.17*t,9.41-2.94*t,4.41-2.51*t],
       [1.76-1.26*t,0,1.24+.167*t],46+t*4,.072-.137*t);return;
 }
 if(j<511){
    const t=pan(430,523);
    from(perch(30),[-4.724-.78*t,1.38+.77*t,1.39+2.67*t],
       [3.36,-1.086+.966*t,2.61-.68*t],61+t*6,-.05+.095*t);return;
 }
 if(j<615){
    const t=pan(493,636);
    from(perch(41),[19-24*t,26.22+36.87*t,7.61+12*t],
       [-4+11*t,1,.9-t*.4],46+8*t,-.073+.087*t);return;
 }
 if(j<748)return;
 if(j<820){
    const t=pan(732,832);
    from(perch(78),[-10.15+4.45*t,-11.41+5.321*t,8.64-4.612*t],
       [2.12-.955*t,-.116,1.606+.421*t],53+1.3*t,-.12+.211*t);return;
 }
 if(j<906){
    const t=pan(813,923);
    from(perch(78),[8.64-5.26*t,1.49+2.437*t,1.55+t*.688],
       [-1.07+.28*t,-.088,1.113+.541*t],38+12*t,.067-.063*t);return;
 }
 if(j<982)return;
 if(j<1091){
    const t=pan(967,1102);
    from(bed.joints[9],[33+19.08*t,38+11.24*t,-6.43+18.35*t],
       [7-27*t,3,-2.34],46+8*t,-.046+.061*t);return;
 }
 if(j<1212)return;
 if(j<1359){
    const t=pan(1192,1377),v=-.568+1.201*t;
    from(perch(129.5),[-21.78+11.62*t,14.91*v,11.74+18.41*Math.sin(t*Math.PI)],
       [2.11-2.08*t,0,1.291],49-11*t,.062-.157*t);return;
 }
 if(j<1452){
    const t=pan(1342,1467);
    from(perch(126.25),[-5.513,1.91-3.351*t,3.644-.813*t],
       [1.86+.07*t,.488-1.361*t,1.96+.232*t],64-2*t,-.045+t*.1);return;
 }
 if(j<1540)return;
 if(j<1639){
    const t=pan(1520,1651);
    from(perch(130),[-8.285-4.47*t,-5.412-6.712*t,2.113+t*7.37],
       [2.718+t*1.89,.14,2.421+t*.51],53+4*t,-.076+.14*t);return;
 }
 if(j<1891)return;
 // The last shot orbits the moving wing in the free world.
 const t=pan(1884,2084);
 const turn=caravan.cam+.984*t-.84;
 const x=Math.sin(turn),z=Math.cos(turn),go=5.894+11.8*t;
 railShot(P.x+go*x,P.y+1.85+5.491*t,P.z+go*z,
    P.x-.817*x+t*z*5.13,P.y+1.297+3.231*t,P.z-.817*z-t*x*5.13,53+2*t,.009-.041*t);
}


/* The film has an authored lens. The player always controls movement
   in the train's frame, even while the spectator circles the action. */
function ticketOrbit(view){
 const angle=IN.cam+view.pan*DEG,tilt=view.tilt*DEG;
 const R=view.distance*.25,span=Math.cos(tilt)*R,focus=P.y+1.07;
 const x=P.x+span*Math.sin(angle),z=P.z+span*Math.cos(angle);
 let y=Math.max(focus+Math.sin(tilt)*R,groundAt(x,z)+.31,.43);
 if(caravan.awake&&!caravan.call){
    const a=lineFloor(caravan.now,x,y,z,18,{});
    if(a&&P.y>a.y-5)y=Math.max(a.y+.584,y);
 }
 railShot(x,y,z,P.x,focus,P.z,45+ss(1.1,.5,camera.aspect)*12);
}
function ticketAngle(d,dt,reset){
 if(camera.view?.enabled)camera.clearViewOffset();
 const q=d.q,view=d.view,wide=camera.aspect>=1.26;
 const crossing=d.state==='ride'||d.state==='ready'||d.state==='coach';
 const edited=!crossing&&view.lens===0&&q.tick<=q.fork&&!CALM;
 const orbit=!crossing&&view.lens===2;
 const r=caravan;
 if(reset){
    CAM.bearing=null;CAM.want=CAM.dist=7.57;CAM.fov=58;CAM.idle=0;
    CAM.tx=P.x;CAM.ty=P.y+1.63;CAM.tz=P.z;
    lineLens.live=false;CAM.flyleaf=0;CAM.silver=CAM.descent=CAM.cant=0;
 }
 CAM.yaw=IN.cam;CAM.pitch=-.15;
 if(r.call)lineLiftCamera();
 else if(r.duty?.phase==='finish'&&!CALM)giftCamera(r.now,r.duty);
 else if(r.awake&&(r.rider||r.grace>0&&P.state==='air')&&railCamera(dt,reset)){}
 else{
    lineLens.live=false;
    if(q.tick<42)ticketCut(q.tick/4-1);
    else{
       const a=Math.sin(IN.cam),b=Math.cos(IN.cam),scale=1+ss(1.07,.48,camera.aspect)*.5;
       const target=P.state==='glide'?11.44:8.33;
       CAM.dist=reset?target:damp(CAM.dist,target,6.31,dt);
       const reach=CAM.dist*scale,x=P.x+a*reach,z=P.z+b*reach;
       railShot(x,Math.max(groundAt(x,z)+.7,P.y+1.73+reach*.278),z,
          P.x-a*.4,P.y+1.28,P.z-b*.4,62.8);
    }
 }
 if(orbit)ticketOrbit(view);
 else if(edited&&wide)ticketCut(q.tick/4-1);
 if(d.state==='coach')ticketStudyAngle(d);
 if(d.state==='ready'&&r.duty)camera.setViewOffset(camera.aspect,1,0,.097+ss(516,320,innerHeight)*.061,camera.aspect,1);
 if(d.handoff){
    const a=d.handoff;
    a.t+=dt;
    if(CALM||!crossing||a.t>.49)d.handoff=null;
    else{
       const t=ss(.49,0,a.t);
       camera.position.lerp(a.position,t);
       camera.quaternion.slerp(a.rotation,t);
       camera.fov=lerp(camera.fov,a.fov,t);camera.updateProjectionMatrix();
    }
 }
}
function ticketTurn(d,x,y,z=0){
 if(!d||d.busy||d.state!=='watch')return;
 const v=d.view;
 v.lens=2;
 v.pan=((v.pan+Math.round(x)+180)%360+360)%360-180;
 v.tilt=clamp(v.tilt+Math.round(y),-45,85);
 v.distance=clamp(v.distance+Math.round(z),8,252);
 d.dirty=true;d.fade=0;
}
function ticketHandoff(d){
 if(CALM||d.view.lens===2||!caravan.duty||caravan.duty.phase==='finish')return;
 const distance=camera.position.distanceTo(P);
 const x=Math.sin(IN.cam),z=Math.cos(IN.cam);
 const ahead=(camera.position.x-P.x)*x+(camera.position.z-P.z)*z;
 // A reverse or crane shot cuts on motion. Dissolving through the
 // roof or through a charging moth would lose the player's eyeline.
 if(ahead<2.1||distance>19||camera.position.y<P.y+.7)return;
 d.handoff={t:0,position:camera.position.clone(),rotation:camera.quaternion.clone(),fov:camera.fov};
}

/* Place the lens against the moving piece of roof shared by both
   timelines. The two actors can be several metres apart longitudinally,
   especially when one stops running to step sideways. */
function ticketStudyAngle(d){
 const r=caravan,s=d.lesson,q=d.q,a=r.duty;
 if(!a||!r.awake)return;
 const trace=s.after?s.badTrace:s.goodTrace;
 const other=trace?.[clamp(q.tick-s.base,0,(trace?.length||1)-1)];
 const sweep=s.side!==0,high=s.move==='thread';
 const width=ss(1.1,.44,camera.aspect),short=ss(600,322,innerHeight);
 const mid=other?lerp(a.u,other.u,.5):a.u;
 const cross=other?lerp(a.v,other.v,.5):a.v;
 const span=other?Math.abs(other.u-a.u):0;
 const split=other?Math.abs(other.v-a.v):0;
 const yaw=lineHeading(r.now,mid)+(sweep?0:high?.65:.31)*(1-.71*width);
 const obj=lineSpot(r.now,mid,cross,high?1.58:1.17);
 const unit=(sweep?8.6:6.51)+width*1.6+short*1.87;
 const approach=unit+span*.454+width*split*1.23;
 const pitch=(sweep?.733:high?.418:.566)+short*.056;
 const height=Math.sin(pitch)*approach;
 const reach=Math.cos(pitch)*approach;
 railShot(obj.x+Math.sin(yaw)*reach,obj.y+height,obj.z+Math.cos(yaw)*reach,
    obj.x,obj.y,obj.z,46+width*7+short*4);
 const offset=.132+.067*short+.043*width;
 camera.setViewOffset(camera.aspect,1,0,offset,camera.aspect,1);
}
