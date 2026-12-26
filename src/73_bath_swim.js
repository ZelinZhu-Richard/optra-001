/* One paper tetra, a Guineafowl and an inkcap. A single instanced
   drawing for each species, with unique wags and echo envelopes. */
function tinselFry(index){
 const S=new Sheet(false),skirt=index===2;
 const [coat,wing,edge,silver,iris]=[
    [0xef651a,0xcd2826,0xffca42,0xfff3bf,0x301823],
    [0x187184,0x045c78,0x3affd7,0x97ebd1,0x0a373d],
    [0x8047ac,0x542896,0xff6fbe,0xffcbda,0x240a3c]
 ][index];
 const chin=[0,-.176,.046],head=[0,.023,.568],crest=[0,skirt?.32:.224,.099],end=[0,.011,-.422];
 const flare=pearlPaint(edge,.74);
 S.tri(crest,[0,skirt?.6:.283,-.307],[0,.068,-.316],flare);
 S.tri(crest,[0,.1,-.269],end,wing);
 S.tri(chin,[0,-.341,-.354],[0,-.031,-.249],coat);
 for(const side of [-1,1]){
    const face=[side*.119,0,.122];
    const over=[side*.065,.211,-.026];
    const fin=[side*.342,-.066,-.242];
    const top=[side*.059,.027,-.191];
    S.tri(head,face,crest,coat).tri(head,chin,face,silver);
    S.tri(face,chin,end,silver).tri(face,over,crest,flare);
    S.tri(face,over,top,coat).tri(top,over,end,wing);
    S.tri(top,end,face,flare);
    S.tri(face,fin,top,edge).tri(face,[side*.082,-.032,-.122],fin,wing);
    S.tri(end,[0,.059,-.308],[side*.03,.221,-.778],edge);
    S.tri(end,[0,-.041,-.282],[side*.021,-.199,-.761],wing);
    S.tri(end,[side*.03,.221,-.778],[side*.021,-.199,-.761],flare);
    S.tri([side*.105,.066,.187],[side*.085,.063,.316],[side*.101,-.026,.218],iris);
 }
 return S;
}
function drawShoals(s){
 const material=saltPaint(s,{bend:`
   float h=instanceColor.x;
   float clock=instanceColor.y*6.283+uTime*(5.1+instanceColor.z*2.76);
   float fin=smoothstep(.33,1.,.34-local.z);
   local.x+=fin*.239*sin(clock+local.z*3.87)*(1.+h);
   local.y+=smoothstep(.11,.32,abs(local.x))*.124*cos(clock*1.43);
   vTint.rgb=mix(vTint.rgb,vec3(.47,1.,.936),h*.8);
   vTint.a=clamp(.78*vTint.a+h,0.,1.);
 `});
 const counts=[0,0,0];
 for(const h of fryHomes)counts[h[3]]+=h[4];
 s.swimmers=counts.map((n,j)=>{
    const m=new THREE.InstancedMesh(wetGeometry(tinselFry(j)),material,n);
    m.setColorAt(0,new THREE.Color(0,0,0));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled=false;s.live.add(m);return m;
 });
 s.fishModel=new THREE.Object3D();
 s.fishHue=new THREE.Color();
}
function paintFry(s,d){
 const a=s.fishModel,eye=s.lens.position;
 const t=sat((d.q.tick-d.fry.last)*.25);
 const lists=s.swimmers;
 for(const m of lists)m.count=0;
 for(const g of d.fry.shoals){
    if((g.x-eye.x)**2+(g.y-eye.y)**2+(g.z-eye.z)**2>15129)continue;
    const m=lists[g.ink];
    for(const f of g.fish){
       const x=lerp(f.x0,f.x,t),y=lerp(f.y0,f.y,t),z=lerp(f.z0,f.z,t);
       const dist=(x-eye.x)**2+(y-eye.y)**2+(z-eye.z)**2;
       if(dist>9801||dist<.53)continue;
       a.position.set(x,y,z);
       const pitch=-Math.atan2(f.vy,Math.max(.04,Math.hypot(f.vx,f.vz)));
       a.rotation.set(pitch,Math.atan2(f.vx,f.vz),pitch*.49,'YXZ');
       a.scale.setScalar(f.size*(1-ss(7225,9801,dist))*ss(.53,3,dist));
       a.updateMatrix();
       m.setMatrixAt(m.count,a.matrix);
       m.setColorAt(m.count++,s.fishHue.setRGB(f.hear,f.mark/TAU,f.size));
    }
 }
 for(const m of lists){
    m.visible=m.count>0;
    m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
 }
}
