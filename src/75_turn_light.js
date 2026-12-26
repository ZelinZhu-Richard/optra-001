/* The front is a late afternoon postage stamp. In the wake behind the
   crease, sky blue gives way to the caustics of the Underprint. Colour
   ramps below are in display space, as on the printed map. */
const letterAir=`
uniform sampler2D fNoise,fWeb,fAtlas;
uniform vec3 fEye,fSun,fZenith,fKeel;
uniform vec4 fPool;
uniform float fNow,fClose,fSea,fGlide,fView,fReply;
float foldSat(float n){return clamp(n,0.,1.);}
float gleam(float v,float n){return pow(max(0.,v),n);}
vec3 dawnLine(vec3 dir){
 float facing=dot(dir,fSun);
 float peak=dot(dir,fZenith);
 vec3 low=mix(vec3(.921,.418,.415),vec3(1.,.731,.48),clamp(facing*.58+.48,0.,1.));
 vec3 blue=mix(vec3(.239,.662,.809),vec3(.04,.137,.42),smoothstep(.035,.9,peak));
 vec3 c=mix(low,blue,smoothstep(-.12,.465,peak));
 c+=vec3(.91,.48,.193)*gleam(facing,9.)*.164;
 c=mix(c,vec3(.182,.329,.565),smoothstep(.08,.69,-peak)*.83);
 vec3 deep=mix(vec3(.015,.045,.13),vec3(.048,.383,.394),smoothstep(-.34,.92,peak));
 deep+=vec3(.158,.605,.493)*gleam(facing,10.);
 return mix(c,deep,fSea);
}
float fizz(vec2 p){
 return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
`;
const letterPlane=`
varying vec2 uvFace;
void main(){uvFace=uv;gl_Position=vec4(position.xy,1.,1.);}
`;
const letterVault=letterAir+`
varying vec2 uvFace;
uniform mat3 fLens;
float softSky(vec2 uv){
 vec4 a=texture2D(fNoise,uv);
 vec4 b=texture2D(fNoise,uv*3.5+vec2(.313,.22));
 return a.a*.53+a.g*.28+b.a*.128+b.g*.048+b.r*.014;
}
vec3 starLight(vec3 n){
 vec3 v=n*48.,g=floor(v),a=v-g;
 float i=dot(g,vec3(.0067,.42127,.031));
 float k=fract(216.507*fract(i));
 float r=length(a-.5);
 float b=smoothstep(.931,1.,k)*(.8+.2*sin(371.*k+fNow*1.71));
 return b*vec3(.62,.86,.94)*(1.-smoothstep(.018,.18,r));
}
void main(){
 vec3 d=normalize(fLens*vec3(uvFace*2.-1.,1.));
 vec3 c=dawnLine(d);
 float up=dot(d,fZenith),sunlight=max(0.,dot(d,fSun));
 vec3 skySide=normalize(cross(fZenith,fSun));
 vec3 skyFront=normalize(cross(skySide,fZenith));
 vec2 plane=vec2(dot(d,skySide),dot(d,skyFront));
 vec2 uv=plane/(.16+abs(up))*.094;
 uv.x+=fNow*.0017;
 uv+=fEye.yz*.000061;
 float day=1.-fSea;
 float light=softSky(uv);
 float bank=smoothstep(.475,.68,light);
 vec3 cotton=mix(vec3(.85,.691,.72),vec3(1.,.963,.858),smoothstep(.468,.623,light+sunlight*.057));
 c=mix(c,cotton,bank*smoothstep(.07,.37,abs(up))*day*.85);
 float glare=gleam(sunlight,18.);
 c+=vec3(.19,.106,.022)*glare*day;
 c+=vec3(.146,.169,.168)*gleam(sunlight,184.)*day;
 c=mix(c,vec3(1.,.996,.893),day*smoothstep(.99824,.99852,sunlight));
 if(fSea>.001){
    vec2 p=uv*.75;
    float reef=texture2D(fWeb,p-fNow*.0013).r;
    c+=vec3(.398,.926,.738)*fSea*(.16+.33*glare)*reef*smoothstep(.09,.51,up);
    float curl=.345+.109*sin(plane.x*3.7+fNow*.17)+.12*sin(plane.y*4.2);
    float edge=up-curl;
    float ribbon=exp(-abs(edge)*mix(18.,3.7,step(0.,edge)));
    float v=texture2D(fNoise,vec2(plane.x+plane.y*.53+fNow*.009,up*.08)).g;
    c+=fSea*ribbon*(v*.62+.13)*mix(vec3(.42,.176,.43),vec3(.084,.816,.692),smoothstep(.12,.9,light));
    c+=fSea*starLight(d);
 }
 c+=(fizz(gl_FragCoord.xy)-.5)*.007;
 gl_FragColor=vec4(c,1.);
}
`;
const letterBend=`
const float longK=${TURN_K.toFixed(13)};
const float longR=${TURN_R.toFixed(9)};
void bendWorld(vec3 p,float side,out vec3 xyz,out vec3 raised,out vec3 lateral){
 float k=max(.00001,fClose);
 float r=longR/k;
 float a=p.z*longK*k;
 float ca=cos(a),sa=sin(a);
 float phase=.5*(a-3.1415926536)+side*3.1415926536;
 float c=cos(phase),d=sin(phase);
 vec3 ctr=vec3(0.,longR-2.*r*sin(.5*a)*sin(.5*a),r*sa);
 lateral=vec3(c,-d*ca,-d*sa);
 raised=vec3(-d,-c*ca,-c*sa);
 xyz=ctr+lateral*p.x+raised*p.y;
}
`;
const endlessVary=`
varying vec4 vPaint;
varying vec3 vPosition,vCard,vFace,vWest;
varying float vShade;
`;
function endlessMat(stage,{back=false,flat=false,water=false,vehicle=false,trim=false,
    detail='',motion='',drift='',effect='',colour='',daylight=false}={}){
 const place=flat?`
    vPosition=(modelMatrix*local).xyz;
    vFace=fZenith;vWest=normalize(cross(fZenith,fSun));
 `:`bendWorld(local.xyz,${back?'1.':'0.'},vPosition,vFace,vWest);`;
 return new THREE.ShaderMaterial({
    uniforms:stage.u,side:THREE.DoubleSide,
    vertexShader:letterAir+letterBend+endlessVary+`
    attribute vec4 aHue;
    ${detail}
    void main(){
       vPaint=aHue;
       vShade=1.;
       vec4 local=vec4(position,1.);
       ${motion}
       #ifdef USE_INSTANCING
       local=instanceMatrix*local;
       #endif
       ${drift}
       vCard=local.xyz;
       ${place}
       ${colour}
       gl_Position=projectionMatrix*viewMatrix*vec4(vPosition,1.);
    }`,
    fragmentShader:letterAir+endlessVary+`
    void main(){
       vec3 dir=vPosition-fEye;
       float dist=max(.01,length(dir));
       dir/=dist;
       vec3 face=normalize(vFace),right=normalize(vWest);
       vec3 norm=normalize(cross(dFdx(vPosition),dFdy(vPosition)));
       float fill=dot(norm,face);
       float fres=pow(1.-abs(dot(norm,dir)),3.);
       float night=${flat&&!daylight?'fSea':back?'1.':'0.'};
       ${water?'night=mix(.5,night,smoothstep(0.,122.,min(vCard.z,1344.-vCard.z)));':''}
       vec3 sun=normalize(face*.86+right*.73+cross(right,face)*.4+fSun*.21);
       float slope=clamp(dot(norm,sun),0.,1.);
       vec2 uv=vCard.xz*.031+vCard.y*vec2(.03,.046);
       float grain=texture2D(fNoise,uv*.62).r;
       vec3 light=mix(vec3(.563,.64,.801),vec3(.924,.886,.805),.5+.5*fill);
       light+=vec3(.384,.297,.235)*slope;
       light*=mix(vec3(1.),vec3(.66,.94,1.19),night);
       vec3 col=vPaint.rgb*light*vShade+vec3(.02,.026,.05)*(1.-slope);
       col+=vec3(.097,.057,.018)*fres*gleam(dot(dir,fSun),3.);
       col+=vec3((grain-.5)*.034);
       ${flat?'':`
         vec2 chart=vec2(.5+vCard.x*${back?'-':''}${(1/(2*TURN_EDGE)).toFixed(11)},vCard.z/${TURN_SPAN.toFixed(1)});
         vec4 ink=texture2D(fAtlas,chart);
         ${trim?`if(vCard.y<ink.a*${back?'-85.':'85.'}-.38)discard;`:''}
         float shadow=(ink.${back?'g':'r'}-.5)*(255./1.29)-vCard.y;
         col*=mix(vec3(1.),vec3(.584,.74,.921),smoothstep(.76,3.04,shadow));
       `}
       ${water?`
         vec2 sheet=vCard.xz;
         float scallop=texture2D(fNoise,sheet*vec2(.009,.027)+vec2(fNow*.003,.0)).g;
         float brown=texture2D(fNoise,sheet.yx*vec2(.013,.006)).a;
         float line=texture2D(fWeb,sheet*.004+vec2(.001,-.003)*fNow).r;
         float spark=texture2D(fWeb,sheet*.014+vec2(-.0001,.008)*fNow).r;
         vec3 glint=mix(vec3(1.,.91,.695),vec3(.372,1.,.924),night);
         vec3 tint=mix(vec3(.044,.384,.542),vec3(.173,.766,.709),brown*.8+scallop*.51);
         vec3 seaInk=mix(vec3(.024,.091,.241),vec3(.08,.498,.611),scallop*.68+brown*.31);
         vec3 see=mix(tint,seaInk,night);
         col=mix(col,see,.89);
         col+=glint*line*(.086+.069*night);
         col+=glint*smoothstep(.68,.94,spark+.34*scallop)*.236;
         float fire=gleam(dot(reflect(dir,norm),sun),28.);
         col+=glint*(.23+.83*smoothstep(.37,.76,scallop))*fire;
         col+=dawnLine(dir)*fres*.205;
         float sand=ink.b+(scallop-.53)*.053;
         col=mix(col,vec3(.49,.83,.716),.61*(1.-smoothstep(.0,.423,sand))*(1.-night));
         float froth=(1.-smoothstep(.012,.062,sand))+.482*(1.-smoothstep(.0,.027,abs(sand-.144+.03*sin(fNow*1.9))));
         col+=glint*min(.57,froth*.498*(1.1-.71*night));
         col*=mix(vec3(1.),vec3(.51,.653,.828),smoothstep(.98,3.29,shadow));
         if(night>.09&&fPool.w>.001){
            vec2 delta=sheet-fPool.xy;
            delta.y*=1.186;
            float radius=length(delta)+scallop*2.18+spark*.93;
            float ring=radius-6.4-fPool.z*46.;
            float trail=exp(-.021*ring*ring);
            float cap=exp(-.062*pow(abs(radius-10.25),2.));
            float lace=.5+.5*sin(2.26*ring);
            float spray=(1.026*cap+.68*trail*lace)*fPool.w;
            col+=mix(vec3(.133,.69,.842),vec3(1.,.964,.811),spark)*spray;
         }
         vec2 shift=sheet-fKeel.xz;
         shift.x+=fKeel.y*.29;
         float wake=exp(-dot(shift,shift)*.023)*(1.-smoothstep(16.,58.,fKeel.y));
         col+=vec3(.11,.34,.312)*wake*line;
       `:''}
       if(night>.01){
          vec2 plate=uv*.15;
          float lit=texture2D(fWeb,plate+vec2(.006,.007)*fNow).r;
          col+=night*vec3(.075,.184,.189)*lit*(.43+.57*max(0.,fill));
       }
       col=mix(col,vPaint.rgb*1.24+vec3(.077,.077,.042),vPaint.a);
       ${effect}
       float seaHaze=1.-exp(-max(0.,dist-31.)*(.00164+fSea*.0042));
       float fog=seaHaze*mix(.94,.265,fView);
       col=mix(col,dawnLine(dir),fog*(1.-.53*vPaint.a));
       ${vehicle?'col*=1.044;':''}
       gl_FragColor=vec4(max(col,0.),1.);
    }`
 });
}
function turnMesh(stage,sh,mat=stage.front,group=stage.scene){
 const m=new THREE.Mesh(wetGeometry(sh),mat);
 m.frustumCulled=false;group.add(m);return m;
}
function addSkyToTurn(stage){
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms:stage.u,vertexShader:letterPlane,fragmentShader:letterVault,depthTest:false,depthWrite:false}));
 sky.frustumCulled=false;sky.renderOrder=-200;stage.scene.add(sky);
}
