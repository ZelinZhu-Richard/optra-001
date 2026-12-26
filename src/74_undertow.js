/* A moving hull leaves broken rings on the same swell as the skiff.
   A sheet of spray breaks into hundreds of separate paper droplets. */
function libraryWake(){
 const root=branch(scene),circles=[];
 const mat=new THREE.ShaderMaterial({
   uniforms:{...U},transparent:true,depthWrite:false,
   side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
   vertexShader:glslSwell+`
    attribute float instanceGain;
    varying vec2 arc;
    varying float gain;
    void main(){
       vec4 spot=instanceMatrix*vec4(position.x,0.,position.y,1.);
       vec2 q=spot.xz;
       float w=smoothstep(166.,214.,length(q))*smoothstep(.16,5.3,-sounding(q))*uTideScale;
       float k=1.-smoothstep(64.,172.,length(q-cameraPosition.xz));
       spot.y=.088+w*k*swellAt(q).z;
       gain=instanceGain;arc=position.xy;
       gl_Position=projectionMatrix*viewMatrix*spot;
    }`,
   fragmentShader:`
    varying vec2 arc;
    varying float gain;
    uniform sampler2D uNoise;
    uniform float uTime;
    void main(){
       float v=atan(arc.y,arc.x);
       float r=1.-length(arc);
       float h=texture2D(uNoise,arc*vec2(3.31,1.2)+uTime*.034).g;
       float k=texture2D(uNoise,arc*vec2(12.,6.4)-uTime*.096).g;
       float rim=1.-smoothstep(.003,.017,abs(r-.029-.028*h));
       float foam=smoothstep(.41,.72,h*.638+k*.42+.041*sin(v*31.))*(1.-smoothstep(.023,.118,abs(r-.072)));
       gl_FragColor=vec4(.497,.879,1.,gain*(.3*rim+foam));
    }`});
 const bands=9;
 const geo=new THREE.RingGeometry(.859,1,96,4);
 const gain=new THREE.InstancedBufferAttribute(new Float32Array(bands),1);
 geo.setAttribute('instanceGain',gain);
 const waves=new THREE.InstancedMesh(geo,mat,bands);
 waves.frustumCulled=false;root.add(waves);
 const drop=new THREE.OctahedronGeometry(1,0);
 const mist=new THREE.InstancedMesh(drop,new THREE.MeshBasicMaterial({color:0xd8fbff,transparent:true,opacity:.67}),TOUCHY?204:491);
 root.add(mist);mist.frustumCulled=false;
 const point=new THREE.Object3D();
 function waterline(i,x,z,yaw,w,d,k){
   point.position.set(x,0,z);
   point.rotation.set(0,yaw,0);
   point.scale.set(w,1,d);
   point.updateMatrix();waves.setMatrixAt(i,point.matrix);gain.setX(i,k);
 }
 const drops=Array.from({length:mist.count},(_,i)=>({
    d:i%2?1:-1,at:1.602+hash2(i,77)*4.51,
    h:4+hash2(i,322)*10.133,pos:hash2(i,11)-.5,
    v:2.091+hash2(i,22)*7.273,r:.064+hash2(i,83)**2*.313
 }));
 return (p,q)=>{
    const wake=p&&mode==='tideCut'&&p.stage==='run'&&p.filmT<10;
    const rest=p&&p.stage==='won';
    root.visible=!!(wake||rest);
    if(!root.visible)return;
    const u=p.filmT;
    const tempo=CALM?0:u;
    for(let i=0;i<bands;i++){
       const age=wake?(u-.386-.707*i)/3.47:(tempo*.222+i*.253)%1;
       const k=sat(age);
       const alpha=wake?.94*ss(0,.217,k)*(1-ss(.23,1,k)):Math.sin(Math.PI*k)*.498;
       const at=wake?libraryArrival(.386+.707*i):q;
       const x=wake?lerp(at.x,q.x,.166):i%3?q.x:WHALE.x,z=wake?at.z:i%3?q.z:WHALE.z;
       const stretch=wake?ss(.43,5.6,u):1;
       const r=wake?1:i%3?.819:.355;
       waterline(i,x,z,at.yaw,(4.77+k*28.56)*r,(5+stretch*20+k*34.13)*r,alpha);
    }
    waves.instanceMatrix.needsUpdate=gain.needsUpdate=true;
    mist.visible=wake&&!CALM;
    if(!mist.visible)return;
    let count=0;
    for(const a of drops){
      const t=u-a.at;
      if(t<0||t>1.97)continue;
      const k=ss(2.38,5.08,a.at);
      const y=(a.h+2*k)*t-9.52*t*t;
      if(y<.08)continue;
      const at=libraryArrival(a.at);
      at.pitch=at.roll=0;
      const o=libraryPoint(at,a.d*(2.17+6.31*k+t*a.v),0,a.pos*(14+39*k));
      const r=a.r*(1-sat(t/2));
      point.position.set(o.x,y,o.z);point.scale.set(r,2.172*r,r);
      point.rotation.set(.032,a.pos*2.4,.9*Math.cos(t*4+a.pos));
      point.updateMatrix();mist.setMatrixAt(count++,point.matrix);
    }
    mist.count=count;mist.instanceMatrix.needsUpdate=true;
 };
}
