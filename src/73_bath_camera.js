/* Progressive thin lens. Each sample really renders the town and its light
   volume again. No defocus kernel can smear a brass rail over the subject.
   A shot retains one extra colour surface, released on leaving the camera. */
function plateBlending(mat){
 mat.transparent=true;mat.blending=THREE.CustomBlending;
 mat.blendSrc=THREE.SrcAlphaFactor;mat.blendDst=THREE.OneMinusSrcAlphaFactor;
 mat.blendSrcAlpha=THREE.OneFactor;mat.blendDstAlpha=THREE.ZeroFactor;
}
function wetDarkroom(s,above=false){
 if(s.darkroom)return s.darkroom;
 const fp=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
 const u={...s.u,
    uStock:{value:null},uPrint:{value:0},uEncoded:{value:fp?0:1},
    uProbe:{value:new THREE.Vector2()},uRange:{value:new THREE.Vector2(s.lens.near,s.lens.far)}};
 const showPlate=waterPass(u,`
    uniform sampler2D uStock;
    uniform float uPrint,uEncoded;
    void main(){
       vec3 c=texture2D(uStock,vUv).rgb;
       if(uEncoded>.5)c*=c;
       c=clamp(c,0.,1.);
       if(uPrint>.5){
          c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
       }
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
    }`);
 const meter=waterPass(u,`
    uniform vec2 uProbe,uRange;
    void main(){
       float z=texture2D(uZ,uProbe).r;
       float metres=uRange.x*uRange.y/(uRange.y-z*(uRange.y-uRange.x));
       float d=clamp(metres,0.,232.);
       gl_FragColor=vec4(floor(d),floor(fract(d)*256.),0.,255.)/255.;
    }`);
 const sampler=above?null:waterPass(s.u,bathGrade);
 if(sampler)plateBlending(sampler.face.material);
 return s.darkroom={u,fp,meter,showPlate,sampler,pixel:brineBuffer(1,1,false)};
}
function readBathDistance(s,x,y){
 const {u,meter,pixel}=wetDarkroom(s);
 const data=new Uint8Array(4),old=renderer.getRenderTarget();
 u.uProbe.value.set(sat(x),1-sat(y));
 try{
    renderer.setRenderTarget(pixel);
    renderer.render(meter.view,meter.lens);
    renderer.readRenderTargetPixels(pixel,0,0,1,1,data);
    return readProbe(data);
 }finally{renderer.setRenderTarget(old);}
}
function bathNegative(w,width,height,total){
 const {s,photo:p}=w,{fp}=wetDarkroom(s);
 const buffer=new THREE.WebGLRenderTarget(width,height,{
    depthBuffer:false,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
    type:fp?THREE.HalfFloatType:THREE.UnsignedByteType
 });
 return {buffer,width,height,total,packed:!fp,count:0,eye:s.lens.position.clone(),
    mode:p.mode,focus:p.focus||Math.max(.36,s.lens.position.distanceTo(w.d.q.p)),
    reach:Math.max(.36,p.reach||p.dist)};
}
function shiftAperture(lens,plate){
 const {count,mode,reach,focus,width,height}=plate;
 const ray=wetRay(count,mode,reach,focus,plate.total),matrix=lens.projectionMatrix;
 lens.position.copy(plate.eye);
 lens.translateX(ray.x);lens.translateY(ray.y);
 const a=matrix.elements;
 const move=wetProjection(ray,focus,a[0],a[5],width,height);
 a[8]+=move.x;a[9]+=move.y;
 lens.projectionMatrixInverse.copy(matrix).invert();
}
function blendBathPlate(s,plate){
 const {sampler}=wetDarkroom(s),clear=renderer.autoClear;
 try{
    renderer.setRenderTarget(plate.buffer);renderer.autoClear=plate.count===0;
    renderer.render(sampler.view,sampler.lens);
    plate.count++;
 }finally{renderer.autoClear=clear;}
}
function displayNegative(s,plate,print=null){
 const {showPlate:pass,u}=wetDarkroom(s),old=renderer.getRenderTarget();
 u.uStock.value=plate.buffer.texture;u.uPrint.value=print?1:0;
 try{
    renderer.setRenderTarget(print);
    renderer.render(pass.view,pass.lens);
 }finally{renderer.setRenderTarget(old);u.uStock.value=null;}
}
function developBathPhoto(s,plate){
 const {width:w,height:h}=plate;
 const out=brineBuffer(w,h,false),pixels=new Uint8Array(w*h*4);
 try{
    displayNegative(s,plate,out);
    renderer.readRenderTargetPixels(out,0,0,w,h,pixels);
 }finally{out.dispose();}
 return plateCanvas(pixels,w,h);
}
function plateCanvas(pixels,w,h){
 turnPlate(pixels,w,h);
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 const ctx=c.getContext('2d');
 ctx.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),w,h),0,0);
 return c;
}
