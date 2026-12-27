/* Skylark is cut from an airmail envelope. The two red tips tuck
   behind a pair of printed cream panels. The swept upper spars carry
   wax-seal engines. All moving parts share a single skinned surface. */
const CREW_LARK={
    white:0xfff9de,ivory:0xffe5ae,honey:0xf6b248,
    poppy:0xf53124,tomato:0xf4532d,rose:0xb81022,wine:0x770d24,
    midnight:0x102445,blue:0x1b4c72,water:0x149b9d,glass:0x86f6e2,brass:0xac451d
};
function crewWingHull(S,c=CREW_LARK){
 crewHartOval(S.satin(.641),[
    [-1.72,0,.323,.337],[-1.52,0,.484,.459],[-1.34,0,.52,.501],
    [-.915,0,.594,.531],[-.564,0,.579,.487],[-.459,-.038,.548,.416],
    [.334,-.097,.543,.369],[.576,-.061,.477,.411],[.747,-.036,.417,.447],
    [1.136,.019,.319,.34],[1.628,.067,.241,.241],[1.762,.082,.234,.225],
    [2.213,.166,.154,.173],[2.416,.193,.055,.069],[2.474,.191,0,0]
 ],14,(v,i)=>i===11||i===2?c.honey:v<-.55?c.midnight:v<-.07?c.rose:
    v<.33?i>=5?c.white:c.poppy:i>=5&&i<8?c.wine:i===12?c.rose:c.poppy);
 S.satin(.22);
 S.hoop([0,0,-1.594],[0,0,1],.432,.044,crewGold,16);
 S.hoop([0,0,-1.342],[0,0,1],.49,.043,c.wine,16);
 S.rod([0,0,-1.756],[0,0,-1.863],.331,.193,c.midnight,12);
 S.rod([0,0,-1.793],[0,0,-1.849],.273,.255,crewGold,12);
 // A low coaming and a raised leather seat back, open to the camera.
 S.jewel(0,.328,-.087,.533,.114,.647,c.midnight,14,4);
 S.box(0,.461,.427,.613,.327,.118,c.wine,crewBronze);
 S.rod([-.241,.653,.435],[.241,.653,.435],.066,.066,c.brass);
 S.jewel(0,.453,.486,.249,.217,.041,c.brass,10,4);
 S.jewel(0,.461,.523,.18,.172,.03,c.rose,10,4);
 S.hoop([0,.47,.522],[0,0,1],.189,.027,crewGold,12,4);
 // Three instrument dials and an actual control column.
 crewSkylarkMeters(S,c);
 for(const d of [-1,1]){
    S.line([[.481*d,.19,-.691],[.46*d,.29,-.493],[.457*d,.231,.12],[.41*d,.246,.613]],
        [.043,.053,.052,.044],crewGold,6);
    for(let i=0;i<4;i++){
       const x=d*(.544+i*.019),z=-1.281+i*.124;
       S.rod([x,.061,z],[x+d*.164,.113,z+.141],.062,.046,crewBronze,7);
       S.rod([x+d*.16,.113,z+.138],[x+d*.179,.121,z+.155],.059,.061,c.midnight,7);
    }
    // Two mail wheels with crossed brass forks.
    const foot=[.443*d,-.746,-.688];
    S.rod([.186*d,-.178,-1.091],foot,.049,.039,crewGold);
    S.rod([.292*d,-.184,-.103],foot,.048,.04,c.wine);
    S.hoop(foot,[1,0,0],.121,.059,c.midnight,12,5);
    S.rod([.38*d,-.746,-.688],[.503*d,-.746,-.688],.083,.091,crewOld,10);
    S.jewel(.512*d,-.746,-.688,.041,.059,.058,crewFoil,6,3);
    S.strip([[.364*d,.057,.774],[.578*d,.089,1.289],[.573*d,.137,1.794]],
        [.061,.039,.018],[.047,.024,.009],[0,1,0],c.tomato,c.wine,c.honey);
    S.rod([.421*d,.086,.793],[.816*d,.171,1.839],.015,.016,crewOld,4);
 }
 S.jewel(0,-.106,2.024,.052,.108,.116,c.midnight,8,4);
}
function crewWingProp(S,c=CREW_LARK){
 S.rod([0,0,.129],[0,0,-.112],.154,.157,crewBronze,12);
 S.jewel(0,0,-.114,.152,.152,.198,crewGold,12,5);
 for(let i=0;i<3;i++){
    S.at(0,0,0,0,0,TAU*i/3);
    S.strip([[0,.073,0],[.034,.292,.013],[.003,.684,0],[-.082,.841,-.027],[-.102,.913,-.035]],
       [.044,.089,.073,.061,.017],[.033,.027,.018,.015,.008],[.21,.03,-1],c.midnight,c.blue,c.water);
    S.rod([-.031,.737,-.009],[-.071,.818,-.021],.078,.069,c.honey,5);
 }
 S.reset();
}


