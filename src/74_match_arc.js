/* While a match is in hand, a dotted line of little stitches points
   to its first impact. The final gold stitch is reserved for the parcel's
   string and dry thorns. No forces or aiming corrections are applied. */
const stitchAim=(()=>{
  const root=new THREE.Group();
  root.visible=false;scene.add(root);
  const shape=new THREE.OctahedronGeometry(1);
  const make=(geometry,color,parent=root)=>{
    const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,depthWrite:false,fog:false}));
    parent.add(m);return m;
  };
  const dots=new THREE.InstancedMesh(shape,new THREE.MeshBasicMaterial({color:0xffeed4,fog:false}),44);
  dots.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dots.frustumCulled=false;
  root.add(dots);
  const tip=new THREE.Group();root.add(tip);
  const core=make(new THREE.RingGeometry(.157,.211,20),0xfff6d3,tip);
  const rim=make(new THREE.RingGeometry(.205,.251,20),0x832b15,tip);
  const timer=make(new THREE.RingGeometry(.158,.21,48,1,Math.PI*.5,TAU),0xffe3a3,tip);
  timer.material.depthTest=false;timer.renderOrder=22;
  core.material.color.setHex(0x783320);
  const brass=make(new THREE.RingGeometry(.28,.32,4),0xffb32e,tip);
  const heart=make(shape,0xffecb2,tip);
  heart.scale.set(.063,.065,.063);
  const glow=gleam(0xff9e28,1.72,.32,tip);
  const belt=make(new THREE.RingGeometry(.24,.27,32),0xffefd0);
  belt.rotation.x=-Math.PI/2;
  return {root,dots,tip,rim,core,brass,heart,glow,belt,timer,matrix:new THREE.Matrix4(),
    frame:null,since:-5,at:new THREE.Vector3(),yaw:0,pitch:0,weight:0};
})();
function wantsAim(){
  return mode==='play' && P.match>0 && !P.carry && P.fade<=0 && !inReachOfWick() && !readyGrate();
}
function drawMatchArc(t){
  const a=stitchAim;
  a.root.visible=wantsAim();
  if(!a.root.visible){a.frame=null;return;}
  const {matrix,tip,dots}=a;
  // A fresh path for a changed angle. Idle flames only need to sample
  // the slowly changing wind a handful of times a second.
  if(!a.frame||clock<a.since||clock-a.since>.066||
     Math.abs(IN.cam-a.yaw)>.002||Math.abs(IN.pitch-a.pitch)>.002||
     Math.hypot(P.x-a.at.x,P.y-a.at.y,P.z-a.at.z)>.034){
    a.frame=matchFlight();
    a.since=clock;a.pitch=IN.pitch;a.yaw=IN.cam;a.at.set(P.x,P.y,P.z);
    const {contact,points}=a.frame;
    const thread=contact==='string',hit=thread||contact==='thorn',wet=contact==='water'||contact==='damp';
    dots.material.color.setHex(hit?0xffd861:wet?0x9ce5ed:0xfff4c8);
    tip.position.fromArray(points.at(-1));
    a.brass.visible=hit;
    a.rim.material.color.setHex(hit?0x852711:wet?0x236277:0x763822);
    a.glow.material.color.setHex(wet?0x64ddff:hit?0xffb516:0xff872a);
    a.glow.material.opacity=hit?.65:.24;
    const floor=groundAt(tip.position.x,tip.position.z);
    a.belt.visible=contact==='land'&&Math.abs(tip.position.y-floor)<.28;
    if(a.belt.visible){
      a.belt.position.copy(tip.position);a.belt.position.y=floor+.055;
    }
  }
  const {points}=a.frame;
  dots.count=Math.max(0,points.length-2);
  for(let i=0;i<dots.count;i++){
    const [x,y,z]=points[i+1],r=.038+.009*Math.sin((CALM?0:t*6)-i*.7);
    matrix.makeScale(r,r,r);matrix.setPosition(x,y,z);
    dots.setMatrixAt(i,matrix);
  }
  dots.instanceMatrix.needsUpdate=true;
  tip.quaternion.copy(camera.quaternion);
  a.timer.geometry.setDrawRange(0,6*Math.ceil(48*sat(P.match/9)));
  a.timer.material.color.setHex(P.match<1.83?0xff682b:0xfff4c0);
  tip.scale.setScalar(clamp(tip.position.distanceTo(camera.position)*.082,.65,1.46));
  a.brass.rotation.z=CALM?0:t*.9;
}
const handCamera={position:new THREE.Vector3(),target:new THREE.Vector3(),forward:new THREE.Vector3(),
  released:-10,pitch:0,thread:false};
