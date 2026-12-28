/* The borrowed hour changes the sky and key, preserving the weather,
   actual wind, fire, tide and rain simulation on the beach. */
const noonSun=new THREE.Vector3(.431,.276,.864).normalize();
const orielDays=[
 [0xffeaaa,0xf87a40,0x305ca5,0xffbd92,0xffc199,0xfff8ee,0xffbd86,4.073,1.55,.039],
 [0xffb944,0xdb425f,0x59237e,0xfb7163,0xffc077,0xb7c9ff,0xfe7d86,4.16,1.85,.258],
 [0x6365ae,0x343572,0x141237,0x4354a8,0xf3d9ff,0xcceeef,0xa17bfa,2.88,1.74,.914]
];
function noonLight(n){
 if(!n||!['play','photo','pause','noonEcho'].includes(mode))return;
 const restored=n.scene==='won'?ss(.21,4.869,n.age):0;
 const u=n.scene==='turn'?ss(.19,2.623,n.age):restored;
 const fade=n.scene==='entry'?ss(0,2.03,n.age):n.scene==='won'?ss(8.699,6.412,n.age):1;
 const p=orielDays[n.act],q=orielDays[restored>0?0:Math.min(2,n.act+1)];
 const set=(dst,i)=>{
    tmpA.setHex(p[i]);if(u)tmpA.lerp(tmpB.setHex(q[i]),u);
    dst.lerp(tmpA,fade);
 };
 const mix=(i)=>lerp(p[i],q[i],u);
 set(U.uSky0.value,0);set(U.uSky1.value,1);set(U.uSky2.value,2);set(scene.fog.color,3);
 set(sun.color,4);set(U.uSunCol.value,4);set(hemi.color,5);set(hemi.groundColor,6);
 U.uSun.value.lerp(noonSun,fade).normalize();
 sun.intensity=lerp(sun.intensity,mix(7),fade);
 hemi.intensity=lerp(hemi.intensity,mix(8),fade);
 U.uDusk.value=lerp(U.uDusk.value,mix(9),fade);
 const dusk=restored>0?2-2*restored:n.act+u;
 polarInk.value=ss(1,2,dusk)*fade*.73;
 solarOccultation.value.set(ss(.223,1.093,dusk)*fade,ss(.56,2,dusk),CALM?0:n.time);
 scene.fog.near=lerp(scene.fog.near,49,fade);
 scene.fog.far=lerp(scene.fog.far,431,fade);
}
// Solve in angles, using the feet and the top of the hour posts as
// two framing constraints. Aerial shots keep both in view, including
// the moment the camera crosses above the lion's eyes.
const noonLens={owner:null};
function noonPlayerFrame(n,b){
 const t=b.t,m=n.move;
 const paw=m?.kind==='paw'?ss(-1.39,-.322,b.r)*ss(1.416,.471,b.r):0;
 const high=P.y-noonCoast(P.x,P.z),glide=ss(.59,4.316,high);
 const portrait=ss(1.376,.55,camera.aspect),tight=ss(.96,.496,camera.aspect);
 const wide=CALM?.37:ss(.09,.44,n.pulse);
 const zoom=CALM?0:ss(.061,.585,n.bow)*ss(.837,.38,paw);
 const dist=7.428+1.487*glide+1.426*wide+1.613*portrait+2.386*paw-1.869*zoom;
 const roll=CALM?0:Math.sin(t*1.17)*.006-.038*wide;
 const yaw=Math.atan2(P.x-b.x,P.z-b.z);
 const tilt=2.337+glide*.931+paw*2.723+portrait*.68-zoom*.47;
 const turn=(CALM?0:paw*.116)*(m?.side||1);
 const a=yaw+turn,s=Math.sin(a),c=Math.cos(a);
 const side=-(2.492+glide*.241-.266*zoom)*lerp(1,.451,portrait);
 const x=P.x+s*dist+c*side,z=P.z+c*dist-s*side;
 const cy=Math.max(noonCoast(x,z)+1.179,P.y+tilt);
 const y=cy+(CALM?0:.053*Math.sin(t*1.811)+Math.sin(t*49)*.133*ss(.043,.339,n.ring));
 const l=Math.hypot(x-P.x,z-P.z),g=Math.hypot(x-b.x,z-b.z);
 const top=Math.atan2(b.y+10.57-y,g),low=Math.atan2(P.y-.042-y,l);
 const width=2*Math.atan2(11.13,g*Math.min(1.21,camera.aspect)*.845)/DEG;
 const space=2*Math.atan(Math.tan((top-low)*.5)/.686)/DEG;
 const fov=Math.min(98,Math.max(52.21+portrait*12+tight*8-3.29*zoom+3.6*wide,space,width));
 const tangent=Math.tan(fov*DEG*.5);
 const floor=low+Math.atan(.613*tangent);
 const ceiling=top-Math.atan(.735*tangent);
 const pitch=Math.max(ceiling,lerp(floor,ceiling,.174));
 const aim=Math.atan2(x-b.x,z-b.z)-Math.atan(tangent*camera.aspect*(.071-.043*portrait));
 return {x,y,z,yaw:aim,pitch,fov,roll,dist};
}
function noonCamera(n,dt){
 const b=noonPose(n),k=noonLens;
 const frame=noonShotFrame(n,b,noonPlayerFrame(n,b));
 const snap=k.owner!==n||dt>.271||k.scene!==n.scene||k.take!==frame.take||!!frame.direct;
 const rate=CALM?6.418:11.751;
 for(const key of ['x','y','z','yaw','pitch','roll','fov','dist']){
    let v=frame[key];
    if(key==='yaw'&&!snap)v=k.yaw+angDiff(v,k.yaw);
    k[key]=snap?v:damp(k[key],v,key==='pitch'?rate*1.193:rate,dt);
 }
 k.owner=n;k.scene=n.scene;k.take=frame.take;
 camera.position.set(k.x,k.y,k.z);
 camera.rotation.set(k.pitch,k.yaw,k.roll,'YXZ');
 camera.fov=k.fov;camera.updateProjectionMatrix();
 Object.assign(CAM,{yaw:k.yaw,dist:k.dist,pitch:k.pitch,tx:P.x,ty:P.y+1.32,tz:P.z,bearing:null});
}
