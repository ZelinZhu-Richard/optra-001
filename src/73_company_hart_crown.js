/* Each bell is a separate pendulum. Its coloured cord and tongue
   belong to one of the four courier pairs. */
const CREW_HART_GOLD=0xffb540,CREW_HART_OCHRE=0xbf561b;
const CREW_HART_BELLS=[
 {x:1.166,y:1.296,z:.147,size:.85},
 {x:2.233,y:1.845,z:.762,size:1.13}
];
function crewHartFace(S){
 const c=CREW_HART_INK;
 S.satin(.82);
 crewHartOval(S,[[-1.236,-.463,0,0],[-1.17,-.449,.169,.155],
    [-1.066,-.428,.193,.211],[-.794,-.323,.18,.204],[-.561,-.204,.213,.267],
    [-.343,-.07,.361,.374],[-.131,0,.428,.437],[.12,.026,.382,.41],[.339,-.043,.231,.292],[.416,-.022,0,0]
 ],16,(h,j)=>j<3?c.cream:h<-.61?c.glaze:h>.51?c.ice:c.chalk);
 S.satin(.31);
 S.jewel(0,-.373,-1.196,.193,.117,.113,c.deep,10,5);
 for(const d of [-1,1]){
    S.jewel(.117*d,-.36,-1.275,.058,.05,.023,c.night,6,3);
    S.line([[0,-.53,-1.223],[d*.123,-.554,-1.155],[d*.189,-.491,-1.008],[d*.189,-.399,-.889]],
       [.009,.014,.013,.003],c.coal,5);
    // Tear stripe curves down the face. The lid hinges independently.
    S.strip([[d*.369,.104,-.314],[d*.311,-.092,-.434],[d*.252,-.178,-.548],
       [d*.197,-.238,-.773],[d*.178,-.359,-1.112]],
       [.061,.078,.043,.021,0],[.013,.023,.016,.014,0],[d,0,-.45],c.lagoon,c.dusk,c.sea);
    S.strip([[d*.042,.359,-.248],[d*.143,.291,-.352],[d*.308,.181,-.368],
       [d*.414,.175,-.212],[d*.425,.262,.016]],
       [0,.039,.041,.057,0],[0,.026,.025,.029,0],[d*.61,.62,-.95],crewGold,c.wax,crewFoil);
    S.line([[.368*d,.104,-.386],[.423*d,.151,-.228],[.456*d,.128,-.136],[.477*d,.195,-.043]],
       [.022,.034,.021,0],c.night);
    for(let i=0;i<4;i++)S.jewel(d*(.429-.014*i),-.076-.044*i,-.121+.064*i,.031,.028,.035,i?crewGold:c.mint,6,3);
    S.strip([[d*.061,.415,-.037],[d*.182,.384,-.211],[d*.226,.327,-.387],
       [d*.292,.228,-.463]], [.113,.139,.083,0],[.071,.062,.051,0],
       [d*.45,1,-.32],c.quill,c.cream,c.ice);
 }
 // A narrow strip of gilded paper catches the light between the eyes.
 S.strip([[0,.47,.144],[0,.443,-.113],[0,.312,-.373],[0,.109,-.542],[0,-.052,-.691],[0,-.176,-.881]],
    [.105,.137,.104,.123,.057,0],[.055,.069,.041,.044,.025,0],[0,1,-1],crewGold,c.wax,crewFoil);
 S.jewel(0,.107,-.579,.086,.115,.05,c.lagoon,9,4);
 S.jewel(0,.14,-.62,.047,.063,.023,c.mint,7,4);
}
function crewHartEar(g,d){
 const c=CREW_HART_INK;
 g.joint('head','ear'+d,.288*d,.198,.084,S=>{
    const a=[0,0,0],b=[d*.225,.263,.023],f=[d*.41,.055,-.062],h=[d*.763,.347,-.063],m=[d*.33,.167,-.016];
    S.plate(a,b,f,.09,c.chalk,c.glaze);
    S.plate(b,h,f,.074,c.quill,c.glaze);
    S.tri([d*.056,.029,-.026],[d*.23,.204,-.054],[d*.626,.283,-.093],c.wine);
    S.tri([d*.056,.029,-.026],[d*.626,.283,-.093],[d*.389,.102,-.095],0xff9781);
    S.hoop([d*.404,.077,-.063],[0,0,1],.073,.017,crewGold,10,4);
    S.jewel(d*.404,-.008,-.086,.041,.057,.037,c.red,6,3);
    S.line([a,m,h],.012,c.cream,4);
 });
 g.joint('head','eye'+d,.362*d,.048,-.264,S=>{
    const yaw=d*1.063;
    S.at(0,0,0,-yaw,-.034,.256*d);
    S.satin(.52).jewel(0,0,0,.148,.113,.063,c.night,12,6);
    S.jewel(-.017*d,-.004,-.043,.104,.094,.049,crewOld,10,5);
    S.jewel(-.018*d,.016,-.065,.093,.084,.043,c.deep,10,5);
    S.jewel(-.034*d,.018,-.094,.056,.066,.026,c.night,9,5);
    S.jewel(-.024*d,.055,-.123,.027,.027,.015,c.pearl,7,4);
    S.jewel(.045*d,-.018,-.102,.014,.014,.013,c.mint,6,3);
 });
}
function crewHartBell(S,size,slot){
 const c=CREW_HART_INK,metal=CREW_HART_GOLD,shade=CREW_HART_OCHRE;
 const tone=CREW_ROSTER[slot].color;
 S.gilt(.74);
 S.hoop([0,-.048,0],[0,0,1],.071,.019,crewGold,10,4);
 const r=.191*size,y=-.196-.15*size;
 S.rod([0,-.094,0],[0,y+.068,0],.026,.034,c.wine,6);
 S.jewel(0,y+.101,0,r*.417,.067,r*.417,tone,7,4);
 S.lathe([[y-2*r,r*1.113,undefined,0,0,shade],[y-1.88*r,r*1.17,undefined,0,0,crewFoil],
    [y-1.72*r,r*1.09,undefined,0,0,metal],[y-1.47*r,r*.901,undefined,0,0,shade],
    [y-1.39*r,r*.871,undefined,0,0,k=>k%2?crewGold:metal],[y-.407*r,r*.797,undefined,0,0,crewFoil],
    [y-.209*r,r*.624],[y,.412*r]],12,crewGold,Math.PI/12,.031,false);
 S.hoop([0,y-1.103*r,0],[0,1,0],r*.871,.024,tone,10,4);
 S.rod([0,y-.41*r,0],[0,y-2.41*r,0],r*.47,r*.056,c.coal,6);
 S.jewel(0,y-r*2.17,0,r*.313,.062,r*.313,crewOld,8,4);
 S.badge(0,y-r*2.78,0,.059,.103,-.027,tone,crewFoil);
 S.badge(0,y-r*2.78,0,.059,.103,.027,tone,crewOld);
}
function crewHartCrown(g,d){
 const c=CREW_HART_INK;
 const pos=([x,y,z])=>[x*d,y,z];
 g.joint('head','crown'+d,0,0,0,S=>{
    const horn=(points,radii,base=false)=>{
       const pts=points.map(pos);
       for(let i=1;i<pts.length;i++){
          S.gilt(.93).rod(pts[i-1],pts[i],radii[i-1],radii[i],k=>{
             if(i===pts.length-1)return k%3?crewFoil:c.ice;
             if(base&&i<4)return [crewBronze,crewOld,crewGold,crewFoil,crewOld,crewBronze][k%6];
             return [CREW_HART_GOLD,crewFoil,crewGold,crewOld,CREW_HART_OCHRE,crewGold][k%6];
          },7,false);
          if(radii[i]>.023)S.jewel(...pts[i],radii[i]*1.04,radii[i]*1.08,radii[i]*1.04,crewGold,7,4);
       }
    };
    horn([[.21,.256,.111],[.32,.606,.208],[.62,1.035,.161],[1.166,1.296,.147],
       [1.681,1.43,.303],[2.233,1.845,.762],[2.566,2.277,1.058],[2.714,2.773,1.152]],
        [.127,.112,.114,.101,.088,.081,.057,0],true);
    horn([[.584,1.012,.158],[.563,1.387,-.26],[.631,1.798,-.483],[.952,2.127,-.626]],
        [.108,.083,.053,0]);
    horn([[.569,1.375,-.261],[.35,1.709,-.361],[.286,2.061,-.456]],[.071,.047,0]);
    horn([[1.17,1.309,.146],[1.446,1.795,-.102],[1.579,2.26,-.143],[1.526,2.818,-.054],[1.41,3.123,.031]],
        [.094,.079,.056,.034,0]);
    horn([[1.443,1.794,-.103],[1.174,2.201,-.027],[1.137,2.571,.126]],[.073,.043,0]);
    horn([[1.574,2.245,-.131],[1.92,2.548,-.164],[2.082,2.985,-.071]],[.061,.042,0]);
    horn([[1.698,1.453,.314],[2.051,1.947,.148],[2.334,2.554,.018]],[.077,.05,0]);
    horn([[2.203,1.803,.745],[2.708,1.932,.584],[3.109,2.31,.677]],[.073,.053,0]);
    horn([[2.55,2.247,1.056],[2.917,2.594,.965],[2.98,2.823,.991]],[.043,.031,0]);
    // The ribbons thread through the crown like red lines on a map.
    S.gilt(0);
    for(const [a,b,drop] of [[[.32,.606,.21],[1.166,1.296,.147],.218],[[1.166,1.296,.147],[2.233,1.845,.762],.342]]){
       const points=Array.from({length:11},(_,i)=>{
          const t=i/10,v=crewLerp3(pos(a),pos(b),t);v[1]-=Math.sin(Math.PI*t)*drop;return v;
       });
       S.line(points,.016,c.red,4);
       for(let i=2;i<=8;i+=2)S.jewel(...points[i],.036,.073,.046,i===4?c.sea:crewGold,5,3);
    }
    for(const b of CREW_HART_BELLS){
       S.at(b.x*d,b.y,b.z,-.178*d,.366,-.793*d);
       S.lathe([[-.088,.111],[-.061,.114],[.06,.114],[.09,.11]],9,k=>k%2?c.red:c.rose);
       S.lathe([[-.031,.119],[.031,.119]],9,crewGold);
       S.reset();
    }
    S.hoop([.32*d,.582,.214],[.447*d,.881,.144],.147,.04,c.lagoon,11,5);
 });
 for(let k=0;k<2;k++){
    const b=CREW_HART_BELLS[k],slot=(d===1?2:0)+k;
    g.joint('head','bell'+slot,b.x*d,b.y,b.z,S=>crewHartBell(S,b.size,slot));
 }
}
