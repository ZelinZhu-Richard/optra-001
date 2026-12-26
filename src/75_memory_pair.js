/* A smaller courier comes home. Both figures use the paper rigs of
   their adult counterparts. In the embrace the elbows solve against
   points on the child's back, through both moving frames. */
function memoryFamily(set){
 const joint=(parent,x=0,y=0,z=0,paint=null)=>{
    const node=branch(parent||set,x,y,z);
    if(paint){
       const s=new Sheet(false).at(0,0,0);paint(s);
       model(s,{crease:.086,extra:'glow+=c*.097;'},node);
    }
    return node;
 };
 const mum=dressNeighbour({look:2,id:2,ink:[0x613447,0xf3b182,0x3b2237,0x117e80]},joint);
 mum.prop.visible=mum.roof.visible=false;
 const sprig=new Sheet(false);
 for(let i=0;i<6;i++){
    const a=TAU*i/6;
    jewel(sprig,-.208+Math.cos(a)*.064,.411+.064*Math.sin(a),.313,.046,.05,.018,0xffedbe,0xffbe4e);
 }
 jewel(sprig,-.208,.411,.342,.047,.047,.018,0xf46725,0xff411f);
 model(sprig,{crease:.044},mum.head);
 const kid=yesterdayPuppet(set,'now',0);
 const parentShade=contact(set,1.789,1.362,.953);
 const childShade=contact(set,1.218,.971,.887);
 const wrist=new THREE.Vector3(),d0=new THREE.Vector3(0,-1,0),toward=new THREE.Vector3();
 const bend=new THREE.Vector3(),elbow=new THREE.Vector3(),end=new THREE.Vector3();
 const aQ=new THREE.Quaternion(),bQ=new THREE.Quaternion(),kidAt=new THREE.Vector3();
 function embrace(limb,g){
    const {arm,fore,d}=limb;
    // One hand above the bag, one below. Pick the outward elbow
    // solution on each side and clamp a distant wrist at full reach.
    kid.body.localToWorld(wrist.set(.139*d,d>0?.276:-.096,.167));
    mum.body.worldToLocal(wrist);
    toward.subVectors(wrist,arm.position);
    const a=.219,b=.251,r=clamp(toward.length(),.044,a+b-.00006);
    toward.normalize();end.copy(toward).multiplyScalar(r);
    const x=(a*a-b*b+r*r)/(2*r),h=Math.sqrt(Math.max(0,a*a-x*x));
    bend.set(d,-1.436,.021);
    bend.addScaledVector(toward,-bend.dot(toward)).normalize();
    elbow.copy(toward).multiplyScalar(x).addScaledVector(bend,h);
    aQ.setFromUnitVectors(d0,toward.copy(elbow).normalize());
    bQ.setFromUnitVectors(d0,end.sub(elbow).normalize());
    arm.quaternion.slerp(aQ,g);
    fore.quaternion.slerp(aQ.invert().multiply(bQ),g);
 }
 function pose(t){
    const phase=ss(4.593,7.075,t),run=Math.sin(Math.PI*phase);
    const lift=ss(6.81,7.904,t),g=ss(6.395,7.349,t);
    const lean=ss(5.466,6.738,t)*(1-ss(6.91,7.911,t));
    const rock=Math.sin(2.831*t)*lift;
    const sway=Math.sin(2.093*t)*lift;
    const turn=ss(7.19,9.11,t);
    const turnBack=ss(9.01,11.34,t);
    const theta=lerp(-.509,-1.101,phase)-.219*turn+.389*turnBack+.061*rock;
    const wave=ss(2.313,3.96,t)*(1-ss(4.86,5.864,t));
    const pos=mum.root.position;
    pos.set(.23+.129*(1-phase)+.034*sway,.004,-.187);
    mum.root.rotation.y=theta;
    parentShade.position.set(pos.x,.024,pos.z);
    mum.body.position.y=.657-.224*lean+.015*sway;
    mum.body.rotation.set(.336*lean-.087*lift+.017*rock,.06*sway,-.041*lift);
    mum.head.rotation.set(.214-.18*lean+.165*lift+.048*rock,
        .034*Math.cos(t*3.1)+.26*lift,-.057-.218*lift-.056*rock);
    const blink=Math.min(Math.abs(t-4.738),Math.abs(t-6.029),Math.abs(t-10.213));
    mum.eyes.scale.y=Math.max(.065,ss(.026,.087,blink)*(1-.913*ss(7.566,8.21,t)*(1-ss(9.38,9.946,t))));
    for(const step of mum.limbs){
       const {d,arm,fore,thigh,leg,shoe}=step;
       const drop=mum.body.position.y-.079,toe=.062*d;
       const alpha=-Math.atan2(toe,drop),half=Math.acos(Math.min(1,Math.hypot(toe,drop)/.604));
       thigh.rotation.x=alpha-half-mum.body.rotation.x;
       leg.rotation.x=half*2;
       shoe.rotation.x=-alpha-half;
       const hi=d<0?wave:0;
       arm.rotation.set(-.19-.507*hi-.82*lean,0,d*(.197+hi*(1.886+.243*Math.sin(t*8.041))+.371*lean));
       fore.rotation.set(-.392-.099*hi-.36*lean,0,d*hi*(.491+.137*Math.sin(t*7.71)));
    }
    mum.root.localToWorld(kidAt.set(.061*lift,.348*lift+.022*rock,.556-.11*lift));
    const jump=.135*Math.sin(Math.PI*ss(6.54,7.531,t));
    const x=lerp(-.841,kidAt.x,phase);
    const z=lerp(2.616,kidAt.z,phase);
    const stride=(t-4.64)*11.047;
    const y=kidAt.y+jump+.022*run;
    const yaw=lerp(-.394,theta+.363*lift,phase);
    const a={x,y,z,yaw,foot:0,child:true,i:1,pace:5.44*run,turn:0,touch:0,stride};
    poseYesterdayActor(kid,a,null,t);
    kid.root.scale.setScalar(.731);
    kid.shade.visible=kid.ring.visible=kid.marker.visible=false;
    childShade.position.set(x,.029,z);
    childShade.material.opacity=.834*(1-.723*lift);
    kid.body.rotation.set(.091-.22*run-.027*lift,0,.173*lift);
    const j=kid.j;
    j.head.rotation.x=.297+.042*Math.sin(t*2.54)-.403*lift;
    j.head.rotation.z=.168*lift;
    j.hat.rotation.y=.026*lift;j.hat.rotation.z=.058+.044*lift;
    j.hat.scale.setScalar(1-lift*.146);
    for(const [hand,d] of [['L',1],['R',-1]]){
       const hug=ss(5.886,6.861,t);
       const arm=j['a'+hand];
       arm.rotation.x=lerp(arm.rotation.x,1.248+.032*d,hug);
       arm.rotation.z=lerp(arm.rotation.z,-d*(1.183-.706*lift),hug);
       j['e'+hand].rotation.x=.353+.143*lift;
       j['l'+hand].rotation.x=lerp(j['l'+hand].rotation.x,-.164-.189*d+.152*d*rock,lift);
       j['k'+hand].rotation.x-=lift*(.804+.267*d*sway);
    }
    if(g>0)for(const limb of mum.limbs)embrace(limb,g);
 }
 return pose;
}