// A cambered paper surface, closed underneath. Splitting it at the
// crest gives a real change in the light across each crease.
function crewLarkWing(S,d,outer=false,low=false,c=CREW_LARK){
 const widths=outer?[0,.425,.522,.93,1.148,1.326,1.401]:low?[0,.721,1.164,1.739,1.972,2.071]:[0,.424,.979,1.217,1.335,1.427];
 const position=(x,v,dy=0)=>{
    const u=outer?1.427+x:x;
    const lead=(low?-1.056:-1.222)+(low?.281:.177)*u+.319*ss(.921,1.402,x)*outer;
    const end=(low?.061:.036)+(low?.235:.154)*u-(outer?.261*ss(1.04,1.41,x):0);
    const y=u*(low?.017:.045)+(outer?.17*ss(.933,1.41,x):0);
    return [x*d,y+dy+.102*(v<.37?v/.37:(1-v)/.63),lerp(lead,end,v)-(outer?.253:0)];
 };
 const edge=(x,v)=>position(x,v,-.072);
 const upper=outer?[c.ivory,c.poppy,c.white,c.rose,c.poppy,c.honey]:
    low?[c.water,c.midnight,c.blue,c.poppy,c.rose]:[c.tomato,c.white,c.ivory,c.white,c.poppy];
 S.satin(.621);
 for(let i=1;i<widths.length;i++){
    const a=widths[i-1],b=widths[i],color=upper[i-1];
    const u=position(a,0),v=position(a,.37),w=position(a,1);
    const x=position(b,0),y=position(b,.37),z=position(b,1);
    S.quad(u,v,y,x,color);S.quad(v,w,z,y,color);
    S.quad(edge(a,0),edge(b,0),edge(b,1),edge(a,1),low?c.midnight:color);
    S.quad(u,x,edge(b,0),edge(a,0),c.wine);
    S.quad(z,w,edge(a,1),edge(b,1),crewBronze);
    if(i===1||i===widths.length-1){
       const side=i===1?a:b;
       S.quad(position(side,0),position(side,.37),position(side,1),edge(side,1),c.rose);
       S.tri(position(side,0),edge(side,1),edge(side,0),c.midnight);
    }
    S.rod(u,x,.034,.032,crewGold,5,false);
    S.line([u,v,w],.011,low?crewOld:crewBronze,4);
    S.rod(w,z,.019,.021,c.wine,4,false);
    if(!low)S.rod(position(a,.871,.004),position(b,.871,.004),.011,.012,c.honey,4,false);
 }
 if(outer){
    // The outer panel bears an open letter inside a red seal.
    const center=position(.648,.522,.048);
    const at=(x,y,z)=>[center[0]+x,center[1]+y,center[2]+z];
    S.rod(at(0,-.051,0),center,.279,.279,c.poppy,16);
    S.hoop(center,[0,1,.13],.285,.022,crewGold,14,4);
    S.rod(at(0,.007,0),at(0,.021,0),.225,.225,c.midnight,14);
    S.quad(at(-.144,.044,-.071),at(-.144,.044,.089),at(.144,.044,.089),at(.144,.044,-.071),c.white);
    S.tri(at(-.161,.048,-.092),at(0,.071,.028),at(.161,.048,-.092),crewGold);
    S.jewel(...at(0,.069,.02),.037,.015,.034,c.rose,6,3);
    S.jewel(...position(1.386,.11),.037,.064,.077,d<0?c.tomato:c.glass,6,4);
 }else if(!low){
    // A chevron pointing in the direction of flight, in both wings.
    const p=(x,t)=>position(x,t,.012);
    for(const offset of [.47,.668]){
       S.quad(p(.646,offset),p(.646,offset+.094),p(1.019,offset+.278),p(1.019,offset+.171),c.poppy);
       S.quad(p(.646,offset),p(.646,offset+.094),p(.422,offset+.267),p(.422,offset+.168),c.rose);
    }
 }
}
function crewLarkMotor(S,c=CREW_LARK){
 crewHartOval(S,[[-.584,0,.075,.075],[-.523,0,.136,.136],[-.411,0,.144,.144],
    [-.376,0,.184,.181],[.212,0,.189,.19],[.276,0,.157,.163],[.423,0,.147,.148],
    [.539,0,.101,.098]],10,(v,i)=>i===4?c.poppy:i===3||i===6?crewGold:c.midnight);
 for(let i=0;i<5;i++){
    const y=.176*Math.sin(i*TAU/5),x=.176*Math.cos(i*TAU/5);
    S.rod([x,y,-.293],[x,y,.187],.016,.018,crewGold,4,false);
 }
 S.rod([0,0,-.493],[0,0,-.756],.089,.071,c.midnight,8);
 S.rod([0,0,-.7],[0,0,-.741],.087,.086,crewGold,8);
 S.hoop([0,0,.462],[0,0,1],.117,.021,crewOld,10,4);
 S.rod([0,0,.496],[0,0,.547],.063,.109,c.glass,8);
}
function crewLarkTail(S,d,c=CREW_LARK){
 const base=[0,.04,.01];
 const top=[-.028*d,.669,.251],back=[-.051*d,.711,.564],tip=[0,.03,.628];
 const foot=[0,.158,.676],mid=[-.021*d,.371,.295];
 S.tri(top,base,mid,c.poppy);S.tri(back,top,mid,c.poppy);S.quad(mid,base,tip,foot,c.rose);
 S.tri(mid,foot,back,c.tomato);
 S.line([base,top,back,foot,tip],.021,crewGold,5);
 S.quad([-.051*d,.55,.223],top,back,[-.044*d,.596,.592],c.white);
 S.rod([0,.197,.403],[-.022*d,.568,.441],.018,.022,c.wine,5);
}


