/* A wave folds up the side of the diving eel. A cross section normal
   to its spine is circular. At sea level it stretches along the spine
   by the reciprocal of its vertical component. Cap the stretch when
   Blackfin lies almost flat so the ring never reaches the other shore. */
function setSeaPressure(fin,u,calm){
 const ring=fin?.waterline;
 const impact=u.uBreach.value;
 impact.set(0,0,0,0);
 if(!ring||ring.radius<=.05)return false;
 const {center,axis,radius,time,surge}=ring;
 const y=Math.max(.54,Math.abs(axis.y));
 const scale=Math.sqrt((1-y)/Math.max(1e-8,axis.x**2+axis.z**2));
 impact.set(center.x,center.z,radius,ss(.053,1.04,radius)*(calm?.58:1));
 // A stationary lip in Calm can follow the body without pulsing at it.
 u.uSpine.value.set(axis.x*scale,axis.z*scale,calm?0:time,(fin.free?1:-1)*(calm?.071:Math.max(.014,surge)));
 return true;
}
let saltSpray=null;
function crestSheet(){
 const u=seaMat.uniforms;
 const ink=new THREE.ShaderMaterial({
    uniforms:{uBreach:u.uBreach,uSpine:u.uSpine,uTideClock:U.uTideClock,uTideScale:U.uTideScale,
       uSun:U.uSun,uDusk:U.uDusk,uNoise:U.uNoise},
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexShader:`
     ${glslSwell}
     ${saltContact}
     uniform vec3 uSun;
     varying vec4 vFoam;
     varying vec2 vSea;
     void main(){
        float theta=uv.x*6.2831853;
        vec2 dir=vec2(sin(theta),cos(theta));
        float t=uSpine.z,force=abs(uSpine.w),f=uv.y;
        // Continuous at the seam. Each long sheet splits into shorter
        // fingers and curls outward at the lip.
        float lobe=.51+.22*cos(7.*theta+3.58*t)+.18*sin(13.*theta-6.14*t);
        float tooth=.5+.5*cos(31.*theta-4.58*t+1.47*sin(7.*theta+t));
        float peak=lobe*lobe*(.69+.61*tooth);
        float fold=.26+.46*lobe+.67*peak+.047*cos(54.*theta+4.*t);
        float h=fold*uBreach.z*(.712+1.07*force);
        float r=uBreach.z*(.92+.22*lobe+f*(.06+.32*tooth)+f*f*(.821+.532*force));
        float along=dot(dir,uSpine.xy);
        vec2 edge=dir+uSpine.xy*along/max(.54,1.-dot(uSpine.xy,uSpine.xy));
        vec2 p=uBreach.xy+r*edge;
        float curve=f*(2.67-1.91*f);
        float y=swellAt(p).z*uTideScale*(1.-f)+curve*h-.34;
        vFoam=vec4(f,lobe,tooth,.5+.5*dot(uSun.xz,dir));
        vSea=p;
        gl_Position=projectionMatrix*viewMatrix*vec4(p.x,y,p.y,1.);
     }`,
    fragmentShader:`
     varying vec4 vFoam;
     varying vec2 vSea;
     uniform float uDusk;
     uniform sampler2D uNoise;
     uniform vec4 uSpine,uBreach;
     void main(){
        vec2 flecks=texture2D(uNoise,vSea*.148+uSpine.z*.043).gr;
        float foam=flecks.x*.573+flecks.y*.427;
        float front=vFoam.x+.436*(foam-.51)-.083*vFoam.z;
        float lip=smoothstep(.48,.811,front);
        float line=1.-smoothstep(.003,.046,abs(front-.711));
        vec3 base=mix(vec3(.012,.268,.431),vec3(.062,.737,.798),vFoam.y+.136*vFoam.w);
        vec3 pale=mix(vec3(.52,.947,1.081),vec3(1.161,1.216,1.035),vFoam.w);
        vec3 ink=mix(base,pale,clamp(lip+line*.518+.743*smoothstep(.49,.671,foam),0.,1.));
        ink*=mix(vec3(1.),vec3(.38,.81,1.113),uDusk);
        float gap=smoothstep(.25,.47,foam+.18*vFoam.y);
        float alpha=(.46+.45*lip)*gap*(1.-smoothstep(.885,1.,front));
        gl_FragColor=vec4(ink,alpha*uBreach.w);
        #include <colorspace_fragment>
     }`
 });
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1,TOUCHY?149:213,6),ink);
 mesh.frustumCulled=false;mesh.renderOrder=7;
 mesh.visible=false;scene.add(mesh);return mesh;
}
function showSeaPressure(fin){
 if(!setSeaPressure(fin,seaMat.uniforms,CALM)||CALM||Q.preferred==='speed'||Q.far<.8)return;
 (saltSpray??=crestSheet()).visible=true;
}
function clearSeaPressure(){
 seaMat.uniforms.uBreach.value.z=0;
 if(saltSpray)saltSpray.visible=false;
}
