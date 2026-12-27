/* Four toolsmiths. Axis +Y points out from a grip, including the
   brass shield. The gauges, vanes, rings and clapper have individual
   pivots in their owner's skin. */
function crewFitBoxer(g,arm){
 const c=[0xd33c1c,0x16738a,0x252537,0x74353b,0x891326][arm],glow=[0xff7029,0x69fff1,0xff4a12,0xffcf37,0xffab26][arm];
 for(const d of [-1,1]){
    const part='weapon'+d;
    g.joint('root',part,0,0,0,S=>{
       S.satin(.184).lathe([[-.166,.143,.139,0,0,crewOld],[-.142,.177,.174,0,0,crewGold],
          [-.117,.169,.168,0,0,c],[-.038,.142,.142,0,0,crewEdge],[.041,.146,.149,0,0,c],
          [.113,.181,.184,0,0,crewGold],[.134,.179,.183,0,0,crewOld],[.177,.15,.151,0,0,crewEdge],
          [.21,.123,.123]],14,crewMetal[10],.132,.053);
       S.gilt(1.84).hoop([0,-.037,0],[0,1,0],.15,.011,glow,16,5);
       const n=4+arm;
       S.gilt(.7);
       for(let k=0;k<n;k++){
          const t=k*TAU/n,x=.119*Math.sin(t),z=.119*Math.cos(t);
          S.rod([x,.118,z],[x,.408,z],.025,.022,k%2?crewOld:crewMetal[7],7);
          S.rod([x,.18,z],[x,.237,z],.034,.034,crewGold,6);
       }
       S.jewel(d*.148,.023,.007,.079,.085,.091,c,9,5);
       S.at(0,.029,-.17);
       S.hoop([0,0,0],[0,0,1],.073,.012,crewGold,14,4);
       S.jewel(0,0,0,.069,.069,.021,crewEdge,14,4);
       for(let k=0;k<7;k++){
          const a=-1.92+k*.64;
          S.line([[.049*Math.sin(a),.049*Math.cos(a),-.019],[.06*Math.sin(a),.06*Math.cos(a),-.016]],.003,k>4?glow:crewPaper,4);
       }
       S.reset();
       if(arm===4)crewPhoenixCuff(S,d);
       if(arm===1)for(const sign of [-1,1])S.rod([sign*.109,.058,.048],[sign*.204,-.213,.077],.024,.05,crewOld,8);
       if(arm===3)for(const sign of [-1,1])S.plate([.148*sign,.027,.095],[.233*sign,.011,.043],
          [.196*sign,-.209,.133],.034,crewGold,c);
    });
    g.joint(part,'gauge'+d,0,.029,-.199,S=>{
       S.rod([0,0,0],[0,.052,0],.008,.002,glow,4).jewel(0,0,0,.013,.013,.009,crewGold);
    });
    g.joint(part,'gear'+d,0,.039,.166,S=>{
       S.hoop([0,0,0],[0,0,1],.066,.017,crewOld,12,5);
       for(let j=0;j<8;j++){
          const t=TAU*j/8;
          S.at(.084*Math.sin(t),.084*Math.cos(t),0,0,0,-t).box(0,0,0,.027,.028,.026,crewGold);
       }
       S.reset().gilt(1.68).jewel(0,0,.01,.048,.048,.029,glow,10,4);
    });
    g.joint(part,'engine'+d,0,0,0,S=>{
       S.satin(.27).lathe([[.257,.115,.111,0,0,crewOld],[.274,.17,.164,0,0,c],
          [.319,.192,.172,0,0,crewGold],[.347,.189,.169,0,0,c],[.443,.177,.159,0,0,crewBronze],
          [.478,.152,.142,0,0,crewGold],[.507,.084,.081],[.535,0]],arm===2?8:12,crewGold);
       S.gilt(1.86).hoop([0,.387,0],[0,1,0],.18,.017,glow,14,5);
       for(let k=-1;k<=1;k++){
          const x=k*.112;
          S.gilt(.96).box(x,.425,-.023,.092,.147,.23,arm===2?crewMetal[7]:crewOld,crewGold);
          S.gilt(1.88).box(x,.502,-.045,.068,.023,.078,glow);
       }
       S.gilt(.73).jewel(-d*.141,.354,.103,.077,.103,.079,c,7,5);
       if(arm===2)for(let k=0;k<6;k++){
          const b=k*TAU/6;
          S.at(.174*Math.sin(b),.44,.174*Math.cos(b),b)
             .plate([-.055,0,0],[.055,0,0],[0,.089,.037],.013,crewMetal[7],crewMetal[11]);
       }
    });
 }
}
function crewFitLance(g,arm){
 const colors=[0x42e8a7,0xebfff8,0x64c8fd,0xffad63,0x50ffd4],tone=colors[arm];
 const edge=[0x128478,0x154e82,0x123752,0x86293c,0x08446e][arm];
 g.joint('root','weapon1',0,0,0,S=>{
    S.satin(.273).rod([0,-.629,0],[0,1.76,0],.029,.034,edge,11);
    crewGrip(S,5,-.218,.294,.031);
    S.lathe([[-.769,0],[-.674,.062,.062,0,0,crewGold],[-.623,.052,.052,0,0,edge],[-.559,.034]],8,crewOld);
    for(const y of [-.497,-.434,.411,.549,1.382,1.544,1.641]){
       S.lathe([[y-.027,.033],[y-.014,.043,undefined,0,0,crewGold],[y+.014,.043],[y+.018,.034]],8,crewOld);
    }
    const tip=2.482,v=arm===2?.061:.128;
    crewEdgeFold(S,[[0,1.527,.042,.043,.032],[0,1.786,.079,.082,.063],[0,1.925,.078,.094,.059],
       [0,2.03,v,v*.897,.053],[arm===1?.045:0,2.228,v*.672,v*.59,.042],
       [0,tip,0,0,0]],tone,crewFoil,crewShine,1.73);
    for(const d of [-1,1]){
       const n=arm===0?2:arm===1?3:arm===2?1:arm===4?0:4;
       for(let k=0;k<n;k++){
          const x=d*(.226-.028*k),z=.021*d,y=1.658+.094*k;
          const apex=[x,y+(arm===2?.491:.223+k*.026),z];
          S.strip([[0,y-.033,z],[d*.119,y+.044,z],[d*.16,y+.109,z],apex],
             [.037,.042,.051,0],[.024,.021,.019,0],[0,0,-1],k%2?tone:crewGold,edge,crewShine);
       }
    }
    if(arm===4)crewSkimmerBlade(S);
    crewGem(S,0,1.816,-.047,.071,edge,tone);
    S.gilt(1.56).rod([0,.312,-.029],[0,1.541,-.031],.004,.009,tone,6);
 });
 for(const d of [-1,1])g.joint('weapon1','flag'+d,0,1.535,.025*d,S=>{
    const end=[.096*d,-.664-arm*.066,.092];
    S.satin(.4).strip([[0,0,0],[.058*d,-.176,.048],[.038*d,-.295,.088],[.064*d,-.513,.053],end],
       [.021,.061,.048,.033,0],[.003,.009,.007,.007,0],[0,0,-1],d<0?edge:tone,crewGold,crewShine);
 });
 for(let i=0;i<3;i++)g.joint('weapon1','feather'+i,0,.812+.152*i,0,S=>{
    S.gilt(1.92).hoop([0,0,0],[0,1,0],.055,.016,tone,11,5);
    S.rod([0,-.044,0],[0,.033,0],.051,.049,crewShine,9,false);
 });
}
function crewFitOrrery(g,arm){
 const accent=[0x71cdff,0xff756d,0x89ffcc,0xfff1ad,0x82aaff][arm];
 const deep=[0x333886,0x651947,0x0f4968,0x18365d,0x372168][arm];
 g.joint('root','weapon1',0,0,0,S=>{
    crewGrip(S,6,-.162,.127,.026);
    S.lathe([[-.263,0],[-.205,.056,.056,0,0,crewGold],[-.154,.024]],8,deep);
    S.gilt(.92).lathe([[.124,.027],[.199,.077,undefined,0,0,crewGold],[.221,.117,undefined,0,0,deep],
       [.244,.121,undefined,0,0,crewGold],[.263,.064]],10,crewOld);
    for(const d of [-1,1]){
       if(arm===4)crewMantaArm(S,d);
       const k=d>0||arm!==3?1:.64;
       S.strip([[d*.082,.232,0],[d*.231,.298,.018],[d*.312,.529,.011],[d*.291,.711*k,.016],[d*.19,.828*k,0]],
          [.043,.053,.03,.047,0],[.021,.02,.02,.013,0],[0,0,-1],crewGold,deep,crewFoil);
       S.jewel(d*.311,.535,.01,.048,.046,.036,accent,8,4);
       S.rod([d*.271,.537,.01],[d*.362,.537,0],.017,.009,crewGold,7);
    }
    S.gilt(1.93).jewel(0,.54,0,.092,.092,.092,accent,14,7);
    crewPrismStar(S,0,.54,-.084,.103,crewShine,crewGold,arm===1?7:4);
 });
 g.joint('weapon1','orbit',0,.54,0,S=>{
    S.gilt(1.08).hoop([0,0,0],[0,0,1],.243,.017,crewGold,28,5);
    S.hoop([0,0,0],[0,0,1],.203,.006,accent,26,5);
    for(let k=0;k<16;k++){
       const a=k*TAU/16;
       S.rod([.22*Math.sin(a),.22*Math.cos(a),0],[.25*Math.sin(a),.25*Math.cos(a),0],.006,.007,k%4?deep:crewFoil,5);
    }
 });
 g.joint('orbit','pole',0,0,0,S=>{
    S.hoop([0,0,0],[1,0,0],.171,.013,deep,20,5);
    S.gilt(1.76).hoop([0,0,0],[0,1,0],.149,.008,crewFoil,18,5);
    S.rod([0,.211,0],[0,-.206,0],.009,.009,crewGold);
    if(arm===2)for(const d of [-1,1])S.rod([0,d*.123,0],[0,d*.298,0],.033,0,accent,7);
 });
 g.joint('weapon1','moons',0,.54,0,S=>{
    const n=arm===1?5:arm===3?1:arm===4?2:3;
    S.gilt(1.36).hoop([0,0,0],[0,1,0],.337,.005,accent,26,4);
    for(let k=0;k<n;k++){
       const t=k*TAU/n;
       S.at(.337*Math.cos(t),0,.337*Math.sin(t),-t);
       S.jewel(0,0,0,.049,.049,.049,k%2?crewGold:accent,9,4);
       if(arm===3)S.hoop([0,0,0],[0,0,1],.069,.014,crewGold,16,5,-1.4,2.11);
       else crewPrismStar(S,0,0,-.026,.069,crewFoil,deep,4);
    }
 });
}
function crewFitGong(g,arm){
 const surface=[0xea7734,0x3ea89b,0x38465a,0xaa2947,0x135352][arm],rim=arm===2?crewMetal[7]:crewGold;
 const bronze=arm===2?crewMetal[10]:crewBronze;
 g.joint('root','weapon1',0,0,0,S=>{
    S.rod([0,-.222,0],[0,.984,0],.037,.049,surface,10);
    crewGrip(S,7,-.16,.183,.042);
    S.lathe([[-.323,0],[-.233,.073,.065,0,0,rim],[-.181,.046]],9,bronze);
    S.lathe([[.613,.04],[.672,.065,.069,0,0,rim],[.732,.081,.086,0,0,bronze],
       [.781,.129,.122,0,0,surface],[.919,.166,.158,0,0,rim],[1.025,.14,.136,0,0,bronze],
       [1.096,.109,undefined,0,0,rim],[1.163,.048],[1.196,0]],arm===2?8:14,bronze,0,.068);
    for(const d of [-1,1]){
       S.rod([0,.916,0],[d*.241,.916,0],.142,.16,bronze,10);
       S.rod([d*.217,.916,0],[d*.266,.916,0],.173,.168,rim,10);
       S.rod([d*.266,.916,0],[d*(arm===2?.394:.293),.916,0],.136,arm===2?0:.131,surface,10);
    }
    crewGem(S,0,.928,-.166,.076,surface,crewFoil);
 });
 g.joint('weapon1','clapper',0,.681,.068,S=>{
    S.line([[0,0,0],[.087,-.113,.091],[.087,-.21,.129]],.01,crewGold);
    S.jewel(.087,-.23,.135,.034,.079,.034,surface);
    S.jewel(.087,-.293,.135,.021,.046,.021,rim);
 });
 g.joint('root','weapon-1',0,0,0,S=>{
    crewGrip(S,7,-.127,.133,.026);
    S.lathe([[.114,.034],[.193,.188],[.22,.341,undefined,0,0,bronze],[.233,.495],
       [.327,.523,undefined,0,0,rim],[.367,.518,undefined,0,0,surface],[.394,.432]],24,surface,.056,.021);
    S.hoop([0,.31,0],[0,1,0],.529,.024,bronze,26,5);
    for(let k=0;k<12;k++){
       const t=k*TAU/12;
       S.at(.48*Math.sin(t),.38,.48*Math.cos(t),t);
       S.jewel(0,0,0,.023,.026,.023,rim,6,3);
       if(arm===2)S.plate([-.093,-.06,.023],[.093,-.06,.023],[0,-.061,.161],.064,bronze,rim);
       if(arm===1&&k%2)S.jewel(0,0,.081,.027,.036,.047,crewFoil,7,4);
    }
 });
 g.joint('weapon-1','gongFace',0,.384,0,S=>{
    if(arm===4)return crewShellFace(S,surface,rim);
    S.satin(.189).lathe([[-.038,.421],[.023,.42,undefined,0,0,rim],[.033,.387,undefined,0,0,bronze],
       [.051,.244],[.076,.152],[.106,.061],[.108,0]],24,rim);
    const n=arm===0?8:arm===1?6:arm===2?4:12;
    for(let k=0;k<n;k++){
       const a=TAU*k/n;
       S.at(0,0,0,a);
       S.plate([-.078,.06,.156],[0,.104,.376],[.066,.061,.161],.011,surface,rim);
       S.rod([0,.091,.139],[0,.112,.331],.014,.003,rim,5);
    }
    S.reset().gilt(1.32).hoop([0,.081,0],[0,1,0],.146,.017,rim,17,5);
    S.jewel(0,.109,0,.104,.051,.104,surface,12,5);
    S.jewel(0,.147,0,.056,.021,.056,crewFoil,10,4);
 });
 for(let k=0;k<3;k++){
    const t=k*TAU/3;
    g.joint('weapon-1','note'+k,.402*Math.sin(t),.404,.402*Math.cos(t),S=>{
       S.gilt(1.91).jewel(0,0,0,.062,.067,.062,crewShine,8,5);
       S.hoop([0,0,0],[0,1,0],.075,.011,crewFoil,11,4);
    });
 }
}
