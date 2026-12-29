/* Turn Carmine's broken seal into a broad fluted stamp, pressed face
   upward so the rescued flock leaves three pinpricks of light. */
function redRaft(parent){
 const plate=new Sheet(false);
 plate.ring(40,.946,-.224,1.194,-.156,0x2a173a,0x811025)
    .disc(40,.949,-.225,0x56152a,-1)
    .ring(40,1.194,-.156,1.235,-.128,0xff9c14,0xffdf55)
    .ring(40,1.235,-.128,1.259,-.032,0x9a1225,0xf53813)
    .ring(40,1.259,-.032,1.193,0,0xff6624,0xffac23)
    .disc(40,1.194,0,0xb50719,1)
    .disc(40,1.126,.005,0xffc535,1)
    .disc(40,1.098,.009,0xe32311,1)
    .disc(40,.946,.013,0x9b0924,1)
    .disc(40,.911,.017,0xde1d12,1);
 stampWax(plate,'Star',.916,.024,0xffce4c);
 stampWax(plate,'Star',.729,.03,0xf35a18);
 stampWax(plate,'Star',.566,.036,0xffea8c);
 for(let i=0;i<30;i++){
    const a=i*TAU/30,x=Math.sin(a),z=Math.cos(a);
    plate.at(1.225*x,-.079,1.225*z,a).box(0,0,0,.137,.104,.156,0xf42612,0xff631e);
    plate.at(1.026*x,.017,1.026*z,a).box(0,0,0,.044,.018,.073,0xffd446);
 }
 for(let i=-1;i<=1;i++){
    plate.at(.44*i,.032,1.019-.104*i*i).ring(8,.142,-.032,.107,.021,0x861221,0xffcf48)
       .disc(8,.106,.022,0x381833,1);
 }
 return flatModel(plate,parent);
}
function redAction(q){
 const n=q.tick,m=q.marks[q.next];
 const guard=m?.cut?ss(-1,10,n-m.cut)*ss(175,133,n-m.hit):0;
 const block=m?.hit?ss(-2,12,n-m.hit)*ss(63,19,n-m.hit):0;
 const send=m?.wing?ss(0,29,n-m.wing)*ss(96,43,n-m.wing):0;
 return {guard:guard*(1-send),block,send};
}
function redSurf(q){
 const n=q.tick,drift=clamp(q.drift/14,-1,1);
 const k=ss(417,491,n)*ss(1465,1372,n),wave={};
 const route=starRoute(q,n,redRoute);
 const ride=k*ss(1.622,.917,P.y);
 const depth=seaLevel(P.x,P.z,wave),c=Math.cos(P.yaw),s=Math.sin(P.yaw);
 const tilt=CALM?0:ride;
 const pitch=.246*Math.sin(route.pitch)*ss(0,77,n)*ss(1705,1622,n)+
    tilt*Math.atan(-s*wave.dx-c*wave.dz);
 const bank=(CALM?-.066:-.263)*drift*k+tilt*Math.atan(c*wave.dx-s*wave.dz);
 const y=P.y+(depth-.493)*ride;
 return {pitch,bank,y,drift,ride};
}
function redPose(q){
 const {body,root,j}=TK,n=q.tick,{pitch,bank,y,drift,ride}=redSurf(q);
 const {guard,send,block}=redAction(q);
 const crouch=ss(0,21,n)*ss(73,26,n)+ss(408,501,n)*ss(577,520,n)+ss(1589,1677,n)*ss(1708,1682,n);
 const bend=.297+.381*crouch+.176*block+.247*guard+.056*ride;
 root.rotation.set(pitch,P.yaw,bank,'YXZ');
 root.position.set(P.x,y,P.z);
 body.scale.set(1,1,1);body.position.y=.721-.219*bend;
 body.rotation.set(-.167-.173*crouch+.197*block,.466-.493*guard+.392*send,0,'ZXY');
 j.torso.rotation.set(-.076+.031*guard,-.613+.819*guard-.466*send,-.168*drift+.084*send);
 j.head.rotation.set(.249+.174*crouch,.167-.341*guard,-.056*drift);
 j.aL.rotation.set(-.732+.842*guard+1.726*send,.062,-1.034+.293*guard-.314*drift);
 j.eL.rotation.set(.37+.451*guard,.316,.228);
 j.aR.rotation.set(-.19+1.021*guard+.614*send,0,.897-.514*guard+.434*send);
 j.eR.rotation.set(.531+.704*guard-.263*send,0,-.181);
 for(const d of [-1,1]){
    const s=d>0?'R':'L';
    j['l'+s].rotation.set(.186+.622*bend-.306*d,-.13*d,d*.287);
    j['k'+s].rotation.set(-1.176*bend,0,0);
 }
 // Keep the lower sole on the stamping plane as the knees compress.
 const sole=k=>root.worldToLocal(k.localToWorld(crewV(0,-.386,-.045))).y;
 body.position.y+=.055-Math.min(sole(j.kR),sole(j.kL));
}
function redQuill(v,q){
 const {guard,send,block}=redAction(q),n=q.tick;
 const hand=hillRig?.worn?hillRig.j.hand1.localToWorld(crewV(.01,0,-.019)):
    TK.j.eR.localToWorld(crewV(0,-.263,-.018));
 const blade=v.blade.root,size=ss(0,67,n)*ss(1697,1581,n);
 blade.visible=size>.001;
 blade.position.copy(hand);
 blade.rotation.set(.166+.393*guard+.192*block+.463*send,
    -1.652+1.747*guard-.657*send,-.531-.228*guard+.421*send,'YXZ');
 blade.quaternion.premultiply(TK.root.quaternion);
 blade.scale.setScalar(size);
 v.sweep.sample(blade,n*STEP,!CALM&&(guard>.01&&guard<.99||send>.01),send?0xffbc1a:0x58ecff);
 return blade.localToWorld(crewV(.16,.013,-1.91));
}
