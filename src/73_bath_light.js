/* The water is lit twice. A sun camera records the roofs once. The
   second pass integrates light along the eye ray, stopping at the first
   piece of paper. Both passes use the same moving caustics. */
const pearlPaint=(rgb,strength=1)=>rgb+Math.round(sat(strength)*255)*16777216;
function glassWeb(){
 const n=256,k=12,bytes=new Uint8Array(n*n);
 const knot=(i,j,h)=>hash2((i+k*3)%k+35*h,(j+k*3)%k-81*h);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x*k/n,v=y*k/n;
    const a=Math.floor(u),b=Math.floor(v);
    let near=40,second=40;
    for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
       const d=(i+.09+.82*knot(i,j,2)-u)**2+(j+.08+.83*knot(i,j,4)-v)**2;
       if(d<near){second=near;near=d;}else second=Math.min(second,d);
    }
    const line=Math.abs(Math.sqrt(second)-Math.sqrt(near));
    bytes[x+n*y]=Math.round(255*(.27*Math.exp(-5.94*line)+.73*Math.exp(-line*line*182)));
 }
 const t=new THREE.DataTexture(bytes,n,n,THREE.RedFormat);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
 t.generateMipmaps=true;t.needsUpdate=true;return t;
}
const waterGlass=`
uniform sampler2D uWeb,uGrain,uShadow;
uniform mat4 uSolar;
uniform vec3 uSunward,uHull,uLamp,uLook,uEye;
uniform float uTime,uSmall,uRescue,uPulse,uJet;
uniform vec2 uLensSample;
uniform float uWakeGlass;
uniform highp sampler3D uSound;
uniform vec4 uInkState,uStamp,uAnswer;
uniform vec3 uPress;
float inkDistance(vec3 p){
 vec3 d=p-uPress;
 float radius=length(d.xz);
 float a=uStamp.w;
 float radial=radius-length(uStamp.xz-uPress.xz);
 float proximity=length(p-uStamp.xyz);
 float margin;
 if(uInkState.x<.5){
    margin=(.949235-dot(d.xz,vec2(sin(a),cos(a)))/max(.034,radius))*42.;
 }else if(uInkState.x<1.5){
    margin=abs(p.y-uStamp.y)-4.72;
 }else if(uInkState.x<2.5){
    margin=proximity-7.68;
 }else{
    margin=abs(radial)-1.21;
 }
 float band=abs(radial-(uInkState.y-1.)*12.);
 float imprint=(1.-smoothstep(1.,2.4,band))*(1.-smoothstep(0.,.94,margin));
 float edge=1.-smoothstep(.24,.711,abs(margin));
 float cone=step(9.,radius)*(1.-smoothstep(23.,27.,radius))*(1.-smoothstep(11.,13.,abs(d.y)));
 return (edge*.4+imprint)*cone*uInkState.w;
}
vec3 dyeInk(){
 return mix(vec3(1.,.032,.025),vec3(.095,1.,.498),uInkState.z);
}
vec2 surfaceRay(vec3 p){
 return p.xz-p.y*uSunward.xz/uSunward.y;
}
float shimmer(vec2 a){
 vec2 swirl=texture2D(uGrain,a*.008+uTime*vec2(.007,.004)).ga-.5;
 vec2 uv=a*.019+swirl*.123;
 float one=texture2D(uWeb,uv+uTime*vec2(.009,.004)).r;
 float two=texture2D(uWeb,uv.yx*1.34-uTime*vec2(.011,.004)).r;
 return one*.65+two*.45+one*two*.65;
}
float curtain(vec2 a){
 vec2 uv=a*.012;
 vec2 dir=vec2(.012,.004)*uTime;
 float first=texture2D(uGrain,uv*.68+dir*.43).g;
 float second=texture2D(uGrain,uv*vec2(.82,1.07)-dir*.65).a;
 return smoothstep(.328,.717,.62*first+.38*second);
}
float directSun(vec3 p,float bias){
 vec3 s=(uSolar*vec4(p,1.)).xyz*.5+.5;
 return step(s.z-bias,texture2D(uShadow,s.xy).r);
}
float coneAt(vec3 p){
 vec3 d=p-uLamp;
 float len=max(.015,length(d));
 return smoothstep(.898,.988,dot(d,uLook)/len)*smoothstep(.2,2.6,len)/(1.+.00242*len*len);
}
float echoAt(vec3 p){
 vec3 uv=vec3((p.x+240.)/480.,(-p.y+4.)/160.,(p.z+240.)/480.);
 return texture(uSound,uv).r;
}
`;
const waterSurfaceInk=`
varying vec3 vPoint;
varying vec4 vTint;
uniform float uFadeBoat;
uniform vec4 uSightRay;
varying float vBoat;
void main(){
 vec3 p=vPoint;
 vec3 face=normalize(cross(dFdx(p),dFdy(p)));
 vec3 eye=normalize(uEye-p);
 vec3 m=abs(face);
 vec2 ink=m.y>.69?p.xz:m.x>m.z?p.zy:p.xy;
 vec4 fibre=texture2D(uGrain,ink*vec2(.157,.079));
 vec3 albedo=vTint.rgb*vTint.rgb*(.87+fibre.r*.27);
 vec2 surf=surfaceRay(p);
 float sun=directSun(p+face*.204,.00126);
 float beach=exp(min(0.,p.y)*.01081);
 float heat=shimmer(surf+p.y*.0025);
 float above=curtain(surf);
 float incidence=max(dot(face,uSunward),0.);
 float light=sun*incidence*(.79+1.085*heat+above*.9)*beach;
 vec3 day=mix(vec3(.28,.87,1.),vec3(1.,.94,.78),beach);
 vec3 base=albedo*(mix(vec3(.085,.144,.211),vec3(.195,.436,.616),beach)*(.85+.33*face.y)+day*light);
 float shine=pow(max(0.,dot(normalize(eye+uSunward),face)),37.);
 base+=day*(shine*sun*.094+heat*.087*sun*beach*incidence);
 float rim=pow(1.-clamp(dot(face,eye),0.,1.),4.);
 base+=vec3(.009,.061,.118)*rim*beach;
 vec3 toBoat=p-uHull;
 float wake=1./(1.+.107*dot(toBoat,toBoat));
 float lamp=coneAt(p);
 base+=vec3(1.,.73,.33)*(albedo+.039)*lamp*(.36+.98*max(dot(eye,face),0.))*1.82;
 base+=vec3(1.,.53,.18)*wake*.196;
 if(uAnswer.w>.001){
    vec3 amber=uAnswer.xyz-p;
    float flux=1.08/(1.+.0031*dot(amber,amber));
    base+=uAnswer.w*flux*vec3(1.,.553,.152)*(albedo+.056)*(.24+max(0.,dot(normalize(amber),face)));
 }
 base=mix(base,albedo*(.88+.84*max(dot(face,uSunward),0.))+vec3(.28,.39,.49)*shine+vec3(.8,.32,.16)*rim*.33,vBoat);
 base+=albedo*(1.67+.075*sin(3.21*uTime+p.x))*vTint.a;
 if(uPulse>.001){
    float v=echoAt(p+face*1.26);
    base+=vec3(.077,.86,.82)*v*(1.04+rim)*uPulse;
 }
 if(uInkState.x>=0.)base+=dyeInk()*inkDistance(p)*.71;
 if(vBoat>.5){
    // A small window through the hull lets a passing lock remain
    // visible without hiding the pilot or erasing the whole ship.
    float opacity=uFadeBoat;
    if(uSightRay.w>0.){
       float radius=length(normalize(p-uEye)-uSightRay.xyz)/uSightRay.w;
       opacity*=.06+.94*smoothstep(.71,1.36,radius);
       base+=vec3(.18,.54,.51)*(1.-smoothstep(.013,.119,abs(radius-1.13)));
    }
    if(opacity<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>opacity)discard;
 }
 gl_FragColor=vec4(sqrt(max(base,vec3(0.)))*.70,vTint.a);
}`;
const bathViewVertex=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const bathRay=`
varying vec2 vUv;
uniform mat4 uUnproject;
uniform sampler2D uZ,uImage;
vec3 atDepth(vec2 uv,float d){
 vec4 w=uUnproject*vec4(uv*2.-1.,d*2.-1.,1.);
 return w.xyz/w.w;
}
float spanToSurface(vec3 dir){
 return min(236.,-uEye.y/max(.001,dir.y));
}
float waterDepth(vec2 uv,out vec3 ray,out bool open){
 float d=texture2D(uZ,uv).x;
 vec3 pos=atDepth(uv,d);
 ray=normalize(pos-uEye);
 open=d>.999995;
 return open?spanToSurface(ray):min(240.,length(pos-uEye));
}
float speckled(vec2 p){
 return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
`;
const millLight=`
void main(){
 vec3 ray;bool open;
 float distanceToPaper=waterDepth(vUv,ray,open);
 float total=min(distanceToPaper,132.);
 int steps=uSmall>.5?10:18;
 float stride=total/float(steps);
 float offset=fract(speckled(gl_FragCoord.xy)+uLensSample.x*.618033989);
 vec3 surface=vec3(0.);
 float danger=0.,beacon=0.;
 vec3 stepSun=(uSolar*vec4(ray,0.)).xyz*.5;
 vec3 startSun=(uSolar*vec4(uEye,1.)).xyz*.5+.5;
 for(int i=0;i<18;i++){
    if(i>=steps)break;
    float t=(float(i)+offset)*stride;
    vec3 p=uEye+ray*t;
    vec3 sun=startSun+stepSun*t;
    float light=step(sun.z-.0012,texture2D(uShadow,sun.xy).r);
    vec2 a=surfaceRay(p);
    float gauze=curtain(a);
    float slit=texture2D(uGrain,a*vec2(.026,.014)-vec2(.018,.008)*uTime).g;
    float shaft=smoothstep(.582,.716,slit)*smoothstep(.31,.54,gauze);
    float cut=texture2D(uWeb,a*.017+uTime*vec2(.009,.004)).r;
    float luminous=light*(pow(.082+gauze*.931,4.)*(.245+cut*.74)+shaft*.734)*exp(.018*p.y);
    float cone=coneAt(p);
    float wave=0.;
    if(uPulse>.001)wave=echoAt(p);
    float atten=exp(-.019*t)*stride;
    surface+=vec3(luminous,cone,min(1.31,wave*wave*4.1))*atten;
    if(uInkState.x>=0.)danger+=inkDistance(p)*atten;
    if(uAnswer.w>0.){
       vec3 v=p-uAnswer.xyz;
       float y=max(.0,v.y);
       float r=length(v.xz);
       float col=abs(r-1.67-.376*y);
       float streak=(1.-smoothstep(.067,3.13,col))*smoothstep(.0,2.,y)*(1.-smoothstep(31.,55.,y));
       float flare=1./(1.+.033*dot(v,v));
       float roll=uTime*.864;
       float blade=dot(v.xz,vec2(sin(roll),cos(roll)));
       float swing=exp(-(.307*blade*blade+.062*v.y*v.y)/(1.+r*.093))/(1.+.0017*r*r);
       beacon+=atten*(.026*flare+.025*streak*(.708+.839*cut)+.039*swing);
    }
 }
 float sim=dot(uSunward,ray);
 float front=.29+max(sim,0.)*.74+pow(max(sim,0.),7.)*1.17;
 vec3 light=vec3(.183,.893,.979)*surface.x*.052*front;
 light+=vec3(1.,.648,.176)*surface.y*.00203;
 light+=vec3(.009,.77,.96)*surface.z*.069*uPulse;
 light+=dyeInk()*danger*.036;
 if(uWakeGlass>.5&&uAnswer.w>0.){
    float gap=distance(uEye+ray*distanceToPaper,uHull);
    beacon*=.184+.816*smoothstep(1.74,5.83,gap);
 }
 light+=uAnswer.w*beacon*vec3(.924,.447,.126);
 gl_FragColor=vec4(sqrt(max(vec3(0.),light)),min(1.,distanceToPaper/142.));
}`;
const bathGrade=`
uniform sampler2D uBeams,uGlow;
uniform vec2 uFlarePixel;
vec3 candles(){
 vec3 halo=texture2D(uGlow,vUv).rgb*.24;
 for(int j=1;j<=4;j++){
    vec2 st=uFlarePixel*vec2(0.,float(j)*1.72-.73);
    vec3 a=texture2D(uGlow,vUv-st).rgb+texture2D(uGlow,vUv+st).rgb;
    halo+=a*(.162-.028*float(j));
 }
 return .55*halo+1.84*halo*halo;
}
uniform vec2 uSubpixel,uPixel;
vec3 lightAt(float depth){
 // Adjacent half-resolution rays can terminate on opposite sides of a
 // house. Favour the ones that ended on a similar depth.
 vec2 st=vUv/uSubpixel-.5;
 vec2 f=fract(st);
 vec2 corner=(floor(st)+.5)*uSubpixel;
 vec3 radiance=vec3(0.);float sum=0.;
 for(int i=0;i<4;i++){
    vec2 b=vec2(float(i%2),float(i/2));
    vec4 r=texture2D(uBeams,corner+b*uSubpixel);
    vec2 w=mix(1.-f,f,b);
    float tap=(w.x*w.y+.03)*exp(-min(15.,abs(depth-r.a)*51.));
    radiance+=r.rgb*tap;sum+=tap;
 }
 vec3 col=radiance/max(.0000001,sum);
 return col*col;
}
void main(){
 vec3 ray;bool open;
 float len=waterDepth(vUv,ray,open);
 float level=clamp(-uEye.y*.008,0.,1.);
 vec3 source=uEye+ray*len;
 float glow=smoothstep(.0,1.,ray.y*.76+.34);
 vec3 sea=mix(vec3(.001,.057,.155),vec3(.008,.377,.456),glow);
 sea=mix(sea,mix(vec3(.0032,.005,.036),vec3(.024,.082,.23),glow),level);
 sea+=vec3(.005,.026,.044)*uRescue;
 float sun=max(0.,dot(ray,uSunward));
 sea+=vec3(.109,.155,.153)*pow(sun,13.)*(1.-.75*level);
 vec4 paper=texture2D(uImage,vUv);
 vec3 ink=paper.rgb/.70;
 ink*=ink;
 if(open){
    if(ray.y>.001&&source.y>-.17){
       vec2 a=source.xz;
       vec4 ripples=texture2D(uGrain,a*.021+vec2(uTime*.012,0.));
       float sky=shimmer(a+2.7*ripples.ga);
       float clear=smoothstep(.45,.91,ray.y+.077*ripples.g);
       ink=mix(vec3(.005,.26,.295),vec3(.58,1.07,1.17),clear);
       ink+=vec3(.26,.55,.57)*(sky+.18*ripples.a);
       ink+=vec3(2.,1.63,1.17)*pow(sun,61.)*(.44+sky);
    }else ink=sea;
 }
 float thickness=len*(.657+level*.19)*(open?1.:1.-.57*paper.a);
 vec3 through=exp(-thickness*vec3(.028,.0235,.0214));
 vec3 col=mix(sea,ink,through)+lightAt(min(1.,len/142.));
 if(uSmall<.5)col+=candles();
 float vig=dot(vUv-.5,vUv-.5);
 col*=1.12-.877*vig;
 col=col*(1.+.23*col)/(1.+.72*col);
 col=pow(max(col,vec3(0.)),vec3(1.19));
 float mid=dot(col,vec3(.25,.615,.135));
 col=mix(vec3(mid),col,1.106);
 col+=(speckled(gl_FragCoord.xy)-.5)*.00236;
 // Average the developed image in linear light when possible. On
 // byte-only targets the square root preserves the blue in the shadows.
 if(uLensSample.y>.5)col=sqrt(max(vec3(0.),col));
 gl_FragColor=vec4(col,1./max(1.,uLensSample.x));
 #include <colorspace_fragment>
}`;

