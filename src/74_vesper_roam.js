/* Vesper in the open air. Use the same articulated bird, saddle and
   passenger as Saffron. The wingbeat pushes back against the turn. */
function hawkMove(q){
 const n=q.tick,t=n*STEP,age=hawkFlight(q),last=q.at<0?1e4:n-q.at;
 const strike=ss(0,17,age)*ss(94,26,age),reach=ss(0,25,last)*ss(88,38,last);
 const lift=ss(0,138,n),speed=ss(12,35,P.speed),end=q.lit>hawkSix;
 const soar=CALM?0:ss(1,96,last)*ss(297,128,last)*(end?.71:.31);
 const stroke=t*(CALM?.417:1.293)+.176*strike;
 const heat=ss(0,24,last)*ss(195,57,last);
 const heave=(CALM?.27:1)*(.107*Math.sin(4.03*stroke)+strike*.127-.212*reach);
 const dive=ss(-.07,-.76,q.tilt);
 const pitch=clamp(q.tilt*.633,-.571,.439)+.08*strike;
 const bank=-q.turn*(CALM?.195:.717)+soar;
 const receive=end?ss(421,606,last)*ss(873,698,last):0;
 return {yaw:P.yaw,stroke,pitch,bank,heave,dive,lift,speed,heat,strike,reach,last,
    receive,contact:ss(16,91,n),hold:.67*strike,split:reach,slash:ss(8,37,last),j:last-27};
}
function hawkRide(v,q,h){
 const {mount,b,seat}=v,{pitch,bank,yaw,heave,lift,stroke,dive,strike,last}=h;
 const start=1-ss(0,97,q.tick),small=.872-.214*q.low;
 mount.position.set(P.x,P.y,P.z);
 mount.rotation.set(pitch,yaw,bank,'YXZ');
 b.root.position.set((CALM?1:4.51)*start,-.455+heave-1.4*start, -1.643*start-.163*small);
 b.root.scale.setScalar(small*ss(1,34,q.tick));
 seat.scale.setScalar(1.267);
 starFlap(v,stroke,.36*dive+.23*strike,.247*h.speed+.493*strike,q.turn);
 starLinkWing(v,q,start);
 if(!CALM){
    for(const {arm,wing,d} of b.feathers){
       const beat=ss(0,12,hawkFlight(q))*ss(39,13,hawkFlight(q))-.86*ss(15,38,hawkFlight(q))*ss(85,42,hawkFlight(q));
       arm.rotation.z+=d*beat*.341;wing.rotation.z+=d*(.109*beat-.143*dive);
       if(h.heat)b.leaf.light(d,wing.localToWorld(crewV(d*2.431,.16,1.873)),h.heat*1.326);
    }
 }
 starPose(q,h);
 if(h.receive){
    const put=h.receive,l=TK.j,blade=featherGear.blade;
    l.head.rotation.x+=.262*put;
    l.head.rotation.y-=.424*put;
    l.aR.rotation.x=lerp(l.aR.rotation.x,.736,put);
    l.aR.rotation.z=lerp(l.aR.rotation.z,2.391,put);
    l.eR.rotation.x=lerp(l.eR.rotation.x,.173,put);
    inHand(blade,TK,lerp(1.872-.611*h.hold,1.211,put),
       lerp(.043+.572*h.hold,1.287,put),-.381);
    blade.root.scale.multiplyScalar(1+.21*put);
 }
 v.ribbon.sample(featherGear.blade.root,q.tick*STEP,!CALM&&last<53,0xfdb735,'swift',last*STEP);
 starBraid(v,clock,CALM?0:lift*(.528+.421*Math.max(strike,h.heat)));
}
function hawkFliesOff(q){
 const v=starEscort;
 if(v?.seen!==q||!v.root.visible)return;
 const h=hawkMove(q);
 v.end={at:v.b.root.getWorldPosition(crewV()),clock,yaw:h.yaw,stroke:h.stroke,bank:h.bank,book:journal,ground:false};
}
// Keep the rider low while the envelope opens overhead. The flock
// follows the course as the camera arcs, never the player's free look.
function hawkLookout(q,h){
 const tall=ss(1.4,.439,camera.aspect);
 const letter=q.lit>hawkSix?ss(0,143,h.last)*ss(767,518,h.last):0;
 const sweep=!letter||CALM?0:ss(72,286,h.last)*ss(699,422,h.last)*(1-ss(.07,.68,Math.abs(q.turn)));
 return {tall,letter,sweep,orbit:sweep*(.397-.241*tall)};
}
// The optional lookout is a camera move only. No heading or other
// flight input comes from the display. Feel out cliffs with three rays.
function hawkLens(q,dt){
 const h=hawkMove(q),{tall,letter,sweep:arc,orbit}=hawkLookout(q,h);
 const begin=ss(0,143,q.tick);
 const focus=q.at<0?0:ss(0,97,h.last)*ss(211,96,h.last);
 const launch=starLensStart?.q===q?starLensStart:null;
 CAM.bearing=null;CAM.idle+=dt;CAM.silk=CAM.castAim=CAM.cant=0;
 const alpha=dt>.225?1:1-Math.exp(-dt*(CALM?15.715:8.638));
 const gaze=ss(.526,1.219,CAM.idle);
 let yaw=P.yaw+(CALM?0:q.turn*.137-orbit);
 if(launch&&begin<1)yaw=launch.yaw+begin*angDiff(yaw,launch.yaw);
 CAM.yaw+=gaze*alpha*angDiff(yaw,CAM.yaw);
 const dive=clamp(q.tilt*.414,-.397,.298);
 const follow=-.254+dive-.047*tall-(CALM?0:.118*focus);
 const pitch=lerp(follow,-.116-.052*tall+.484*dive,letter);
 CAM.pitch=lerp(CAM.pitch,pitch,alpha*.76*gaze);
 const zoom=1-.19*q.low;
 const span=zoom*(10.911+10.8*tall+1.772*h.speed+3.978*arc);
 const dist=lerp(launch?.dist??6.6,span,begin);
 const a=CAM.yaw,l=dist*Math.cos(CAM.pitch);
 const aim=crewV(P.x,P.y+1.38+.43*tall,P.z);
 const eye=crewV(P.x+l*Math.sin(a),aim.y+.463-dist*Math.sin(CAM.pitch),P.z+l*Math.cos(a));
 const clear=quireCast(aim,eye,.33);
 const k=clear<1?Math.max(.042,clear-.037):1;
 camera.position.copy(aim).lerp(eye,k);
 CAM.dist=k*dist;
 const lead=begin*(1.751+2.246*arc)*gaze;
 CAM.tx=P.x-Math.sin(a)*lead;CAM.tz=P.z-Math.cos(a)*lead;
 CAM.ty=aim.y+lead*(.126+.258*CAM.pitch)+(1.908+2.782*tall)*letter*gaze;
 camera.lookAt(CAM.tx,CAM.ty,CAM.tz);
 if(!CALM)camera.rotateZ(h.bank*.152*gaze);
 CAM.fov=lerp(launch?.fov??58,CALM?60+8.182*tall:63.47+9.831*tall+h.speed*6.661-2.175*h.heat,begin);
 camera.fov=CAM.fov;camera.updateProjectionMatrix();
}
