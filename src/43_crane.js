/* Programmed camera moves follow both subjects. Interpolate the focus,
   the logarithm of the boom length and the two angles separately. A
   straight interpolation between the camera positions could cut right
   through the subject halfway around a turn. */
function takeFocus(q,r,id,aspect,calm){
 const p=q.p;
 const frame=(a,fov,span)=>{
    const d=Math.hypot(...a.eye.map((v,i)=>v-a.at[i]));
    a.fov=clamp(Math.max(fov,2*Math.atan2(.5*span,d*aspect)/DEG),15,111);
    return a;
 };
 const rocking=calm?0:Math.sin(q.t*.536);
 if(id===1||id===2)return reviewPair(q,r,id,aspect,0,calm);
 if(id===3){
    return frame({eye:[r.x+5.17,r.y-1.83,r.z+33.63],
       at:[r.x,r.y,r.z+2],roll:calm?0:-.104},39,20);
 }
 if(id===4){
    const pin=cordAt(r,q.section);
    return frame({eye:[pin.x+8.86,pin.y+3.22,pin.z+26.42],
       at:[pin.x,pin.y,pin.z],roll:calm?0:.04},38,14.5);
 }
 if(id===5)return frame({eye:[p.x+3.64,p.y-1.61,-4.68],at:[p.x,p.y-.095,0],
    roll:calm?0:-.052},33.72,3.96);
 if(id===6||id===7){
    const dx=p.x-r.x,dz=-r.z;
    const d=Math.hypot(dx,dz),dx1=dx/d,dz1=dz/d;
    const at=[(p.x+r.x)*.5,(p.y+r.y)*.5,r.z*.5];
    const a=id===6?d*.316:d*.385,b=id===6?-d*1.398:-d*.123;
    const eye=[at[0]+a*dx1+b*dz1,at[1]+(id===6?1.57+rocking*1.72:d*1.481),at[2]+a*dz1-b*dx1];
    return frame({eye,at,roll:calm?0:(id===6?.04:-.124)*rocking},
       id===6?35.44:55.79,id===6?d*1.38:55);
 }
 return chaseFraming(q,r,aspect,calm);
}
function frameRig(q,r,cut,aspect,calm){
 const lens=takeFocus(q,r,cut.lens,aspect,calm);
 const {eye,at}=lens;
 const [x,y,z]=eye.map((v,i)=>v-at[i]);
 return {at,yaw:Math.atan2(x,z)+cut.pan*DEG,
    pitch:clamp(Math.atan2(y,Math.hypot(x,z))+cut.tilt*DEG,-1.429,1.49),
    log:Math.log(Math.hypot(x,y,z)),roll:(lens.roll||0)+cut.roll*DEG,
    aperture:Math.log(Math.tan(lens.fov*DEG*.5)*100/cut.zoom)};
}
function sweepRig(a,b,u){
 const turn=b.yaw-a.yaw;
 const mix=k=>lerp(a[k],b[k],u);
 return {at:a.at.map((v,i)=>lerp(v,b.at[i],u)),
    yaw:a.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*u,
    pitch:mix('pitch'),log:mix('log'),roll:mix('roll'),aperture:mix('aperture')};
}
function filmLens(q,cuts,aspect,calm=false){
 const r=currentRay(q);
 const idx=shotIndex(cuts,q.tick),a=cuts[idx],b=cuts[idx+1];
 let rig=frameRig(q,r,a,aspect,calm);
 const sweeping=b?.move&&!calm;
 if(sweeping){
    const u=ss(a.tick,b.tick,q.tick);
    rig=sweepRig(rig,frameRig(q,r,b,aspect,false),u);
 }
 const {at,yaw,pitch,log,roll,aperture}=rig;
 const d=Math.exp(log),arm=Math.cos(pitch)*d;
 const eye=[at[0]+arm*Math.sin(yaw),at[1]+d*Math.sin(pitch),at[2]+arm*Math.cos(yaw)];
 if(eye[1]<-8||a.tilt||a.pan||sweeping){
    const o=stormOrbit(q.t);
    // Lift a deliberately low orbit over roof peaks and tree crowns.
    for(let i=0;i<3;i++){
       const pos=carrierPoint(o,...eye);
       const y=skyHeight(pos.x,pos.z)+3.8;
       if(pos.y>=y)break;
       eye[1]+=(y-pos.y+.74)/Math.cos(o.pitch);
    }
 }
 const plane=a.lens===0||a.lens===8;
 return {eye,at,roll,fov:clamp(2*Math.atan(Math.exp(aperture))/DEG,11,117),
    plane,hero:a.lens!==3||!!sweeping,route:a.lens===8};
}
