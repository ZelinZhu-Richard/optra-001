/* Tracing paper for the instant a wing passes between the courier and
   the lens. Print the posed joints into a small window around Tuck, then
   stamp only the fragments hidden behind a nearer sheet of paper. */
let courtTrace=null;
function courtPrintRig(actor){
 const parts=[],xyz=[],joint=[],tint=[],geo=new THREE.BufferGeometry();
 actor.body.traverse(o=>{
    if(!o.isMesh||o.material!==actor.cloth)return;
    const {position:p,color:c}=o.geometry.attributes;
    const k=parts.length;parts.push(o);
    for(let i=0;i<p.count;i++){
       xyz.push(p.getX(i),p.getY(i),p.getZ(i));joint.push(k);
       tint.push(.271*c.getX(i)+.537*c.getY(i)+.192*c.getZ(i));
    }
 });
 geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
 geo.setAttribute('part',new THREE.Float32BufferAttribute(joint,1));
 geo.setAttribute('ink',new THREE.Float32BufferAttribute(tint,1));
 return {parts,geo};
}
// Each vertex on the travelling coat belongs to a single bone. Those
// coordinates are already local to that bone with identity bind matrices.
// Print the actual folded panels, including the brim and the satchel.
function courtTailoredRig(coat){
 const parts=coat.mesh.skeleton.bones;
 const {position,color,skinIndex}=coat.mesh.geometry.attributes;
 const ink=new Float32Array(position.count);
 for(let i=0;i<ink.length;i++){
    ink[i]=.271*color.getX(i)+.537*color.getY(i)+.192*color.getZ(i);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',position);
 geo.setAttribute('part',skinIndex);
 geo.setAttribute('ink',new THREE.BufferAttribute(ink,1));
 return {parts,geo};
}
function courtStamp({parts,geo},window,depth,stamp){
 const paper=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms:{uParts:{value:parts.map(p=>p.matrixWorld)},uFrame:{value:window},uPlane:depth},
    vertexShader:`
       attribute float part;
       attribute float ink;
       uniform mat4 uParts[${parts.length}];
       uniform vec4 uFrame;
       uniform float uPlane;
       varying vec2 printValue;
       void main(){
          vec4 p=viewMatrix*(uParts[int(part)]*vec4(position,1.));
          printValue=vec2(.5+(-p.z-uPlane)*.25,ink);
          vec4 clip=projectionMatrix*p;
          clip.xy=(clip.xy-uFrame.xy*clip.w)/uFrame.zw;
          gl_Position=clip;
       }`,
    fragmentShader:`
       varying vec2 printValue;
       void main(){gl_FragColor=vec4(printValue,0.,1.);}`
 });
 const pose=new THREE.Mesh(geo,paper);pose.frustumCulled=false;stamp.add(pose);
 return pose;
}
function makeCourtTrace(actor,host){
 const doll=courtPrintRig(actor);
 const window=new THREE.Vector4(),depth={value:1},stamp=new THREE.Scene();
 const target=new THREE.WebGLRenderTarget(192,192,{stencilBuffer:false,generateMipmaps:false});
 const plain=courtStamp(doll,window,depth,stamp);
 const z=new THREE.Vector2();
 const cover=new THREE.ShaderMaterial({
    transparent:true,depthTest:true,depthFunc:THREE.GreaterDepth,depthWrite:false,
    uniforms:{uStamp:{value:target.texture},uFrame:{value:window},uPlane:depth,uZ:{value:z}},
    vertexShader:`
       uniform vec4 uFrame;
       varying vec2 here;
       void main(){
          here=uv;
          gl_Position=vec4(uFrame.xy+position.xy*uFrame.zw,0.,1.);
       }`,
    fragmentShader:`
       uniform sampler2D uStamp;
       uniform vec2 uZ;
       uniform float uPlane;
       varying vec2 here;
       void main(){
          vec4 pixel=texture2D(uStamp,here);
          if(pixel.a<.51)discard;
          vec2 stepUV=vec2(.0167,0.);
          float core=min(min(texture2D(uStamp,here+stepUV).a,texture2D(uStamp,here-stepUV).a),
                         min(texture2D(uStamp,here+stepUV.yx).a,texture2D(uStamp,here-stepUV.yx).a));
          float grain=.5+.5*sin(185.*(here.y+.63*here.x));
          float edge=1.-core;
          float dye=pixel.g/pixel.a;
          vec3 wash=mix(vec3(.012,.153,.23),vec3(.09,.886,.842),.18*grain+dye*.81);
          gl_FragColor=vec4(mix(wash,vec3(.925,1.,.82),edge),(.76+.24*edge)*pixel.a);
          // Decode to the source lens. The bias keeps folds on the front
          // of the coat from printing a second copy of their own edge.
          float viewDepth=uPlane+4.*(pixel.r/pixel.a-.5)-.078;
          gl_FragDepth=uZ.x+uZ.y/max(.21,viewDepth);
          #include <colorspace_fragment>
       }`
 });
 const print=new THREE.Mesh(new THREE.PlaneGeometry(2,2),cover);
 print.visible=print.frustumCulled=false;print.renderOrder=21;host.add(print);
 return {parts:doll.parts,plain,print,stamp,window,z,depth,target,point:new THREE.Vector3(),old:new THREE.Color()};
}
function courtTraceWindow(a,actor,c){
 actor.body.updateWorldMatrix(true,true);
 const coat=actor.coat?.mesh.visible;
 if(coat){
    actor.coat.mesh.updateWorldMatrix(true,true);
    a.coat??=courtStamp(courtTailoredRig(actor.coat),a.window,a.depth,a.stamp);
 }
 a.plain.visible=!coat;
 if(a.coat)a.coat.visible=!!coat;
 const p=a.point.setFromMatrixPosition(actor.body.matrixWorld).applyMatrix4(c.matrixWorldInverse);
 const depth=a.depth.value=-p.z;
 const projection=c.projectionMatrix,e=projection.elements;
 p.applyMatrix4(projection);
 a.window.set(p.x,p.y,1.629*e[0]/depth,1.629*e[5]/depth);
 a.z.set((1-e[10])*.5,e[14]*.5);
}
function courtTracing(d,live){
 if(courtTrace)courtTrace.print.visible=false;
 if(!live||betweenDuelists(d)>[7,6.1,10.4][d.index])return;
 const a=courtTrace||(courtTrace=makeCourtTrace(fightingTuck,court.root));
 courtTraceWindow(a,fightingTuck,camera);
 const saved=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.shadowMap.autoUpdate;
 renderer.getClearColor(a.old);
 try{
    renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(a.target);renderer.setClearColor(0,0);
    if(!renderer.autoClear)renderer.clear();
    renderer.render(a.stamp,camera);
 }finally{
    renderer.setRenderTarget(saved);renderer.setClearColor(a.old,alpha);
    renderer.shadowMap.autoUpdate=auto;
 }
 a.print.visible=true;
}
