/* Tuck wears the same coat on both shores. Feed the old traveling
   doll's pivots to the party skin in body space. No portal, hand grip
   or cast point ever has to know which pattern is on the doll. */
function crewHillRig(ghost=false,tone=CREW_CAST[0].color){
 const r=crewTailor('tuck-hill',g=>{
    g.joint(null,'root');
    g.joint('root','hip');g.joint('root','chest');
    g.joint('chest','coat',0,0,0,S=>crewTorso(S,0));
    g.joint('chest','neck');
    crewHeads(g,0,true);crewLegs(g,0);crewSleeves(g,0);
    g.joint('chest','pack',0,.21,.225,crewSatchel);
    g.joint('chest','knot',.096,.433,.123,S=>{
       S.satin(.08).jewel(0,0,0,.087,.064,.076,0xd42e17,8,4);
       S.rod([0,.007,-.018],[.048,.014,.071],.044,.054,0xfa4022,7);
       S.hoop([.025,.009,.023],[.54,.084,1],.057,.004,crewGold,11,4);
    });
 },tone,ghost);
 const {j}=r;
 r.i=r.role=0;
 j.coat.scale.set(1,.99,1);
 j.neck.position.set(0,.625,-.026);
 j.head.scale.setScalar(1.093);
 j.pack.scale.set(1.096,1.09,1.071);
 r.pivot=crewV();r.axis=crewV();
 return r;
}
function crewHillPose(r,J,t,pace=0,effort=0,talk=0){
 const {j}=r,sw=Math.sin(t*2.08);
 j.chest.position.copy(J.torso.position);
 j.chest.quaternion.copy(J.torso.quaternion);
 j.hip.rotation.set(0,j.chest.rotation.y*.31,j.chest.rotation.z*.21);
 j.skirt.rotation.set(-.086-.11*pace,.067*sw,.022*pace);
 j.neck.quaternion.copy(J.head.quaternion);
 j.head.rotation.set(.017*sw,.024*Math.sin(t*.857),.017*Math.cos(t*1.56));
 crewFacePose(r,t,effort,talk);
 const pack=j.pack;
 pack.position.copy(J.bag.position);
 pack.quaternion.copy(J.bag.quaternion);
 pack.rotation.z+=.021*sw;
 const chest=j.chest.quaternion;
 for(const d of [-1,1]){
    j['pupil'+d].position.set(0,0,0);
    const k=d<0?'L':'R',arm=J['a'+k],elbow=J['e'+k],leg=J['l'+k],knee=J['k'+k];
    const upper=j['upper'+d],fore=j['fore'+d],hand=j['hand'+d];
    // Both sleeves share the old elbow. Only the shoulder moves inward
    // to accommodate the narrower chest of the double-breasted coat.
    const start=r.pivot.set(.193*d,.396,0).applyQuaternion(chest).add(j.chest.position);
    const mid=r.axis.copy(elbow.position).applyQuaternion(arm.quaternion).add(arm.position)
       .applyQuaternion(chest).add(j.chest.position);
    crewPoseLink(upper,start,mid,1,.28,d*.108);
    fore.position.copy(mid);
    fore.quaternion.copy(chest).multiply(arm.quaternion).multiply(elbow.quaternion);
    fore.scale.set(1,.255/.311,1);
    hand.position.set(0,-.255,0).applyQuaternion(fore.quaternion).add(mid);
    hand.quaternion.copy(fore.quaternion);
    hand.rotateX(Math.PI/2);hand.rotateY(-d*.28);
    const thigh=j['thigh'+d],shin=j['knee'+d],foot=j['foot'+d];
    thigh.position.copy(leg.position);thigh.quaternion.copy(leg.quaternion);
    thigh.scale.y=-knee.position.y/.356;
    shin.position.copy(knee.position).applyQuaternion(leg.quaternion).add(leg.position);
    shin.quaternion.copy(leg.quaternion).multiply(knee.quaternion);
    shin.scale.y=.278/.355;
    foot.position.set(0,-.278,0).applyQuaternion(shin.quaternion).add(shin.position);
    foot.quaternion.copy(shin.quaternion);
    foot.rotateY(-d*.103);
 }
 return r;
}
function crewHillReach(r,d,grip,mix,pole,tilt=.02){
 const {j}=r,palm=j['hand'+d],shoulder=crewV(.193*d,.396,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
 const dest=palm.position.clone().lerp(grip,mix);
 const near=j['fore'+d].position.clone();
 const bend=crewBend(shoulder,dest,pole,.283,.312);
 near.lerp(bend,mix);
 crewPoseLink(j['upper'+d],shoulder,near,1,.28,.108*d);
 crewPoseLink(j['fore'+d],near,dest,1,.311,0);
 palm.position.copy(dest);palm.quaternion.copy(j['fore'+d].quaternion);
 palm.rotateX(Math.PI/2);palm.rotateY(-d*.28);palm.rotateZ(tilt*mix);
}