/* Split the filtered gold in the window glass away from the stone. Blur
   in two directions. A distant candle dwindles before it blooms. */
const glassHalo=`
uniform vec2 uPixel;
vec3 lampTint(vec2 uv){
 vec4 c=texture2D(uImage,uv);
 float z=texture2D(uZ,uv).r;
 vec3 p=atDepth(uv,z);
 float r=length(p-uEye);
 vec3 src=c.rgb*c.rgb;
 float v=smoothstep(.34,.94,c.a)+max(0.,src.r-.82)*.62;
 return src*src*v*exp(-r*.014);
}
void main(){
 vec3 glow=vec3(0.);
 for(int i=0;i<6;i++){
    vec2 st=vec2(float(i)-2.5,float(i%2)*1.73-.865);
    glow+=lampTint(vUv+st*uPixel*vec2(1.24,1.56));
 }
 gl_FragColor=vec4(sqrt(glow*.153),1.);
}`;
const fogGlow=`
uniform vec2 uFlarePixel;
uniform sampler2D uBright;
void main(){
 vec3 glow=texture2D(uBright,vUv).rgb*.24;
 for(int i=1;i<=4;i++){
    vec2 a=uFlarePixel*vec2(float(i)*1.72-.73,0.);
    float w=.162-.028*float(i);
    glow+=w*(texture2D(uBright,vUv+a).rgb+texture2D(uBright,vUv-a).rgb);
 }
 gl_FragColor=vec4(glow,1.);
}`;
