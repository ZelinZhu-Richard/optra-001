/* Render the paused scene in place. No skeleton, ribbon, background
   clock or replay cursor takes another step between the exposures.
   Share the Underprint's physical aperture, meter and colour enlarger. */
function sunPrintStudio(){
 if(dawnDisabled||!renderer.extensions.has('EXT_color_buffer_float'))return null;
 const sheet=daybreakPlate(true);
 const s={sheet,lens:camera,u:{uZ:{value:sheet.main.depthTexture}}};
 wetDarkroom(s,true);
 return s;
}
function sunPrintDry(p){
 if(p.plate){
    p.plate.buffer?.dispose();p.plate=null;
 }
}
function sunPrintDispose(p){
 sunPrintDry(p);
 if(p.s){
    const {showPlate,meter,pixel}=p.s.darkroom;
    for(const pass of [showPlate,meter]){
       pass.face.geometry.dispose();pass.face.material.dispose();
    }
    pixel.dispose();p.s.sheet.dispose();p.s=null;
 }
}
function sunPrintReach(p,focus,fy=camera.projectionMatrix.elements[5]){
 const v=new THREE.Vector3(),q=sparkFlight?.q;
 const depth=m=>-m.getWorldPosition(v).applyMatrix4(camera.matrixWorldInverse).z;
 const near=p.subjects?p.subjects.map(depth):[depth(hillRig?.worn?hillRig.j.head:TK.root)];
 if(!p.subjects&&sparkClose(q))near.push(depth(roundFilm.bird),depth(sparkStage.hawk.head));
 const scale=fy*p.z/p.box.h;
 return sunPrintStop(focus,Math.min(focus,...near.filter(z=>z>.18))*.86,scale);
}
function sunPrintProject(p){
 const print=!!p.job;
 const {width,height,hd}=print?p.job:canvas;
 const count=p.s?sunPrintRays(p.mode,print,hd):1;
 const old=p.plate;
 if(old&&(old.width!==width||old.height!==height))sunPrintDry(p);
 if(!p.plate){
    const buffer=p.s?new THREE.WebGLRenderTarget(width,height,{
       depthBuffer:false,stencilBuffer:false,type:THREE.HalfFloatType}):null;
    p.plate={buffer,width,height};
 }
 const plate=p.plate;
 const focus=p.focus||1;
 Object.assign(plate,{count:0,total:count,focus,reach:sunPrintReach(p,focus)});
 p.s?.sheet.fit(width,height,2);
 p.changed=false;
}
// A machine without float buffers can still develop a single, sharp
// negative. Render in the output colour space with no post-process.
function sunPrintDirect(p){
 if(!p.job){renderer.render(scene,camera);p.plate.count=1;return;}
 const {width,height}=p.plate;
 const buffer=p.plate.buffer=new THREE.WebGLRenderTarget(width,height,{generateMipmaps:false});
 buffer.texture.colorSpace=THREE.SRGBColorSpace;
 renderer.setRenderTarget(buffer);renderer.render(scene,camera);
 p.plate.count=1;
}
function sunPrintRay(p){
 const {plate:b,s}=p;
 const pos=camera.position.clone(),proj=camera.projectionMatrix.clone();
 const inv=camera.projectionMatrixInverse.clone(),out=renderer.getRenderTarget();
 try{
    const {width:w,height:h,count,total}=b;
    const ray=wetRay(count,p.mode===1?1:0,1,1,total);
    ray.x*=b.reach;ray.y*=b.reach;
    camera.translateX(ray.x);camera.translateY(ray.y);
    sunPrintMatrix(p,camera.projectionMatrix.elements,!!p.job,ray);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    // Each aperture sample sees a different reflection in the crop.
    if(p.sea)laySeaPrint();
    if(!s){sunPrintDirect(p);return;}
    renderer.setRenderTarget(s.sheet.main);
    renderer.render(scene,camera);
    if(p.pick){
       const {x,y}=p.pick;
       // Even an immediate shutter press after a tap meters the point
       // in the central exposure and in the correct crop.
       const u=p.job?.5+(x-.5)/p.box.w:x,v=p.job?.5+(y-.5)/p.box.h:y;
       p.focus=b.focus=readBathDistance(s,u,v);
       b.reach=sunPrintReach(p,b.focus,proj.elements[5]);
       p.pick=null;sunPrintLabel(p);
    }
    s.sheet.finish(w,h,2,p);
    if(!p.job)displayNegative(s,b);
 }finally{
    if(p.sea)liftSeaPrint();
    renderer.setRenderTarget(out);
    camera.position.copy(pos);camera.projectionMatrix.copy(proj);
    camera.projectionMatrixInverse.copy(inv);camera.updateMatrixWorld();
 }
}
function sunPrintDevelop(p){
 const b=p.plate;
 if(p.s)return developBathPhoto(p.s,b);
 const {width:w,height:h}=b;
 const bytes=new Uint8Array(w*h*4);
 renderer.readRenderTargetPixels(b.buffer,0,0,w,h,bytes);
 return plateCanvas(bytes,w,h);
}