onMatchCast=()=>{
  if(mode==='postcard')return;
  const h=handCamera;
  h.released=clock;h.pitch=IN.pitch;
  h.thread=stitchAim.frame?.contact==='string';
  if(sayLast==='lit'){
    sayT=sayGap=0;sayLast='';$('say').classList.remove('on');$('say').textContent='';
  }
};
function afterThrow(){
  const h=handCamera;
  if(clock<h.released || P.match>0 || mode!=='play' || P.fade>0 || P.state!=='ground') h.released=-10;
  const t=clock-h.released;
  if(t>3||h.pitch<=.35||CALM)return;
  // Settle on the falling parcel. Manual camera input takes over immediately.
  const target=h.thread?.083:.205;
  CAM.pitch=lerp(h.pitch,target,ss(h.thread?.8:.61,h.thread?2.87:1.72,t));
}
/* Move the view over Tuck's shoulder on a high lob. The ordinary orbit
   rests on the ground at those angles and otherwise hides the string.
   Sweep the offset ray so a wall can always push the view back in. */
function frameThrow(dt,x,y,z,tx,ty,tz){
  const a=stitchAim;
  const highLook=mode==='play'?ss(.218,.64,CAM.pitch)*(1-(CAM.cliff||0)*.94):0;
  const follow=mode==='play'?1-ss(.16,.71,clock-handCamera.released):0;
  a.weight=damp(a.weight,wantsAim()?1:Math.max(highLook,follow),CALM?30:9,dt);
  if(a.weight<.001){a.weight=0;return;}
  const u=a.weight,sp=Math.sin(CAM.pitch);
  const sy=Math.sin(CAM.yaw),cy=Math.cos(CAM.yaw);
  const {position,target,forward}=handCamera;
  const side=clamp(camera.aspect*.95,.57,1.13),up=ss(.04,1.09,CAM.pitch);
  const back=lerp(4.18,1.51,up);
  const hx=P.x,hy=P.y+1.43,hz=P.z;
  const px=hx+sy*back+cy*side,py=hy+lerp(.84,-.16,up)-Math.min(0,sp)*2.15,pz=hz+cy*back-sy*side;
  position.set(lerp(x,px,u),lerp(y,py,u),lerp(z,pz,u));
  const g=Math.max(groundAt(position.x,position.z)+.32,.24);
  position.y=Math.max(g,position.y);
  const ox=position.x-hx,oy=position.y-hy,oz=position.z-hz,range=Math.max(.02,Math.hypot(ox,oy,oz));
  const hit=rayHit(hx,hy,hz,ox/range,oy/range,oz/range,range+.24);
  if(hit<range+.24){
    const safe=Math.max(.08,hit-.21)/range;
    position.set(hx+ox*safe,hy+oy*safe,hz+oz*safe);
    if(hit<1.1)TK.root.visible=false;
  }
  camera.position.copy(position);
  const angle=clamp(CAM.pitch,-.54,1.07);
  const reach=Math.cos(angle)*6.7;
  forward.set(hx-sy*reach,hy+Math.sin(angle)*6.7,hz-cy*reach);
  target.set(tx,ty,tz).lerp(forward,u);
  camera.lookAt(target);
}
