/* One crane shared between eight very different stages. Lens moves run
   on the presentation clock, even on frames where time almost stops. */
function minuteTripod(aim,eye,fov,roll=0){
 camera.position.set(eye.x,eye.y,eye.z);
 camera.lookAt(aim.x,aim.y,aim.z);camera.rotateZ(roll);
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 CAM.tx=aim.x;CAM.ty=aim.y;CAM.tz=aim.z;
 CAM.yaw=Math.atan2(eye.x-aim.x,eye.z-aim.z);
 CAM.dist=Math.hypot(eye.x-aim.x,eye.y-aim.y,eye.z-aim.z);
}
function minuteFoxLens(m){
 const w=m.unit.data,s=m.step*STEP,narrow=1-ss(.46,1.46,camera.aspect);
 // Hold the horizontal axis across the throw. The nape, hand and
 // returning blade all stay on the same side of the line of action.
 const swing=CALM?0:ss(.1,3.71,s),cut=CALM?0:ss(3.5,5.64,s);
 const orbit=CALM?0:ss(4.65,7.84,s);
 const az=CALM?.279:-.694+1.203*swing+.673*cut-.712*orbit;
 const tilt=CALM?.274:.463-.28*swing+.171*cut-.225*orbit;
 const lead=CALM?.58:.38+.394*swing-.216*cut-.16*narrow*swing;
 const focus=CALM?1.52:1.38+.98*swing-.74*cut;
 const aim={x:lerp(P.x,w.x,lead),y:lerp(P.y,w.y,lead)+focus,z:lerp(P.z,w.z,lead)};
 const rad=(CALM?10.48:12.79-2.93*swing-1.97*cut+2.35*orbit)*(1+.87*narrow);
 const x=Math.cos(tilt)*Math.sin(az),y=Math.sin(tilt),z=Math.cos(tilt)*Math.cos(az);
 const r=Math.max(3.42,rayHit(aim.x,aim.y,aim.z,x,y,z,rad+.4)-.4);
 const eye={x:aim.x+r*x,y:aim.y+r*y,z:aim.z+r*z};
 eye.y=Math.max(eye.y,groundAt(eye.x,eye.z)+.56);
 minuteTripod(aim,eye,53+6*narrow+3*cut,CALM?0:.041*swing-.078*cut+.037*orbit);
}
function minuteDialLens(d,m){
 const a=d.pocket,s=m.step*STEP,t=m.unit.data.tick*STEP;
 const u=CALM?.76:ss(-1,4.4,s),v=CALM?0:ss(3.58,7.79,s);
 a.time=t;
 a.cursor={spin:-1.211+.829*u+.834*v,tilt:-.766+.246*u-.153*v,
    zoom:.32+.176*u-.144*v,follow:true};
 yesterdayCamera(a);
}
function minuteTurnLens(m){
 const q=m.unit.data,s=m.step*STEP;
 const pan=CALM?0:-6.2+8.71*ss(0,3.71,s)-7.25*ss(3.45,7.2,s);
 paintTurnFrame(takeLetterStage(),q,q.time,{pan,shiftY:.187});
}
function minuteStormLens(d,m){
 const q=m.unit.data;
 const lens=filmLens(q,d.cuts,camera.aspect,CALM);
 stormPicture(q,lens);
}
function minuteHomeLens(t){
 const u=CALM?.77:ss(-.46,4.39,t);
 const a=1.011-.89*u;
 const r=(15+58.3*u)*(1+.38*(1-ss(.43,1.38,camera.aspect)));
 const aim={x:LAMP.x,y:LAMP.y+4.18+u*4.91,z:LAMP.z};
 const eye={x:LAMP.x+Math.sin(a)*r,y:LAMP.y+1.74+u*23,z:LAMP.z+Math.cos(a)*r};
 minuteTripod(aim,eye,48.6+3.55*u);
}
/* Eight lanes of rising lanterns. The paper remembers which decisions
   were taken by the audience. No festival flags or route data are set. */
