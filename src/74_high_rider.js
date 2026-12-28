/* Mora banks with her passenger. The shoulder moves first, then
   wrist and tip. The body is pitched forward for horizontal flight. */
function nightNock(r){
 if(!r||!r.held&&!(r.kick&&r.shot))return null;
 const b=r.aim||r.shot;
 return {bow:r.bow,kick:r.kick,white:r.white,ring:0,point:solarArc(b,b.span)};
}
function nightPose(w,r){
 const lean=r.turn/11.93,u=nightLift(r),fly=freeMora()?ss(0,98,r.tick):nightFade(r.tick);
 w.kL=-1.287*fly;w.kR=-1.235*fly;w.lLx=.764;w.lRx=.88;w.lLz=-.337;w.lRz=.337;
 w.by=-.187*fly;w.bx=-.31*fly;w.bz=-.24*lean;
 w.tx=-.124*fly;w.hx=.317*fly;w.hy=-.3*lean;
 w.aLz=-.69-.68*u;w.aRz=.681+.713*u;
 w.aLx=w.aRx=.881-.471*u;w.eL=w.eR=.47;
 const pull=nightNock(r.nacre||r);
 if(pull)noonBowPose(w,pull);
}
function nightCat(r){
 const t=r.tick/120,c=Math.cos(P.yaw),s=Math.sin(P.yaw);
 return {x:P.x-.624*c+.181*s,z:P.z+.624*s+.181*c,y:P.y-.112,
    t,phase:t,air:1,run:0,yaw:P.yaw+Math.PI+.624*Math.sin(t*.512),
    joy:.71,crouch:.461,scale:.74,roll:r.turn*.026};
}
function nightMoth(m,r){
 const {body,actor,mat,wings}=m;
 const {tail,legs,head}=body;
 const free=!!freeMora(),t=r.tick/120,u=free?ss(0,126,r.tick):nightFade(r.tick),beat=nightLift(r);
 const pitch=free?r.tilt:nightSeat(r).pitch,roll=r.turn/-31;
 const phase=t*3.12-.866*beat;
 const speed=CALM?.144:1;
 const size=free?roamSize(r):ss(nightSpan,nightSpan-138,r.tick);
 const scale=.816*ss(0,free?86:138,r.tick)*size;
 actor.visible=scale>.001;
 actor.scale.setScalar(Math.max(.002,scale));
 actor.position.set(P.x,P.y-1.436*scale,P.z);
 actor.rotation.set(-clamp(pitch,-.448,.423)*u,P.yaw+Math.PI,roll,'YXZ');
 body.root.rotation.set(Math.PI*.5+.071*speed*Math.sin(phase),0,0);
 head.root.rotation.set(-.81,.15*Math.sin(t*.619),.27*roll);
 head.eyes.forEach(eye=>eye.scale.y=1);
 head.antennae.forEach((tip,i)=>tip.rotation.set(-.563,(i*2-1)*.287,.056*Math.sin(phase)*speed));
 for(const w of wings){
    moraWingBeat(w,phase,free?.64+.36*size:1,.44,0,CALM);
    const [base,wrist,tip]=w.bones;
    const flap=CALM?0:beat*.43;
    base.rotation.y-=w.d*(.337+flap);
    wrist.rotation.y+=w.d*flap*.276;
    tip.rotation.y+=w.d*.108;
 }
 for(let j=0;j<tail.length;j++)tail[j].rotation.set(.129*speed*Math.sin(phase-j*.56)-.044,
    -.072*roll,.066*Math.sin(t*1.87-j*.329)*speed);
 for(const {hip,foot,d} of legs){
    hip.rotation.set(.127,.124*d,.128*d);foot.rotation.set(.387,0,-.223*d);
 }
 mat.userData.u.uFx.value.set(0,.041,.015+.026*beat,CALM?0:t*.212);
}
