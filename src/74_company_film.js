/* A linear light pipeline for the far coast. Extract threshold light,
   blur at two scales, shade contact edges and pull focus using true
   camera depth. The low power path uses Three's direct renderer. */
const crewBlitVertex=`varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const crewKawase=`varying vec2 uv0;
 uniform sampler2D image;
 uniform vec2 stepPx;
 uniform float first;
 void main(){
    vec2 d=stepPx;
    vec3 c=texture2D(image,uv0).rgb*4.;
    c+=texture2D(image,uv0+d).rgb;
    c+=texture2D(image,uv0-d).rgb;
    c+=texture2D(image,uv0+d*vec2(1.,-1.)).rgb;
    c+=texture2D(image,uv0+d*vec2(-1.,1.)).rgb;
    c=min(c*.125,vec3(6.));
    float peak=max(max(c.r,c.g),c.b);
    float hot=smoothstep(.472,1.081,peak);
    c=mix(c,c*hot*max(.057,(peak-.431)/max(.063,peak)),first);
    gl_FragColor=vec4(c,1.);
 }`;
const crewGrade=`varying vec2 uv0;
 uniform sampler2D image,depth,soft,foggy;
 uniform vec2 pixel,clipPlane;
 uniform vec4 lens,flare,sun,eclipse,corona;
 uniform vec3 pigment;
 uniform float quiet,tick;
 float eyeDepth(float d){
    return clipPlane.x*clipPlane.y/(clipPlane.y-(clipPlane.y-clipPlane.x)*d);
 }
 float Y(vec3 c){return dot(c,vec3(.213,.718,.069));}
 vec3 glaze(vec3 v){
    vec3 h=max(vec3(0.),v-.0016);
    vec3 softKnee=h/(1.+.283*h);
    vec3 peak=1.176*h/(h+.312);
    return mix(softKnee,peak,smoothstep(vec3(.1),vec3(1.1),h)*.482);
 }
 float hash(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
 void main(){
    vec2 uv=uv0,local=uv-.5;
    float r=length(local),aspect=pixel.y/pixel.x;
    float hit=flare.x,burst=flare.y;
    float shake=hit*.69+burst*.41;
    float z=eyeDepth(texture2D(depth,uv).x);
    float blur=smoothstep(0.,.92,abs(z-lens.x)/max(lens.x,z));
    blur*=lens.y;
    vec3 raw=texture2D(image,uv).rgb;
    vec3 color=raw;
    vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
    vec3 E=texture2D(image,uv+dx).rgb,W=texture2D(image,uv-dx).rgb;
    vec3 N=texture2D(image,uv+dy).rgb,S=texture2D(image,uv-dy).rgb;
    float lo=min(min(Y(E),Y(W)),min(Y(N),Y(S))),hi=max(max(Y(E),Y(W)),max(Y(N),Y(S)));
    if(hi-lo>.038){
       vec2 tangent=vec2(Y(N)-Y(S),Y(W)-Y(E));
       tangent*=inversesqrt(dot(tangent,tangent)+.00007)*pixel;
       vec3 blur2=(texture2D(image,uv+.84*tangent).rgb+texture2D(image,uv-.84*tangent).rgb)*.5;
       vec3 rays=(E+W+N+S)*.25;
       color=mix(color,mix(blur2,rays,.297),.44*smoothstep(.04,.337,hi-lo));
    }
    if(blur>.34||shake>.061){
       vec3 sum=color;float n=1.;
       float blurDist=max(0.,blur-.34)*1.34;
       vec2 u=vec2(.714,.698);
       for(int j=0;j<11;j++){
          float f=(float(j)+1.)/11.;
          u=mat2(-.73738,-.67549,.67549,-.73738)*u;
          vec2 where=uv+sqrt(f)*pixel*(1.62+blurDist*6.64)*u-local*(f-.53)*shake*.032;
          float zz=eyeDepth(texture2D(depth,where).x);
          float mixin=z>zz?1.-smoothstep(.51,1.6,z-zz):1.;
          mixin=max(.096,mixin);
          sum+=texture2D(image,where).rgb*mixin;n+=mixin;
       }
       color=mix(color,sum/n,clamp(blurDist+shake*r,0.,.948));
    }
    float dX=eyeDepth(texture2D(depth,uv+dx*1.31).x);
    float dY=eyeDepth(texture2D(depth,uv+dy*1.31).x);
    float dZ=eyeDepth(texture2D(depth,uv-dx*1.31).x);
    float dW=eyeDepth(texture2D(depth,uv-dy*1.31).x);
    float crease=max(z-min(dX,dZ),z-min(dY,dW));
    float ink=smoothstep(.017,.073,crease/max(z,.001));
    float nearShade=clamp((2.*z-min(z,dX)-min(z,dZ)+2.*z-min(z,dY)-min(z,dW))/.514,0.,1.);
    color*=1.-(.118*ink+.071*nearShade)*(1.-min(blur,.93))*(1.-smoothstep(14.,44.,z));
    vec3 bloom=texture2D(foggy,uv).rgb;
    bloom+=texture2D(soft,uv).rgb*.437;
    if(eclipse.w>.001){
       // The projected lamp is behind the register. March twelve
       // taps towards it, giving full shadow to hard silhouettes.
       // Depth falloff leaves the near airframe and rock intact.
       float back=smoothstep(eclipse.z+9.,eclipse.z+46.,z);
       vec2 beam=eclipse.xy-uv;
       float reach=length(beam*vec2(aspect,1.))/max(.096,corona.x);
       float light=eclipse.w*back;
       vec3 blue=vec3(.131,.175,.391);
       color=mix(color,color*blue+vec3(.012,.009,.042),light*.774);
       if(light>.002 && reach<2.36){
          float rays=0.;
          float jitter=hash(floor(gl_FragCoord.xy))*.971;
          for(int j=0;j<12;j++){
             float f=(float(j)+jitter)/12.;
             float occluder=eyeDepth(texture2D(depth,uv+beam*(f*.782)).x);
             rays+=smoothstep(eclipse.z-6.,eclipse.z+16.,occluder)*(1.-.61*f);
          }
          rays=clamp(rays*.118,0.,1.);
          vec3 gold=mix(vec3(1.,.429,.127),vec3(.981,.176,.086),corona.y);
          gold=mix(gold,vec3(.372,.883,1.),corona.z);
          float ring=exp(-abs(reach-.786)*26.);
          float glow=exp(-reach*1.637);
          float rim=1.-smoothstep(1.716,2.36,reach);
          color+=light*gold*rim*(glow*(.437+1.221*rays)+.109*ring*rays);
       }
    }
    color+=bloom*lens.w;
    vec2 toSun=(uv-sun.xy)*vec2(aspect,1.);
    float halo=length(toSun);
    float ghostA=length((uv-.5+(sun.xy-.5)*.462)*vec2(aspect,1.));
    float ghostB=length((uv-.5+(sun.xy-.5)*.716)*vec2(aspect,1.));
    float flareUp=sun.z*sun.w;
    color+=flareUp*(vec3(1.,.485,.147)*(.116*exp(-3.17*halo)+.09*exp(-67.*abs(toSun.y)-3.88*halo))+
       vec3(.154,.316,.227)*(.142*exp(-41.*ghostA)+.053*(1.-smoothstep(.046,.055,ghostB))));
    float lum=Y(color);
    color=mix(vec3(lum),color,1.091);
    color=glaze(color*1.024);
    // Cooler ink in shade and warm ivory just below the shoulder.
    color*=mix(vec3(.941,.976,1.064),vec3(1.061,1.014,.963),smoothstep(.033,.841,lum));
    color+=vec3(.001,.003,.009)*(1.-smoothstep(.061,.236,lum));
    float edge=smoothstep(.26,.792,r);
    color*=1.-edge*(.318+.24*burst);
    color+=pigment*burst*edge*.241+hit*vec3(.031,.012,.007);
    color*=1.-flare.z*.424;
    color+=vec3(1.,.734,.421)*flare.w;
    float grain=hash(floor(gl_FragCoord.xy)+floor(tick*16.)*11.);
    color+=(grain-.5)*(.007+.011*min(1.,lum));
    gl_FragColor=vec4(max(color,vec3(0.)),1.);
    #include <colorspace_fragment>
 }`;
function crewFilmLayer(v){
 const pass=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const hdr=renderer.extensions.has('EXT_color_buffer_float');
 const type=hdr?THREE.HalfFloatType:THREE.UnsignedByteType;
 const sheet=new THREE.PlaneGeometry(2,2);
 const rt=(depthBuffer=false)=>new THREE.WebGLRenderTarget(8,8,{type,depthBuffer,
    minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});
 const main=rt(true),small=rt(),a=rt(),b=rt();
 main.depthTexture=new THREE.DepthTexture(8,8,THREE.UnsignedIntType);
 main.depthTexture.minFilter=main.depthTexture.magFilter=THREE.NearestFilter;
 const make=(frag,uniforms)=>new THREE.ShaderMaterial({vertexShader:crewBlitVertex,
    fragmentShader:frag,uniforms,depthTest:false,depthWrite:false,toneMapped:false});
 const blur=make(crewKawase,{image:{value:main.texture},stepPx:{value:new THREE.Vector2()},first:{value:0}});
 const grade=make(crewGrade,{image:{value:main.texture},soft:{value:small.texture},foggy:{value:b.texture},
    depth:{value:main.depthTexture},pixel:{value:new THREE.Vector2()},
    clipPlane:{value:new THREE.Vector2()},lens:{value:new THREE.Vector4()},
    flare:{value:new THREE.Vector4()},sun:{value:new THREE.Vector4()},pigment:{value:new THREE.Color()},
    eclipse:{value:new THREE.Vector4(0,0,0,0)},corona:{value:new THREE.Vector4()},
    quiet:{value:0},tick:v.sky.tick});
 const tile=new THREE.Mesh(sheet,grade);tile.frustumCulled=false;pass.add(tile);
 const taps=(src,dst,px,first=0)=>{
    const u=blur.uniforms;
    tile.material=blur;
    u.image.value=src.texture;u.stepPx.value.set(px/src.width,px/src.height);u.first.value=first;
    renderer.setRenderTarget(dst);renderer.render(pass,cam);
 };
 function fit(w,h){
    if(main.width===w&&main.height===h)return;
    main.setSize(w,h);small.setSize(Math.ceil(w/3),Math.ceil(h/3));
    a.setSize(Math.ceil(w/6),Math.ceil(h/6));b.setSize(a.width,a.height);
    grade.uniforms.pixel.value.set(1/w,1/h);
 }
 function finish(q,target,settings){
    const u=grade.uniforms,e=v.eye||{},camera=v.cam;
    const calm=settings.calm??CALM;
    const burst=e.cut||0;
    const light=v.sky.direction.value,proj=light.clone().multiplyScalar(390).add(camera.position).project(camera);
    const see=camera.getWorldDirection(crewV()).dot(light);
    const bloom=settings.bloom??(hdr?.307:.373);
    const farFocus=settings.focus??e.converge??7;
    u.lens.value.set(farFocus,settings.blur??(.394+.873*burst),.5,bloom);
    u.clipPlane.value.set(camera.near,camera.far);
    crewIndexSun(u,camera,q?.plane?.sky.mission?.index);
    const action=q?crewLead(q).action:null;
    const group=action?.eight?ss(76,124,action.age)*ss(224,182,action.age):0;
    u.flare.value.set(calm||!q?0:q.jolt,burst*(1-.94*group),settings.fade||0,settings.flash||0);
    u.sun.value.set(proj.x*.5+.5,proj.y*.5+.5,ss(.597,.964,see),(1-v.sky.storm.value)*(1-v.sky.night.value*.66));
    u.pigment.value.set(CREW_CAST[q?.front??0].color);
    taps(main,small,1.074,1);
    taps(small,a,1.671);taps(a,b,1.465);
    taps(b,a,2.177);taps(a,b,2.816);
    tile.material=grade;
    renderer.setRenderTarget(target);renderer.render(pass,cam);
 }
 function dispose(){
    sheet.dispose();blur.dispose();grade.dispose();
    for(const t of [main,a,b,small])t.dispose();
 }
 v.live.push(dispose);
 return {main,fit,finish,hdr};
}
function crewExpose(v,q,settings={}){
 const target=renderer.getRenderTarget();
 if(v.soundCloud)v.soundCloud.visible=false;
 if(v.blocks||v.soundSea)crewWaterMirror(v);
 if(q&&(q.pod||q.plane?.runway||q.fogArrival!=null&&q.t-q.fogArrival<120))crewSignalCloud(v,q);
 const enabled=settings.post??(v.level>0);
 const layer=enabled?(v.film||(v.film=crewFilmLayer(v))):null;
 if(layer){
    const dim=target?{x:target.width,y:target.height}:renderer.getDrawingBufferSize(new THREE.Vector2());
    layer.fit(Math.max(1,dim.x),Math.max(1,dim.y));
    renderer.setRenderTarget(layer.main);
 }
 try{
    if(v.coast)renderWorld(null,settings.clearing);
    else renderer.render(v.sc,v.cam);
    v.cost={draws:renderer.info.render.calls,tris:renderer.info.render.triangles};
    if(layer)layer.finish(q,target,settings);
 }finally{if(renderer.getRenderTarget()!==target)renderer.setRenderTarget(target);}
}
