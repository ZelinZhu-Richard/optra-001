/* The right arm reaches for the actual socket. A shallow parabola stores
   a slack line. Fit its arc length to the slack with bounded bisection,
   then weave two alternating edge colours into a camera-facing ribbon. */
const silkCord=(()=>{
 const count=36,geo=new THREE.BufferGeometry(),vertices=(count+1)*4;
 const p=new THREE.BufferAttribute(new Float32Array(vertices*3),3);
 const c=new THREE.BufferAttribute(new Float32Array(vertices*3),3);
 p.setUsage(THREE.DynamicDrawUsage);c.setUsage(THREE.DynamicDrawUsage);
 const ids=[];
 for(let i=0;i<count;i++)for(let j=0;j<3;j++){
    const k=4*i+j;ids.push(k,k+1,k+4,k+1,k+5,k+4);
 }
 geo.setAttribute('position',p);geo.setAttribute('color',c);geo.setIndex(ids);
 const cord=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
 scene.add(cord);cord.frustumCulled=cord.visible=false;
 const roll=new Sheet(false);
 roll.ring(12,.14,-.113,.14,-.072,0xffc435,0xaa451b).ring(12,.095,-.072,.095,.074,0xd11812)
     .ring(12,.14,.074,.14,.114,0xffc435,0xaa451b).disc(12,.14,.114,0xffcc51).disc(12,.14,-.113,0xa63714,-1);
 roll.ring(8,.046,.113,.046,.139,0x932316).disc(8,.046,.14,0xffefa8);
 const bobbin=new THREE.Mesh(sheetGeo(roll),paper({crease:.27}));
 TK.j.eR.add(bobbin);bobbin.position.set(.047,-.268,-.022);bobbin.visible=false;bobbin.rotation.z=Math.PI/2;
 const wrist=new THREE.Vector3(),e=wrist.clone(),u=wrist.clone(),d=wrist.clone(),down=new THREE.Vector3(0,-1,0);
 const t=wrist.clone(),s=wrist.clone(),point=wrist.clone(),cam=wrist.clone(),goal=new THREE.Quaternion();
 const red=new THREE.Color(0xee2117),gold=new THREE.Color(0xffca51),rim=new THREE.Color(0x83242b);
 const light=new THREE.Color(0xffedae),ink=new THREE.Color();
 return function(){
   const q=lineRide,held=onSilkLine(),i=held?q.id:q.last;
   const show=i>=0&&(held||q.lock>.419)&&canUseSilk()&&TK.root.visible&&
      (mode==='play'||mode==='photo'||mode==='postcard'||mode==='pause');
   cord.visible=bobbin.visible=!!show;
   if(!show)return;
   const target=eyeAt(skyfish[i]);
   e.set(target.x,target.y,target.z);
   const joint=TK.j.aR;
   if(held){
      const direction=TK.j.torso.worldToLocal(d.copy(e)).sub(joint.position).normalize();
      direction.x=Math.max(.193,direction.x);
      goal.setFromUnitVectors(down,direction.normalize());
      joint.quaternion.slerp(goal,ss(0,.153,q.age));
      TK.j.eR.rotation.x=.18;
   }
   bobbin.rotation.y=q.age*15+q.radius;
   joint.updateMatrixWorld(true);bobbin.getWorldPosition(wrist);
   u.copy(e).sub(wrist);const length=u.length();
   if(length<.12){cord.visible=false;return;}
   u.divideScalar(length);
   const slip=Math.max(0,q.radius-length);
   let sag=0;
   if(slip>.032&&held){
     let lo=0,hi=q.radius*.601;
     for(let j=0;j<9;j++){
        const a=(lo+hi)*.5,r=4*a/length;
        const total=length*.5*(Math.sqrt(1+r*r)+Math.asinh(r)/r);
        if(total>q.radius)hi=a;else lo=a;
     }
     sag=(lo+hi)*.5;
   }
   const share=held?ss(-.052,.109,q.age):ss(.419,.6,q.lock);
   d.set(SKY.dx*.21,-1,SKY.dz*.21);
   d.addScaledVector(u,-u.dot(d)).normalize();
   const sweet=sweetArc(),base=sweet?gold:red,edge=sweet?light:rim;
   const camRange=camera.position.distanceTo(wrist);
   for(let j=0;j<=count;j++){
      const r=j/count,h=r*share;
      point.copy(wrist).addScaledVector(u,length*h).addScaledVector(d,4*h*(1-h)*sag);
      t.copy(u).multiplyScalar(length).addScaledVector(d,4*(1-2*h)*sag);
      cam.copy(camera.position).sub(point);s.crossVectors(t,cam).normalize();
      const width=Math.max(.037,Math.min(.116,(camRange+h*length)*.00341));
      const glint=(r+clock*.62)%1;
      ink.copy(base).lerp(light,1-ss(0,.086,Math.abs(glint-.59)));
      for(let k=0;k<4;k++){
         const sign=k<2?-1:1,inner=k===1||k===2,w=width*sign*(inner?.68:1);
         const col=inner?ink:(j+Math.floor(clock*20))%9<2?light:edge;
         p.setXYZ(j*4+k,point.x+s.x*w,point.y+s.y*w,point.z+s.z*w);
         c.setXYZ(j*4+k,col.r,col.g,col.b);
      }
   }
   p.needsUpdate=c.needsUpdate=true;
 };
})();

