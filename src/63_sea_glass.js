/* The silver side of the sheet. One small, transparent plate holds
   headlands, ink and the two faces of the paper boat. It borrows the
   bends in the current sail and skeleton. No second island render. */
function seaPrintStrength(lens,q){
 const p=lens.position,r=Math.hypot(p.x,p.z);
 if(q.preferred==='speed'||q.far<=.76||p.y<=.08||p.y>=76||r<=136)return 0;
 const e=lens.matrixWorld.elements;
 const outward=-(e[8]*p.x+e[10]*p.z)/r;
 const coast=Math.max(ss(196,219,r),ss(7,19,p.y),ss(-.823,-.281,outward));
 return coast*ss(.76,.91,q.far)*ss(136,185,r)*ss(.08,.89,p.y)*ss(76,33,p.y);
}
function seaPrintSize(w,h,small){
 const edge=Math.min(small?320:544,Math.max(w,h)),k=edge/Math.max(1,w,h);
 return [Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))];
}
function quireSilhouette(){
 // One vertex per five cells. Reuse the coordinates of the actual folds.
 const skip=5,n=N/skip,grid=new THREE.PlaneGeometry(1,1,n,n);
 const ink=new THREE.BufferAttribute(new Float32Array(3*(n+1)**2),3);
 for(let j=0,k=0;j<=N;j+=skip){
    for(let i=0;i<=N;i+=skip,k++){
       const v=i+j*NV,y=VY[v];
       grid.attributes.position.setXYZ(k,VX[v],y,VZ[v]);
       const p=Math.min(i,N-1)+Math.min(j,N-1)*N;
       const dye=4*p;
       ink.setXYZ(k,(tintData[dye]/255)**2,(tintData[dye+1]/255)**2,(tintData[dye+2]/255)**2);
    }
 }
 grid.setAttribute('color',ink);grid.computeBoundingSphere();
 return grid;
}
function seaPrintPlate(){
 const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,generateMipmaps:false});
 target.texture.name='The silver side';
 const plate=new THREE.Scene(),clear=new THREE.Color();
 const paint=new THREE.ShaderMaterial({
   side:THREE.DoubleSide,vertexColors:true,
   uniforms:{uSun:U.uSun,uSunCol:U.uSunCol,uDusk:U.uDusk,range:{value:1}},
   vertexShader:`
    #include <common>
    #include <skinning_pars_vertex>
    varying vec3 mirrorPoint,dye;
    void main(){
      #include <skinbase_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vec4 world=modelMatrix*vec4(transformed,1.);
      mirrorPoint=world.xyz;
      #ifdef USE_SKINNING
         // The swimmer reflects around the local crest. The translation
         // of the inverted mesh is twice the height of that plane.
         mirrorPoint.y-=modelMatrix[3].y*.5;
      #endif
      dye=color;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
   fragmentShader:`
    uniform vec3 uSun,uSunCol;
    uniform float uDusk,range;
    varying vec3 mirrorPoint,dye;
    void main(){
      vec3 face=cross(dFdx(mirrorPoint),dFdy(mirrorPoint));
      if(mirrorPoint.y>.0)discard;
      face.y=-face.y;
      float side=dot(face,uSun)*inversesqrt(max(dot(face,face),1.e-18));
      float distanceFromEye=length(mirrorPoint-cameraPosition);
      float fade=1.-smoothstep(43.,range,distanceFromEye);
      vec3 colour=dye*(.365+.293*max(.0,side))+.007;
      colour*=mix(vec3(1.),uSunCol,.38);
      colour*=mix(vec3(1.),vec3(.394,.449,.761),uDusk);
      // The near ink carries the luminous vermilion of the red seals.
      colour+=vec3(.399,.054,.012)*max(0.,dye.r-1.4*dye.g)*(1.-smoothstep(46.,96.,distanceFromEye))*(1.-uDusk*.57);
      gl_FragColor=vec4(colour*fade,fade);
    }`
 });
 const reverse=new THREE.Matrix4().makeScale(1,-1,1);
 function print(geom){
    const m=new THREE.Mesh(geom,paint);
    m.matrixAutoUpdate=false;m.matrix.copy(reverse);plate.add(m);return m;
 }
 const island=print(quireSilhouette());
 const headlands=cliffFaces.map(({land,objects,tower})=>({
    objects,out:print(land.geometry),tower:tower&&print(tower.geometry)
 }));
 const hull=print(skiffArt.hull.geometry),sail=print(skiffArt.sail.geometry);
 sail.frustumCulled=false;
 const blank=new THREE.BufferGeometry(),actor=new THREE.SkinnedMesh(blank,paint);
 const leaf=print(blank);
 const paper=new THREE.MeshBasicMaterial({map:pageTex,side:THREE.DoubleSide,toneMapped:false});
 leaf.material=sail.material=paper;
 leaf.frustumCulled=false;
 actor.bindMode=THREE.DetachedBindMode;actor.frustumCulled=false;
 actor.scale.y=-1;plate.add(actor);
 function pose(fin){
    const wake=seaMat.uniforms.uWakePulse.value.x;
    const height=wake?2*seaLevel(P.x,P.z):0;
    const mesh=fin?.mesh||(wake&&hillRig?.worn?hillRig.mesh:null);
    actor.visible=!!mesh;
    if(mesh){
       // Deckle's rig stores world-space joints with identity bind matrices.
       // The original mesh keeps its parent and owns the bone texture.
       actor.geometry=mesh.geometry;
       actor.skeleton=mesh.skeleton;
       actor.position.y=fin?0:height;
       if(!fin)mesh.updateWorldMatrix(true,true);
    }
    // The Glass gift already lays the map itself across the waves.
    leaf.visible=wake<0&&!knowsSkip();
    if(leaf.visible){
       leaf.geometry=letter.mesh.geometry;
       leaf.matrix.multiplyMatrices(reverse,letter.mesh.matrixWorld);
       leaf.matrix.elements[13]+=height;
       leaf.matrixWorldNeedsUpdate=true;
    }
    const boat=skiffArt.hull.parent;
    hull.visible=sail.visible=boat.visible;
    if(leaf.visible||sail.visible){
       const t=U.uDusk.value;
       paper.color.setRGB(.642-.486*t,.573-.391*t,.496-.162*t);
    }
    if(boat.visible){
       boat.updateWorldMatrix(true,true);
       hull.matrix.multiplyMatrices(reverse,skiffArt.hull.matrixWorld);
       sail.matrix.multiplyMatrices(reverse,skiffArt.sail.matrixWorld);
       hull.matrixWorldNeedsUpdate=sail.matrixWorldNeedsUpdate=true;
    }
    for(const {objects,out,tower} of headlands){
       out.visible=distantIsles.visible&&objects.visible;
       if(tower)tower.visible=out.visible;
    }
 }
 function expose(fin,strength){
    const small=TOUCHY||Q.far<.88;
    const [w,h]=seaPrintSize(canvas.width,canvas.height,small);
    if(w!==target.width||h!==target.height)target.setSize(w,h);
    paint.uniforms.range.value=Math.min(398,Math.max(125,scene.fog.far*.814));
    const previous=renderer.getRenderTarget(),auto=renderer.autoClear;
    const opacity=renderer.getClearAlpha(),shadows=renderer.shadowMap.autoUpdate;
    renderer.getClearColor(clear);
    try{
       pose(fin);
       renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;
       renderer.setClearColor(0,0);renderer.setRenderTarget(target);
       renderer.render(plate,camera);
       const u=seaMat.uniforms;
       u.uSaltPlate.value=target.texture;
       u.uSaltLens.value.set(strength,h/w,CALM?.32:1);
       return {calls:renderer.info.render.calls,tris:renderer.info.render.triangles};
    }finally{
       actor.skeleton=null;actor.geometry=leaf.geometry=blank;
       renderer.setRenderTarget(previous);renderer.setClearColor(clear,opacity);
       renderer.autoClear=auto;renderer.shadowMap.autoUpdate=shadows;
    }
 }
 function dispose(){
    target.dispose();island.geometry.dispose();blank.dispose();paint.dispose();paper.dispose();
 }
 return {expose,dispose};
}
let seaPrint=null,seaPrintOff=false;
function seaActor(){
 if(mode==='firstLight'&&sparkStage?.root.visible&&sparkStage.eelRig?.visible)return sparkStage.eel;
 if(ferryArt?.root.visible&&ferryArt.fin.mesh.visible)return ferryArt.fin;
 if(wakeSwimmer?.root.visible)return wakeSwimmer.fin;
 return null;
}
function laySeaPrint(fin=seaActor()){
 if(tideSheet.material!==seaMat||!tideSheet.visible||!canvas.width||!canvas.height)return null;
 if(!fin&&!['play','firstLight','photo','pause','postcard','homeFlight','ferry','course'].includes(mode))return null;
 if(fin)showSeaPressure(fin);
 if(mode==='play'||mode==='postcard'||mode==='pause'||mode==='photo'){
    seaStroke(P,seaMat.uniforms,TK,hillRig,letter,CALM);
 }
 if(seaPrint&&Q.preferred==='speed'){seaPrint.dispose();seaPrint=null;}
 if(seaPrintOff)return null;
 const strength=seaPrintStrength(camera,Q);
 if(strength<.002)return null;
 try{return (seaPrint??=seaPrintPlate()).expose(fin,strength);}
 catch(err){
    seaPrintOff=true;seaPrint?.dispose();seaPrint=null;
    console.warn('Sea reflections unavailable. Using the painted sky.',err);
    return null;
 }
}
function liftSeaPrint(){
 // Another camera may use this ocean through a portal or a watch.
 seaMat.uniforms.uSaltLens.value.x=0;
 seaMat.uniforms.uSaltPlate.value=null;
 seaMat.uniforms.uWakePulse.value.x=0;
 clearSeaPressure();
}
