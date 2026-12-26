/* Orra rides the last coach. The tiny cup between her hands
   is the one light the moth didn't take. */
const letterSeat=10.83,letterEdge=1.984;
function vermOrra(parent){
 const seat=new THREE.Group(),rig=new THREE.Group(),sleeves=new THREE.Group(),seatFrame={},toward={};
 parent.add(seat);seat.add(rig);rig.add(sleeves);
 const {jade,pine,mint,honey,ox,navy,red,cream,scarlet,milk,gold,light}=vermInk;
 const skin=0xc6784c,hair=0x201733,deep=0x251a34,pink=0xf58979;
 const mat=paper({crease:.136,extra:`
    glow+=c*(.184+.301*uDusk);
    glow+=vec3(.376,.133,.022)*max(0.,.639+vL.z)*smoothstep(.24,.62,c.r);
 `});
 vermCut(rig,mat,s=>{
    for(const d of [-1,1]){
       s.at(d*.123,.03,.034,d*.217).box(0,.052,.046,.184,.146,.329,deep,navy);
       s.box(0,.022,.036,.189,.049,.337,honey);
       s.box(0,.137,.063,.178,.04,.194,red);
       s.ring(7,.079,.104,.086,.454,milk,cream)
        .ring(7,.093,.177,.094,.207,scarlet)
        .ring(7,.091,.212,.087,.236,honey);
    }
    s.at(0,0,0);
    s.ring(12,.362,.396,.226,.67,jade,pine,.141)
     .ring(12,.366,.393,.36,.427,gold,honey,.141)
     .ring(12,.359,.427,.333,.461,mint,cream,.141)
     .ring(8,.224,.626,.226,.71,navy,pine,.03)
     .ring(9,.22,.69,.26,.907,jade,pine,.047)
     .ring(9,.262,.9,.153,1.002,pine,jade)
     .ring(11,.234,.884,.278,.938,red,ox)
     .ring(11,.281,.937,.142,1.038,scarlet,pink,.113)
     .disc(11,.144,1.038,skin);
    s.box(0,.667,.215,.141,.09,.037,gold);
    s.box(0,.667,.247,.087,.061,.011,pine);
    for(const d of [-1,1]){
       s.at(.098*d,.79,.211,-.389*d,0,-.484*d).box(0,0,0,.067,.266,.036,milk);
       s.at(.079*d,.88,-.204,.3*d,0,.317*d);
       s.plate([-.197,.173,.041],[.159,.039,.007],[.113,-.391,-.17],.04,d>0?red:ox);
    }
 });
 const head=vermCut(rig,mat,s=>{
    neighbourHead(s,6,hair,skin,jade,light);
    for(const d of [-1,1]){
       // Two golden cup-flowers over the ears.
       for(let j=0;j<7;j++){
          const a=j*TAU/7,x=d*(.281+.091*Math.cos(a)),y=.396+.091*Math.sin(a);
          s.at(x,y,.061,.5*d,0,a).lump(.066,.719,41+j,j%2?gold:scarlet);
       }
       jewel(s.at(0,0,0),.284*d,.394,.123,.083,.075,.061,light,cream);
       s.at(d*.272,.081,.053).ring(5,.019,-.103,.01,.012,gold).ring(5,.049,-.107,.019,-.201,red,pink);
    }
 },0,1.01,.004);
 const eyes=vermCut(head,mat,s=>{
    for(const d of [-1,1]){
       s.at(.093*d,0,0,.332*d);
       s.box(0,0,0,.048,.076,.023,0x1c1236);
       s.box(-.007,.019,.014,.017,.022,.007,0xfff2dd);
    }
 },0,.193,.232,false);
 sleeves.position.set(0,.926,-.008);
 vermCut(sleeves,mat,s=>{
    for(const d of [-1,1]){
       const v=(x,y,z,r)=>[d*x,y,z,r];
       vermRod(s,[v(.187,-.018,.041,.107),v(.308,-.152,.126,.136),v(.223,-.096,.332,.118)],
          [pine,jade,jade,mint],9);
       vermRod(s,[v(.239,-.104,.312,.121),v(.207,-.08,.372,.11)],[gold,honey,cream],8);
       jewel(s,d*.152,-.086,.406,.098,.066,.088,skin,0xd98752);
       jewel(s,d*.146,-.033,.438,.049,.039,.061,skin,0xe19360);
    }
    s.at(0,0,.432).ring(9,.111,-.127,.178,.032,honey,gold,.137)
     .ring(9,.172,.02,.189,.056,milk,cream,.077)
     .ring(9,.182,.023,.174,-.004,navy)
     .disc(18,.157,.034,light);
 });
 const wick=vermCut(sleeves,vermMaterial(),s=>{
    jewel(s,0,.062,0,.089,.117,.087,gold,cream);
    vermRod(s,[[0,.06,0,.077],[.033,.141,0,.067],[-.031,.202,.004,.023],[.012,.274,.016,0]],
       [light,scarlet,gold],7);
 },0,.032,.432,false);
 const shade=contact(rig,1.34,1.12);
 const halo=chaseGlows(sleeves,18,27);
 return (bed,t)=>{
    const d=caravan.duty,done=d?.phase==='finish';
    const end=done?ss(0,126,linePrizeTicks-d.cue):0;
    const q=caravan.rider;
    const sidestep=q?ss(2.61,.36,Math.abs(q.u-letterSeat))*ss(1.17,.09,Math.abs(q.v-letterEdge)):0;
    const f=lineSpot(bed,letterSeat,letterEdge+sidestep*.795,0,seatFrame);
    seat.visible=distanceTo(camera.position,f)<89;
    if(!seat.visible)return;
    vermPlace(seat,f);lineAxes(f,P.x,P.y,P.z,toward);
    const glance=clamp(toward.u,-6,6),yaw=Math.atan2(glance,Math.min(-.53,toward.v));
    rig.rotation.y=done?1.617:yaw;
    head.rotation.set(.104*Math.cos(t*2.18)-.047*end,.119*Math.sin(t*1.08)-.227*end,.105*Math.sin(t*1.917));
    eyes.scale.y=1-.922*ss(.986,.999,Math.cos(t*2.18+.85));
    sleeves.rotation.x=.054*Math.cos(t*2.361)+.073-.13*end;
    wick.scale.y=.96+.21*Math.sin(t*7.18)+.107*Math.cos(t*14.71);
    wick.rotation.z=.13+.153*Math.sin(t*5.037);
    halo.clear();
    halo.dot(0,.163,.474,.56,0xffcb53,.624);
    halo.dot(0,.141,.382,1.52,0xff6c15,.473);
    for(let i=0;i<13;i++){
       const a=(t*.913+i*.618)%1;
       halo.dot(Math.sin(i*16.02+t*2)*.145*a,.187+a*.636,.42-.724*a,.109,0xffce52,1-a);
    }
    halo.finish();
 };
}
