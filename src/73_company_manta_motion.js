/* Integrate tangents along a ray, instead of scaling a flipper. The
   bend starts at the shoulder and takes part of a beat to reach the
   tip. A second, smaller torsion unrolls the trailing edge. */
function crewRayArc(d,t,beat,span,turn){
 const u=beat-2.319*t;
 return d*((.431+.582*t)*span*Math.sin(u)+.056*Math.cos(2*u)-.052)-.263*turn;
}
function crewRayBend(r,beat,effort=.73,turn=0,quiet=false){
 const q=r.j,amp=quiet?.311:clamp(effort,.27,1.23);
 const pivot=crewV(),along=crewV(),step=crewV();
 const place=(joint,x,y,z)=>joint.position.copy(along).sub(pivot.set(x,y,z).applyQuaternion(joint.quaternion));
 for(const d of [-1,1]){
    const n=CREW_RAY_SPANS,w=17.256/n;
    along.set(3.984*d,0,0);
    const span=amp*(1+.126*d*turn);
    const fold=t=>crewRayArc(d,t,beat,span,turn);
    for(let i=1;i<=n;i++){
       const t=i/n,j=q['fin'+d+'.'+i];
       const z=fold((i-.5)/n);
       along.x+=w*d*Math.cos(z);along.y+=w*d*Math.sin(z);
       const sweep=-.182*t*span*Math.cos(beat-2.319*t);
       j.rotation.set(sweep,0,fold(t),'ZXY');
       place(j,d*(3.984+i*w),0,0);
    }
    const h=q['horn'+d];
    h.rotation.set(.131*Math.sin(beat+.871*d)*amp,.147*d*Math.cos(beat*.5)*amp,0);
    along.set(d*2.211,.195,-5.421);place(h,...along.toArray());
 }
 const n=CREW_RAY_TAIL,w=24.93/n;
 const length=r.living?.694:1;
 along.set(0,0,6.53);
 for(let i=1;i<=n;i++){
    const t=i/n,j=q['tail'+i];
    const u=beat*.53-4.567*t;
    const swing=t*.318*Math.cos(u)-.48*turn*t;
    j.rotation.set(amp*((r.living?-.112:.071)-.357*t*Math.sin(u)),swing,t*.524*Math.sin(u+1.571),'YXZ');
    step.set(0,0,w*length).applyQuaternion(j.quaternion);
    along.add(step);
    place(j,0,0,6.53+i*w);
 }
}
function crewRayPose(r,o,time,quiet=CALM){
 const who=r.id;
 const beat=time*(1.131+who*.174)+who*1.417;
 const m=r.mesh;
 m.visible=true;
 m.position.set(o.x,o.y,o.z);
 m.scale.setScalar(o.size||1);
 r.root.rotation.set(o.pitch,o.yaw,o.bank,'YXZ');
 r.show.set(o.fade??1,(o.pulse||0)*.257,.213+(o.pulse||0)*.371,0);
 crewRayBend(r,beat,.683+.193*o.pitch+(o.pulse||0)*.211,clamp(o.bank*1.63,-1,1),quiet);
 m.updateMatrixWorld(true);
}
function crewRayPin(r,index,local){
 const joint=r.j[index];
 return joint.localToWorld(crewVec(local));
}
