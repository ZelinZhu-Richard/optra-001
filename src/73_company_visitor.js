function crewKeeperPose(r,a,time,options={}){
 const v=crewIroPosture(a,time),m=crewFormOf(a),b=crewBlade(a);
 const u=a.action,t=u?.age||0,k=u?.key;
 const sailing=sat((a.sail||0)/24),parry=k==='draw',rush=k==='dodge'?ss(0,10,t)*ss(55,31,t):0;
 const dance=k==='burst'||k==='chorus'?ss(0,39,t)*ss(m.total,m.cinema+12,t):0;
 const cast=k==='skill'?ss(1,21,t)*ss(57,36,t):0;
 const arc=b.arc?.alpha||0;
 v.custom={hand:crewV(b.grip.r,b.grip.h,-b.grip.f),axis:crewV(b.tr,b.th,-b.tf)};
 v.leap=a.ground?0:3.9*ss(0,16,a.flight||0);
 v.run*=1-ss(0,1,v.leap);
 v.ready=Math.max(dance,cast,parry?ss(0,8,t):arc*.634);
 v.charge=rush*.72;
 v.thrust=Math.max(rush,cast*.56,arc*.369);
 v.hip-=.21*rush+.083*arc+.149*sat((a.fallen||0)/23);
 v.yaw-=Math.sin(b.swing)*arc*.723+cast*.376;
 v.spin=arc*Math.sin(b.swing);
 v.attack=arc*.39+cast*.74;
 v.open=Math.max(sailing,parry?ss(0,7,t):0,dance,cast*.283,
    k==='four'?.463*arc:k==='heavy'?ss(21,36,t)*ss(67,41,t):0);
 v.s={cover:parry};
 r.mesh.visible=true;r.mesh.position.set(a.x,a.y,a.z);
 r.root.rotation.set(0,a.yaw,0,'YXZ');r.root.scale.setScalar(1);
 crewIroBody(r,a,v);crewIroFeet(r,a,v,options.floor);
 crewIroArms(r,a,v,crewIroBlade(r,a,v));
 r.enamel.set(v.open,Math.max(parry&&u.retaliate?.89:0,(a.rain||0)*.21),a.arm?2:0,time);
 r.show.set(a.fade??1,.86*sat((a.flash||0)/16),.752+.355*v.ready,r.ghost?1:0);
}
