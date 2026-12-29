/* The red arch disappears underfoot on the first swing. Turn with the
   lamp, leaving the horizon level for players using reduced motion. */
let wishStart=null,wishAfter=null;
function wishClear(x,y,z){
 const a=camera.position,q=trip.wish;
 const b=wishBob(q),u=b.x-a.x,v=b.y-a.y,w=b.z-a.z;
 const h=clamp(((x-a.x)*u+(y-a.y)*v+(z-a.z)*w)/Math.max(.001,u*u+v*v+w*w),0,1);
 const d=Math.hypot(x-a.x-h*u,y-a.y-h*v,z-a.z-h*w);
 return Math.min(northClear(x,y,z,3.841),ss(1.838,4.376,d));
}
function wishAim(q){
 const n=q.tick,c=wishSpot(q,n,0);
 const left=starRoute(q,n-53,wishRoad),right=starRoute(q,n+53,wishRoad);
 const through=c.yaw+(angDiff(right.yaw,c.yaw)+angDiff(left.yaw,c.yaw))*.25;
 const aim=starRoute(q,n+79,wishRoad);
 const bend=ss(266,401,n)*ss(1113,963,n)*.634*angDiff(aim.yaw,through);
 let yaw=lerp(lerp(1.421,through+bend,ss(19,314,n)),2.714,ss(1137,1253,n));
 // Sight along the chord to the next bend as the wick appears.
 // This is independent of the stick and of whether it gets caught.
 for(let i=0;i<3;i++){
    const at=wishTimes[i],left=at-n;
    if(left<12||left>(i?279:412))continue;
    const tip=wishSpot(q,at,0);
    const from=i||n>206?c:wishSpot(q,206,0);
    const guide=Math.atan2(from.x-tip.x,from.z-tip.z);
    if(!i&&n<=238)yaw=lerp(1.421,guide,ss(8,238,n));
    else yaw+=angDiff(guide,yaw)*ss(279,182,left)*ss(12,116,left);
 }
 const start=wishStart?.q===q?wishStart:null;
 const sweep=ss(33,193,n),gate=wishLean(n);
 const end=ss(1153,wishEnd,n),rise=ss(26,128,n)*ss(244,144,n);
 const wide=ss(1.22,.512,camera.aspect);
 const a=q.angle*gate,side=Math.sin(a),turn=angDiff(right.yaw,left.yaw);
 const last=q.next-1,ago=last<0?1000:n-q.marks[last];
 const strike=CALM||!(q.lit&1<<last)?0:ss(0,19,ago)*ss(85,24,ago);
 const drift=CALM?0:.122*Math.sin(2.133*n*STEP)+.234*strike;
 const hand=ss(0,58,n),out=sweep*(1-end);
 const cheek=CALM?0:.326*rise;
 const mix=(key,b)=>start?lerp(start[key],b,hand):b;
 const slide=CALM?.157:.39-.176*wide;
 const d=(1-Math.cos(a))*wishSpan;
 const forward=(.768+.271*wide)*gate;
 const x=(P.x-c.x)*(1-slide)-Math.sin(yaw)*forward;
 const z=(P.z-c.z)*(1-slide)-Math.cos(yaw)*forward;
 const tilt=CALM?-.213:lerp(lerp(-.092,.218,rise),-.36+.189*ss(963,1254,n),ss(137,382,n));
 const pitch=mix('pitch',lerp(tilt,-.233,end));
 const fov=mix('fov',CALM?59:56+5.6*out-1.437*strike+2.1*wide*gate);
 const arc=ss(166,272,n)*ss(1096,981,n);
 const gap=8.396-.641*arc+(1.927+.681*arc)*wide+drift;
 const room=2.731+.796*out+(1.001+.333*wide)*gate;
 const frame=room/(Math.max(.295,camera.aspect)*Math.tan(fov*DEG*.5));
 const dist=mix('dist',lerp(Math.max(gap,frame),Math.max(CAM.want,5.28),end));
 const h=lerp(3.118,3.114+.14*wide,sweep)-d*.751;
 const at=crewV(P.x-mix('x',x),P.y+mix('y',lerp(h,1.492+.518*wide,end)),P.z-mix('z',z));
 const heading=start?start.yaw+(angDiff(1.421,start.yaw)+yaw-1.421)*hand:yaw;
 const bank=CALM?0:out*clamp(-side*.052-turn*.048,-.094,.094);
 return {at,dist,pitch,bank,yaw:heading+cheek,fov};
}
function wishLens(q){
 const g=wishAim(q),{at,dist,yaw,pitch,bank,fov}=g;
 const span=dist*Math.cos(pitch);
 const x=at.x+Math.sin(yaw)*span,z=at.z+Math.cos(yaw)*span;
 const y=Math.max(groundAt(x,z)+.756,at.y-Math.sin(pitch)*dist);
 Object.assign(CAM,{tx:at.x,ty:at.y,tz:at.z,yaw,pitch,dist,fov,
    idle:0,silk:0,castAim:0,cant:0,bearing:null});
 camera.position.set(x,y,z);
 camera.lookAt(at);if(bank)camera.rotateZ(bank);
 camera.fov=fov;camera.updateProjectionMatrix();
}
onWish=(event,q)=>{
 wishSound(event,q);
 if(event==='rise'){
    wishStart={q,yaw:CAM.yaw,pitch:CAM.pitch,dist:CAM.dist,fov:camera.fov,
       x:P.x-CAM.tx,y:CAM.ty-P.y,z:P.z-CAM.tz};
    wishAfter=null;
 }
 if(event==='land'||event==='glide'){
    wishAfter={q,at:clock,end:event==='land',book:journal};
    wishStart=null;
    if(event==='land')saveRun();
 }
};
