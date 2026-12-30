/* The cloud bank is drawn in the sky dome. Each layer has a sharp lit lip and a wash of shadow beneath. */
const inkCloud=skyDome.material.uniforms.uInkCloud={value:new THREE.Vector4(0,0,0,0)};
const solarOccultation=skyDome.material.uniforms.uOriel={value:new THREE.Vector3()};
const polarInk=skyDome.material.uniforms.uPolar={value:0};
 const polarClock=skyDome.material.uniforms.uPolarTime={value:0};
skyDome.material.uniforms.uHaze={value:scene.fog.color};
skyDome.material.fragmentShader = `
varying vec3 v;
uniform vec3 uSky0,uSky1,uSky2,uSun,uSunCol,uHaze;
uniform sampler2D uNoise;
uniform float uTime,uDusk,uPolar,uPolarTime;
uniform vec3 uOriel;
uniform vec4 uInkCloud;
float grain(vec2 p){return texture2D(uNoise,p).g;}
void main(){
 vec3 d=normalize(v);float a=atan(d.z,d.x),y=d.y;
 float r=distance(d,uSun);
 float sunward=pow(max(dot(normalize(d.xz),normalize(uSun.xz)),0.),4.);
 float dusk=uDusk; float glow=sunward*(1.-.95*dusk);
 vec3 c=mix(uSky0,uSky1,smoothstep(-.07,.21,y));
 c=mix(c,uSky2,smoothstep(.06,.66,y));
 c=mix(c,uSky2,.55*(1.-sunward)*(1.-dusk));
 vec2 p=vec2(a*.3183098862,y*.92); p.x+=uTime*.0007;
 // An integer number of noise tiles meets at the back of the sky dome.
 float field=grain(p)*.49+grain(p*vec2(3.,2.8))*.27+grain(p*vec2(6.,6.2))*.17+grain(p*14.)*.07;
 float sunY=uSun.y;
 vec3 light=mix(vec3(1.,.85,.64),vec3(.66,.72,1.),dusk);
 float cloud=field+.11*sin(6.*a+4.*field+4.*y)-.14*y;
 float coverage=smoothstep(.443,.53,cloud)*smoothstep(-.05,.12,y);
 vec3 cloudColor=mix(uSky1*vec3(.6,.66,.79),uSky2*.65,.5);
 float curl=grain(p+vec2(.0,.017))-grain(p);
 float silver=clamp(.55+curl*2.4+(.535-cloud)*4.,0.,1.);
 cloudColor=mix(cloudColor,mix(uSky1,light,glow*.85),silver);
 c=mix(c,cloudColor,coverage*.79);
 c+=light*glow*.26*exp(-5.*r);
 c+=uSunCol*(exp(-r*4.2)*.46+exp(-r*17.)*.78)*(1.-coverage*.6);
 c=mix(c,vec3(1.7,1.26,.84),1.-smoothstep(.038,.04,r));
 ${inkCloudShader}
 if(y<.145){
   for(int i=0;i<4;i++){
     float h=float(i);
     float u=a*.3183098862+h*.17;
     float edge=.017-h*.024+grain(vec2(u,.32*h+.4))*.13+grain(vec2(3.*u,.2*h))*.052+grain(vec2(11.*u,.2*h))*.02-.052;
     float fog=smoothstep(.0,.09,edge-y);
     vec3 ridge=mix(uSky2*vec3(.52,.56,.63),uSky0,.42-.10*h+fog*.32);
     ridge+=uSunCol*(.23*glow*exp(-r*2.));
     c=mix(c,ridge,(1.-smoothstep(edge-.001,edge+.001,y))*.74);
   }
 }
 vec2 g=vec2(a*65.,y*78.);vec2 id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(41.3,289.1)))*43758.5);
 c+=step(.958,h)*(1.-smoothstep(.025,.107,length(f)))*dusk*smoothstep(.05,.3,y)*(.7+.3*sin(uTime+86.*h));
 if(uPolar>.001 && y>.013){
    // Two curtains share the pole but not a frequency. Coordinates wrap at
    // the longitude seam, with thin rays above an unbroken wet-ink edge.
    float az=a*.159154943+.5;
    float phase=uPolarTime*.064;
    vec3 lightInk=vec3(0.);
    for(int n=0;n<2;n++){
       float j=float(n),b=az+.0016*phase*(1.-j*1.69)+j*.317;
       float bend=sin(6.2831853*b*4.+phase*.42)+.676*sin(6.2831853*b*7.+phase*.792);
       float line=.174+j*.127+.051*bend+.043*sin(6.2831853*b*10.+bend+phase*.321);
       float fluted=b+(y-line)*.017*sin(a*8.+j*7.)+.0038*bend;
       float z=y-line;
       float fibre=grain(vec2(fluted*14.,j*.593+.31+.0052*phase));
       float dye=grain(vec2(fluted*5.,j*.239+.161+.017*phase));
       float gauze=grain(vec2(fluted*44.,j*.481+.73+.004*phase));
       float r=smoothstep(-.016,.018,z)*exp(-max(0.,z)*(7.11+4.*fibre));
       float falloff=exp(-abs(z)*28.9)+.28*exp(-abs(z)*7.);
       float arc=r*(.286+fibre*.831+gauze*.481)+.216*falloff;
       vec3 ink=mix(vec3(.018,.84,.651),vec3(.092,.236,.916),smoothstep(.012,.251,z));
       ink=mix(ink,vec3(.714,.121,.411),clamp(j*.235+z*1.79,0.,.73));
       lightInk+=ink*arc*smoothstep(.08,.842,dye)*(.77-.12*j);
    }
    vec2 cell=vec2(az*418.,y*71.);vec2 km=floor(cell);
    float star=fract(sin(dot(km,vec2(137.17,53.98)))*7313.953);
    vec2 spark=fract(cell)-.5;
    float shimmer=smoothstep(.972,1.,star)*(.714+.27*cos(uPolarTime*1.82+star*436.));
    vec3 extra=vec3(1.28,1.41,2.13)*shimmer*(1.-smoothstep(.015,.112,length(spark)));
    c+=uPolar*(lightInk+extra)*smoothstep(.029,.13,y)*(1.-smoothstep(.73,.94,y));
 }
 ${noonCorona}
 c+=(texture2D(uNoise,vec2(a*6.047887837,y*9.)).r-.5)*.015;
 // Match the sea's far colour. From high up the edge of the water
 // mesh drops below the horizon, so let the haze follow the eye height.
 float dip=-max(0.,cameraPosition.y)/1460.;
 float air=smoothstep(dip,.063+dip*.43+(field-.5)*.09,y);
 c=mix(uHaze,c,air);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
function lightIsland(f, title){
 solarOccultation.value.x=0;
 inkCloud.value.set(0,0,0,0);
 setDaylight(f);
 const s=U.uSun.value;
 if(title){
    const az=-camera.rotation.y+Math.atan(.67*Math.tan(camera.fov*DEG/2)*camera.aspect);
    s.set(Math.sin(az),.174,-Math.cos(az)).normalize();
    hemi.color.setHex(0xc4ddff);hemi.groundColor.setHex(0xe7a57b);
    hemi.intensity=1.38;sun.intensity=4.65;
    U.uSky0.value.setHex(0xffb376);U.uSky1.value.setHex(0xeb8157);U.uSky2.value.setHex(0x28578e);
    scene.fog.near=90;scene.fog.far=748;scene.fog.color.setHex(0xeaa68b);
 }else{
    const az=lerp(.57,2.3,ss(.17,.88,f));
    s.set(Math.sin(az),.28+.6*Math.sin(Math.min(1,1.4*f)*Math.PI)+.24*U.uDusk.value,-Math.cos(az)).normalize();
    hemi.intensity*=1+U.uDusk.value*.28;
 }
}
function model(sheet,opt={},parent=scene){
 const m=new THREE.Mesh(sheetGeo(sheet),paper(opt));m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
function roundTexture(power=1){
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 for(let i=0;i<=16;i++)g.addColorStop(i/16,'rgba(255,255,255,'+Math.pow(1-i/16,power)+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);
}
const beamTex=roundTexture(3), spotTex=roundTexture(1.6);
function gleam(color,size,opacity,parent=scene){
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map:beamTex,color,opacity,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
 m.scale.setScalar(size);parent.add(m);return m;
}
function contact(parent,w,h,alpha=.72){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:spotTex,color:0x100f21,opacity:alpha,transparent:true,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.y=.036;parent.add(m);return m;
}
/* A low flying flock. Wings deform around their own spines. */
const seabirds=(()=>{
 const g=new THREE.BufferGeometry();
 const data=[],color=[];
 const tri=(a,b,c,col)=>{data.push(...a,...b,...c);const v=lin(col);color.push(...v,...v,...v)};
 for(const s of [-1,1]){
   const A=[0,0,-.38],B=[0,0,.29],C=[s*.41,.13,.09],D=[s*1.13,.28,.47];
   tri(A,B,C,0xffdfad);tri(A,C,D,0xfff5d8);tri(C,B,D,0xeac196);tri([0,.02,0],[s*.19,.02,.59],[0,-.13,.41],0xfbe9cc);
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(data,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 g.computeVertexNormals();
 const m=inject(LAMB({side:THREE.DoubleSide,emissive:0x695034}), 'uniform float uTime;', 'float phase=instanceMatrix[3].x*.3+instanceMatrix[3].z*.075; transformed.y+=abs(position.x)*sin(uTime*5.3+phase)*(.27+.25*sin(phase+uTime));','','');
 const flight=new THREE.InstancedMesh(g,m,45);flight.frustumCulled=false;scene.add(flight);
 return (t,title)=>{
  let n=0;
  for(let k=0;k<45;k++){
   const i=k%9,j=k/9|0,u=(i+1)>>1,s=i%2?1:-1;
   const a=t*.075*(j%2?-1:1)+j*1.256, radius=90+j*21;
   const x=Math.sin(a)*radius+u*s*3.4,z=Math.cos(a)*radius+u*3.6;
   const y=33+j*16+Math.sin(t*.23+j)*5+Math.cos(i)*2;
   setInst(flight,n++,x,y,z,Q4.setFromEuler(E3.set(.04,-a+(j%2?1:-1)*1.57,.15*Math.sin(t*.8+i))),1.03);
  }
  flight.instanceMatrix.needsUpdate=true;
 };
})();
