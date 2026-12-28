/* Oriel's reflection costs one small colour draw. The inverted skin
   borrows the current skeleton, projected by the gameplay camera. It
   does not redraw any terrain, grass, sky, Tuck, post FX or shadows. */
let orielGlass=null;
function noonMirror(r){
 const target=new THREE.WebGLRenderTarget(372,209,{depthBuffer:true,stencilBuffer:false});
 target.texture.name='The low hour';
 const plate=new THREE.Scene(),a=r.u;
 const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false,fog:false});
 m.userData.u=a;
 inject(m,'attribute vec3 aFinish;varying vec3 vSurface;','vSurface=aFinish;',
    'uniform vec4 uHours;uniform vec3 uDeep,uGlass;varying vec3 vSurface;',`
       vec3 ink=diffuseColor.rgb;
       float value=dot(vec3(.49,.39,.12),ink);
       vec3 dye=mix(vec3(.049,.008,.054),uDeep,pow(value,1.03));
       float flame=step(-1.45,vSurface.z)*step(vSurface.z,-.56);
       ink=mix(ink,dye,flame*uHours.x);
       diffuseColor.rgb=mix(ink,uGlass,step(vSurface.z,-1.51));
    `);
 const copy=new THREE.SkinnedMesh(r.mesh.geometry,m);
 copy.bind(r.mesh.skeleton,new THREE.Matrix4());copy.bindMode=THREE.DetachedBindMode;
 copy.frustumCulled=false;copy.scale.y=-1;plate.add(copy);
 const u={uMoonSea:{value:target.texture},uReversed:{value:new THREE.Matrix4()},
    uSunGlass:{value:new THREE.Vector4()},uHourGold:{value:new THREE.Color()}};
 const sea=new THREE.ShaderMaterial({defines:{SALT_WATER:1,NOON_SEA:1},
    uniforms:{...seaMat.uniforms,...u},vertexShader:seaMat.vertexShader,
    fragmentShader:seaMat.fragmentShader,side:THREE.DoubleSide});
 return {plate,target,u,sea,clear:new THREE.Color()};
}
function reverseHour(r,n,b){
 const h=orielGlass??=noonMirror(r);
 const {u,target}=h;
 const power=ss(.56,.987,b.rise)*ss(.569,.03,b.fall);
 if(power<.001||camera.position.y<=.04)return;
 const wide=camera.aspect>=1,far=TOUCHY||Q.far<.76?294:464;
 target.setSize(wide?far:Math.ceil(far*camera.aspect),wide?Math.ceil(far/camera.aspect):far);
 u.uSunGlass.value.set(b.x,b.y,b.z,power);
 u.uHourGold.value.setHex(n.act===2?0x5cf3ed:n.act?0xfb6189:0xffac36);
 u.uReversed.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 r.mesh.updateMatrixWorld(true);
 const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),update=renderer.shadowMap.autoUpdate;
 renderer.getClearColor(h.clear);
 try{
    renderer.shadowMap.autoUpdate=false;
    renderer.setClearColor(0x000000,0);renderer.setRenderTarget(target);
    renderer.render(h.plate,camera);
 }finally{
    renderer.setRenderTarget(prev);renderer.setClearColor(h.clear,alpha);
    renderer.shadowMap.autoUpdate=update;
 }
 tideSheet.material=h.sea;
}
