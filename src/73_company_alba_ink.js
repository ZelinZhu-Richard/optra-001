/* The keeper prints her clouds on the open sheet, before the folds
   close. Recover a continuous paper coordinate from the root of each
   skin panel, so a border or a brush stroke can span several bones. */
function crewAlbaWash(r){
 const g=r.mesh.geometry;
 if(!g.attributes.aRice){
    const {position:p,skinIndex:j}=g.attributes;
    const fiber=new Float32Array(p.count*2);
    const edges=r.spec.map(b=>b.name.startsWith('skin')?CREW_ALBA_CUT[+b.name.slice(4)][0]:null);
    for(let i=0;i<p.count;i++){
       const x=edges[j.getX(i)];
       fiber[i*2]=x==null?0:x+p.getX(i);
       fiber[i*2+1]=x==null?0:1;
    }
    g.setAttribute('aRice',new THREE.BufferAttribute(fiber,2));
 }
 const mat=r.mesh.material;
 const shade=r.shade=Array.from({length:3},()=>new THREE.Vector4());
 mat.userData.u.uPerch={value:shade};
 r.squall=Array.from({length:13},()=>new THREE.Vector4());
 mat.userData.u.uSquall={value:r.squall};
 const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.onBeforeCompile=program=>{
    compile(program);
    program.vertexShader=program.vertexShader
       .replace('#include <common>','#include <common>\nattribute vec2 aRice;varying vec2 vRice;')
       .replace('#include <begin_vertex>','#include <begin_vertex>\nvRice=aRice;');
    program.fragmentShader=program.fragmentShader
       .replace('#include <common>','#include <common>\nvarying vec2 vRice; uniform vec4 uPerch[3];\n'+crewRainSigns)
       .replace('#include <opaque_fragment>',crewAlbaInk+'\n#include <opaque_fragment>');
 };
 mat.customProgramCacheKey=()=>key+'Alba';
}
const crewAlbaInk=`
 if(vRice.y>.5){
    vec2 u=vec2(abs(vRice.x),vPlace.z);
    // Three overlapping ranks of hand-painted scallops.
    vec2 z=vec2(u.x,u.y-.35*abs(u.x-17.));
    float area=smoothstep(3.26,4.2,u.x)*(1.-smoothstep(28.,34.,u.x));
    float span=max(length(dFdx(u)),length(dFdy(u)));
    float shells=0.;
    for(int i=0;i<3;i++){
       vec2 row=vec2(mod(z.x+1.68+1.68*float(i),3.36)-1.68,
          mod(z.y+1.08*float(i),3.24));
       float s=length(row);
       float arc=abs(mod(s+.192,.384)-.192);
       float fill=1.-smoothstep(1.52,1.68,s);
       float line=1.-smoothstep(.026,.037+span*.81,arc);
       shells=mix(shells,line,fill);
    }
    vec2 texel=texture2D(uNoise,u*vec2(.137,.253)).rg-.5;
    float printArea=area*(1.-smoothstep(.071,.26,span));
    vec3 cold=vec3(.58,.68,.84);
    vec3 leaf=mix(vec3(1.),cold,shells*printArea*.41);
    leaf*=1.+.144*texel.y+.082*texel.x;
    vec3 ink=outgoingLight*leaf;
    float stock=1.-smoothstep(.04,.7,vTrim.x);
    float lum=max(ink.r,max(ink.g,ink.b));
    float high=max(lum-.41,0.);
    ink*=vec3(.91,.927,.992)/(1.+high*(.156+.264*stock));
    vec3 place=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    float shade=0.;
    for(int i=0;i<3;i++){
       vec4 source=uPerch[i];
       vec3 d=place-source.xyz;
       float a=max(0.,-d.y);
       float radius=.275+.062*a;
       float q=dot(d.xz,d.xz)/(radius*radius);
       float occlusion=.57*exp(-q*.452)+.326*exp(-q*.093);
       shade=max(shade,occlusion*source.w*(1.-smoothstep(.07,3.72,a)));
    }
    if(vPlace.y>-.029)ink=rainMark(ink,vec2(vRice.x,vPlace.z),span);
    outgoingLight=ink*mix(vec3(1.),vec3(.097,.119,.226),shade);
 }`;
function crewAlbaShades(r,q){
 const s=r.shade;
 crewAlbaWarning(r,q);
 for(const a of s)a.w=0;
 const dye=(i,a,k)=>{if(a&&a.hp>0)s[i].set(a.x,a.y,a.z,k);};
 const h=crewLead(q);
 dye(0,h,1);
 dye(1,q.foes.find(o=>!o.asleep&&o.hp>0&&!o.gone),1);
 const last=q.roster.find(o=>o!==h&&o.fade>0&&o.hp>0);
 if(last)dye(2,last,last.fade);
}
