/* The last island and the next one share the horizon. These distant
   paper profiles sit beyond the open sea, out of range of the wings. */
function crewSoundHorizon(v){
 const S=new CrewMason();
 function keep(x,y,z,r,roof){
    S.reset().at(x,y,z);
    S.lathe([[-2,r],[3*r,.79*r],[3.4*r,1.16*r],[3.8*r,1.17*r],[5.32*r,.22*r]],8,
       (k,i)=>i===1?0x9c745c:i===3?crewFoil:roof);
    S.gilt(1.173).rod([0,5.24*r,0],[0,6.438*r,0],.053*r,.039*r,crewGold,5);
    S.stock('cloth').tri([0,6.381*r,0],[-r*.764,6.076*r,r*.648],[0,5.934*r,0],0xc73829);
    S.reset();
 }
 for(const [n,b] of CREW_QUARTERS.entries()){
    const x=1121+b.x,z=b.z;
    S.reset().at(x,-4,z);
    const r=b.w*.631;
    S.lathe([[0,r],[b.y+4,r*.83],[b.y+7,r*.811]],8,(k,i)=>i<2?0x32485e:0xf4c681);
    const roof=CREW_PAINTS[n][2];
    keep(x,b.y,z,n===7?19.1:10.73,roof);
    for(let i=0;i<10;i++){
       const t=i*2.3999,d=r*(.491+.242*hash2(n,i));
       keep(x+Math.cos(t)*d,b.y,z+d*Math.sin(t),2.36+hash2(i,89+n)*3.22,roof);
    }
 }
 const x=-1104,z=-91;
 S.at(x,0,z).lathe([[-4,223,207],[7,200,191],[13,174,175],
    [28,161,146],[35,125,132],[61,101,98],[63,89,97],[85,69,71],
    [93,42,43],[125,34,36],[129,31,30]],19,(i,j)=>j%2?0x36455c:0x6b8562,.341,.187);
 keep(x,127,z,7.421,0xb84636);
 for(let i=0;i<46;i++){
    const t=i*2.179,h=9+13*hash2(i,151),r=83+57*hash2(i,91);
    S.reset().at(x+r*Math.cos(t),r>110?24:59,z+r*Math.sin(t));
    S.lathe([[-3,6],[h,0]],7,0x325766);
 }
 for(let i=0;i<99;i++){
    const t=i*2.399982,r=1163+225*hash2(i,93);
    if(Math.abs(Math.sin(t))<.323)continue;
    const h=51+148*hash2(i,437),w=115+99*hash2(i,787);
    S.reset().at(r*Math.cos(t),0,r*Math.sin(t),t);
    S.lathe([[-3,w],[h*.361,w*.674],[h*.723,w*.269],[h,w*.041]],9,0x274868,t,.287);
 }
 const horizon=crewTownMesh(v,S,'Both shores');
 horizon.castShadow=false;horizon.receiveShadow=false;
}
function crewSoundScene(v){
 const f=v.field,high=v.level>0;
 v.tide={value:f.sea};
 v.windward={value:new THREE.Vector2()};
 v.stone=crewTownMaterial(v);
 crewLagoon(v);
 v.water.scale.set(2.221,2.221,1);
 v.cam.far=1420;v.cam.near=.161;v.cam.updateProjectionMatrix();
 v.sc.fog.near=83;v.sc.fog.far=767;
 v.soundSea={rays:Array(4).fill(null),night:new THREE.Color(0x384772),morning:new THREE.Color(0xa3cfdf),rose:new THREE.Color(0xffbb91)};
 crewSoundHorizon(v);
 for(const city of [false,true]){
    const g=crewSoundBeacon(city,true),m=crewSignalHoop(city);
    m.position.copy(g);m.scale.setScalar(g.r);v.sc.add(m);
 }
 const sectors=new Map();
 for(const b of f.rocks){
    const cell=Math.floor((b.x+145)/290)+Math.floor((b.z+145)/290)*32;
    let S=sectors.get(cell);
    if(!S)sectors.set(cell,S=new CrewMason());
    const close=high&&Math.abs(b.z)<231;
    crewSoundStack(S,f,b,close);
    if(b.kind==='light')crewSoundLantern(S,b);
    if(b.kind==='pipe')crewSoundReeds(S,b,close);
    if(b.kind==='tree')crewSoundTree(S,b,close);
 }
 for(const [k,S] of sectors)crewTownMesh(v,S,'Islands '+k);
 if(f.pleat)crewPleatDraw(v);
}
function crewSoundFigures(v,q){
 const pool=v.soundSea.rays;
 const a=crewLead(q);
 for(const o of q.pod.rays){
    const shown=o.fade>0&&crewAirDistance(a,o)<596;
    let r=pool[o.i];
    if(!shown){
       if(r)r.mesh.visible=false;
       continue;
    }
    if(!r){
       r=pool[o.i]=crewManta(o.i);
       v.sc.add(r.mesh);
    }
    crewRayPose(r,o,q.t*CREW_DT);
    r.mesh.castShadow=false;
    const k=ss(596,462,crewAirDistance(a,o));
    r.show.x*=k;
 }
}
function crewSoundLife(v,q){
 if(v.pleat){crewPleatPose(v,q.clock*CREW_DT);crewPleatLife(v,q);}
 if(q.pod)crewSoundFigures(v,q);
 else for(const r of v.soundSea.rays)if(r)r.mesh.visible=false;
 const a=crewLead(q),p=q.pod||q.pleat.voyage,sky=v.sky,s=v.soundSea;
 const dir=sky.direction.value,night=q.climate.night;
 const rose=ss(181,646,Math.abs(a.x)),heat=ss(-700,700,a.x);
 const t=q.t*CREW_DT;
 sky.tick.value=t;
 v.windward.value.set(q.climate.windX,q.climate.windZ);
 const west=p.departed?-1:1;
 const hill=.241+.181*night+.086*Math.sin(t*.137);
 dir.set(west,hill,-.661-.413*night+.059*Math.sin(t*.183)).normalize();
 v.sun.position.copy(v.sun.target.position).addScaledVector(dir,48);
 v.sun.position.y+=12;
 v.sun.intensity=3.355-1.473*night;
 v.sun.color.setHex(0xffcf93).lerp(v.moonColor,night);
 v.hemi.color.setHex(0xcfeaff);v.hemi.groundColor.setHex(0xf1c6b2).lerp(s.night,night);
 v.hemi.intensity=1.666-.913*night;
 v.key.intensity=1.1-.691*night;
 v.sc.fog.color.copy(s.morning).lerp(s.rose,rose*(.569+.174*heat)).lerp(s.night,night);
 v.sc.fog.far=774-132*night;
}
