/* The folding carp of the Turning Page, out over the island. The post
   has a river for her to follow. Here her head steers and the travelling
   wave bends the other 38 ribs. No scaling along her spine. */
function replyFishBones(){
 return {bones:Array.from({length:finJoints},()=>new THREE.Matrix4()),
    step:crewV(),point:crewV(),east:crewV(),normal:crewV(),drift:crewV()};
}
function replySwim(r,t,drive,tilt){
 const {bones,step,point,east,normal,drift}=r;
 const beat=6.4*t+1.333*drive;
 point.set(0,0,0);
 for(let i=0;i<bones.length;i++){
    const u=i/(bones.length-1),f=ss(.076,.82,u);
    const az=(.062+(.533+.17*drive)*f)*Math.sin(beat-u*6.041);
    const up=(.057+.112*f)*Math.cos(beat*.671-u*5.18)+.192*drive*Math.sin(5.2*u);
    const bank=.123*Math.cos(beat*.64-4.53*u)+tilt*(.291+.709*f);
    const c=Math.cos(az),s=Math.sin(az),h=Math.cos(up);
    step.set(s*h,Math.sin(up),c*h);
    east.set(c,0,-s).applyAxisAngle(step,bank);
    normal.crossVectors(step,east);
    if(i===10)drift.copy(point);
    bones[i].makeBasis(east,normal,step).setPosition(point);
    point.addScaledVector(step,finSpacing);
 }
 for(const b of bones){
    const m=b.elements;
    m[12]-=drift.x;m[13]-=drift.y;m[14]-=drift.z;
 }
}
function replyCarp(){
 const sheet=new Sheet(false);
 carpetScale(sheet);marbleFins(sheet);
 const r=replyFishBones();
 const u={rib:{value:r.bones},stroke:{value:0},glint:{value:0}};
 const mat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:u,
    vertexShader:`
       attribute vec4 aHue;
       varying vec4 paint;
       varying vec3 world;
       uniform float stroke;
       uniform mat4 rib[${finJoints}];
       void main(){
          float s=clamp(position.z/${finSpacing.toFixed(2)},0.,${(finJoints-1.001).toFixed(3)});
          int i=int(floor(s));
          mat4 turn=rib[i]*(1.-fract(s))+rib[i+1]*fract(s);
          float wing=max(0.,abs(position.x)-10.);
          float fold=.52*wing*sin(stroke-position.z*.079-.013*wing);
          vec4 p=modelMatrix*turn*vec4(position.x,position.y+fold,min(position.z,0.),1.);
          paint=aHue;
          world=p.xyz;
          gl_Position=projectionMatrix*viewMatrix*p;
       }`,
    fragmentShader:`
       varying vec3 world;
       varying vec4 paint;
       uniform float glint;
       void main(){
          vec3 n=normalize(cross(dFdx(world),dFdy(world)));
          vec3 eye=normalize(cameraPosition-world);
          float rim=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.);
          float light=.721+.343*dot(n,vec3(.445,.751,.488));
          vec3 colour=pow(paint.rgb,vec3(2.1))*mix(vec3(light),vec3(1.13),paint.a);
          colour+=vec3(.017,.013,.041)+vec3(.135,.097,.054)*rim;
          float bronze=smoothstep(.31,.48,paint.r-paint.g);
          colour=mix(colour,vec3(.974,.081,.021)*(.863+.24*rim),.541*bronze);
          colour+=glint*vec3(.134,.103,.019)*(.24+rim);
          gl_FragColor=vec4(colour,1.);
       }`
 });
 r.mesh=new THREE.Mesh(wetGeometry(sheet),mat);
 r.mesh.frustumCulled=false;
 r.u=u;
 return r;
}
function replySchool(parent,side){
 const r=side<0?crewManta(1):replyCarp();
 parent.add(r.mesh);
 r.mesh.castShadow=r.mesh.receiveShadow=false;
 r.mesh.visible=false;
 return r;
}
function replyGuide(r,side,at,yaw,pitch,bank,span,t,wave,glow,turn,quiet){
 const m=r.mesh;
 m.visible=span>.0001;
 if(!m.visible)return;
 m.position.copy(at);
 if(side<0){
    m.scale.setScalar(span/42.48);
    r.root.rotation.set(pitch,yaw,bank,'YXZ');
    r.show.set(1,.031+.271*glow,.231+.308*glow,0);
    const flap=quiet?.761:2.977*t+wave*1.64;
    crewRayBend(r,flap,quiet?.39:.83+.32*wave,turn,quiet);
 }else{
    m.scale.setScalar(span/79);
    m.rotation.set(pitch,yaw,bank,'YXZ');
    r.u.stroke.value=(quiet?.51:t)*5.254-1.027*wave;
    r.u.glint.value=glow;
    replySwim(r,quiet?.56:t,wave,turn);
 }
 m.updateMatrixWorld(true);
}
function replyCheek(r,side,d,out=crewV()){
 if(side<0)return r.root.localToWorld(out.set(3.025*d,.614,-5.543));
 return r.mesh.localToWorld(out.set(d*9.53,1.37,0).applyMatrix4(r.bones[5]));
}
function replyTail(r,side,out=crewV()){
 if(side<0)return r.j['tail'+CREW_RAY_TAIL].localToWorld(out.set(0,0,31.46));
 return r.mesh.localToWorld(out.set(0,0,0).applyMatrix4(r.bones[finJoints-1]));
}
