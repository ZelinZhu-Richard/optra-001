/* The weapon keeps a fragment of the story of the person who gave
   it away. The tips end at the same coordinates used by the sweeps. */
function crewBreadknife(S){
 const h=0xff681a,brass=0xe59a33,c=0x84142b;
 crewGrip(S,0,-.161,.098,.026);
 S.hoop([0,-.197,0],[0,0,1],.044,.009,crewGold,16,5);
 S.rod([0,-.204,0],[0,-.311,0],.015,.027,c,7);
 S.gilt(1.711).badge(0,-.29,0,.034,.059,.023,h,crewGold).gilt(0);
 crewEdgeFold(S,[[0,.114,.054,.069,.037],[0,.27,.122,.11,.046],[.008,.641,.106,.106,.041],
    [.003,.996,.079,.131,.039],[-.011,1.27,.054,.139,.033],[-.01,1.419,.043,.079,.031],
    [0,1.53,0,0,0]],0xc42915,crewBronze,0xffc23a,2.14);
 for(let j=0;j<11;j++){
    const y=.259+j*.093,x=-.105+j*.00472;
    S.plate([x+.026,y,-.003],[x-.056,y+.098,0],[x+.019,y+.087,0],.018,crewGold,c);
 }
 for(const d of [-1,1]){
    S.strip([[0,.144,0],[d*.112,.169,0],[d*.243,.161,0],[d*.332,.304,0]],
       [.057,.074,.037,0],[.061,.056,.031,0],[0,0,1],brass,c,crewGold);
    // Herringbone grains and a long stalk of wheat run up the blade.
    S.rod([.016,.218,.046*d],[.093,1.176,.032*d],.009,.004,crewGold,6);
    for(let i=0;i<14;i++){
       const y=.273+i*.058,yaw=i%2?-1:1,x=.016+i*.00493;
       S.gilt(1.514).plate([x,y,d*.045],[x+.041*yaw,y+.109,d*.05],
          [x,y+.052,d*.057],.007,i%2?crewFoil:h,c);
    }
    S.gilt(0);
 }
 crewGem(S,0,.127,0,.086,c,h);
}
function crewSwallowLimb(S,d){
 const ink=0x062d44,blue=0x08bd99,light=0x8dffbd,flame=0xf3383e;
 const p=(y,z,x=0)=>[x,y*d,z];
 const spine=[p(0,.014),p(.241,-.102),p(.414,-.168),p(.648,.046),p(.761,.202),p(.874,.053)];
 S.strip(spine,[.028,.046,.037,.041,.055,0],.033,[1,0,0],ink,crewOld,crewGold);
 for(let i=0;i<5;i++){
    const y=.233+i*.081;
    S.plate(p(y,-.059),p(.684+i*.049,-.493+i*.144),p(.696,.102),.027,i%2?blue:crewBlank,ink);
    S.rod(p(y,-.054),p(.684+i*.049,-.493+i*.144),.013,.002,crewGold,6);
 }
 S.strip([p(.316,-.072),p(.484,-.271),p(.572,-.363),p(.473,-.619),p(.63,-.733)],
    [.024,.057,.051,.022,0],.017,[1,0,0],flame,crewWine,crewBlank);
 S.gilt(1.793).line(spine.map(([x,y,z])=>[x+.036,y,z]),[.008,.013,.01,.008,.011,.002],light,5);
 S.gilt(0).hoop(p(.464,-.159),[1,0,0],.121,.014,crewGold,18,5);
 S.gilt(1.65).jewel(0,.464*d,-.159,.041,.086,.067,light,8,5).gilt(0);
 S.rod(p(.723,.108),p(.764,.203),.017,.038,crewGold,7);
}
function crewMargins(S,d){
 const pale=0x89fdff,blue=0x263e9b,purple=0x56156f;
 const tint=d>0?pale:0xff98e6,ink=d>0?blue:purple;
 crewGrip(S,2,-.128,.117,.021);
 S.hoop([0,-.166,0],[0,0,1],.05,.016,crewGold,13,5);
 S.strip([[0,-.16,0],[-.056,-.264,0],[-.153,-.302,0],[-.156,-.386,0]],
    [.017,.047,.033,0],.016,[0,0,1],ink,crewOld,tint);
 // The halves of a split pen nib correspond to the two writers.
 crewEdgeFold(S,[[0,.106,.071,.053,.021],[0,.277,.116,.079,.034],
    [-.043,.413,.087,.057,.031],[-.064,.65,.068,.033,.019],[0,1.04,0,0,0]],ink,crewGold,tint,2.314);
 crewEdgeFold(S,[[.028,.19,.027,.046,.013],[.074,.397,.042,.061,.014],[.096,.596,.067,.043,.018],
    [.051,.87,.028,.026,.011],[0,1.04,0,0,0]],ink,tint,crewFoil,1.791);
 for(const sign of [-1,1]){
    const x=.163*sign;
    S.strip([[0,.146,0],[x*.729,.13,0],[x,.177,0],[x*1.071,.329,0]],
       [.023,.052,.031,0],.028,[0,0,1],ink,crewGold,tint);
    S.gilt(1.934).badge(x,.204,0,.017,.054,.029,tint,crewGold).gilt(0);
 }
 crewGem(S,0,.17,0,.069,ink,tint);
}
function crewCopperMoon(S){
 const copper=0xc05921,ink=0x183238,turq=0x157164,hot=0xffd554;
 crewGrip(S,3,-.462,.261,.051);
 S.lathe([[-.531,.063,.071,0,0,crewGold],[-.427,.07,.067,0,0,ink],
    [.201,.054,.056,0,0,crewGold],[.266,.104,.101,0,0,copper],[.433,.113,.1,0,0,turq],
    [1.173,.078,.086,0,0,crewBronze],[1.357,.17,.178,0,0,ink],[1.913,.118,.119,0,0,copper],
    [2,.094],[2.09,0]],10,ink);
 S.hoop([0,-.586,0],[0,0,1],.096,.026,crewGold,18,6);
 S.rod([-.436,.566,0],[.436,.566,0],.071,.071,ink,9);
 for(const d of [-1,1]){
    S.rod([d*.315,.566,0],[d*.398,.566,0],.086,.093,copper,8);
    S.rod([d*.409,.566,0],[d*.448,.566,0],.092,.111,crewGold,9);
    const arc=[[0,1.936,0],[d*.256,1.911,0],[d*.501,1.79,0],[d*.674,1.51,0],
       [d*.705,1.286,0],[d*.622,1.042,0],[d*.484,.931,0]];
    S.strip(arc,[.136,.14,.15,.136,.114,.067,0],[.094,.096,.081,.074,.061,.044,0],
       [0,0,1],turq,ink,crewGold);
    S.plate([.531*d,1.247,.013],[.907*d,1.411,0],[.716*d,.891,0],.137,copper,crewOld);
    S.plate([.635*d,1.213,.084],[.917*d,1.423,.049],[.717*d,.892,.049],.046,crewGold,turq);
    for(const side of [-1,1]){
       S.gilt(1.823).line(arc.map(([x,y],i)=>[x,y,side*(.101-.01*i)]),
          [.026,.019,.021,.026,.02,.011,.003],hot,5).gilt(0);
       S.rod([.046*d,.298,.081*side],[.076*d,1.376,.101*side],.013,.022,crewGold,7);
    }
    crewDial(S,0,1.552,.126*d,.392,d,12,copper);
    S.gilt(1.735).badge(0,1.552,.202*d,.156,.201,.067*d,crewGold,ink).gilt(0);
    for(let i=0;i<4;i++)S.rod([.211*d,1.47+i*.056,-.135],[.211*d,1.47+i*.056,.135],.015,.018,hot,6);
 }
 crewGem(S,0,.543,0,.111,ink,hot);
}
