/* Below the Ink shares the actual ocean and two already familiar actors.
   The sea frame turns along the channel. The lens orbits within that
   frame so the paper quill can be photographed from either side. */
function wakeStage(wins){
 const sc=branch(scene),sea=branch(sc),v={sc,sea,folds:[],home:wickBorrowCamera(),eel:finRig(),
    lines:chaseInk(sea,31,4432),shine:chaseGlows(sea,33,538),cues:chaseInk(sea,39,828,true)};
 sea.add(v.eel.mesh);wakeMount(v);
 if(wins)quillSeals(v.blade,wins);
 v.knots=[0,1,2].map(i=>wakeSeal(sea,i));
 return v;
}
function wakeRemove(v){
 crewDropRig(v.rider);crewDropRig(v.eel);crewDropRig(v.white);crewDropRig(v.star);crewDropRig(v.twin);folioFree(v.sc);
 wickRestoreCamera(v.home);
}
function wakeMask(v,q,k,m){
 const free=k.end>=117;
 if(free&&!v.white){v.white=finRig(true);v.sea.add(v.white.mesh);}
 const r=v.fin=free?v.white:v.eel;
 v.eel.mesh.visible=!free;if(v.white)v.white.mesh.visible=free;
 r.mesh.position.set(m.x,m.y,m.z);r.mesh.rotation.set(m.pitch,m.yaw,m.roll,'YXZ');
 r.mesh.scale.setScalar(m.size);
 finBend(r,k.time,m.gape,m.flare,m.sweep,m.sink,m.kick);
 if(free){
    const jaw=-.019+.034*Math.cos(k.time*4);
    r.j.throat.rotation.x+=r.j.chin.rotation.x-jaw;
    r.j.chin.rotation.x=jaw;r.j.crown.rotation.x=-.012;r.show.z=.207;
 }
 r.mesh.updateMatrixWorld(true);
 const joint=(key,x,y,z)=>v.sea.worldToLocal(r.j[key].localToWorld(crewV(x,y,z)));
 v.seals=[joint('crown',1.297,.461,1.351),joint('crown',-1.297,.461,1.351),joint('crown',0,.814,1.976)];
 v.target=v.seals[q.phase];
 v.mouth=free?joint('throat',0,-.69,0):joint('throat',0,.019,1.74);
 if(free)v.clapper=joint('throat',0,-1.14,0);
}
function wakeLens(v,q,k,p,m){
 const {time:t,slim,calm,intro,cut,side,drift,focus,end}=k;
 const bird=v.mount.position,shiver=(calm?0:q.bruise),yaw=side*k.snap*(calm?0:.037);
 const h=slim;
 const eye=crewV(p.x*(.54-.116*h),9.957+h*1.217+p.wing*.383,12.32+3.304*h);
 const look=crewV(p.x*.116,7.622-.846*h+.421*p.wing,-9.447);
 let fov=56+6.15*h;
 let roll=calm?0:.101*p.tilt+.044*Math.cos(t*33)*shiver;
 if(!calm){
    eye.x+=.234*Math.sin(t*51.312)*shiver;
    eye.y+=.158*Math.sin(t*62.428)*shiver;
    fov+=p.wing*2.331-.623*q.hit;
    eye.x+=q.side*intro*(1.483-1.147*h);
    eye.y-=1.746*intro;eye.z-=5.396*intro;
    look.lerp(bird.clone().add(crewV(0,.91,-1.893)),.971*intro);
    roll+=q.side*.11*intro;
    if(k.rise<137){
       const u=k.rise/137;
       const a=q.side*(.55+.93*u);
       const distance=lerp(4.267+1.924*h,9.11+2.17*h,ss(.236,1,u));
       eye.copy(bird).add(crewV(distance*Math.sin(a),1.966+.171*u,-distance*Math.cos(a)));
       look.copy(bird).add(crewV(.128*q.side,1.337-.991*u,0));
       fov=49.32+h*7.28;roll=-q.side*(.06+.11*u);
    }
 }
 if(cut>=0){
    const before=ss(3,124,cut)*ss(444,269,cut);
    const hold=ss(93,199,cut)*ss(273,207,cut);
    const slip=ss(127,273,cut);
    const chase=bird.clone().lerp(v.target,.34+.23*hold);
    chase.y+=.769;
    const sweep=side*(.573+.716*slip-.277*q.phase)+.541*+(q.phase===1)*hold;
    const length=(13.65-5.731*hold)*(1+.51*h);
    const pan=chase.clone().add(crewV(Math.sin(sweep)*length,
       (4.51-3.879*hold)*lerp(1,-.66,q.phase/2)+2.468*hold*+(q.phase===1),Math.cos(sweep)*length));
    const z=ss(175,207,cut)*ss(239,207,cut);
    if(calm){
       eye.lerp(bird.clone().add(crewV(side*3.72,3.331,11.46+h*4.41)),before);
       look.lerp(chase,before);
    }else{
       pan.x+=side*.146*k.snap*Math.sin(k.time*97);
       pan.y+=.114*k.snap*Math.sin(k.time*77);
       eye.lerp(pan,before);look.lerp(chase,before);
       roll+=side*before*(-.191+.444*slip)+yaw;
       fov+=before*(7.314-10.683*hold+4.042*z);
    }
 }
 if(drift){
    eye.z+=2.716*drift;eye.y-=4.217*drift;
    look.y-=3.177*drift;
 }
 if(end>0){
    const watch=ss(69,274,end);
    const reverse=end>=291&&!calm;
    if(reverse&&end<527){
       const a=ss(291,537,end),b=v.mouth;
       eye.copy(b).add(crewV(-side*(4.894-4.76*a),-1.176-1.53*a,-7.861-3.723*h-4.211*a));
       look.copy(b).add(crewV(-side*(.86-.702*h),.314+2.17*a,0));
       fov=43.836+11.181*h;
       roll=-side*.047*(1-a);
    }else if(reverse){
       const push=ss(364,553,end)*ss(983,737,end),pan=ss(324,1093,end);
       eye.set(side*(-4.216+8.416*pan)*(1-.63*h),5.917+1.913*pan,-15.16+2.637*push-8.11*h);
       look.set(side*(2.476-h*.522),7.323+2.347*push+4.6*ss(490,331,end),2.972);
       fov=55.628+10.283*h;
       roll=-.039*side*Math.cos(end*.00937);
    }else{
       const away=calm?ss(239,404,end):0;
       eye.lerp(crewV((.499*side)*h,8.733,19.232+6.268*h+17.134*away),watch);
       look.lerp(crewV(m.x*.413,10.776+2.372*watch-4.572*away,-4.745),watch);
       fov+=watch*4.38;
    }
 }
 camera.position.copy(v.sea.localToWorld(eye));camera.up.set(0,1,0);
 camera.zoom=1;camera.fov=fov;camera.lookAt(v.sea.localToWorld(look));
 camera.rotateZ(roll);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}
