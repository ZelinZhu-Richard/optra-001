/* At rest the courier sculls hands and kicks vertically. A full stroke
   rolls the leading shoulder clear of the water, extends the arm,
   then sweeps it back underneath. The same phase drives the wake. */
function crewStroke(a,t){
 const pace=ss(.156,4.27,Math.hypot(a.vx,a.vz));
 const angle=t*2.146+.522*a.stride+.581*a.slot;
 return {pace,angle};
}
function crewSwimPose(r,a,v){
 const {pace:k,angle:t}=v.stroke=crewStroke(a,v.time);
 const {j}=r,S=v.size;
 const roll=.368*k*Math.sin(t-.386);
 const bob=.025*Math.sin(t*2-.337)+.017*v.breath;
 const pitch=.143+.957*k+bob*1.79;
 j.hip.position.set(.023*Math.sin(t),.307+.099*k+bob,.068*k);
 j.hip.rotation.set(-pitch-.148,.041*Math.sin(t),.61*roll,'XZY');
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(-pitch,.079*Math.cos(t),roll,'XZY');
 j.skirt.rotation.set(.091,.078*Math.cos(t),0);
 const breath=ss(-.18,.87,Math.cos(t*.5));
 j.neck.rotation.set(pitch*.847-.106,-breath*.424*k,-roll*.854,'XZY');
 for(const d of [-1,1]){
    const h=j['hand'+d],fore=Math.cos(t)*d,recovery=-Math.sin(t)*d;
    const start=crewV(d*S.span,S.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const reach=S.upper+S.lower;
    const out=crewV(d*(.157+.291*(1-fore*fore)),-.137+recovery*.517,-fore*.935);
    const tread=crewV(d*(.502+.164*Math.sin(t+.79*d)),-.38+.126*Math.cos(t),-.273+.291*Math.sin(t-.62));
    const p=tread.lerp(out,k).clampLength(.383,.985).multiplyScalar(reach);
    h.position.copy(start).add(p);
    h.rotation.set(-.92+.816*fore*k,-.51*d+.278*recovery,d*(1.189-.63*k),'ZXY');
 }
}
function crewSwimFoot(r,v,d){
 const {j}=r,S=v.size,{pace:k,angle:t}=v.stroke;
 const origin=crewV(d*S.stance,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
 const foot=j['foot'+d];
 const sweep=d*Math.sin(t*3-.373),scull=d*Math.cos(t+.426);
 const offset=crewV(.161*d+.156*scull,-.773+.117*scull,.131+.292*scull);
 offset.lerp(crewV(d*.159,-.247+.263*sweep,.873+.078*Math.cos(3*t)*d),k);
 offset.clampLength(.56,.987).multiplyScalar(S.thigh+S.shin);
 foot.position.copy(origin).add(offset);
 foot.rotation.set(-.51-k*1.091+.213*sweep*k,-d*.174,.089*scull,'YXZ');
 const pole=crewV(d*(.406-.19*k),-.323-.674*k,-1+.667*k);
 crewChain(j,d,false,origin,foot.position,pole,S.thigh,S.shin,S.leg,-d*.077);
}
function crewSwimElbow(v,d){
 const {pace,angle}=v.stroke;
 const recovery=-Math.sin(angle)*d;
 return crewV(d*(.73-.389*pace),.38+pace*(.993+.287*recovery),.26+.224*Math.cos(angle)*d);
}
