/* Borrow the live sea and the island. Only the flight frame travels.
   No resident, flame, cloud history or item in the save advances here. */
let stormScene=null;
function skyCourt(){
 if(stormScene)return stormScene;
 const group=branch(scene);
 const ray=makeRavel(group),stays=ravelStays(group),pilot=stormPilot(group);
 return stormScene={
    group,ray,stays,pilot,sky:squallSky(),warning:stormWarnings(group),
    fx:stormFX(group),guide:stormGuide(group),wind:stormWeather(group,pilot)
 };
}
function squallSun(o,t,light=0,flash=0){
 lightIsland(lerp(.904,.37,light),false);
 const c=(a,b,u)=>tmpA.setHex(a).lerp(tmpB.setHex(b),u);
 U.uSky0.value.copy(c(0xb96549,0xffbd72,light));
 U.uSky1.value.copy(c(0x29547c,0xf88e68,light));
 U.uSky2.value.copy(c(0x080e20,0x2566a0,light));
 U.uDusk.value=.701*(1-light);
 scene.fog.near=96;scene.fog.far=638;
 scene.fog.color.copy(c(0x365477,0xe69a78,light));
 hemi.intensity=1.77+flash*.75;
 hemi.color.copy(c(0x95ceff,0xffebc9,light));
 hemi.groundColor.copy(c(0xab769e,0xffb689,light));
 sun.intensity=2.91+flash*2.03+light*.33;
 sun.color.copy(c(0xffb569,0xffdeb8,light));
 U.uSunCol.value.copy(sun.color);
 const a=o.yaw+2.833-.093*Math.sin(t*.107);
 U.uSun.value.set(Math.sin(a),.108+.064*light,Math.cos(a)).normalize();
 keyLight.color.setHex(0xfff4df);keyLight.intensity=1.04+.28*light;
 keyLight.position.set(Math.sin(o.yaw+.4)*3,2.53,Math.cos(o.yaw+.4)*3);
}
function chaseCamera(o,eye,aim,fov,tilt=0){
 const a=carrierPoint(o,...eye),p=carrierPoint(o,...aim);
 camera.position.set(a.x,a.y,a.z);camera.fov=fov;camera.updateProjectionMatrix();
 camera.up.set(0,1,0);camera.lookAt(p.x,p.y,p.z);
 if(tilt)camera.rotateZ(tilt);
 camera.updateMatrixWorld(true);
}
function stormPicture(q,lens={}){
 const {group,ray}=skyCourt();
 const t=lens.t??q.t,r=lens.pose||currentRay(q),o=stormOrbit(t);
 const free=lens.freed||0;
 group.position.set(o.x,o.y,o.z);
 group.rotation.set(o.pitch,o.yaw,0,'YXZ');group.visible=true;
 ++frameNo;
 U.uTime.value=t;
 U.uMe.value.copy(group.position);U.uRain.value=0;
 U.uWind.value.set(.317,-.736,16.1);polarInk.value=0;
 turnInk.mesh.visible=false;drawSlipstream.clear();
 TK.root.visible=scarf.m.visible=tuckFoot.visible=letter.grp.visible=false;
 featherGear.dart.visible=featherGear.gustGroup.visible=false;
 featherGear.slash.clear();drawGuardianPosts(t,false);
 swallow.root.visible=swallow.bits.visible=rainMesh.visible=coverStage.visible=titleDust.visible=false;
 skiffArt(0,t);fallLeaves.hide();breathe(t);seabirds(t,false);
 const take=lens.eye?lens:chaseFraming(q,r,camera.aspect,CALM);
 // An off-centre frustum reserves the lower part for the transport.
 // Keep both the world and the raymarched sky on that same projection.
 const rise=lens.reel||0;
 if(rise){
    const w=2*camera.aspect;
    camera.setViewOffset(w,2,0,rise,w,2);
    if(!lens.eye)take.fov=Math.atan(Math.tan(take.fov*DEG*.5)/(1-rise))*2/DEG;
 }else if(camera.view?.enabled)camera.clearViewOffset();
 stormScene.view=take;
 chaseCamera(o,take.eye,take.at,take.fov,take.roll);
 squallSun(o,t,free,CALM?0:q.shine*.39);
 const sunAim=carrierPoint(o,r.x,r.y,r.z);
 aimSun(sunAim.x,sunAim.y,sunAim.z);
 ray.arrange(q,r,t,free);
 stormScene.pilot(q,t,lens);
 stormScene.wind(q,t,lens);
 stormScene.warning(q,lens.combat!==false&&(!lens.eye||lens.plane));
 stormScene.stays(q,r,t,lens.clearT||0);
 stormScene.fx(q,r,t,lens);
 stormScene.guide(q,t,lens);
 stormScene.sky.compose(t,free,CALM?0:q.fierce*.27+q.shine*.44,rise);
 const skim=U.uSkim.value.x;U.uSkim.value.x=0;
 try{renderWorld(t);}
 finally{
    U.uSkim.value.x=skim;
    stormScene.sky.close();
    keyLight.color.setHex(0xffd196);keyLight.position.set(-2.5,4,3);
 }
}
