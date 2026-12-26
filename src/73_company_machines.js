/* The censor's soldiers wear a flat porcelain mask over a hollow
   body. Everything is sized to a two metre paper doll before posing. */
const crewRed=0xff351b,crewWine=0x9f1530,crewBlack=0x170f27,crewCoal=0x271a33;
const crewBronzed=0x795049,crewPearl=0xfaf0c7,crewGloom=0x443c54;
const crewMachines={
 snip:   {c:0xcc2134,d:0x7b1327,edges:0xd0e9ee,span:.289,hip:.724,head:1.19},
 lance:  {c:0x35356b,d:0x181935,edges:crewGold,span:.278,hip:.791,head:.93},
 quill:  {c:0xe15c2a,d:0x712135,edges:crewPaper,span:.256,hip:.749,head:1.04},
 wall:   {c:0x795043,d:0x392338,edges:crewGold,span:.408,hip:.69,head:.98},
 binder: {c:0x7b337f,d:0x281f50,edges:0xd0e9ee,span:.273,hip:.628,head:1.02},
 harrow: {c:0xa5212c,d:0x340e27,edges:crewGold,span:.423,hip:.699,head:.916}
};
function crewRivet(S,x,y,z,r,c=crewGold){
 S.jewel(x,y,z,r,r,r*.91,c,6,3);
}
function crewDial(S,x,y,z,r,sign=1,teeth=7,col=crewGold){
 S.hoop([x,y,z],[0,0,1],r*.79,r*.117,col,teeth*2,4);
 for(let k=0;k<teeth;k++){
    const a=k*TAU/teeth,cs=Math.sin(a),sn=Math.cos(a);
    S.rod([x+cs*r*.644,y+sn*r*.644,z],[x+cs*r,y+sn*r,z],
       r*.114,r*.091,k%2?crewOld:col,4);
 }
 S.jewel(x,y,z,r*.71,r*.71,r*.291,crewBlack,9,4);
 S.gilt(2.341).badge(x,y,z+r*.313*sign,r*.346,r*.66,r*.071*sign,crewRed,crewWine)
    .badge(x,y,z+r*.418*sign,r*.108,r*.317,r*.099*sign,crewFoil,crewPaper).gilt(0);
}
function crewVisage(S,k){
 const u=crewMachines[k],boss=k==='harrow',helm=k==='wall',skew=k==='snip';
 const tint=helm?0xe8c475:crewPearl;
 S.lathe([[-.207,.091,.11,0,-.017],[-.064,.212,.187,0,.014],
    [.061,.244,.22,0,.012],[.184,.194,.173,0,.043],[.218,.119,.129,0,.041]
 ],10,crewBlack,.314);
 for(const d of [-1,1]){
    const a=[.011*d,-.231,-.223],b=[.179*d,-.102,-.147],c=[.235*d,.036,-.136],
       f=[.102*d,-.049,-.243],e=[0,-.06,-.284];
    S.plate(a,b,f,.013,tint,u.d).plate(b,c,f,.016,crewPaint(tint,.851),u.d)
       .plate(a,f,e,.008,crewPearl,crewBronze);
    S.tri([.026*d,-.136,-.245],[.146*d,-.081,-.211],[.137*d,-.057,-.212],u.c);
    S.gilt(2.343).strip([[0,-.022,-.245],[.114*d,.004,-.236],[.211*d,.044,-.144]],
       [.012,.027,0],[.016,.021,0],[0,0,-1],crewRed,crewWine,0xffba33).gilt(0);
    S.plate([0,.006,-.268],[d*.25,.064,-.157],[d*.087,.165,-.213],.014,tint,crewBronze);
    S.plate([0,.006,-.268],[0,.158,-.231],[d*.087,.165,-.213],.01,crewPearl,crewGold);
    S.line([[0,.004,-.269],[.124*d,.035,-.226],[.25*d,.061,-.166]],.011,u.edges,5);
    S.plate([.157*d,-.146,-.141],[.244*d,.047,-.121],[.267*d,-.173,.097],.027,u.d,u.c);
    S.at(.227*d,-.006,.009,1.571*d);
    crewDial(S,0,0,.011,.076,1,6,u.edges);
    S.reset();
 }
 if(boss||helm){
    for(let j=-2;j<=2;j++){
       const x=j*.038;
       S.rod([x,-.081,-.275+Math.abs(x)*.273],[x*.618,-.206,-.244+Math.abs(x)*.355],.009,.004,u.d,5);
    }
 }else{
    S.badge(0,-.105,-.282,.017,.049,-.004,u.c,u.d);
 }
 if(boss)crewAdmiralHat(S,u);
 else if(skew){
    S.lathe([[.097,.27,.237,0,0,u.d],[.126,.288,.244,0,0,u.c],
       [.207,.217,.179,0,.01,crewOld],[.235,.16,.149,0,.025]],10,u.c);
    for(const d of [-1,1]){
       S.strip([[d*.107,.118,-.063],[d*.19,.196,-.072],[d*.27,.301,.011],[d*.251,.42,.063]],
          [.091,.083,.044,0],[.042,.052,.031,0],[0,0,-1],crewPearl,u.c,u.d);
    }
    S.gilt(1.5).badge(0,.139,-.25,.056,.071,-.03,crewRed,crewGold).gilt(0);
 }else if(k==='lance'){
    S.lathe([[.091,.253,.224,0,0,crewOld],[.12,.264,.231,0,0,u.d],[.245,.169,.195,0,.031,u.c],
       [.356,.064,.093,0,.041,crewGold],[.399,.031,.034,0,.047]],10,u.c);
    S.strip([[0,.31,.041],[0,.415,.073],[.006,.448,.243],[.013,.414,.411],[.031,.196,.512]],
       [.031,.085,.127,.068,0],[.041,.062,.091,.053,0],[1,0,0],crewWine,u.d,crewRed);
    S.plate([0,.07,-.257],[0,.22,-.169],[0,.468,-.148],.024,u.edges,crewOld);
 }else if(k==='binder'){
    S.lathe([[.08,.234,.229,0,0,crewGold],[.125,.376,.37,0,0,u.d],[.163,.409,.391,0,.024,u.c],
       [.247,.233,.217,0,.073],[.307,.141,.143,0,.108],[.418,.029,.024,0,.212]],16,u.d,.21,.13);
    S.hoop([0,.189,.022],[0,1,.04],.339,.009,crewGold,16,4);
    S.strip([[0,.341,.154],[0,.466,.264],[0,.428,.384],[0,.269,.452]],[.08,.069,.048,0],
       [.052,.068,.031,0],[1,0,0],u.c,u.d,u.edges);
 }else if(k==='quill'){
    S.lathe([[.099,.257,.237,0,0,u.c],[.134,.269,.253,0,0,u.d],[.199,.213,.193,0,.014],
       [.234,.123,.146,0,.075]],10,u.d);
    for(let j=-2;j<=2;j++){
       const x=j*.108,y=.413-.035*Math.abs(j);
       S.strip([[x*.59,.157,.012],[x*.91,.267,.049],[x*1.11,y-.061,.196],[x*1.34,y,.322]],
          [.046,.058,.047,0],[.041,.031,.02,0],[0,0,-1],j%2?u.c:crewWine,u.d,crewPearl);
    }
    for(const d of [-1,1])S.jewel(.116*d,.019,-.226,.063,.046,.022,crewWine,8,4)
       .hoop([.116*d,.019,-.24],[0,0,1],.054,.01,crewGold,8,4);
 }else{
    S.lathe([[.093,.261,.247,0,0,crewGold],[.121,.262,.244,0,0,u.c],
       [.197,.254,.233,0,0,crewOld],[.215,.251,.227,0,0,u.d],[.257,.151,.176]],10,u.d);
    for(const d of [-1,1])S.plate([.157*d,.222,.016],[.23*d,.034,-.21],[.354*d,.342,-.074],.057,u.c,u.edges);
 }
}
function crewAdmiralHat(S,u){
 // A ship in full sail, complete with a prow at the point.
 S.lathe([[.092,.277,.236,0,0,crewGold],[.154,.313,.251,0,0,crewWine],
    [.231,.293,.226,0,.022,u.d],[.286,.164,.174,0,.03]],11,u.d);
 for(const d of [-1,1]){
    const prow=[0,.19,-.349],waist=[.327*d,.226,-.133],peak=[.511*d,.37,.203],back=[0,.272,.366];
    S.plate([0,.078,-.267],prow,waist,.036,crewCoal,crewOld);
    S.plate([0,.078,-.267],[.266*d,.096,.014],waist,.024,crewBlack,u.d);
    S.plate([.266*d,.096,.014],waist,peak,.028,u.c,crewOld);
    S.plate([.266*d,.096,.014],back,peak,.021,crewBlack,u.d);
    S.line([prow,waist,peak,back],[.016,.018,.009,.016],crewGold,5);
    for(let j=0;j<3;j++){
       const h=.031*j;
       S.strip([[.242*d,.145,.089],[(.335+h)*d,.207,.187],[(.443+h)*d,.29-h,.286],[(.521+h)*d,.316-h,.542]],
          [.034,.047,.078,0],[.031,.047,.027,0],[d,.3,-.1],u.c,crewBlack,j===1?crewGold:crewWine);
    }
 }
 S.rod([0,.119,-.179],[0,.534,-.142],.019,.01,crewGold,6);
 S.plate([0,.231,-.214],[0,.508,-.139],[.228,.375,-.071],.019,crewPearl,crewOld);
 S.plate([-.238,.265,-.104],[0,.471,-.14],[0,.221,-.215],.017,0xffd28f,crewWine);
 crewDial(S,0,.193,-.358,.108,-1);
}
function crewChassis(S,k){
 const u=crewMachines[k],boss=k==='harrow',guard=k==='wall',big=boss||guard;
 const w=big?.419:u.span,c=u.c,d=u.d,e=u.edges;
 S.lathe([[-.158,w*1.017,w*.836,0,.019,e],[-.136,w*1.06,w*.856,0,.019,d],[-.037,w*.809,w*.686,0,.012,c],
    [.046,w*.641,w*.529,0,0,crewBlack],[.129,w*.606,w*.511,0,0,c],
    [.245,w*.713,w*.633,0,-.015,d],[.279,w*.912,w*.751,0,-.018,c],
    [.483,w*1.084,w*.813,0,-.024,d],[.601,w*1.091,w*.731,0,.011,e],
    [.62,w*.974,w*.651,0,.018,d],[.674,w*.594,w*.431,0,.023]],12,c,.259,.079);
 S.lathe([[.022,w*.77,w*.636,0,0,crewOld],[.032,w*.796,w*.666,0,0,d],
    [.102,w*.731,w*.586,0,0,e],[.118,w*.723,w*.573]],12,d);
 S.rod([0,.467,0],[0,.829,-.016],.123,.103,crewBronzed,8);
 for(const a of [-1,1]){
    // Folding breastplate and shoulder joint.
    const top=[a*w*1.146,.568,-w*.52],side=[a*w*.726,.32,-w*.659],
      brow=[0,.553,-w*.763],crest=[0,.214,-w*.781],pin=[a*w*.36,.386,-w*1.058];
    S.plate(top,side,pin,.027,d,c).plate(top,brow,pin,.019,c,d)
       .plate(crest,side,pin,.019,c,d).plate(crest,brow,pin,.015,d,c);
    S.line([top,pin,crest],.011,e,5);
    S.rod([w*a*.703,.507,0],[a*(w+.103),.51,0],.077,.083,crewOld,7);
    S.plate([w*a*.36,.046,-w*.411],[w*a,-.069,-w*.576],[w*.531*a,-.365,-w*.839],.022,d,c);
    S.plate([w*a*.943,.055,.066],[w*a*.679,.089,-w*.292],[w*a*1.107,-.31,.052],.027,c,d);
    S.plate([.021*a,.053,w*.617],[w*.969*a,.073,w*.332],[w*1.189*a,-.541,w*.947],.017,c,d);
    if(big)for(let n=0;n<3;n++){
       const y=.431-.045*n;
       crewRivet(S,a*w*.836,y,-w*.669,.017,n===1?crewOld:crewGold);
    }
 }
 crewDial(S,0,.421,-w*.987,big?.173:.132,-1,8,e);
 if(boss){
    S.lathe([[.498,.284,.29,0,.055,u.d],[.633,.412,.34,0,.06,u.c],
       [.674,.429,.342,0,.056,crewGold],[.691,.431,.345,0,.06]],14,u.c);
    for(const d of [-1,1]){
       S.plate([.183*d,.614,.219],[.419*d,.663,.061],[.519*d,.946,.271],.041,u.d,u.c);
       S.plate([.183*d,.614,.219],[.519*d,.946,.271],[0,.93,.399],.034,u.c,u.d);
       S.line([[.419*d,.665,.051],[.519*d,.946,.271],[0,.93,.409]],.016,crewGold,6);
       S.line([[.269*d,.612,-.262],[.129*d,.531,-.424],[.062*d,.572,-.4],[0,.47,-.446]],
          .012,crewGold,5);
    }
 }else if(k==='binder'){
    S.lathe([[-.631,.342,.303,0,0,crewGold],[-.606,.356,.289,0,0,d],
       [-.553,.369,.312,0,0,c],[-.287,.261,.226],[-.029,.193,.199]],16,c,0,.162);
    for(const d of [-1,1])S.plate([.357*d,-.603,0],[.041*d,.057,-.142],[.107*d,-.723,-.32],.037,d===1?u.c:u.d,u.edges);
 }
}
function crewMachineLimb(S,k,part,d){
 const u=crewMachines[k],big=k==='harrow'||k==='wall',boss=k==='harrow';
 const w=big?.149:.097,c=u.c,f=u.d,e=u.edges;
 if(part<=1){
    S.rod([0,0,0],[0,-.342,0],w*.481,w*.392,crewBlack,7)
       .jewel(0,0,0,w*.839,w*.841,w*.836,crewBronze,8,4);
    if(!part){
       S.lathe([[-.302,w*.581,w*.676,0,0,crewGold],[-.274,w*.906,w*.971,0,0,f],
          [-.204,w,w*1.048,0,0,c],[-.079,w*1.137,w*1.136]],8,c);
    }else{
       S.lathe([[-.296,w*.688,w*.741,0,0,f],[-.238,w*.783,w*.821,0,0,c],
          [-.099,w*.914,w*1.107,0,0,e],[-.071,w*1.032,w,.002,0,f],
          [.015,w*.839,w*.836]],8,f);
       S.badge(0,-.09,-w*1.042,w*.716,.124,-.043,e,crewBronze);
    }
 }else if(part===2){
    // A heeled brass foot, swept out to a cutting edge.
    S.lathe([[-.101,w*1.033,.182,0,-.063,crewBlack],[-.063,w*1.173,.192,0,-.059,e],
       [-.047,w*1.122,.192,0,-.063,f],[.019,w*.921,.118,0,-.024],[.061,w*.661,.091]],8,f);
    S.plate([w*d,.009,-.016],[-w*d,.011,-.007],[0,-.013,-.281],.058,c,e);
 }else if(part===3){
    S.rod([0,-.343,0],[0,0,0],w*.411,w*.686,crewBlack,7);
    S.jewel(0,0,0,w,w,w,crewBronzed,8,4);
    S.lathe([[-.21,w*.841,w*.832,0,0,crewGold],[-.19,w*1.071,w*1.013,0,0,f],[-.138,w*1.023,w*1.037,0,0,c],
       [-.087,w*1.382,w*1.331,0,0,f],[.039,w*1.382,w*1.471,0,0,e],[.081,w*1.303,w*1.369,0,0,c],[.139,w*.761,w*.786]],9,c);
    if(boss||k==='lance'||k==='quill'){
       for(let h=0;h<(boss?4:2);h++){
          const a=[d*w*1.046,.01,-.089+h*.053],b=[d*w*1.253,.072,.01+h*.053],v=[d*w*(boss?2.08:1.841),.213-h*.036,.041+h*.063];
          S.plate(a,b,v,.021,h%2?e:c,f);
       }
    }
    S.at(w*1.29*d,-.013,0,-d*1.571).badge(0,0,-.004,w*.56,w*.713,-.024,e,crewOld);
 }else{
    S.jewel(0,0,0,w*.73,w*.734,w*.749,crewBlack,7,4);
    S.lathe([[-.314,w*.583,w*.619,0,0,crewBlack],[-.269,w*.723,w*.782,0,0,e],
       [-.243,w*.912,w*.876,0,0,f],[-.081,w*1.034,w,0,0,c],[-.053,w,w*.956,0,0,e],[-.017,w*.742,w*.688]],8,c);
    for(const s of [-1,1])S.line([[s*.019,-.262,0],[s*w*.643,-.313,0],[s*w*.438,-.383,-.017],[s*.008,-.401,-.046]],[.047,.05,.037,.009],f);
 }
}
