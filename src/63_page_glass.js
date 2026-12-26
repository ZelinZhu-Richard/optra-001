/* Keep the ordinary island render untouched unless a page is visible.
   Each window only allocates the part of the screen covered by its cut.
   Texture sizes move in steps so a slow approach can reuse the target. */
let facingDisplay=null,facingPass=null;
function createFacingDisplay(){
 const root=new THREE.Group(),frames=[framePaper(false),framePaper(true)];
 const boom=new THREE.PerspectiveCamera(),mirror=new THREE.Group();
 const visitors=new Map(),matrix=new THREE.Matrix4();
 scene.add(root,mirror);root.add(...frames.map(q=>q.root));
 // The double occupies the other side of the cut. The page itself
 // occludes the half beyond the plane. Mesh buffers and poses are shared.
 function echo(a,b){
    if(!TK.root.visible||!b||Math.abs(facingDepth(a,P.x,P.z))>2.13||facingSpan(a,P)>8.7){
       mirror.visible=false;return;
    }
    mirror.visible=true;pageMatrix(a,b,matrix);
    for(const q of visitors.values())q.visible=false;
    function visit(m){
       if(!m.isMesh||m.isInstancedMesh||!m.geometry)return;
       let g=visitors.get(m);
       if(!g){
          g=new THREE.Mesh(m.geometry,m.material);g.matrixAutoUpdate=false;
          g.frustumCulled=false;g.castShadow=m.castShadow;g.receiveShadow=m.receiveShadow;
          mirror.add(g);visitors.set(m,g);
       }
       g.visible=true;g.geometry=m.geometry;g.material=m.material;
       g.matrix.multiplyMatrices(matrix,m.matrixWorld);g.matrixWorldNeedsUpdate=true;
    }
    for(const model of [TK.root,scarf.m,tuckFoot]){
       model.updateMatrixWorld(true);model.traverseVisible(visit);
    }
 }
 function hide(clear=false){
    root.visible=mirror.visible=false;
    if(clear)for(const f of frames){
       f.film.uniforms.viewPage.value=null;
       for(let q=f;q;q=q.next)if(q.target){
          q.target.dispose();q.target=null;
       }
    }
 }
 return {root,frames,echo,hide,boom};
}
function pageTarget(f,r,width,height,depth){
 const factor=depth?.9:TOUCHY?.61:Q.far<.79?.58:.85;
 const cap=depth?(depth>1||TOUCHY?192:384):TOUCHY?576:
    width>=2700&&Q.far>.85?1920:1024;
 const side=n=>Math.max(96,Math.min(cap,Math.ceil(n*factor/96)*96));
 const w=side(r.w*.5*width),h=side(r.h*.5*height);
 if(!f.target){
    f.target=new THREE.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false});
    f.target.texture.colorSpace=THREE.SRGBColorSpace;
    f.target.texture.generateMipmaps=false;
    f.target.texture.minFilter=THREE.LinearFilter;
 }else if(f.target.width!==w||f.target.height!==h)f.target.setSize(w,h);
 return f.target;
}
/* When the exit looks back at the entry, the entry is itself a
   smaller moving picture. Draw the smallest visible sheet first.
   Reading a target while it is bound for drawing is never allowed. */
