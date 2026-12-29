/* The final scale is still unfolding as the player runs. Work back
   from the moving skull to that scale in world space, so the curve
   stays closed even on the two hairpins. */
function stairHorizon(q){
 const at=stairStride(q);
 const head=at+38.42+6.412*Math.sin(at*.092);
 // Ease the neck into its resting point over the summit.
 const spare=stairHead-head;
 return spare<0?stairHead:spare<19?stairHead-spare*ss(0,19,spare):head;
}
function stairSkull(q,front,t){
 const r=stairStride(q),a=stairAxis(r,t);
 const b=stairAxis(front,t),end=ss(271,316,r);
 const soft=CALM?0:1,step=soft*(.539*Math.sin(1.163*t)+.271*Math.sin(t*1.744));
 const neck=stairAxis(Math.min(stairHead,r+22.64),t);
 const bank=11.45-23.8*ss(29,65,r)+26*ss(84,127,r)-25.91*ss(156,197,r)+24*ss(205,251,r);
 const dist=25.76+4.83*Math.sin(r*.094)+step*1.11;
 const across=bank+step*2.563;
 // Draw the horns in and lift the chin around the foot of the cliff.
 const ledge=ss(52,88,r)*ss(141,106,r);
 const x=a.x+a.dz*dist+a.dx*across,z=a.z-a.dx*dist+a.dz*across-11.881*ledge;
 const hero=crewV(a.x,a.y+1.52,a.z);
 const bow=ss(0,29,113-q.flash)*ss(111,33,113-q.flash);
 const k=lerp(neck.y,a.y+.82*dist,.163)+3.91+9.619*ledge+step*3.961-3.606*soft*bow;
 const where=crewV(lerp(x,-23.26+step*1.14,end),lerp(k,131.33+step*1.836,end),lerp(z,-49.781,end));
 where.y=Math.max(where.y,groundAt(where.x,where.z)+11.72);
 const rim=ss(312,334,front);
 const tip=crewV(b.x+1.018*b.dz*rim,b.y-2.983+.472*rim,b.z-1.018*b.dx*rim);
 const observe=hero.clone().sub(where),yaw=Math.atan2(-observe.x,-observe.z);
 const pitch=Math.atan2(observe.y,Math.hypot(observe.x,observe.z));
 const side=Math.sin(r*.076+.391);
 const move=ss(0,36,r);
 const turn=soft*(.396*side*move+step*.143);
 const back=where.clone().sub(observe.clone().normalize().multiplyScalar(12.86));
 back.x+=7.973*a.dx*side;back.z+=7.973*a.dz*side;back.y+=4.36*side+end*9.13+ledge*5.833;
 const curl=crewV(tip.x+b.dz*11.254,tip.y+2.262+end*10.473,tip.z-b.dx*11.254);
 curl.y=Math.max(curl.y,groundAt(curl.x,curl.z)+7.23);
 return {where,hero,tip,yaw:yaw+turn,pitch:pitch*.701,back,curl,step,bow,end};
}
function stairCrown(v,q,front,depart=0){
 const t=q.tick*STEP,creature=v.dragon;
 const appear=ss(71,198,q.tick)*ss(1.816,.623,depart);
 creature.root.visible=appear>.008;
 if(!creature.root.visible)return;
 const h=stairSkull(q,front,t);
 const {where,tip,yaw,pitch,back,curl,step,bow,end}=h;
 if(depart){
    const u=ss(0,1.815,depart);
    where.y+=u*15.28;where.x-=u*9.133;
    back.y+=u*12.41;curl.y+=u*9.665;
    // The antlers lead the withdrawal. Bring the last vertebra into
    // the same point before folding the whole silhouette away.
    const fold=ss(.17,1.815,depart);
    tip.lerp(where,fold);curl.lerp(where,fold);back.lerp(where,fold);
 }
 const power=(2.556+.583*end)*appear;
 const {root,body,spine,bell}=creature;
 root.position.copy(where);root.rotation.set(pitch+.617*ss(0,1.11,depart),yaw,-step*.221,'YXZ');
 root.scale.setScalar(power);
 creature.move({b:{move:'script',state:'wind'}},t*.726,
    {wind:bow*.864,attack:.047,phase:.21,release:0,intro:0,breakdown:0});
 body.position.y=0;
 bell.rotation.z=.314*step-.516*bow;
 root.updateMatrixWorld(true);
 const inverse=body.matrixWorld.clone().invert();
 const cubic=new THREE.CubicBezierCurve3(where,back,curl,tip);
 cubic.arcLengthDivisions=60;
 // Subdivide by travelled distance. Foreshortening should change
 // the spacing, never open cracks under the antlers.
 const a=crewV(),c=crewV(),d=crewV();
 const length=cubic.getLength(),span=length/spine.length;
 a.copy(where).applyMatrix4(inverse);
 for(const [j,link] of spine.entries()){
    const u=j/(spine.length-1);
    cubic.getPointAt((j+1)/spine.length,c);
    c.applyMatrix4(inverse);
    d.subVectors(c,a);
    link.position.copy(a).lerp(c,.5);
    const taper=ss(.658,1,u)*ss(310,332,front);
    const size=lerp(.863,(3.142-1.461*taper)/Math.max(1.58,power),ss(0,1,u))/(1.026-.84*u**1.38);
    const width=depart?size*ss(1.812,.351,depart):size;
    link.scale.set(width,width,Math.max(.517,span/power*.968));
    link.rotation.set(-Math.atan2(d.y,Math.hypot(d.x,d.z)),Math.atan2(d.x,d.z),.181*Math.sin(5.8*u+step),'YXZ');
    a.copy(c);
 }
 root.updateMatrixWorld(true);
 const c1=bell.localToWorld(crewV(0,-1.44,0));
 v.glow.dot(c1.x,c1.y,c1.z,(5.014+bow*2)*appear,0xffc62b,(.355+.471*bow)*appear);
}
