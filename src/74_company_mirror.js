/* A plane through the current tide is both the mirror and the near
   clip surface of a second camera. Only the neighbouring bank above
   that plane contributes. The ordinary lens retains its depth buffer. */
function crewTideLens(main,eye,h){
 const axis=main.getWorldDirection(crewV());
 axis.y=-axis.y;
 eye.position.copy(main.position);eye.position.y=h*2-main.position.y;
 eye.up.setFromMatrixColumn(main.matrixWorld,1);eye.up.y*=-1;
 eye.lookAt(axis.add(eye.position));eye.updateMatrixWorld(true);
 eye.near=main.near;eye.far=main.far;
 eye.projectionMatrix.copy(main.projectionMatrix);
 eye.projectionMatrixInverse.copy(main.projectionMatrixInverse);
 const plane=new THREE.Plane(crewV(0,1,0),-h+.027).applyMatrix4(eye.matrixWorldInverse);
 const q=plane.normal,c=new THREE.Vector4(q.x,q.y,q.z,plane.constant);
 const corner=new THREE.Vector4(q.x<0?-1:1,q.y<0?-1:1,1,1).applyMatrix4(eye.projectionMatrixInverse);
 const d=c.dot(corner);
 if(d<.0009||main.position.y<h+.05)return false;
 c.multiplyScalar(2/d);
 const p=eye.projectionMatrix.elements;
 p[2]=c.x-p[3];p[6]=c.y-p[7];p[10]=c.z-p[11];p[14]=c.w-p[15];
 eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
 return true;
}
function crewWaterMirror(v){
 const u=v.water.material.uniforms;
 u.mirrorPower.value=0;
 if(!v.level)return;
 const target=renderer.getRenderTarget(),w=target?.width||renderer.domElement.width,h=target?.height||renderer.domElement.height;
 const scale=Math.min(v.level===1?.263:.475,(v.level===1?615:1124)/Math.max(w,h));
 const x=Math.max(2,Math.round(w*scale)),y=Math.max(2,Math.round(h*scale));
 if(!v.mirror){
    v.mirror=new THREE.WebGLRenderTarget(x,y,{depthBuffer:true,stencilBuffer:false});
    v.tideCam=new THREE.PerspectiveCamera();
    v.live.push(()=>v.mirror.dispose());
 }
 const eye=v.tideCam;
 if(!crewTideLens(v.cam,eye,v.sea))return;
 const old=renderer.shadowMap.autoUpdate,auto=renderer.shadowMap.needsUpdate;
 const sight=v.stone.userData.u.sight.value,aperture=sight.w;
 const hide=[v.water,v.fx?.add.obj,v.fx?.paint.obj,...(v.blocks||[]).map(b=>b.detail)].filter(m=>m?.visible);
 try{
    sight.w=0;v.mirror.setSize(x,y);
    for(const m of hide)m.visible=false;
    if(v.sun.shadow.map)renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(v.mirror);renderer.render(v.sc,eye);
    v.reflected={triangles:renderer.info.render.triangles,calls:renderer.info.render.calls};
    u.mirrorMap.value=v.mirror.texture;u.mirrorPower.value=1;
    u.mirrorView.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
 }finally{
    sight.w=aperture;
    for(const m of hide)m.visible=true;
    renderer.shadowMap.autoUpdate=old;renderer.shadowMap.needsUpdate=auto;
    renderer.setRenderTarget(target);
 }
}
function crewFoamAtlas(field){
 const size=field.key==='sound'?1728:704,half=size/2,d=new Uint8Array(size*size*4);
 for(const s of field.solids){
    if(!s.static||s.pass||s.off||crewBase(s,s.x,s.z)>3.7)continue;
    const lowX=clamp(Math.floor(s.x-s.w+half)-12,0,size-1),highX=clamp(Math.ceil(s.x+s.w+half)+12,0,size-1);
    const lowZ=clamp(Math.floor(s.z-s.h+half)-12,0,size-1),highZ=clamp(Math.ceil(s.z+s.h+half)+12,0,size-1);
    for(let j=lowZ;j<=highZ;j++)for(let i=lowX;i<=highX;i++){
       const x=i+.5-half-s.x,z=j+.5-half-s.z;
       let outside=-1000;
       for(const e of s.edges)outside=Math.max(outside,e.nx*x+e.nz*z-e.d);
       const k=(i+size*j)*4;
       const v=Math.round(clamp(191-outside*18,0,255));
       const h=Math.round(clamp((s.y+3)*22,0,255));
       if(v>d[k]||v===d[k]&&h>d[k+1]){d[k]=v;d[k+1]=h;}
       if(s.y>3.64)d[k+2]=Math.max(d[k+2],v);
       d[k+3]=Math.max(d[k+3],Math.min(255,Math.round(s.y*5.739))*v/255);
    }
 }
 const t=new THREE.DataTexture(d,size,size,THREE.RGBAFormat);
 t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;
 return t;
}

