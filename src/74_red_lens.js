/* Clear the eaves before looking along the arc. The approach to each
   bird is measured in the same frame, including on a phone. */
let redStart=null;
function redBearing(q,n=q.tick){
 const fore=starRoute(q,n+74,redRoute),aft=starRoute(q,n-29,redRoute);
 const thru=aft.yaw+angDiff(fore.yaw,aft.yaw)*.567;
 const coast=2.68+angDiff(thru,2.68);
 return lerp(lerp(2.589,coast,ss(26,212,n)),.39,ss(1563,1707,n));
}
function redAim(q){
 const n=q.tick,yaw=redBearing(q);
 const start=redStart?.q===q?redStart:null;
 const hand=ss(0,61,n),end=ss(1541,redEnd,n);
 const mix=(key,b)=>start?lerp(start[key],b,hand):b;
 const rise=ss(7,113,n)*ss(258,161,n);
 const surf=ss(309,503,n)*ss(1518,1397,n);
 const wide=ss(1.28,.476,camera.aspect);
 const m=q.marks[q.next],age=m?.hit?n-m.hit:-1;
 const stop=age>0&&!CALM?ss(0,13,age)*ss(59,16,age):0;
 const dive=ss(103,261,n)*ss(483,322,n);
 const pitch=mix('pitch',lerp(CALM?-.203: -.16+.246*rise-.273*dive+.097*surf,-.231,end));
 const fov=mix('fov',CALM?58:55+6*surf+5.6*dive-3.22*stop+wide*2);
 const gap=6.371+.837*surf+1.616*wide+1.342*dive-.66*stop;
 const frame=(2.218+.493*surf)/(Math.max(.292,camera.aspect)*Math.tan(fov*DEG*.5));
 const dist=mix('dist',lerp(Math.max(gap,frame),Math.max(CAM.want,5.28),end));
 const bend=angDiff(redBearing(q,n+44),redBearing(q,n-44));
 const turn=clamp(q.drift/16,-1,1);
 const bank=CALM?0:clamp(.071*turn-.109*bend,-.096,.096)*surf;
 const forward=lerp(.52+surf*.927,.09,end);
 const ahead=CALM?yaw:yaw+.313*rise-.123*dive;
 const heading=start?start.yaw+(angDiff(2.589,start.yaw)+ahead-2.589)*hand:ahead;
 // Keep the star above the return cue, even in the trough of a wave.
 const h=lerp(1.324+.249*wide-(.409-.075*wide)*surf+.117*rise,1.482+.517*wide,end);
 const at=crewV(P.x-mix('x',Math.sin(yaw)*forward),
    P.y+mix('y',h),P.z-mix('z',Math.cos(yaw)*forward));
 return {at,dist,pitch,bank,yaw:heading,fov};
}
function redLens(q){
 const {at,dist,yaw,pitch,bank,fov}=redAim(q);
 const span=dist*Math.cos(pitch);
 const x=at.x+Math.sin(yaw)*span,z=at.z+Math.cos(yaw)*span;
 const y=Math.max(groundAt(x,z)+.745,at.y-Math.sin(pitch)*dist);
 Object.assign(CAM,{tx:at.x,ty:at.y,tz:at.z,yaw,pitch,dist,fov,
    idle:0,silk:0,castAim:0,cant:0,bearing:null});
 camera.position.set(x,y,z);
 camera.lookAt(at);if(bank)camera.rotateZ(bank);
 camera.fov=fov;camera.updateProjectionMatrix();
}
onRedStar=(event,q)=>{
 redSound(event,q);
 if(event==='rise'){
    redStart={q,yaw:CAM.yaw,pitch:CAM.pitch,dist:CAM.dist,fov:camera.fov,
       x:P.x-CAM.tx,y:CAM.ty-P.y,z:P.z-CAM.tz};
 }else if(event==='land'||event==='glide'){
    redStart=null;
    if(event==='land')saveRun();
 }
};