/* Keep the next cast in the upper half of the frame. Follow the route's
   bearing, never the vector to a socket that is passing over the lens. */
function silkCamera(dt){
 const q=lineRide,linked=onSilkLine(),glide=P.state==='glide';
 const show=mode==='play'&&canUseSilk()&&!wantsAim();
 const frame=show&&P.state==='ground'&&!CALM&&CAM.idle>.6&&CAM.pitch>-.42&&
      !readyGrate()&&!firstUpdraft()&&silkTarget(CAM.yaw);
 const lift=frame&&!(journal.silk&1<<frame.r)&&
    (trip.focus==='silk'+frame.r||['lamp','none'].includes(trip.focus)&&!said.firstKite)&&
    Math.abs(angDiff(Math.atan2(P.x-frame.x,P.z-frame.z),CAM.yaw))<.79&&horiz(P,frame)>13;
 CAM.castAim=damp(CAM.castAim||0,lift?1:0,lift?3.06:4.31,dt);
 const wake=show&&glide&&P.air.silk>.22&&Math.hypot(IN.x,IN.y)<.23;
 CAM.silk=damp(CAM.silk||0,show&&linked?1:0,linked?6.3:3.54,dt);
 if(!show||CALM||CAM.idle<.58||CAM.bearing)return;
 if(wake){
    const heading=Math.atan2(-P.air.x,-P.air.z);
    CAM.yaw+=angDiff(heading,CAM.yaw)*(1-Math.exp(-dt*2.66));
    CAM.pitch=damp(CAM.pitch,clamp(P.air.lift*.02-.222,-.28,.131),2.7,dt);
 }else if(linked){
    const f=skyfish[q.id];
    const backwards=q.last>=0&&skyfish[q.last]?.r===f.r?q.last>q.id:
       q.mask?!!(q.mask&1<<(f.i+1)):Math.abs(angDiff(f.heading,CAM.yaw))>Math.PI*.58;
    const yaw=f.heading+(backwards?Math.PI:0);
    CAM.yaw+=angDiff(yaw,CAM.yaw)*(1-Math.exp(-dt*2.69));
    const up=clamp((f.y-P.y-9)/27,-.6,1);
    CAM.pitch=damp(CAM.pitch,.22*up-.026,3.46,dt);
 }
}
function silkComposition(){
 if(mode==='play'&&CAM.castAim>.003&&!CALM&&!wantsAim()){
    camera.lookAt(CAM.tx,CAM.ty+CAM.dist*CAM.castAim*.126,CAM.tz);
 }
 if(mode!=='play'||CAM.silk<.004||CALM||CAM.idle<.5||wantsAim())return;
 const lift=CAM.silk*CAM.dist*ss(.5,.84,CAM.idle);
 const h=onSilkLine()?clamp((skyfish[lineRide.id].y-P.y)/22,0,1):0;
 const bank=clamp((P.vx*Math.cos(CAM.yaw)-P.vz*Math.sin(CAM.yaw))*.00277,-.057,.057);
 camera.lookAt(CAM.tx,CAM.ty+lift*(.099+.151*h),CAM.tz);
 camera.rotateZ(bank*CAM.silk);
}
