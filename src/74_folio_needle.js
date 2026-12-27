/* Plate VII. The pilot silhouettes and the broken scissors are the
   actual actors reduced to book scale. Their small bodies share the
   paper varnish, with independent bones so closing a page can never
   dispose a visitor’s sword, bow or a feather in the full-size set. */
function folioMill(v,bank,d){
 const tint=d===1?0x13667b:0x164058;
 const x=3.617*d,z=d>0?-1.64:-.967;
 const group=folioLayer(v,x,0,z,.163,.46*d,bank);
 const h=2.441+(d===1?.451:0);
 const S=new CrewClay();
 S.lathe([[.03,.681,.646,0,0,folioBlue],[.269,.678,.626,0,0,crewGold],
    [.327,.651,.612,0,0,tint],[1.153,.584,.577,0,0,folioCream],
    [h-.362,.368,.381,0,0,folioBlue],[h-.219,.578,.58,0,0,crewGold],
    [h-.112,.527,.527,0,0,folioRed],[h+.107,.489,.489,0,0,folioRed],
    [h+.624,.073,.073,0,0,crewGold],[h+.874,.009,.009]],12,folioCream);
 for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const edge=(y,k)=>[k*Math.sin(a),y,k*Math.cos(a)];
    S.rod(edge(.254,.646),edge(h-.174,.381),.054,.027,tint,5);
    S.rod(edge(.596,.648),edge(1.053,.599),.061,.044,crewGold,5);
    S.line([edge(h-.142,.527),edge(h+.106,.521),edge(h+.644,.061)],.018,crewFoil,4);
 }
 S.rod([0,h-.333,.255],[0,h-.333,.941],.164,.113,folioOak,8);
 folioSculpt(v,S,group);
 const B=new CrewClay();
 for(let i=0;i<4;i++){
    B.at(0,0,0,0,0,TAU*i/4);
    B.box(.017,.688,0,.054,1.372,.077,folioOak);
    B.box(.168,.881,.036,.249,.811,.048,i%2?0xffe7ac:0xffb75c);
    B.box(.156,.681,.068,.282,.066,.023,folioRed);
    B.box(.156,1.216,.068,.282,.091,.023,folioRed);
    B.rod([.043,.412,0],[.287,1.361,0],.021,.018,tint,5);
 }
 B.reset().jewel(0,0,.032,.166,.173,.141,crewGold,8,4);
 const wheel=folioSculpt(v,B,group);
 wheel.position.set(0,h-.331,.813);
 v.play.push(t=>{wheel.rotation.z=d*(t*.591+.243);});
}
function folioNeedleRoof(v){
 const bank=folioLayer(v,0,.032,0,.017);
 const S=new CrewClay(),z=.298;
 S.at(0,0,z);
 S.lathe([[0,2.413,2.423,0,0,folioBlue],[.161,2.552,2.54,0,0,crewGold],
    [.266,2.552,2.54,0,0,folioRed],[.337,2.611,2.611,0,0,0x15465e],
    [.461,2.611,2.611,0,0,crewGold],[.506,2.498,2.498,0,0,0x24767c],
    [.512,.029,.029]],40,folioBlue);
 for(const k of [.726,2.283,2.478])S.hoop([0,.523,0],[0,1,0],k,.027,crewGold,k<1?24:44,4);
 for(let i=0;i<32;i++){
    const a=i*TAU/32,p=(r,h,b=0)=>[Math.sin(a+b)*r,h,Math.cos(a+b)*r];
    S.rod(p(2.464,.521),p(i%4?2.288:1.925,.523),.019,.029,i%4?crewGold:crewFoil,4);
    if(i%4===0)S.tri(p(.289,.536,-.356),p(1.351,.54),p(.289,.536,.356),crewGold);
    S.rod(p(2.55,.069),p(2.582,.41),.052,.081,i%2?folioCream:folioBlue,5);
 }
 for(const d of [-1,1]){
    const x=d*3.509,k=d===1?-1.64:-.967;
    S.reset().at(x,0,k);
    folioBank(S,folioOval(.923,.918,2.178+d),.021,.173,0xc5894e,folioWine,true);
    S.reset().at(0,0,0);
    S.rod([1.997*d,.21,-.617],[x,.182,k],.214,.197,folioBlue,6);
    S.rod([1.997*d,.387,-.617],[x,.357,k],.076,.084,crewGold,6);
    S.at(3.643*d,0,1.334);
    folioBank(S,folioOval(.924,.809,1.217+d),.03,.212,folioPine,0x963e2b,true);
    S.at(3.654*d,.204,1.211,.15*d);
    folioHouse(S,.807,folioCream,d<0?folioWine:folioRed,1.129);
    S.at(3.154*d,.194,1.508,-.24*d);folioTree(S,.733,0x0c635b,true);
 }
 folioSculpt(v,S,bank);
 for(const d of [-1,1])folioMill(v,bank,d);
}

