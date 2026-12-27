/* A different sky on the far face of the paper. In the Drowned
   Press the sun is an escapement inside a tide clock. */
function crewBackdrop(v){
 const sky=new THREE.Mesh(new THREE.SphereGeometry(1,36,18),new THREE.ShaderMaterial({
   uniforms:v.sky,depthWrite:false,side:THREE.BackSide,fog:false,
   defines:v.field.key==='sound'?{STARLING_SOUND:1}:{},
   vertexShader:`varying vec3 eye;
    void main(){eye=position;vec4 at=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=at.xyww;}`,
   fragmentShader:`varying vec3 eye;
    uniform vec3 direction,airColor;
    uniform float tick,storm,night;
    uniform sampler2D paper;
    float shape(float d,float w){return 1.-smoothstep(w,w+max(.0004,fwidth(d)),abs(d));}
    float disk(float d,float w){return 1.-smoothstep(w,w+.00081,d);}
    float radial(float a,float f){return abs(fract(a*.159154943*f+.5)-.5);}
    void main(){
      vec3 d=normalize(eye),S=normalize(direction);
      float y=d.y,F=max(0.,dot(d,S));
      float g=pow(F,8.);
      vec3 horizon=mix(airColor,vec3(1.39,.489,.156),g*.84*(1.-night));
      vec3 col=mix(horizon,mix(vec3(.154,.515,.726),vec3(.084,.096,.213),night),smoothstep(-.044,.34,y));
      col=mix(col,mix(vec3(.018,.102,.316),vec3(.012,.013,.067),night),smoothstep(.214,.894,y));
      col+=vec3(1.37,.61,.126)*g*.37*(1.-night);
      // Broad wet washes. The dark edge of one fold leaves the warm
      // inner paper exposed just above the next.
      if(y>-.09){
         vec2 p=d.xz/(.14+max(0.,y));
         vec2 uv=p*vec2(.084,.176)+vec2(.0007,-.00027)*tick;
         float q=texture2D(paper,uv*.394).a;
         float b=texture2D(paper,uv+q*.183).g;
         float c=texture2D(paper,uv*1.49+q*.287).a;
         float n=q*.23+b*.463+c*.304;
         float threshold=.608+.101*y-.136*storm;
         float body=smoothstep(threshold-.03,threshold+.023,n);
         float band=smoothstep(threshold-.007,threshold+.003,n)-smoothstep(threshold+.026,threshold+.03,n);
         vec3 cream=mix(vec3(.714,.718,.708),vec3(.998,.698,.364),g);
         cream=mix(cream,vec3(.139,.138,.214),night);
         vec3 cloud=mix(cream*.694,cream,smoothstep(.491,.771,n));
         col=mix(col,cloud,body*.62);
         col+=band*vec3(.682,.48,.28)*(.133+.54*g)*(1.-night);
         col+=max(0.,n-.35)*.092;
         if(night>.113){
            vec2 seed=uv*233.,id=floor(seed);
            float h=fract(33.71*fract(dot(id,vec2(.029115,.05631))));
            col+=night*step(.942,h)*vec3(.84,.91,1.65)*shape(length(fract(seed)-.5),.042)*smoothstep(.08,.45,y);
         }
      }
      #ifdef STARLING_SOUND
      // Iridescent folds of a long transparent page. The pair has
      // different parallax so it rises as you climb out of the well.
      if(y>-.01){
         vec2 flow=d.xz/max(.082,y+.091);
         vec2 ripple=flow+cameraPosition.xz*.00082;
         float lat=sin(ripple.x*1.174+tick*.127);
         float u=ripple.y+.432*lat+.199*sin(ripple.x*2.18-.26*tick);
         float streak=texture2D(paper,ripple*.018+vec2(-.00271*tick,.141)).r;
         float stripe=.52+.31*sin(u*48.+streak*6.12+tick*.693)+.167*cos(11.*u-tick);
         float hems=exp(-3.24*abs(u+.867))+.571*exp(-2.89*abs(u-1.341));
         float up=smoothstep(.084,.386,y)*(1.-smoothstep(.78,.971,y));
         vec3 ribbon=mix(vec3(.061,.828,.781),vec3(.534,.183,.716),smoothstep(.236,.768,y));
         col=mix(col,col*vec3(.527,.688,.87),night*up);
         col+=ribbon*hems*stripe*night*up*.893;
         // The last light stays warm behind the clock.
         col+=vec3(.383,.074,.02)*(1.-night)*exp(-8.97*y)*F;
      }
      #endif
      // Printed solar clock. Fine and coarse ticks turn independently.
      if(F>.748){
         vec3 X=normalize(cross(S,vec3(0.,1.,0.))),Y=cross(X,S);
         vec2 p=vec2(dot(d,X),dot(d,Y));float a=atan(p.y,p.x),r=length(p);
         float t=tick*.029;
         // A derivative quad can straddle the sky branch. Fade the
         // long glow out before that boundary, and mask out
         // clockwork ink far outside the last ring.
         float halo=smoothstep(.748,.841,F);
         float hue=mix(1.,.741,night)*(1.-smoothstep(.257,.297,r));
         float ray=pow(max(0.,.53+.46*cos(15.*a+sin(6.*a)+t)),8.);
         vec3 light=mix(vec3(1.,.716,.246),vec3(.247,.61,1.05),night);
         col+=light*halo*(exp(-r*7.3)*.93+ray*.19*exp(-r*4.4)+exp(-abs(p.y)*31.-r*6.)*.17);
         float inner=.095+.003*sin(32.*a+t);
         float fold=sign(sin(a*32.+t+step(.062,r)*3.14159))*.041;
         col=mix(col,light*(2.176+fold)+vec3(1.551,1.27,.766),disk(r,inner));
         #ifdef STARLING_SOUND
         // Behind the reef, the next page slides across the face of
         // the clock until only a crescent of white paper remains.
         float moon=smoothstep(.15,.97,night);
         vec2 offset=vec2(.194-.16*moon,.022*moon);
         float shade=length(p-offset);
         vec3 indigo=mix(vec3(.017,.042,.167),vec3(.086,.174,.378),smoothstep(.02,.098,r));
         col=mix(col,indigo,disk(shade,.094)*disk(r,inner)*moon);
         col+=vec3(.063,.45,.74)*shape(shade-.094,.0012)*disk(r,inner)*moon;
         hue*=1.-.208*moon;
         #endif
         float brass=shape(r-.131,.0018)+shape(r-.136,.0006)
            +shape(r-.164,.0012)+shape(r-.222,.001);
         float spokes=step(radial(a+t*.27,88.),.066)*shape(r-.139,.01)
            +step(radial(a-t*.43,12.),.016)*shape(r-.174,.044)
            +step(radial(a+t*.11,168.),.081)*shape(r-.221,.0037);
         float tooth=abs(radial(a-t*.43,12.))*.59+abs(r-.198)*7.;
         float filigree=brass+spokes+shape(tooth-.134,.012);
         col=mix(col,col*.65+light*1.459,min(1.,filigree)*hue);
      }
      col=mix(col,vec3(.077,.12,.198)+col*vec3(.25,.312,.41),storm*.731);
      col=mix(airColor,col,smoothstep(-.065,.069,y));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
 }));
 sky.name='The orrery';sky.renderOrder=-120;sky.frustumCulled=false;v.sc.add(sky);
}
function crewDeep(v){
 const geo=new THREE.PlaneGeometry(930,930,1,1);
 const sea=new THREE.Mesh(geo,new THREE.ShaderMaterial({
   side:THREE.DoubleSide,uniforms:v.sky,
   vertexShader:`varying vec3 point;
     void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
   fragmentShader:`varying vec3 point; uniform vec3 direction,airColor;
    uniform float tick,night,storm;uniform sampler2D paper;
    void main(){
      vec2 p=point.xz;
      vec2 u=p*vec2(.025,.068)+vec2(.004,-.018)*tick;
      vec2 w=texture2D(paper,u*.424).ga;
      vec3 f=texture2D(paper,u+vec2(w.y,.3*w.x)*.414).rgb;
      float dist=distance(cameraPosition,point);
      vec3 V=normalize(cameraPosition-point);
      vec3 N=normalize(vec3((f.r-.5)*.236,1.,(f.b-.5)*.171+(w.g-.5)*.162));
      float hi=max(0.,dot(reflect(-V,N),direction));
      float rim=pow(1.-abs(dot(V,N)),4.);
      float r=sin(p.y*3.34+p.x*.569-tick*1.762+w.y*5.+f.g*6.);
      vec3 deep=mix(vec3(.006,.116,.19),vec3(.019,.492,.48),w.y);
      vec3 col=mix(deep,vec3(.137,.52,.672),.242*w.x+rim*.742);
      col+=vec3(.43,.719,.642)*step(.81,r)*(.115+w.y*.179);
      col=mix(col,col*vec3(.242,.318,.521),night);
      col+=mix(vec3(1.38,.768,.257),vec3(.277,.474,1.),night)*(pow(hi,238.)*1.6+pow(hi,19.)*.38);
      col=mix(col,airColor,smoothstep(36.,193.,dist));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
 }));
 sea.rotation.x=-Math.PI/2;sea.position.y=v.sea;v.water=sea;v.sc.add(sea);
}
function crewLightSpace(v,level=2){
 const sc=v.sc,w=v.sun=new THREE.DirectionalLight(0xffdfb6,3.67);
 const d=level===2?2048:1024;
 w.castShadow=level>0;
 w.shadow.mapSize.set(d,d);
 Object.assign(w.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1.3,far:104});
 w.shadow.normalBias=.016;w.shadow.bias=-.000096;w.shadow.radius=1.46;
 const key=v.key=new THREE.DirectionalLight(0xffe7dc,1.268);
 const sky=v.hemi=new THREE.HemisphereLight(0xc7eaff,0xffc4ab,1.661);
 sc.add(w,w.target,sky,key,key.target);
}
function crewTone(v,at,time,weather={}){
 const s=v.sky;
 const rain=weather.rain||0,night=weather.night||0,dir=s.direction.value;
 s.tick.value=time;s.storm.value=rain;s.night.value=night;
 dir.set(.419+.106*Math.sin(time*.0082),.102+(.043+(weather.sun??.78)*.09),-1).normalize();
 const sun=v.sun,p=sun.target.position;
 if(v.blocks){v.hemi.color.set(0xc7eaff);v.key.color.set(0xffe7dc);}
 p.set(Math.round(at.x*8)/8,Math.round(at.y*8)/8,Math.round(at.z*8)/8);
 sun.position.copy(p).addScaledVector(dir,42);sun.position.y+=17.2;
 sun.intensity=(3.473-1.071*night)*(1-.531*rain);
 sun.color.set(0xffdbab).lerp(v.moonColor,night);
 v.key.position.copy(p).add(crewV(-9,8,6));v.key.target.position.copy(p);
 v.key.intensity=1.286-night*.259;
 v.hemi.intensity=1.743-.586*night;
 v.sc.fog.color.set(0xf2c899).lerp(v.stormColor,rain*.891).lerp(v.blueColor,night);
 if(v.blocks){
    const daylight=weather.sun||0;
    dir.set(.38+.186*Math.sin(time*.0161),.317+.513*daylight-.196*night,-1).normalize();
    sun.position.copy(p).addScaledVector(dir,46);sun.position.y+=6.17;
    v.sc.fog.color.set(0x9cd8e2).lerp(v.stormColor,rain*.711).lerp(v.blueColor,night);
    v.sc.fog.far=618-278*rain-117*night;
    sun.intensity=3.168*(1-.372*night)*(1-.663*rain);
    v.hemi.intensity=1.723-.897*night;
    v.key.intensity=1.171-.481*night;
 }
 if(v.water)v.water.position.set(at.x,v.sea,at.z);
}
function crewStageBase(field,level=2){
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(53,1,.063,460);
 sc.fog=new THREE.Fog(0xf2c899,33,173);
 const v={sc,cam,level,field,sea:field.key==='court'?-3.1:field.sea,live:[],shared:new Set(),
   moonColor:new THREE.Color(0x9cbaff),stormColor:new THREE.Color(0x95acba),blueColor:new THREE.Color(0x3c476a),
   sky:{tick:{value:0},direction:{value:crewV(0,1,0)},paper:{value:noiseTex},night:{value:0},
      storm:{value:0},airColor:{value:sc.fog.color}}};
 if(field.key==='quire'){
    v.sc=new THREE.Group();v.sc.name='The Carbon Fleet';v.coast=true;
    v.cam.far=1700;return v;
 }
 crewLightSpace(v,level);crewBackdrop(v);crewDeep(v);
 crewTone(v,crewV(),0);
 return v;
}
