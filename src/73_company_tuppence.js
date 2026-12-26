/* Tuppence keeps the change inside the shell. Eight joint chains
   share the load in alternating groups of four, while the pincers
   close round two separate pivots. */
function crewTuppence(g){
 const penny=0xd98437,copper=0x903836,enamel=0x147379,salt=0xffdc88,kelp=0x10283c;
 g.joint('root','shell',0,1.461,.151,S=>{
    S.lathe([[-.661,.611,.605,0,0,crewCoal],[-.479,1.347,.811,0,0,copper],
       [-.32,1.563,1.038,0,0,crewGold],[-.271,1.571,1.069,0,0,kelp],
       [.074,1.718,1.148,0,0,penny],[.228,1.666,1.171,0,0,enamel],
       [.572,1.241,1.067,0,.077,crewGold],[.667,1.079,.973,0,.217,kelp],
       [.837,.714,.674,0,.287]],14,penny,.224,.047);
    for(const d of [-1,1]){
       S.rod([d*.682,.218,-.672],[d*.83,1.143,-.826],.181,.123,kelp,8);
       S.hoop([d*.652,.611,-.641],[0,1,0],.321,.078,crewGold,12,5);
       S.strip([[d*.176,.028,-1.13],[d*.977,.256,-.953],[d*1.434,.494,-.626],[d*1.934,.972,-.267]],
          [.113,.231,.197,0],.099,[0,0,1],crewGold,crewOld);
       for(let i=0;i<4;i++){
          const z=.321*i-.521;
          S.plate([1.261*d,.3,z],[1.032*d,.537,z+.314],[1.793*d,.874,z+.243],.143,kelp,enamel);
       }
       S.rod([.301*d,-.353,-.924],[.166*d,-.769,-1.011],.137,.021,crewFoil,8);
    }
    for(let i=-2;i<=2;i++)S.rod([i*.207,.021,-1.136],[i*.177,-.369,-1.121],.071,.044,crewOld,5);
    crewDial(S,0,.236,-1.129,.481,-1,10);
 });
 g.joint('shell','tender',0,1.054,.327,S=>{
    S.rod([0,0,-.118],[0,0,.108],1.051,1.051,crewOld,28);
    S.rod([0,0,-.134],[0,0,-.061],.913,.913,penny,28);
    S.hoop([0,0,-.117],[0,0,1],1.052,.061,crewGold,32,6);
    for(let i=0;i<16;i++)crewRivet(S,.924*Math.cos(i*TAU/16),.924*Math.sin(i*TAU/16),-.149,.051,crewFoil);
    S.rod([0,.661,-.23],[0,-.487,-.23],.062,.093,crewFoil,6);
    S.rod([-.461,.322,-.204],[.461,.322,-.204],.067,.057,crewFoil,6);
    S.hoop([0,.593,-.257],[0,0,1],.142,.047,salt,10,5);
    for(const d of [-1,1]){
       S.strip([[0,-.532,-.239],[.34*d,-.421,-.239],[.568*d,-.217,-.239],[.691*d,.041,-.239]],
          [.091,.093,.081,.008],.053,[0,0,1],crewGold,crewOld);
       S.plate([.691*d,.067,-.239],[.366*d,-.156,-.247],[.718*d,-.331,-.247],.061,crewFoil,crewGold);
    }
 });
 for(const d of [-1,1]){
    g.joint('shell','optic'+d,d*.839,1.064,-.863,S=>{
       S.rod([0,0,-.263],[0,0,.193],.312,.261,kelp,10);
       S.hoop([0,0,-.277],[0,0,1],.307,.067,crewGold,12,6);
       S.gilt(2.487).jewel(0,0,-.284,.191,.187,.118,crewRed,12,5);
       S.gilt(0).box(0,.083,-.372,.472,.067,.091,kelp,crewGold);
    });
    g.joint('root','elbow'+d,0,0,0,S=>{
       S.lathe([[-1,.171],[-.91,.269,.263,0,0,crewGold],[-.81,.34,.373,0,0,kelp],
          [-.316,.424,.416,0,0,crewOld],[-.193,.261],[0,.234]],10,enamel);
       for(let i=0;i<4;i++){
          const t=i*TAU/4;
          S.rod([.411*Math.sin(t),-.271,.411*Math.cos(t)],[.329*Math.sin(t),-.862,.329*Math.cos(t)],.071,.051,crewGold);
       }
    });
    g.joint('root','fist'+d,0,0,0,S=>{
       S.jewel(.1*d,0,-.297,.672,.556,.693,copper,12,6);
       S.hoop([0,0,.067],[0,0,1],.547,.083,crewOld,13,5);
       S.jewel(.321*d,.07,-.39,.52,.361,.641,penny,10,5);
       S.strip([[d*.311,0,-.424],[d*.718,.127,-.941],[d*.791,.094,-1.479],[d*.517,-.071,-1.951],[d*.186,-.136,-2.118]],
          [.347,.44,.331,.142,0],[.446,.421,.341,.183,0],[0,1,0],penny,copper,crewGold);
       S.rod([d*.233,.383,-.475],[d*.677,.358,-1.186],.134,.035,crewGold,6);
       S.plate([d*.514,.048,-1.747],[d*.29,.037,-1.194],[d*.069,.061,-1.332],.168,crewFoil,crewBronze);
       S.badge(.029,0,-.921,.207,.24,-.137,crewGold);
    });
    g.joint('fist'+d,'pinch'+d,-.251*d,-.071,-.413,S=>{
       S.strip([[0,0,0],[-.324*d,-.068,-.444],[-.231*d,-.169,-1.148],[.372*d,-.079,-1.666]],
          [.22,.316,.231,.009],[.267,.277,.173,0],[0,1,0],enamel,kelp,crewGold);
       S.plate([-.25*d,-.067,-.666],[-.181*d,-.094,-1.361],[.117*d,-.163,-.764],.144,crewFoil,crewGold);
    });
 }
 for(let i=0;i<8;i++){
    g.joint('root','leg'+i,0,0,0,S=>{
       S.rod([0,-1,0],[0,0,0],.128,.205,kelp,7);
       S.rod([0,-.644,0],[0,-.143,0],.189,.217,enamel,8);
       S.rod([0,-.814,0],[0,-.739,0],.191,.183,crewGold,7);
       S.jewel(0,-.994,0,.201,.214,.217,penny,8,4);
    });
    g.joint('root','stilt'+i,0,0,0,S=>{
       S.lathe([[-1,.037,.057,0,0,crewOld],[-.608,.144,.137,0,0,kelp],
          [-.187,.187,.173,0,0,penny],[-.079,.221,.202,0,0,crewGold],[0,.168]],7,kelp);
       S.plate([0,0,0],[0,-.263,-.066],[0,-.107,-.337],.084,crewGold,crewBronze);
    });
 }
}
function crewTuppencePose(r,a,v){
 const j=r.j,t=v.time,shell=j.shell;
 const lift=v.plan?.form==='disc';
 shell.position.y=1.501+.061*v.hop+.097*v.beat*v.run-v.slump*.713+v.rage*.39+v.wind*(lift?.51:-.13)-v.hit*.316;
 shell.rotation.set(.079*v.hop-.41*v.hit+.26*v.wind,Math.sin(t*2.647)*.156*v.run,.213*v.toss);
 j.tender.rotation.set(.326+.1*v.hop,t*(a.second?.71:.237),.093*Math.sin(t*2.031));
 for(const d of [-1,1]){
    j['optic'+d].rotation.set(-.273-.241*v.wind,.212*Math.cos(2.179*t+d*.347),d*.463-.316*v.toss);
    const start=crewV(1.176*d,-.103,-.607).applyQuaternion(shell.quaternion).add(shell.position);
    const spread=1.68+.856*v.wind-.624*v.hit;
    const height=1.393+.191*Math.sin(t*3.191+d)+.783*v.wind-.504*v.slump+v.rage*.732;
    const hand=crewV(spread*d,height,-1.369-.246*Math.cos(t*2.184+d)-1.151*v.hit+.773*v.wind);
    crewPoseLink(j['elbow'+d],start,hand,1,1);
    const fist=j['fist'+d];
    fist.position.copy(hand);
    fist.rotation.set(.183*Math.cos(t*2.221)+.617*v.wind-.283*v.hit,.421*d-.113*d*v.wind,d*(-.447+.254*v.hit-.794*v.slump),'YXZ');
    j['pinch'+d].rotation.y=d*(.091+.088*Math.sin(4.8*t)+.821*v.wind-.068*v.hit);
 }
 for(let i=0;i<8;i++){
    const d=i%2?1:-1,row=(i>>1)-1.5;
    const beat=a.stride*1.539+(i%2?Math.PI:0)+row*3.14159;
    const root=crewV(1.07*d,-.083,row*.433+.061).applyQuaternion(shell.quaternion).add(shell.position);
    const foot=crewV((2.102-.184*Math.abs(row))*d,.042+Math.max(0,Math.sin(beat))*.531*v.run,
       row*.91+.274-.502*Math.cos(beat)*v.run);
    const knee=crewBend(root,foot,crewV(d,1.437,row*.367),.931,1.582);
    crewPoseLink(j['leg'+i],root,knee,1,1);
    crewPoseLink(j['stilt'+i],knee,foot,1,1);
 }
}
