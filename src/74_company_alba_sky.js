/* A low winter moon over the familiar shore. Print the moon and
   the horizon at native resolution. All the directions below are
   world directions, including the two drifting layers of cirrus. */
const crewAlbaFirmament=`
 varying vec3 ray;
 uniform vec3 lamp,horizon;
 uniform sampler2D washi;
 uniform float hour,rain,returning,thunder;
 float grain(vec2 p){return texture2D(washi,p).g;}
 float hash(vec2 x){vec3 p=fract(x.xyx*.1031);
    p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 vec3 gold=vec3(1.121,.517,.168);
 vec3 silver=vec3(.612,.794,1.27);
 float fleck(vec2 uv){
    vec2 id=floor(uv);float k=hash(id),b=hash(id+2.315);
    vec2 q=fract(uv)-vec2(.176+fract(k*17.2)*.648,.19+.62*b);
    float r=length(q);
    float s=1.-smoothstep(.015,.078+.063*b,r);
    float shine=.611+.389*pow(.5+.5*sin(37.*b+hour*2.163),2.);
    return s*smoothstep(.933,1.,k)*shine;
 }
 void main(){
    vec3 d=normalize(ray);
    float day=returning;
    float a=atan(d.z,d.x)*.159154943+.5,y=d.y;
    float nearSun=max(0.,dot(d,lamp));
    float rim=pow(nearSun,11.);
    vec3 moon=normalize(lamp);
    vec3 east=normalize(vec3(-moon.z,0.,moon.x)),north=cross(east,moon);
    vec2 disk=vec2(dot(d,east),dot(d,north));
    float r=length(d-moon);
    vec2 sheet=vec2(a*4.,y*.974);
    vec2 adv=sheet+vec2(hour*.0021,0.);
    vec3 high=mix(vec3(.004,.013,.061),vec3(.035,.233,.673),day);
    vec3 low=mix(vec3(.047,.149,.261),vec3(.817,.477,.267),day);
    vec3 glow=mix(vec3(1.,.465,.16),vec3(1.,.57,.228),day);
    vec3 sky=mix(low,high,smoothstep(-.054,.487,y));
    float dust=grain(sheet*.75)*.746+grain(sheet*3.5)*.254;
    float stripe=exp(-abs(y-.329-.178*sin(a*12.56637)+.135*(dust-.5))*13.);
    float heavens=(1.-day)*smoothstep(.056,.234,y);
    sky+=vec3(.048,.129,.277)*stripe*(.283+1.474*dust)*heavens;
    float stars=fleck(vec2(a*467.,y*73.))+.517*fleck(vec2(a*631.+.526,y*103.));
    sky+=silver*stars*heavens*(1.047+stripe*3.3);
    float tilt=grain(sheet*4.)-.5;
    sky+=glow*rim*(.176+.381*day);
    sky+=(glow*.44+vec3(.249,.117,.416))*(.6+.4*day)*exp(-max(0.,r-.109)*8.7);
    float size=.113-.046*day;
    float pn=length(disk);
    if(r<size+.012){
       vec2 uv=disk/size;
       float fan=atan(disk.y,disk.x);
       float p=grain(uv*.31+vec2(.14,.7))*.69+grain(uv*1.5)*.228+grain(uv*4.71)*.082;
       float relief=.36*smoothstep(.449,.631,p)+.037*sin(fan*28.);
       vec3 lit=mix(vec3(2.27,1.481,.744),vec3(1.076,.313,.116),relief+.231-.238*uv.y);
       sky=mix(sky,lit,1.-smoothstep(size-.0011,size+.0011,pn));
    }
    float inner=abs(pn-size*1.22);
    float outer=abs(pn-size*1.687);
    sky+=glow*rim*(.537*exp(-inner*596.)+.177*exp(-outer*411.))*(1.-day);
    // Long, torn cloud ribbons pass in front of the light. An integer
    // number of tiles meets at the longitude seam.
    for(int i=0;i<2;i++){
       float j=float(i);
       vec2 h=adv*vec2(1.+j*.5,2.25+j*.33)+vec2(.541*j+j*hour*.00071,j*.313);
       float field=.64*grain(h*.5)+.26*grain(h*1.5)+.1*grain(h*4.);
       float q=y-.241-.111*j;
       float strength=.121*abs(q)+.028*j+.085*day;
       float alpha=smoothstep(.523+strength,.592+strength,field+.11*rain);
       float edge=smoothstep(.505,.571,field+.079*rain-strength)*(1.-alpha);
       vec3 shade=mix(vec3(.013,.038,.112),vec3(.32,.302,.448),day);
       shade+=(.091+.409*rim)*glow*(.593*day+.303)*(.453+tilt);
       sky=mix(sky,shade,alpha*(.701-.25*rim+.103*rain));
       sky+=edge*(silver*.104+glow*(.189+rim*.715))*(.739+j*.19);
    }
    sky+=thunder*(.271+.4*dust)*silver;
    // Farther coastlines disappear into the same fog as the sea.
    if(y<.164){
       for(int j=0;j<4;j++){
          float i=float(j),x=a*2.+i*.23;
          float height=grain(vec2(x,.17*i+.17))*.117+grain(vec2(4.*x,.417*i))*.037;
          height+=grain(vec2(16.*x,.817*i))*.009;
          height+=.017-.024*i;
          vec3 dark=mix(vec3(.013,.049,.117),vec3(.285,.181,.278),day);
          vec3 cut=mix(dark,horizon,.547-.11*i+.23*smoothstep(.0,.064,height-y));
          cut+=glow*rim*(.062+.167*day);
          sky=mix(sky,cut,(1.-smoothstep(height-.0013,height+.0013,y))*.903);
       }
    }
    float dip=-max(0.,cameraPosition.y)/1381.;
    float air=smoothstep(dip,.04+dip*.246,y);
    vec3 c=mix(horizon,sky,air);
    float fiber=texture2D(washi,gl_FragCoord.xy/256.).b-.5;
    c+=.025*fiber*sqrt(c+.007);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
 }`;
