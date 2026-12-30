/* The little survivor of the first fall shows the way to Vesper.
   X takes its thread. Flying straight on leaves the familiar landing
   and the fire exactly as they were. The flight tape still finishes
   at the beach before the island begins counting time. */
function diveFriend(f){
 return !CALM&&(!!f.rescue||!f.rehearsal&&!f.race&&!f.board&&!f.drill&&f.q.manual);
}
function diveAhead(f){
 return !!(f&&diveFriend(f)&&!f.dive&&f.q.t<=33.831);
}
function offerDive(f){
 return !!(diveAhead(f)&&!f.paused&&f.q.t>=31.206);
}
function callDive(f){
 if(!offerDive(f))return;
 f.dive={at:f.q.t,offset:crewV(),turn:new THREE.Quaternion(),fov:58};
 firstDiveSound();
}
function diveLift(shot,t){
 return slingLift*ss(Math.max(shot.at,33.117),sparkLand,t);
}
function diveAim(shot,p,t){
 const k=ss(shot.at,shot.at+.374,t);
 const fly=ss(33.095,sparkLand,t);
 const eye=crewV(p.x,p.y,p.z);
 const offset=camera.position.clone().sub(eye);
 // Thread the last bend under the red wing. Aim over the right
 // shoulder, keeping the near end of the silk in the frame.
 const slim=ss(1.07,.46,camera.aspect);
 const look=crewV(-2.299+1.031*slim,3.334+slim,6.247+2.574*slim);
 const roll=.117*Math.sin((t-shot.at)*4.262)*ss(1,.276,fly);
 const old=camera.quaternion.clone();
 camera.position.copy(eye).add(offset.lerp(look,k*fly));
 camera.lookAt(p.x+.613*fly,p.y+1.915+slim*.26,p.z-1.751*fly);
 camera.rotateZ(roll-fly*.044);
 camera.quaternion.copy(old.slerp(camera.quaternion,k));
 camera.fov=lerp(camera.fov,63.174+5.317*slim,k);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 shot.offset.copy(camera.position).sub(eye);
 shot.turn.copy(camera.quaternion);shot.fov=camera.fov;
}
function flyIntoSling(shot){
 if(!slingReady()||shot.offset.lengthSq()<.01)return;
 camera.position.copy(shot.offset).add(P);camera.position.y+=slingLift;
 camera.quaternion.copy(shot.turn);camera.fov=shot.fov;
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 slingStart(true);
}
function diveEnd(side){
 const pin=duelPosts[0].hawk?.bird?.feathers.find(a=>a.d>0);
 if(pin&&pin.wing.parent?.visible)return pin.wing.localToWorld(crewV(.686,0,1.186));
 const p=guardiansHome[0];
 return crewV(p.x+side,p.y+3.47,p.z);
}
function firstDiveLine(v,a,b,t,reach,alpha,shine){
 if(!reach||!alpha)return;
 const span=a.distanceTo(b),slack=Math.min(span*.091,2.351);
 const power=clamp(span*.132,.583,1.366);
 let last=a;
 for(let j=1;j<=44;j++){
    const u=j/44*reach,curve=Math.sin(u*Math.PI),turn=9.66*u-7.631*t;
    const p=a.clone().lerp(b,u);
    p.x+=slack*curve*.349*Math.sin(turn);
    p.y+=slack*curve*(.738+.544*Math.cos(turn));
    p.z+=slack*curve*.217*Math.sin(turn);
    const w=(.016+.057*u)*power;
    wickStitch(v,last,p,w*1.663,w*1.671,0x611130,alpha);
    wickStitch(v,last,p,w,w,0xff3e12,alpha);
    wickStitch(v,last,p,w*.39,w*.39,shine?0xfff8ac:0xffb636,alpha);
    if(!(j%5))v.shine.dot(p.x,p.y,p.z,w*22.181,0xff7f28,alpha*.613);
    last=p;
 }
}
function firstDive(stage,f,lens){
 if(stage.returning)stage.returning.root.visible=false;
 const {q,dive}=f,t=q.t;
 if(t<30.81||t>sparkLand||!diveFriend(f))return;
 const v=stage.returning??=(()=>{
    const root=branch(stage.root);
    return {root,bird:crossBird(root),lines:chaseInk(root,14,434),shine:chaseGlows(root,15,66)};
 })();
 const b=v.bird,age=dive?t-dive.at:-1;
 const hello=ss(30.81,31.578,t),exit=dive?0:ss(33.842,34.552,t);
 const swoop=ss(0,.667,age),slim=ss(1.112,.456,lens.aspect);
 const far=ss(33.889,sparkLand,t);
 const x=.522+.669*(1-hello)+.053*Math.sin(t*5.63)+exit*.847;
 const y=.119+.461*(1-hello)+.189*Math.sin(t*3.278)-.162*slim+.838*exit;
 const home=firstFallSpot(lens,x,y,7.278+1.619*Math.sin(t*3.465)+2*slim);
 const next=crewV(P.x+3.624+Math.sin(t*3.416),P.y+4.947+.337*Math.sin(t*5.47),P.z-7.827);
 const p=home.lerp(next,swoop);
 const aim=diveEnd(q.side);
 const side=slim?.761:1;
 v.root.visible=true;v.lines.clear();v.shine.clear();
 b.visible=true;
 b.position.copy(p);b.rotation.set(.117+.728*exit,.563*(1-swoop)-.547*swoop,
    .266+.369*Math.sin(t*5.281)-TAU*ss(.071,.67,age),'YXZ');
 b.scale.setScalar((.796+.536*swoop)*side*hello*(1-exit)*(1-swoop*far));
 for(const {s,leaf} of b.wings)leaf.rotation.z=s*(.188+.812*Math.sin(14.63*t));
 v.shine.dot(p.x,p.y,p.z,b.scale.x*4.88,0xff5128,.691);
 const knot=b.localToWorld(crewV(0,0,.469));
 const target=aim.clone().lerp(knot,1-swoop*far);
 if(!dive){
    const end=crewV(P.x+1.677,P.y+2.217,P.z-.516);
    firstDiveLine(v,knot,end,t,.627+.141*Math.cos(t*6.96),hello*(1-exit),false);
 }else{
    const hand=hillRig?.worn?hillRig.j.hand1.localToWorld(crewV(.012,0,-.034)):
       TK.j.eR.localToWorld(crewV(0,-.255,0));
    const reach=ss(0,.222,age);
    firstDiveLine(v,hand,target,t,reach,1,true);
    redBurst(v,p,(age-.154)/.468,0xffb224,1.547);
    const tip=plumePiece;
    // Bypass the beach close-up. The hawk feather goes straight
    // into the cap on this branch, including on the classic coat.
    if(tip?.root.visible){
       const plume=tip.plumes[0]?.mesh;
       if(plume?.visible){
          const hat=hillRig?.worn?hillRig.j.hat:TK.j.hat;
          const k=ss(Math.max(dive.at,33.344),34.531,t);
          plume.position.lerp(plumeBand(hat,!hillRig?.worn),k);
          const roll=hat.getWorldQuaternion(new THREE.Quaternion());
          roll.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.219,-.139,-.821,'ZYX')));
          plume.quaternion.slerp(roll,k);
          plume.scale.lerp(crewV(.762,.762,.762),k);
       }
    }
 }
 v.lines.finish();v.shine.finish();
}
