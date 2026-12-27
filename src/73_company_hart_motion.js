/* The saddle is the centre of balance. The weight shifts onto the
   haunches before the blow, then the forefeet land on the first active
   tick. A galloping or airborne courier can borrow the same rig. */
function crewHartDrive(a,v){
 const p=v.p,k=v.key,t=p?p.age-p.wind:1000;
 const calm=a.friend||a.guide?0:1,side=p?.sign||a.direction||1;
 const heavy=k==='hartFall'||k==='knell'||k==='hartRing'||k==='snowPrint';
 const brace=p?ss(-p.wind*.87,-36,t)*ss(0,-28,t):0;
 const slam=heavy?ss(-18,0,t)*ss(45,0,t):0;
 const turn=k==='hartRake'&&p?side*(ss(-p.wind*.91,-27,t)*ss(11,-8,t)*1.123
    -ss(-9,25,t)*ss(63,25,t)*.49):k==='hartSpin'?side*(brace*.82-ss(-32,7,t)*ss(162,24,t)*1.08):0;
 const bow=k==='hartRun'?ss(-72,-13,t)*ss(83,50,t):0;
 const rear=calm*Math.max(heavy?brace*(k==='hartFall'?1.03:.749):0,v.rage,.61*(a.stand||0));
 const kneel=Math.max(v.slump,v.dead,a.kneel||0);
 return {rear,slam,turn,bow,kneel,pace:a.track?.pace??v.run,calm,tilt:a.track?.tilt||0,
    leap:a.ground?0:sat(.61+Math.abs(a.vy)*.086),side};
}
function crewHartSteps(j,a,v,f){
 const legs=a.track?.legs;
 const c=Math.cos(a.yaw),s=Math.sin(a.yaw),k=a.track?.k||1;
 const {rear,slam,bow,kneel,leap}=f;
 for(let i=0;i<4;i++){
    const front=i<2,d=i%2?1:-1,leg=legs?.[i];
    const hip=crewV((front?.448:.462)*d,front?.023:.067,front?-1.036:1.064);
    hip.applyQuaternion(j.body.quaternion).add(j.body.position);
    const base=crewV((front?.438:.464)*d,0,(front?-1.116:1.037)-.059*d);
    if(leg&&a.ground){
       const x=leg.x-a.x,z=leg.z-a.z;
       base.set((x*c-z*s)/k,(leg.y-a.y)/k,(x*s+z*c)/k);
    }else if(!a.ground){
       const shift=Math.sin(a.stride+(i===1||i===2?Math.PI:0));
       base.z+=(front?-.32:.293)+shift*.35;
       base.y+=.084+.123*shift;
    }
    const lift=leg?.lift||0;
    if(front){
       base.y+=rear*(1.573+.102*d)+leap*(.68-.164*d);
       base.z+=rear*(.509+.161*d)+kneel*.864+leap*.255;
    }else{
       base.z-=kneel*.553+leap*.403;
       base.y+=leap*(.431+.121*d);
    }
    const foot=j['shoe'+i];
    // Curl the hoof during swing, then land flat rather than toe first.
    const curl=.807*lift*(1-(leg?.phase||0))+(front?rear*.951+kneel*1.311:0)+leap*.37;
    foot.rotation.set(-curl,.121*d,-.037*d*lift);
    foot.position.copy(base);
    if(front)foot.position.y+=.19*kneel;
    const ankle=crewV(0,.211,.016).applyQuaternion(foot.quaternion).add(foot.position);
    // Keep bent legs within reach on a step edge or banked turn.
    const reach=hip.distanceTo(ankle),limit=front?2.703:2.886;
    if(reach>limit){
       const delta=hip.clone().sub(ankle).multiplyScalar(1-limit/reach);
       ankle.add(delta);foot.position.add(delta);
    }
    const wrist=ankle.clone().lerp(hip,front?.343:.378);
    wrist.z+=(front?-.086:.347)+d*.021+lift*(front?-.305:.227);
    wrist.x+=d*(.028+.061*lift);
    if(front){wrist.y+=.236*rear;wrist.z-=.697*rear+.92*kneel+.299*leap;}
    else wrist.z+=.388*kneel+.283*rear;
    const knee=crewBend(hip,wrist,crewV(d*.105,-.03,front?1:-1),front?.737:.962,front?.983:.973);
    crewPoseLink(j['thigh'+i],hip,knee,1,1);
    crewPoseLink(j['shin'+i],knee,wrist,1,1);
    crewPoseLink(j['pastern'+i],wrist,ankle,1,1);
 }
}
function crewHartAdorn(j,a,v,f){
 const {rear,slam,pace,turn,bow,kneel}=f,t=v.time;
 const coat=j.body.quaternion.clone().multiply(j.neck.quaternion);
 const head=coat.clone().multiply(j.head.quaternion);
 const inverse=head.invert(),back=coat.invert();
 const swing=a.track,dx=swing?.wx||0,dz=swing?.wz||0;
 const side=Math.cos(a.yaw)*dx-Math.sin(a.yaw)*dz,drive=Math.sin(a.yaw)*dx+Math.cos(a.yaw)*dz;
 const euler=new THREE.Euler(),turner=new THREE.Quaternion();
 for(let i=0;i<4;i++){
    const d=i>1?1:-1,b=j['bell'+i];
    const wave=Math.sin(t*(i%2?4.39:5.46)+i*1.316);
    const snap=Math.sin(t*8.42+i)*Math.max(v.danger,pace*.71);
    euler.set(wave*(.091+pace*.183)+drive*1.84+snap*.296-.29*rear-.176*bow,
       .083*wave,d*(.063+slam*.296+.051*Math.cos(t*4.67+i))+turn*.54-side*1.46);
    b.quaternion.copy(inverse).multiply(turner.setFromEuler(euler));
    b.scale.setScalar(a.loose&1<<i?.0001:1);
 }
 for(const d of [-1,1]){
    const phase=t*2.48-.87*d;
    const ear=j['ear'+d],eye=j['eye'+d];
    ear.rotation.set(.126+.213*bow,.128*d+d*.19*Math.sin(phase)+d*pace*.341,d*(.19*Math.sin(phase*.796)+.168-.39*kneel));
    const blink=ss(.991,1,Math.cos(t*1.48+.41));
    eye.scale.y=Math.max(.051,1-.823*blink-.421*v.pain-.583*kneel-.93*(a.closed||0));
    j['crown'+d].rotation.set(.016*Math.cos(phase)*pace,.021*d*slam,d*.039*rear);
    for(let i=0;i<9;i++){
       const b=j['silk'+i+'_'+d],n=i/8;
       const flutter=Math.sin(phase*2.14-i*.925+d)*(.069+.079*pace);
       if(!i){
          euler.set(.063-.22*pace+flutter,.781*d+turn*.196,.174*d+.213*pace);
          b.quaternion.copy(back).multiply(turner.setFromEuler(euler));
       }else b.rotation.set(.057*(1.19-pace)+flutter,-d*(i<4?.147:.032)+.061*Math.cos(phase-i*.798)+turn*.041,
          flutter+.107*Math.sin(t*3.22+n*3.17));
    }
 }
}
function crewHartPose(r,a,v){
 const j=r.j,t=v.time,f=crewHartDrive(a,v);
 const {rear,bow,turn,slam,kneel,pace,tilt,leap}=f;
 const pulse=Math.sin(t*2.122),flow=Math.cos(t*1.67),m=a.track;
 const run=m?.blend||0,phase=(m?.phase||0)*2*Math.PI;
 const beat=lerp(m?.span?Math.sin(m.age/m.span*Math.PI):0,.52-.97*Math.cos(phase-2.244),run);
 const rock=run*.116*Math.cos(phase-1.019);
 const recoil=.119*v.pain;
 j.body.position.set(.058*turn+.059*pace*Math.sin(a.stride),2.643+(m?.heave||0)+
    pulse*.023+rear*.368+leap*.093+.089*pace*beat-bow*.233-slam*.278-kneel*1.057,
    .531*rear-.162*slam-.123*bow+.142*kneel);
 j.body.rotation.set(tilt+rock+rear*.669-.091*bow-.103*slam+.036*pace*beat-kneel*.196,
    turn*.299+.036*pace*Math.sin(a.stride),-.144*turn+(m?.roll||0)+.116*v.toss+(a.bank||0));
 j.neck.rotation.set(.04*pulse-.77*rock-.169*run+.093*rear+recoil-.456*bow-.561*slam-.552*kneel-.233*Math.abs(turn)+.021*beat,
    .472*turn+flow*.064,.068*flow+.104*turn);
 const look=a.look||0;
 j.head.rotation.set(-.081+.061*run+flow*.039-rear*.352+recoil-.196*bow-.46*slam+.153*kneel-.21*Math.abs(turn)+.063*pace*beat,
    look+.373*turn+.074*Math.sin(t*.836),-.083*flow+.13*turn-.037*pace*Math.cos(a.stride));
 j.brush.rotation.set(-.342-.413*pace+.452*kneel,.529*Math.cos(t*3.26)+.483*turn,.276*Math.sin(t*4.49));
 crewHartAdorn(j,a,v,f);
 crewHartSteps(j,a,v,f);
}
