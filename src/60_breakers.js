/* The ocean is a continuous sheet under the camera. Dense folds at the
   centre grade into distant haze. A uniform grid in world space at the bow
   keeps the hull and the painted surface in phase when the camera moves. */
function seaGeometry(){
 const n=TOUCHY?62:78,inner=TOUCHY?27:41,spacing=TOUCHY?1.56:1.017;
 const knots=[];
 for(let j=-n;j<=n;j++){
   const a=Math.abs(j),f=Math.max(a-inner,0)/(n-inner);
   knots.push(Math.sign(j)*(a*spacing+97*f*f+1240*f**5));
 }
 const vertices=[],indices=[],width=knots.length;
 for(let j=0;j<width;j++)for(let i=0;i<width;i++){
    const k=vertices.length/3;
    vertices.push(knots[i],0,knots[j]);
    if(j>0&&i>0)indices.push(k-width-1,k-1,k,k-width-1,k,k-width);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setIndex(indices);g.computeBoundingSphere();return g;
}
const glslSwell=`
 uniform float uTideClock,uTideScale;
 uniform sampler2D uDepth,uReef;
 float sounding(vec2 p){
   vec2 uv=(p+${HALF.toFixed(1)}+${(CELL/2).toFixed(2)})/${(NV*CELL).toFixed(2)};
   float ocean=texture2D(uReef,p/1024.+.5).r*17.-13.5;
   float local=texture2D(uDepth,uv).r;
   return mix(ocean,local,step(abs(p.x),${HALF.toFixed(1)})*step(abs(p.y),${HALF.toFixed(1)}));
 }
 vec3 swellAt(vec2 p){
   vec3 sum=vec3(0.);
   ${oceanSwell.map(([x,z,f,a,b])=>'{'+'vec2 q=vec2('+x.toFixed(4)+','+z.toFixed(4)+'); float angle=dot(q,p)-'+f.toFixed(4)+'*uTideClock+'+b.toFixed(3)+'; sum+=vec3(q*cos(angle),sin(angle))*'+a.toFixed(4)+';}').join('\n   ')}
   return sum;
 }`;
// Distance to a tilted cylinder at the waterline. The horizontal
// component of its unit axis shortens the radial coordinate along it.
const saltContact=`
 uniform vec4 uBreach,uSpine;
 vec2 finPressure(vec2 point){
    vec2 d=point-uBreach.xy;
    return d-uSpine.xy*dot(d,uSpine.xy);
 }
`;
const tideShader=`
 varying vec3 vW;
 varying vec4 vSwell;
 varying vec3 vSaltScreen;
 ${glslSwell}
 ${saltContact}
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   vec2 p=w.xz+cameraPosition.xz;
   float range=length(position.xz);
   float depth=-sounding(p);
   float k=smoothstep(166.,214.,length(p))*smoothstep(.16,5.3,depth)*uTideScale;
   k*=1.-smoothstep(64.,172.,range);
   vSwell=vec4(swellAt(p)*k,k);
   if(uBreach.z>.05){
      vec2 trace=finPressure(p);
      float d=length(trace),x=d-uBreach.z;
      float nearBody=(1.-smoothstep(0.,14.,abs(x)))*uBreach.w;
      float phase=1.614*x-6.88*uSpine.z;
      float bend=nearBody*(.17+.366*abs(uSpine.w));
      vSwell.z+=bend*(.58+.62*cos(phase));
      vSwell.xy-=bend*sin(phase)*trace/max(d,.01);
   }
   w.xz=p;w.y+=vSwell.z;
   vW=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
   vSaltScreen=gl_Position.xyw;
 }`;
const saltLight=`
 // Angular glints on the crest of each swell and irregular ribbons of surf.
 float salt=smoothstep(157.,188.,length(vW.xz));
 float detail=1.-smoothstep(.23,2.5,px);
 vec2 surf=vW.xz;
 vec4 broad=texture2D(uNoise,surf*vec2(.021,.132)+vec2(.011,.105)*uTime);
 vec4 fine=texture2D(uNoise,surf*vec2(.076,.21)-vec2(.031,.071)*uTime);
 float streak=broad.g,ripple=fine.r;
 float breakLine=vSwell.z+(rip-.5)*.16+(streak-.5)*.17;
 float tip=smoothstep(.24,.354,breakLine)*smoothstep(.407,.658,streak*.57+fine.g*.43)*detail;
 float thread=1.-smoothstep(.01,.031+.051*px,abs(breakLine-.261));
 float roll=dep*.74+sin(n1*6.+uTime*1.28)*.18+uTime*.48+n2*.56;
 float margin=fract(roll);
 float lace=1.-smoothstep(.018,.092+.036*px,abs(margin-.143));
 float foamPattern=smoothstep(.336,.59,n1*.47+streak*.30+ripple*.23);
 lace*=smoothstep(.12,.41,dep)*(1.-smoothstep(1.,3.78,dep))*foamPattern;
 vec2 grainSlope=vec2(n2-.5,rip-.5)*vec2(.127,.287)+vec2(ripple-.5,streak-.5)*.127;
 grainSlope+=(vec2(fine.g,broad.r)-.5)*vec2(.221,.184)*detail;
 vec2 slope=grainSlope-vSwell.xy;
 vec3 normal=normalize(vec3(slope.x,1.,slope.y));
 vec3 view=reflect(-V,normal);
 float flicker=pow(clamp(dot(normal,H),0.,1.),183.);
 float wash=pow(1.-clamp(dot(V,normal),0.,1.),3.);
 vec3 reflectSky=mix(uSky0,uSky1,smoothstep(.0,.35,view.y));
 vec3 blue=vec3(.003,.038,.123)+vec3(.003,.133,.163)*(streak*.31+n1*.37+.13);
 vec3 deep=blue*mix(vec3(.9,1.08,1.14),vec3(.29,.36,.51),uDusk);
 // Bottle green above the reef. Keep the stepped lines of the original
 // depth chart, but let the bottom show through between breaking waves.
 float shoal=1.-smoothstep(1.71,8.64,dep);
 vec3 water=mix(lit,deep,smoothstep(1.3,9.4,dep)*.962);
 vec3 pearl=mix(vec3(.77,.971,.94),vec3(.093,.49,.71),uDusk);
 float froth=0.;
 if(shoal>.001){
    float bedLight=smoothstep(.0,3.9,dep+.34*(n2-.5));
    vec3 green=mix(vec3(.064,.632,.493),vec3(.003,.266,.309),bedLight);
    vec3 sand=mix(vec3(.699,.539,.302),vec3(.161,.582,.431),smoothstep(-.064,.416,dep));
    green=mix(sand,green,smoothstep(.018,.887,dep));
    green*=mix(vec3(1.),vec3(.103,.269,.43),uDusk)*mix(vec3(1.),uSunCol,.286);
    green*=.82+.23*n1+.23*(streak-.5)+.094*(gr-.5);
    float glaze=1.-.36*smoothstep(.18,1.41,dep);
    water=mix(water,green,shoal*glaze);
    // Cross two drifting ridges of the paper grain in the sand's
    // coordinates. The footprint filters out the narrow sun lines at range.
    vec2 bedUV=surf*.064+.05*(vec2(streak,n1)-.5);
    vec2 ray=texture2D(uNoise,bedUV+vec2(.007,-.009)*uTime).ga;
    vec2 ray2=texture2D(uNoise,bedUV.yx*1.43+vec2(.003,.013)*uTime).ga;
    vec2 net=abs(ray-.5+(ray2-.5)*.74);
    float glow=1.-smoothstep(.0,.045+.108*px,min(net.x,net.y*.85));
    glow*=smoothstep(.042,.417,dep)*(1.-smoothstep(.07,.56,px));
    water+=glow*shoal*(.036+.084*ray.y)*(1.-.87*uDusk)*(1.-uRain*.85)*vec3(.79,1.,.89);
    // Steep rock and very flat sand share the same thin advancing lip.
    float line=dep+.15*(n2-.5)+.137*(ray.y-.5)+.04*sin(1.49*uTime+4.7*n1);
    float cell=ray.x*.49+ray2.x*.28+fine.g*.23;
    float tipLine=1.-smoothstep(.004,.027+.024*px,abs(line-.107+.117*(cell-.5)));
    float bubbles=smoothstep(.47,.621,cell+.157*(ripple-.5));
    float fringe=(1.-smoothstep(.024,.43,line))*(.117+.671*bubbles);
    froth=max(fringe,tipLine*(.403+.45*cell))+.19*glow*(1.-bedLight);
    lace*=.426+.68*bubbles;
 }
 water=mix(water,reflectSky,.04+.295*wash);
 float facets=step(.47,grainSlope.y+vSwell.y+n1);
 water*=.935+facets*.091+vSwell.z*.21;
 // Reflect only the ink on the little plate. Zero alpha is open sky.
 // Bend the print across the wave, leaving the foam and glints above it.
 if(uSaltLens.x>.001){
    vec2 glass=.5+.5*vSaltScreen.xy/vSaltScreen.z;
    vec2 tilt=(viewMatrix*vec4(slope.x,0.,slope.y,0.)).xy;
    vec2 grain=vec2(fine.g-.5,broad.r-.5);
    vec2 split=vec2(uSaltLens.y,1.)*(vec2(.041,.084)*grain+
          vec2(tilt.x*.104,.174*(rip-.5)+.157*vSwell.z+.19*tilt.y));
    split*=uSaltLens.z;
    vec2 uvGlass=glass+split;
    float edge=1.-smoothstep(.46,.502,max(abs(uvGlass.x-.5),abs(uvGlass.y-.5)));
    vec4 mark=.69*texture2D(uSaltPlate,uvGlass)+.31*texture2D(uSaltPlate,glass+split*.64);
    float shine=uSaltLens.x*edge*(.439+.389*wash+.087*facets)*smoothstep(.01,.63,dep);
    water+=shine*(mark.rgb-water*mark.a);
 }
 float fleck=smoothstep(.325,.631,.61*broad.r+.39*ripple);
 water+=uSunCol*(.27*flicker+fleck*(smoothstep(.43,.787,flicker)*1.01+smoothstep(.87,.93,flicker)*1.698))*(1.-uDusk*.69);
 water+=pearl*(.046*wv+.216*thread*foamPattern*detail+.21*tip)*smoothstep(.68,3.,dep);
 water=mix(water,pearl,clamp(tip*.48+lace*.7*detail+froth,0.,.96));
 if(uBreach.z>.05){
    float d=length(finPressure(surf))-uBreach.z;
    float surge=abs(uSpine.w),width=1.33+2.741*surge;
    float spread=1.-smoothstep(.23,9.+6.*surge,d);
    float wall=d+.91*(n1-.5)+1.13*(fine.g-.5)+.89*(streak-.5);
    float roll=fract(.237*wall-uSpine.z*1.044);
    float crest=1.-smoothstep(.016,.079+.112*px,abs(roll-.46));
    float tissue=smoothstep(.356,.631,streak*.36+fine.g*.36+ripple*.28);
    float curl=1.-smoothstep(.168,width,abs(wall-.31));
    float spray=(.23+1.06*tissue)*curl+spread*(.44+.61*tissue)*crest;
    vec3 froth=vec3(.713,1.16,1.22);
    vec3 dye=mix(vec3(.004,.091,.193),vec3(.0,.304,.32),step(.0,uSpine.w));
    vec3 wave=mix(water,dye,spread*(.19+.54*curl));
    wave=mix(wave,froth,clamp(spray,0.,1.));
    water=mix(water,wave,uBreach.w);
 }
 if(dep<.32&&max(abs(surf.x),abs(surf.y))<${HALF.toFixed(1)}){
    vec4 lip=swashPrint(surf,-dep,px);
    water=mix(water,lip.rgb,lip.a*(1.-smoothstep(.025,.32,dep)));
 }
 // Small curls at a glove or a wing tip. The two pressure points
 // are sampled from this pose, even for a paused or reversed crossing.
 if(abs(uWakePulse.x)>.001&&distance(surf,uWakeLine.xy)<9.2){
    vec2 f=uWakeLine.zw,right=vec2(-f.y,f.x);
    vec2 d=surf-uWakeLine.xy;
    float x=dot(d,right),aft=-dot(d,f);
    vec2 spray=texture2D(uNoise,surf*.283+vec2(.11,-.128)*uTideClock).ga;
    float speed=uWakePulse.y,grain=.45*spray.x+.34*spray.y+.21*fine.g;
    float chop=(grain-.5)*.264+(n1-.5)*.097;
    float broken=smoothstep(.368,.631,grain);
    float trace=0.,shade=0.;
    if(uWakePulse.x>0.){
       vec2 hit=vec2(distance(surf,uOars.xy),distance(surf,uOars.zw))+.54*chop;
       vec2 curl=1.-smoothstep(vec2(.018),vec2(.067+.034*px),abs(hit-.183));
       vec2 pad=1.-smoothstep(vec2(.047),vec2(.34),hit);
       float hands=dot(curl*.65+pad*.47,uWakePulse.zw);
       float body=length(vec2(x,(aft+.106)*mix(.883,.46,speed)))+chop*.56;
       shade=1.-smoothstep(.187,.647,body);
       float collar=1.-smoothstep(.022,.125+.08*speed,abs(body-.312));
       float ring=fract(body*1.96-uTideClock*.604);
       float wave=1.-smoothstep(.013,.078+.068*px,abs(ring-.33));
       float rest=wave*(1.-smoothstep(.17,1.36,body))*(1.-speed);
       float wake=abs(x)-.236-.295*aft+chop+.083*sin(3.2*aft-5.1*uTideClock+.61*x);
       float arc=1.-smoothstep(.016,.147+.094*max(0.,aft),abs(wake));
       float lengthwise=smoothstep(-.59,.28,aft)*(1.-smoothstep(.57,4.17,aft));
       trace=.74*hands+(.12+.964*broken)*(.61*collar+.47*rest+.91*speed*lengthwise*arc);
    }else{
       vec2 back=-vec2(dot(surf-uOars.xy,f),dot(surf-uOars.zw,f));
       vec2 outboard=vec2(-dot(surf-uOars.xy,right),dot(surf-uOars.zw,right));
       vec2 trail=outboard-.21*back+chop*(.95+.23*back)+.055*sin(3.4*back-6.31*uTideClock);
       vec2 span=smoothstep(vec2(-.51),vec2(.77),back)*(1.-smoothstep(vec2(1.03),vec2(6.95),back));
       vec2 tail=max(back,vec2(0.));
       vec2 foam=1.-smoothstep(vec2(.021),.154+.046*tail,abs(trail));
       vec2 lace=1.-smoothstep(vec2(.016),vec2(.049+.081*px),abs(trail-.187-.093*tail));
       trace=dot(span*(foam*(.21+1.16*broken)+(.31+.42*spray.x)*lace),uWakePulse.zw);
       shade=.47*(1.-smoothstep(.126,1.81,length(vec2(x,1.472*aft))));
    }
    vec3 tint=water*(1.-.64*shade);
    vec3 foam=mix(pearl,vec3(.016,.914,1.284),.48*uDusk);
    water=mix(water,mix(tint,foam,clamp(trace,0.,1.)),abs(uWakePulse.x));
 }
 // A soft keel shadow, lantern reflection and two sharp bow curls in
 // the plane of the water. They travel over the swell with the hull.
 if(uSkim.x>.02&&distance(vW.xz,uProw.xy)<8.1){
    vec2 delta=vW.xz-uProw.xy;
    vec2 f=uProw.zw;
    float fore=dot(delta,f);
    float side=dot(delta,vec2(-f.y,f.x));
    float knot=length(vec2(side,(fore-.48)*.44));
    float lean=side+.31*uSkim.z;
    float edge=knot+.064*(rip-.5)+vSwell.z*.25;
    float shadow=1.-smoothstep(.97,1.66,edge);
    // The brass lantern moves with the tilting hull. Split its projected
    // light into short warm slivers along the path to the eye.
    float height=max(.03,uBoatLamp.y-vW.y);
    vec2 sight=cameraPosition.xz-uBoatLamp.xz;
    vec2 ray=sight*inversesqrt(max(.001,dot(sight,sight)));
    vec2 target=uBoatLamp.xz+sight*height/(max(.1,cameraPosition.y-vW.y)+height);
    vec2 hit=vW.xz-target;
    float skew=dot(hit,vec2(ray.y,-ray.x))+.28*(fine.g-.5)+.13*vSwell.z;
    float amber=length(vec2(skew*2.63,dot(hit,ray)*.57));
    float lamp=1.-smoothstep(.04,1.31,amber);
    float wick=lamp*lamp*(.32+1.28*smoothstep(.377,.612,broad.r*.39+streak*.61));
    float swash=fract(edge*.96-uTime*.64+.223*(fine.g-.5));
    float rippleLine=(1.-smoothstep(.006,.043+.032*px,abs(swash-.51)))*(1.-smoothstep(.99,2.71,edge));
    rippleLine*=smoothstep(.32,.61,streak)*(1.-.84*uSkim.y);
    float foam=1.-smoothstep(.022,.134+uSkim.y*.21,abs(edge-.895));
    float back=2.62-fore;
    float bow=abs(lean)-.252-.37*clamp(back,0.,7.);
    float purl=abs(bow+sin(back*3.02-8.*uTime)*.042+(rip-.5)*.176);
    float gap=smoothstep(-.01,.59,back)*(1.-smoothstep(2.4,7.13,back));
    float fringe=gap*(1.-smoothstep(.025,.26+max(0.,back)*.093,purl))*uSkim.y;
    float light=mix(.61,1.,foamPattern)*(.48*foam+.48*rippleLine+.92*fringe);
    light+=gap*uSkim.y*(1.-smoothstep(.028,.072+px*.06,purl))*.33;
    vec3 tone=water*(1.-shadow*.62);
    tone=mix(tone,pearl,clamp(light,0.,1.));
    tone+=vec3(1.,.379,.044)*(.149+1.16*uDusk)*(.163*lamp+wick);
    water=mix(water,tone,uSkim.x);
 }
 lit=mix(lit,water,salt);
`;

const shoreFront=`
uniform float uTideClock,uTideScale;
float beachWash(vec2 p) {
 float a=uTideClock;
 float coast=smoothstep(136.,176.,length(p));
 float wave=.5+.5*sin(dot(p,vec2(.133,.092))+a*1.27+.56*sin(a*.66-p.y*.35));
 float h=.291+.052*cos(a*.42+dot(p,vec2(.34,-.33)));
 return coast*(.009+h*(.61+.42*uTideScale)*wave*wave);
}
// One edge spans the two adjoining meshes. Its fine paper tears travel
// with the wave while dark wet patches stay behind on the sand.
vec4 swashPrint(vec2 p,float height,float px){
 float front=beachWash(p);
 vec4 grain=texture2D(uNoise,p*.223+vec2(.0,.077)*front);
 vec2 patches=texture2D(uNoise,p*.092+vec2(.128,.051)*front).ga;
 float fleck=.58*grain.g+.42*grain.r;
 float run=front-height+.075*(fleck-.5)+.091*(patches.y-.5);
 float rim=1.-smoothstep(.003,.02+min(.041,.29*px),abs(run-.012));
 float veil=1.-smoothstep(.0,.37,run);
 float churn=smoothstep(.443,.622,.55*patches.x+.45*fleck+.082*veil);
 float foam=max(rim*(.51+.62*fleck),churn*(.42+.58*veil));
 vec3 sand=mix(vec3(.566,.416,.243),vec3(.093,.508,.41),.36+.42*patches.y);
 sand*=mix(vec3(1.),vec3(.12,.223,.481),uDusk)*mix(vec3(1.),uSunCol,.287);
 vec3 spray=mix(vec3(.968,.943,.86),vec3(.149,.514,.703),uDusk);
 float alpha=smoothstep(-.025,.004,run)*(1.-smoothstep(.01,.334,height)*.35);
 return vec4(mix(sand,spray,foam),mix(1.,alpha,smoothstep(-.013,.065,height)));
}
`;
