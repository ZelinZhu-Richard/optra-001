/* The harbour's little postmasters. Numbers in the paper stock
   select rigid parts on one shared cut sheet. A gilding of two or
   more marks areas overprinted with a district's ink in the flock. */
function crewPostbirdPaper(high=true){
 const S=new CrewMason(),down=0xffeacf,blue=0x172541,cap=0x204364,orange=0xf36a21,beak=0xffac38;
 const ring=high?10:8;
 // A sloping white breast and a two-leaf tail.
 S.lathe([[.137,.123,.144,0,.061],[.267,.287,.297,0,.031],[.516,.351,.319,0,-.029],
    [.692,.27,.243,0,0],[.804,.188,.196]],ring,blue,Math.PI/ring);
 S.lathe([[.193,.094,.093,0,-.103],[.328,.237,.161,0,-.167],[.491,.252,.184,0,-.187],
    [.639,.216,.121,0,-.171],[.746,.151,.103,0,-.123]],ring,down,Math.PI/ring,0,false);
 S.gilt(2.37).lathe([[.617,.309,.311,0,-.049],[.729,.318,.303,0,-.034],[.799,.284,.267,0,-.026]],
    ring,0xffffff,0,.021,false);
 S.gilt(1.21).badge(0,.689,-.376,.056,.069,-.069,crewGold);
 for(const d of [-1,1]){
    S.gilt(.1).tri([0,.219,.018],[d*.198,.24,.152],[d*.172,.448,.666],blue);
    S.tri([0,.219,.02],[d*.172,.448,.666],[0,.388,.541],cap);
 }
 // The bag has a triangular flap and a spot of sealing wax.
 S.gilt(.257).box(0,.455,.283,.478,.299,.177,0xc07c3a);
 S.gilt(.16).quad([-.218,.586,.381],[.218,.586,.381],[.218,.349,.381],[-.218,.349,.381],crewPaper);
 S.tri([-.225,.603,.39],[.225,.603,.39],[0,.443,.42],0xffdac2);
 S.gilt(1.11).badge(0,.455,.427,.041,.054,.023,0xd13625);
 if(high){
    for(let j=0;j<3;j++){
       const x=j*.087-.107;
       S.gilt(.18).quad([x-.159,.552,.257],[x+.139,.548,.257],
          [x+.144,.681+j*.043,.283],[x-.123,.727+j*.042,.278],j===1?0xefaa52:crewFoil);
    }
 }
 // Folded navy cap, two ivory cheeks, beak and eyes. The beak
 // projects forward enough to read the glance in silhouette.
 S.stock(1).gilt(.08).lathe([[.71,.214,.196,0,-.08],[.866,.334,.293,0,-.088],
    [1.041,.349,.281,0,-.085],[1.162,.251,.214,0,-.062],[1.222,.122,.121,0,-.046]],
    ring,blue,Math.PI/ring);
 for(const d of [-1,1]){
    S.jewel(.149*d,.91,-.237,.183,.201,.16,down,high?7:6,high?4:3);
    S.jewel(d*.184,.96,-.382,.057,.079,.037,0x160e27,6,3);
    S.gilt(1.49).jewel(d*.177-.014,.986,-.415,.018,.019,.009,0xffffe9,4,2);
    if(high)S.gilt(.079).jewel(d*.207,.876,-.368,.052,.02,.016,0xef7861,5,2);
 }
 const nose=[0,.823,-.569],root=[0,.982,-.36];
 for(const d of [-1,1]){
    const lip=[.134*d,.866,-.338],lower=[0,.777,-.376];
    S.gilt(.083).tri(root,lip,nose,d>0?beak:0xff9026).tri(nose,lip,lower,orange);
 }
 S.gilt(2.316).lathe([[1.068,.343,.304,0,-.092],[1.145,.382,.341,0,-.084],
    [1.213,.338,.276,0,-.047],[1.277,.201,.184,0,-.028]],ring,0xffffff,Math.PI/ring);
 S.gilt(.339).lathe([[1.071,.331,.317,0,-.091],[1.116,.379,.351,0,-.098]],ring,cap,0,0,false);
 S.gilt(.893).badge(0,1.135,-.452,.066,.062,-.026,crewGold);
 if(high){
    S.gilt(.644).tri([.203,1.111,.073],[.318,1.224,.046],[.406,1.534,.304],crewFoil);
    S.tri([.301,1.109,.072],[.358,1.321,.263],[.406,1.534,.304],crewGold);
 }
 for(const d of [-1,1]){
    // Hinged wings carry a bright edge and three paper feathers.
    S.stock(d===1?2:3).gilt(.063);
    const root=[d*.258,.657,.038],knuckle=[d*.374,.427,-.137],elbow=[d*.373,.446,.241];
    S.tri(root,knuckle,elbow,cap);
    for(let j=0;j<3;j++){
       const L=crewLerp3(knuckle,elbow,j/3),R=crewLerp3(knuckle,elbow,(j+1)/3);
       const tip=[d*(.361+.068*j),.191+j*.033,-.031+j*.183];
       S.gilt(.163).tri(L,R,tip,j===1?cap:blue);
       S.gilt(j===2?.591:2.611).tri(crewLerp3(L,tip,.695),crewLerp3(R,tip,.673),tip,j===2?down:0xffffff);
    }
    S.stock(d===1?4:5).gilt(.136);
    S.rod([d*.128,.249,.011],[d*.157,.069,.036],.051,.043,orange,4,false);
    S.lathe([[.024,.111,.141,d*.149,-.038],[.073,.117,.151,d*.149,-.041],[.127,.051,.068,d*.144,.013]],
       6,beak,Math.PI/6);
 }
 return S.reset();
}
