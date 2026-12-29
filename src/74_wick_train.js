/* The nine working carriages accompany a ticket from the Lantern Line.
   A bank of cloud is a moving rail. The chord constraint holds the
   axles at gauge through the two bends, even above the waterfall. */
function wickFlyRail(d){
 const design=[
    [45,27,126],[31,17,89],[35,11,47],[31,6,11],[25,4,-18],[23,10,-48],
    [29,22,-81],[-9,16,-94],[-42,12,-71],[-46,5,-32],[-23,10,-24],
    [-4,11,-23],[17,10,-38],[51,23,-67],[125,55,-37],[129,56,85]
 ];
 const ratio=.424,sub=48;
 const knots=design.map(([x,y,z])=>[x*d/ratio,y/ratio,z/ratio]);
 return {ratio,sub,course:measureLine(knots,sub)};
}
function wickRailSpan(course,sub,u){
 const r=clamp(2.733+.4356*u,1.2,13.7)*sub;
 const i=Math.floor(r);
 return lerp(course.dots[i].s,course.dots[i+1].s,r-i);
}
function wickRailPose(root,q,a,ratio,u,t,aspect){
 const origin=wickBasis(q.names,t),advance=wickBasis(q.names,t+.856);
 const tilt=angDiff(advance.yaw,origin.yaw)*.71+a.d*a.t.meet*.337;
 root.position.set(origin.x,origin.y+78*ss(19.923,21.93,u),origin.z);
 root.rotation.set(Math.atan(origin.slope)*.79,origin.yaw+tilt,0,'YXZ');
 root.scale.setScalar(ratio*(1-.169*ss(1,.37,aspect)));
}
function wickVermilion(v,q,a){
 const {course,sub,ratio}=wickFlyRail(a.d);
 const root=branch(a.root),mat=vermMaterial(false),cloth=vermMaterial(true);
 const bed=lineSkeleton(),head=vermFace(root,mat),cars=vermRoll(root,cloth);
 const plume=vermCut(root,mat,vermFluke);
 const g=new Sheet(false),{gold,jade,navy,red,pine}=vermInk;
 g.box(0,-.734,0,15.47,.471,9.79,navy);
 for(const d of [-1,1]){
    const pos=(x,t,h=0)=>[x,.833-1.533*t+h,d*5.053*t];
    const stripe=(x,b,c,k,col)=>{
       g.quad(pos(x,b,.042),pos(x,c,.042),pos(x+k,c,.042),pos(x+k,b,.042),col);
    };
    for(let i=0;i<13;i++){
       const x=-7.822+1.208*i;
       g.quad(pos(x,0),pos(x,1),pos(x+1.208,1),pos(x+1.208,0),i%2?pine:jade);
       stripe(x,.926,1,1.208,gold);stripe(x,.057,.89,.061,navy);
       stripe(x,.653,.683,1.208,red);
    }
 }
 g.box(0,.763,0,15.72,.213,.274,gold);
 const roofs=vermBatch(root,cloth,g,9,true);
 const M=new THREE.Matrix4();
 return (u,t)=>{
    wickRailPose(root,q,a,ratio,u,t,camera.aspect);
    const length=wickRailSpan(course,sub,u);
    linePose(bed,length,course);
    head.pose(bed.joints[lineCars],t);
    cars(bed,t,length);
    for(let i=0;i<lineCars;i++)roofs.setMatrixAt(i,vermMatrix(M,bed.cars[i]));
    roofs.instanceMatrix.needsUpdate=true;
    const h=linePoint(bed.joints[0].s-4.138,{},course);
    lineBasis(h,h.tx,h.ty,h.tz,.411*Math.sin(3.118*t));vermPlace(plume,h);
    root.updateMatrixWorld(true);
    for(const [i,m] of bed.cars.entries()){
       const a=root.localToWorld(crewV(m.x,m.y-4.5,m.z));
       v.shine.dot(a.x,a.y,a.z,9.721,0xff6a23,.238+.174*Math.cos(2*t+i));
    }
 };
}
