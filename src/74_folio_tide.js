/* Plate V. The four bells and Ravel. Sample the actual manta wing
   rig and wind streamers at the atlas clock, independent of any fight. */
function folioHarbour(S,which){
 if(which===0){
    S.lathe([[0,.266],[.072,.286],[.1,.198],[.619,.136],[.703,.189],[.752,.159],[.866,.091],[.974,0]],10,
       (i,j)=>j===1?crewOld:j===5?crewGold:j===3?0xffe8aa:folioRed);
    S.hoop([0,.619,0],[0,1,0],.188,.023,folioBlue,12);
 }else if(which===1){
    S.lathe([[.01,.338],[.351,.271],[.548,.077],[.791,.022]],7,
       i=>[0x38a4ad,0x78ecda,0xaffcce,crewGold][i%4]);
    S.hoop([0,.471,0],[.711,.511,-.122],.387,.023,crewGold,22);
    S.hoop([0,.471,0],[-.615,.811,.14],.359,.02,crewOld,21);
 }else if(which===2){
    for(let j=0;j<6;j++){
       const x=(j-2.5)*.119,h=.523+.273*Math.cos(1.381*j);
       S.rod([x,0,0],[x,h,0],.064,.063,j%2?0x675084:crewGold,8);
       S.rod([x,h,0],[x,h+.081,0],.076,.071,crewOld,7);
    }
 }else{
    S.rod([0,0,0],[0,.656,0],.081,.067,folioBlue,8);
    S.hoop([0,.791,0],[0,0,1],.386,.051,crewGold,32,4,.431,TAU-.387);
    S.jewel(0,.816,0,.119,.211,.121,0x6bfff9,6,2);
 }
}
function folioTide(v){
 const ground=folioLayer(v,0,0,0,.013),S=new CrewClay();
 for(const p of SEA_STOPS){
    const x=p.x*.01103,z=p.z*.00608,k=p.aspect,h=.163+p.h*.008;
    S.at(x,0,z);
    folioBank(S,folioOval(.792,.63,k),.018,h,p.ink,0xc78f5d,true);
    S.at(x,h,z,.17);
    folioHarbour(S,k);
    for(let j=0;j<3;j++){
       S.at(x+(j===2?.445:-.451),h-.015,z+(j%2?-.149:.198),j);
       folioTree(S,j===1?.398:.234,j===2?0xec8926:folioPine,j===0);
    }
 }
 // Elliptic frames distinguish this sea route from the straight ink
 // rules of the navigation chart.
 for(let j=0;j<3;j++){
    S.reset();
    for(let i=0;i<111;i++){
       const f=k=>[(1.461+j*.476)*Math.cos(k*TAU/111),.062,(.732+j*.287)*Math.sin(k*TAU/111)];
       if(i%7)S.rod(f(i),f(i+.761),.012,.014,j===2?0x93f2d7:crewFoil,4,false);
    }
 }
 folioSculpt(v,S,ground);
 const drop=folioLayer(v,0,0,0,.23),animal=new THREE.Group();
 drop.add(animal);animal.scale.setScalar(.101);
 const mat=new THREE.MeshPhongMaterial({side:THREE.DoubleSide,vertexColors:true,specular:0x42535e,shininess:23});
 const map=starChart(animal,mat),face=mantaFace(animal,mat),stream=mantaTails(animal,mat,map.wings);
 const skiff=folioFleet(v,ground,-1.689,1.818,.119,.707,true);
 const dawn=v.data?.lit?.821:.07;
 const r={beat:0};
 v.play.push(t=>{
    const a=t*1.887;
    r.beat=a;
    animal.position.set(.259*Math.sin(t*.811),1.905+.234*Math.sin(a-1.591),-.199+.251*Math.cos(t));
    animal.rotation.set(.047+.097*Math.cos(a),.311+.237*Math.sin(.645*t),.096*Math.sin(.85*t),'YXZ');
    map.pose(r,dawn);face(t,r,dawn,ss(.92,1,Math.sin(1.171*t)),0);
    stream(r,t,dawn);
    skiff.position.x=-1.769+.631*Math.cos(t*.774);
    skiff.rotation.z=.105*Math.cos(2.236*t);
    skiff.rotation.y=-.356+.199*Math.cos(.621*t);
 });
}
