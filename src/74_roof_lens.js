/* The roof run uses a fixed compass. The whale's yaw turns the whole
   view, while her roll only moves the paper under the courier's feet.
   The horizon stays level. */
function roofSight(p,aspect,dt,quiet=false){
 const w=p.runner,b=p.body,slim=ss(1.19,.469,aspect);
 const local=(x,y,z)=>libraryPoint(b,x,y,z);
 const relative=(o,x,y,z)=>({x:o.x+Math.cos(b.yaw)*x+Math.sin(b.yaw)*z,
    y:o.y+y,z:o.z+Math.cos(b.yaw)*z-Math.sin(b.yaw)*x});
 const mix=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),z:lerp(a.z,b.z,t)});
 const m=p.boom??={x:0,y:w.y,z:w.z,lead:0,far:0};
 const target=roofBooks[roofTarget(p)],r=quiet?13:8.34;
 const floor=w.on<0?roofBooks[w.last].y:w.y;
 const high=lerp(floor,w.y,w.catch?.34:w.hop?.19:.367);
 m.x=damp(m.x,w.x,r,dt);
 m.z=damp(m.z,w.z,r*1.367,dt);
 m.y=damp(m.y,high,5.18,dt);
 m.far=damp(m.far,p.far?1:0,4.341,dt);
 m.lead=damp(m.lead,clamp(target.z-w.z,-6,5)*.36,5.389,dt);
 const rig=local(m.x,m.y,m.z);
 const gap=5.41*slim+7.43*m.far;
 const shoulder=clamp((target.x-m.x)*.076,-.397,.397);
 let eye=relative(rig,shoulder,10.614+gap,-8.43-gap*.559);
 let aim=relative(rig,shoulder,1.274,m.lead);
 let fov=57.3+6.25*slim;
 const side=Math.sign(p.chart.sway);
 if(p.tick<roofMount){
    const u=p.tick/roofMount,hold=ss(.495,1,u);
    // Hushlight's lantern gallery is behind the camera until we
    // reach the top of the tower. Keep the lens inside the balcony.
    const clear=p.from==='hush'?ss(.268,.454,u):1;
    const up=ss(0,.445,u)*clear;
    // Rise on the outside of the tail. Start close enough to stay
    // between the instrument and the courier on every platform.
    const ft=relative(p.foot,0,1,0);
    const follow=relative(ft,side*.744,2.53+up*(7.9+gap),-3.61-up*(5.4+gap*.579));
    const open=quiet?0:ss(.11,.492,u)*ss(.999,.53,u)*clear;
    const loft=relative(ft,side*(17+6*slim),10.83,-17.86-5*slim);
    const focus=local(0,11,-5.42);
    const off=o=>({x:o.x+p.foot.x-rig.x,y:o.y+p.foot.y-rig.y,z:o.z+p.foot.z-rig.z});
    eye=mix(mix(follow,loft,open),off(eye),hold);
    aim=mix(mix(ft,focus,open*(.133-.048*slim)),off(aim),hold);
    fov=lerp(55.7+12*slim,fov,hold);
 }
 if(p.leaving){
    const t=p.launch/roofLand,y=ss(0,.272,t);
    const move=ss(0,.853,(p.tick-p.depart)*STEP);
    const wide=quiet?0:move*ss(.728,.091,t);
    // Swing out on the same side as the letter. Crossing the wake on
    // the way down would put the camera behind the whale's broad fin.
    const long=relative(p.foot,side*(28.21+slim*14.72),11+4.2*slim,-24.67);
    const fly=b.yaw+Math.PI,face=p.chart.facing,chase=ss(.627,1,t);
    const yaw=fly+angDiff(face,fly)*ss(.368,.915,t);
    const orbit=(h,r)=>({x:p.foot.x+r*Math.sin(yaw),y:p.foot.y+h,z:p.foot.z+r*Math.cos(yaw)});
    const flying=orbit(11.137+3.6*slim,11.56+slim*4.8);
    const end=orbit(1.45+Math.sin(.327)*6.6,Math.cos(.327)*6.6);
    const centre=orbit(lerp(.431,1.45,chase),lerp(-1.43,-.2,chase));
    eye=mix(mix(eye,mix(flying,end,chase),y),long,wide);
    aim=mix(mix(aim,centre,y),relative(p.foot,0,-.41,-3.72),wide);
    fov=lerp(fov,lerp(54.31+slim*9.26,58,chase),move);
 }
 return {eye,aim,fov};
}
function roofCamera(p,dt){
 const {eye,aim,fov}=roofSight(p,camera.aspect,dt,CALM);
 camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim.x,aim.y,aim.z);
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}

/* A zoomed-out photograph holds both travellers. Zoom in and the
   centre moves continuously to Tuck, including during the launch. */
function roofPortrait(dt,p){
 const b=p.body,a=p.foot;
 const wide=ss(13,83,CAM.want);
 const slim=ss(1.221,.456,camera.aspect);
 const side=ss(.17,.641,p.launch/roofLand);
 const lift=ss(.06,.421,p.tick/roofMount);
 const show=wide*lift*(1-.54*side);
 const x=lerp(a.x,b.x,show),y=lerp(a.y+1.038,b.y+6.73,show),z=lerp(a.z,b.z,show);
 const tilt=clamp(-CAM.pitch,-.563,1.326);
 CAM.dist=damp(CAM.dist,CAM.want+63.84*slim*wide,7.34,dt);
 const r=CAM.dist*Math.cos(tilt);
 const fx=x+r*Math.sin(CAM.yaw),fz=z+r*Math.cos(CAM.yaw);
 const fy=Math.max(1.8,groundAt(fx,fz)+.46,y+CAM.dist*Math.sin(tilt));
 storyLens([fx,fy,fz],[x,y,z],lerp(52.71,46.62+16.733*slim,wide));
 camera.updateMatrixWorld(true);
}

/* Stand under the lit canopy, then walk out through the western
   or southern arch. The controller still supplies every step. */
function roofDoor(rider,lamp,book){
 const x=rider.x-lamp.x,z=rider.z-lamp.z,c=Math.cos(.2),s=Math.sin(.2);
 const u=x*c-z*s,v=x*s+z*c;
 const direct=Math.atan2(rider.x-book.x,rider.z-book.z);
 if(Math.hypot(x,z)>4.97)return {yaw:direct,guide:false};
 const west=-u>=v;
 const k=clamp((west?v:u)*.571,-1.04,1.04)*ss(3.074,1.784,Math.hypot(x,z));
 const a=west?-5.471:k,b=west?k:5.471;
 const yaw=Math.atan2(x-a*c-b*s,z+a*s-b*c);
 return {yaw,start:yaw,guide:true,dx:west?-c:s,dz:west?s:c,farthest:0};
}
function roofDoorTurn(q,rider,lamp,book,dt,quiet){
 const x=rider.x-lamp.x,z=rider.z-lamp.z;
 q.farthest=Math.max(q.farthest,q.dx*x+q.dz*z);
 const t=ss(2.977,5.768,q.farthest);
 const goal=Math.atan2(rider.x-book.x,rider.z-book.z);
 const change=angDiff(q.start+angDiff(goal,q.start)*t,q.yaw);
 const step=(quiet?2.096:3.124)*dt;
 q.yaw+=clamp(change,-step,step);
 return q.yaw;
}
