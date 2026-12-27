/* Hit-registered rain. Index each drop by the bit of paper it will
   land on. Reconstruct the flight upstream in the moving frame, then
   intersect that path with the keeper's tilted shade. A single quad
   becomes the splash at the appropriate surface. */
const crewAlbaWetVertex=`
 attribute vec4 address;
 uniform vec4 crease[21],cap;
 uniform vec3 pole,wind;
 uniform float clock,weather;
 varying vec3 pigment;
 varying vec3 brush;
 varying float exposure;
 float cone(float h,vec3 from,vec3 ray,vec3 n){
    vec3 d=from+ray*h;
    return h>0.&&dot(d,n)<=.0&&dot(d,d)<1.739?h:0.;
 }
 float shelter(vec3 from,vec3 ray){
    if(cap.w<.1||abs(from.x-cap.x)>2.55||abs(from.z-cap.z)>9.)return 0.;
    vec3 d=from-cap.xyz;
    // The canopy opens by changing the angle, never its slant length.
    float v=dot(ray,pole),w=dot(d,pole),c=cap.w*cap.w;
    float a=v*v-c,b=v*w-c*dot(ray,d),p=w*w-c*dot(d,d);
    float discr=b*b-a*p;
    if(discr<0.)return 0.;
    if(abs(a)<.00001)return abs(b)<.00001?0.:cone(-p/(2.*b),d,ray,pole);
    float root=sqrt(discr);
    return max(cone((-b-root)/a,d,ray,pole),cone((-b+root)/a,d,ray,pole));
 }
 void main(){
    float beat=clock*(.764+.263*address.y)+address.z;
    float row=floor(beat);
    float h=fract(address.w+row*.61803);
    float v=fract(address.z+row*.77169);
    int i=int(address.x);
    vec4 l=crease[i],r=crease[i+1];
    vec4 material=mix(l,r,h);
    vec3 hit=vec3(material.xy,mix(material.z,material.w,v));
    vec2 edge=normalize(r.xy-l.xy);
    vec3 ray=normalize(wind+vec3(address.y-.5,.0,.5-address.w));
    vec3 normal=vec3(-edge.y,edge.x,0.);
    float d=shelter(hit,ray);
    if(d>0.){
       hit+=d*ray;
       vec3 radial=normalize(hit-cap.xyz);
       normal=normalize(pole-radial*dot(radial,pole));
       if(dot(normal,ray)<0.)normal=-normal;
    }
    float along=23.691-31.94*fract(beat)-d;
    vec3 p=hit+max(along,0.)*ray;
    vec4 eye=modelViewMatrix*vec4(p,1.);
    float dist=-eye.z;
    float show=smoothstep(.637,2.86,dist)*(1.-smoothstep(21.,46.,dist));
    show*=smoothstep(.0,.147,weather-address.y*.887);
    show*=.59+.41*address.w;
    vec2 uv=position.xy;
    if(along>0.){
       vec3 dir=mat3(modelViewMatrix)*ray;
       vec2 side=normalize(vec2(-dir.y,dir.x)+.0001);
       float breadth=.00471+.000263*clamp(dist,1.,18.);
       eye.xy+=side*uv.x*breadth;
       eye.xyz+=dir*uv.y*(.153+.19*address.y);
       pigment=vec3(.422,.682,1.056);
       exposure=show*(.493+.213*weather)*smoothstep(.0,.391,along);
       brush=vec3(uv,-1.);
    }else{
       float age=-along/5.36;
       vec3 side=normalize(cross(normal,abs(normal.z)>.91?vec3(0.,1.,0.):vec3(0.,0.,1.)));
       float size=(.073+.152*min(age,1.))*(.81+.339*address.w);
       vec3 dx=side*uv.x+cross(side,normal)*uv.y;
       vec3 drop=hit+normal*(d>0.?.029:.047)+size*dx;
       eye=modelViewMatrix*vec4(drop,1.);
       exposure=show*(1.-smoothstep(.0,1.,age))*(d>0.?1.3:.87);
       pigment=d>0.?vec3(1.911,.751,.213):vec3(.676,.918,1.421);
       brush=vec3(uv,age);
    }
    gl_Position=projectionMatrix*eye;
    if(exposure<.004)gl_Position=vec4(2.,2.,2.,1.);
 }`;
