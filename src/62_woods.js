/* Trees are folded once per species. The little leaves are only placed
   nearby. Keep outside-frame shadow casters in the sunlight volume. */
const canopyMotion={value:1},canopyLens={value:1},canopyFox={value:new THREE.Vector4()};
function leafPaper(){
 const mat=LAMB({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
 mat.userData.u={uCanopyMotion:canopyMotion,uCanopyLens:canopyLens,uCanopyFox:canopyFox};
 const vary='varying vec3 vW,vFold; varying vec4 vTone; varying float vY;';
 return inject(mat,vary+`
  attribute vec3 aDist;
  attribute vec4 aFx;
  uniform float uTime,uCanopyMotion;uniform vec3 uWind;`,`
  vec3 c=instanceMatrix[3].xyz;
  vec2 wx=normalize(instanceMatrix[0].xz),wz=normalize(instanceMatrix[2].xz);
  float along=dot(c.xz,uWind.xy)*.115;
  float wind=(.46+.31*sin(uTime*1.3-along)+.22*sin(uTime*2.32+c.z*.15+aFx.y));
  float h=max(0.,position.y);
  float flutter=sin(23.*position.z+9.*position.x+uTime*3.2-along+aFx.y);
  transformed.xz+=vec2(dot(wx,uWind.xy),dot(wz,uWind.xy))*(.003+.0035*uWind.z)*h*h*wind*uCanopyMotion;
  transformed.y+=length(position.xz)*.04*wind*flutter*uCanopyMotion;
  vFold=aDist*length(instanceMatrix[0].xyz);
  vW=(instanceMatrix*vec4(transformed,1.)).xyz;
  vTone=aFx;vY=h;
 `,FOLDS+vary+`
  uniform float uCanopyLens;
  uniform vec4 uCanopyFox;
  uniform vec3 uMe,uWind;`,`
  vec3 ray=vW-cameraPosition;
  float dist2=dot(ray,ray);
  vec2 fibre=vW.xz*.17+vW.y*vec2(.23,.09);
  vec4 n=texture2D(uNoise,fibre);
  // Fold the leaves back where they obscure the courier. A textured,
  // feathered edge avoids a hard circular hole through the canopy.
  if(dist2<540.&&uCanopyLens>.5){
    float wing=clamp(uCanopyLens-1.,0.,1.);
    vec3 gaze=uMe+vec3(0.,1.05+.56*wing,0.)-cameraPosition;
    float along=clamp(dot(ray,gaze)/max(.02,dot(gaze,gaze)),0.,1.);
    float across=length(ray-along*gaze);
    float feather=smoothstep(.0,1.,along);
    float span=mix(.37+.56*wing,1.07+wing*1.17,feather)+(n.g-.5)*.54;
    if(across<span||dist2<.42+wing*1.27)discard;
  }
  // A second aperture opens to the moving fox. This preserves
  // the edge trees and the shadows they cast on the clearing.
  if(uCanopyFox.w>.0 && dist2<2180.){
    vec3 axis=uCanopyFox.xyz-cameraPosition;
    float at=clamp(dot(ray,axis)/max(.02,dot(axis,axis)),0.,1.);
    float radius=mix(2.91,4.43,at)+.53*(n.r-.5);
    if(length(ray-at*axis)<radius*uCanopyFox.w)discard;
    vec3 player=uMe+vec3(0.,1.,0.)-cameraPosition;
    float along=clamp(dot(ray,player)/max(.02,dot(player,player)),0.,1.);
    if(length(ray-along*player)<(2.71+along*.88)*uCanopyFox.w)discard;
  }
  float px=length(fwidth(vW));
  vec3 leaf=diffuseColor.rgb;
  leaf*=mix(vec3(.8,.88,1.18),vec3(1.27,1.09,.7),vTone.x);
  leaf*=.80+.39*vTone.z;
  float sunfleck=texture2D(uNoise,fibre*.128-vec2(uTime*.002,.0)).g;
  leaf*=.72+.32*n.r+.32*smoothstep(.36,.8,sunfleck);
  leaf=foldLines(leaf,vFold,vec3(.27),px);
  float shade=clamp((vY-.04)*1.68,0.,1.);
  leaf*=mix(vec3(.57,.69,.93),vec3(1.1,1.,1.),shade);
  leaf+=vec3(.005,.012,.02)*(1.-shade*.6);
  diffuseColor.rgb=leaf;
 `,`
   float rim=pow(max(0.,dot(normalize(vW-cameraPosition),uSun)),3.);
   totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.095,.13,.15),vec3(.025,.019,.05),uDusk);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.71,.38)*(.22+.25*vY)*rim*(1.-uDusk);
 `);
}
const woodland=(()=>{
 const main=leafPaper(),forest=treePalette.map((colors,id)=>{
   const {profile,tips}=treeSheets(id);
   return {profile,tips,members:[]};
 });
 const p=new THREE.Vector3(),size=new THREE.Vector3(),turn=new THREE.Quaternion();
 for(const [id,v] of [...COPSES,...seaTrees].entries()){
    const [x,y,z,h,f]=v,k=v[5]??groveSpecies(v,id);
    // Room for Flyleaf Halt, the hanging bell and the departure arc.
    if(v[5]===undefined&&(Math.hypot(x-lanternStop.x,z-lanternStop.z)<6.91||
        Math.hypot(x-lanternStop.x+1,z-lanternStop.z-7.77)<4.62))continue;
    const scale=h*(.76+hash2(id,32)*.38)*(k===0||k===4?1:.88);
    const mat=new THREE.Matrix4();
    mat.compose(p.set(x,y,z),turn.setFromAxisAngle(UPV,f*38.26),size.set(scale,h,scale));
    forest[k].members.push({sea:v[5]!==undefined,x,y:y+h*.46,z,r:h*.71,matrix:mat.elements,fx:[hash2(id,1),f*16,hash2(id,8),f]});
 }
 const mesh=(sheet,n,shadow)=>{
   const m=fxAttr(new THREE.InstancedMesh(sheetGeo(sheet),main,n),n);
   m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
   m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);m.count=0;
   return m;
 };
 return forest.map(({profile,tips,members})=>{
    const trees=mesh(profile,members.length,false);
    // Same canopy geometry. Only the instance transforms differ. The
    // depth pass reads no pigments. Leave the colour count at zero.
    const shadow=sightCasters(trees,members.length);
    scene.add(shadow);
    return {trees,shadow,tips:mesh(tips,members.length,false),members};
 });
})();
const treeClip=new THREE.Frustum(),treeMatrix=new THREE.Matrix4();
function pushTree(mesh,tree){
 const i=mesh.count++;
 mesh.instanceMatrix.array.set(tree.matrix,i*16);
 mesh.fx.array.set(tree.fx,i*4);
}
function placeTrees(lens=camera,clear=null){
 const fox=trip.wild;
 if(clear)canopyFox.value.set(clear.x,clear.y,clear.z,clear.w);
 else if(trip.noon&&(mode==='play'||mode==='photo'||mode==='pause'||mode==='noonEcho')){
    const b=noonPose(trip.noon);
    canopyFox.value.set(b.x,b.y,b.z,2.716);
 }
 else if(trip.redStar&&['play','photo','pause'].includes(mode)){
    const p=guardiansHome[0],k=ss(1583,1707,trip.redStar.tick);
    canopyFox.value.set(lerp(P.x,p.x,k),lerp(P.y+.66,p.y+3.354,k),lerp(P.z,p.z,k),lerp(.941,1.064,k));
 }
 else if(trip.wish&&(mode==='play'||mode==='photo'||mode==='pause')){
    const b=wishBob(trip.wish);
    canopyFox.value.set(b.x,b.y,b.z,lerp(1.521,.872,ss(1181,1264,trip.wish.tick)));
 }
 else if(trip.sling&&duelPosts[0].hawk&&(mode==='play'||mode==='photo'||mode==='pause')){
    const eye=duelPosts[0].hawk.bird.root.getWorldPosition(crewV());
    canopyFox.value.set(eye.x,eye.y,eye.z,1.014*ss(55,198,trip.sling.tick));
 }
 else if(fox&&(mode==='play'||mode==='photo')&&(wildBusy(fox)||fox.phase==='free'||wildNear(P,fox)<20))
    canopyFox.value.set(fox.x,fox.y+1.76,fox.z,1);
 else if(journal.wick?.red&&trip.focus==='court0'&&(mode==='play'||mode==='photo'||mode==='pause')&&horiz(P,guardiansHome[0])<12){
    const p=guardiansHome[0];
    canopyFox.value.set(p.x,p.y+3.354,p.z,1.064*ss(12,5,horiz(P,p)));
 }
 else if(mode!=='play'&&mode!=='photo'||!starWardLens(canopyFox.value))canopyFox.value.w=0;
 canopyMotion.value=CALM?.16:1;
 canopyLens.value=clear||mode==='play'||mode==='company'&&!!islandCompany||mode==='postcard'||mode==='photo'||mode==='ferry'||mode==='delivery'||mode==='pause'?1+(trip.north||trip.star||trip.wish||trip.redStar?1:letter.open):0;
 lens.updateMatrixWorld();
 treeClip.setFromProjectionMatrix(treeMatrix.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse));
 const p=lens.position,range=(TOUCHY?42:60)*Q.far;
 const sunlight=sightSun(sun);
 for(const s of sightSheets)sightSelect(s,treeClip,sunlight);
 for(const {trees,tips,shadow,members} of woodland){
   trees.count=tips.count=shadow.shown=0;
   for(const t of members){
      if(t.sea&&!distantIsles.visible)continue;
      const x=t.x-p.x,y=t.y-p.y,z=t.z-p.z;
      const d2=x*x+y*y+z*z;
      if(t.sea&&d2>(scene.fog.far+80)*(scene.fog.far+80))continue;
      if(sightSphere(sunlight,t))shadow.instanceMatrix.array.set(t.matrix,shadow.shown++*16);
      if(!sightSphere(treeClip,t))continue;
      pushTree(trees,t);
      if(d2<(range+t.r)*(range+t.r))pushTree(tips,t);
   }
   shadow.visible=shadow.shown>0;
   if(shadow.visible)shadow.instanceMatrix.needsUpdate=true;
   for(const g of [trees,tips]){
     g.visible=g.count>0;
     if(g.visible){g.instanceMatrix.needsUpdate=true;g.fx.needsUpdate=true;}
   }
 }
}
function renderWorld(stormTime=null,clear=null,expose=null,fin=null){
 U.uTideClock.value=(stormTime??(mode==='title'?U.uTime.value:clock))%swellCycle;
 U.uTideScale.value=stormTime==null?tideHeave(SKY.u,SKY.rain):1.24;
 if(pastThroughWatch()||renderPages())return;
 placeTrees(camera,clear);
 placeIsles();
 const silver=laySeaPrint(fin);
 try{
    if(expose&&expose())return;
    const graded=throughDaybreak();
    if(!graded)renderer.render(scene,camera);
    if(silver){
       const main=graded?dawnCost:{level:0,calls:renderer.info.render.calls,tris:renderer.info.render.triangles};
       main.calls+=silver.calls;main.tris+=silver.tris;dawnCost=main;
    }
 }finally{
    // Another view may use this same ocean through a portal or a watch.
    seaMat.uniforms.uSaltLens.value.x=0;
    seaMat.uniforms.uSaltPlate.value=null;
 }
}
