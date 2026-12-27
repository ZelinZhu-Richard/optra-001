/* Fit a paper sole to the local surface, including when another
   roof is directly overhead. The simulated body remains the sole
   authority on movement, slopes, stamina and edge departures. */
function crewHillFootfall(phase,speed,d,grade=0){
 const step=ss(.38,4.15,speed),pace=ss(4.5,9.3,speed);
 const reach=Math.min(.305/(1+.688*Math.abs(grade)),speed/(3.6+1.45*speed)*1.274);
 const half=clamp(reach*(3.6+1.45*speed)/Math.max(.001,speed),.263,1.274);
 const p=((phase+(d<0?0:Math.PI)-.571+TAU)%TAU)-Math.PI;
 const planted=Math.abs(p)<=half;
 const stepNo=Math.floor((phase+(d<0?0:Math.PI)-.571+half-Math.PI)/TAU);
 const frac=planted?0:((p+TAU-half)%TAU)/(TAU-2*half);
 const lift=Math.sin(Math.PI*frac);
 const angle=2*Math.PI*frac;
 // The toe leaves the floor moving backwards, folds up behind the
 // knee and swings over the next contact before the heel drops.
 const arc=lerp(-1,1,ss(.046,.913,frac))-.36*Math.sin(angle)-.144*lift;
 const forward=planted?-p/half:arc;
 const height=.142+.231*step+.072*pace;
 const stride=ss(.241,1.136,speed);
 return {stepNo,planted:planted&&speed>1.14,forward:lerp(d*lerp(.036,.011,ss(.04,.68,Math.abs(grade))),reach*forward,stride),
    lift:stride*lift**1.35*height*(.735+.369*Math.cos((frac-.172)*Math.PI)),
    bank:d*(.159-.084*step),stride,
    tilt:stride*lift*(-.514-.671*Math.cos((frac-.2)*Math.PI))*(.38+.62*step),
    side:d*(.117-.034*step+.016*stride*lift)};
}
function crewHillSupport(p,read){
 const y=read(p.x,p.z,p.y+.165);
 const center=Number.isFinite(y)&&Math.abs(y-p.y)<.357?y:p.y;
 const nx=p.nx||0,nz=p.nz||0,k=1/Math.max(.65,p.ny||1);
 const sample=(x,z)=>{
    const expected=center-(nx*(x-p.x)+nz*(z-p.z))*k;
    const on=read(x,z,Math.min(p.y+.316,expected+.178));
    return Number.isFinite(on)&&Math.abs(on-expected)<.213?on:expected;
 };
 return {center,sample};
}
function crewHillWalk(p,phase,read,height,old){
 const speed=Math.min(11,p.speed),yaw=p.yaw,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const {center,sample}=crewHillSupport(p,read);
 const next={y:height+center-p.y,pitch:0,feet:[],center};
 const grade=clamp((p.nx*sn+p.nz*cs)/Math.max(.62,p.ny),-1.26,1.26);
 const moving=speed>.4;
 // Very sharp turns release a heel before it could pull the legs
 // across one another. A normal planted foot stays in world space.
 for(const d of [-1,1]){
    const f=crewHillFootfall(phase,speed,d,grade);
    const prev=old?.feet[d>0?1:0];
    let x=p.x+cs*f.side-sn*f.forward,z=p.z-sn*f.side-cs*f.forward;
    if(f.planted&&prev?.planted){
       const dx=prev.x-p.x,dz=prev.z-p.z;
       if(d*(cs*dx-sn*dz)>.041&&Math.hypot(dx,dz)<.355&&Math.hypot(prev.x-x,prev.z-z)<.172){
          x=prev.x;z=prev.z;
       }else{
          f.planted=false;
          f.lift+=.053;
          f.tilt=-.107;
       }
    }
    const y=sample(x,z);
    const r=.083;
    const nx=sample(x-r,z)-sample(x+r,z),nz=sample(x,z-r)-sample(x,z+r);
    const normal=crewV(nx,r*2,nz).normalize();
    if(normal.y<.608){
       normal.y=.608;
       const span=Math.sqrt((1-normal.y**2)/Math.max(1e-6,normal.x**2+normal.z**2));
       normal.x*=span;normal.z*=span;
    }
    const base=y+.106/normal.y;
    // Lower the hip when one foot lands downslope. The remaining
    // reach flexes at the two knee joints instead of scaling the doll.
    const dist=(p.x+.1*d*cs-x)**2+(p.z-.1*d*sn-z)**2;
    const cap=base+f.lift+Math.sqrt(Math.max(.18,.716**2-dist));
    next.y=Math.min(next.y,cap);
    next.feet.push({...f,x,y:base,z,normal});
 }
 next.y=Math.max(next.y,center+.582,p.y-.298);
 for(const f of next.feet){
    // Preserve swing clearance on a downhill run, where following the
    // ground with the heel would otherwise kick it through the coat.
    const flex=Math.max(0,next.y-f.y-.196);
    const top=Math.min(f.lift,flex);
    const tilt=f.tilt*Math.min(1,f.normal.y*1.16,top/Math.max(.002,f.lift));
    f.tilt=Math.sign(tilt)*Math.min(Math.abs(tilt),top*f.normal.y/.209);
    f.y+=top;f.lift=top;
    f.q=new THREE.Quaternion().setFromUnitVectors(crewUp,f.normal);
    f.q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(f.tilt,yaw-f.bank,0,'YXZ')));
 }
 if(moving)next.pitch=-.176*clamp(grade,-.65,.83);
 return next;
}
function crewHillStand(r,frame){
 const {j}=r;
 const inv=r.mesh.getWorldQuaternion(new THREE.Quaternion()).invert();
 for(const d of [-1,1]){
    const f=frame.feet[d>0?1:0],shoe=j['foot'+d];
    shoe.position.copy(r.mesh.worldToLocal(crewV(f.x,f.y,f.z)));
    shoe.quaternion.copy(inv).multiply(f.q);
    const hip=crewV(.097*d,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
    const pole=crewV(.252*d,0,-1);
    crewChain(j,d,false,hip,shoe.position,pole,.354,.351,1,-d*.115);
 }
}
