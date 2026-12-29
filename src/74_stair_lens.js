/* Run a shoulder camera beside the spine. On an ascent its feet stay
   above the previous scale. A jump travels farther than the lens. */
let stairStart=null;
function stairTakeOff(q){
 stairStart={q,x:camera.position.x-P.x,y:camera.position.y-P.y,z:camera.position.z-P.z,
    tx:CAM.tx-P.x,ty:CAM.ty-P.y,tz:CAM.tz-P.z,yaw:CAM.yaw,fov:camera.fov};
}
function stairStride(q){
 if(!q.slip)return q.s;
 return lerp(q.back,stairCrack(q).near-9.83,ss(.145,.953,q.slip/stairRescue));
}
function stairLens(q){
 const t=q.tick*STEP,dist=stairStride(q);
 const tall=ss(1.434,.427,camera.aspect);
 const a=stairAxis(dist,t),ahead=stairAxis(dist+5,t);
 const show=stairStart?.q===q?stairStart:null;
 const begin=show?ss(0,stairMount,q.tick):1;
 const air=stairJump(q),fall=q.slip?Math.max(0,P.y-a.y):0;
 const moving=ss(.01,8.95,q.speed),ease=ss(308,332,dist);
 const glow=CALM?0:ss(113,98,q.flash)*ss(0,88,q.flash);
 const sweep=CALM?0:.336*ss(0,83,q.tick)*ss(248,93,q.tick);
 const save=ss(0,44,q.slip)*ss(stairRescue,157,q.slip);
 const gap=save*4.124+5.814+tall*2.393+.743*moving+.225*air-.494*glow+3.491*ss(20,0,dist);
 const behind=stairAxis(Math.max(0,dist-gap),t);
 const yaw=a.yaw+.381*angDiff(ahead.yaw,a.yaw)+sweep+.227*ease;
 const pitch=clamp((a.y-behind.y)/gap,-.59,.62);
 const look=2.381+tall*.793+2.871*ease;
 const rise=4.356+tall*1.237+(air+fall)*.514+ease*1.016+.823*save;
 const toward=stairAxis(dist+look,t);
 const eyeX=P.x+Math.sin(yaw)*gap,eyeZ=P.z+Math.cos(yaw)*gap;
 const eyeY=Math.max(a.y+rise-pitch*gap,behind.y+3.85);
 const px=lerp(P.x,toward.x,.619)-look*.381*Math.sin(yaw);
 const pz=lerp(P.z,toward.z,.619)-look*.381*Math.cos(yaw);
 const py=lerp(a.y,toward.y,.861)+1.382+(air+fall)*.451+.994*ss(16,0,dist)+.455*save;
 const pick=(base,k,v)=>begin===1?v:lerp(base+show[k],v,begin);
 let x=eyeX,y=eyeY,z=eyeZ;
 if(begin<1){
    const heading=Math.atan2(show.x,show.z);
    const arc=heading+angDiff(yaw,heading)*begin;
    const r=lerp(Math.hypot(show.x,show.z),gap,begin);
    x=P.x+r*Math.sin(arc);z=P.z+r*Math.cos(arc);
    y=pick(P.y,'y',eyeY);
 }
 camera.position.set(x,Math.max(groundAt(x,z)+1.346,y),z);
 CAM.tx=pick(P.x,'tx',px);CAM.ty=pick(P.y,'ty',py);CAM.tz=pick(P.z,'tz',pz);
 camera.lookAt(CAM.tx,CAM.ty,CAM.tz);
 const dx=x-CAM.tx,dy=camera.position.y-CAM.ty,dz=z-CAM.tz;
 CAM.dist=Math.hypot(dx,dy,dz);CAM.pitch=-Math.atan2(dy,Math.hypot(dx,dz));
 CAM.yaw=Math.atan2(dx,dz);
 CAM.idle=CAM.silk=CAM.castAim=CAM.cant=0;CAM.bearing=null;
 if(!CALM)camera.rotateZ(begin*(.063*angDiff(ahead.yaw,a.yaw)-.0056*q.dx));
 const fov=CALM?61:57+save*6.771+moving*4.769+tall*6.12+glow*4.959;
 camera.fov=CAM.fov=begin===1?fov:lerp(show.fov,fov,begin);
 camera.updateProjectionMatrix();
}
