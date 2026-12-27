/* Shift the courier's centre of gravity before solving elbows and
   knees. A normal airborne attack always owns its wrists and blade. */
function crewSpringPose(r,v,s){
 const j=r.j,S=v.size,lift=ss(0,17,s.time),dash=s.dash;
 const cut=dash?ss(0,.52,dash)*ss(1.19,.811,dash):0;
 const tuck=dash?Math.sin(dash*Math.PI):.24*ss(0,73,s.time);
 v.tuck=tuck;
 j.hip.rotation.y+=.286*tuck;
 j.chest.rotation.y-=.41*tuck;
 j.chest.rotation.x-=lift*(.186+.313*cut);
 j.chest.rotation.z+=lift*(.27-.731*cut);
 j.neck.rotation.x-=.191*lift;
 for(const d of [-1,1]){
    const hand=j['hand'+d];
    const high=d===1;
    const shoulder=crewV(d*S.span,S.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const arm=crewV(d*(.77+.14*cut),(high?.182:-.771)+cut*(high?.387:.516),.484-(high?1.16:.39)*cut);
    const grip=shoulder.add(arm.setLength((S.upper+S.lower)*(.91-.126*tuck)));
    hand.position.lerp(grip,lift);
    hand.rotation.x-=.472*lift;
    hand.rotation.z+=d*(.917+.448*cut)*lift;
 }
}
