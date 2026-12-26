/* Project each shaft towards the moving source. Taps behind the depth
   silhouette carry sky light. A nearby filament cuts a narrow shadow
   through the scatter, including as Marble crosses the sun. The cheap
   preview runs the shaft pass at one third resolution. */
const tideProjection=letterAir+`
varying vec2 uvFace;
uniform mat3 fLens;
uniform sampler2D fDepth,fImage;
uniform vec2 fCentre,fPixel;
uniform float fFast,fCalm,fSubmerge;
float metres(vec2 st){
 float z=texture2D(fDepth,st).r;
 return .19/(1.-z*(1.-.19/8192.));
}
float luma(vec3 c){return dot(c,vec3(.26,.628,.112));}
`;
const tideShaft=tideProjection+`
void main(){
 vec2 st=uvFace;
 vec3 dir=normalize(fLens*vec3(st*2.-1.,1.));
 vec2 d=fCentre-st;
 float k=fFast>.5?12.:24.;
 float jitter=fizz(gl_FragCoord.xy);
 float illum=0.,bloom=0.,sum=0.;
 float z=metres(st);
 vec2 y=fPixel*vec2(1.,0.);
 vec2 x=fPixel*vec2(0.,1.);
 vec3 c=texture2D(fImage,st).rgb;
 vec3 bright=.2*(c+texture2D(fImage,st+y*2.).rgb+texture2D(fImage,st-y*2.).rgb+
    texture2D(fImage,st+x*2.).rgb+texture2D(fImage,st-x*2.).rgb);
 bright*=smoothstep(.616,.94,luma(bright));
 for(int i=0;i<24;i++){
    if(float(i)>=k)break;
    float f=(float(i)+jitter)/k;
    vec2 uv=st+d*(1.-(1.-f)*(1.-f))*.976;
    // A luminous opening beyond a stamp is brighter than an equally
    // luminous speck on the pilot. Fade beyond the frame boundary.
    float farSide=smoothstep(319.,1145.,metres(uv));
    vec2 beyond=max(abs(uv-.5)-.5,0.);
    float w=(1.-f*.652)*(1.-smoothstep(.02,.27,length(beyond)));
    float light=luma(texture2D(fImage,uv).rgb);
    illum+=farSide*w;
    bloom+=max(0.,light-.762)*w;
    sum+=w;
 }
 float angle=foldSat(dot(dir,fSun));
 vec3 a=normalize(cross(fZenith,fSun)),b=cross(a,fSun);
 vec2 rim=vec2(dot(dir,a),dot(dir,b));
 rim/=max(.053,length(rim));
 float water=texture2D(fNoise,vec2(rim.x*.932+rim.y*.102+fNow*.013,rim.y*.676-fNow*.012)).g;
 float line=texture2D(fWeb,rim*.67+fNow*.008).r;
 float ruffle=(1.+fSea*(water-.38)*1.33+.85*fSea*line);
 illum=illum/max(.2,sum);
 float ray=(illum*ruffle+bloom/max(.2,sum))*(.15+.85*angle*angle*angle);
 ray*=smoothstep(16.,76.,z);
 gl_FragColor=vec4(bright,foldSat(ray*.531));
}`;
const tideGlass=tideProjection+`
uniform sampler2D fScatter;
uniform vec2 fSmall;
vec3 dye(vec2 st){return texture2D(fImage,st).rgb;}
vec3 polished(vec2 st){
 vec3 c=dye(st);
 if(fFast>.5)return c;
 // Resolve the edges of the ink at subpixel width. This also calms
 // the moving lines of the foil when the strip is viewed edge on.
 vec2 a=vec2(fPixel.x,0.),b=vec2(0.,fPixel.y);
 float n=luma(dye(st+a)),s=luma(dye(st-a)),w=luma(dye(st+b)),e=luma(dye(st-b));
 float low=min(min(n,s),min(w,e)),high=max(max(n,s),max(w,e));
 float spread=high-low;
 if(spread<.065)return c;
 vec2 off=vec2(w-e,s-n)/max(.018,length(vec2(w-e,s-n)));
 vec2 dr=off*fPixel;
 vec3 pair=.5*(dye(st+dr*.771)+dye(st-dr*.771));
 float k=.714*smoothstep(.037,.263,spread);
 return mix(c,pair,k);
}
void main(){
 vec2 r=uvFace-.5;
 float fade=length(r);
 vec2 st=uvFace;
 if(fSubmerge>.001){
    // A rippling waterline sweeps across the lens at either side of
    // the join. Steering and camera coordinates stay untouched.
    float band=sin(52.*st.y+st.x*12.+fNow*11.);
    float wave=texture2D(fNoise,st*.722+vec2(.05,.168)*fNow).g;
    st+=fSubmerge*(1.-fCalm)*vec2(band*.0027,(wave-.5)*.037)*smoothstep(.13,.435,fade);
 }
 vec3 c=polished(st);
 float z=metres(st);
 vec4 shafts=texture2D(fScatter,st);
 vec3 halo=.167*shafts.rgb;
 for(int i=0;i<9;i++){
    float a=float(i)*2.39996,r=1.107+.424*float(i);
    vec2 f=vec2(cos(a),sin(a))*r*fSmall;
    halo+=texture2D(fScatter,st+f).rgb*(.127-float(i)*.0092);
 }
 float pickup=(1.-fView)*smoothstep(4.,24.,z);
 float hit=shafts.a*pickup*(1.-smoothstep(.54,.92,luma(c))*.74);
 vec3 col=c;
 col+=hit*mix(vec3(.171,.124,.062),vec3(.063,.245,.216),fSea);
 col+=mix(.082,.204,fSea)*halo;
 col+=fSubmerge*vec3(.024,.137,.118)*pickup;
 if(fGlide>0.&&fCalm<.5){
    vec2 extrap=r*fGlide*smoothstep(.24,.643,fade);
    vec3 rush=(dye(st+extrap*.011)+dye(st+extrap*.021)+dye(st+extrap*.037))/3.;
    col+=.353*(rush-c);
 }
 col*=1.-.277*smoothstep(.296,.816,fade);
 col=mix(vec3(luma(col)),col,1.071);
 col+=(col-.5)*.039;
 col+=(fizz(gl_FragCoord.xy)-.5)*.008;
 gl_FragColor=vec4(col,1.);
}`;
function turnAtmosphere(stage){
 const {u,lens,scene}=stage;
 const buffer=brineBuffer(2,2,true),rays=brineBuffer(2,2,false);
 rays.texture.magFilter=rays.texture.minFilter=THREE.LinearFilter;
 const air={...u,fImage:{value:buffer.texture},fDepth:{value:buffer.depthTexture},
    fScatter:{value:rays.texture},fCentre:{value:new THREE.Vector2()},
    fPixel:{value:new THREE.Vector2()},fSmall:{value:new THREE.Vector2()},
    fFast:{value:0},fCalm:{value:0},fSubmerge:{value:0}};
 const pass=shader=>{
    const root=new THREE.Scene(),m=new THREE.ShaderMaterial({uniforms:air,vertexShader:letterPlane,
       fragmentShader:shader,depthWrite:false,depthTest:false});
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);
    mesh.frustumCulled=false;root.add(mesh);
    return root;
 };
 const a=pass(tideShaft),b=pass(tideGlass);
 const camera=new THREE.Camera(),sun=new THREE.Vector3();
 function paint(width,height,angle){
    const w=Math.max(2,width),h=Math.max(2,height);
    const low=!(angle.width||angle.fine)&&(Q.far<.8||TOUCHY);
    const rate=low?.285:.441;
    buffer.setSize(w,h);rays.setSize(Math.ceil(w*rate),Math.ceil(h*rate));
    air.fDepth.value=buffer.depthTexture;
    air.fSmall.value.set(1/rays.width,1/rays.height);
    air.fPixel.value.set(1/w,1/h);
    air.fFast.value=low?1:0;
    air.fCalm.value=CALM?1:0;
    air.fSubmerge.value=Math.pow(Math.sin(u.fSea.value*Math.PI),6);
    sun.copy(u.fSun.value).add(lens.position).project(lens);
    air.fCentre.value.set(.5*sun.x+.5,.5*sun.y+.5);
    const old=renderer.getRenderTarget();
    try{
       renderer.setRenderTarget(buffer);renderer.render(scene,lens);
       renderer.setRenderTarget(rays);renderer.render(a,camera);
       renderer.setRenderTarget(old);renderer.render(b,camera);
    }finally{renderer.setRenderTarget(old);}
 }
 return {paint,buffer,rays};
}
