/* A ring travels out from the wings on a beat. The small envelope and
   the gold trail to the tail are fixed to material points on the paper. */
const signalSwifts=(()=>{
 const group=new THREE.Group();scene.add(group);group.visible=false;
 const shine=lostFlocks.map(q=>gleam(q.ink,40,.51,group));
 const tail=new THREE.Group();group.add(tail);
 const sheet=new Sheet(false).at(0,0,0),gold=0xffb82c,ink=0xc1321f,white=0xfff8db;
 sheet.ring(36,2.32,.012,2.32,.063,ink).disc(36,2.32,.068,gold)
    .disc(36,2.171,.073,ink).disc(36,2.029,.079,gold).disc(36,1.869,.081,ink);
 const point=(a,r)=>[Math.cos(a)*r,.085,Math.sin(a)*r];
 for(let i=0;i<12;i++){
    const h=i*TAU/12;
    sheet.tri(point(h,1.81),point(h+.113,1.42),point(h-.145,1.26),i%2?white:gold);
 }
 sheet.disc(8,.94,.088,white);
 model(sheet,{crease:.26,extra:'glow+=c*.28;'},tail);
 const letter=new Sheet(false);
 letter.box(0,0,0,1.49,.946,.1,white,0xffbc6c);
 for(const s of [-1,1]){
    letter.tri([-.734,.46,s*.058],[.734,.46,s*.058],[0,-.144,s*.094],0xffdd9e);
    letter.tri([-.689,.463,s*.067],[.69,.47,s*.067],[0,-.089,s*.1],white);
    letter.at(0,-.03,.102*s,0,s*Math.PI/2);
    letter.ring(9,.193,.012,.17,.059,ink,0xad201b).disc(9,.171,.06,ink);letter.at(0,0,0);
 }
 const letterArt=model(letter,{crease:.21,extra:'glow+=c*.68;'},group);
 const beacon=gleam(0xffaf31,9,.88,tail);beacon.position.y=1.57;
 const arrows=new Sheet(false);
 const bend=[-.72,0,0],centre=[-.36,0,0];
 for(const s of [-1,1]){
    arrows.tri(bend,[.41,0,s*.56],centre,gold);
    arrows.tri(centre,[.41,0,s*.56],[.52,0,s*.43],white);
 }
 const path=flock(arrows,15,{shadow:false,extra:'glow+=c*.73;'});
 path.visible=false;
 const pulse=[];
 const ring=new THREE.RingGeometry(.972,1,72);ring.rotateX(-Math.PI*.5);
 for(const p of [paperBird.byName.port2,paperBird.byName.starboard2]){
    const wave=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color:0xffdc8f,transparent:true,depthWrite:false,
      side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
    group.add(wave);pulse.push({p,wave});
 }
 const rot=new THREE.Quaternion(),basis=new THREE.Matrix4(),x=new THREE.Vector3(),y=x.clone(),z=x.clone();
 const align=p=>rot.setFromRotationMatrix(basis.makeBasis(x.set(p.ax,p.ay,p.az),y.set(p.nx,p.ny,p.nz),z.set(p.vx,p.vy,p.vz)));
 return function(b){
    const active=b&&!b.relay&&b.age>=riseSpan&&!b.answer&&!returnPost.quiet&&!returnPost.read;
    path.visible=false;group.visible=!!active;
    if(!active)return;
    const gathered=returnPost.mask===7;
    for(const k of b.leads){
       const g=shine[k.flock.index],hot=k.dist<=wingCall;
       g.visible=!swiftWon(k.flock);
       if(!g.visible)continue;
       const flash=CALM?1:1+.112*Math.cos(b.age*4.67);
       g.scale.setScalar((hot?94:63)*flash);g.position.set(k.x,k.y,k.z);
       g.material.opacity=(hot?.93:.447)*flash;
    }
    for(const {p,wave} of pulse){
       wave.visible=b.burst>0&&!CALM;
       if(wave.visible){
          const t=1-b.burst;
          wave.material.opacity=.49*Math.sin(Math.PI*t);
          wave.position.copy(midSheet(p,.5,.463));wave.quaternion.copy(align(p));
          wave.scale.set(32+t*wingCall,1,13+t*wingCall);
       }
    }
    tail.visible=letterArt.visible=gathered&&b.walk;
    if(!tail.visible)return;
    const q=tailSign(),p=paperBird.byName.pier;
    tail.position.copy(q);tail.quaternion.copy(align(p));
    const h=1.48+(CALM?0:.173*Math.sin(3.96*b.age));
    letterArt.position.set(q.x,q.y+h,q.z);letterArt.quaternion.copy(camera.quaternion);
    letterArt.rotateZ(-.13);
    let j=0;
    path.visible=true;
    for(const page of [paperBird.byName.fan,paperBird.byName.heel,p]){
       align(page);
       for(let i=0;i<5;i++){
          const t=(i+.5)*.2;
          if(page===p&&t<.56)continue;
          const pt=midSheet(page,t,.109);
          const size=CALM?1:.926+.193*Math.sin(t*5.38+b.age*5.189);
          setInst(path,j++,pt.x,pt.y,pt.z,rot,size);
       }
    }
    path.count=j;path.instanceMatrix.needsUpdate=true;
 };
})();
