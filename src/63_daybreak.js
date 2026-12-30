/* Low sunlight in the folded hills. Reconstruct the view ray at each
   pixel from the real camera, clip it to the first sheet, and integrate
   visibility in the shadow map already used to light that sheet. There
   is no second render of the island. A separate sky mask handles light
   at the horizon outside the near shadow volume. */
const dayVertex=`varying vec2 vP;
 void main(){vP=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const dayDepth=`
 varying vec2 vP;
 uniform sampler2D image,eye;
 uniform vec4 light,lens;
 uniform vec2 pixel,clip;
 float meters(vec2 p){
    float a=texture2D(eye,p).x;
    return clip.x*clip.y/(clip.y-a*(clip.y-clip.x));
 }
 float luma(vec3 c){return dot(c,vec3(.24,.62,.14));}
 float hash(vec2 p){
    return fract(52.982*.71*fract(dot(p,vec2(.06711,.00584))));
 }
`;
const dayVolume=dayDepth+`
 #include <packing>
 uniform sampler2D sunDepth;
 uniform mat4 shade;
 uniform vec2 fan;
 #ifdef SUN_PRINT
    uniform vec2 offAxis;
 #endif
 uniform float shadowOn;
 float sight(vec3 p){
    vec3 edge=abs(p-.5)*2.;
    float rim=1.-smoothstep(.817,1.,max(max(edge.x,edge.y),edge.z));
    if(rim<.002)return .48;
    float z=unpackRGBAToDepth(texture2D(sunDepth,p.xy));
    return mix(.48,smoothstep(p.z-.002,p.z+.0003,z),rim);
 }
 void main(){
    vec2 d=pixel*1.24;
    vec3 b=texture2D(image,vP+d).rgb+texture2D(image,vP-d).rgb
       +texture2D(image,vP+vec2(d.x,-d.y)).rgb+texture2D(image,vP+vec2(-d.x,d.y)).rgb;
    b=min(b*.25,vec3(7.4));
    float bright=max(b.r,max(b.g,b.b));
    b*=smoothstep(.56,1.245,bright)*max(.05,(bright-.53)/max(bright,.062));
    float dist=meters(vP);
    float s=hash(floor(gl_FragCoord.xy));
    float reach=min(57.,dist);
    vec3 dir=vec3((vP*2.-1.)*fan,-1.);
    #ifdef SUN_PRINT
       dir.xy+=offAxis*fan;
    #endif
    float fog=0.;
    if(shadowOn>.01){
       vec3 p=(shade*vec4(0.,0.,0.,1.)).xyz;
       vec3 stepRay=(shade*vec4(dir,0.)).xyz*reach*(1./13.);
       p+=stepRay*s;
       for(int i=0;i<13;i++){
          fog+=sight(p)*(1.-.024*float(i));
          p+=stepRay;
       }
       fog=shadowOn*max(0.,fog/11.128-.17)*(1.-exp(-.053*reach));
    }
    float cheek=0.;
    if(light.z>.001){
       vec2 delta=(light.xy-vP);
       vec2 q=delta*vec2(fan.x/fan.y,1.);
       float edge=1.-smoothstep(.23,1.08,length(q));
       if(edge>.001){
          for(int j=0;j<15;j++){
             float t=(float(j)+s)/15.;
             vec2 p=vP+delta*t*.84;
             float clear=smoothstep(155.,492.,meters(clamp(p,0.,1.)));
             cheek+=clear*(1.-.5*t);
          }
          cheek*=light.z*edge/11.5;
       }
    }
    gl_FragColor=vec4(b,.591*fog+cheek*.83);
 }`;
const dayFilter=`varying vec2 vP;
 uniform sampler2D source;
 uniform vec2 hop;
 uniform float diffuse;
 void main(){
    vec4 x=texture2D(source,vP);
    vec4 y=texture2D(source,vP+hop)+texture2D(source,vP-hop)+
       texture2D(source,vP+vec2(hop.x,-hop.y))+texture2D(source,vP+vec2(-hop.x,hop.y));
    gl_FragColor=vec4((x.rgb*2.+y.rgb)*(1./6.),mix(x.a,(x.a*2.+y.a)*(1./6.),diffuse));
 }`;
const dayPrint=dayDepth+`
 uniform vec4 grade,portrait;
 uniform vec3 glimmer;
 #ifdef SUN_PRINT
    uniform float exposureWeight;
 #endif
 uniform vec3 gold;
 uniform sampler2D air,halation;
 vec3 focus(vec3 c,float amount,float d){
    if(amount<.62)return c;
    vec2 k=amount*pixel;
    vec3 sum=c*1.7;
    float n=1.7;
    // A ring of taps, rotated by a fixed angle per pixel. Do not
    // smear a sharp near silhouette out into the out-of-focus sky.
    vec2 v=vec2(.757,.653);
    for(int i=0;i<8;i++){
       vec2 p=vP+v*k*(portrait.x>0.?sqrt(.131+float(i)*.121):1.);
       float a=smoothstep(.4,.85,meters(p)/max(.1,d));
       sum+=texture2D(image,p).rgb*a;n+=a;
       v=portrait.x>0.?mat2(-.737369,.67549,-.67549,-.737369)*v:mat2(.707107,.707107,-.707107,.707107)*v;
    }
    return mix(c,sum/n,smoothstep(.45,1.8,amount));
 }
 vec3 antialias(vec3 c){
    vec2 x=vec2(pixel.x,0.),y=vec2(0.,pixel.y);
    vec3 r=texture2D(image,vP+x).rgb,l=texture2D(image,vP-x).rgb;
    vec3 a=texture2D(image,vP+y).rgb,b=texture2D(image,vP-y).rgb;
    float u=luma(r),v=luma(l),k=luma(a),j=luma(b),m=luma(c);
    float hi=max(max(k,j),max(u,v)),lo=min(min(k,j),min(u,v));
    if(hi-lo<max(.031,.135*hi))return c;
    vec2 dir=vec2(k-j,v-u);
    dir*=pixel*.713/(max(abs(dir.x),abs(dir.y))+.006);
    vec3 aligned=.5*(texture2D(image,vP+dir).rgb+texture2D(image,vP-dir).rgb);
    vec3 weights=(r+l+a+b)*.25;
    float contrast=abs(luma(weights)-m)/max(.008,hi-lo);
    return mix(c,mix(aligned,weights,.241),min(.756,.48+contrast*.884));
 }
 vec3 printStock(vec3 x){
    // A gently compressed shoulder retains the folds inside a hot
    // window, the light edges of letters and the reflection at sea.
    vec3 lift=.644+(.414*(1.-exp(-max(vec3(0.),x-.644)*2.48)));
    return mix(x,lift,step(.644,x));
 }
 void main(){
    float z=meters(vP);
    float d=clamp(abs(z-lens.x)/max(z,.62*lens.x),0.,1.);
    vec3 c=texture2D(image,vP).rgb;
    c=antialias(c);
    float blur=lens.y*d*d;
    // Two planes in the same negative. Hold the glider and Vesper's
    // brow sharp, even on a miss when they approach in reverse order.
    float back=0.;
    if(portrait.x>0.){
       float front=1.-smoothstep(.12,.76,z/portrait.y);
       back=smoothstep(1.17,2.82,z/portrait.z);
       float falloff=max(front*.54,back);
       blur=mix(blur,portrait.w*falloff,portrait.x);
    }
    // Transparent pieces of foil have the sky's depth. Keep the
    // glints close to the swallow, even over a distant cloud.
    if(portrait.x>0.&&glimmer.z>0.){
       vec2 off=(vP-glimmer.xy)*vec2(pixel.y/pixel.x,1.)*glimmer.z;
       float mask=(1.-smoothstep(.318,.491,length(off)))*smoothstep(.29,.541,luma(c));
       blur*=1.-mask;
    }
    if(blur>.51)c=focus(c,blur,z);
    vec4 sky=texture2D(air,vP);
    vec4 cloud=texture2D(halation,vP);
    vec3 bloom=sky.rgb*.39+cloud.rgb*.61;
    vec2 dis=(vP-light.xy)*vec2(pixel.y/pixel.x,1.);
    float dist=length(dis);
    float haze=sky.a*.76+cloud.a*.24;
    float rim=exp(-dist*3.);
    float strong=1.-exp(-z*.145);
    float front=.208+.792*smoothstep(.716,2.18,z/max(.1,lens.x));
    float flare=light.z*rim*(.347+.636*strong);
    vec3 mist=gold*light.w;
    c+=mix(1.,.46,step(90.,z))*haze*mist*(.69*strong+.62*flare)*front;
    c+=bloom*lens.z+flare*mist*.412*front;
    float lum=luma(c);
    c=mix(vec3(lum),c,grade.x);
    c*=mix(vec3(.896,.958,1.082),vec3(1.028,1.008,.977),smoothstep(.0,.584,lum)*grade.y);
    c+=grade.z*vec3(.003,.0045,.0097)*(1.-smoothstep(.04,.217,lum));
    vec2 k=vP-.5;
    c*=lens.w*(1.-smoothstep(.077,.526,dot(k,k))*grade.w);
    if(portrait.x>0.){
       // Let the last daylight fall on the figures. The air behind
       // them carries cooler ink under the low gold of the horizon.
       float value=luma(c);
       vec3 ink=c*(.727+.349*smoothstep(.009,.414,value));
       vec3 low=vec3(.005,.002,.009);
       ink=ink*mix(vec3(.89,.927,1.071),vec3(1.,.962,.943),smoothstep(.07,.613,value))+low;
       ink=mix(vec3(luma(ink)),ink,.927);
       vec3 farLight=mix(vec3(.587,.613,.764),vec3(.911,.805,.816),smoothstep(.183,.856,value));
       ink*=mix(vec3(1.),farLight,back);
       ink*=1.-.174*smoothstep(.07,.51,dot(k,k));
       c=mix(c,ink,portrait.x);
    }
    c=printStock(max(c,vec3(0.)));
    float grain=hash(floor(gl_FragCoord.xy));
    c+=(grain-.5)*(.0052+.008*smoothstep(.03,.47,lum));
    gl_FragColor=vec4(max(c,vec3(0.)),1.);
    #ifdef SUN_PRINT
       gl_FragColor.a=exposureWeight;
    #endif
    #include <colorspace_fragment>
 }`;

// Time the lens to the hands. There is no interpolation cache to
// carry into the next shot, retry or scrub of a flight.
function sparkAperture(q){
 if(q.save)return ss(.237,.429,q.saveAge)*ss(2.184,1.312,q.saveAge);
 const t=q.t;
 return .782*ss(0,.176,t)*(q.open?ss(.823,.014,t-q.opened):1);
}
function daybreakLevel(q,w,h,view){
 if(q.preferred==='speed'||q.far<.789||q.ratio<.876)return 0;
 if(!['title','play','dispatch','firstLight','homeFlight','photo','pause','course'].includes(view))return 0;
 const full=q.preferred==='detail';
 if(q.small&&!full||w*h>(q.small?2460000:5960000))return 0;
 return full||(!q.small&&q.far>.92&&w*h<=3120000)?2:1;
}
function daybreakPlate(printing=false){
 const pass=new THREE.Scene(),orth=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const plane=new THREE.PlaneGeometry(2,2);
 const rt=(deep=false)=>new THREE.WebGLRenderTarget(8,8,{depthBuffer:deep,type:THREE.HalfFloatType,
    generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
 const main=rt(true),air=rt(),a=rt(),b=rt();
 main.depthTexture=new THREE.DepthTexture(8,8,THREE.UnsignedIntType);
 main.depthTexture.minFilter=main.depthTexture.magFilter=THREE.NearestFilter;
 const common={
    image:{value:main.texture},eye:{value:main.depthTexture},
    light:{value:new THREE.Vector4()},lens:{value:new THREE.Vector4()},
    pixel:{value:new THREE.Vector2()},clip:{value:new THREE.Vector2()}
 };
 const shade=(fragmentShader,uniforms)=>new THREE.ShaderMaterial({
    uniforms,vertexShader:dayVertex,fragmentShader,depthTest:false,depthWrite:false,toneMapped:false
 });
 const volume=shade(dayVolume,{...common,sunDepth:{value:null},shade:{value:new THREE.Matrix4()},
    fan:{value:new THREE.Vector2()},shadowOn:{value:0}});
 const filter=shade(dayFilter,{source:{value:null},hop:{value:new THREE.Vector2()},diffuse:{value:0}});
 const stock=shade(dayPrint,{...common,gold:{value:new THREE.Color()},grade:{value:new THREE.Vector4()},
    portrait:{value:new THREE.Vector4()},glimmer:{value:new THREE.Vector3()},
    air:{value:air.texture},halation:{value:b.texture}});
 if(printing){
    volume.defines.SUN_PRINT=1;stock.defines.SUN_PRINT=1;
    volume.uniforms.offAxis={value:new THREE.Vector2()};
    stock.uniforms.exposureWeight={value:1};
    plateBlending(stock);
 }
 const tile=new THREE.Mesh(plane,volume);tile.frustumCulled=false;pass.add(tile);
 const v=new THREE.Vector3();
 function fit(w,h,level){
    main.setSize(w,h);
    const k=level===2?3.42:4.47;
    const i=Math.max(1,Math.round(w/k)),j=Math.max(1,Math.round(h/k));
    air.setSize(i,j);
    a.setSize(Math.max(1,i>>1),Math.max(1,j>>1));b.setSize(a.width,a.height);
 }
 function render(target,mat){
    tile.material=mat;renderer.setRenderTarget(target);renderer.render(pass,orth);
 }
 function diffuse(source,target,k,strength){
    const u=filter.uniforms;
    u.source.value=source.texture;
    u.hop.value.set(k/source.width,k/source.height);
    u.diffuse.value=strength;render(target,filter);
 }
 function finish(w,h,level,photo=null){
    const u=volume.uniforms,f=stock.uniforms;
    u.pixel.value.set(1/w,1/h);u.clip.value.set(camera.near,camera.far);
    const m=camera.projectionMatrix.elements;
    u.fan.value.set(1/m[0],1/m[5]);
    const on=mode==='title',film=mode==='dispatch'&&!finchCut.active;
    const prologue=mode==='firstLight'?sparkFlight.q:null;
    const early=film&&filmT<dispatchBeach||prologue?.t<0;
    const cover=on||early||!!prologue&&prologue.t<31;
    const dir=v.copy(U.uSun.value).transformDirection(camera.matrixWorldInverse);
    const forward=-dir.z;
    let x=.5+.5*m[0]*dir.x/Math.max(.016,forward),y=.5+.5*m[5]*dir.y/Math.max(.016,forward);
    if(photo){
       u.offAxis.value.set(m[8],m[9]);
       x-=.5*m[8];y-=.5*m[9];
    }
    const reach=Math.max(Math.abs(x-.5),Math.abs(y-.5));
    const cast=(1-ss(.52,.82,reach))*ss(.09,.45,forward);
    const noon=ss(.095,2.65,sun.intensity)*(1-.78*U.uDusk.value);
    const clear=cover?1:(1-SKY.rain*.83)*(1-SKY.cloud*.46);
    const intensity=noon*clear;
    const brightness=(cover?.196:.145)*intensity;
    u.light.value.set(x,y,cast,brightness);
    const shadow=sun.shadow.map;
    u.sunDepth.value=shadow?.texture||null;
    u.shadowOn.value=shadow&&!early?intensity:0;
    u.shade.value.multiplyMatrices(sun.shadow.matrix,camera.matrixWorld);
    const actor=photo?U.uMe.value:P;
    const focal=-v.set(actor.x,actor.y+1.26,actor.z).applyMatrix4(camera.matrixWorldInverse).z;
    let distance=Math.max(focal,.474),blur=on?.00149:0;
    if(early&&filmT<dispatchCut){
       distance=Math.max(.42,-v.copy(roundFilm.letters[5].position).applyMatrix4(camera.matrixWorldInverse).z);
       blur=lerp(.00591,.00187,ss(.64,2.56,filmT));
       // Pull focus from the wax to the raised lantern and back. A
       // dispatch, race or quiet flight always uses the letter itself.
       const toy=prologue&&roundFilm.toy;
       if(toy?.root.visible){
          distance=lerp(distance,toy.focus,toy.raised);
          blur*=1-.613*toy.raised;
       }
    }else if(early){blur=.001;distance=157;}
    if(prologue&&!early&&prologue.t<sparkLand){
       const close=+!prologue.open,crisis=sparkSlow(prologue.t);
       blur=(.00093+.00157*close+.00084*crisis)*(1-ss(30,33.78,prologue.t));
       distance+=crisis*1.496;
    }
    u.lens.value.set(distance,level>1||cover?Math.min(6.91,blur*h):0,cover?.317:.196,cover?1.058:1.047);
    f.gold.value.setHex(cover?0xffb873:0xffd79d);
    f.grade.value.set(on?1.094:1.066,1,1,cover?.171:.089);
    const framed=prologue&&!early&&!CALM&&!hillClassic&&(!sparkFlight.board||!!photo);
    const take=framed?sparkAperture(prologue):0;
    const print=f.portrait.value;
    print.x=0;f.glimmer.value.z=0;
    if(take&&hillRig?.worn){
       const depth=m=>Math.max(.247,-m.getWorldPosition(v).applyMatrix4(camera.matrixWorldInverse).z);
       const courier=depth(hillRig.j.head),bird=depth(roundFilm.bird);
       const hawk=prologue.save?depth(sparkStage.hawk.head):courier;
       if(prologue.save){
          roundFilm.bird.getWorldPosition(v).project(camera);
          f.glimmer.value.set(.5+.5*v.x,.5+.5*v.y,2*bird/m[5]);
       }
       print.set(take,Math.min(courier,bird,hawk),Math.max(courier,bird,hawk),Math.min(6.91,.00468*h));
    }
    // With a physical aperture the blur comes from converging rays.
    if(photo?.mode){u.lens.value.y=0;print.w=0;}
    render(air,volume);
    diffuse(air,a,1.27,.81);diffuse(a,b,1.47,1);
    if(level>1){diffuse(b,a,2.14,.44);diffuse(a,b,2.839,.23);}
    if(!photo){render(null,stock);return;}
    const auto=renderer.autoClear,plate=photo.plate;
    try{
       f.exposureWeight.value=1/(plate.count+1);
       renderer.autoClear=plate.count===0;
       render(plate.buffer,stock);
       plate.count++;
    }finally{renderer.autoClear=auto;}
 }
 function dispose(){
    for(const o of [plane,main,air,a,b,volume,filter,stock])o.dispose();
 }
 return {main,fit,finish,dispose};
}
let dawnPlate=null,dawnDisabled=false,dawnCost=null;
function closeDaybreak(){
 if(dawnPlate)dawnPlate.dispose();
 dawnPlate=null;
}
function throughDaybreak(){
 dawnCost=null;
 if(dawnDisabled||renderer.getRenderTarget()||!renderer.extensions.has('EXT_color_buffer_float'))return false;
 const w=canvas.width,h=canvas.height;
 const level=daybreakLevel(Q,w,h,mode==='postcard'&&trip.firstPost?'play':mode);
 if(!level||!w||!h){
    if(Q.preferred==='speed'||Q.far<.789)closeDaybreak();
    return false;
 }
 try{
    const sheet=dawnPlate??(dawnPlate=daybreakPlate());
    sheet.fit(w,h,level);renderer.setRenderTarget(sheet.main);
    renderer.render(scene,camera);
    dawnCost={level,calls:renderer.info.render.calls+(level>1?6:4),tris:renderer.info.render.triangles+(level>1?12:8)};
    sheet.finish(w,h,level);
    return true;
 }catch(e){
    renderer.setRenderTarget(null);closeDaybreak();dawnDisabled=true;dawnCost=null;
    console.warn('Island light unavailable. Using direct daylight.',e);return false;
 }
}