function crewAlbaSky(v,w){
 if(!v.firmament){
    const material=new THREE.ShaderMaterial({
       uniforms:{hour:{value:0},washi:U.uNoise,returning:{value:0},rain:{value:0},
          lamp:U.uSun,horizon:{value:scene.fog.color},thunder:{value:0}},
       fragmentShader:crewAlbaFirmament,depthWrite:false,fog:false
    });
    material.vertexShader=`varying vec3 ray;
       void main(){
          vec2 offset=vec2(projectionMatrix[2][0],projectionMatrix[2][1]);
          vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
          ray=(vec4((position.xy+offset)/scale,-1.,0.)*viewMatrix).xyz;
          gl_Position=vec4(position.xy,1.,1.);
       }`;
    const m=v.firmament=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
    m.frustumCulled=false;m.renderOrder=8;m.name='One more moon';v.sc.add(m);
 }
 const u=v.firmament.material.uniforms;
 const day=sat(w.rise||0),wet=sat(w.storm||0);
 const bolt=sat(w.thunder||0)*(CALM?.11:1),hour=w.t*CREW_DT;
 u.hour.value=hour;u.returning.value=day;u.rain.value=wet;u.thunder.value=bolt;
 const wash=(c,a,b)=>c.setHex(a).lerp(tmpA.setHex(b),day);
 const az=(w.azimuth??-2.371)+.063*day;
 const sunward=U.uSun.value;
 sunward.set(Math.sin(az),.192+.164*day,-Math.cos(az)).normalize();
 wash(sun.color,0xffc58a,0xffc888);
 wash(hemi.color,0x92bcfc,0xffecd8);
 wash(hemi.groundColor,0xb6807d,0xffb487);
 sun.intensity=3.284+day*1.337-wet*.941+bolt*.568;
 hemi.intensity=1.407+.23*day+bolt*1.903;
 wash(U.uSky0.value,0x396783,0xf5ac73);
 wash(U.uSky1.value,0x184272,0xff8769);
 wash(U.uSky2.value,0x111839,0x2e62b8);
 U.uSunCol.value.copy(sun.color);
 U.uDusk.value=1-day;
 scene.fog.near=32;scene.fog.far=498+day*281-wet*71;
 wash(scene.fog.color,0x38607d,0xefae86).lerp(tmpA.setHex(0x97d7ff),bolt*.531);
 const p=w.pose;
 aimSun(p.x,p.y,p.z);
 v.firmament.visible=true;skyDome.visible=false;
}
