/* Keep the travelling coat on the duelling floor. The miniature under
   it still owns the old pose. The costume and feather are siblings of
   that doll, so a plane or a kite can borrow it without any extra rig. */
function courtCoat(d,t,actor,form){
 const {body,root,j,blade}=actor;
 body.visible=hillClassic;
 if(actor.coat)actor.coat.mesh.visible=!hillClassic;
 if(!hillClassic){
    if(!actor.coat){
       actor.coat=crewHillRig();
       root.add(actor.coat.mesh);
    }
    const r=actor.coat,{p,b}=d;
    r.mesh.position.copy(body.position);r.mesh.quaternion.copy(body.quaternion);
    const step=sat(p.speed/6.4),hurt=ss(0,.29,p.hurt),strike=p.action&&SWORD_MOVES[p.action];
    const swing=strike?.damage?ss(0,strike.wind,p.age)*ss(strike.span,strike.wind,p.age):0;
    const hard=+(p.action==='heavy'||p.action==='finish');
    const effort=Math.max(hurt,.154+.27*step,(.717+.261*hard)*swing);
    crewHillPose(r,j,t,step,effort,hurt*.74);
    courtBoots(r,p,form,d.outcome==='lost');
    const roll=p.action==='roll'?Math.sin(Math.PI*sat(p.age/strike.span)):0;
    const shut=Math.max(hurt,roll,form?.face===undefined?0:1-form.face);
    const ink=CALM?.156:1;
    r.show.set(1,ink*hurt*.77,ink*Math.max(swing*.422,ss(0,.282,p.reward)*.718),0);
    for(const side of [-1,1]){
       r.j['eye'+side].scale.y*=1-.965*shut;
       r.j['brow'+side].rotation.z+=.1*effort*side;
    }
    // Slide the guard between four finger pads. The hilt runs from
    // pommel to blade along -Z. The gap in the fist runs along +Y.
    if(blade.root.visible){
       const inv=body.quaternion.clone().invert();
       const wrap=(side,goal,mix)=>{
          const hand=r.j['hand'+side];
          const grip=goal.clone().sub(body.position).applyQuaternion(inv);
          const align=inv.clone().multiply(blade.root.quaternion);
          align.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI*.5,0,0)));
          if(side>0)hand.position.copy(grip);
          if(form)crewHillReach(r,side,grip,form.weight,crewV(side,-.61,.137));
          hand.quaternion.slerp(align,mix);
          hand.rotateY(-.281*side*mix);
       };
       wrap(1,blade.root.position,1);
       if(form?.over)wrap(-1,courtSecondGrip(blade.root),form.weight);
    }
    if(form?.hands)courtDarnCoat(r,form);
    const look=root.parent.localToWorld(crewV(b.x,d.index===1?1.214:2.324,b.z));
    if(form?.hands)look.lerp(actor.patch.localToWorld(crewV()),form.strength);
    if(form?.thanks)look.lerp(blade.root.localToWorld(crewV(0,.065,-.241)),1-form.lift);
    crewHillGaze(r,look,1-shut);
 }
 courtPlume(actor,d,t,form?.bound);
}
function courtPlume(actor,d,t,bound=false){
 const fall=d.dawn||journal.wick?.fall;
 if(actor.pin)actor.pin.mesh.visible=false;
 if(!fall)return;
 const free=!bound&&!!(d.dawn?d.outcome==='won':journal.duels.kite);
 const silver=free&&d.dawn&&morrowSilverWing(d),key=silver?'silverPin':free?'blue':'bound';
 if(!actor[key]){
    const u=actor[key]=plumeRig(free,silver);
    actor.root.add(u.mesh);
 }
 const r=actor.pin=actor[key],{p}=d,old=hillClassic;
 const hat=old?actor.j.hat:actor.coat.j.hat;
 const motion=CALM?0:sat(p.speed/11),run=CALM?0:t;
 const anchor=plumeBand(hat,old);
 r.mesh.visible=true;
 r.mesh.position.copy(actor.root.worldToLocal(anchor));
 const turn=actor.root.getWorldQuaternion(new THREE.Quaternion()).invert();
 r.mesh.quaternion.multiplyQuaternions(turn,hat.getWorldQuaternion(new THREE.Quaternion()));
 r.mesh.rotateZ(-.821);r.mesh.rotateY(-.139);
 const curl=CALM?0:p.action==='roll'?1:.18*motion;
 r.mesh.rotateX(.219+curl*1.157);
 const size=(old?.68:.796)*hat.getWorldScale(crewV()).x/actor.root.getWorldScale(crewV()).x;
 r.mesh.scale.setScalar(size);
 plumeFlex(r,run,motion,curl);
 r.show.z=CALM?0:Math.max(ss(0,.297,p.reward),p.action==='gale'?.947:0);
}
