function folioBridge(S,a,b,w,low=false){
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
 const n=Math.max(1,Math.round(d/(low?.811:1.164))),L=d/n;
 for(let j=0;j<n;j++){
    const k=(j+.5)/n,h=lerp(a.y,b.y,k);
    S.at(lerp(a.x,b.x,k),h,lerp(a.z,b.z,k),Math.atan2(-dz,dx),0,Math.atan2(b.y-a.y,d));
    const g=.127+(low?0:.094),m=Math.min(L*.479,h*.618),depth=low?.081:.195;
    S.box(0,-depth*.32,0,L+.013,depth,w,0xb96936,0xf3c480);
    for(const side of [-1,1]){
       S.box(0,-depth*.21,w*side*.527,L,.066,.047,0x85322b,crewGold);
       S.box(L*.467,-h*.51,0,g,h,w*.981,0xd28c4f);
       const edge=k=>[-Math.cos(k*Math.PI/10)*L*.423,-depth*.816-m*(1-Math.sin(k*Math.PI/10)),w*side*.463];
       for(let i=0;i<10;i++){
          const p=edge(i),q=edge(i+1);
          S.quad(p,[p[0],-.04,p[2]],[q[0],-.04,q[2]],q,i%2?0xeba966:0xd47849);
          S.rod(p,q,.034,.034,0xffd287,5,false);
          if(side===1)S.quad(p,q,[q[0],q[1],-q[2]],[p[0],p[1],-p[2]],0x81453d);
       }
    }
    S.box(-L*.467,-h*.534,0,g,h,w,0xbb683a);
 }
 S.reset();
}
function folioClock(v,host,x,y,z,k){
 const tower=new THREE.Group();tower.position.set(x,y,z);tower.scale.setScalar(k);host.add(tower);
 const S=new CrewClay(),gold=crewGold,walls=0xe58542,panels=0x962e2b,bone=0xffd99e,slate=0x10525b;
 S.box(0,.184,0,1.172,.378,1.066,panels,bone);
 S.box(0,1.197,0,.812,1.819,.755,panels);
 for(const s of [-1,1])for(const h of [-1,1]){
    S.box(.36*s,1.439,.33*h,.136,2.369,.136,walls,bone);
    S.box(.36*s,1.451,.354*h,.081,.923,.092,bone);
 }
 for(const y of [.3,.436,1.169,2.018,2.581]){
    S.box(0,y,0,.996,.093,.921,bone,gold);
    S.box(0,y-.066,0,.916,.067,.861,walls);
 }
 for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    S.at(0,0,0,a);
    S.rod([0,1.634,.365],[0,1.634,.432],.372,.361,slate,24);
    S.hoop([0,1.634,.441],[0,0,1],.331,.032,gold,22);
    for(let i=0;i<12;i++){
       const t=i*Math.PI/6;
       S.jewel(Math.sin(t)*.281,1.634+Math.cos(t)*.281,.449,.022,.026,.023,crewFoil,5,2);
    }
    S.line([[-.166,1.762,.458],[0,1.634,.458],[.032,1.884,.458]],.018,bone);
    for(const s of [-1,1]){
       S.box(.173*s,.773,.41,.148,.416,.042,slate);
       S.box(.173*s,.761,.437,.078,.296,.017,gold);
    }
 }
 S.reset();
 S.lathe([[2.626,.782],[2.756,.56],[2.97,.33],[3.131,.25],[3.485,.072],[3.519,.097],[3.689,0]],12,
  (i,j)=>j===1||j>4?gold:i%2?0x347982:0x165e62,0,.142);
 S.jewel(0,3.611,0,.092,.139,.097,gold);
 folioSculpt(v,S,tower);
 const B=new CrewClay();
 B.lathe([[-.416,.227],[-.374,.215],[-.321,.166],[-.087,.152],[-.041,.062],[.034,.023]],13,gold);
 B.jewel(0,-.434,0,.054,.081,.054,0xb16b28,6,3);
 const bell=folioSculpt(v,B,tower);bell.position.y=2.527;
 v.play.push(t=>bell.rotation.z=.497*Math.sin(3.94*t));
}
function folioBellwater(v){
 const S=new CrewClay(),stones=folioLayer(v,0,0,0,.016),rand=rng(816);
 const places=CREW_QUARTERS.map(p=>({x:p.x*.02061,y:.163+p.y*.00806,z:p.z*.01032}));
 for(let j=0;j<places.length;j++){
    const {x,y,z}=places[j],p=CREW_QUARTERS[j],w=p.w*.0116,d=p.d*.00573,c=d*.281;
    const bounds=[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]];
    S.at(x,0,z);
    folioBank(S,bounds,.025,y,0xf8ce8b,j%2?0xad6240:0xb8845f,true);
    const r=j===7?.843:j===4?.583:j===5?.391:.292;
    const spire=folioLayer(v,x,y,z,.17+.034*(j%4),-.492);
    const m=j===7?0:j%2?w*.441:-w*.415;
    folioClock(v,spire,m,0,0,r);
    if(j===7||v.data?.bells&(1<<j))folioPennon(v,spire,m,r*3.476,0,.482,p.ink,j);
    if(j===7)continue;
    const D=new CrewClay();
    for(let i=0;i<6;i++){
       const u=w*(i%3-1)*.568,c=d*(i<3?-.43:.39);
       if(Math.abs(u-m)<r*.823)continue;
       D.at(u,0,c,.201*rand()-.074);
       if(j===3||i===1&&j!==1)folioTree(D,.45+.261*rand(),i%2?0xcb4572:0x44a886,true);
       else folioHouse(D,.262+rand()*.182,rand()>.35?0xffdfa8:p.ink,i%2?0xce3b21:0x225c69,1.07+.38*rand());
    }
    if(j===4)D.reset().rod([0,0,0],[0,1.382,0],.041,.012,crewOld,5);
    folioSculpt(v,D,spire);
 }
 for(const [a,b,r] of CREW_WAYS)folioBridge(S,places[a],places[b],r*.023,true);
 folioSculpt(v,S,stones);
 const traffic=folioLayer(v,0,0,0,.23);
 // Moor each boat in a separate basin. The paper arches are too
 // shallow for a mast to cross the bridges on the full-scale route.
 const berth=[[2.429,2.229,1.146,.274],[-2.216,2.086,1.051,.336],[-2.316,-1.966,1.138,.288],
    [1.55,.002,.551,.249],[-1.526,-.013,.596,.237]];
 for(let i=0;i<berth.length;i++){
    const [x,z,w,h]=berth[i];
    const b=folioFleet(v,traffic,0,0,.087,i===0?.674:.449,i>0);
    v.play.push(t=>{
       const a=.282*t+i*.975,u=Math.cos(a),k=Math.sin(a);
       b.position.set(x+u*w,.092+.026*Math.sin(t*3.441+i),z+h*k);
       b.rotation.set(.048*Math.cos(t*2.53+i),Math.atan2(-h*u,-k*w),.068*Math.sin(t*1.66+i));
    });
 }
 // Two paper kites above the Kiteworks.
 for(let j=0;j<2;j++){
    const A=new CrewClay(),c=j?0xd33420:0x5ecdc1,a=j?-.32:.579;
    A.line([[0,0,0],[a*.532,.395,.32],[a,.93,.271]],.005,0xffdf94,4);
    A.tri([a-.229,.93,.286],[a,1.237,.274],[a,.643,.288],c);
    A.tri([a+.229,.93,.286],[a,1.237,.274],[a,.643,.288],0xffcf7a);
    const kite=folioSculpt(v,A,traffic),p=places[4];
    kite.position.set(p.x,p.y+1.389,p.z);
    v.play.push(t=>kite.rotation.z=Math.cos(t*1.371+j*.71)*.24);
 }
}
