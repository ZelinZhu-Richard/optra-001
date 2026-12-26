/* Use one renderer for both sides of the sheet. Allocate the underwater
   meshes, shadow atlas and sound volume on the first descent only. */
let pressedSea=null;
function wetGeometry(sheet){
 const pos=new Float32Array(sheet.p),rgb=new Uint8Array(pos.length/3*4);
 for(let i=0,j=0;i<sheet.c.length;i++){
    const c=sheet.c[i];
    for(let k=0;k<3;k++){
       rgb[j++]=c>>>16;rgb[j++]=c>>>8;rgb[j++]=c;rgb[j++]=c>>>24;
    }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 geo.setAttribute('aHue',new THREE.BufferAttribute(rgb,4,true));
 geo.computeBoundingSphere();
 return geo;
}
function saltPaint(state,{player=false,setup='',bend='',color='',both=true}={}){
 return new THREE.ShaderMaterial({uniforms:state.u,side:both?THREE.DoubleSide:THREE.FrontSide,
 vertexShader:`
    attribute vec4 aHue;
    uniform float uTime,uPulse,uJet,uRescue;
    uniform vec3 uHull,uEye;
    varying vec3 vPoint;varying vec4 vTint;varying float vBoat;
    ${setup}
    void main(){
       vec3 local=position;
       vTint=aHue;vBoat=${player?'1.':'0.'};
       ${bend}
       vec4 pt=vec4(local,1.);
       #ifdef USE_INSTANCING
       pt=instanceMatrix*pt;
       #endif
       vPoint=(modelMatrix*pt).xyz;
       ${color}
       gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
    }`,
 fragmentShader:waterGlass+waterSurfaceInk});
}
function bathMesh(state,sheet,parent=state.fixed,mat=state.stone){
 const m=new THREE.Mesh(wetGeometry(sheet),mat);
 parent.add(m);return m;
}
function brineBuffer(w,h,z){
 const f=new THREE.WebGLRenderTarget(w,h,{depthBuffer:z,stencilBuffer:false,
    minFilter:z?THREE.LinearFilter:THREE.NearestFilter,magFilter:z?THREE.LinearFilter:THREE.NearestFilter});
 if(z){
    f.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
    f.depthTexture.minFilter=f.depthTexture.magFilter=THREE.NearestFilter;
 }
 return f;
}
function waterPass(u,frag){
 const view=new THREE.Scene(),lens=new THREE.Camera();
 const shader=new THREE.ShaderMaterial({uniforms:u,vertexShader:bathViewVertex,
    fragmentShader:waterGlass+bathRay+frag,depthTest:false,depthWrite:false});
 const face=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader);
 face.frustumCulled=false;view.add(face);
 return {view,lens,face};
}
function newWaterStudio(d){
 const ocean=new THREE.Scene(),lens=new THREE.PerspectiveCamera(61,1,.15,329);
 const fixed=branch(ocean),live=branch(ocean);
 const {nx,ny,nz}=d.sound.grid;
 const volume=new THREE.Data3DTexture(d.sound.ink,nx,ny,nz);
 volume.format=THREE.RedFormat;
 volume.minFilter=volume.magFilter=THREE.LinearFilter;volume.unpackAlignment=1;volume.needsUpdate=true;
 const sunward=new THREE.Vector3(.408,.882,-.416).normalize();
 const sol=new THREE.OrthographicCamera(-254,254,254,-254,1,771);
 sol.position.copy(sunward).multiplyScalar(386);sol.position.y-=58;sol.lookAt(0,-58,0);
 sol.updateMatrixWorld(true);
 const side=TOUCHY?1024:2048;
 const shade=brineBuffer(side,side,true),image=brineBuffer(2,2,true),beams=brineBuffer(2,2,false);
 const bright=brineBuffer(2,2,false),glow=brineBuffer(2,2,false);
 bright.texture.magFilter=glow.texture.magFilter=THREE.LinearFilter;
 const u={
    uLensSample:{value:new THREE.Vector2()},uWakeGlass:{value:0},
    uBright:{value:bright.texture},uGlow:{value:glow.texture},uFlarePixel:{value:new THREE.Vector2()},
    uWeb:{value:glassWeb()},uGrain:{value:noiseTex},uShadow:{value:shade.depthTexture},uSunward:{value:sunward},
    uSolar:{value:new THREE.Matrix4().multiplyMatrices(sol.projectionMatrix,sol.matrixWorldInverse)},
    uInkState:{value:new THREE.Vector4(-1,0,0,0)},uStamp:{value:new THREE.Vector4()},
    uPress:{value:new THREE.Vector3().copy(NAUTILUS_HOME)},
    uAnswer:{value:new THREE.Vector4(overQuire.x,overQuire.y,overQuire.z,0)},
    uHull:{value:new THREE.Vector3()},uLamp:{value:new THREE.Vector3()},uLook:{value:new THREE.Vector3()},
    uEye:{value:lens.position},uSound:{value:volume},uTime:{value:0},uSmall:{value:0},uPulse:{value:0},
    uJet:{value:0},uRescue:{value:0},uFadeBoat:{value:1},uSightRay:{value:new THREE.Vector4(0,0,0,0)},
    uUnproject:{value:new THREE.Matrix4()},uZ:{value:image.depthTexture},
    uImage:{value:image.texture},uPixel:{value:new THREE.Vector2()},uSubpixel:{value:new THREE.Vector2()},
    uBeams:{value:beams.texture}
 };
 const renderSun=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const s={ocean,lens,fixed,live,volume,shade,image,beams,u,sol,renderSun,
    bright,glow,pinhole:waterPass(u,glassHalo),haze:waterPass(u,fogGlow),
    scatter:waterPass(u,millLight),grade:waterPass(u,bathGrade),
    shadow:false,stamp:-1,map:d.map,screen:new THREE.Vector2(),view:null};
 s.stone=saltPaint(s);
 s.enamel=saltPaint(s,{player:true});
 return s;
}
function refreshBath(s){
 if(!s)return;
 s.shadow=false;s.stamp=-1;
 s.u.uWeb.value.needsUpdate=true;s.volume.needsUpdate=true;
}
function sunlightUnder(s){
 s.live.visible=false;s.ocean.overrideMaterial=s.renderSun;
 try{
    renderer.setRenderTarget(s.shade);
    renderer.render(s.ocean,s.sol);
    s.shadow=true;
 }finally{
    s.live.visible=true;s.ocean.overrideMaterial=null;
 }
}
function floodLighting(s,d,t){
 const {p}=d.q,{u}=s;
 u.uPulse.value=d.sound.frame>=0?1-ss(27,72,d.sound.frame):0;
 const b=d.q.shell,mark=b?.stamp;
 u.uInkState.value.x=-1;
 if(mark&&b.t<=mark.hit+64){
    const elapsed=b.t-mark.at;
    const progress=elapsed/(mark.hit-mark.at);
    const amp=ss(0,23,elapsed)*(1-ss(12,64,b.t-mark.hit));
    const {x,y,z}=imprintPoint(mark);
    u.uStamp.value.set(x,y,z,mark.a);
    u.uInkState.value.set(mark.kind,progress,mark.deflected?1:0,amp);
 }
 if(s.stamp!==d.sound.stamp||s.volume.image.data!==d.sound.ink){
    s.volume.image.data=d.sound.ink;
    s.volume.needsUpdate=true;s.stamp=d.sound.stamp;
 }
 u.uTime.value=t%4096;u.uJet.value=p.jets;
 u.uRescue.value=lightsBelow(d.q)/3;
 u.uHull.value.set(p.x,p.y,p.z);
 const cp=Math.cos(p.pitch);
 u.uLook.value.set(Math.sin(p.yaw)*cp,Math.sin(p.pitch),-Math.cos(p.yaw)*cp);
 u.uLamp.value.copy(u.uHull.value).addScaledVector(u.uLook.value,1.05);
}
function renderBasin(s,d,t,exposure=null){
 const old=renderer.getRenderTarget();
 const {u,lens,image,beams}=s;
 renderer.getDrawingBufferSize(s.screen);
 const w=exposure?.width||Math.max(2,s.screen.x),h=exposure?.height||Math.max(2,s.screen.y);
 const low=!exposure&&(Q.far<.81||TOUCHY);
 u.uLensSample.value.set(exposure?exposure.count+1:0,exposure?.packed?1:0);
 u.uSmall.value=low?1:0;
 const rate=low ? .335 : .52;
 image.setSize(w,h);beams.setSize(Math.ceil(w*rate),Math.ceil(h*rate));
 u.uZ.value=image.depthTexture;u.uShadow.value=s.shade.depthTexture;
 u.uPixel.value.set(1/w,1/h);u.uSubpixel.value.set(1/beams.width,1/beams.height);
 lens.aspect=w/h;lens.updateProjectionMatrix();
 if(exposure)shiftAperture(lens,exposure);
 lens.updateMatrixWorld(true);
 u.uUnproject.value.multiplyMatrices(lens.matrixWorld,lens.projectionMatrixInverse);
 floodLighting(s,d,t);
 if(s.banks)thinReef(s);
 try{
    if(!s.shadow)sunlightUnder(s);
    renderer.setRenderTarget(image);
    renderer.render(s.ocean,lens);
    renderer.setRenderTarget(beams);
    renderer.render(s.scatter.view,s.scatter.lens);
    if(!low){
       const x=Math.ceil(w*.205),y=Math.ceil(h*.205);
       s.bright.setSize(x,y);s.glow.setSize(x,y);
       u.uFlarePixel.value.set(1/x,1/y);
       renderer.setRenderTarget(s.bright);
       renderer.render(s.pinhole.view,s.pinhole.lens);
       renderer.setRenderTarget(s.glow);
       renderer.render(s.haze.view,s.haze.lens);
    }
    if(exposure)blendBathPlate(s,exposure);
    else{
       renderer.setRenderTarget(old);
       renderer.render(s.grade.view,s.grade.lens);
    }
 }finally{
    if(exposure){
       lens.position.copy(exposure.eye);
       lens.updateProjectionMatrix();lens.updateMatrixWorld(true);
       u.uLensSample.value.set(0,0);
    }
    renderer.setRenderTarget(old);
 }
}
