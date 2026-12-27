/* Five weight shifts. The fingertips and soles are placed before
   solving the shoulders and hips. This keeps the high hand opposite
   the lead boot while climbing and the edge of a skate under load. */
function crewFieldStance(r,a,v){
 const t=a.travel,g=a.climb,j=r.j,S=v.size;
 const u=g?g.age:t.age;
 const h=S.hip+sway();
 function sway(){return .013*Math.sin(u*.062);}
 const hand=(side,x,y,z,pitch,turn,roll)=>{
    const p=j['hand'+side];p.position.set(x,y,z);p.rotation.set(pitch,turn,roll,'ZXY');
 };
 let lift=h,lean=.21,turn=0,bank=0,reach=0,look=0;
 if(g){
    lift-=.091+.034*Math.sin(a.stride*2);
    turn=.319*Math.cos(a.stride);
    lean=.118;bank=.067*v.pace;look=.293;reach=.071;
    for(const d of [-1,1]){
       const arc=d*v.pace;
       hand(d,d*(S.span+.059),lift+S.shoulder+.124+arc*S.upper*1.19,-a.r+.039+.087*Math.max(0,d*Math.cos(a.stride)),
          -.061,d*.057,-d*.294);
    }
 }else if(t.kind===0){
    lean=.543;turn=-.692;lift-=.233;reach=-.068;bank=-.143;
    hand(1,.346,.724,.397,1.942,.156,-.317);
    hand(-1,-.327,1.039,-.56,-.792,.187,.023);
 }else if(t.kind===1){
    const k=ss(0,37,u),wave=Math.sin(Math.PI*k);
    lean=-.158;turn=-.213;bank=.123*wave;look=.267;
    hand(-1,-.509,1.182+.562*k,-.142,.142,-.076,1.209-.965*k);
    hand(1,.54,1.224+.457*k,-.18,-.16,.131,-1.244+.64*k);
 }else if(t.kind===2){
    lean=.236;turn=.739-.214*t.turn;bank=.43*t.turn;
    lift-=.164+.034*Math.sin(.071*u);
    hand(1,.502,.955,-.371,1.047,-.524,-1.271);
    hand(-1,-.571,1.072,.305,1.886,-.42,.741);
 }else{
    const liftOff=ss(t.slack-12,t.slack+11,u);
    turn=.363;lean=-.272+.619*liftOff;lift-=.089;
    look=.134;reach=.056;
    hand(1,.172,1.421+.26*liftOff,-.677,-.777,.04,.027);
    hand(-1,-.098,1.221+.23*liftOff,-.497,-1.02,.118,.377);
 }
 j.hip.position.set(.056*bank,lift,reach);
 j.hip.rotation.set(-.018,turn*.61,bank*.417,'YXZ');
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(-lean,turn,bank,'YXZ');
 j.neck.rotation.set(lean*.64+look,-turn*.81,-bank*.714,'YXZ');
}
function crewFieldFoot(r,a,v,d,contact){
 const S=v.size,t=a.travel;
 if(a.climb){
    const reach=d*v.pace;
    contact.set(d*S.stance*1.648,S.sole+.213-.173*reach,-a.r+.166+.044*Math.max(0,-d*Math.cos(a.stride)));
    return [-.291,-.116*d,.086*d];
 }
 if(t.kind===0){
    contact.set(.18*d,S.sole+(d>0?.125:.057),d>0?.469:-.308);
    return [d>0?-.789:-.167,-d*.191,-.098];
 }
 if(t.kind===1){
    contact.set(.176*d,S.sole+(d<0?.284:.097),d<0?-.253:.241);
    return [-.861,.127*d,0];
 }
 if(t.kind===2){
    contact.set(d*.113,S.sole+.034+Math.min(.047,.028*d*t.turn),-.322*d);
    return [0,.759+.245*d,t.turn*.23];
 }
 contact.set(.253*d,S.sole+(d===1?.289:.163),d>0?.312:-.313);
 return [-.357,-d*.242,0];
}
/* The exact anchor selected in the armory leaves the hand. Its ring
   is also the socket that starts the chain. Turn the tip toward the
   mooring in actor space, then recover the grip for the landing. */
function crewHurlAnchor(r,a,t,gong=false){
 const j=r.j,weapon=gong?j['weapon-1']:j.weapon1,grip=gong?j['hand-1']:j.hand1;
 const target=crewVec(t.line.end);
 target.y+=t.line.enemy?.673:.389;
 const l=ss(0,t.slack,t.age),back=ss(t.max-13,t.max,t.age);
 const toGrip=target.sub(crewVec(a)).applyAxisAngle(crewV(0,1,0),-a.yaw).sub(grip.position);
 const distance=toGrip.length();
 const dir=distance>.001?toGrip.clone().divideScalar(distance):crewV(0,0,-1);
 const reach=Math.max(.03,l*distance-(gong?.458:1.733))*(1-back);
 weapon.position.addScaledVector(dir,reach);
 weapon.position.y+=Math.sin(Math.PI*l)*1.287;
 const Q=new THREE.Quaternion().setFromUnitVectors(crewV(0,1,0),dir);
 weapon.quaternion.slerp(Q,ss(0,7,t.age)*(1-back));
 weapon.rotateY((1-l)*Math.PI*2);
 weapon.scale.setScalar(1);
}
function crewHandPoint(a,rig,name,dx=0,dy=0,dz=0){
 const joint=rig.j[name];
 return crewV(dx,dy,dz).applyQuaternion(joint.quaternion).add(joint.position)
    .applyQuaternion(rig.root.quaternion).add(crewVec(a));
}
