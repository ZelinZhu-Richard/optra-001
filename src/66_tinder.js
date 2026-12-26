/* A match is carried in the right palm. The wrist moves every frame, faster
   than terrain fire. Attach its stem and flame to the posed hand together. */
const struckMatch=(()=>{
 const group=new THREE.Group(),grip=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 const shaft=new Sheet(false);
 shaft.box(0,.079,0,.024,.319,.024,0x9c491b,0xffd385)
      .box(0,.061,-.011,.019,.276,.004,0xf6c074)
      .box(0,.227,0,.029,.043,.029,0x581d29)
      .box(0,.264,0,.057,.068,.057,0xcc2a1e,0xffda51);
 const wood=new THREE.Mesh(sheetGeo(shaft),paper({crease:.14}));
 const flame=new THREE.Group();
 const leaves=[
   [0xf03815,.105,.315,0],[0xff8b16,.083,.245,.009],
   [0xffdf4d,.057,.181,.022],[0xfff5cc,.033,.109,.031]
 ].map(([color,r,h,z],i)=>{
    const g=new THREE.BufferGeometry(),a=new THREE.BufferAttribute(new Float32Array(12),3);
    g.setAttribute('position',a);g.setIndex([0,1,2,2,3,0]);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,depthWrite:true}));
    m.frustumCulled=false;m.position.z=z;flame.add(m);return {a,r,h,z,i};
 });
 const glow=gleam(0xff8521,.94,.68,flame);
 glow.position.y=.076;
 const flecks=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({color:0xffda76}),7);
 flecks.frustumCulled=false;flame.add(flecks);
 const spark=new THREE.Object3D(),from=new THREE.Vector3(),axis=new THREE.Vector3();
 group.add(wood,flame);group.visible=false;scene.add(group);
 function draw(t){
   group.visible=!!(P.match>0&&TK.root.visible&&mode!=='route'&&mode!=='title'&&!duel);
   if(!group.visible)return;
   const hand=TK.j.eR.localToWorld(grip.set(0,-.255,0));
   axis.set(-.49*Math.sin(P.yaw),1,-.49*Math.cos(P.yaw)).normalize();
   wood.position.copy(hand);wood.quaternion.setFromUnitVectors(up,axis);
   flame.position.copy(hand).addScaledVector(axis,.284);
   from.copy(camera.position).sub(flame.position);
   const angle=Math.atan2(from.x,from.z),wt=CALM?1:t;
   flame.rotation.y=angle;
   const cross=clamp((SKY.dx*Math.cos(angle)-SKY.dz*Math.sin(angle))*SKY.u*.04,-.447,.447);
   const size=ss(0,.21,P.match),flutter=.93+.118*Math.sin(wt*15)+.045*Math.sin(wt*43);
   flame.scale.setScalar(size);glow.material.opacity=.739*flutter;
   for(const {a,r,h,i} of leaves){
     const lean=(cross+Math.sin(wt*12+i*.36)*.093)*h;
     const y=h*.34,shake=.782+Math.sin(wt*24+i)*.067;
     a.setXYZ(0,0,-.012,0);a.setXYZ(1,r*shake+lean*.22,y,0);
     a.setXYZ(2,lean,h*flutter,0);a.setXYZ(3,-r*shake+lean*.22,y*.812,0);
     a.needsUpdate=true;
   }
   flecks.visible=!CALM;
   for(let i=0;i<7;i++){
     const a=(wt*(1.4+i*.108)+i*.316)%1;
     spark.position.set(cross*a*.364+Math.sin(i*17+wt*3)*(.042+.087*a),.06+a*.44,Math.cos(21*i)*.05);
     spark.rotation.z=-.57*a;const r=.012*Math.sin(a*Math.PI);spark.scale.set(r,r*1.9,r);
     spark.updateMatrix();flecks.setMatrixAt(i,spark.matrix);
   }
   flecks.instanceMatrix.needsUpdate=true;
 }
 return {draw,hide(){group.visible=false;}};
})();
