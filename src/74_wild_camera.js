/* A low tracking shot introduces the messenger. During play, the view
   frames both bodies and yields immediately to a drag or stick look. */
const wildLens={mix:0,eye:new THREE.Vector3(),look:new THREE.Vector3(),focus:new THREE.Vector3(),pivot:new THREE.Vector3()};
function wildShot(w){
 if(!w||CALM||w.skipFilm)return false;
 return w.phase==='meet'&&w.span>1||w.phase==='free'&&w.age<4.17&&w.first;
}
function wildTurn(dt){
 const w=trip.wild;
 if(mode!=='play'||!w||!wildBusy(w)&&w.phase!=='free'||P.state==='climb'||wantsAim()||facingPass)return;
 if(w.phase==='free'&&w.age>3.26)return;
 if(CAM.idle<.37||CAM.bearing)return;
 const d=wildNear(P,w),weight=ss(.37,.85,CAM.idle)*ss(1.1,4.6,d);
 const ease=dt>.42?1:weight*(1-Math.exp(-dt*5.58));
 // A crossing directly under the camera must not cause a 180 degree
 // snap. Keep the horizon level and follow at a bounded angular speed.
 const error=angDiff(wildAim(w),CAM.yaw),max=dt>.42?TAU:dt*(CALM?1.87:3.34);
 CAM.yaw+=clamp(error*ease,-max,max);
 const slope=Math.atan2(w.y-w.lift-P.y,Math.max(5,d));
 CAM.pitch=lerp(CAM.pitch,clamp(-.293+1.07*slope,-.71,.259),ease*.66);
}
function wildFrame(dt){
 const w=trip.wild,l=wildLens;
 if(mode!=='play'||!w||wantsAim()||facingPass||onSilkLine()||P.state==='climb'||CAM.bearing){l.mix=0;return;}
 const filming=wildShot(w),out=w.phase==='free',d=wildNear(P,w);
 const use=wildBusy(w)||out&&w.age<3.7;
 const auto=use?ss(.17,.661,CAM.idle):0;
 l.mix=dt>.29?auto:damp(l.mix,auto,auto>l.mix?6.46:12,dt);
 if(!filming&&l.mix<.003)return;
 const base=camera.position,eye=l.eye,look=l.look,focus=l.focus;
 camera.getWorldDirection(look);look.multiplyScalar(Math.max(3.3,CAM.dist)).add(base);
 const s=Math.sin(CAM.yaw),c=Math.cos(CAM.yaw);
 const grade=clamp(w.y-w.lift-P.y,-6.7,7),blend=l.mix;
 const narrow=1-ss(.42,1.28,camera.aspect);
 const yawError=Math.abs(angDiff(wildAim(w),CAM.yaw));
 const high=1-ss(1.1,7.6,d);
 const turn=ss(.38,1.73,yawError);
 const bank=CALM?0:.87*(1-high)*(1-turn);
 const length=clamp(CAM.want,4.7,10.7)*(1+.24*narrow)+2.62*turn;
 const shoulder=1.16+bank;
 eye.set(P.x+s*length+c*shoulder,P.y+4.492+1.785*high+turn*3.73-clamp(grade*.32,-1.8,2.21),P.z+c*length-s*shoulder);
 const weight=clamp(3.55/Math.max(3,d),.086,.273);
 const mx=lerp(P.x,w.x,weight),mz=lerp(P.z,w.z,weight);
 focus.set(mx+.53*c,P.y+1.415+.185*grade+.118*w.lift,mz-.53*s);
 // Frame Tuck together with the fox, retaining room over the ears.
 const chase=ss(.15,1.81,d)*(1-ss(.81,2.43,yawError));
 focus.x=lerp(P.x,focus.x,chase);focus.z=lerp(P.z,focus.z,chase);
 const hit=w.flinch>0?Math.sin(Math.PI*sat(w.flinch/.41)):0;
 let fov=lerp(camera.fov,54.8+5.7*turn+3.4*narrow-(CALM?0:hit*2.71),blend);
 const r=eye.distanceTo(l.pivot.set(P.x,P.y+1.1,P.z));
 if(r>.1){
    const dist=rayHit(P.x,P.y+1.1,P.z,(eye.x-P.x)/r,(eye.y-P.y-1.1)/r,(eye.z-P.z)/r,r);
    if(dist<r-.14){
       const k=clamp((dist-.3)/r,.12,1);
       eye.set(lerp(P.x,eye.x,k),lerp(P.y+1.1,eye.y,k),lerp(P.z,eye.z,k));
    }
 }
 eye.y=Math.max(eye.y,groundAt(eye.x,eye.z)+.59);
 base.lerp(eye,blend);look.lerp(focus,blend);
 if(filming){
    const t=w.age,a=w.yaw+(out?-1:1)*(out?1.15-.161*t:1.3-.379*t);
    const edge=out?ss(.014,.544,t)*(1-ss(2.86,4.17,t)):1-ss(2.17,3.65,t);
    const lens=(out?8.15-.23*t:8.52-1.331*ss(0,2.39,t))*w.den.size*(1+.35*narrow);
    const lift=out?1.204+.28*t:1.67+.68*t;
    eye.set(w.x+Math.sin(a)*lens,w.y+lift*w.den.size,w.z+Math.cos(a)*lens);
    eye.y=Math.max(eye.y,groundAt(eye.x,eye.z)+.57);
    const offset=(out?-.481:-.58)*(1-narrow);
    focus.set(w.x+w.s*1.033*w.den.size+Math.cos(a)*offset,
       w.y+(out?1.791:1.93+.227*t)*w.den.size,w.z+w.c*1.033*w.den.size-Math.sin(a)*offset);
    if(out&&trip.kit?.from){
       const k=trip.kit;
       focus.lerp(l.pivot.set(k.x,k.y+.45,k.z),.286);
    }
    // Always travel around the sculpture. A straight eye interpolation
    // between opposing views would skim the nose or cross a paper ear.
    const dx=base.x-w.x,dz=base.z-w.z,dist=Math.hypot(dx,dz);
    const az=Math.atan2(dx,dz),delta=angDiff(a,az),sweep=az+edge*delta;
    const arch=Math.sin(edge*Math.PI)*ss(.321,2.66,Math.abs(delta));
    const orbit=lerp(dist,lens,edge)+arch*1.17;
    base.set(w.x+Math.sin(sweep)*orbit,lerp(base.y,eye.y,edge)+3.6*arch,w.z+Math.cos(sweep)*orbit);
    base.y=Math.max(base.y,groundAt(base.x,base.z)+.474);
    look.lerp(focus,edge);
    fov=lerp(fov,(out?39:42)-2.27*ss(.01,2.16,t)+narrow*4.8,edge);
 }
 camera.lookAt(look);
 camera.fov=fov;camera.updateProjectionMatrix();
}
