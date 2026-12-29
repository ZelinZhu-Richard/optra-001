/* Night mail uses the frozen island, just as the Storm Bell does. The
   lens, the sky and the actors belong to the trip to the window. There
   is no need to move the real courier or borrow the island clock. */
function wickBorrowCamera(){
 return {p:camera.position.clone(),q:camera.quaternion.clone(),up:camera.up.clone(),
       fov:camera.fov,zoom:camera.zoom,near:camera.near,far:camera.far,day:dayT,
       pos:keyLight.position.clone(),color:keyLight.color.clone(),intensity:keyLight.intensity};
}
function wickFlightView(q){
 const sc=branch(scene),bird=branch(sc);
 const v={sc,bird,stock:folioStock(),prints:new Map(),swift:wickSwiftRig(),rider:crewHillRig(),
    lines:chaseInk(sc,41,3260),shine:chaseGlows(sc,45,650),
    silk:[0xb61223,0xf12f18,0xffaa2b].map(a=>sparkRibbon(bird,a,24)),
    home:wickBorrowCamera()};
 bird.add(v.swift.mesh,v.rider.mesh);
 v.counter=crewMothRig('tailor');sc.add(v.counter.mesh);
 v.lamp=wickLamp(v,bird);
 v.seeds=[wickBrooch(sc),wickBrooch(sc)];v.strings=wickLineOfStars(q);
 wickLightPanes(v,v.lamp,q.names,true);
 v.companies=wickCompany(v,q);
 return v;
}
function wickRemoveFlight(v){
 const h=v.home;
 crewDropRig(v.rider);crewDropRig(v.swift);crewDropRig(v.counter);
 for(const r of v.passengers)crewDropRig(r);
 wickClearStage(v);
 wickRestoreCamera(h);
}
function wickRestoreCamera(h){
 camera.position.copy(h.p);camera.quaternion.copy(h.q);camera.up.copy(h.up);
 camera.fov=h.fov;camera.zoom=h.zoom;camera.near=h.near;camera.far=h.far;
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 keyLight.color.copy(h.color);keyLight.position.copy(h.pos);keyLight.intensity=h.intensity;
 lightIsland(h.day,false);U.uTime.value=liveT;
}
function wickFlightSky(q,p){
 const t=q.time;
 const rose=ss(16.838,2,t)+ss(51,65.4,t);
 lightIsland(1-.158*rose,false);
 const tint=(o,a,b)=>o.setHex(a).lerp(tmpA.setHex(b),rose);
 tint(U.uSky0.value,0x9c648a,0xffa66f);
 tint(U.uSky1.value,0x184885,0x9a4783);
 tint(U.uSky2.value,0x061635,0x1b2565);
 tint(sun.color,0xffca96,0xffd38b);
 tint(U.uSunCol.value,0x7cc5ff,0xffbb78);
 tint(hemi.color,0xa0d9ff,0xf0c2c0);
 tint(hemi.groundColor,0x8771ba,0xb7787f);
 tint(scene.fog.color,0x335583,0xc5767e);
 scene.fog.near=58;scene.fog.far=546;
 const a=.255+.676*ss(27,61,t);
 U.uSun.value.set(Math.sin(a),.189,Math.cos(a)).normalize();
 U.uDusk.value=.957-.289*rose;
 hemi.intensity=1.96;
 sun.intensity=2.98+q.flush*(CALM?.12:.436);
 keyLight.color.setHex(0xffe1c2);keyLight.intensity=.93;
 keyLight.position.set(Math.sin(p.yaw+.88)*3.2,2.793,Math.cos(p.yaw+.88)*3.2);
 polarInk.value=.793-.578*rose;polarClock.value=CALM?7:21+t;
 aimSun(p.x,p.y,p.z);
}
function wickScenery(q,p,v){
 const t=12+q.time;
 U.uTime.value=t;U.uRain.value=0;
 U.uMe.value.set(p.x,p.y,p.z);U.uWind.value.set(.53,-.69,11.25);
 wickQuietShore(v,t);
 wickFlightSky(q,p);
 breathe(t);seabirds(t,false);
}
function wickQuietShore(v,t){
 if(!v.hidden){
    turnInk.mesh.visible=TK.root.visible=scarf.m.visible=tuckFoot.visible=letter.grp.visible=false;
    featherGear.dart.visible=featherGear.gustGroup.visible=false;
    swallow.root.visible=swallow.bits.visible=rainMesh.visible=coverStage.visible=titleDust.visible=false;
    drawSlipstream.clear();featherGear.slash.clear();drawGuardianPosts(t,false);
    drawLantern();drawSunRoad();fallLeaves.hide();drawWild();
    v.hidden=true;
 }
}
function wickFlightPicture(q,v){
 const p=wickHorizon(q);
 const {eye,look,fov,roll}=wickLens(q,p,camera.aspect,CALM);
 ++frameNo;
 sparkFloat(camera,eye);camera.fov=fov;camera.zoom=1;
 camera.up.set(0,1,0);camera.lookAt(look.x,look.y,look.z);camera.rotateZ(roll);
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 wickScenery(q,p,v);
 sparkFloat(v.bird,p);
 v.bird.rotation.set(p.pitch,p.facing,p.bank,'YXZ');
 wickSwiftPose(v.swift,q,p);wickRiderPose(v,q,p);wickNeckerchief(v,q,p);
 v.bird.updateMatrixWorld(true);
 v.lines.clear();v.shine.clear();
 wickCompanions(v,q);wickComet(v,q,p);wickStrands(v,q,p);wickInkMoth(v,q);
 v.lines.finish();v.shine.finish();
 const skim=U.uSkim.value.x;
 U.uSkim.value.x=0;
 try{renderWorld(q.time+12);}
 finally{U.uSkim.value.x=skim;}
}