function minuteDawn(d,t){
 const u=CALM?.851:ss(.16,3.54,t),v=CALM?.2:ss(.76,1.92,t)*(1-ss(1.93,2.86,t));
 lightIsland(.963-.182*u,false);
 const sky=(c,a,b)=>c.setHex(a).lerp(tmpA.setHex(b),u);
 sky(U.uSky0.value,0x974964,0xffba74);
 sky(U.uSky1.value,0x343469,0xde614b);
 sky(U.uSky2.value,0x10112d,0x153465);
 U.uSun.value.set(.126,.112,-.9).normalize();
 U.uDusk.value=.86-.29*u;
 scene.fog.color.copy(U.uSky0.value);scene.fog.near=42;scene.fog.far=504;
 hemi.color.setHex(0xa6ccff);hemi.groundColor.setHex(0xff9974);
 hemi.intensity=1.21+v*.49;
 sun.color.setHex(0xffd9a4);sun.intensity=2.14+.76*u;
 U.uSunCol.value.copy(sun.color);U.uRain.value=0;
 polarInk.value=.94-.56*u;
}
function minuteLanterns(d,t){
 const g=printStars.geometry,bulb=beaconCore;
 const pulse=CALM?0:ss(.51,1.49,t)*(1-ss(1.51,2.49,t));
 bulb.visible=skyMail.visible=printStars.visible=true;
 bulb.position.set(LAMP.x,LAMP.y+3.5,LAMP.z);
 bulb.scale.setScalar(24+23*pulse);bulb.material.opacity=.724+.37*pulse;
 let n=0;
 const push=(x,y,z,s,a,glow)=>{
    if(s<.02)return;
    setInst(skyMail,n,x,y,z,Q4.setFromEuler(E3.set(.14*Math.cos(a),a,.139*Math.sin(a*.61))),s);
    g.attributes.position.setXYZ(n,x,y,z+.07);
    g.attributes.radius.setX(n,s*glow);n++;
 };
 const run=CALM?2.4:t;
 for(let j=0;j<8;j++){
    const won=d.reel.proof[j]===2&&d.reel.hands[j]!==MIN_AUTO;
    for(let i=0;i<63;i++){
       const h=hash2(i,j*2),k=hash2(i,46+j),phase=j*TAU/8;
       const rim=i>=21,v=run+.263*h-.122*i;
       if(!rim&&v<0)continue;
       const a=phase+(rim?k*3.76:v*.94+.17*h);
       const r=rim?54+h*136:5.48+(10+k*8)*v;
       const y=rim?-61+149*hash2(i,72+j)+run*4.39:.85+v*(3.44+h*12.37)+.387*v*v;
       const x=LAMP.x+Math.sin(a)*r,z=LAMP.z+Math.cos(a)*r;
       const amp=(.69+.64*h)*(rim?1.09:ss(.13,.97,v))*(won?1.17:1);
       const near=ss(6.1,23.6,Math.hypot(x-camera.position.x,LAMP.y+y-camera.position.y,z-camera.position.z));
       push(x,LAMP.y+y,z,amp*near,a+run,won?6.22:4.96);
    }
 }
 skyMail.count=n;skyMail.instanceMatrix.needsUpdate=true;
 g.setDrawRange(0,n);g.attributes.radius.needsUpdate=g.attributes.position.needsUpdate=true;
 printStars.material.uniforms.px.value=renderer.domElement.height/(2*Math.tan(camera.fov*DEG*.5));
}

function minuteCardLens(m){
 const s=m.step*STEP,a=m.unit.data;
 const slim=1-ss(.46,1.21,camera.aspect);
 if(CALM){cardShot(a);return;}
 const {id}=m.act;
 if(id==='fire'){
    // The first match lights at frame 119. Start over the cuff,
    // follow its arc through the flue, then let the horizon open up.
    const u=ss(-.82,3.25,s),v=ss(3.42,6.66,s),h=ss(1.21,32,P.y-a.score.base);
    const az=-1.796-1.516*u+.761*v+1.009*h;
    const tilt=-.192+.486*u-.475*v+.396*h;
    const rad=(2.725+4.146*u+3.816*v+1.576*h)*(1+.487*slim);
    const lead=.546+1.72*u-1.71*v;
    const aim={x:P.x+.052*lead,y:P.y+1.05+.582*u+.485*h,z:P.z+lead};
    const x=Math.cos(tilt)*Math.sin(az),y=Math.sin(tilt),z=Math.cos(tilt)*Math.cos(az);
    const r=Math.max(1.923,rayHit(aim.x,aim.y,aim.z,x,y,z,rad+.38)-.38);
    const eye={x:aim.x+r*x,y:aim.y+r*y,z:aim.z+r*z};
    eye.y=Math.max(eye.y,groundAt(eye.x,eye.z)+.32);
    minuteTripod(aim,eye,51+3.14*u+6.71*h+slim*6.8,.038-.048*u-.031*v+.051*h);
 }else if(id==='sea'){
    const coast=ss(-.567,2.67,s),jump=ss(2.57,5.48,s),wake=ss(5.1,7.68,s);
    const jumpY=ss(.5,5,P.y);
    const angle=skiff.course+(1-.381*slim)*(1.389-1.893*coast+.676*jump-1.136*wake);
    const tilt=.143+.079*coast-.283*jump+.29*wake+.118*jumpY;
    const r=(6.79+1.417*coast+1.079*jump+1.84*wake+.38*jumpY)*(1+.594*slim);
    const aim={x:P.x-Math.sin(skiff.course)*1.424,y:P.y+1.17-.136*jumpY,z:P.z-Math.cos(skiff.course)*1.424};
    const eye={x:aim.x+Math.sin(angle)*Math.cos(tilt)*r,y:Math.max(.637,aim.y+Math.sin(tilt)*r),
       z:aim.z+Math.cos(angle)*Math.cos(tilt)*r};
    minuteTripod(aim,eye,56.636+jumpY*4.11+slim*4.7,-skiff.heel*.236-.042*coast+.124*jump-.068*wake);
 }else{
    cardShot(a);
    if(id==='wing'){
       camera.projectionMatrix.elements[9]-=.112;
       camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
 }
}
