/* Ravel's cloud sea. A seamless, prefiltered density volume takes
   256 KiB. March towards the upper cloud deck and shade its cut edge
   one short step farther along the line to the sunset. Only this pass
   uses a reduced viewport. The paper, flight and ocean stay sharp. */
function stormVolume(){
 const N=64,bytes=new Uint8Array(N*N*N);
 const sample=(x,y,z,p)=>{
    const i=x|0,j=y|0,k=z|0;
    let a=x-i,b=y-j,c=z-k;
    a*=a*(3-2*a);b*=b*(3-2*b);c*=c*(3-2*c);
    const lane=(v,w)=>{
       const row=(v%p)+p*(w%p);
       return lerp(hash2(i%p,row+5728),hash2((i+1)%p,row+5728),a);
    };
    return lerp(lerp(lane(j,k),lane(j+1,k),b),lerp(lane(j,k+1),lane(j+1,k+1),b),c);
 };
 let at=0;
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let f=0;
    for(let m=0;m<4;m++){
       const p=5<<m;
       f+=sample(x*p/N,y*p/N,z*p/N,p)*[.56,.26,.122,.058][m];
    }
    bytes[at++]=Math.round(sat((f-.5)*1.37+.5)*255);
 }
 const cloud=new THREE.Data3DTexture(bytes,N,N,N);
 cloud.format=THREE.RedFormat;
 cloud.minFilter=cloud.magFilter=THREE.LinearFilter;
 cloud.wrapS=cloud.wrapT=cloud.wrapR=THREE.RepeatWrapping;cloud.unpackAlignment=1;
 cloud.needsUpdate=true;return cloud;
}
function squallSky(){
 const volume=stormVolume();
 const target=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,stencilBuffer:false});
 const sky=new THREE.Scene(),eye=new THREE.Camera();
 const u={
    history:{value:volume},basis:{value:new THREE.Matrix3()},drift:{value:new THREE.Vector3()},
    scale:{value:new THREE.Vector2()},rise:{value:0},sunRay:U.uSun,clockAt:{value:0},
    shine:{value:0},weather:{value:0},haze:{value:scene.fog.color}
 };
 const plate=new THREE.PlaneGeometry(2,2);
 const mat=new THREE.ShaderMaterial({
    uniforms:u,depthWrite:false,depthTest:false,glslVersion:THREE.GLSL3,
    vertexShader:`out vec2 frame;
       void main(){frame=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`precision highp sampler3D;
    in vec2 frame;
    out vec4 finalColor;
    uniform sampler3D history;
    uniform mat3 basis;
    uniform vec2 scale;
    uniform float rise;
    uniform vec3 drift,sunRay,haze;
    uniform float shine,weather,clockAt;
    float billow(vec3 p,float f){
       float height=p.y+f*f*.000149-191.;
       float base=clamp(1.-abs(height-40.)*.00967,0.,1.);
       vec3 a=p*.00151+vec3(clockAt*.0028,.09,clockAt*.0007);
       float n=texture(history,a).r;
       n+=.285*texture(history,a*2.672+vec3(.13,-.07,.63)).r;
       n+=.118*texture(history,a*5.017+vec3(0.,clockAt*.0036,.424)).r;
       return clamp((n+.49*base-.889-weather*.203)*4.28,0.,1.)*base;
    }
    void main(){
       vec3 d=normalize(basis*vec3((frame-vec2(0.,rise))*scale,-1.));
       float day=weather;
       float dotSun=max(0.,dot(d,sunRay));
       float dip=-max(0.,drift.y)/1680.;
       float warmth=pow(dotSun,9.);
       float gold=pow(dotSun,63.);
       vec3 light=mix(vec3(.99,.42,.148),vec3(1.,.81,.46),day);
       vec3 high=mix(vec3(.004,.016,.066),vec3(.049,.342,.683),day);
       vec3 c=mix(haze,high,smoothstep(-.045,.24,d.y));
       c+=light*(.301*warmth+.76*gold+1.26*pow(dotSun,571.));
       c+=vec3(1.,.92,.59)*(1.-smoothstep(.057,.065,length(d-sunRay)));
       float start=max(9.,(115.-drift.y)/max(.183,d.y+.08));
       float stepLength=clamp(39./max(.46,d.y+1.33),25.,48.);
       vec3 total=vec3(0.);float alpha=0.;
       vec3 cool=mix(vec3(.006,.014,.074),vec3(.356,.316,.471),day);
       for(int j=0;j<18;j++){
          if(alpha>.984||d.y<-.139)break;
          float k=float(j);
          float at=start+stepLength*k*(1.04+.047*k);
          vec3 pt=drift+d*at;
          float density=billow(pt,at);
          if(density<.014)continue;
          float beyond=billow(pt+sunRay*30.+vec3(0.,9.,0.),at+21.);
          float sip=clamp(.46+.69*density-1.09*beyond,0.,1.);
          float edge=clamp((density-beyond)*2.17,0.,1.);
          float v=1.-exp(-density*(1.19+.093*k));
          vec3 cloth=mix(cool,vec3(.077,.146,.28)+light*day*.62,sip);
          cloth+=light*(edge*(.173+.812*warmth)+.51*gold);
          cloth+=shine*vec3(.54,.724,1.)*(.29+.84*sip);
          cloth=mix(cloth,haze,min(.81,.00068*at));
          total+=v*(1.-alpha)*cloth;
          alpha+=v*(1.-alpha);
       }
       vec3 sky=total+c*(1.-alpha);
       // A widening break in the clouds puts the sunset between spurs
       // of shadow. Match the sea exactly where its geometry stops.
       float r=length(d-sunRay);
       float breakAt=day*.127+.023+.016*sin(7.1*d.y+clockAt*.32);
       float hole=1.-smoothstep(breakAt,breakAt+.174,r);
       sky=mix(sky,c,hole*.974);
       sky+=light*gold*(.176+.333*day)+light*.6*pow(dotSun,819.);
       sky=mix(haze,sky,smoothstep(dip,dip*.23+.047,d.y));
       finalColor=vec4(sky,1.);
    }`
 });
 const plane=new THREE.Mesh(plate,mat);
 plane.frustumCulled=false;sky.add(plane);
 const composite=new THREE.ShaderMaterial({
   depthWrite:false,
   uniforms:{skyPaint:{value:target.texture},noise:U.uNoise},
   vertexShader:`varying vec2 uvSky;
   void main(){uvSky=uv;gl_Position=vec4(position.xy,1.,1.);}`,
   fragmentShader:`varying vec2 uvSky;
    uniform sampler2D skyPaint,noise;
    void main(){
       vec3 c=texture2D(skyPaint,uvSky).rgb;
       float grain=texture2D(noise,gl_FragCoord.xy/256.).r;
       c+=.032*(grain-.5)*sqrt(c+.032);
       gl_FragColor=vec4(max(c,0.),1.);
       #include <colorspace_fragment>
    }`
 });
 const plateSky=new THREE.Mesh(plate,composite);
 plateSky.frustumCulled=false;plateSky.renderOrder=8;plateSky.visible=false;scene.add(plateSky);
 function compose(t,heal,light,rise){
    u.rise.value=rise;
    const aspect=camera.aspect,base=Q.far<.76?252:414;
    const w=Math.round(base*Math.sqrt(aspect)),h=Math.round(base/Math.sqrt(aspect));
    target.setSize(w,h);
    const y=Math.tan(camera.fov*.5*DEG);
    u.scale.value.set(aspect*y,y);
    u.basis.value.setFromMatrix4(camera.matrixWorld);
    u.drift.value.copy(camera.position);
    u.clockAt.value=t;
    u.weather.value=heal;u.shine.value=light;
    const save=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(sky,eye);
    renderer.setRenderTarget(save);
    skyDome.visible=false;plateSky.visible=true;
 }
 function close(){skyDome.visible=true;plateSky.visible=false;}
 return {compose,close,volume,target};
}