function wakeSky(q,v,k){
 const {storm,east,wash,time:t}=k;
 const u=U.uSky0.value;
 U.uTime.value=17+t;U.uRain.value=.663*storm;
 U.uMe.value.set(k.x,6,k.z);U.uWind.value.set(.56,-.731,12.78);
 const day=.831-.461*wash;
 lightIsland(day,false);
 const tint=(to,dawn,ink,blue,home)=>to.setHex(dawn).lerp(tmpA.setHex(ink),storm)
    .lerp(tmpA.setHex(blue),east).lerp(tmpA.setHex(home),wash);
 tint(u,0xff9251,0xc07584,0xf2643d,0xffcf8c);
 tint(U.uSky1.value,0x93598d,0x254176,0x641c61,0x2fabc7);
 tint(U.uSky2.value,0x302655,0x080938,0x0d103f,0x165699);
 tint(U.uSunCol.value,0xffb74a,0x70cfff,0xff892e,0xffdc93);
 tint(sun.color,0xffdeba,0x7abaff,0xffc696,0xffe7c5);
 tint(hemi.color,0xf6d8cd,0x92c9ff,0xffb9a4,0xfff2bf);
 tint(hemi.groundColor,0xb0707d,0x655b8e,0x996581,0x78a3b7);
 tint(scene.fog.color,0xef9963,0x414274,0xa75271,0xffca89);
 scene.fog.near=54+81*wash;scene.fog.far=563-283*storm;
 const angle=.294+k.yaw+.146*Math.sin(t*.619);
 U.uDusk.value=.651+.273*storm-.593*wash;
 U.uSun.value.set(-Math.sin(angle),.143+.104*east+.347*wash,-Math.cos(angle)).normalize();
 hemi.intensity=1.866;sun.intensity=2.987+.732*wash;
 keyLight.color.setHex(0xffe1c2);keyLight.intensity=1.07;
 keyLight.position.set(Math.sin(k.yaw+1)*3.2,3.911,Math.cos(k.yaw+1)*3.2);
 polarInk.value=(.372+.531*storm)*(1-wash);polarClock.value=CALM?7:22+t;
 aimSun(k.x,8,k.z);
 wickQuietShore(v,17+t);
 breathe(t+17);seabirds(t+17,false);
}
/* Keep the camera facing the answering seal, with a margin for the
   guide beside it on a wide page or under it on an upright page. */
