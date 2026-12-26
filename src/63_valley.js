/* The windows and meadow */

/* Soft grounding for distant elements beyond the shadow frustum. */
{
 const spots=[...HOMES.map(q=>[q.x,q.z,q.r*4]),...COPSES.map(q=>[q[0],q[2],q[3]*.72]),...PLANTS.map(q=>[q.x,q.z,q.r*2.9])];
 const g=new THREE.PlaneGeometry(1,1,4,4),m=new THREE.MeshBasicMaterial({transparent:true,map:spotTex,color:0x141227,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1});
 const pos=[],uv=[],idx=[];
 for(const [x,z,r] of spots){
  const off=pos.length/3;for(let i=0;i<25;i++){
   const u=(i%5)/4,v=(i/5|0)/4,a=x+(u-.5)*r,b=z+(v-.5)*r;
   pos.push(a,groundAt(a,b)+.067,b);uv.push(u,v);
  }
  for(const k of g.index.array)idx.push(off+k);
 }
 const geom=new THREE.BufferGeometry();
 geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.setIndex(idx);
 scene.add(new THREE.Mesh(geom,m));
}
function wildflower(S,x,y,z,h,color,a){
 S.at(x,y,z,a,0,.22*Math.sin(a*4));
 S.tri([-.024,0,0],[0,h,0],[.024,0,0],0x687033);
 S.tri([0,.29*h,0],[.21*h,.72*h,.05],[.09*h,.32*h,.04],0x9c9c36);
 for(let j=0;j<5;j++){
   const t=j*TAU/5,b=t+.85,r=.17*h;
   S.tri([0,h,0],[Math.cos(t)*r,h+Math.sin(t)*r,r*.51],[Math.cos(b)*r,h+Math.sin(b)*r,r*.49],color);
 }
 S.tri([-.07*h,h,.018],[.06*h,h+.045*h,.016],[.04*h,h-.06*h,.02],0xffb830);
}
{
 const R=rng(500),clusters=Array.from({length:36},()=>new Sheet(false));
 for(let i=0;i<580;i++){
  const x=(R()-.5)*373,z=(R()-.5)*385,idx=cellOf(x,z);
  if(cNY[idx]<.8||cH[idx]<1||waterAt(x,z)>cH[idx]||cMat[idx]===M_CARD)continue;
  const s=clusters[Math.floor((x+240)/80)+6*Math.floor((z+240)/80)],c=[0xf8c94f,0xe4562b,0xfff9e0,0xe87743,0xffefb2][i%5];
  for(let j=0;j<9;j++){const u=x+(R()-.5)*4,v=z+(R()-.5)*4;wildflower(s,u,groundAt(u,v)-.04,v,.28+R()*.37,c,R()*TAU);}
 }
 for(const s of clusters){if(s.p.length){const mesh=model(s,{crease:.06});mesh.castShadow=false;}}
}
const atticSmoke=(()=>{
 const g=new THREE.BufferGeometry(),p=new Float32Array(CHIMNEYS.length*6*3);
 g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffdab4,opacity:.29,map:spotTex,transparent:true,size:4.4,depthWrite:false}));
 m.frustumCulled=false;scene.add(m);
 return t=>{
   const count=CHIMNEYS.length;
   for(let i=0;i<count;i++)for(let k=0;k<6;k++){
    const [x,y,z]=CHIMNEYS[i],a=(t*.125+k/6+hash2(i,5))%1,w=a*a*7;
    const ii=(i*6+k)*3;p[ii]=x+SKY.dx*w+.45*Math.sin(a*8+i);p[ii+1]=y+a*10;p[ii+2]=z+SKY.dz*w;
   }
   m.geometry.attributes.position.needsUpdate=true;
 };
})();
