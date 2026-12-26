/* Camera book for Ravel. Coordinates are relative to the courier's
   flight plane. A change of shot never moves the adventure camera.
   The last frame of the prologue is the first frame of actual play. */
const stormFilmIn=6.72,stormFilmOut=9.16;
function blendSight(from,to,u){
 const mix=(a,b)=>a.map((v,i)=>lerp(v,b[i],u));
 return {eye:mix(from.eye,to.eye),at:mix(from.at,to.at),fov:lerp(from.fov,to.fov,u),
    roll:lerp(from.roll||0,to.roll||0,u)};
}
function widthShot(degrees,span,distance){
 const limit=2*Math.atan2(span*.5,distance*camera.aspect)/DEG;
 return clamp(Math.max(degrees,limit),16,99);
}
function portraitOfRavel(q,age,freed=false){
 const t=CALM?.82:1.348+age*.608;
 const little=innerWidth<773&&innerHeight>=610||camera.aspect<1.22;
 const wide=ss(1.21,2.18,camera.aspect);
 const r=ravelPose(t,freed?2:0);
 r.roll=.139*Math.sin(t*.872-.89);
 r.pitch=.591+.117*Math.sin(t*.41);
 r.yaw=-.14+.27*Math.sin(t*.344);
 const slide=CALM?0:Math.sin(t*.327);
 const y=little?6:8;
 const d=little?68:lerp(52,60,wide);
 const angle=little?.203:.357+slide*.08;
 const x=r.x+d*Math.sin(angle),z=r.z+d*Math.cos(angle);
 const offset=little?0:lerp(15.57,22.46,wide);
 const fov=widthShot(little?46:40,little?52.84:81,d);
 const short=1-ss(485,710,innerHeight);
 const dy=little?Math.tan(fov*.5*DEG)*d*(.563+.168*short):0;
 return {eye:[x,r.y+y,z],
    at:[r.x-offset*Math.cos(angle),r.y+.91-dy,r.z+offset*Math.sin(angle)],
    fov,t,pose:r,roll:slide*.034,hero:false,combat:false,sparks:false,
    freed:freed?1:0,clearT:freed?7:0};
}
function enterTempest(q,age){
 const t=age-stormFilmIn,r=ravelPose(t),a=camera.aspect;
 const s={t,pose:r,combat:false,sparks:false};
 if(CALM)return {...s,...chaseFraming(q,r,camera.aspect,CALM),rain:false};
 if(age<1.94){
    const u=ss(-.51,2.68,age);
    // Meet the courier in the wind. The first cut follows the glance.
    const theta=lerp(-.48,.74,u);
    const dist=4.346+u*.512;
    return {...s,eye:[dist*Math.sin(theta),-1.506+.786*u,-dist*Math.cos(theta)],
       at:[0,-1.277+.118*u,0],fov:widthShot(35.25,3.36,dist),roll:-.076+.147*u,
       pilot:{x:0,y:q.p.y,z:0,bank:.154-.177*u,pitch:-.196},wakes:false};
 }
 if(age<3.76){
    const u=ss(1.28,3.98,age);
    const latch=cordAt(r,0),d=lerp(14.3,38.6,u);
    const target=[lerp(latch.x,r.x,u*.841),lerp(latch.y,r.y+.29,u*.904),lerp(latch.z,r.z,u)];
    return {...s,eye:[target[0]-11.36+8.19*u,target[1]+10.68+1.74*u,target[2]+d],
       at:target,fov:widthShot(39.3,12.6+16.45*u,d),roll:-.206+.253*u,hero:false};
 }
 const u=ss(3.76,stormFilmIn,age);
 const sweep=ss(3.76,5.97,age);
 const side=a<.83?5.71:12.51;
 const from={
    eye:[-side+4.38*sweep,1.17+1.99*sweep,5.783+5.12*sweep],
    at:[lerp(r.x,q.p.x,.419),lerp(r.y,q.p.y,.615),-18.8],
    fov:widthShot(48.1,25.06,30),roll:.127-.052*u
 };
 return {...s,...blendSight(from,chaseFraming(q,r,camera.aspect,CALM),u)};
}
function leaveTempest(q,age){
 // One last stitch, the sky reopens, then a flying lesson. Let the
 // buckles and wing tips stay in shot while the whole body banks.
 const a=Math.min(stormFilmOut,age),t=q.t+a;
 const r=ravelPose(t,2);
 const light=ss(.27,4.34,a);
 const base={t,pose:r,combat:false,clearT:a,freed:light};
 if(CALM){
    return {...base,...chaseFraming(q,r,camera.aspect,CALM),rain:false};
 }
 if(a<1.948){
    const v=ss(.042,2.61,a),start=chaseFraming(q,r,camera.aspect,CALM);
    const at=cordAt(r,2);
    const close={
       eye:[at.x+11.13,at.y+5.17,at.z+33.68],at:[at.x,at.y,at.z-3.49],
       fov:widthShot(47.8,35,38),roll:.156
    };
    return {...base,...blendSight(start,close,v)};
 }
 if(a<4.18){
    const v=ss(1.29,5.142,a);
    const face=ravelPoint(r,0,0,7.62);
    const x=face.x+lerp(-21.2,6.1,v);
    const eye=[x,face.y-3.45+11.48*v,face.z+lerp(19.43,32.08,v)];
    return {...base,eye,at:[face.x,face.y+.13,face.z-1.675],fov:widthShot(36.6,22,26),
       roll:-.129+.218*v,hero:false};
 }
 return {...base,...flyingLesson(r,a-4.18,camera.aspect)};
}
function squallCaption(part,t){
 if(part==='arrival'){
    if(t<.19)return '';
    if(t<1.95)return 'I thought it was thunder.';
    if(t<3.837)return 'Then I saw the knots.';
    return t<5.96?'Three cords, pulling the sky tight.':'';
 }
 if(part==='free'){
    if(t<1.935)return '';
    if(t<4.172)return 'Ravel could have flown away.';
    if(t<7.923)return 'Instead, she gave me a flying lesson.';
 }
 return '';
}
