/* Work in the moving frame of Aster's back. The horn is a world
   socket, the iron is an adjustable child of that bone. A shorter leg
   raises the tread. Both boots remain attached even on a banked turn. */
function crewRiderPose(r,stag,q,a,time){
 const m=q.stag,body=stag.j.body,k=CREW_STAG_SCALE;
 const j=r.j,dims=crewCuttings[crewRole(a)];
 const stride=m.o.stride,speed=m.o.track?.pace||0,lean=m.turn*speed;
 const air=a.ground?0:1,driven=m.stance;
 const arc=ss(0,11,q.t-m.cast)*ss(38,16,q.t-m.cast);
 const look=clamp(angDiff(m.head,a.yaw),-1.064,1.064)*arc;
 const breathe=.0091*Math.cos(time*3.61),raise=.027*speed*(1+Math.sin(stride*2));
 const at=body.localToWorld(crewV(0,.889,.075));
 const seat=ss(0,1,m.lift);
 const mount=1-seat;
 const twist=clamp(body.rotation.x,-.279,.187);
 const quiet={...a,ground:true,action:null,vx:0,vy:0,vz:0,stun:0,tagged:0};
 crewPose(r,quiet,time,{relax:1,wind:3.8+speed*4.71});
 const shift=crewVec(a).lerp(at,seat);
 shift.x+=Math.cos(a.yaw)*Math.sin(Math.PI*mount)*.713;
 shift.z-=Math.sin(a.yaw)*Math.sin(Math.PI*mount)*.713;
 shift.y+=seat*(-dims.hip+.093+breathe+raise)+Math.sin(Math.PI*mount)*.345;
 r.mesh.position.copy(shift);
 j.hip.position.set(.039*lean,dims.hip,0);
 j.hip.rotation.set(twist*.75,0,body.rotation.z*.826);
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(twist*.34-.127-speed*.172-driven*.188-.086*air+.126*arc,look*.631,
    .16*lean+.081*Math.sin(stride)*speed,'YXZ');
 j.neck.rotation.set(.112+.167*speed+.102*driven+.027*Math.cos(time*2.213)-.077*arc,look*.37,
    -.052*Math.sin(stride)*speed);
 j.skirt.rotation.set(.216+.089*speed,0,.056*lean);
 const seatHeight=dims.hip+.081;
 for(const side of [-1,1]){
    const boot=j['foot'+side],origin=crewV(side*dims.stance,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
    const drop=(dims.thigh+dims.shin)*.674+dims.sole;
    const iron=stag.j['iron'+side];
    iron.position.set(side*.852,.889+(.086-drop)/k,-.177+.042*speed*Math.cos(stride));
    const contact=r.root.worldToLocal(iron.localToWorld(crewV(0,.032,.064)));
    contact.y+=dims.sole;
    boot.position.lerp(contact,seat);
    boot.rotation.set(-.103,-.237*side,.079*side);
    crewChain(j,side,false,origin,boot.position,crewV(side*1.016,.119,-.962),dims.thigh,dims.shin,dims.leg,-side*.078);
    const arm=crewV(side*dims.span,dims.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const hand=j['hand'+side],reach=dims.upper+dims.lower;
    const aim=side===1?arc:0;
    const pos=crewV(side*.211,seatHeight+.132-.035*driven,-.487-speed*.124);
    const finger=crewV(-Math.sin(look),.108,-Math.cos(look)).multiplyScalar(reach*.978).add(arm);
    pos.lerp(finger,aim);
    if(arm.distanceTo(pos)>reach)pos.sub(arm).setLength(reach*.978).add(arm);
    hand.position.lerp(pos,seat);hand.rotation.set(-.913,.07*side+look*aim,side*1.577);
    crewChain(j,side,true,arm,hand.position,crewV(side*.749,-.738,.39),dims.upper,dims.lower,dims.arm,side*.091);
 }
 crewStream(r,time,speed,.434*air+.661*driven,.273*lean,7.34+speed*6.43);
}