function crewLagoon(v){
 const atlas=crewFoamAtlas(v.field);
 v.live.push(()=>atlas.dispose());
 const water=v.water;
 water.material.dispose();
 water.material=new THREE.ShaderMaterial({
    uniforms:{...v.sky,tide:v.tide,windward:v.windward,mirrorMap:{value:null},
       banksSpan:{value:atlas.image.width},
       mirrorView:{value:new THREE.Matrix4()},mirrorPower:{value:0},banks:{value:atlas}},
    side:THREE.DoubleSide,
    vertexShader:`varying vec3 point;
       varying vec4 mirrored;
       uniform mat4 mirrorView;
       void main(){
          vec4 v=modelMatrix*vec4(position,1.);
          point=v.xyz;mirrored=mirrorView*v;
          gl_Position=projectionMatrix*viewMatrix*v;
       }`,
    fragmentShader:`varying vec3 point;
       varying vec4 mirrored;
       uniform vec3 airColor,direction;
       uniform float tide,tick,night,storm,mirrorPower,banksSpan;
       uniform vec2 windward;
       uniform sampler2D paper,mirrorMap,banks;
       void main(){
          vec3 toEye=cameraPosition-point;
          float dist=length(toEye);
          vec3 V=toEye/dist;
          vec2 xz=point.xz;
          vec4 shelf=texture2D(banks,clamp(xz/banksSpan+.5,.001,.999));
          float emerging=smoothstep(-.87,.16,shelf.g*11.593-3.-tide);
          float shore=max(shelf.b,emerging*shelf.r);
          float nearBank=10.61-14.1667*shore;
          vec2 drift=tick*windward*.00089;
          vec2 uv=xz*.0131+drift;
          vec4 cloud=texture2D(paper,uv*.274+vec2(.027,.06));
          vec4 a=texture2D(paper,uv*vec2(.512,3.622)+vec2(.00142,-.0141)*tick+cloud.g*.0681);
          vec4 b=texture2D(paper,uv.yx*vec2(3.829,1.482)+vec2(-.01873,.0295)*tick-a.a*.067);
          vec4 c=texture2D(paper,xz*.31+vec2(.0123,-.0367)*tick+b.ga*.088);
          vec2 ripple=(a.ga+b.rg-1.)*.61+(c.ra-.5)*.119;
          float pulse=sin(xz.x*.74+xz.y*2.13-1.788*tick+a.a*14.72+cloud.b);
          ripple.y+=pulse*.035;
          float grazing=pow(1.-abs(V.y),3.);
          vec3 N=normalize(vec3(ripple.x,3.93,ripple.y));
          vec3 refl=reflect(-V,N);
          float glitter=max(0.,dot(direction,refl));
          float toward=smoothstep(.21,.81,cloud.a);
          vec3 sea=mix(vec3(.009,.127,.237),vec3(.012,.465,.518),toward*.571+grazing*.31);
          sea=mix(sea,vec3(.019,.636,.576),.584*shore+.31*(1.-grazing));
          sea*=1.-.58*storm;
          sea*=.87+a.g*.263;
          sea*=mix(vec3(1.),vec3(.158,.243,.478),night);
          vec2 warped=mirrored.xy/max(.001,mirrored.w)*.5+.5+ripple*vec2(.027,.089)*(1.+storm*.644);
          float inside=smoothstep(0.,.05,min(warped.x,1.-warped.x))*smoothstep(0.,.05,min(warped.y,1.-warped.y));
          vec3 reflection=texture2D(mirrorMap,clamp(warped,.001,.999)).rgb;
          vec3 skyTint=mix(vec3(.406,.702,.88),vec3(.047,.081,.175),night);
          sea=mix(sea,mix(skyTint,reflection,inside*mirrorPower),.154+.426*grazing);
          sea*=1.-shelf.a*.33;
          float foam=1.-smoothstep(.07,.57,nearBank+a.r*.44-.347*b.g-.083*pulse);
          float wake=nearBank+.764*a.g-.587*b.b;
          foam+=.69*(1.-smoothstep(.014,.19,abs(wake-1.052-.288*sin(tick*2.07+a.g*7.))));
          foam+=.496*(1.-smoothstep(.062,.137,abs(wake-1.997-.58*sin(tick*.964+cloud.g*7.))));
          float crest=smoothstep(.927,.981,pulse)*smoothstep(.52,.716,b.g)*.71;
          vec3 sun=mix(vec3(1.671,.738,.251),vec3(.397,.64,1.),night);
          sea+=sun*(.377*pow(glitter,19.)+1.736*pow(glitter,488.))*(1.-storm*.741);
          sea=mix(sea,mix(vec3(.751,.969,.942),vec3(.282,.512,.847),night),clamp(foam*.894+crest,0.,1.));
          if(banksSpan>1000.){
             // Light from the three submerged tuning forks moves
             // out across the lake, breaking on the wind ripples.
             vec2 center=xz.x< -272.?vec2(-478.,53.):xz.x<255.?vec2(0.,-64.):vec2(472.,28.);
             vec2 toWave=xz-center;
             float r=length(toWave)+3.7*ripple.x;
             float rings=abs(fract(.042*r-tick*.273+.11*cloud.b)-.5);
             float halo=1.-smoothstep(14.,163.,r);
             vec3 line=night>.5?vec3(.126,.817,1.57):vec3(.93,.754,.42);
             sea+=line*halo*(.074+.207*(1.-smoothstep(.004,.038+fwidth(r)*.033,rings)));
             sea=mix(sea,airColor,smoothstep(131.,683.,dist));
          }else sea=mix(sea,airColor,smoothstep(79.,409.,dist));
          gl_FragColor=vec4(sea,1.);
          #include <colorspace_fragment>
       }`
 });
}