const crewAlbaWetFragment=`
 varying vec3 pigment;
 varying vec3 brush;
 varying float exposure;
 void main(){
    vec2 uv=brush.xy;
    float strength=0.;
    if(brush.z<0.){
       strength=(1.-abs(uv.x))*smoothstep(0.,.138,1.-abs(uv.y))*(.56-.43*uv.y);
    }else{
       float size=length(uv);
       float edge=abs(size-.14-.611*brush.z);
       float ripple=1.-smoothstep(.0,.23,edge);
       strength=ripple*.717+.65*(1.-smoothstep(.01,.4,size))*(1.-brush.z);
    }
    gl_FragColor=vec4(pigment,strength*exposure);
    #include <colorspace_fragment>
 }`;
function crewAlbaShower(v){
 const g=new THREE.InstancedBufferGeometry();
 const size=7864,attrs=new Float32Array(size*4),rnd=rng(40671);
 for(let i=0;i<size;i++){
    const x=42*(rnd()*2-1);
    attrs[4*i]=crewAlbaPanel(CREW_ALBA_CUT,x,0);
    attrs[4*i+1]=rnd();attrs[4*i+2]=rnd();attrs[4*i+3]=rnd();
 }
 g.setAttribute('address',new THREE.InstancedBufferAttribute(attrs,4));
 g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
 g.setIndex([0,1,2,0,2,3]);g.instanceCount=size;
 const crease=CREW_ALBA_CUT.map(([,a,b])=>new THREE.Vector4(0,0,a,b));
 const u={crease:{value:crease},pole:{value:crewV()},wind:{value:crewV()},cap:{value:new THREE.Vector4()},
    clock:{value:0},weather:{value:0}};
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:u,
    vertexShader:crewAlbaWetVertex,fragmentShader:crewAlbaWetFragment,blending:THREE.AdditiveBlending});
 mat.forceSinglePass=true;
 const mesh=new THREE.Mesh(g,mat);
 mesh.frustumCulled=false;mesh.renderOrder=24;mesh.name='A sky full of needles';
 v.sc.add(mesh);return {mesh,u,size,inv:new THREE.Quaternion()};
}
function crewAlbaDownpour(v,q,calm){
 const w=q.alba;
 let s=v.shower;
 if(!w||!w.keeper||calm||w.storm<.023){
    if(s)s.mesh.visible=false;
    return;
 }
 if(!s)s=v.shower=crewAlbaShower(v);
 const {u,mesh,size,inv}=s;
 const p=w.pose,actor=w.keeper,r=v.foes.get(actor);
 mesh.visible=true;
 mesh.geometry.instanceCount=v.level===2?size:v.level?4000:1724;
 mesh.position.set(p.x,p.y,p.z);mesh.rotation.set(p.pitch,p.yaw,0,'YXZ');
 inv.copy(mesh.quaternion).invert();
 u.clock.value=w.t*CREW_DT;
 u.weather.value=sat(w.storm*1.037+.066);
 u.wind.value.set(1.016+3.183*Math.sin(w.t*.000749),24.617,-p.speed*.786);
 for(let i=0;i<p.row.length;i++){
    const v=u.crease.value[i],a=p.row[i];
    v.x=a.u;v.y=a.h;
 }
 if(r?.mesh.visible&&actor.iro.canopy>.21){
    const b=r.j.sunshade;
    const pole=u.pole.value;
    const cap=b.getWorldPosition(crewV()).sub(mesh.position).applyQuaternion(inv);
    pole.set(0,1,0).transformDirection(b.matrixWorld).applyQuaternion(inv);
    u.cap.value.set(cap.x,cap.y,cap.z,Math.cos(lerp(.143,1.284,actor.iro.canopy)));
 }else u.cap.value.w=0;
}
