/* At midnight the two great hands go back on the clock. It leaves
   an ordinary watchmaker and a daughter a little taller than her. */
function crewArchiveRelative(mara){
 const ink=mara?{
    ...crewOrlaInk,skin:0xc57d53,shade:0x884035,lip:0x923438,red:0xbd5e52,
    brow:0x463442,hair:0xcfbcc2,shadeHair:0x63475e,gloss:0xffedd5,
    base:0xac1e24,lite:0xfa491c,trim:0xffbf52,deep:0x4e1934,lace:0xffebbc
 }:crewOrlaInk;
 const person={town:mara?8:9,face:1,sash:ink.trim,scale:mara?1.119:1.039,width:mara?1.12:1,x:0,y:0,z:0};
 return crewCivilRig(person,{ink,pattern:mara?'mara':'orla-at-home',coat:crewArchiveCoat,
    palm:crewArchiveFingers,props:mara?crewArchivePacket:null,
    hair:mara?crewMaraHair:(S,o,p)=>crewOrlaHair(S,p)});
}
function crewArchiveCoat(S,o,p){
 const mute=o.town===8,apron=mute?p.base:p.lite;
 S.satin(.57).lathe([[-.49,.303,.241,0,.018,p.deep],[-.468,.311,.242,0,.016,p.trim],
    [-.447,.306,.232,0,.013,apron],[-.112,.214,.153,0,.003,p.deep],
    [.003,.169,.151,0,.008,p.base],[.187,.181,.154,0,-.011,p.base],
    [.287,.175,.158,0,-.014,p.base],[.343,.211,.153,0,-.018,p.base],
    [.425,.162,.113,0,-.012,p.lite],[.443,.076]],16,p.base,.016,.026);
 S.rod([0,.392,0],[0,.564,0],.073,.062,p.skin,10);
 for(const d of [-1,1]){
    S.plate([d*.159,.407,-.121],[.036*d,.44,-.098],[0,.158,-.188],.016,mute?p.lite:p.lace,p.deep);
    S.rod([.039*d,.43,-.117],[0,.162,-.189],.006,.007,p.trim,5);
    S.strip([[d*.055,.162,-.165],[d*.041,.04,-.158],[d*.096,-.122,-.146],[d*.161,-.336,-.181],[d*.207,-.465,-.187]],
       [.029,.028,.047,.053,.064],.014,[0,0,-1],apron,p.deep,p.trim);
    for(let j=0;j<3;j++)S.jewel(d*.051,.093+j*.061,-.176-.003*j,.012,.014,.01,crewGold,8,5);
 }
 S.lathe([[-.026,.184,.17,0,0,p.deep],[.012,.182,.169,0,0,p.deep],
    [.031,.178,.163,0,0,p.trim],[.044,.172,.16]],14,p.deep);
 S.box(0,.004,-.174,.082,.049,.029,crewOld,crewGold);
 if(mute){
    // Her old red duffel trimmed with two loops of gold wool.
    S.hoop([0,.413,0],crewUp,.129,.056,0xe66a13,16,6);
    S.hoop([0,.448,.017],crewUp,.14,.047,p.trim,16,6);
    S.strip([[.081,.437,-.115],[.139,.39,-.168],[.124,.279,-.169],[.161,.161,-.154],[.177,.089,-.116]],
       [.067,.064,.067,.057,.046],.023,[0,0,-1],[p.trim,p.trim,0xee9423,p.trim],crewOld,p.lace);
    for(let i=0;i<5;i++){
       const x=i*.02+.123;
       S.rod([x,.101,-.124],[x+.017,.043+.013*Math.cos(i),-.14],.007,.004,p.trim,5);
    }
 }else{
    S.hoop([0,.42,.01],crewUp,.117,.037,p.trim,14,7);
    S.rod([0,.311,-.199],[0,.311,-.221],.072,.066,crewGold,18);
    S.rod([0,.311,-.221],[0,.311,-.224],.053,.053,p.lace,18);
    S.rod([0,.311,-.226],[.016,.346,-.226],.008,.006,p.deep,6);
    S.rod([0,.311,-.227],[-.027,.305,-.227],.007,.004,p.deep,6);
    S.jewel(0,.311,-.23,.012,.012,.009,p.trim,8);
 }
}
function crewMaraHair(S,o,p){
 // Combed with the same parting as her mother, now in silver.
 const pale=p.hair,deep=p.shadeHair;
 S.satin(.76).lathe([[-.175,.096,.078,0,.101],[-.066,.193,.134,0,.081],
    [.035,.198,.149,0,.047],[.108,.186,.182,0,.021],[.163,.146,.143,0,.018],
    [.183,.121,.117,0,.021],[.201,.063,.071,0,.026],[.21,0,0]],18,deep);
 S.jewel(-.043,-.044,.177,.138,.154,.111,deep,14,8);
 for(const d of [-1,1]){
    for(let j=0;j<8;j++){
       const n=j*.026,z=.099-n;
       const col=j%3===1?0xffe6d1:j%2?0xb699ad:pale;
       S.strip([[.051,.189,z*.697],[d*.091,.179,z],[.161*d,.105,z+.013],[.187*d,.041,z+.051],
          [.172*d,-.059,z+.116],[.081*d,-.122,z*.553+.174],[-.024,-.113,.217]],
          [.038,.043,.044,.041,.036,.042,0],[.029,.034,.038,.038,.047,.043,.006],
          [d,.25,0],col,deep,j%3?col:p.gloss);
    }
    S.strip([[.114*d,.123,-.114],[.163*d,.064,-.099],[.168*d,-.013,-.084],
       [.151*d,-.069,-.086],[.169*d,-.146,-.061],[.18*d,-.153,-.085]],
       [.027,.044,.021,.024,.015,0],.022,[0,0,-1],pale,deep,p.gloss);
    // Laugh lines and separate enamel spectacle frames.
    S.at(.112*d,-.042,-.116,-d*.786,-.181);
    for(let k=0;k<2;k++){
       const y=-.007*k;
       S.strip([[0,y,-.002],[.018*d,y-.009,-.008],[.031*d,y-.013-.004*k,-.001]],
          [0,.002,0],.001,[0,0,-1],p.shade,p.shade);
    }
    S.reset().gilt(.544);
    S.hoop([.071*d,-.032,-.173],[-.231*d,0,1],.062,.0048,0x532831,20,6);
    S.hoop([.071*d,-.032,-.176],[-.231*d,0,1],.059,.0021,p.foil,20,5);
    S.rod([.132*d,-.023,-.154],[.18*d,-.004,-.013],.005,.004,crewOld,7);
    S.jewel(.138*d,-.021,-.157,.008,.008,.006,crewGold,7,4);
    S.rod([.012*d,-.027,-.189],[0,-.019,-.184],.004,.004,crewGold,7);
    S.gilt(0);
 }
 for(let j=0;j<5;j++){
    const x=j*.018;
    S.strip([[.123,.161,.044],[.098,.169+x*.441,-.061],[.031-x*.617,.117+x,-.161+x*.731],
       [-.081-x,.087+x*.746,-.167+x*.728],[-.141-x*.431,.046+x,-.091+x*.63],[-.176,.014+x,-.056+x]],
       [.012,.037,.038,.034,.029,0],[.015,.042,.022,.026,.019,0],
       [0,0,-1],j===1?p.gloss:j===3?0xd6a5ab:pale,deep,p.gloss);
 }
 // A brass safety pin in the form of a swallow.
 S.rod([.14,.097,-.133],[.187,.07,-.066],.006,.005,crewGold,6);
 S.badge(.156,.096,-.122,.019,.038,-.012,p.trim,crewGold);
 S.badge(.156,.096,-.134,.009,.018,-.007,crewOrlaInk.gem,crewGold);
}
function crewArchiveFingers(S,d,p){
 S.satin(.82).jewel(0,-.031,0,.034,.058,.05,p.skin,10,6);
 S.jewel(-.012*d,-.034,-.027,.032,.041,.033,p.skin,9,4);
 for(let i=0;i<4;i++){
    const z=(i-1.5)*.0243,k=i===3?.744:i===1?1.04:.912;
    const a=[0,-.057,z],b=[d*.003,-.061-.046*k,z*1.047];
    const c=[-.017*d,-.061-.081*k,z*.926];
    S.rod(a,b,.015,.012,p.skin,7);
    S.jewel(...b,.012,.014,.011,p.skin,7,4);
    S.rod(b,c,.012,.009,p.skin,7);
    S.jewel(...c,.009,.012,.01,p.skin,6,4);
 }
 S.rod([-.024*d,-.022,-.039],[-.047*d,-.052,-.046],.019,.015,p.skin,8);
 S.rod([-.047*d,-.052,-.046],[-.059*d,-.074,-.024],.015,.012,p.skin,8);
 S.jewel(-.059*d,-.074,-.024,.011,.014,.013,p.skin,6,4);
 S.rod([0,.016,0],[0,.026,0],.051,.052,crewGold,10);
}
function crewArchivePacket(g,o,p){
 g.joint('root','cards',0,0,0,S=>{
    const red=0xbe2e2b,cotton=0xd38238;
    for(let i=0;i<13;i++){
       S.at(.014*Math.sin(i*2.26),.0115*i,.007*Math.sin(i*5.679),.056*Math.sin(i*.937));
       S.box(0,0,0,.289,.011,.173,[p.lace,p.foil,0xffe7bf,0xffa867,0xfff3c8][i%5]);
    }
    S.reset();
    S.plate([-.143,.147,-.086],[.143,.147,-.086],[0,.147,.016],.003,p.lace,cotton);
    S.box(0,.069,0,.024,.164,.186,red);
    S.box(0,.07,0,.304,.161,.022,red);
    for(const d of [-1,1]){
       S.hoop([d*.047,.171,0],[d*.272,0,-1],.032,.009,red,12,6);
       S.strip([[0,.182,0],[d*.043,.179,.049],[d*.083,.156,.083],[d*.071,.097,.112]],
          [.024,.019,.017,.023],.006,[0,1,0],red,p.deep,p.trim);
    }
    S.jewel(0,.175,0,.022,.019,.023,cotton,8,4);
 });
}
