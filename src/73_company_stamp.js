/* A walking cancellation press. The head slides on two steel guides
   and stamps the warning circle. Its side hammers toll the gong. */
function crewStampMill(g){
 g.joint('root','frame',0,.746,0,S=>{
    S.lathe([[-.287,.511,.496,0,0,crewBlack],[-.239,.623,.628,0,0,crewOld],
       [-.144,.628,.631,0,0,crewCoal],[.23,.579,.614,0,0,crewWine],
       [.351,.613,.653,0,0,crewGold],[.377,.606,.621,0,0,crewBlack],
       [.447,.536,.513]],12,crewCoal);
    for(const d of [-1,1]){
       S.box(.442*d,.884,0,.154,1.197,.224,0x70472c,crewGold);
       S.rod([.411*d,.311,-.051],[.411*d,1.421,-.051],.106,.117,crewOld,7);
       S.rod([.389*d,.311,-.24],[.389*d,1.454,-.24],.041,.049,0x9db5c9,7);
       S.at(.583*d,.076,0,-d*1.571);
       crewDial(S,0,0,-.03,.273,-1,9);
       S.reset();
    }
    S.jewel(0,1.371,-.353,.184,.171,.157,crewBronze,8,4);
    S.box(0,1.421,-.062,1.339,.263,.537,crewWine,0x7f322c)
       .box(0,1.559,-.061,1.331,.043,.556,crewGold);
    S.rod([0,1.429,0],[0,1.886,0],.091,.097,crewBlack,9);
    S.hoop([0,1.873,0],[0,1,0],.331,.044,crewBronze,16,5);
    for(let j=0;j<8;j++){
       const a=j*TAU/8;
       S.rod([0,1.873,0],[.408*Math.sin(a),1.873,.408*Math.cos(a)],.044,.053,crewGold,5);
    }
    crewDial(S,0,.054,-.638,.34,-1,10,crewGold);
 });
 g.joint('frame','drive',0,1.363,-.354,S=>{
    S.lathe([[-1,.093,.092,0,0,crewBronze],[-.914,.114,.113,0,0,0x9db5c9],
      [-.537,.119,.116,0,0,crewGold],[-.47,.128,.126,0,0,crewBronze],
      [-.14,.123,.123,0,0,crewGold],[0,.133,.136]],9,crewOld);
 });
 g.joint('frame','press',0,.906,-.402,S=>{
    S.lathe([[-.371,.413,.337,0,0,crewWine],[-.289,.496,.368,0,0,crewGold],
       [-.236,.477,.372,0,0,crewCoal],[-.062,.323,.323,0,0,crewOld],
       [-.02,.313,.313,0,0,crewRed],[.161,.236,.241,0,0,crewBronze],
       [.244,.142,.143,0,0,0xb6d2e1],[.326,.129,.124]],10,crewWine);
    for(const d of [-1,1]){
       S.plate([.009*d,.116,-.259],[d*.263,.148,-.163],[d*.411,-.172,-.302],.023,crewPaper,crewOld);
       S.gilt(1.853).strip([[d*.011,-.074,-.354],[d*.116,-.036,-.342],[d*.313,.024,-.249]],
          [.019,.055,0],[.011,.033,0],[0,0,-1],crewRed,crewWine,crewFoil).gilt(0);
    }
 });
 for(let k=0;k<4;k++){
    const d=k%2?1:-1;
    const ankle=g.joint('frame','arm'+k,d*.443,-.113,k<2?.362:-.37,S=>{
       S.rod([0,0,0],[.267*d,-.183,0],.131,.133,crewBronze,6);
       S.jewel(.26*d,-.164,0,.156,.163,.171,crewWine,8,4);
    });
    g.joint(ankle,'shoe'+k,d*.267,-.157,0,S=>{
       S.lathe([[-.459,.217,.232,0,0,crewBlack],[-.412,.223,.251,0,0,crewGold],
          [-.331,.172,.183,0,0,crewCoal],[-.183,.112,.123,0,0,crewBronze],[-.037,.116,.109]],9,crewOld);
       S.badge(0,-.303,-.183,.081,.123,-.046,crewGold,crewOld);
    });
 }
 for(const d of [-1,1]){
    g.joint('frame','hammer'+d,d*.51,.481,.097,S=>{
       S.rod([0,0,0],[.55*d,.13,-.041],.09,.06,crewBlack,7);
       S.jewel(.559*d,.116,-.046,.188,.233,.211,crewOld,9,4);
       S.hoop([.559*d,.116,-.046],[0,1,0],.18,.043,crewGold,12,5);
    });
 }
}
function crewStampPose(r,a,v){
 const {j}=r,{time,wind,hit,slump,run,beat,toss,key}=v;
 const drop=key==='crash'?hit:0,gong=key==='gong'?hit:0;
 j.frame.position.y=.743+.041*beat*run-.081*wind-.251*slump;
 j.frame.rotation.set(-.166*drop+.216*wind-.634*slump,.07*run*beat,toss*.27);
 j.press.position.set(0,.896+.041*Math.cos(time*3.81)+.251*wind-1.087*drop-.364*slump,
    -.422-.861*drop-(key==='knock'?.711*hit:0));
 crewPoseLink(j.drive,crewV(0,1.371,-.354),j.press.position.clone().add(crewV(0,.233,0)),1,1);
 for(const d of [-1,1]){
    j['hammer'+d].rotation.set(.19,-d*.17,d*(.106+.917*wind-1.174*gong-.46*hit+.044*Math.sin(4*time)));
 }
 for(let k=0;k<4;k++){
    const d=k%2?1:-1,w=k<2?1:-1,f=w*d*run;
    j['arm'+k].rotation.z=d*(wind*.159+Math.max(0,f*beat)*.582+slump*.72);
    j['arm'+k].rotation.x=f*.729*Math.sin(a.stride*2);
    j['shoe'+k].rotation.z=-j['arm'+k].rotation.z;
 }
}
