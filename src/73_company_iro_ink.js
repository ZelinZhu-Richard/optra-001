/* Lamplight through the red paper. The canopy carries the same
   ink as the rig, with a damp edge that sweeps toward the tips.
   Classify the sheets once when cutting the figure. */
function crewIroLacquer(r){
 const mat=r.mesh.material,g=r.mesh.geometry;
 if(!g.attributes.aEnamel){
    const {skinIndex,position}=g.attributes;
    const trim=new Float32Array(position.count);
    const types=r.spec.map(s=>s.name.startsWith('seam')?3:
       /^(?:head|iris|eye|lock|mouth|drop|brow)/.test(s.name)?2:1);
    for(let i=0;i<trim.length;i++)trim[i]=types[skinIndex.getX(i)];
    g.setAttribute('aEnamel',new THREE.BufferAttribute(trim,1));
 }
 r.enamel=new THREE.Vector4();
 mat.userData.u.uCanopy={value:r.enamel};
 const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.onBeforeCompile=s=>{
    compile(s);
    s.vertexShader=s.vertexShader
       .replace('#include <common>','#include <common>\nattribute float aEnamel; varying float vEnamel;')
       .replace('#include <begin_vertex>','#include <begin_vertex>\nvEnamel=aEnamel;');
    s.fragmentShader=s.fragmentShader
       .replace('#include <common>','#include <common>\nuniform vec4 uCanopy; varying float vEnamel;')
       .replace('#include <opaque_fragment>',crewIroVarnish+'\n#include <opaque_fragment>');
 };
 mat.customProgramCacheKey=()=>key+'Keeper';
}
const crewIroVarnish=`
 {
    float inside=uCanopy.x;
    float front=abs(dot(normalize(vNormal),normalize(vViewPosition)));
    float lum=dot(outgoingLight,vec3(.231,.654,.115));
    float dark=1.-smoothstep(.297,.916,lum);
    if(vEnamel>2.5){
       if(uCanopy.z>1.5){
          float paper=smoothstep(.02,.19,diffuseColor.r-diffuseColor.g);
          outgoingLight=mix(outgoingLight,outgoingLight.bgr*vec3(.23,.64,1.34)+vec3(.008,.037,.089),paper);
       }
       float radius=length(vPlace.xz);
       float t=radius-uCanopy.w*.93;
       float wave=pow(.5+.5*cos(t*8.),7.);
       float tip=smoothstep(.217,1.313,radius);
       vec3 color=mix(vec3(1.,.466,.204),vec3(.141,.569,1.),.81*min(1.,uCanopy.z));
       float sheen=smoothstep(.523,1.,vTrim.x);
       float wet=wave*tip*(.116+.426*uCanopy.z+.419*uCanopy.y);
       vec3 warmth=diffuseColor.rgb*vec3(.681,.443,.192);
       outgoingLight+=warmth*inside*(.743+.44*(1.-tip))*dark;
       outgoingLight+=color*(.031*tip+.073*inside+wet*(.297+sheen));
    }else{
       float face=step(1.5,vEnamel);
       float wash=(.139+.176*inside+.211*face)*dark;
       wash*=.917+.187*normalize(vNormal).x+.151*normalize(vNormal).y;
       outgoingLight+=diffuseColor.rgb*wash*vec3(1.097,.852,.621);
       vec3 edge=mix(vec3(1.,.672,.268),vec3(.071,.741,1.14),min(1.,uCanopy.z));
       outgoingLight+=edge*pow(1.-front,3.)*(.112+.374*uCanopy.z);
    }
 }
 `;
