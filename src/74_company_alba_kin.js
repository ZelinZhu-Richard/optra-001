/* One origami pattern, three ink colours and a wing hinge. Send one
   instance per bird. No per-bird scene nodes or skin textures. */
const crewAlbaKinVertex=`
 attribute vec4 where;
 attribute vec4 head;
 attribute vec4 trim;
 attribute float panel;
 attribute float pearl;
 varying vec3 shade;
 varying float dist;
 void main(){
    vec3 f=normalize(head.xyz);
    vec3 x=normalize(cross(f,abs(f.y)>.96?vec3(0.,0.,1.):vec3(0.,1.,0.)));
    vec3 y=cross(x,f);
    float phi=where.w;
    vec3 p=position;
    if(panel>.1){
       p.y+=abs(p.x)*sin(phi);
       p.x*=cos(phi);
    }
    vec3 point=where.xyz+trim.w*(x*p.x+y*p.y-f*p.z);
    vec4 eye=modelViewMatrix*vec4(point,1.);
    dist=-eye.z;
    vec3 shell=mix(vec3(1.12,.986,.787),trim.xyz,step(.5,pearl));
    shade=shell*(.714+head.w*.354+.177*abs(cos(phi))+max(0.,pearl-1.));
    gl_Position=projectionMatrix*eye;
 }`;
const crewAlbaKinFragment=`
 varying vec3 shade;
 varying float dist;
 void main(){
    vec3 col=mix(shade,vec3(.787,.537,.373),smoothstep(65.,198.,dist)*.39);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
 }`;
function crewAlbaKin(v){
 const g=new THREE.InstancedBufferGeometry(),positions=[],plumes=[],pigment=[];
 const tri=(a,b,c,k,wing=false)=>{
    positions.push(...a,...b,...c);plumes.push(+wing,+wing,+wing);
    pigment.push(k,k,k);
 };
 const neck=[0,.438,-.676],jaw=[0,.256,-.617],beak=[0,.262,-.976];
 const tail=[0,.41,.961],chin=[0,-.219,0],back=[0,.181,.153];
 tri(neck,jaw,beak,1.78);
 for(const d of [-1,1]){
    const hip=[d*.263,0,.009],p=[0,.039,-.307],q=[0,.072,.35],tip=[d*1.117,.042,.641];
    tri(hip,chin,jaw,1);tri(hip,neck,back,0);tri(hip,jaw,neck,1.6);
    tri(hip,chin,tail,1);tri(hip,tail,back,0);
    const mid=[d*.373,.193,.164];
    tri(p,mid,tip,0,true);tri(mid,q,tip,1,true);tri(p,mid,q,1.18,true);
 }
 for(const [name,row,count] of [['position',positions,3],['panel',plumes,1],['pearl',pigment,1]])
    g.setAttribute(name,new THREE.Float32BufferAttribute(row,count));
 const attr=name=>{
    const a=new THREE.InstancedBufferAttribute(new Float32Array(4*CREW_ALBA_BIRDS),4);
    g.setAttribute(name,a);a.setUsage(THREE.DynamicDrawUsage);return a;
 };
 const where=attr('where'),head=attr('head'),trim=attr('trim');
 const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:crewAlbaKinVertex,fragmentShader:crewAlbaKinFragment});
 const mesh=new THREE.Mesh(g,material);
 mesh.name='The other 999';mesh.frustumCulled=false;
 g.instanceCount=CREW_ALBA_BIRDS;
 v.sc.add(mesh);
 return {mesh,where,head,trim,cloud:crewAlbaCloud()};
}
function crewAlbaKinStep(group,w,h){
 const sample=group.flight||(group.flight={});
 const {mesh,cloud,where,head,trim}=group,p=w.pose;
 const k=crewAlbaCloudSeek(cloud,w.t),t=w.t*CREW_DT;
 mesh.visible=true;
 mesh.position.set(p.x,p.y,p.z);
 mesh.rotation.set(p.pitch,p.yaw,0,'YXZ');
 for(const b of cloud.birds){
    const i=b.i,x=lerp(b.ox,b.x,k),y=lerp(b.oy,b.y,k),z=lerp(b.oz,b.z,k);
    const flap=.136+.757*Math.sin(b.f*t+b.phase);
    const dv=b.vz-p.speed;
    where.setXYZW(i,x,y,z,flap);
    head.setXYZW(i,b.vx+.026,b.vy,dv,b.shade);
    const solid=b.shade>.19;
    const red=b.band===0&&solid,green=b.band===1&&solid;
    const a=green?.071:1.093,g=red?.129:green?.625:.731,c=red?.041:green?.831:.24;
    trim.setXYZW(i,a,g,c,b.size);
    if(w.curtain||w.mode==='change'||w.mode==='lift'&&h){
       sample.x=x;sample.y=y;sample.z=z;sample.vx=b.vx+.026;sample.vy=b.vy;sample.vz=dv;
       sample.red=a;sample.green=g;sample.blue=c;
       if(w.mode==='change')crewAlbaVortex(group,w,b,sample);
       if(w.curtain)crewAlbaEscort(group,w,w.curtain,b,sample);
       if(w.mode==='lift'&&h)crewAlbaLiftFlock(group,w,h,b,sample);
    }
 }
 where.needsUpdate=head.needsUpdate=trim.needsUpdate=true;
}