function crewSkylarkMeters(S,c,living=false){
 if(!living){
    S.box(0,.607,-.676,.802,.233,.11,c.midnight,c.wine);
    S.rod([-.411,.72,-.627],[.411,.72,-.627],.014,.014,crewGold,8);
    S.rod([-.384,.499,-.611],[.384,.499,-.611],.007,.007,crewBronze,5);
    for(const d of [-1,1]){
       S.strip([[d*.422,.416,-.546],[d*.397,.655,-.646],[d*.344,.717,-.691],[d*.263,.741,-.714]],
          [.016,.024,.018,.011],[.028,.036,.046,.047],[1,0,0],c.wine,c.rose,c.tomato);
       for(const y of [.528,.691])S.jewel(.357*d,y,-.618,.014,.014,.009,crewGold,6,4);
    }
 }
 for(let i=-1;i<=1;i++){
    const x=i*.216,y=.632-Math.abs(i)*.022;
    S.rod([x,y,-.651],[x,y,-.602],.081,.081,crewGold,8);
    S.rod([x,y,-.596],[x,y,-.584],.067,.067,i?c.white:c.water,8);
    for(let k=-2;k<=2;k++){
       const a=k*.951;
       const u=Math.sin(a),v=Math.cos(a);
       S.rod([x+.047*u,y+.047*v,-.582],[x+.056*u,y+.056*v,-.582],.003,.004,crewEdge,4);
    }
 }
 S.rod([0,.187,-.402],[0,.572,-.373],.033,.027,crewGold);
}
function crewSkylarkHands(g,c){
 for(let i=-1;i<=1;i++){
    g.joint('hull','dial'+i,i*.216,.632-Math.abs(i)*.022,-.577,S=>{
       S.rod([0,-.018,0],[0,.053,0],.009,.004,c.rose,5);
       S.jewel(0,0,.004,.012,.012,.008,crewBronze,6,4);
    });
 }
 g.joint('hull','stick',0,.592,-.358,S=>{
    S.rod([-.237,0,0],[.237,0,0],.024,.024,crewOld,6);
    for(const side of [-1,1])S.rod([side*.207,-.026,0],[side*.207,.113,0],.036,.038,c.midnight,7);
 });
 // The normal arms share a skin with the pilot's face. A short
 // pair of gloves on the actual yoke replaces it at eye level.
 g.joint('stick','gloves',0,0,0,S=>{
    for(const d of [-1,1]){
       const x=.219*d;
       S.rod([d*.417,-.139,.244],[x,.031,.064],.109,.057,c.wine,8);
       S.rod([d*.294,-.027,.143],[d*.267,-.009,.112],.092,.084,crewGold,9);
       S.jewel(x,.034,.054,.076,.092,.071,c.midnight,9,6);
       S.jewel(.17*d,.047,.036,.037,.031,.056,c.blue,7,4);
       for(let k=0;k<4;k++)S.jewel(.25*d,.082-k*.031,.007,.031,.022,.051,c.blue,6,4);
       S.rod([x,.065,.116],[x,.021,.129],.018,.032,crewGold,6);
    }
 });
}
function crewSkylarkRig(ghost=false,paint=0,gilt=false){
 if(paint===CREW_PIPER)return crewPiper(ghost,gilt);
 const c=crewLarkColor(paint);
 const craft=crewTailor('folded-aviator'+(paint?'-'+paint:''),g=>{
    g.joint(null,'hull',0,0,0,S=>crewWingHull(S,c));
    g.joint('hull','prop',0,0,-1.898,S=>crewWingProp(S,c));
    crewSkylarkHands(g,c);
    for(const d of [-1,1]){
       const key='wing'+d;
       g.joint('hull',key,d*.396,.26,-.023,S=>{
          crewLarkWing(S,d,false,false,c);
          S.reset().at(0,-.538,.11);
          crewLarkWing(S,d,false,true,c);
          S.reset();
          for(const i of [0,1]){
             const z=i?-.144:-.886;
             S.rod([d*1.174,-.501,z+.37],[d*1.276,.116,z],.029,.027,crewGold,5);
             S.rod([d*.289,-.493,z+.177],[d*.364,.052,z-.078],.033,.034,c.rose,6);
             S.rod([d*.265,-.427,z+.144],[d*1.267,.119,z],.009,.009,c.midnight,4);
             S.rod([d*.362,.05,z],[d*1.157,-.484,z+.326],.008,.008,c.midnight,4);
          }
          S.rod([d*1.426,.044,-.711],[d*1.426,.041,.168],.049,.047,crewOld,7);
       });
       g.joint(key,'tip'+d,d*1.427,0,.253,S=>{
          crewLarkWing(S,d,true,false,c);
          if(paint)crewLarkTrim(S.reset(),d,paint,c);
       });
       g.joint(key,'engine'+d,d*1.122,-.173,-.653,S=>crewLarkMotor(S,c));
       g.joint(key,'flap'+d,d*.333,-.467,.233,S=>{
          S.quad([0,0,0],[d*1.442,0,.249],[d*1.347,.007,.491],[d*.092,.018,.287],c.poppy);
          S.rod([d*.084,.018,.286],[d*1.347,.006,.487],.018,.021,crewGold,5);
          S.rod([0,0,0],[d*1.439,0,.249],.027,.024,c.wine,5);
       });
       g.joint('hull','stabiliser'+d,0,.18,1.685,S=>{
          const base=[0,0,0],lead=[d*.882,.043,.081],tip=[d,.059,.661],tail=[0,.043,.611];
          S.quad(base,lead,tip,tail,c.poppy);
          S.quad([d*.432,.031,.042],[d*.542,.039,.051],[d*.617,.073,.634],[d*.49,.064,.614],c.white);
          S.line([base,lead,tip,tail],.022,crewGold);
       });
       g.joint('hull','fin'+d,d*.716,.217,1.736,S=>{
          crewLarkTail(S,d,c);
          if(paint)crewLarkPlume(S.reset(),d,paint,c);
       });
    }
 },ghost?0x84fbff:c.poppy,ghost);
 craft.j.gloves.scale.setScalar(.00001);
 return craft;
}
