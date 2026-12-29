/* The previous impression. As the new roll clears the hit, the original
   courier separates into the triangles the coat was cut from. */
let foldProof=null;
function makeFoldImpression(host){
 const room=branch(host);room.visible=false;
 const courier=courtCourier(room,fightingTuck);
 const {parts,geo}=courtPrintRig(courier);
 const ink=new THREE.ShaderMaterial({
    depthWrite:false,depthTest:false,transparent:true,
    uniforms:{uJoints:{value:parts.map(o=>o.matrixWorld)},uSplit:{value:0},uPrint:{value:0}},
    vertexShader:`
       uniform mat4 uJoints[${parts.length}];
       uniform float uSplit;
       attribute float part;
       attribute float ink;
       varying vec3 stain;
       float noiseOf(float id){return fract(47.617*fract(id*.19276));}
       void main(){
          float face=floor(float(gl_VertexID)/3.);
          float seed=noiseOf(face),turn=6.283*noiseOf(face*.723+.27);
          float t=smoothstep(seed*.372,.56+.393*seed,uSplit);
          vec4 p=uJoints[int(part)]*vec4(position,1.);
          p.xyz+=vec3(cos(turn)*.88,1.56+.82*seed,sin(turn)*.88)*t;
          stain=vec3(ink,seed,t);
          gl_Position=projectionMatrix*viewMatrix*p;
       }`,
    fragmentShader:`
       varying vec3 stain;
       uniform float uPrint;
       void main(){
          float gleam=smoothstep(.14,.75,stain.x+stain.y*.33);
          float line=sin((gl_FragCoord.y+.38*gl_FragCoord.x)*.934);
          vec3 colour=mix(vec3(.36,.007,.025),vec3(1.,.272,.013),gleam);
          colour=mix(colour,vec3(1.,.786,.418),smoothstep(.01,.36,stain.z));
          gl_FragColor=vec4(colour,uPrint*(.69+.19*line)*(1.-stain.z));
          #include <colorspace_fragment>
       }`
 });
 const mesh=new THREE.Mesh(geo,ink);mesh.frustumCulled=false;
 mesh.renderOrder=20;mesh.visible=false;host.add(mesh);
 return {courier,mesh,ink:ink.uniforms};
}
function foldImpression(s,d){
 if(foldProof)foldProof.mesh.visible=false;
 if(!s||!['roll','approach','print'].includes(s.phase))return;
 const last=duel.tape.at(-1),after=d.real-s.last.real+(s.phase==='print'?s.age:0);
 if(after<-.56||after>.856||s.phase==='print'&&s.reason!=='clear')return;
 const frame=CALM?last:inkFrameAt(duel.tape,last.real+after);
 const gap=Math.hypot(d.p.x-frame.p.x,d.p.z-frame.p.z);
 const amount=ss(.85,1.75,gap)*ss(-.56,-.103,after)*ss(.856,.528,after);
 if(amount<=0)return;
 const v=foldProof||(foldProof=makeFoldImpression(court.root));
 poseFencer(frame,frame.time,v.courier);
 v.courier.body.updateWorldMatrix(true,true);
 v.ink.uSplit.value=CALM?0:ss(.237,.856,after);
 v.ink.uPrint.value=amount*(CALM?.68:1);
 v.mesh.visible=true;
}

/* Look across the new roll and the old mistake. Both ends of the arrow
   must fit before the player presses, even on a tall screen. A timed pass
   goes back to the actual over-the-shoulder shot. */
function foldLens(s,d,dt,cut){
 const {p,b}=d,{shot}=duel;
 if(cut)shot.room=shot.turn=shot.spin=0;
 const t=s.enter==null?0:d.real-s.enter;
 const f=ss(.033,.712,t),k=ss(.38,.949,t);
 const mobile=ss(1.13,.42,camera.aspect);
 const yaw=shot.yaw=s.axis+(CALM?0:s.fold.move.x?-.312*s.fold.move.x*f:.845*f);
 const pitch=.493+.099*mobile+(CALM?.085:.17*f);
 const sa=Math.sin(yaw),ca=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
 const [x,z]=s.fold.path.at(-1),old=s.last.p;
 const centre=(v,i,g,a)=>{
    const goal=lerp(i,g,f);
    const l=v+.345*(goal-v);
    return lerp(l,v+.29*(a-v),k);
 };
 const tx=centre(p.x,x,old.x,b.x),tz=centre(p.z,z,old.z,b.z),ty=1.11;
 const fov=51+mobile*11;
 const h=Math.tan(fov*Math.PI/360),w=h*camera.aspect;
 const need=(x,y,z,r)=>{
    const a=x-tx,b=z-tz,flat=a*sa+b*ca;
    const front=flat*cp+(y-ty)*sp;
    const height=(y-ty)*cp-flat*sp;
    return front+Math.max((Math.abs(a*ca-b*sa)+r)/(.85*w),
        (Math.abs(height)+r)/((height<0?.492:.684)*h));
 };
 const target=Math.max(8.17+.33*mobile,need(p.x,1.05,p.z,1.01),need(x,.16,z,.451)*(1-f),
    need(old.x,.95,old.z,.68)*f*(1-k));
 const away=s.distance=cut?target:Math.max(target,damp(s.distance,target,4.67,dt));
 courtLook.set(tx,ty,tz);
 courtEye.set(tx+sa*cp*away,ty+away*sp,tz+ca*cp*away);
 return fov;
}
