/* Plate III is a clockwork scale model, driven by the same 8-leg
   solver as the chase. A counter-rotating plate removes the broad orbit
   without flattening the pitch, roll, knees or stride of the machine. */
function folioOctavo(v){
 const layer=folioLayer(v,-.465,.067,-.296,.054),axis=new THREE.Group();
 layer.add(axis);axis.scale.setScalar(.108);
 const b=crewArchiveModel({sc:axis},true,v.stock);
 b.root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});
 const legs=Array.from({length:8},()=>({})),w={t:0,legs,pose:{}};
 const q={archive:w},eye={x:0,z:0},hero={y:-2};
 // Luminous rings appear under the individual planted stamp feet.
 const S=new CrewClay();
 S.hoop([0,0,0],[0,1,0],2.4,.119,0x96fbeb,18,3,.09,4.54);
 S.hoop([0,0,0],[0,1,0],2.01,.096,crewFoil,16,3,3.17,TAU);
 const wash=folioSculpt(v,S,b.root,false);
 const rings=legs.map((_,i)=>{
    if(!i)return wash;
    const c=wash.clone();b.root.add(c);return c;
 });
 v.play.push(t=>{
    const clock=w.t=124*t+632,m=crewArchivePose(clock,0,0,1,w.pose);
    b.root.position.set(-m.x,0,-m.z);
    axis.rotation.y=Math.PI+.617+.174*Math.sin(.478*t)-m.yaw;
    for(let i=0;i<8;i++){
       const l=crewArchiveStride(m,clock,i,0,legs[i]),ring=rings[i];
       ring.position.set(l.foot.x,.232,l.foot.z);
       ring.rotation.y=i*.971-3*l.phase;
       ring.scale.setScalar(.632+.842*l.phase);ring.visible=l.phase<.58;
    }
    crewArchiveDraw(null,q,b,220,hero,eye);
 });
 folioAster(v);
 if(v.data?.birthday)folioCards(v);
 const flag=folioLayer(v,0,0,0,.21);
 // A miniature telescope above the jetty at First Ferry.
 const F=new CrewClay();
 F.at(-3.693,0,1.613);folioBank(F,folioOval(.761,.684,.981),.02,.457,0xd2833c,0x903525,true);
 F.rod([0,.418,0],[0,1.26,0],.054,.054,crewBronze);
 F.rod([-.121,1.173,.04],[.423,1.491,-.137],.079,.145,crewGold,8);
 F.rod([.425,1.493,-.138],[.45,1.506,-.141],.139,.134,folioBlue);
 for(let i=0;i<3;i++)F.rod([.229*Math.cos(i*2.094),.437,.229*Math.sin(i*2.094)],[0,1.103,0],.041,.043,0x804140,5);
 folioSculpt(v,F,flag);
 folioPennon(v,flag,-4.173,.423,1.758,1.528,folioRed);
 folioFleet(v,flag,-3.011,2.34,.124,.777);
 folioPlane(v,flag,.293,t=>{
    const a=t*.674;
    return [3.776*Math.cos(a),1.833+.871*Math.cos(a*2),1.72*Math.sin(a)];
 });
}
function folioAster(v){
 const shelf=folioLayer(v,3.287,.089,1.297,.215);
 const a=crewBody(-20,0,0,0,0,.524,3.3,7);
 Object.assign(a,{kind:'aster',guide:true,friend:true,loose:15,pose:'rest',
   age:0,open:0,angry:0,tint:0,plan:null,phase:'rest',look:0,climb:null,ground:true,vz:-8,
   track:{legs:[{},{},{},{}],k:1,blend:1,pace:1,tilt:0,roll:-.054}});
 const r=crewEnemyRig('aster');
 // Never transfer ownership of the cached city skeleton's geometry.
 r.mesh.geometry=r.mesh.geometry.clone();r.mesh.material.dispose();r.mesh.material=v.stock;
 shelf.add(r.mesh);shelf.rotation.y=2.287;r.mesh.scale.setScalar(.267);
 v.play.push(t=>{
    const phase=t*1.543;
    a.stride=phase*Math.PI;a.track.phase=phase%1;
    a.track.heave=.061+.158*Math.cos((phase-.684)*TAU);
    shelf.position.z=1.538+.173*Math.sin(.79*t);
    shelf.position.x=3.267+.259*Math.cos(.743*t);
    for(let i=0;i<4;i++){
       const k=(phase+[0,.159,.538,.667][i])%1;
       const swing=Math.max(0,(k-.375)/.625),lift=Math.sin(swing*Math.PI)**2;
       const z=k<.375?lerp(-.833,.833,k/.375):.833*Math.cos(swing*Math.PI);
       Object.assign(a.track.legs[i],{x:(i%2?1:-1)*.46,y:lift*.652,z:(i<2?-1.128:1.052)+z,phase:k,lift});
    }
    crewEnemyPose(r,a,t);
 });
}


function folioCards(v){
 const b=folioLayer(v,0,0,0,.322),S=new CrewClay();
 S.box(0,0,0,.179,.128,.009,folioCream);
 S.tri([-.089,.064,.007],[0,-.011,.008],[.089,.064,.007],0xffca77);
 S.rod([0,-.009,.013],[0,-.009,.021],.024,.024,folioRed,8);
 const stamps=new THREE.InstancedMesh(crewClothGeometry(S,null),v.stock,57);
 stamps.frustumCulled=false;b.add(stamps);
 const pose=new THREE.Object3D();
 v.play.push(t=>{
    for(let i=0;i<57;i++){
       const u=(i/57+t*.073)%1,k=u*TAU*1.85+t*.153;
       const w=2.036+u*1.598;
       pose.position.set(w*Math.cos(k)-.132,.36+u*3.287,.65*w*Math.sin(k));
       pose.rotation.set(-.28+.296*Math.sin(t*3.711+i),.47*Math.sin(k+.23),Math.sin(i+t*1.66)*.73);
       pose.scale.setScalar(.08+.92*ss(0,.126,u)*ss(1,.834,u));
       pose.updateMatrix();stamps.setMatrixAt(i,pose.matrix);
    }
    stamps.instanceMatrix.needsUpdate=true;
 });
}
