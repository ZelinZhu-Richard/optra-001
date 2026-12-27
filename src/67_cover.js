/* Tuck wears a pleated coat and a wax-sealed satchel, readable even in silhouette. */
{
 const J=TK.j,S=new Sheet(false).at(0,0,0);
 // Hair leaves the entire front of the face clear for the close-up.
 S.at(0,0,.078).ring(9,.146,.044,.14,.174,0x613826,0x382532,.11);
 for(const side of [-1,1]){
   S.at(side*.117,.089,-.03).lump(.034,1,30,0xf6af82);
   S.at(side*.082,.072,-.111,side*-.32).box(0,0,0,.049,.015,.008,0xed8159);
   S.at(side*.053,.114,-.14).box(0,0,0,.008,.01,.004,0xfffdfa);
   S.at(side*.138,.13,-.048,0,0,side*.11).box(0,0,0,.043,.086,.08,0x482829);
 }
 J.hat.position.y=.188;
 const pin=new Sheet(false).at(-.181,.026,-.159,0,-Math.PI/2);
 pin.ring(8,.046,0,.04,.012,0xffc663,0xcb7d29).disc(8,.036,.014,0xffc553);
 pin.tri([-.021,.018,-.008],[.024,.018,.019],[.004,.018,-.025],0x803613);
 model(pin,{crease:.12},J.hat);
 for(let i=-4;i<=4;i++){
    const a=i*.4;
    S.at(Math.sin(a)*.13,.09,Math.cos(a)*.139,a,0,.18).tri([-.07,.08,.037],[.074,.076,.038],[-.036,-.054-hash2(i,4)*.06,.04],i%2?0x352530:0x59302a);
 }
 model(S,{crease:.19},J.head);
 const scarfRoll=new Sheet(false).at(0,0,0);
 scarfRoll.ring(10,.273,.375,.194,.54,0xc1241b,0xed4021,.06).disc(10,.193,.54,0xcc261b);
 scarfRoll.ring(10,.27,.37,.27,.415,0xf73d22,0xd4211e,.07);
 for(let i=0;i<3;i++)scarfRoll.at(0,.30-i*.102,-.189+i*.012).lump(.028,1,125,0xedaa45);
 model(scarfRoll,{crease:.16},J.torso);
 const bag=new Sheet(false).at(0,0,0,0,0,.09);
 bag.box(0,0,.015,.515,.364,.115,0xb3834a,0x825330).box(0,.007,.076,.491,.332,.028,0xffedb6);
 bag.tri([-.242,.17,.095],[.242,.17,.095],[0,-.047,.098],0xfff7d8);
 bag.at(0,-.026,.102,0,Math.PI/2).ring(9,.067,0,.059,.032,0xd53217,0xc53c19).disc(9,.059,.032,0xb81d16);
 model(bag,{crease:.44},J.bag);
 for(const i of ['L','R']){
  const b=new Sheet(false).at(0,-.32,-.04);
  b.box(0,.062,.038,.146,.144,.145,0xa83a1f).box(0,-.018,0,.155,.096,.26,0xd8502a).box(0,-.079,0,.161,.034,.26,0x552823);
  b.box(0,.153,.038,.169,.073,.167,0xe2622e);
  model(b,{crease:.32},J['k'+i]);
 }
}
// Capture the clothes and hair before the courier picks up a letter
// or a reel. A new paper figure can reuse this pattern at any time.
TK.pieces=new Set();
TK.body.traverse(o=>{if(o.isMesh)TK.pieces.add(o);});
const coverStage=new THREE.Group();scene.add(coverStage);
const titleEye=new THREE.Vector3(-164,80,270);
const coverRig=new THREE.Group();coverStage.add(coverRig);
const coverWind=new THREE.Mesh(new THREE.PlaneGeometry(1,1,24,1),ribbonMat());
coverWind.frustumCulled=false;coverStage.add(coverWind);
const titleDust=(()=>{
 const S=new Sheet(false).at(0,0,0);S.tri([0,.17,0],[.54,0,.22],[0,0,.4],0xffdf82).tri([0,.17,0],[0,0,.4],[-.55,.04,.09],0xffe7c2);
 return flock(S,54,{shadow:false});
})();
{
 const R=rng(309),S=new Sheet(false).at(0,0,0);
 const n=21,B=[];
 for(let i=0;i<n;i++){
   const a=i/n*TAU, r=1.68+R()*.53;
   B.push([Math.cos(a)*r*(a<Math.PI/2?2.3:1.46),R()*.14-.09,Math.sin(a)*r+1.16]);
 }
 for(let i=0;i<n;i++){
  const A=B[i],C=B[(i+1)%n];
  S.tri([0,.014,.18],C,A,[0x88813f,0x897843,0x736438,0x7f8141,0x8d8c49][i%5]);
  for(let j=0;j<6;j++){
   const edge=(p,v)=>[p[0]+.03*v,p[1]-.14*v,p[2]-.066*v];
   S.quad(edge(A,j),edge(C,j),edge(C,j+1),edge(A,j+1),[0x9a6a36,0x664735,0x574537,0x493433,0x3b393b,0x3b393b][j]);
  }
 }
 for(let i=0;i<53;i++){
   const x=R()*7-3.2,z=R()*3-.25;
   if(Math.hypot(x,z)<.6||x<-.6&&z<.8)continue;
   S.at(x,-.06,z,R()*6,.15).lump(.1+R()*.42,.4+R()*.41,i,R()<.5?0x616347:0x75543d,0x39343a);
 }
 const stalks=new Sheet(false);
 for(let i=0;i<1560;i++){
  const x=R()*6.1-2.5,z=R()*2.8-.4;
  if(Math.hypot(x,z)<.38||Math.hypot(x*.7,z-1.2)>1.81)continue;
  const h=(.09+R()**2*.59)*(.45+ss(.4,1.36,Math.abs(x))*.95);
  const a=R()*TAU;
  if(i%11===0)wildflower(stalks,x,0,z,h+.17,[0xe8401c,0xffd46c,0xfd7144,0xfff4d0][i%4],a*.28-.9);
  else{
   const c=[0xdf922a,0x949535,0xcab043,0x315138,0x426046,0xe8a93b,0xb27a22][i%7];
   stalks.at(x,-.04,z,a,0,.36*R()).tri([-.03,0,0],[0,h*.9,.11],[.04,0,0],c);
  }
 }
 model(S,{crease:.24},coverRig);model(stalks,{crease:.09,wave:'transformed.x+=max(0.,position.y)*(.095+.115*sin(position.z*4.+position.x*3.-uTime*2.7));'},coverRig);
 contact(coverRig,1.36,1.02,.98);
}
const keyLight=new THREE.DirectionalLight(0xffd196,0);keyLight.position.set(-2.5,4,3);scene.add(keyLight);
const coverVector=new THREE.Vector3();
function coverCamera(t){
 const a=camera.aspect,narrow=a<=.9&&innerHeight>=375;
 const phase=CALM?0:t*.095;
 const yaw=-.48+Math.atan((narrow?.04:.31)*.4*a)+Math.sin(phase)*.018;
 camera.position.copy(titleEye);
 camera.fov=narrow?51:43;
 camera.rotation.set(narrow?-.048:-.052+Math.sin(phase*.7)*.005,yaw,0,'YXZ');
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const dep=narrow?8.91:5.216,K=Math.tan(camera.fov*DEG/2),u=(narrow?.349:.488)*dep*K*a;
 const z=-dep,y=-(narrow?.163:.67)*dep*K;
 coverStage.position.copy(camera.position);coverStage.rotation.y=yaw;
 coverRig.position.set(u,y+Math.tan(camera.rotation.x)*dep,z);
 coverRig.getWorldPosition(coverVector);
 P.x=coverVector.x;P.y=coverVector.y;P.z=coverVector.z;P.yaw=yaw+1.892+Math.sin(phase*1.6)*.073;
 P.air.x=-3;P.air.z=1;P.state='ground';
}
function drawCover(t){
 const on=mode==='title';coverStage.visible=on;titleDust.visible=on;scarf.m.visible=!on&&TK.root.visible;
 keyLight.intensity=on?1.45:readingReply()?2.65:.67;groundShadow();
 if(!on)return;
 const k=CALM?0:t;
 const v=coverWind.geometry.attributes.position;
 const a=TK.j.torso.localToWorld(coverVector.set(.03,.475,.144));
 coverStage.worldToLocal(a);
 for(let j=0;j<=24;j++){
  const f=j/24,phase=7.85*f-3.37*k,m=.084+.018*Math.cos(f*8-k),h=f*(.083+.17*Math.sin(phase)+.085*Math.sin(phase*1.61+k*.8))+.083*Math.sin(f*Math.PI);
  for(let q=0;q<2;q++)v.setXYZ(j+q*25,a.x+f*(camera.aspect<.9?1.26:1.58),a.y+h+(1-q*2)*m,a.z+f*.55+Math.sin(7*f-k*3)*f*.27+q*(.05+.1*Math.sin(phase)));
 }
 v.needsUpdate=true;coverWind.geometry.computeVertexNormals();
 for(let i=0;i<54;i++){
   const f=(k*(.025+.04*hash2(i,7))+hash2(i,5))%1;
   coverVector.set(f*22-11,Math.sin(k*.9+i)*.36+hash2(i,3)*8-5,-7-12*hash2(i,15)).applyMatrix4(coverStage.matrixWorld);
   setInst(titleDust,i,coverVector.x,coverVector.y,coverVector.z,Q4.setFromEuler(E3.set(i+k*2.2,i+k*.52,k*.37)),.04+.15*hash2(i,13));
 }
 titleDust.instanceMatrix.needsUpdate=true;
}