function drawOtherSide(f,a,b,lens,slot=f,width=canvas.width,height=canvas.height,depth=0){
 const r=pageBounds(a,lens);
 if(!r)return false;
 const u=f.film.uniforms;
 f.window.visible=true;
 const pixels=Math.max(r.w*width,r.h*height)*.5;
 const stop=depth?20:10;
 if(pixels<=stop||!facingFrustum(a,b,lens,slot.eye,r)){
    u.lit.value=0;u.viewPage.value=null;u.rect.value.set(0,0,1,1);
    return true;
 }
 const target=pageTarget(slot,r,width,height,depth);
 const d=facingDisplay,sibling=d.frames[f===d.frames[0]?1:0];
 const last=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
 const earlier=d.root.visible,other=sibling.root.visible;
 const span=TOUCHY||Q.far<.78?1:2;
 let nested=false;
 try{
    if(depth<span&&pixels>48){
       const child=slot.next??={eye:new THREE.PerspectiveCamera(),target:null};
       nested=drawOtherSide(f,a,b,slot.eye,child,target.width,target.height,depth+1);
    }
    // The receiving frame coincides with the near plane. Only its
    // counterpart can appear farther away inside the receiving scene.
    sibling.root.visible=false;d.root.visible=nested;
    if(depth||pixels<31||TOUCHY||Q.far<.76)renderer.shadowMap.autoUpdate=false;
    else aimSun(b.x,b.y,b.z);
    renderer.setRenderTarget(target);
    drawMeadow(slot.eye);placeTrees(slot.eye);placeIsles(slot.eye);
    renderer.render(scene,slot.eye);
 }finally{
    sibling.root.visible=other;d.root.visible=earlier;
    renderer.shadowMap.autoUpdate=shadows;renderer.setRenderTarget(last);
    if(!depth)aimSun(P.x,P.y,P.z);
 }
 u.viewPage.value=target.texture;u.rect.value.set(r.x,r.y,r.w,r.h);
 u.lit.value=ss(stop,stop+15,pixels);
 return true;
}
function renderPages(){
 const q=journal.pages;
 if(!q?.home||!canFace()||!['play','photo','pause','talk','delivery','course'].includes(mode)){
    if(facingDisplay)facingDisplay.hide(!q?.far);
    return false;
 }
 const a=q.home,b=q.far,d=facingDisplay??=createFacingDisplay();
 const [home,far]=d.frames,t=CALM?0:U.uTime.value;
 d.hide(!b);home.root.visible=true;home.place(a,!!b,t);far.root.visible=!!b;
 camera.updateMatrixWorld();
 let lens=camera;
 const p=camera.position;
 if(b){
    far.place(b,true,t);
    const first=facingSpan(a,P)<facingSpan(b,P),n=first?a:b,m=first?b:a;
    d.echo(n,m);
    // After an airborne exit the courier can slip below the sill.
    // Once the eye has left the opening, keep the reverse view behind
    // the viewer until the chase camera has caught up with the exit.
    let hideBehind=false;
    if(facingPass?.to===n){
       const side=facingPass.side,near=facingDepth(n,p.x,p.z)*side;
       if(near>5||clock-facingPass.t>3.21||mode!=='play'||facingDepth(n,P.x,P.z)*side<-.045)facingPass=null;
       else if(near<0&&(!facingBoom(n,P,p)||facingPass.out))hideBehind=facingPass.out=true;
    }
    if(!hideBehind&&facingBoom(n,P,p))lens=facingLens(n,m,camera,d.boom);
    if(Math.abs(facingDepth(n,p.x,p.z))<.29&&facingSpan(n,p)<8.2){
       if(lens===camera){lens=d.boom.copy(camera,false);lens.updateMatrixWorld(true);}
       lens.near=.008;lens.updateProjectionMatrix();
    }
    home.root.visible=!hideBehind||!first;
    far.root.visible=!hideBehind||first;
    if(home.root.visible)home.window.visible=drawOtherSide(home,a,b,lens);
    if(far.root.visible)far.window.visible=drawOtherSide(far,b,a,lens);
    drawMeadow(lens);
 }
 d.root.visible=true;
 placeTrees(lens);placeIsles(lens);renderer.render(scene,lens);
 return true;
}
function frameCrossing(){
 const pass=facingPass;
 if(!pass||mode!=='play'||!canFace())return;
 const f=pass.to,age=clock-pass.t;
 if((f!==journal.pages.home&&f!==journal.pages.far)||age<0||age>3.2){facingPass=null;return;}
 const c=camera.position,o=facingLocal(f,c.x,c.y,c.z);
 const d=o.d*pass.side,dist=facingDepth(f,P.x,P.z)*pass.side;
 if(dist<-.05||d>5){facingPass=null;return;}
 if(pass.out)return;
 // Ease the boom through the same opening. Otherwise a crosswind can
 // pull one of the uprights straight through the lens before it arrives.
 const focus=ss(0,.46,age)*(1-ss(.91,4.94,d))*(1-ss(2.37,3.19,age))*
    (1-ss(3.5,6.3,Math.abs(o.u)));
 if(focus<=0)return;
 const u=lerp(o.u,clamp(o.u,-1.01,1.01),focus);
 const h=lerp(o.h,clamp(o.h,1.48,4.39),focus);
 if(Math.abs(o.u-u)+Math.abs(h-o.h)<.00001)return;
 const aim=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(CAM.dist).add(c);
 facingWorld(f,u,h,o.d,c);
 camera.lookAt(aim);
}
function carryFacingCamera(from,to,yaw){
 const old=throughPage(from,to,{x:CAM.tx,y:CAM.ty,z:CAM.tz});
 CAM.tx=old.x;CAM.ty=old.y;CAM.tz=old.z;
 CAM.yaw+=yaw;CAM.idle=0;CAM.flyleaf=0;CAM.bearing=null;
 if(letter.yaw!==null)letter.yaw+=yaw;
 // The air left on the old hillside stays there. Never stitch the last
 // metre of that trail to the glider hundreds of metres away.
 drawSlipstream.clear();
 stitchAim.frame=null;
}
onFacing=(event,from,to,hit,yaw,spark)=>{
 if(event==='step'){
    facingPass={to,side:hit.side,t:clock,out:false};
    carryFacingCamera(from,to,yaw);
 }else if(event==='home'||event==='far'||event==='sky'||event==='close'){
    facingPass=null;stitchAim.frame=null;
 }
 facingCue(event,from,to,hit,spark);
};
