/* Orla has been at work for forty-eight seconds. She is younger than
   the daughter who sent us. Her apron folds into the shape of a
   pocket watch and both hands of the dial can leave their bearings. */
const crewOrlaInk={
 skin:0xe39768,shade:0x9c5043,red:0xdb6769,lip:0x842535,
 brow:0x36172b,hair:0x581d40,shadeHair:0x250f2b,gloss:0xb53751,
 eyes:[0x112c47,0x108889,0x75ffed],base:0x153959,lite:0x267987,dark:0x15172f,
 trim:0xdf3132,deep:0x6a1d38,foil:0xffbc52,lace:0xffefd2,shoe:0x31152e,indigo:0x413063,
 peacock:0x029597,gem:0x62fff2,cream:0xffd89d
};
function crewOrla(g){
 const p=crewOrlaInk;
 g.joint('root','waist',0,1.791,0,S=>crewOrlaDress(S,p));
 g.joint('waist','head',0,1.719,-.127,S=>{
    crewSculptFace(S,1,p);crewOrlaHair(S.reset(),p);
 });
 g.joint('head','mouth',0,-.116,-.1445,S=>crewMouth(S,1,p));
 for(const d of [-1,1]){
    g.joint('head','eye'+d,d*.066,-.018,-.1484,S=>crewEyes(S,1,d,p));
    g.joint('head','brow'+d,d*.066,.033,-.149,S=>crewBrow(S,1,d,p));
    g.joint('head','drop'+d,d*.178,-.091,.003,S=>{
       S.line([[0,0,0],[.004*d,-.038,0],[0,-.084,0]],[.004,.0023,.0016],crewGold);
       S.gilt(.89).hoop([0,-.044,0],crewBack,.023,.00247,crewGold,10,4);
       S.jewel(0,-.049,0,.009,.012,.008,p.gem,7,4);
       S.strip([[0,-.071,0],[0,-.11,0],[0,-.178,0]],[.004,.013,0],[.005,.011,0],crewBack,p.trim,p.deep,crewFoil);
    });
    for(const part of ['upper','cuff','leg','spat'])g.joint('root',part+d,0,0,0,S=>crewOrlaLink(S,part,p,d));
    g.joint('root','heel'+d,0,0,0,S=>crewOrlaFoot(S,p,d));
    g.joint('root','hand'+d,0,0,0,S=>crewOrlaShear(S,p,d));
    for(let i=1;i<=3;i++){
       g.joint('waist','pleat'+d*i,d*(.338-.105*i),.107,.236,S=>crewOrlaPleat(S,p,d,i));
       g.joint('waist','feather'+d*i,d*.496,1.049,.504,S=>crewOrlaPinion(S,p,d,i));
    }
 }
 g.joint('waist','clock',0,1.36,.742,S=>crewOrlaDial(S,p));
 g.joint('clock','minute',0,0,-.095,S=>crewOrlaDialHand(S,p,1.529,false));
 g.joint('clock','hour',0,0,-.039,S=>crewOrlaDialHand(S,p,.973,true));
 g.joint('head','plume',.122,.096,.171,S=>crewOrlaCurl(S,p));
 g.joint('head','ribbon',-.134,.075,.172,S=>{
    for(const d of [-1,1]){
       S.strip([[0,0,0],[-.106,.109*d,.064],[-.172,.157*d,.079],[-.229,.178*d,.164]],
         [.023,.046,.031,0],[.01,.023,.016,0],crewBack,p.trim,p.deep,crewGold);
       S.strip([[0,0,0],[-.079,-.118,.084],[-.084,-.231,.194],[-.157,-.286,.33+d*.095],[-.126,-.429,.431+d*.117]],
         [.021,.029,.043,.057,0],[.01,.013,.014,.016,0],crewBack,p.trim,p.deep,crewGold);
    }
 });
}
function crewOrlaHair(S,p){
 // A swept fringe, copper-swept chignon and a single watchmaker's loupe.
 const back=[0,0,-1];
 S.satin(.82).lathe([[-.172,.095,.061,0,.096],[-.082,.178,.113,0,.083],[.031,.197,.167,0,.041],
    [.103,.19,.179,0,.028],[.156,.151,.13,.003,.037],[.199,.096,.083,.006,.049],[.211,0,0,.006,.057]],20,p.shadeHair);
 S.jewel(.085,.154,.126,.149,.116,.142,p.hair,14,8);
 for(let i=0;i<10;i++){
    const a=i*TAU/10;
    const x=.116*Math.sin(a),z=.11*Math.cos(a);
    S.strip([[.07+.691*x,.102,.125+.761*z],[.086+x,.156,.135+z],[.115+.837*x,.226,.091+.829*z],
       [.123+.334*x,.267,.085+.354*z],[.093,.275,.08]],
       [.039,.063,.048,.038,0],[.049,.057,.063,.051,.019],[Math.sin(a),.46,Math.cos(a)],p.hair,p.shadeHair,i%4?p.hair:p.gloss);
 }
 for(const d of [-1,1]){
    S.satin(.52);
    for(let i=0;i<5;i++){
       const f=i*.034;
       S.strip([[.061,.183,.098],[.114*d,.169,.119-f],[.154*d,.097,.184-1.84*f],[.174*d,-.011,.141-1.514*f],
          [.163*d,-.113,.153-1.594*f],[.09*d,-.161,.208-1.23*f]],
          [.031,.061,.077,.05,.043,0],[.03,.037,.054,.032,.036,0],[d,0,0],p.hair,p.shadeHair,i%2?p.hair:p.gloss);
    }
    S.strip([[d*.104,.119,-.103],[d*.167,.067,-.101],[d*.174,-.024,-.089],[d*.154,-.116,-.079],
       [d*.179,-.18,-.065],[d*.155,-.232,-.093]],
       [.029,.044,.031,.022,.012,0],[.017,.029,.029,.019,.013,0],back,[p.hair,p.hair,p.gloss,p.hair,p.gloss],p.shadeHair,p.hair);
 }
 for(let i=0;i<4;i++){
    const x=.019*i;
    S.strip([[.143,.168,.061],[.073+x,.18,-.083],[.007-x*.32,.113+x,-.171],[-.098-x*.81,.064+x,-.171+x],
       [-.144-x*.67,.017+x,-.101+x],[-.132-x*.71,-.055+x,-.062+x]],
       [.021,.042,.049,.035,.024,0],[.016,.045,.029,.032,.021,0],back,p.hair,p.shadeHair,i===1?p.gloss:p.hair);
 }
 S.strip([[.103,.178,-.063],[.12,.136,-.13],[.143,.088,-.146],[.159,.037,-.114],[.16,-.014,-.105]],
    [.051,.052,.038,.025,0],[.017,.036,.028,.017,0],back,p.hair,p.shadeHair,p.gloss);
 // Little golden escapement with a turquoise pivot over the temple.
 S.reset().at(.173,.116,-.092,-.723,.18);
 S.hoop([0,0,0],crewBack,.061,.0068,crewGold,16,5);
 for(let j=0;j<10;j++){
    const t=j*TAU/10;
    const point=r=>[Math.sin(t)*r,Math.cos(t)*r,-.004];
    S.rod(point(.054),point(.075),.0071,.006,crewGold,4);
    if(j%2)S.rod(point(.008),point(.055),.0047,.0039,crewOld,4);
 }
 crewGem(S,0,0,-.011,.026,p.peacock,crewFoil);
 S.reset().at(-.067,-.017,-.173,.373);
 S.hoop([0,0,0],crewBack,.058,.0038,crewGold,24);
 S.line([[-.052,.014,.002],[-.111,.041,.037],[-.168,.035,.111]],[.0036,.0041,.0028],crewGold);
 S.jewel(-.048,-.031,-.002,.006,.006,.004,crewShine,7,4);
 S.reset();
}
function crewOrlaCurl(S,p){
 for(let i=0;i<5;i++){
    const a=i*TAU/5,x=.049*Math.sin(a),z=.063*Math.cos(a);
    S.satin(.611).strip([[x,0,z],[.102+x,.027,z+.094],[.174+x*.942,-.069,z+.154],[.169+x,-.213,z+.203],
       [.097+x,-.352,z+.268],[.117+x,-.493,z+.363],[.211+x*.951,-.524,z+.418],[.266+x,-.419,z+.371]],
       [.029,.059,.061,.066,.046,.043,.039,0],[.046,.068,.071,.046,.047,.034,.023,0],
       [Math.sin(a),0,Math.cos(a)],[p.hair,p.hair,p.hair,p.hair,p.gloss,p.gloss,p.trim],p.shadeHair,i%3?p.hair:p.gloss);
 }
 S.reset().at(.09,.011,.077,-.2,.11);
 S.hoop([0,0,0],[1,.1,.77],.107,.011,crewGold,16);
}
function crewOrlaDress(S,p){
 S.satin(.516).lathe([
    [-.361,.677,.494,0,.071,p.base],[-.293,.684,.501,0,.058,crewOld],[-.197,.578,.43,0,.026,p.dark],
    [.06,.437,.333,0,.01,p.dark],[.153,.373,.287,0,0,p.peacock],[.423,.347,.304,0,.017,p.base],
    [.781,.457,.352,0,-.036,p.base],[.984,.497,.372,0,-.07,p.base],[1.168,.552,.317,0,0,p.cream],
    [1.267,.334,.239,0,0,p.lace],[1.376,.191,.179],[1.598,.148,.144]],20,p.skin);
 S.satin(0);
 S.lathe([[.042,.478,.352,0,0,crewGold],[.087,.477,.369,0,0,p.trim],[.214,.411,.348,0,-.006,p.deep],
    [.249,.425,.359,0,-.006,crewGold],[.29,.407,.347]],18,crewFoil);
 S.lathe([[1.241,.381,.299,0,0,p.deep],[1.353,.257,.227,0,0,p.trim],[1.452,.241,.237]],16,crewFoil);
 for(const s of [-1,1]){
    const back=[0,0,-1];
    // A white woven collar, dark rolled lapels and a cutaway apron.
    S.strip([[s*.242,1.333,.141],[s*.373,1.282,-.161],[s*.314,1.017,-.411],[s*.147,.688,-.412],[s*.044,.568,-.398]],
       [.118,.187,.171,.107,0],[.031,.069,.056,.043,0],back,p.lace,p.base,crewGold);
    S.line([[s*.477,1.251,-.167],[s*.459,.986,-.334],[s*.203,.429,-.301],[s*.156,.277,-.366]],
       [.036,.037,.024,.02],crewGold);
    S.strip([[s*.111,.087,-.327],[s*.232,-.297,-.431],[s*.344,-.838,-.552],[s*.262,-1.12,-.673],[0,-1.212,-.749]],
       [.121,.252,.283,.227,0],[.059,.071,.073,.061,.016],back,[p.cream,p.lace,p.cream,p.lace],p.deep,p.lace);
    S.line([[s*.317,.061,-.292],[s*.497,-.347,-.383],[s*.638,-.848,-.532],[s*.38,-1.219,-.651],[0,-1.337,-.709]],
       [.032,.028,.025,.029,.023],crewGold);
    S.line([[s*.366,.081,-.291],[s*.432,-.072,-.454],[s*.393,-.242,-.576],[s*.282,-.327,-.592],
        [s*.119,-.323,-.608],[0,-.248,-.589]],.018,crewGold);
    S.jewel(s*.602,1.097,0,.31,.217,.34,p.base,12,6);
    S.hoop([s*.61,1.113,0],[.347*s,1,.222],.294,.048,crewOld,14);
    S.jewel(s*.576,1.161,-.237,.161,.153,.128,p.dark,10,4);
    crewGem(S,.586*s,1.16,-.331,.117,p.gem,crewGold);
    for(let j=0;j<4;j++){
       const y=.373+.122*j;
       S.jewel(s*.076,y,-.358-.038*j,.036,.034,.03,crewGold,7,4);
    }
 }
 S.strip([[0,.021,-.325],[0,-.364,-.475],[0,-.816,-.586],[0,-1.204,-.73],[0,-1.376,-.692]],
    [.186,.246,.284,.237,0],[.113,.137,.153,.109,0],[0,0,-1],p.base,p.dark,p.lite);
 crewGem(S,0,1.092,-.442,.148,p.peacock,crewFoil);
 S.jewel(0,.152,-.362,.229,.237,.122,p.dark,12,6);
 S.hoop([0,.152,-.452],crewBack,.207,.031,crewGold,16);
 S.badge(0,.153,-.513,.125,.164,-.048,crewFoil,crewGold);
 S.badge(0,-.736,-.734,.177,.344,-.069,crewOld,crewGold);
 S.gilt(1.107).badge(0,-.74,-.791,.109,.254,-.036,p.gem,crewShine).gilt(0);
 S.jewel(0,-1.322,-.708,.069,.113,.068,crewGold,7,4);
}
function crewOrlaPleat(S,p,d,i){
 const x=i===1?.883:i===2?.679:.461,z=(i-1)*.469+.263;
 const y=i===1?-1.248:i===2?-1.538:-1.718;
 const pale=i===2;
 const v=crewV(d*z,.082,-x);
 const A=[[0,0,.01],[.246*d,-.231,.06],[d*x*.652,-.877,z*.726],[d*x,y*.919,z],[d*x*1.179,y,z*1.271]];
 S.strip(A,[.136,.328,.475,.487,.038],[.119,.103,.179,.134,.036],v,
    [p.deep,pale?p.peacock:p.base,pale?p.lite:p.base,crewOld],p.dark,pale?p.cream:p.indigo);
 S.line(A,[.022,.026,.036,.073,.035],crewGold);
 S.jewel(d*x*1.179,y,z*1.271,.064,.113,.076,p.trim,6,4);
}
function crewOrlaPinion(S,p,d,i){
 const q=i===1?2.432:i===2?2.318:1.874;
 const pnt=(x,y,z)=>[x*d,y*q,z];
 const v=crewBack;
 // Radial leaves open into the twelve divisions of the great dial.
 S.strip([pnt(0,0,0),pnt(.042,.177,.123),pnt(.084,.628,.111),pnt(-.124,.873,.178),pnt(.026,1,.272)],
    [.118,.242,.266,.163,0],[.094,.153,.147,.076,0],v,
    [p.dark,i===1?p.cream:p.lite,i===1?p.lace:p.peacock,p.trim],p.deep,crewGold);
 S.strip([pnt(0,.128,.037),pnt(.098,.438,-.031),pnt(.066,.659,-.061),pnt(-.104,.871,.085)],
    [0,.113,.124,0],[.043,.036,.062,.017],v,p.base,p.dark,crewFoil);
 S.line([pnt(-.027,.14,.036),pnt(.116,.573,-.063),pnt(.032,.717,-.027),pnt(-.131,.867,.067)],
    [.011,.023,.032,.006],crewGold);
 S.jewel(.073*d,q*.623,-.061,.063,.136,.086,p.gem,6,3);
}
function crewOrlaDialHand(S,p,q,hour){
 const b=hour?.173:.112;
 S.strip([[0,-.389,0],[0,0,0],[0,.315*q,0],[0,.749*q,0],[0,q,0]],
    [.013,.08,.047,b,.013],[.019,.058,.031,.027,.012],crewBack,hour?p.trim:p.gem,p.dark,crewFoil);
 S.jewel(0,.738*q,-.037,b*.317,q*.094,.034,crewGold,8,4);
}
function crewOrlaDial(S,p){
 const c=[0,0,0],N=crewBack;
 S.hoop(c,N,1.476,.089,p.dark,48,6);
 S.hoop([0,0,-.067],N,1.474,.039,crewGold,48,5);
 S.hoop([0,0,.031],N,1.618,.037,crewGold,48,4);
 S.hoop([0,0,-.002],N,1.261,.026,crewFoil,48,4);
 S.hoop(c,N,.481,.067,p.deep,20);
 S.hoop([0,0,-.048],N,.477,.035,crewGold,20);
 S.jewel(0,0,0,.337,.337,.138,crewOld,12,5);
 for(let i=0;i<60;i++){
    const a=i*TAU/60;
    S.at(0,0,0,0,0,a);
    if(i%5){
       S.rod([0,1.321,-.053],[0,1.43,-.061],.012,.023,crewFoil,5);
       if(i%5===2||i%5===3)S.box(0,1.649,.027,.102,.136,.161,crewOld,crewGold);
       continue;
    }
    S.rod([0,.357,.079],[0,1.47,.082],.019,.033,i%15?p.lite:crewGold);
    S.badge(0,1.481,-.136,.118,i%15?.269:.406,-.058,crewOld,crewGold);
    S.gilt(1.363).badge(0,1.488,-.193,.044,i%15?.127:.214,-.036,i%15?p.cream:p.gem,p.lace).gilt(0);
    if(i%15===0){
       S.jewel(0,1.792,0,.099,.144,.116,crewGold,8,4);
       S.line([[-.157,1.642,0],[0,1.997,.014],[.157,1.642,0]],[.043,.013,.042],crewOld);
    }
 }
}
function crewOrlaLink(S,part,p,d){
 const boot=part==='spat',arm=part==='upper';
 if(arm){
    crewArchiveTurn(S,12,[[-1,.171,crewGold],[-.914,.18,p.deep],[-.862,.229,p.trim],[-.632,.21,p.base],
       [-.426,.297,p.lite],[-.169,.326,p.base],[-.081,.287,crewGold],[.097,.162]],p.base,0,.147);
 }else if(boot){
    crewArchiveTurn(S,10,[[-1,.131,p.shoe],[-.873,.173,crewOld],[-.816,.17,p.deep],[-.337,.208,p.shoe],
       [-.269,.219,crewGold],[-.198,.269,p.lite],[-.093,.276,p.dark],[.146,.123]],p.base);
    S.line([[0,-.813,-.174],[0,-.383,-.211],[0,-.185,-.27],[0,.026,-.165]],
       [.018,.027,.035,.023],crewGold);
    crewGem(S,0,-.202,-.287,.101,p.peacock,crewGold);
 }else if(part==='leg'){
    crewArchiveTurn(S,10,[[-1,.164,p.dark],[-.843,.199,crewGold],[-.781,.207,p.lite],[-.688,.221,p.base],
       [-.34,.293,p.indigo],[.19,.276]],p.dark);
 }else{
    crewArchiveTurn(S,12,[[-1,.123,p.dark],[-.84,.144,crewGold],[-.773,.159,p.deep],[-.333,.198,p.cream],
       [-.123,.226,p.lace],[-.081,.259,crewBronze],[.044,.214]],p.lace);
    S.line([[0,-.798,-.151],[0,-.351,-.194],[0,-.12,-.221]],.03,crewGold);
    for(let i=0;i<3;i++){
       S.jewel(.082*d,-.292-i*.126,-.167,.037,.049,.038,crewFoil,6,3);
    }
    S.jewel(0,-1,0,.178,.177,.166,p.shoe,10,5);
 }
}
function crewOrlaFoot(S,p,d){
 S.jewel(0,-.063,-.071,.188,.172,.311,p.dark,10,5);
 S.strip([[0,-.078,.166],[0,-.074,-.279],[0,-.083,-.461],[0,.054,-.533]],
    [.133,.204,.127,0],[.135,.162,.094,0],crewUp,p.shoe,p.dark,p.deep);
 S.line([[0,.011,-.18],[0,.062,-.332],[0,.054,-.511]],[.064,.031,.015],crewGold);
 S.box(0,-.179,.124,.221,.113,.176,crewOld);
 S.jewel(.171*d,.031,.009,.074,.094,.129,crewGold,7,4);
}
function crewOrlaShear(S,p,d){
 const long=d===1,h=long?3.491:2.796,k=long?.67:1;
 const light=long?p.gem:crewFoil,col=long?p.lite:p.trim;
 const at=(x,y,z=0)=>[d*k*x,h*y,z*k];
 S.hoop([-.147*d,-.139,0],[0,0,1],.257,.049,crewGold,16,5);
 S.hoop([.233*d,-.337,0],[0,0,1],.202,.054,crewOld,16,5);
 S.line([[.206*d,-.157,0],[0,.071,0],[0,.536,0]],[.068,.076,.089],p.dark);
 for(let i=0;i<6;i++)S.rod([0,i*.063,0],[0,i*.063+.038,0],.084,.085,i%2?p.trim:crewOld,7);
 S.hoop([0,.551,0],crewBack,.247,.063,crewGold,16);
 S.jewel(0,.551,0,.176,.183,.183,p.dark,8,4);
 crewGem(S,0,.551,-.177,.122,col,crewFoil);
 S.strip([at(0,.164),at(.016,.311),at(.012,.633),at(.154,.847),at(.031,1.018)],
    [k*.176,k*.269,k*.142,k*.347,0],[k*.093,k*.123,k*.078,k*.113,0],crewBack,
    [col,p.base,col,crewGold],p.dark,crewFoil);
 S.strip([at(0,.234,-.113),at(-.014,.316,-.147),at(-.012,.62,-.083),at(.117,.834,-.127),at(.054,.973,-.033)],
    [0,k*.115,k*.056,k*.17,0],[0,k*.061,k*.037,k*.042,0],crewBack,crewGold,p.deep,col);
 S.gilt(1.341).line([at(.07,.229,-.124),at(.079,.34,-.167),at(.025,.636,-.129),at(.167,.833,-.171),at(.031,1.018,-.014)],
    [.019,.033,.026,.053,.009],light,5).gilt(0);
 for(let i=0;i<5;i++){
    const y=.36+.052*i;
    S.rod(at(-.111,y,-.113),at(-.222+.011*i,y-.016,-.042),.015,.011,crewFoil,5);
 }
 S.hoop(at(.158,.838,-.138),crewBack,k*.123,.028,crewGold,12,4);
}
