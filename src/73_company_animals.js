/* Loose pages run on all fours. The censor reuses their running
   mechanism upside down in the other end of the press. */
function crewBlotHound(g){
 g.joint('root','frame',0,.61,.07,S=>{
    S.satin(.167).jewel(0,0,0,.32,.334,.664,crewBlack,11,6)
       .jewel(0,.061,-.321,.373,.369,.393,crewGloom,9,5);
    for(const d of [-1,1]){
       for(let j=0;j<4;j++){
          const z=j*.244-.383,x=(.27+.061*Math.cos(j))*d;
          S.plate([.036*d,.389-.071*j,z-.17],[x,.137,z-.087],
             [x*1.17,.094,z+.257],.033,j%2?crewCoal:0x453080,crewWine);
          S.plate([x,.137,z-.087],[x*.717,-.129,z+.06],[x*1.17,.094,z+.257],
             .024,crewBlack,j%2?crewCoal:crewGloom);
       }
       S.strip([[.061*d,.294,-.44],[.094*d,.481,-.297],[.122*d,.467,.032],[.134*d,.421,.251]],
          [.056,.056,.029,0],[.029,.039,.043,0],[1,0,0],crewWine,crewBlack,crewRed);
    }
    S.hoop([0,.026,-.41],[0,.031,1],.382,.033,crewGold,14,6);
 });
 g.joint('frame','head',0,.137,-.534,S=>{
    S.lathe([[-.088,.179,.27,0,-.142],[-.016,.259,.354,0,-.134],
       [.079,.286,.276,0,-.074],[.241,.224,.227,0,.011],[.323,.152,.151,0,.03]],10,crewBlack);
    for(const d of [-1,1]){
       const nose=[.062*d,-.006,-.541],brow=[.011*d,.277,-.207],fore=[.008*d,.156,-.329],
          ear=[.246*d,.244,.012],side=[.198*d,.031,-.381];
       S.plate(nose,side,fore,.029,crewPearl,crewWine).plate(ear,brow,fore,.027,crewPaper,crewWine)
          .plate(ear,side,fore,.031,crewBronzed,crewWine);
       S.plate(brow,ear,[d*.399,.577,.216],.046,crewCoal,crewGold);
       S.plate([d*.247,.291,-.013],[d*.191,.283,-.074],[d*.371,.546,.166],.026,crewWine,crewOld);
       S.gilt(2.57).strip([[.069*d,.083,-.381],[.173*d,.123,-.319],[.251*d,.179,-.149]],
          [.009,.046,0],[.021,.036,0],[d,0,-1],crewRed,crewWine,crewFoil).gilt(0);
       for(let k=0;k<3;k++){
          const z=-.442+.096*k;
          S.rod([(.123+k*.031)*d,-.043,z],[(.141+k*.03)*d,k===1?-.228:-.146,z-.016],.046,0,crewFoil,5);
       }
       S.at(.267*d,.042,-.066,-1.571*d);
       crewDial(S,0,0,-.026,.147,-1,7,crewOld);S.reset();
    }
    S.jewel(0,-.013,-.521,.096,.065,.091,crewBlack,7,4);
 });
 g.joint('head','jaw',0,-.081,.018,S=>{
    S.jewel(0,0,-.189,.204,.081,.273,crewCoal,8,5);
    for(const d of [-1,1])S.rod([d*.093,0,-.37],[d*.096,.101,-.449],.052,0,crewPearl,5);
 });
 for(let j=0;j<4;j++){
    const d=j%2?1:-1;
    const leg=g.joint('frame','leg'+j,.201*d,0,j>=2?.346:-.307,S=>{
       S.rod([0,0,0],[0,-.331,0],.112,.082,crewBlack,7);
       S.jewel(0,0,0,.163,.187,.139,crewCoal,8,4);
       S.at(d*.116,.013,0,d*1.571);
       crewDial(S,0,0,.023,.113,1,6,crewBronze);
    });
    const shin=g.joint(leg,'shin'+j,0,-.295,0,S=>{
       S.lathe([[-.289,.076,.071,0,0,crewOld],[-.251,.091,.079,0,0,crewBlack],
          [-.114,.073,.088,0,0,crewWine],[-.06,.117,.112,0,0,crewGloom],[.062,.067,.069]
       ],8,crewBlack);
    });
    g.joint(shin,'shoe'+j,0,-.256,0,S=>{
       S.jewel(0,.01,-.043,.127,.084,.159,crewCoal,7,4);
       for(const x of [-.07,.019,.09])S.rod([x,0,-.156],[x,-.063,-.264],.037,0,crewGold,5);
    });
 }
 let part='frame';
 for(let h=0;h<5;h++){
    part=g.joint(part,'brush'+h,0,h?0:.022,h?.181:.504,S=>{
       const w=.101-(h===4?.02:.009*h);
       S.rod([0,0,0],[0,0,.244],w,h===4?0:w*.747,h%2?0x47337b:crewBlack,6);
       S.rod([0,0,.036],[0,0,.077],w,w*.97,h===3?crewGold:crewWine,6);
    });
 }
}
function crewBlotPose(r,a,v){
 const {j}=r,{beat,wind,hit,post,hop,run,slump,toss,time}=v;
 const leap=v.key==='pounce'?hit:0,snap=Math.sin(Math.PI*hit);
 j.frame.position.y=.611+.064*beat*run-wind*.172+leap*.157-.228*slump;
 j.frame.position.z=.067+wind*.167-hit*.246;
 j.frame.rotation.set(-wind*.269+.28*snap+.081*beat*run-.53*slump,.173*beat*run,toss*.283);
 j.head.rotation.set(wind*.461-.49*snap-.287*slump,.083*Math.sin(time*5.6),post*.069);
 j.jaw.rotation.x=-.052-wind*.683-.381*snap-.091*hop;
 for(let i=0;i<4;i++){
    const n=i<2?1:-1,s=i%2?1:-1;
    const t=a.stride*1.91+(i===1||i===2?Math.PI:0);
    const shift=Math.cos(t)*run,drive=Math.sin(t)*run;
    const fold=Math.max(shift,0)*.598+wind*.57+slump*.689;
    j['leg'+i].rotation.set((.324+.61*drive+fold*.58)*n+leap*.31,s*.064,s*(.097+.299*slump));
    j['shin'+i].rotation.x=-(.572+fold)*n-leap*.45;
    j['shoe'+i].rotation.x=-j['shin'+i].rotation.x-j['leg'+i].rotation.x-shift*.44;
 }
 for(let k=0;k<5;k++)j['brush'+k].rotation.set((k?.108:-.526)+.167*Math.cos(time*6-k),.236*Math.sin(time*8-k*.66),0);
}
function crewInkKite(g){
 g.joint('root','frame',0,.39,0,S=>{
    S.jewel(0,0,0,.243,.247,.546,0x291e50,9,5);
    for(const d of [-1,1]){
       S.plate([0,0,-.761],[.257*d,.079,-.139],[0,.257,-.14],.024,crewPaper,crewWine);
       S.plate([0,0,-.761],[.257*d,.081,-.144],[.139*d,-.086,-.246],.031,crewGloom,crewOld);
       S.gilt(1.973).strip([[.059*d,.037,-.657],[.203*d,.134,-.289],[.254*d,.17,-.064]],
          [.008,.037,0],[.009,.023,0],[d,.07,-1],crewRed,crewWine,crewGold).gilt(0);
    }
    S.hoop([0,0,.033],[0,0,1],.271,.021,crewGold,14,5);
    S.strip([[0,.211,-.17],[0,.379,.016],[0,.479,.258],[0,.393,.573]],
       [.019,.124,.096,0],[.042,.056,.046,0],[1,0,0],crewWine,crewBlack,crewRed);
 });
 for(const d of [-1,1]){
    const wing=g.joint('frame','wing'+d,.183*d,0,0,S=>{
       S.plate([0,.09,-.273],[.714*d,.226,-.347],[.529*d,.086,.377],.016,0x4d3985,crewWine);
       S.plate([0,.09,-.273],[0,.059,.456],[.529*d,.086,.377],.022,crewBlack,crewCoal);
       S.line([[0,.09,-.271],[.716*d,.223,-.352],[.547*d,.072,.372],[0,.054,.469]],.027,crewGold);
       for(let k=0;k<3;k++)S.rod([.124*d,.11,-.15],[d*(.158+.138*k),.071,.611],.011,.042,k===1?crewWine:crewCoal,5);
    });
    g.joint(wing,'tip'+d,.597*d,.179,-.104,S=>{
       for(let k=0;k<5;k++){
          const z=k*.143-.245,x=.891-.117*k;
          S.plate([.009*d,.012,z],[x*d,.117,z+.093+k*.061],[.079*d,-.041,z+.184],
             .023,k%2?crewPaper:0x623d9d,crewWine);
          S.rod([.044*d,.006,z],[x*d,.127,z+.095+k*.061],.014,0,k%2?crewGold:crewRed,4);
       }
    });
    g.joint('frame','tail'+d,.027*d,.058,.269,S=>{
       S.strip([[0,0,0],[d*.173,.052,.446],[d*.27,.047,.653],[d*.481,0,1.064]],
          [.124,.132,.096,0],[.023,.033,.031,0],[0,1,0],0x6c47b8,crewCoal,crewWine);
    });
 }
}
function crewKitePose(r,a,v){
 const {j}=r,{time,wind,hit,post,slump,toss}=v;
 const beat=Math.cos(8*time+a.id),rise=Math.sin(8*time+a.id);
 const dive=v.key==='soar'?hit:0;
 j.frame.position.y=.397+.067*rise+wind*.173-.344*slump;
 j.frame.rotation.set(.171*rise+wind*.436-.424*hit-.83*slump,toss*.18,Math.sin(time*3.2)*.156+slump*1.37);
 for(const d of [-1,1]){
    j['wing'+d].rotation.set(wind*.63,-d*.131,d*((.424*beat-.091)*(1-hit)+wind*.69-.66*dive));
    j['tip'+d].rotation.z=d*(rise*.453+wind*.42-dive*.23);
    j['tail'+d].rotation.set(-.281*beat+.42*post+.16*wind,.046*d+.219*rise,0);
 }
}