function folioNeedleKites(v){
 const layer=folioLayer(v,0,0,0,.366);
 const S=new CrewClay(),a=[0,.203,.011],b=[0,-.257,.017],nose=[0,.023,.069];
 for(const i of [-1,1]){
    const edge=[i*.164,.063,-.019];
    S.tri(a,edge,nose,i===1?0xff3927:0xc61527);
    S.tri(b,nose,edge,i===1?0xae1123:0xff5037);
    S.tri(edge,nose,[0,.102,.048],0xffe3a4);
    S.rod(a,edge,.012,.009,crewGold,3);
 }
 S.rod(nose,[0,-.563,.148],.008,.007,folioWine,3);
 S.rod([0,-.548,.146],[0,-.676,.169],.046,.079,0xeb4531,5);
 S.jewel(0,-.512,.163,.066,.071,.066,0xffc96b,6,3);
 S.tri([0,-.204,0],[-.053,-.435,0],[.023,-.411,0],folioRed);
 const n=v.data?.thread?20:6;
 const mesh=new THREE.InstancedMesh(crewClothGeometry(S,null),v.stock,n);
 mesh.frustumCulled=false;layer.add(mesh);
 const m=new THREE.Object3D();
 v.play.push(t=>{
    for(let i=0;i<n;i++){
       const f=i%2?1:-1,k=(t*.077+(i>>1)/(n/2)+(i%2)*.106)%1;
       const sweep=Math.sin(k*Math.PI),phase=i*3.697+t*2.72;
       m.position.set(f*(4.491-3.972*k+.284*Math.sin(phase*.41)),1.394+2.516*sweep+.172*Math.cos(phase),
          1.771-4.145*k+.364*Math.cos(phase*.416));
       m.rotation.set(-.087+.129*Math.sin(phase),f*(.079+.337*Math.sin(phase*.731)),f*(.229+.277*Math.cos(phase)));
       m.scale.setScalar((.719+.234*Math.sin(i*11+.7))*ss(0,.092,k)*ss(1,.831,k)+.013);
       m.updateMatrix();mesh.setMatrixAt(i,m.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
 });
}

function folioNeedle(v){
 folioNeedleRoof(v);folioNeedleKites(v);
 const plinth=folioLayer(v,0,.56,.298,.246),axis=new THREE.Group();
 plinth.add(axis);axis.scale.setScalar(.479);
 const dress=(r,host)=>{
    r.mesh.geometry=r.mesh.geometry.clone();
    r.mesh.material.dispose();r.mesh.material=v.stock;
    host.add(r.mesh);return r;
 };
 const q=crewNew({pos:{x:0,y:0,z:0,yaw:0}}),a=q.heroes[0],b=q.heroes[1];
 const o=crewFoe(q,'tailor',0,0,{aware:true,wait:0,yaw:Math.PI});
 const bird=dress(crewEnemyRig('tailor'),plinth);
 bird.mesh.scale.setScalar(.332);o.sail={bank:0,pitch:0};
 const left=dress(crewRig(0),axis),right=dress(crewRig(1),axis);
 a.fade=b.fade=1;
 const S=new CrewClay(),n=23;
 S.rod([0,0,0],[0,1,0],.049,.049,0xe11915,6,false);
 S.rod([0,0,.042],[0,1,.042],.014,.014,0xff9e49,4,false);
 const line=new THREE.InstancedMesh(crewClothGeometry(S,null),v.stock,n);
 line.frustumCulled=false;axis.add(line);
 const m=new THREE.Object3D();
 v.play.push(t=>{
    const angle=Math.cos(t*.612),k=ss(-.71,.883,angle),u=.582*t;
    o.sail.bank=.127*Math.sin(u);o.sail.pitch=.124+.078*angle;
    o.y=2.397+.491*k;o.yaw=Math.PI+.167*angle;o.z=.08+.234*Math.cos(t*.64);
    crewEnemyPose(bird,o,u);
    bird.mesh.position.y*=.332;
    for(const [h,r,d] of [[a,left,-1],[b,right,1]]){
       const n=t*1.079+d*1.526;
       h.x=d*(2.781+.721*Math.sin(n));h.z=2.343-.692*Math.sin(n);
       h.yaw=crewYaw(h,o);h.stride=n*2.736;
       h.vx=.816*d*Math.cos(n);h.vz=-.783*Math.cos(n);
       crewPose(r,h,t,{wind:1.93});
    }
    const one=crewVec(crewThreadClasp(a,1)),two=crewVec(crewThreadClasp(b,-1));
    let p=one;
    for(let i=0;i<n;i++){
       const f=(i+1)/n,w=Math.sin(f*Math.PI),r=one.clone().lerp(two,f);
       r.y-=w*(.093+.357*k+.131*Math.sin(t*2.166+f*6));
       r.z+=w*(.368+.413*Math.sin(1.306*t+f*3.1));
       const delta=r.clone().sub(p);
       m.position.copy(p);m.scale.y=delta.length()*1.04;
       m.quaternion.setFromUnitVectors(crewUp,delta.normalize());
       m.updateMatrix();line.setMatrixAt(i,m.matrix);p=r;
    }
    line.instanceMatrix.needsUpdate=true;
 });
}
