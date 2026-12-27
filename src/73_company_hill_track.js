/* Record the instant a heel arrives. A slow screen can skip an entire
   stance at a sprint. Count crossings of the phase instead of counting
   frames in contact. Never replay an old strike on a camera cut. */
function crewHillBeat(at,current,last){
 if(!current||at.speed<=1.14)return null;
 let hit=null;
 for(let k=0;k<2;k++){
    const foot=current.feet[k],prev=last?.feet[k];
    if(prev){
       if(foot.stepNo!==prev.stepNo+1)continue;
       if(Math.hypot(foot.x-prev.x,foot.z-prev.z)>1.46)continue;
    }else if(!foot.planted)continue;
    if(!hit||foot.lift<hit.foot.lift)hit={k,foot};
 }
 return hit;
}
function crewHillMark(at,f){
 // Project the actual ankle onto the tangent plane. At a steep edge
 // the contact is offset horizontally as well as below the ankle.
 const {x,y,z,lift,normal,bank}=f;
 const q=new THREE.Quaternion().setFromUnitVectors(crewUp,normal);
 q.multiply(new THREE.Quaternion().setFromAxisAngle(crewUp,at.yaw-bank));
 const right=crewV(1,0,0).applyQuaternion(q);
 const ahead=crewV(0,0,-1).applyQuaternion(q);
 const pos=crewV(x,y-lift,z).addScaledVector(normal,-.106).addScaledVector(ahead,.063);
 return {pos,right,ahead,normal,age:0};
}
function crewHillPress(mark,wet,sand,soft,rain,soaked,water){
 // Loam and sand keep the embossing. On a boardwalk it is the water
 // carried by the boots, which quickly dries or is lost in rain.
 const wash=Math.max(wet,rain*.87);
 const damp=sat(soaked+wash*.74);
 const strength=water?.86:sand?.57+.21*wash:soft?.21+damp*.14:.055+.47*damp;
 return {...mark,water,wet:wash,sand,soft,strength,depth:damp,
   duration:water?.93:sand?15.4:soft?5.7:4.4+.87*damp};
}
function crewHillFade(trail,dt,rain){
 if(dt<=0)return;
 let n=0;
 for(const m of trail){
    m.age+=dt*(m.water?1:1+rain*(m.sand?2.1:1.3));
    if(m.age<m.duration)trail[n++]=m;
 }
 trail.length=n;
}
