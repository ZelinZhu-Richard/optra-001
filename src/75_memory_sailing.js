/* A packet boat leaves the island on the far side of the pier. */
function memoryPacket(set){
 const c=clockInk,s=new Sheet(false),boat=branch(set),bubbles=[];
 const course=(a,y,r)=>[r*3.13*Math.cos(a/16*TAU),y,r*.914*Math.sin(a/16*TAU)];
 for(let i=0;i<16;i++){
    const profile=[[-.52,.613,c.wine],[.04,.852,c.night],[.627,1,c.red],[.794,1.028,c.linen]];
    for(let j=1;j<profile.length;j++){
       const [y,r,tint]=profile[j],[h,f]=profile[j-1];
       s.quad(course(i,h,f),course(i+1,h,f),course(i+1,y,r),course(i,y,r),tint);
    }
    s.tri(course(i,.794,1.028),course(i+1,.794,1.028),[0,.794,0],c.leaf);
 }
 s.box(.173,1.233,0,3.764,.88,1.38,c.linen,c.snow)
  .box(.172,1.685,0,3.993,.179,1.526,c.teal,c.cyan)
  .box(-.513,2.03,0,1.297,.61,1.016,c.linen)
  .box(-.513,2.37,0,1.607,.106,1.244,c.red,c.rose)
  .box(-1.78,1.672,.041,.04,1.822,.036,c.shade)
  .box(1.043,2.044,0,.418,.784,.464,c.deep)
  .box(1.043,2.34,0,.473,.306,.512,c.red);
 for(const d of [-1,1]){
    for(let j=0;j<6;j++)s.box(-1.264+j*.569,1.26,.694*d,.357,.358,.082,c.night,c.gilt);
    for(let j=0;j<3;j++)s.box(-.932+.416*j,2.073,.514*d,.329,.299,.052,c.night);
    for(let j=0;j<9;j++){
       const x=-1.938+.459*j;
       jewel(s,x,.361,d*(1.026-.116*x*x),.068,.068,.066,c.honey,c.gilt);
    }
 }
 s.tri([-1.772,2.572,0],[-1.772,2.179,0],[-1.063,2.41,.13],c.red);
 spar(s,[-1.743,2.48,0],[-2.961,.764,0],.015,c.shade);
 model(s,{crease:.155},boat);
 for(let i=0;i<12;i++){
    const g=new Sheet(false);jewel(g,0,0,0,.45,.319,.347,c.snow,c.leaf,6,.03*i);
    const v=flatModel(g,boat);v.material.transparent=true;v.material.depthWrite=false;
    bubbles.push(v);
 }
 return t=>{
    boat.position.set(10.59-t*.314,-.859+.123*Math.sin(t*1.66),-11.28-t*.642);
    boat.rotation.set(.039*Math.sin(t*2.14),-.651,.033*Math.cos(t*2.61));
    for(let i=0;i<bubbles.length;i++){
       const v=bubbles[i],u=(t*.317+i/bubbles.length)%1;
       v.position.set(1.04+4.167*u*u,2.62+1.938*u+.18*u*Math.sin(t*3.11+i),u*.639);
       v.rotation.y=t*.286+i;v.scale.setScalar(.317+u*1.91);v.material.opacity=.47*(1-u);
    }
 };
}
function memoryWings(set){
 const birds=[littleSwift(),littleSwift()];
 for(const b of birds)set.add(b.root);
 const pos=new THREE.Vector3(),front=new THREE.Vector3(),sky=new THREE.Vector3();
 const k=new Sheet(false);jewel(k,0,0,0,.028,.021,.007,0xfff6ba,0xffbc5c,4);
 const seeds=new THREE.InstancedMesh(sheetGeo(k),new THREE.MeshBasicMaterial({vertexColors:true}),173);
 seeds.frustumCulled=false;seeds.instanceMatrix.setUsage(THREE.DynamicDrawUsage);set.add(seeds);
 return t=>{
    for(let i=0;i<2;i++){
       const bird=birds[i],d=i?-1:1;
       const fly=ss(9.37+i*.54,12.239+i*.51,t);
       const wing=ss(9.279+i*.54,9.895+i*.54,t);
       const s=1-fly;
       const x=d*(1.942*s+.859*Math.sin(Math.PI*fly))+.891*fly;
       const y=1.065+(3.074+.534*i)*fly+Math.sin(Math.PI*fly)*.983;
       const z=-2.226-(8.446+1.268*i)*fly*fly;
       pos.set(x,y,z);sky.set(.263*d*fly,1,0);front.set(-d*(1-.63*wing),.05+.056*fly,-.03-.832*wing);
       bird.pose(pos,front,sky,1.59,(t-i*.2)*19.58,1-wing,.477*d*Math.sin(t*2.414),.053);
    }
    for(let i=0;i<seeds.count;i++){
       const u=hash2(i,19),v=hash2(i,33),y=hash2(i,4);
       const time=(.022*t+u)%1;
       Q4.setFromEuler(E3.set(t*.87-i,i*.21,t*1.8));
       setInst(seeds,i,(time-.5)*19,y*5.879+.288*Math.sin(t*1.9+v*6.19),2.08-v*15.21,
          Q4,(.201+.717*v)*Math.sin(time*Math.PI));
    }
    seeds.instanceMatrix.needsUpdate=true;
 };
}
function memoryHarbour(){
 const set=new THREE.Scene(),eye=new THREE.PerspectiveCamera(36,1,.056,459);
 set.fog=new THREE.Fog(0xd68d78,12,76);
 const warm=new THREE.DirectionalLight(0xffc077,4.227);
 warm.position.set(3.6,5.3,-8.04);warm.castShadow=true;warm.shadow.mapSize.set(1024,1024);
 Object.assign(warm.shadow.camera,{left:-3.97,right:3.97,top:3.51,bottom:-3.51,near:1,far:24});
 warm.shadow.camera.updateProjectionMatrix();warm.shadow.normalBias=.012;warm.shadow.bias=-.00043;
 const fill=new THREE.HemisphereLight(0xfff4ee,0xe4a1a6,1.919);
 const face=new THREE.DirectionalLight(0xffda9d,1.076);face.position.set(-4,2,5);
 set.add(warm,warm.target,fill,face);
 const sea=memoryTide(set),cliff=memoryHeadlands(set),pier=memoryPier(set);
 const ferry=memoryPacket(set),family=memoryFamily(set),birds=memoryWings(set);
 function pose(t,aspect){
    const close=ss(4.866,8.386,t),wide=ss(9.211,13.775,t);
    const flight=ss(6.479,7.941,t),pan=ss(3.543,9.175,t);
    const from=.317+1.213*Math.sin(t*.413);
    const slim=1-ss(.5,.933,aspect);
    const spin=lerp(from*.198-.246*slim,-.311,pan)+.38*wide;
    const fov=lerp(32.34,43.7,wide),zoom=1+.663*(1-ss(.418,1.07,aspect));
    const dist=(6.83-3.031*close+6.511*wide)*zoom;
    const focus=.971-.213*ss(5.12,6.817,t)+.286*flight+.511*wide;
    const x=.016-(.231+.218*slim)*(1-close),z=.136+.61*(1-close);
    const height=lerp(1.749,1.309,close)+1.133*wide;
    eye.position.set(x+Math.sin(spin)*dist,height,z+Math.cos(spin)*dist);
    eye.lookAt(x,focus,z);eye.fov=fov;eye.aspect=aspect;eye.updateProjectionMatrix();
    sea(t,eye);cliff(t);pier(t);ferry(t);family(t);birds(t);
 }
 return {scene:set,eye,pose,buffer:null};
}
