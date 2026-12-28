let hourBow=null;
const hourDown=crewV(0,-1,0);
// Solve in the parent frame. A pole just behind the drawing elbow
// keeps it outside the bag as the archer lifts the shot above the head.
function hourArm(d,p,pole){
 const side=d<0?'L':'R',upper=TK.j['a'+side],elbow=TK.j['e'+side];
 const a=upper.getWorldPosition(crewV()),reach=p.clone().sub(a),l=clamp(reach.length(),.034,.494);
 reach.normalize();
 const distance=(l*l+.24*.24-.255*.255)/(2*l);
 const bend=Math.sqrt(Math.max(0,.24*.24-distance*distance));
 const joint=a.clone().addScaledVector(reach,distance)
    .addScaledVector(pole.addScaledVector(reach,-pole.dot(reach)).normalize(),bend);
 const end=a.clone().addScaledVector(reach,l);
 const turn=new THREE.Quaternion();
 const segment=(b,start,goal)=>{
    const axis=goal.clone().sub(start).normalize();
    b.parent.getWorldQuaternion(turn).invert();
    b.quaternion.setFromUnitVectors(hourDown,axis.applyQuaternion(turn));
 };
 segment(upper,a,joint);segment(elbow,joint,end);
 return elbow.localToWorld(crewV(0,-.255,0));
}
function orielBow(n){
 if(hourBow)hourBow.mesh.visible=false;
 if(!n||!TK.root.visible||!['play','photo','pause','noonEcho'].includes(mode)||['swim','climb'].includes(P.state))return;
 if(!hourBow){
    hourBow=crewTailor('Bow of Hours',hourBowCut,0x72f8ff);
    scene.add(hourBow.mesh);
 }
 const {mesh,j,show}=hourBow;
 const airborne=P.state==='glide',kick=ss(.017,.21,n.kick),lift=ss(0,.238,n.bow),bend=ss(0,.753,n.bow);
 const glow=n.point?n.white:noonDraw(n)==='white';
 const reveal=n.scene==='entry'?ss(1.743,3.03,n.age):n.scene==='won'?ss(2.37,.726,n.age):1;
 if(!reveal)return;
 mesh.visible=true;show.y=CALM?0:kick*.174;show.z=glow?.537:.19*lift+.16*kick;
 const t=n.point||noonTarget(n),goal=crewV(t.x,t.y,t.z);
 const x=P.x,y=P.y,z=P.z,yaw=P.yaw;
 const c=Math.cos(yaw),s=Math.sin(yaw),right=crewV(c,0,-s),up=crewV(0,1,0);
 const gun=crewV(x,y+1.189,z),aim=goal.clone().sub(gun).normalize();
 const cast=airborne?1:Math.max(lift,ss(0,.17,n.kick));
 const aimRot=new THREE.Quaternion().setFromRotationMatrix(M4.lookAt(gun,goal,up));
 const shaft=j.shaft,grip=j.grip;
 let hand,nock;
 if(airborne){
    // The glider becomes the bow stock, leaving both hands on its lines.
    hand=letter.grp.localToWorld(crewV(0,-.337,-.653));
    nock=hand.clone().addScaledVector(aim,-.351-.419*bend);
 }else{
    const lean=n.dash?Math.sin(Math.PI*sat(n.dash.t/.437)):0;
    const high=clamp(aim.y,-.774,.79);
    const p=gun.clone().addScaledVector(right,-.364+cast*.231).addScaledVector(up,-.326*(1-cast)+high*cast*.517-.26*lean);
    p.addScaledVector(crewV(-s,0,-c),.341+.346*cast);
    hand=hourArm(-1,p,crewV(-c,-1.49,s));
    const string=hand.clone().addScaledVector(aim,-.247-.404*bend-.054*kick+.131*(1-cast));
    string.addScaledVector(right,.144+kick*.311);
    const pull=gun.clone().addScaledVector(right,.136).addScaledVector(up,-.21);
    pull.addScaledVector(crewV(-s,0,-c),.356).lerp(string,cast);
    const anchor=hourArm(1,pull,crewV(.374*c+s,.474,c-.374*s));
    nock=hand.clone().addScaledVector(aim,-.275).lerp(anchor,ss(.151,.494,n.bow));
    if(kick>0)nock.lerp(hand.clone().addScaledVector(aim,-.277),kick);
 }
 grip.position.copy(hand);grip.quaternion.copy(aimRot);
 if(!airborne){
    grip.rotateZ(-.82+cast*.349+.139*kick);
    grip.rotateX(-.227*(1-cast)-kick*.093);
 }else grip.rotateZ(Math.PI/2+letter.roll);
 const scale=reveal*(airborne?1.416:1);
 grip.scale.setScalar(scale);
 for(const d of [-1,1]){
    j['limb'+d].rotation.x=d*(bend*.235-kick*.052);
    const tip=j['tip'+d].getWorldPosition(crewV());
    orielBridge(j['string'+d],nock,tip);
 }
 shaft.position.copy(nock);
 shaft.quaternion.setFromRotationMatrix(M4.lookAt(nock,goal,up));
 shaft.scale.setScalar(n.bow>0?1+Math.max(0,hand.distanceTo(nock)-.612):.00001);
}
