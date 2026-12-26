/* A first visit begins over the southern strait. Resolve the last frame
   from the actual gameplay lens. The simulation rests during the approach. */
const finchCut={active:false,eye:new THREE.Vector3(),look:new THREE.Quaternion(),duration:4.61,second:false};
function arriveAtFinch(){
  if(AC)AC.resume();
  const r=finchCut;r.active=true;r.second=false;
  switchTo('play');moveCamera(1);saveRun();
  r.eye.copy(camera.position);r.look.copy(camera.quaternion);r.angle=camera.fov;
  switchTo('dispatch');canvas.focus({preventScroll:true});
  filmT=0;
  document.body.classList.add('finchArrival');
  $('captions').innerHTML='<small>Pale Finch</small>The Unsent';
  if(AC&&!muted){
     noise(2.9,.124,'bandpass',527,2834,.954);
     noise(3.16,.113,'lowpass',351,156,.98,.34);
     bronzeNote(132,.796);
  }
  approachFrame(0);
}
function approachLight(){
 const k=1-ss(1.82,finchCut.duration-.13,filmT);
 const range=Math.hypot(camera.position.x-finch.x-54,camera.position.z-finch.z-32,camera.position.y-17);
 scene.fog.near=lerp(scene.fog.near,Math.max(73,range-50),k);
 scene.fog.far=lerp(scene.fog.far,502+range*.69,k);
 U.uSky0.value.lerp(tmpA.setHex(0xfad695),.655*k);
 U.uSky1.value.lerp(tmpA.setHex(0xe99d88),.779*k);
 scene.fog.color.lerp(tmpA.setHex(0xf4bb8e),.572*k);
}
function endFinchApproach(){
 const r=finchCut;r.active=false;
 document.body.classList.remove('finchArrival');
 $('captions').style.opacity=1;$('captions').textContent='';
 switchTo('play');if(everLocked&&!locked)dragLook=true;
 camera.position.copy(r.eye);camera.quaternion.copy(r.look);
 camera.fov=r.angle;camera.updateProjectionMatrix();
 draw(0);guidance(0);drawBag();drawVane(0);drawStrip(0);
}
function approachFrame(dt){
 const t=filmT+=dt,r=finchCut;
 if(t>=r.duration){endFinchApproach();return;}
 const size=clamp(1.245/camera.aspect,1,2.62),portrait=1-ss(.45,1.14,camera.aspect);
 const cut=2.757;
 if(t<cut){
    const u=t/cut;
    const dist=(198-39*u)*(1+.562*(size-1));
    const angle=1.09-.953*u;
    const p=onFinch(72-Math.cos(angle)*dist,24+(92-44*u)*(1+.36*(size-1)),-Math.sin(angle)*dist);
    const aim=onFinch(54+u*6,7+2*u);
    camera.position.copy(p);
    camera.lookAt(aim.x,aim.y,aim.z);
    camera.rotateZ(-.046+u*.097);camera.fov=48+u*7+portrait*13;
 }else{
    if(!r.second){
       r.second=true;
       if(AC&&!muted){
         noise(1.19,.142,'bandpass',1791,316,.93);
         sfx('open');
       }
    }
    const f=sat((t-cut)/(r.duration-cut)),u=1-(1-f)**2.68;
    const eye=onFinch(-21,20,-4),aim=onFinch(14,12,-1);
    camera.position.copy(eye).lerp(r.eye,u);
    camera.lookAt(aim.x,aim.y,aim.z);camera.quaternion.slerp(r.look,ss(0,1,u));
    camera.fov=lerp(53,r.angle,u);
 }
 $('captions').style.opacity=ss(.102,.494,t)*(1-ss(2.311,2.731,t));
 camera.updateProjectionMatrix();draw(dt);
}