function wakePlate(v,q,k,m){
 const free=q.state==='won',slim=camera.aspect<.982;
 const eye=crewV(m.x+q.side*(free?-5:3.176),m.y+1.511,m.z+(free?-1:1)*(free?14.631:21.864));
 const look=crewV(m.x,m.y,m.z);
 let scope=slim?clamp(1/camera.aspect,1,2.8):1;
 if(slim)eye.z=look.z+(eye.z-look.z)*scope*.83;
 camera.position.copy(v.sea.localToWorld(eye));camera.up.set(0,1,0);
 camera.lookAt(v.sea.localToWorld(look));camera.rotateZ(q.side*.074);
 camera.fov=slim?52.83:49.33;
 camera.updateProjectionMatrix();
 const ox=slim?0:Math.min(.253,.382/camera.aspect);
 const oy=slim?-.302:-.034;
 camera.projectionMatrix.elements[8]=-ox*2;
 camera.projectionMatrix.elements[9]=oy*2;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld(true);
}
function wakePicture(v,q,poster=false){
 const k=wakeLine(q,camera.aspect,CALM&&!q.jacket),p=wakeBird(q,k),m=wakeMonster(q,k);
 ++frameNo;
 v.sea.position.set(k.x,0,k.z);v.sea.rotation.y=k.yaw;
 v.sea.updateMatrixWorld(true);
 wakeMask(v,q,k,m);wakePilot(v,q,k,p);wakeLens(v,q,k,p,m);
 v.mount.visible=!poster;
 if(poster)wakePlate(v,q,k,m);
 if(q.jacket){
    const m=camera.projectionMatrix.elements,tall=camera.aspect<1.05;
    m[8]=tall?0:-Math.min(.52,.733/camera.aspect);
    m[9]=tall?-.342:0;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 }
 wakeSky(q,v,k);
 v.lines.clear();v.shine.clear();v.cues.clear();
 const surge=k.calm?.091:Math.min(1,k.danger*.41+k.intro+k.snap+ss(140,213,k.end)*ss(381,236,k.end));
 finBreakers(v,v.fin,k.time,{surge});
 wakeBonds(v,q,k);
 if(k.end>0)wakeResonance(v,k);
 for(const mesh of v.folds)mesh.visible=false;
 const h=wakeHit(q);
 if(h&&h.a.kind!=='quill')wakeBarrier(v,q,k,h);
 if(h?.beat)wakeNeedle(v,q,k,h);
 wakeRebound(v,q,k);wakeCutCue(v,q,k);
 if(q.echo&&!poster)wakeEchoBird(v,q,k);
 else if(v.star)v.star.mesh.visible=false;
 if(q.echo&&!poster&&k.end>=368&&wakeTwinLights(q))wakeSecondBird(v,q,k);
 else if(v.twin)v.twin.mesh.visible=false;
 v.lines.finish();v.shine.finish();v.cues.finish();
 const skim=U.uSkim.value.x;
 U.uSkim.value.x=0;
 try{renderWorld(k.time+17,null,null,v.fin);}
 finally{U.uSkim.value.x=skim;}
}
