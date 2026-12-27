/* Plate IV. The same chord solve, masks, cranks and swinging jaw,
   with a shorter closed guide and an independent winding key. */
function folioRail(){
 const k=.054,knots=[];
 for(let i=0;i<16;i++){
    const a=Math.PI*.5-i*TAU/16;
    const x=Math.cos(a),z=Math.sin(a);
    knots.push([x*3.806/k,(1.631-.647*z-.227*Math.sin(2*a+.863)+.308*x)/k,z*2.187/k]);
 }
 return {k,route:measureLine(knots,48)};
}
function folioCloud(S,x,y,z,k){
 S.at(x,y,z);
 for(const [cx,cy,cz,r] of [[-.729,0,0,.54],[.718,-.031,0,.48],[0,.223,-.013,.687],[.253,.021,.11,.744]]){
    S.jewel(cx*k,cy*k,cz*k,r*k,r*k*.736,r*k*.747,0xfff2d6,8,4);
 }
 S.reset();
}
function folioTrain(v){
 const ground=folioLayer(v,0,0,0,.021),S=new CrewClay();
 // From the roof, the open arch of the station frames the train
 // climbing the far side of the loop.
 for(let i=0;i<3;i++){
    const x=(i-1)*1.746;
    S.at(x,0,0);
    folioBank(S,folioOval(i===1?.918:.679,i===1?.756:.586,5.732*i),.019,i===1?.563:.321,0x729686);
    S.at(x-.221,i===1?.536:.308,-.056,.427);
    if(i===1)folioHouse(S,.817,0xffdd8c,0xad1e1b,1.181);
    else{
       folioTree(S,.744,i===2?0xdd441d:0xde811d,true);
       S.at(x+.193,.319,.054,.26);
       folioTree(S,.579,0x107764);
    }
 }
 for(const side of [-1,1])folioBridge(S,{x:side*.423,y:.627,z:0},{x:side*1.597,y:.563,z:0},.287,true);
 {
    S.at(.527,.531,0);
    S.box(0,.454,0,.246,.949,.244,folioBlue);
    S.lathe([[.827,.18],[.961,.18],[1.283,.239],[1.358,.221],[1.411,.138],[1.558,.016]],9,
       (i,k)=>k===2?crewGold:folioRed);
 }
 const {k,route}=folioRail();
 for(let i=0;i<87;i++){
    const p=linePoint(route.length*i/87,{},route),q=linePoint(route.length*(i+.568)/87,{},route);
    S.reset().rod([p.x*k,.074,p.z*k],[q.x*k,.074,q.z*k],.019,.019,crewGold,4);
 }
 for(let i=0;i<13;i++){
    const a=i*TAU/13+.178;
    folioCloud(S,Math.cos(a)*4.452,.183,Math.sin(a)*2.673,.253+.109*Math.cos(a*4));
 }
 folioSculpt(v,S,ground);
 folioPennon(v,ground,.522,2.033,0,.726,folioRed);
 const glider=folioLayer(v,0,0,0,.208);
 const fleet=new THREE.Group();fleet.scale.setScalar(k);glider.add(fleet);
 const paint=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,specular:0x322523,shininess:19});
 const head=vermFace(fleet,paint);
 const cars=vermRoll(fleet,paint),bed=lineSkeleton();
 const plume=vermCut(fleet,paint,vermFluke);
 const trail=new CrewClay();
 for(let j=0;j<6;j++)trail.jewel(-1.783*j,-3.586-.17*Math.sin(j*.859),0,1.992-j*.136,
    2.248-j*.117,2.281-j*.065,j%2?folioRed:crewGold,6,4);
 const tail=folioSculpt(v,trail,fleet);
 v.play.push(t=>{
    const d=20.46*t-57.18;
    linePose(bed,d,route);cars(bed,t,d);
    head.pose(bed.joints[9],t);
    vermPlace(tail,bed.joints[0]);
    const behind=linePoint(bed.joints[0].s-8.635,{},route);
    lineBasis(behind,behind.tx,behind.ty,behind.tz,.364*Math.sin(3.122*t));
    vermPlace(plume,behind);
 });
 // The two signal balloons bob above the rails.
 for(let i=0;i<2;i++){
    const B=new CrewClay(),x=i?3.981:-3.707,z=i?-2.633:-2.716;
    B.lathe([[-.512,.169],[-.346,.314],[.022,.439],[.248,.382],[.441,.175],[.506,.059]],16,
       n=>n%2?folioCream:i?0xcf371a:0x12565c,0,.089);
    B.box(0,-.762,0,.232,.191,.24,folioOak,crewGold);
    for(const side of [-1,1])B.rod([side*.134,-.717,0],[side*.203,-.391,0],.014,.014,crewBronze,4);
    const balloon=folioSculpt(v,B,glider);
    v.play.push(t=>{
       balloon.position.set(x,2.93+.285*i+.122*Math.sin(1.262*t+i),z);
       balloon.rotation.z=.123*Math.sin(t*1.031+i);
    });
 }
}
