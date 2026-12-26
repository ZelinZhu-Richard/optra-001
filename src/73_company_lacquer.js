/* Six writing hands, one face. The upper pair still hold the pages,
   the middle pair dip their brushes, the lower pair close the book.
   Each hand and brush share a socket through the entire stroke. */
function crewLacquer(g){
 const plum=0x622470,ink=0x181636,deep=0x2c1652,rose=0xc154a1,slate=0x6565a2;
 const ivory=0xffead1,glow=0xe088ff,red=0xde2031;
 g.joint('root','book',0,1.776,0,S=>{
    S.lathe([[-1.367,.767,.677,0,.111,ink],[-1.198,.861,.592,0,.18,crewGold],
       [-1.145,.796,.613,0,.218,deep],[-.447,.531,.411,0,.141,rose],
       [-.298,.431,.32,0,.079,plum],[-.216,.413,.291,0,0,crewGold],
       [-.093,.366,.287,0,0,ink],[.527,.531,.427,0,0,deep],[.716,.271,.238]],16,ink,.182,.136);
    for(const d of [-1,1]){
       S.plate([.667*d,.63,-.071],[.394*d,.701,.249],[-.183*d,-.178,-.312],.103,rose,plum);
       S.plate([.731*d,.713,-.213],[.239*d,.882,-.341],[0,-.117,-.342],.052,plum,deep);
       S.rod([d*.675,.71,-.297],[0,-.143,-.361],.061,.019,crewGold,5);
       S.plate([d*.257,.377,.057],[d*.848,.861,.197],[d*.983,.471,.286],.125,ink,crewGold);
    }
    S.plate([-.271,-.231,-.322],[.271,-.231,-.322],[0,-1.264,-.729],.057,ivory,plum);
    S.strip([[0,-.318,-.48],[0,-.672,-.591],[0,-1.146,-.767]],
       [.117,.109,0],.017,[0,0,1],red,crewWine);
    crewDial(S,0,-.113,-.367,.282,-1,10);
    S.rod([0,.417,0],[0,1.142,0],.191,.126,ink,7);
 });
 for(let i=0;i<11;i++){
    const t=i*TAU/12+Math.PI/6;
    g.joint('book','leaves'+i,.38*Math.sin(t),-.301,-.281*Math.cos(t),S=>{
       const base=[-.127,0,0],edge=[.117,0,0],low=[-.223,-1.34,.013],corner=[.246,-1.18,.037];
       S.quad(base,edge,corner,low,i%3===1?slate:i%2?plum:ivory);
       S.rod(base,low,.023,.014,crewGold,4);
       const hue=i%3===1||i%2?ivory:deep;
       for(let j=0;j<6;j++){
          const height=-.51-j*.083;
          S.box(0,height,0,.29-.146*hash2(i,j),.031,.091,hue);
       }
       S.badge(0,-1.059,-.052,.079,.083,-.039,red,crewGold);
    });
 }
 g.joint('book','mask',0,1.049,-.131,S=>{
    S.jewel(0,.027,.114,.547,.623,.475,ink,11,6);
    S.lathe([[-.397,.042,.089,0,-.267,0xc78c91],[-.237,.269,.203,0,-.221,ivory],
       [-.013,.398,.301,0,-.178,ivory],[.329,.36,.295,0,-.158,crewGold],[.401,.154]],10,ivory,.314);
    for(const d of [-1,1]){
       S.plate([.047*d,-.071,-.491],[.336*d,.051,-.381],[.217*d,-.143,-.453],.035,crewBlack,deep);
       S.gilt(2.29).rod([d*.086,-.051,-.513],[d*.241,-.014,-.461],.022,.039,crewRed,5).gilt(0);
       S.rod([d*.081,-.237,-.416],[d*.097,-.239,-.401],.021,.028,red,5);
       S.plate([d*.287,.059,-.391],[d*.816,.793,.106],[d*.672,.003,.268],.154,deep,plum);
       S.strip([[d*.341,-.116,-.163],[d*.491,.298,-.034],[d*.799,.713,.113],[d*.641,1.009,.146]],
          [.096,.124,.078,0],.057,[0,0,-1],crewGold,crewBronze,crewFoil);
       S.gilt(1.691).badge(d*.45,-.138,-.297,.074,.227,-.137,glow,crewGold).gilt(0);
    }
    S.plate([0,.082,-.537],[-.496,.443,-.326],[.478,.443,-.326],.087,deep,plum);
    crewDial(S,0,.371,-.471,.181,-1);
    S.hoop([0,.2,.642],[0,0,1],.936,.067,crewOld,30,5);
    S.gilt(1.913).hoop([0,.2,.629],[0,0,1],.863,.023,glow,30,5);
 });
 for(const d of [-1,1])for(let n=0;n<3;n++){
    const id=d*(n+1);
    for(const [key,c] of [['arm',deep],['sleeve',plum]]){
       g.joint('root',key+id,0,0,0,S=>{
          S.lathe([[-1,.117,.121,0,0,crewGold],[-.927,.134,.127,0,0,c],
             [-.43,.181,.198,0,0,ink],[-.391,.236,.219,0,0,c],[-.091,.142,.141,0,0,crewGold],
             [0,.163]],8,crewBronzed,.393);
          S.gilt(1.492).rod([0,-.927,-.112],[0,-.39,-.193],.027,.016,glow,5);
       });
    }
    g.joint('root','claw'+id,0,0,0,S=>{
       S.jewel(0,0,0,.147,.203,.126,ink,8,4);
       for(let i=-1;i<=1;i++){
          S.rod([.076*i,.104,-.056],[.052*i,.08,-.243],.061,.04,ivory,6);
          S.rod([.052*i,.08,-.243],[.046*i,-.057,-.219],.041,.017,crewGold,5);
       }
       if(n===0){
          S.box(0,.318,-.206,.579,.706,.084,ivory,crewGold);
          S.tri([-.287,.668,-.257],[0,.219,-.267],[.287,.668,-.257],crewOld);
          crewRivet(S,0,.313,-.293,.083,crewRed);
       }else{
          S.rod([0,-.718,-.167],[0,.931,-.167],.056,.081,crewBlack,8);
          for(const y of [-.61,.274,.621,.792])S.rod([0,y,-.167],[0,y+.061,-.167],.114,.119,crewGold,8);
          S.lathe([[.887,.083,.083,0,-.167,crewOld],[1.02,.181,.18,0,-.167,ivory],
             [1.186,.143,.143,0,-.167,plum],[1.44,.061,.061,.088,-.167,deep],[1.619,0,0,.167,-.167]],9,ivory);
          S.gilt(2.438).jewel(.167,1.619,-.167,.087,.113,.094,glow,8,3);
       }
    });
 }
}
function crewLacquerPose(r,a,v){
 const {j}=r,t=v.time;
 const turn=.262*Math.sin(t*1.381)+v.wind*.636-v.hit*.973;
 j.book.position.y=1.751+.087*v.hop-v.slump*.891+.172*v.wind;
 j.book.rotation.set(.094*v.hop+.291*v.wind-.571*v.hit-.632*v.slump,turn,v.pain*.136);
 j.mask.rotation.set(-.063*v.hop-.493*v.slump+.191*v.wind,-turn*.714,.167*Math.cos(t*1.13)-v.toss*.371);
 for(let i=0;i<11;i++){
    const b=j['leaves'+i],theta=i*TAU/12+Math.PI/6;
    b.rotation.set(.431+.331*v.run+.627*v.wind+.151*Math.sin(t*3.4+i)+v.slump*.633,
       -theta,.086*Math.cos(t*2.73+i),'YXZ');
 }
 for(const d of [-1,1])for(let i=0;i<3;i++){
    const id=d*(i+1),wave=Math.sin(4.62*t+i*2.83+.453*d);
    const cast=v.hit*(i===1?1:.612),wind=v.wind;
    const start=crewV(.341*d,.586-i*.281,.176).applyQuaternion(j.book.quaternion).add(j.book.position);
    const end=crewV(d*(1.117-.19*cast+.219*i+.211*wave+.274*wind),
       2.853-.763*i+.177*wave-.89*v.slump+.352*wind-.307*cast,
       -.676-.227*i+.61*wind-.715*cast);
    const elbow=crewBend(start,end,crewV(.721*d,.609-i*.51,.68),.926,1.002);
    crewPoseLink(j['arm'+id],start,elbow,1,1);
    crewPoseLink(j['sleeve'+id],elbow,end,1,1);
    const h=j['claw'+id];
    h.position.copy(end);
    h.rotation.set(.173*wave-.931*cast+.741*wind,.764*d*cast-.327*d,-d*(.658+.384*i+wave*.297-v.hit*1.284),'YXZ');
 }
}
