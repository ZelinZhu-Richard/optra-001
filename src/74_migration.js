/* The lens follows the spine, with a shorter lever arm for the tilt
   than for the bank. Close shots near the courier use the moving deck. */
const skyLook={walkFrom:null,yaw:0,pitch:0,first:true,meter:'',caption:'',whoosh:-1};
function aboveTheClouds(b){
 const k=.49+.51*ss(28,114,b.y);
 const range=Math.hypot(camera.position.x-b.x,camera.position.y-b.y,camera.position.z-b.z);
 scene.fog.near=lerp(scene.fog.near,Math.max(78,range-58),k);
 scene.fog.far=lerp(scene.fog.far,692+Math.max(0,range-146)*1.26,k);
 if(!polarInk.value){
    const h=ss(.12,3.25,b.age)*(1-.39*ss(6.15,13.44,b.age));
    U.uSky0.value.lerp(tmpA.setHex(0xffdf98),h*.84);
    U.uSky1.value.lerp(tmpA.setHex(0xff9877),h*.51);
    U.uSky2.value.lerp(tmpA.setHex(0x367da7),h*.68);
    scene.fog.color.copy(U.uSky0.value).lerp(U.uSky1.value,.204);
    if(b.age<riseSpan){
       const g=ss(1,4.71,b.age)*(1-ss(8.33,riseSpan,b.age));
       U.uSun.value.lerp(tmpSaffron.set(-.18,.28,-.95).normalize(),g).normalize();
    }
    sun.intensity=Math.max(sun.intensity,.694*k);hemi.intensity=Math.max(hemi.intensity,1.218*k);
 }
}
const tmpSaffron=new THREE.Vector3();
function heronCamera(dt,b){
 const album=mode==='photo',l=skyLook,wide=clamp(1.46/camera.aspect,1,3.65);
 const t=b.age,ascent=t<riseSpan&&!CALM&&!album;
 const root=paperBird.byName.breast;
 function lens(eye,target,angle=57,bank=0){
   camera.position.set(eye.x,Math.max(eye.y,2.48),eye.z);
   camera.lookAt(target.x,target.y,target.z);
   camera.rotateZ(bank);
   camera.fov=angle;camera.updateProjectionMatrix();
 }
 CAM.idle+=dt;CAM.dist=album?CAM.want:108;
 const seat=midSheet(root,.5,1.56);
 const local=(x,y,z)=>sheetSpot(root,14.5+x,y,z);
 if(album){
    const d=CAM.dist*(1+.57*(wide-1)),cp=Math.cos(CAM.pitch),yaw=CAM.yaw;
    const pos={x:seat.x+d*cp*Math.sin(yaw),y:seat.y-d*Math.sin(CAM.pitch),z:seat.z+d*cp*Math.cos(yaw)};
    lens(pos,seat,52);return;
 }
 if(ascent&&t<2.97){
    const u=ss(0,3.74,t);
    lens(local(3.29+8.19*u,1.26+6.5*u,-2.44-4.25*u),local(-.3,1.21+.54*u,0),44+u*11);return;
 }
 if(ascent&&t<6.16){
    const u=ss(2.19,6.54,t),m=1+.83*(wide-1);
    const v=(.97-u*1.48),d=(115+38*u)*m;
    lens({x:b.x+Math.sin(v)*d,y:b.y-4-u*20,z:b.z-Math.cos(v)*d},local(0,3,0),49+7*u);return;
 }
 if(ascent&&t<9.21){
    const u=ss(5.75,9.72,t);
    const eye=local(81-u*49,52-u*11,(85+24*u)*(1+.861*(wide-1)));
    lens(eye,local(1,3,4),53+u*9,-.068);return;
 }
 if(l.first||ascent||dt>.5){
    l.first=false;CAM.yaw=l.yaw=birdYaw(b);CAM.pitch=l.pitch=-.408;CAM.idle=4;
 }
 const follow=ss(.69,1.61,CAM.idle);
 const u=ss(9.21,12.64,t);
 const behind=birdYaw(b);
 if(!CALM){
    CAM.yaw+=angDiff(behind,CAM.yaw)*(1-Math.exp(-follow*dt*5.23));
    CAM.pitch=damp(CAM.pitch,-.413+b.pitch*.336,follow*3.8,dt);
 }else {
    CAM.yaw+=angDiff(behind,CAM.yaw)*(1-Math.exp(-follow*dt*4.89));
    CAM.pitch=damp(CAM.pitch,-.405,follow*3,dt);
 }
 const zoom=CALM?0:ss(30,50,b.speed),az=CAM.yaw+(!CALM?.91*(1-u):0);
 const tilt=clamp(CAM.pitch-(CALM?0:.28*(1-u)),-1.35,.23);
 const d=(157+9*zoom+(CALM?7:16*(1-u)))*(1+.641*(wide-1)),ct=Math.cos(tilt);
 const reach=CALM?14:13+5*u;
 const aim={x:b.x+Math.cos(b.heading)*reach,y:b.y+8+(CALM?0:9*b.pitch),z:b.z+Math.sin(b.heading)*reach};
 const eye={x:b.x+Math.sin(az)*ct*d,y:b.y-Math.sin(tilt)*d+5,z:b.z+Math.cos(az)*ct*d};
 lens(eye,aim,CALM?60:62+zoom*6,CALM?0:-b.roll*.171);
}
function skyStory(b){
 const t=b.age;
 const opacity=ss(0,.34,t)*(1-ss(12,12.42,t));
 $('captions').style.opacity=opacity;
 const line=t<.113||t>12.26?'':t<3.46?'“I drew a wing on the back.”':
    t<3.85?'':t<7.07?'“There was no room for an address.”':
    t<7.68?'':'“So I taught the letter to find you.”';
 if(skyLook.caption!==line){skyLook.caption=line;setText('captions',line);}
 if(!CALM&&t>2.85&&skyLook.whoosh<0){
    skyLook.whoosh=0;
    if(AC&&!muted){
       noise(2.84,.173,'lowpass',382,2863,1.33);
       noise(1.61,.196,'bandpass',551,136,.74,.49);
       tone(62,114,2.12,.087,'sine',.08,.83);
    }
 }
}
function skyClothes(){
 const b=paperBird.flight,live=mode==='play',rising=live&&b&&(b.age<riseSpan||b.answer>0);
 if(live){
    show('hud',!rising);show('helper',!rising);
    for(const id of ['bars','captions','skipScene'])show(id,!!rising);
    if(rising){skyLook.caption='';setText('captions','');if(b.answer)answerCaptions(b);else skyStory(b);}
 }
 document.body.classList.toggle('aloft',!!b);
 document.body.classList.toggle('atHelm',!!b&&!b.walk);
 document.body.classList.toggle('inRelay',!!b?.relay);
}
function goWingEvent(k){
 const b=paperBird.flight;
 skyLook.first=true;skyLook.walkFrom=null;
 if(k==='awaken'){
    skyLook.whoosh=-1;
    $('note').classList.remove('on');noteT=0;
    sayT=sayGap=0;$('say').classList.remove('on');sayLast='';
 }
 if(k!=='stroke'){
    clearHands();resetGuidance();resetWingCamera();skyClothes();saveRun();
 }
 if(k==='awaken')bronzeNote(119,.94);
 if(k==='sky'){say(padUI?'Steer with the left stick. Push up to climb.':key('A D to steer. W to climb, S to dive.','Steer with your thumb. Push up to climb.'),4.3);sfx('open');}
 if(k==='walk')say(returnPost.mask===7&&!returnPost.read&&!returnPost.quiet?'Walk to the gold seal on the tail.':'She’ll circle while you explore.',2.64);
 if(k==='helm')say('You have the helm.',2.11);
 if(k==='moor')say('Pale Finch  ·  Landed at the heart.',2.11);
 if(k==='stroke'&&AC&&!muted){
    noise(1.08,.18,'lowpass',2058,320,1.73);
    tone(111,51,.875,.096,'sine',0,.78);
 }
}
