/* The same clerk, courier and lantern get a closer lens than the rest
   of the island. A spotlight at the height of the flame lights both faces. */
function wickDoorScene(f){
 const sc=new THREE.Scene();
 const v={sc,stock:folioStock(),prints:new Map(),cam:new THREE.PerspectiveCamera(32,1,.035,153),
    tuck:crewHillRig(),clerk:wickClerkRig(),shine:chaseGlows(sc,31,441)};
 v.lines=chaseInk(sc,30,1364,false,v.cam);
 sc.add(v.tuck.mesh,v.clerk.mesh);
 v.feet=[v.tuck,v.clerk].map(r=>contact(r.mesh,.926,.763,.816));
 v.lamp=wickLamp(v,sc);wickLightPanes(v,v.lamp,f.q.names,true);
 wickEvening(v);wickShores(v);wickSortingHouse(v);wickLights(v,f);
 v.live=[];v.sky={tick:v.tide,storm:{value:0},night:{value:1},direction:{value:crewV(-.593,.282,-.933).normalize()}};
 v.globe=new THREE.HemisphereLight(0xbcdeff,0x8e7bad,1.273);
 const sun=v.rim=new THREE.DirectionalLight(0x90ddff,3.1);
 sun.position.set(-4.16,3.937,-1.61);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(Q.small?1024:1536);
 Object.assign(sun.shadow.camera,{left:-3.76,right:3.76,top:4.253,bottom:-2.841,near:.317,far:16.4});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00045;sun.shadow.normalBias=.006;
 v.fire=new THREE.PointLight(0xff9647,2.778,3,1.7);
 v.room=new THREE.PointLight(0xffb04d,0,6.88,1.61);
 v.room.position.set(.861,2.261,-1.154);
 v.fill=new THREE.DirectionalLight(0xffebd8,.971);v.fill.position.set(1.9,3.37,4.57);
 sc.add(v.globe,v.fire,sun,v.fill,v.room);
 return v;
}
function wickClearDoor(v){
 if(!v)return;
 // The contacts hang from the actors. Detaching a borrowed skeleton
 // leaves its shadows out of the stage traversal.
 for(const foot of v.feet){foot.geometry.dispose();foot.material.dispose();}
 crewDropRig(v.tuck);crewDropRig(v.clerk);crewDropRig(v.flame);
 for(const release of v.live)release();
 v.rim.shadow.dispose();wickClearStage(v);
}
function wickCloseLens(v,o,f){
 const cam=v.cam,ratio=innerWidth/innerHeight,thin=ss(1.49,.44,ratio);
 const gift=o.g;
 const quiet=f.q.calm;
 const close=ss(.043,2.243,o.t),touch=quiet?0:ss(-.07,1.29,gift),look=quiet?0:ss(1.753,3.629,gift);
 const leave=quiet?0:ss(5.316,10.63,gift),post=ss(9.478,11.794,gift);
 const wide=ss(.932,1.357,ratio),calm=f.q.calm;
 const front=1.241+.084*touch+.069*look;
 const gap=3.658-.628*touch-.224*look;
 const x=calm?.181:lerp(1.976,-.136,close)+.251*touch+.31*look;
 const reach=2.074*thin;
 const eye=crewV(x,lerp(1.86,front+.114,close),lerp(7.087,gap,close)+reach);
 const at=crewV(.042,lerp(1.226,front,close)-.163+.061*touch-.068*thin,0);
 if(!calm){
    eye.lerp(crewV(-2.12,2.481,9.641+4.52*thin),leave);
    at.lerp(crewV(.173,1.488-.081*thin,-.154),leave);
    eye.x-=post*.368;at.x+=wide*post*1.571;
 }
 cam.position.copy(eye);
 cam.aspect=ratio;cam.fov=lerp(33.814+3.217*thin,calm?37.811:29.341+8.84*thin,close)+leave*5.041;
 cam.lookAt(at);
 const right=crewV(1,0,0).applyQuaternion(cam.quaternion),up=crewV(0,1,0).applyQuaternion(cam.quaternion);
 const axis=cam.getWorldDirection(crewV()),tan=Math.tan(cam.fov*DEG*.5);
 let delta=0;
 const enclose=(x,y,z,side=.901)=>{
    const m=crewV(x,y,z).sub(eye),w=m.dot(right),h=m.dot(up);
    const desired=Math.max(Math.abs(w)/(ratio*side),Math.abs(h)/(h>0?.882:.66))/tan;
    delta=Math.max(delta,desired-m.dot(axis));
 };
 for(const [s,p] of [[-1,o.from],[1,o.to]]){
    enclose(p.x+s*.432,1.851,p.z+.075);
    enclose(p.x+s*.395,.819,p.z+.117);
 }
 enclose(o.light.x,quiet?.481:o.light.y-.552+.536*ss(1.78,3.55,gift),o.light.z+.129);
 cam.position.addScaledVector(axis,-delta);
 if(!calm&&gift>2.834&&gift<6.132){
    // Match the clerk's eye line across the little bird. Stay on the
    // same side of the hands as the two-shot, then pull out on takeoff.
    const drift=ss(2.834,6.132,gift);
    const k=ss(1.2,.509,ratio);
    const face=crewV(.281+.089*drift,1.334+.036*drift,.083);
    const path=crewV(-1.536-.349*drift,.112+.051*drift,1.407-.077*drift);
    const reach=Math.max(1.084,.868/ratio);
    cam.position.copy(face).addScaledVector(path,reach);
    cam.fov=26.17+5.14*k;cam.lookAt(face);
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
}
function wickThreshold(f){
 const o=wickPassing(f.arrive,f.gift,f.q.calm),v=f.door;
 const fire=ss(1.19,1.931,o.g),on=ss(1.54,3.716,o.g);
 wickCloseLens(v,o,f);
 v.door.rotation.y=-1.282*o.open;
 v.glass.material.color.setHex(0x203165).lerp(tmpA.setHex(0xfff7cd),on);
 v.tide.value=o.t;v.sunrise.value=ss(4.363,9.115,o.g);
 v.globe.intensity=1.492+.339*fire;
 v.fill.intensity=.992+.594*on;
 v.room.intensity=on*6.796;
 wickShareLight(v,o);
 const lamp=v.lamp.root.position;
 v.fire.position.copy(lamp);v.fire.position.z+=.145;
 v.fire.intensity=1.37+.39*fire+.047*o.swing;
 v.shine.clear();
 v.shine.dot(lamp.x,lamp.y,lamp.z+.214,1.83,wickGold,.408+.036*o.swing);
 v.shine.dot(-7.31,6.17,-23.027,9.31,0xffda68,.8+.164*o.wave);
 v.shine.dot(.856,2.914,-1.256,4.81,0xffac3e,.52*on);
 for(const x of [-.341,2.891])v.shine.dot(x,1.26,-1.217,4.28,0xff913e,.522*on);
 wickRising(v,o,f.q.calm,f.after||0);
 v.shine.finish();
 const post=Q.preferred!=='speed'&&Q.ratio>.857&&Q.far>.77&&(!Q.small||Q.preferred==='detail');
 const subject=o.g>2.834&&o.g<6.132&&!f.q.calm?crewV(.562,1.353,.01):lamp;
 const focus=v.cam.position.distanceTo(subject);
 crewExpose(v,null,{post,focus,blur:3.13*ss(8.7,3.31,focus),bloom:.234+.153*on,calm:f.q.calm});
}
