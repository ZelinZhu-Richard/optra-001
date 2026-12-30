/* Look north during all three takes. A left thumb movement should
   lead back to exactly the same bell after the rewind. */
function sableShot(q,p,aspect,start){
 const s=q.isle,t=s.finish*STEP,f=s.sail*STEP;
 const phone=ss(1.4,.53,aspect),extra=clamp(.92/aspect-1,0,2);
 const h=1.107+extra*1.115,field=47.21+9.88*phone;
 const coda=q.calm?+(s.finish>0):ss(.23,2.498,t);
 const follow=q.calm?0:.182+.392*phone;
 const ax=s.drop?0:(p.x+112)*follow;
 const az=s.drop?0:(p.z-324)*follow;
 let x=-112+ax,y=12+14.623*h,z=321.87+11.011*h+az;
 let tx=x,ty=12.729,tz=321.87+az;
 let fov=field,roll=0;
 if(coda>0){
    x=lerp(x,-112,coda);y=lerp(y,17.08+2.613*extra,coda);
    z=lerp(z,329.137+6.51*extra,coda);
    tx=lerp(tx,-112,coda);ty=lerp(ty,23.82-1.42*phone,coda);
    tz=lerp(tz,298,coda);fov=lerp(fov,49.37+18.41*phone,coda);
 }
 if(s.sail){
    const lift=ss(0,1.428,f),wide=ss(.42,2.836,f)*ss(6.617,4.08,f),pier=ss(6.248,7.923,f);
    const a=otherLine(s.route,Math.min(sableSky*STEP,f+.759));
    const face=Math.atan2(-a.vx,-a.vz),angle=(1.5+angDiff(face,1.5))*ss(.2,2.84,f);
    const span=9.74+4.874*phone+4.84*wide-(2.131+4.874*phone)*pier;
    const look=3.772*(1-pier);
    const height=5.761+1.184*wide-2.515*pier;
    const body=lift*ss(.05,.718,f);
    x=lerp(x,p.x+span*Math.sin(angle),body);z=lerp(z,p.z+span*Math.cos(angle),body);
    y=lerp(y,p.y+height,lift);
    tx=lerp(tx,p.x-look*Math.sin(angle),lift);
    ty=lerp(ty,p.y+1.46,lift);tz=lerp(tz,p.z-look*Math.cos(angle),lift);
    roll=wide*.067-lift*.043*q.bank;
    fov=lerp(fov,59+wide*6.643+8.472*phone*(1-pier),lift);
 }
 if(s.drop&&start){
    const v=1-s.drop/s.span,k=ss(.005,.96,v);
    // Sweep around the falling courier. Blending two opposite
    // camera positions in a straight line would cut through Tuck.
    const startYaw=Math.atan2(start.x-start.tx,start.z-start.tz);
    const yaw=startYaw*(1-k);
    const r=lerp(Math.hypot(start.x-start.tx,start.z-start.tz),z-tz,k);
    tx=p.x+lerp(start.tx,tx+112,k);ty=p.y+lerp(start.ty,ty-12,k);tz=p.z+lerp(start.tz,tz-324,k);
    x=tx+r*Math.sin(yaw);z=tz+r*Math.cos(yaw);y=p.y+lerp(start.y,y-12,k);
    fov=lerp(start.fov,fov,k);
 }
 return {x,y,z,tx,ty,tz,fov,roll};
}
