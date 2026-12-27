/* A tailorbird built from a pair of dressmaker's shears. A blue
   lacquer back, cream shirtfront, pierced brass cheeks and an actual
   pivot below the eyes. Each of the six red loops can come free. */
const CREW_BIRD_INK={
   porcelain:0xfff3d2,white:0xfffdf0,sand:0xe9b888,rose:0xff7350,copper:0xdb481e,
   scarlet:0xe41f2c,red:0xbf1926,maroon:0x680e2e,wine:0x380e24,
   steel:0xa7c6d7,cloud:0xc9f1f5,ink:0x10162d,blue:0x153369,
   glaze:0x0b746e,mint:0x39c5b5,glint:0xa9f9d4
};
function crewBirdChest(S){
 const c=CREW_BIRD_INK;
 crewHartOval(S.satin(.59),[
   [-1.443,0,0,0],[-1.312,-.027,.668,.663],[-.979,-.105,.911,.964],
   [-.25,-.051,1.132,1.032],[.442,.084,.989,.868],[1.177,.14,.71,.566],
   [1.904,.243,.361,.27],[2.193,.287,0,0]
 ],16,(y,j,k)=>y<-.29?c.porcelain:y<.021?crewGold:y>.716?c.glaze:c.ink);
 S.satin(0);
 for(let i=0;i<4;i++){
    const y=.55-i*.309;
    for(const d of [-1,1]){
       const z=-1.212-i*.045;
       S.strip([[d*.948,y+.164,-.529],[d*.594,y,-1.142],
          [d*.16,y-.319,z],[0,y-.483,z+.013]],
          [.216,.297,.19,0],[.108,.165,.112,0],[d*.447,0,-1],
          i===0?c.red:c.porcelain,i===0?c.wine:c.sand,i===0?crewGold:c.white);
    }
 }
 S.rod([0,.08,-1.648],[0,.11,-1.483],.434,.494,c.ink,16);
 S.hoop([0,.08,-1.648],[0,.12,-1],.443,.061,crewGold,22);
 S.gilt(1.147).jewel(0,.079,-1.714,.282,.293,.139,c.scarlet,10,6);
 S.badge(0,.076,-1.858,.096,.181,-.068,crewFoil,crewGold).gilt(0);
 for(const d of [-1,1]){
    const row=[[d*.113,.898,-.121],[d*.618,.716,.418],[d*.483,.663,1.268],[d*.271,.614,2.221]];
    S.strip(row,[.261,.547,.324,0],[.116,.216,.123,0],[.16*d,1,0],c.blue,c.ink,c.glaze);
    S.rod([d*1.014,.135,-.117],[d*1.392,.18,-.121],.568,.417,crewOld,13);
    S.hoop([1.339*d,.18,-.121],[1,0,0],.48,.058,crewFoil,18);
    S.jewel(1.341*d,.18,-.121,.169,.383,.382,c.red,9,5);
 }
}
function crewBirdNeck(g){
 const c=CREW_BIRD_INK;
 g.joint('breast','nape',0,.627,-.835,S=>{
    S.satin(.323).lathe([[-.38,.626,.569,0,.04],[-.031,.573,.501,0,-.099],[.361,.385,.426,0,-.269],
       [.704,.391,.322,0,-.326],[1.203,.352,.379,0,-.425]],14,
       (i,k)=>i<3||i>10?c.white:i===3||i===10?c.sand:k===2?crewGold:c.ink);
    S.satin(0);
    for(const d of [-1,1]){
       for(let i=0;i<3;i++){
          const y=.92-i*.278;
          S.strip([[d*.241,y,-.531],[d*.426,y-.063,-.277],[d*.56,y-.289,.021],[d*.802,y-.757,.613]],
            [.161,.299,.153,0],[.073,.086,.048,0],[d,.21,0],i===2?c.mint:c.white,c.blue,i===1?c.porcelain:crewGold);
       }
       S.line([[d*.414,.172,-.553],[d*.327,.244,-.674],[0,.194,-.768]],.043,crewGold);
    }
 });
 g.joint('nape','head',0,1.104,-.46,S=>{
    crewHartOval(S.satin(.532),[
       [-.793,-.073,0,0],[-.55,0,.483,.352],[-.247,.099,.602,.512],
       [.178,.148,.618,.516],[.588,.102,.42,.317],[.846,.03,0,0]
    ],14,(y,i)=>y>.427?c.porcelain:y>-.41?c.ink:c.white);
    S.satin(0);
    S.strip([[0,.531,-.512],[0,.676,.061],[0,.61,.511],[0,.524,.918],[0,.747,1.674]],
       [.133,.344,.286,.147,0],[.052,.16,.11,.066,0],[0,1,0],c.scarlet,c.wine,c.rose);
    S.rod([0,-.165,-.739],[0,.1,-.739],.254,.217,crewGold,10);
    S.hoop([0,.091,-.739],[0,1,0],.207,.033,crewFoil,14);
    S.gilt(.814).jewel(0,.147,-.735,.144,.087,.149,c.red,9,4).gilt(0);
    for(const d of [-1,1]){
       const face=[.877*d,.167,-.449];
       S.hoop([.51*d,.202,-.31],face,.233,.056,crewOld,16,6);
       S.jewel(.536*d,.197,-.34,.169,.246,.207,c.ink,10,6);
       S.gilt(1.76).jewel(.639*d,.205,-.443,.118,.159,.125,0xff972c,10,6).gilt(0);
       S.jewel(.676*d,.201,-.511,.066,.101,.087,crewEdge,8,4);
       S.gilt(2.64).jewel(.708*d,.27,-.574,.044,.042,.044,c.white,6,4).gilt(0);
       S.strip([[.294*d,.437,-.598],[.62*d,.469,-.24],[.681*d,.48,.336],[.969*d,.686,.878]],
          [.083,.129,.216,0],[.049,.095,.081,0],[d,.463,0],crewGold,c.red,crewFoil);
       S.hoop([d*.619,-.119,.11],[d,.104,0],.213,.04,crewGold,14,6);
       S.rod([d*.669,-.298,.114],[d*.697,-.66,.174],.021,.028,crewFoil,6);
       S.jewel(.694*d,-.588,.15,.076,.16,.069,c.scarlet,6,3);
    }
 });
 for(const d of [-1,1])g.joint('head','shear'+d,0,d*.065-.031,-.738,S=>{
    // The two finger rings lie behind the hinge. The tips pass on
    // separate planes when the blades close.
    S.strip([[0,0,.069],[.138*d,.017,-.469],[.174*d,0,-1.362],[.093*d,-.047,-2.014],[.029*d,-.123,-2.627]],
       [.124,.171,.153,.086,0],[.084,.122,.083,.037,0],[0,1,0],c.cloud,c.blue,crewGold);
    S.line([[.281*d,.082,-.402],[.338*d,.021,-1.165],[.137*d,-.046,-2.12]],.024,crewFoil);
    S.rod([0,0,.04],[-d*.953,.041,1.211],.121,.104,crewOld,8);
    S.hoop([-d*1.156,.04,1.384],[.093*d,1,.317],.433,.075,crewGold,18,6);
    S.hoop([-d*1.156,.04,1.384],[.093*d,1,.317],.352,.02,c.red,18,4);
 });
}
