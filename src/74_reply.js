/* The Reply. The view rides the same moving deck as the courier.
   No bird or landmark is moved to frame a shot. */
const secondInk={
 cues:[
   [.07,3.86,'“I knew how to draw both wings.”'],
   [4.07,7.81,'“I just wanted you to stay at the table.”'],
   [8.13,13.59,'“Your granddaughter drew this one.”'],
   [14.62,18.08,'“She saved you a seat.”']
 ],
 c:new THREE.Color(),v:new THREE.Vector3(),last:-1
};
function answerCamera(b){
 const t=b.answer,co=Math.cos(b.heading),si=Math.sin(b.heading);
 const narrow=clamp(1.55/camera.aspect,1,3.23);
 const seat=paperBird.byName.pier;
 const close=(u,h,v)=>sheetSpot(seat,b.signed.u+u,h,b.signed.v+v);
 const nearShot=(eye,aim,angle)=>{
    camera.up.set(seat.nx,seat.ny,seat.nz);
    shot(eye,aim,angle);
    camera.up.set(0,1,0);
 };
 const place=(x,h,z,o=b)=>({x:o.x+co*x-si*z,y:o.y+h,z:o.z+si*x+co*z});
 const shot=(eye,aim,fov,bank=0)=>{
    camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim.x,aim.y,aim.z);
    camera.fov=fov;camera.rotateZ(bank);camera.updateProjectionMatrix();
 };
 CAM.bearing=null;CAM.dist=18;
 if(CALM){
    const u=ss(1.41,9.66,t);
    shot(place(-177*narrow,112*narrow,67),place(1,20,63*u),57);return;
 }
 if(t<3.982){
    const u=ss(-.41,4.35,t),d=1+(narrow-1)*.702;
    nearShot(close(-.142+.24*u,1.849+d*.233,(.532+.279*u)*d),
         close(-.505,1.154+.031*u,.013),43+u*6);return;
 }
 if(t<7.914){
    const u=ss(3.29,8.58,t),d=1+(narrow-1)*.45;
    shot(place((.47-u)*122,-24+u*72,(-113-u*39)*d),
         place(8,26+22*u,12+u*37),56+4*u,-.103+.112*u);return;
 }
 if(t<14.371){
    const u=ss(7.33,15.53,t),v=companionOrigin(b);
    const focus={x:lerp(b.x,v.x,.478),y:lerp(b.y,v.y,.52),z:lerp(b.z,v.z,.478)};
    const range=1+(narrow-1)*.894;
    shot(place((-187-51*u)*range,(176-83*u)*range,(-69+107*u)*range,focus),
         focus,54+3*u,-.051+u*.037);return;
 }
 const u=ss(14.09,18.97,t),d=1+(narrow-1)*.46;
 nearShot(close((-1.127+.89*u)*d,1.43+u*.42,(1.67+1.01*u)*d),
      close(-.341,1.282,.11),34+u*4);
}
function answerLight(b){
 const t=b.answer;
 const k=ss(.06,4.22,t)*(1-ss(14.75,replyTime,t));
 const h=ss(4.03,8.48,t)*(1-ss(14.4,17.89,t));
 const c=secondInk.c;
 U.uSky0.value.lerp(c.setHex(0xffc48b),k);
 U.uSky1.value.lerp(c.setHex(0xda6f57),k);
 U.uSky2.value.lerp(c.setHex(0x30255f),k);
 U.uSky0.value.lerp(c.setHex(0x5c4170),h);
 U.uSky1.value.lerp(c.setHex(0x403c70),h);
 U.uSky2.value.lerp(c.setHex(0x112447),h);
 scene.fog.color.lerp(c.setHex(0x232552),1-(1-h)**2);
 U.uDusk.value=lerp(U.uDusk.value,.914,h);
 hemi.color.lerp(c.setHex(0x97c4ff),h*.43);
 sun.color.lerp(c.setHex(0xffcc92),h*.81);
 seaMat.uniforms.uPostLight.value=h;
 polarInk.value=Math.max(polarInk.value,h*.41);
 U.uSun.value.lerp(secondInk.v.set(Math.cos(b.heading+.14),.17,Math.sin(b.heading+.14)).normalize(),h).normalize();
}
function answerCaptions(b){
 const t=b.answer,cue=secondInk.cues.find(([a,z])=>t>=a&&t<z);
 setText('captions',cue?cue[2]:'');
 $('captions').style.opacity=cue?ss(0,.33,t-cue[0])*ss(0,.35,cue[1]-t):0;
 if(!muted&&AC&&!CALM){
    const cross=n=>t>=n&&secondInk.last<n&&t-secondInk.last<.4;
    if(cross(3.533)||cross(7.313))noise(2.17,.112,'bandpass',410,2446,1.18);
    if(cross(8.52))bronzeNote(242,.81);
    if(cross(14.337))noise(1.46,.146,'lowpass',2237,351,.57);
 }
 secondInk.last=t;
}
