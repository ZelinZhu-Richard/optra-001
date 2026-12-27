/* Pearl hair, a comb cut like Alba's leading feathers and a
   vermilion camellia. The two side locks and earrings swing free. */
function crewIroCrown(S,C){
 S.satin(.587).lathe([[-.157,.054,.051,0,.096],[-.111,.126,.109,0,.07],
    [-.034,.169,.127,0,.065],[.074,.187,.176,0,.021],[.141,.169,.154,0,.027],
    [.174,.119,.137,0,.017],[.192,.065,.097,0,.027],[.199,0,0,0,.046]],
    18,(i,k)=>k<3?C.mid:k===4&&!(i%3)?C.gloss:C.hair);
 S.satin(.253);
 for(const d of [-1,1]){
    for(let i=0;i<6;i++){
       const a=i*TAU/15+1.23,si=d*Math.sin(a),co=-Math.cos(a);
       const row=[[.011*d,.194,.019],[si*.112,.169,co*.112+.018],
          [si*.19,.066,co*.187+.013],[si*.181,-.052,co*.178+.039],
          [si*.159,-.17-.035*(i%3),co*.144+.067],[si*.127,-.209-.027*(i%3),co*.146+.113]];
       S.strip(row,[.011,.049,.057,.052,.038,0],[.013,.03,.035,.023,.034,0],
           [si,.16,co],[C.gloss,C.hair,C.hair,C.mid,C.shadeHair],C.shadeHair,i%3?C.mid:C.hair);
    }
    const bang=(off,drift,Y,tint)=>{
       const s=off;
       S.strip([[d*.021,.19,.027],[d*(.061+.17*s),.163,-.101],
          [d*(.049+s),.098,-.178+.44*s],[d*(.089+s),.045,-.174+.47*s],
          [d*(.101+s+drift),Y,-.15+s*.626]],
          [.006,.048,.049,.031,0],[.009,.033,.023,.013,0],[.39*d,.3,-1],
          [C.hair,C.gloss,C.hair,tint],C.shadeHair,C.mid);
    };
    bang(.052,.042,-.128,C.mid);bang(.024,.014,-.022,C.shadeHair);
    S.strip([[.054*d,.173,-.04],[.034*d,.155,-.122],[.011*d,.103,-.179],
       [.034*d,.066,-.174],[.034*d,.018+(d>0?.016:0),-.164]],
       [.017,.045,.041,.024,0],[.016,.036,.029,.018,0],[.17*d,.13,-1],C.hair,C.shadeHair,C.gloss);
 }
 S.jewel(0,.177,.129,.129,.112,.132,C.mid,12);
 S.gilt(.179).jewel(.003,.194,.124,.113,.104,.132,C.hair,14,6);
 S.gilt(.682).hoop([0,.133,.134],[0,1,0],.129,.016,C.scarlet,16,6);
 S.rod([-.262,.109,.033],[.268,.185,.112],.003,.014,crewGold,7);
 for(let i=0;i<5;i++){
    const x=.121+.015*i,y=.126+.029*i;
    S.gilt(.921).strip([[.132,.082,.062],[x+.078,y,.048],[x+.169-.029*i,y+.057,.054]],
       [.008,.021,0],[.004,.006,0],[0,0,-1],crewGold,crewBronze,crewFoil);
 }
 for(let i=0;i<7;i++){
    const a=i*TAU/7,x=-.182+.042*Math.sin(a),y=.096+.044*Math.cos(a);
    S.at(x,y,-.071,-.16,-.09,-a).gilt(.186).jewel(0,0,0,.027,.044,.022,i%2?C.wine:C.scarlet,7,4);
    S.rod([0,.007,-.022],[0,.037,-.013],.003,.001,C.honey,4);
 }
 S.reset().gilt(.986).jewel(-.182,.096,-.096,.025,.025,.023,crewGold,9,4);
 S.gilt(1.54).badge(.166,.082,-.089,.024,.048,-.014,C.pool,C.sky);
 S.reset();
}
function crewIroHead(g){
 const C=CREW_IRO_DYE;
 g.joint('waist','head',0,.748,-.036,S=>{
    crewSculptFace(S,2,C);crewIroCrown(S,C);
    S.gilt(.371).badge(0,.028,-.163,.008,.017,-.004,C.scarlet,C.wine);
    S.gilt(1.157).badge(0,.023,-.168,.004,.008,-.003,crewGold,crewFoil);
 });
 g.joint('head','mouth',0,-.116,-.145,S=>crewMouth(S,2,C));
 for(const d of [-1,1]){
    g.joint('head','eye'+d,d*.066,-.018,-.1484,S=>crewEyes(S,2,d,C,true));
    g.joint('eye'+d,'iris'+d,0,0,0,S=>{
       S.satin(.847).at(0,0,0,0,0,d*.224);
       crewIris(S,C,d,.029,.024,C.ink);
    });
    g.joint('head','brow'+d,d*.066,.033,-.149,S=>crewBrow(S,2,d,C));
    g.joint('head','drop'+d,d*.185,-.097,-.004,S=>{
       S.rod([0,0,0],[0,-.111,0],.003,.002,crewGold,5);
       S.gilt(1.476).jewel(0,-.109,-.002,.014,.032,.014,C.pool,8);
       S.badge(0,-.073,0,.014,.021,-.007,crewGold,crewFoil);
    });
    g.joint('head','lock'+d,d*.152,.054,-.097,S=>{
       S.satin(.351).strip([[0,.017,0],[d*.022,-.083,-.027],[d*.008,-.227,-.028],
          [d*.049,-.324,-.032],[d*.012,-.378,-.032]],
          [.026,.037,.027,.021,0],[.021,.019,.014,.019,0],[.43*d,0,-1],
          [C.hair,C.hair,C.mid,C.shadeHair],C.shadeHair,C.gloss);
       S.rod([d*.013,-.184,-.039],[d*.014,-.207,-.039],.026,.023,C.scarlet,8);
    });
 }
}
