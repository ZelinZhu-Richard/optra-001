/* Lower body panels. There is clearance between the pleats for the
   lead knee and a separate ankle pivot above the heel. */
function crewPleats(S,i){
 const p=crewDye[i],old=i===3,wide=i===1||i===2;
 const bands=i===2?24:20,l=old?.229:i===1?.161:.178;
 const layer=(a,b,t)=>{
   const ca=Math.cos(a),sa=Math.sin(a),lead=ss(.15,1,ca);
   let r=(wide?.325:old?.254:.29)*(b%2?.87:1);
   const drop=old?.148:wide?.099:.063;
   const length=l+drop*(1-lead)-.094*lead+Math.sin(3*a)*.023+(b%2?.015:0);
   return [sa*lerp(old?.206:.17,r,t),.061-length*t,
      -ca*lerp(.136,r*.822,t)+.031*t*(1-lead)];
 };
 for(let j=0;j<bands;j++){
    const a=j/bands*TAU,b=(j+1)/bands*TAU;
    let priorL=layer(a,j,0),priorR=layer(b,j+1,0);
    const c=i===2?(j%2?p.deep:p.trim):i===1?(j%2?p.base:p.lite):(j%2?p.base:crewPaint(p.base,.816));
    for(const [t,color] of [[.723,c],[.771,i===1?p.trim:p.lite],[.878,c],[.923,crewGold],[1,p.dark]]){
       const v=layer(a,j,t),w=layer(b,j+1,t);
       S.quad(priorL,priorR,w,v,color);priorL=v;priorR=w;
    }
    if(j%2===0&&j>1&&j<bands-1){
       const pt=layer(a,j,.537);
       S.at(pt[0]*1.016,pt[1],pt[2]*1.026,-a,-.327)
          .badge(0,0,-.003,.013,.022,-.006,i===2?p.foil:crewGold,i===2?p.lite:crewOld).reset();
    }
 }
}
function crewThigh(S,i,u){
 const p=crewDye[i],old=i===3,c=i===1?0xffebc6:i===2?0x292046:old?0x313448:0x4b2743;
 S.satin(.46).lathe([[-.382,.043,.045],[-.356,.055,.059],[-.309,.06,.065],
    [-.263,.075,.08],[-.191,.084,.091],[-.096,.093,.109],[.007,.094,.112],[.056,.067,.071]
 ],11,c);
 if(i===2||i===1){
    S.satin(.19).lathe([[-.296,.073,.077,0,0,crewGold],[-.289,.078,.08,0,0,p.deep],
       [-.251,.083,.091,0,0,p.trim],[-.24,.085,.092]],12,p.deep);
    S.badge(.033*u,-.27,-.079,.017,.035,-.009,crewGold,p.lace);
 }else{
    S.lathe([[-.301,.069,.082,0,0,p.dark],[-.289,.081,.087,0,0,old?p.base:c],
      [-.25,.084,.08,0,0,old?crewGold:p.deep],[-.234,.088,.091]],10,c);
    if(old||u===1)S.at(u*.056,-.193,-.083,-.67).box(0,0,0,.086,.097,.03,0x602d2a)
       .box(0,.029,-.018,.09,.045,.014,0xa45731)
       .jewel(0,.013,-.028,.01,.01,.005,crewGold,6,3);
 }
}
function crewShin(S,i,u){
 const p=crewDye[i],old=i===3;
 const cloth=i===0?p.lace:i===1?0x11374b:i===2?0x413370:0x62302f;
 S.satin(.4).lathe([[-.383,.048,.052],[-.336,.051,.056],
   [-.243,.05,.054,0,.009],[-.139,.064,.081,0,.013],[-.076,.067,.073],
   [-.025,.066,.066],[.014,.061,.064],[.048,.031,.041]],11,cloth);
 S.satin(.213).lathe([[-.358,.055,.067],[-.319,.073,.074],[-.282,.067,.067,0,.004,p.deep],
   [-.263,.062,.068,0,.006,p.shoe],[-.245,.071,.083,0,.007,crewGold],[-.236,.071,.081,0,.007]
 ],10,p.shoe);
 S.lathe([[-.123,.073,.083,0,.015,p.deep],[-.103,.079,.086,0,.014,i===0?p.trim:p.base],
   [-.061,.079,.084,0,.007,crewGold],[-.051,.079,.083,0,.005]],11,p.base);
 if(i){
    const coat=i===1?p.lite:i===2?p.trim:p.base;
    S.strip([[0,-.198,-.055],[0,-.081,-.077],[0,-.014,-.071],[0,.032,-.062]],
       [.009,.064,.056,0],[.006,.018,.024,0],[0,0,-1],coat,p.dark,old?crewOld:p.deep);
    S.badge(0,-.061,-.096,.019,.044,-.012,crewGold,crewFoil);
    S.line([[u*.039,-.254,-.055],[u*.051,-.154,-.059],[u*.069,-.094,-.043]],.004,crewGold);
 }else{
    for(let n=0;n<2;n++){
       const h=-.22+.07*n;
       S.line([[-.056,h,-.025],[0,h+.021,-.061],[.063,h+.046,-.021]],.006,0xc99776);
    }
 }
 S.at(u*.057,-.269,-.041,-u*1.036).box(0,0,0,.046,.028,.022,crewBronze)
    .box(0,0,-.012,.035,.021,.012,crewGold);
}
function crewShoes(S,i,u){
 const p=crewDye[i],old=i===3;
 S.satin(.17).lathe([[-.104,.077,.135,0,-.061,p.dark],[-.09,.084,.149,0,-.064,0x3b2431],
    [-.072,.086,.149,0,-.066,old?crewOld:p.lace],[-.063,.086,.149,0,-.066,p.shoe],
    [-.033,.084,.143,0,-.062],[.002,.077,.124,0,-.049],[.022,.065,.098,0,-.029],[.044,.062,.07]
 ],12,p.shoe);
 S.lathe([[-.063,.067,.069,0,-.145,p.deep],[-.044,.073,.072,0,-.145,old?crewOld:p.trim],
    [-.017,.062,.063,0,-.14],[.002,.049,.034,0,-.137],[.008,.02,.029,0,-.127]],10,p.shoe);
 S.at(0,.013,-.109,.052*u,.26).badge(0,0,0,.028,.008,-.026,crewGold,p.deep);
 S.rod([-.067,-.016,0],[.067,-.016,0],.009,.009,old?crewGold:p.lace,5);
}
function crewLegs(g,i){
 for(const u of [-1,1]){
    g.joint('root','thigh'+u,0,0,0,S=>crewThigh(S,i,u));
    g.joint('root','knee'+u,0,0,0,S=>crewShin(S,i,u));
    g.joint('root','foot'+u,0,0,0,S=>crewShoes(S,i,u));
 }
 g.joint('hip','skirt',0,0,0,S=>crewPleats(S,i));
}
