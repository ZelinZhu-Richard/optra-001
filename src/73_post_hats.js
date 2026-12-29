/* The shape of the tool identifies the house from across the road. */
function postHat(s,p,k){
 const gold=crewGold,old=crewOld,cream=p.lace;
 if(k===0){
    // Rush hat with an over-and-under weave and a dark green binding.
    s.at(0,.005,.015,.13,-.092,.067);
    s.lathe([[.055,.41],[.071,.427],[.092,.423],[.193,.216],[.234,.131],[.251,.028]],
       32,(i,j)=>j===1?p.dark:j===2?p.base:(i+j)%2?0xe78c2c:0xffc956,.061,.04);
    s.hoop([0,.107,0],[0,1,0],.386,.0071,0xf6c764,22,4);
    s.hoop([0,.152,0],[0,1,0],.302,.009,p.base,22,4);
    s.gilt(.321).jewel(0,.252,0,.043,.024,.043,old);
    s.reset();
    for(const d of [-1,1]){
       s.line([[.209*d,.117,-.052],[.15*d,-.122,-.081],[0,-.223,-.076]],
          [.009,.006,.011],0x623b27,5);
    }
    return;
 }
 if(k===1){
    s.lathe([[.092,.212,.217],[.109,.222,.229],[.143,.167],[.201,.169],
       [.294,.125],[.351,.033],[.371,0]],16,
       (i,j)=>[p.dark,gold,p.deep,0xf35312,i%2?0xf98e25:p.base,old][j-1],.13,.087);
    s.at(0,.116,-.095,-.137,-.171,.03);
    s.lathe([[-.013,.28,.192],[.005,.284,.198],[.022,.254,.179],[.054,.181,.138]],16,
       (i,j)=>j===1?p.dark:j===2?0xffcc5e:0xe75517);
    s.reset().gilt(.755).jewel(0,.373,0,.057,.041,.057,gold,9,4);
    s.at(-.021,.21,-.168,-.176,-.339);
    s.badge(0,0,0,.063,.093,-.027,cream,gold);
    s.badge(0,0,-.012,.076,.046,-.02,cream,0xffc65b);
    return;
 }
 if(k===2){
    // Offset top and slight scallop keep the folded leaf open above the
    // eyes. Alternate panels catch the light of Vellum Falls.
    s.at(0,.041,.014,.071,-.061,.049);
    for(let j=0;j<14;j++){
       const point=(h,r,y)=>[Math.sin(h*TAU/14)*r,y,-Math.cos(h*TAU/14)*r];
       const a=point(j,.418,.023),b=point(j+1,.418,.023),tip=point(j+.5,.474,-.014);
       const high=[-.052,.253,.076],rib=point(j+.5,.266,.126);
       s.tri(a,tip,rib,0x219378).tri(tip,b,rib,0x3ebb79).tri(a,rib,high,0x128979)
          .tri(high,rib,b,0x3bac69).tri(b,high,a,0x166358);
       s.line([high,rib,tip],[.009,.006,.001],0x8ae582,5);
    }
    s.line([[-.052,.251,.076],[-.084,.326,.089],[-.126,.338,.129]],[.034,.023,.006],0x1b5e49,6);
    return;
 }
 if(k===3){
    s.satin(.289).lathe([[.069,.216],[.081,.228],[.123,.232],[.157,.21],[.186,.161]],
       16,(_,j)=>[gold,p.dark,0xe2272c,cream][j-1]);
    s.at(0,.157,-.153).badge(0,0,-.037,.053,.072,-.024,0xffbf3b,0xe22a14);
    s.reset();
    // One small paper crane nested in the headband.
    const b=[0,.226,-.077];
    s.line([b,[0,.238,-.134],[0,.32,-.261],[0,.309,-.296]],[.107,.05,.034,.024],0xffecd6,5);
    s.rod([0,.323,-.29],[0,.21,-.351],.026,0,0x532c32,5);
    s.jewel(0,.328,-.263,.045,.028,.05,0xd93028,8,4);
    crewLeafFold(s,b,[.102,.174,.131],[0,.352,.373],[-.102,.174,.131],p.lace,0xc2743f,[0,.073,0]);
    return;
 }
 // A soft, flour-stained cap and a copper wheel.
 s.at(.024,.022,.028,.009,-.044,-.091);
 s.lathe([[.034,.198],[.067,.223],[.118,.226],[.13,.226],[.14,.257],
   [.224,.302],[.312,.234],[.349,.114],[.336,.022]],24,(i,j)=>
      j===1?0xe29335:j===2?0xf6e2bd:j===3?p.deep:i%2?0xf3d2a1:0xfff4d6,.172,.104);
 s.gilt(.496).hoop([0,.069,0],[0,1,0],.218,.011,gold,17,4);
}
function postTrade(s,p,k){
 if(k===0){
    s.at(-.187,.146,-.014,-.17,-.64,.471);
    for(let i=0;i<3;i++){
       const x=(i-1)*.047,h=.153+.043*i;
       s.line([[0,0,0],[x,.08,0],[x*1.64,h,-.02]],[.006,.006,.003],p.trim,5);
       s.jewel(x*1.63,h,-.016,.017,.077,.016,i%2?0xda6921:0x87442a,6,4);
    }
 }else if(k===1){
    for(const d of [-1,1]){
       s.at(d*.241,.126,.021,0,0,.064*d);
       s.line([[0,0,0],[0,-.169,-.031],[0,-.286,-.029]],[.011,.003,.006],crewOld);
       s.gilt(.95).jewel(0,-.196,-.034,.036,.046,.037,0xffad23,7,4);
       s.gilt(.32).badge(0,-.252,-.029,.029,.065,-.016,0xffdd61,p.lite);
    }
 }else if(k===2){
    s.at(-.238,.145,-.246,.6,.206,.191);
    for(let i=0;i<7;i++){
       const c=Math.cos(i*TAU/7),b=Math.sin(i*TAU/7);
       s.jewel(.069*c,.069*b,-.016,.054,.055,.026,i%2?p.lace:0xffffff,7,4);
    }
    s.gilt(.36).jewel(0,0,-.042,.051,.051,.041,0xffac13,9,4);
    s.gilt(.49).line([[-.063,-.067,-.021],[-.064,-.127,-.017],[-.067,-.174,.003]],.005,p.lace,5);
    s.jewel(-.067,-.206,.003,.025,.04,.026,p.trim,8,4);
 }else if(k===3){
    for(const d of [-1,1]){
       const a=[.036*d,.173,-.138],b=[.134*d,.201,.143],c=[.487*d,.509,.016],f=[.281*d,.144,-.053];
       crewLeafFold(s,a,b,c,f,0xfff5d4,0xf7b47e,[d*.033,-.02,-.091],.005);
       crewLeafFold(s,[.142*d,.19,.107],[.211*d,.141,.136],[.434*d,.383,.113],[.283*d,.28,.049],
          0xffffff,0xbb5169,[d*.053,.027,-.028]);
       s.line([f,c],[.026,.004],0xf45625,4);
    }
 }else{
    s.at(-.081,.162,-.212,-.189,-.204,-.072);
    for(let i=0;i<6;i++){
       const a=i*TAU/6,x=Math.cos(a),y=Math.sin(a);
       s.tri([0,0,0],[x*.079,y*.079,-.013],[x*.046-y*.034,y*.046+x*.034,.006],i%2?p.base:crewGold);
    }
    s.jewel(0,0,-.017,.02,.02,.021,crewOld,7,4);
 }
}
