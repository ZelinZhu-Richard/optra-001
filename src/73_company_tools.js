function crewShear(S,d){
 S.hoop([d*.081,-.17,0],[0,0,1],.113,.028,crewWine,13,5);
 S.rod([d*.098,-.082,0],[0,.214,0],.039,.03,crewGold,6);
 S.jewel(0,.186,0,.084,.073,.061,crewOld,8,4);
 crewEdgeFold(S,[[0,.234,.042,.033,.024],[.04*d,.357,.097,.073,.033],[.037*d,1.13,.047,.056,.024],
    [0,1.52,0,0,0]],0xd0e9ee,0x506784,0xffeee0);
 S.gilt(1.46).line([[0,.216,-.042],[.041*d,.451,-.039],[0,1.391,-.013]],[.014,.012,0],crewRed,4);
}
function crewPike(S){
 S.rod([0,-.653,0],[0,2.183,0],.032,.042,crewCoal,8);
 S.rod([0,-.894,0],[0,-.631,0],0,.078,crewGold,7);
 for(const y of [-.536,.316,1.61,1.84]){
    S.rod([0,y,0],[0,y+.073,0],.062,.067,crewOld,8);
    S.rod([0,y+.06,0],[0,y+.083,0],.077,.074,crewGold,8);
 }
 crewEdgeFold(S,[[0,1.923,.02,.02,.031],[0,2.117,.176,.176,.092],[0,2.341,.084,.084,.053],
    [0,2.871,0,0,0]],crewPearl,crewRed,crewGold,1.952);
 for(const d of [-1,1]){
    S.strip([[0,1.841,0],[.125*d,1.873,0],[.204*d,2.006,0],[.238*d,2.279,0]],
       [.053,.043,.037,0],[.046,.03,.019,0],[0,0,-1],0x35356b,crewOld,crewGold);
    S.plate([0,1.583,0],[.017*d,1.793,0],[.371*d,1.281,.057],.016,crewWine,crewRed);
 }
 crewGem(S,0,2.073,.092,.067,crewRed,crewGold);
}
function crewCrossbow(S){
 S.strip([[0,-.329,0],[0,-.061,0],[0,.139,0],[0,.46,0],[0,.72,0]],
    [.069,.071,.059,.05,0],[.069,.078,.068,.054,0],[0,0,-1],crewWine,crewBlack,crewOld);
 S.rod([0,-.09,.067],[0,.846,.067],.019,.013,crewGold,5);
 for(const d of [-1,1]){
    S.strip([[.018*d,.417,0],[.239*d,.446,0],[.466*d,.366,0],[.71*d,.052,0]],
       [.049,.069,.044,.022],[.061,.043,.037,.022],[0,0,-1],crewRed,crewWine,crewGold);
    for(let j=0;j<3;j++){
       const x=.187+.096*j,y=.379+.073*j;
       S.plate([x*d,.407,.021],[(x+.087)*d,.32,.012],[(x+.24)*d,y,.088],.012,j%2?crewRed:crewPearl,crewOld);
    }
    S.rod([0,-.066,.09],[.706*d,.05,.011],.008,.006,crewFoil,4);
    S.gilt(2.33).plate([0,.958,.07],[.091*d,.711,.071],[0,.747,.07],.026,crewRed,crewGold).gilt(0);
 }
}
function crewShieldPanel(S){
 S.slab([[-.306,-.676],[.307,-.663],[.404,-.517],[.433,.438],[.246,.691],
   [-.247,.691],[-.423,.449],[-.417,-.492]],.151,crewGold,crewBronze);
 for(const d of [-1,1]){
    const a=[0,.598,-.105],b=[.387*d,.429,-.09],c=[.364*d,-.497,-.091],e=[0,-.633,-.153],f=[0,.069,-.218];
    S.plate(a,b,f,.017,crewOld,crewWine).plate(b,c,f,.016,crewCoal,crewWine).plate(f,c,e,.018,crewWine,crewBronze);
    S.rod([d*.306,.377,-.053],[d*.309,-.513,-.084],.039,.044,crewOld,7);
    for(let j=0;j<5;j++)crewRivet(S,d*.31,j*.182-.426,-.116,.029);
    S.plate([.301*d,.446,-.102],[.342*d,.854,-.11],[.113*d,.599,-.127],.063,crewBronze,crewGold);
 }
 crewDial(S,0,.071,-.23,.26,-1,10);
 S.gilt(1.7).badge(0,-.393,-.188,.051,.162,-.016,crewRed,crewGold);
}
function crewGuardHammer(S){
 S.rod([0,-.115,0],[0,1.079,0],.041,.059,crewBronze,7);
 S.lathe([[.567,.046,.058,0,0,crewOld],[.689,.136,.147,0,0,crewBlack],[.771,.161,.166,0,0,crewGold],
    [.836,.231,.206,0,0,crewCoal],[1.071,.207,.202,0,0,crewOld],[1.126,.197,.191,0,0,crewGold],[1.272,0]],8,crewGold);
 for(let i=0;i<6;i++){
    const a=i*TAU/6;
    S.at(.187*Math.sin(a),.95,.187*Math.cos(a),a).plate([0,-.279,0],[0,.197,0],[0,.086,.14],.059,crewOld,crewGold);
 }
}
function crewSpellbook(S){
 for(const d of [-1,1]){
    S.at(0,0,0,-d*.496,-.376).box(d*.252,0,0,.513,.598,.114,0x34154e)
       .box(d*.253,0,-.071,.47,.534,.091,crewPaper)
       .box(d*.254,0,-.137,.51,.601,.035,crewWine);
    for(const h of [-1,1])S.plate([.531*d,.318*h,-.161],[.35*d,.293*h,-.169],[.527*d,.113*h,-.163],.017,crewGold,crewOld);
    S.rod([.074*d,-.26,-.173],[.074*d,.26,-.173],.017,.017,crewGold,5);
    crewDial(S,d*.289,0,-.169,.144,-1,5,0xd0e9ee);
 }
}
function crewBroadside(S){
 S.rod([0,-.393,0],[0,1.771,0],.047,.086,crewBlack,8);
 for(const y of [-.391,.139,.551,.761]){
    S.rod([0,y,0],[0,y+.053,0],.086,.091,crewGold,9);
 }
 S.jewel(0,-.446,0,.096,.092,.094,crewOld,9,5);
 // A ship's brass rib drawn to a sword point.
 crewEdgeFold(S,[[0,.37,.059,.109,.083],[-.074,.558,.157,.191,.095],[-.144,1.331,.153,.279,.101],
    [-.176,1.815,.116,.276,.1],[-.172,2.071,.204,.184,.087],[.017,2.411,0,0,0]],
    0x56152e,crewGold,0xff6322,2.251);
 for(const d of [-1,1]){
    S.strip([[0,.27,0],[.198*d,.337,0],[.299*d,.446,0],[.37*d,.671,0]],
       [.061,.093,.061,0],[.087,.067,.039,0],[0,0,-1],crewGold,crewBronze,crewOld);
    S.line([[-.016,.357,.061*d],[-.102,.841,.11*d],[-.166,1.871,.107*d],[0,2.383,0]],
       [.022,.02,.014,.001],crewGold,6);
    for(let j=0;j<4;j++)S.badge(-.086-j*.019,.76+j*.262,d*.116,.036,.116,d*.022,crewGold,crewRed);
 }
 for(let j=0;j<3;j++){
    const y=.69+j*.376;
    S.plate([-.17,y,0],[-.258,y+.327,0],[-.419,y+.433,.019],.068,crewCoal,crewGold);
 }
 crewGem(S,0,.351,0,.146,crewRed,crewFoil);
}
function crewDeckGun(S){
 S.lathe([[-.167,.071,.081,0,0,crewBronze],[-.074,.159,.161,0,0,crewBlack],[.243,.144,.139,0,0,crewGold],
    [.285,.153,.151,0,0,crewCoal],[.476,.123,.118,0,0,crewOld],[.517,.151,.154,0,0,crewGold],
    [.581,.154,.157,0,0,crewBlack],[.591,.125,.124]],12,crewBlack);
 S.hoop([0,.597,0],[0,1,0],.113,.019,crewOld,14,5);
 S.gilt(2.247).jewel(0,.59,0,.093,.019,.086,crewRed,8,4).gilt(0);
 for(const d of [-1,1])S.box(.145*d,.128,0,.041,.247,.054,crewBronze,crewGold);
}
function crewShipWheel(S){
 S.hoop([0,0,0],[0,0,1],.741,.056,crewOld,32,6)
    .hoop([0,0,.027],[0,0,1],.587,.021,crewGold,32,5);
 for(let j=0;j<8;j++){
    const x=Math.sin(TAU*j/8),y=Math.cos(TAU*j/8);
    S.rod([0,0,0],[x*.909,y*.909,0],.027,.047,crewBronze,6)
     .rod([x*.813,y*.813,0],[x*.979,y*.979,0],.048,.036,crewGold,7);
    S.gilt(1.931).jewel(.972*x,.972*y,0,.071,.074,.081,crewRed,8,4).gilt(0);
 }
 crewDial(S,0,0,.067,.312);
}
function crewSoldier(g,k){
 const u=crewMachines[k];
 g.joint('root','frame',0,u.hip,0,S=>crewChassis(S,k));
 g.joint('frame','head',0,.831,-.03,S=>crewVisage(S,k));
 for(const d of [-1,1]){
    for(const [i,b] of ['leg','shin','shoe','arm','fore'].entries()){
       g.joint('root',b+d,0,0,0,S=>crewMachineLimb(S,k,i,d));
    }
    if(k==='snip')g.joint('root','tool'+d,0,0,0,S=>crewShear(S,d));
    if(k==='harrow')g.joint('root','tool'+d,0,0,0,d===1?crewBroadside:crewDeckGun);
    if(k==='wall')g.joint('root','tool'+d,0,0,0,d===1?crewGuardHammer:crewShieldPanel);
 }
 if(k==='binder')g.joint('frame','book',0,.367,-.611,crewSpellbook);
 if(k==='quill')g.joint('root','tool1',0,0,0,crewCrossbow);
 if(k==='lance')g.joint('root','tool1',0,0,0,crewPike);
 if(k==='harrow'){
    g.joint('frame','wheel',0,.673,.536,crewShipWheel);
    for(const d of [-1,1])for(let k=0;k<2;k++)
       g.joint('frame','gun'+d+'/'+k,.628*d,.439+.331*k,.182,crewDeckGun);
 }
}
function crewDummy(g){
 g.joint('root','post',0,0,0,S=>{
    S.lathe([[0,.44,.44,0,0,crewOld],[.063,.45,.45,0,0,0x704029],[.137,.412,.387,0,0,crewGold],
       [.158,.34,.322,0,0,0x76351f],[.211,.121,.119],[1.951,.119,.123,0,0,crewOld],[2.011,.086,.087]],10,crewBronzed);
    S.rod([-.61,1.269,0],[.61,1.269,0],.084,.078,0x9d5e33,8);
    for(const d of [-1,1])S.rod([d*.577,1.269,0],[d*.617,1.269,0],.086,.092,crewGold,7);
 });
 g.joint('root','target',0,1.226,-.16,S=>{
    S.rod([0,0,.006],[0,0,-.106],.55,.529,0xc28141,14);
    for(let k=0;k<4;k++)S.hoop([0,0,-.123],[0,0,1],.469-.089*k,.041,k%2?crewWine:crewPaper,18,5);
    crewDial(S,0,0,-.168,.169,-1,6);
 });
}
