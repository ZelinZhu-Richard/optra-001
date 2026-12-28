/* The pocket-sized lion sewn inside the last seal. The round paper
   ears are pleated around cups. The diamond on his forehead, turquoise
   tear, lion's tooth and folded paws echo Oriel's larger silhouette. */
const cubInk={
 ink:0x170f23,berry:0x59213c,night:0x172847,sea:0x263e69,blue:0x23718d,
 dark:0x80351e,brown:0xc85b1e,rust:0xf26223,amber:0xffb339,honey:0xffce62,
 wheat:0xffdf9e,cream:0xffedbf,white:0xfffbda,ice:0xb9ffff,teal:0x32b6b4,
 scarlet:0xdf3527,rose:0xff8361
};
function cubPortrait(s){
 const c=cubInk;
 s.satin(.35).lathe([
    [-.263,.096,.142,0,.03],[-.194,.293,.244,0,.02],[-.103,.361,.311,0,0],[.053,.364,.323],
    [.189,.314,.242],[.269,.225,.151],[.314,.094,.066,0,-.049]
 ],14,(i,j)=>j<1?c.wheat:j===1&&i%3===0?c.honey:j===4?c.honey:c.amber,.221,.009);
 s.jewel(0,-.16,.261,.144,.091,.092,c.cream);
 for(const d of [-1,1]){
    s.jewel(.074*d,-.119,.314,.097,.074,.087,c.white,11);
    const v=(x,y,z)=>[d*x,y,z];
    s.satin(0).strip([v(.272,.107,.213),v(.266,.009,.24),v(.285,-.071,.197),v(.351,-.131,.134)],
       [.011,.039,.061,0],[.013,.031,.032,0],[d*.462,0,1],c.brown,c.rust,c.honey);
    s.strip([v(.245,-.018,.253),v(.252,-.064,.242),v(.302,-.117,.214)],
       [.014,.026,0],[.014,.021,0],[d*.48,0,1],c.teal,c.blue,c.ice);
    s.strip([v(.069,.133,.294),v(.112,.186,.275),v(.216,.171,.217)],
       [.01,.025,.002],[.013,.02,0],[d*.31,.37,1],c.night,c.brown,c.berry);
    for(let i=0;i<3;i++){
       s.line([v(.135,-.127-.017*i,.349),v(.233,-.117-i*.031,.328),
           v(.408-.014*i,-.078-i*.067,.306)],.0041,c.cream,3);
       s.jewel(.08*d+.013*d*i,-.131+.015*(i%2),.4-i*.006,.006,.006,.006,c.brown,4,2);
    }
    s.line([v(0,-.116,.403),v(.032,-.143,.405),v(.063,-.139,.406)],.006,c.berry,4);
    // Five soft points behind each cheek. Faces are laid shingle-wise.
    for(let i=0;i<6;i++){
       const a=.991+i*.377,x=Math.sin(a)*d,y=Math.cos(a);
       const r=(.497+.043*(i%2)-.023*ss(3,6,i));
       const p=(k,z,t)=>[x*k+.033*d*t,y*k-.03-t*.047,z];
       s.at(0,0,0).gilt(.14);
       s.strip([p(.172,-.119,0),p(.317,-.094,.21),p(r*.879,.008,.56),p(r,.086,1)],
          [.116,.154,.102,0],[.137,.198,.087,0],[0,0,1],
          i%2?c.rust:c.brown,c.dark,i<3?c.honey:c.amber);
    }
 }
 s.at(0,0,0).gilt(.016).satin(.53);
 s.lathe([[-.109,.021,.039,0,.401],[-.061,.069,.039,0,.394],[-.042,.049,.031,0,.387]],7,c.ink);
 s.jewel(-.023,-.054,.427,.018,.007,.004,c.wheat,6,3);
 s.at(0,0,0).gilt(.91).badge(0,.144,.29,.05,.086,.028,c.cream,c.dark);
 s.badge(0,.144,.321,.03,.06,.012,c.ice,c.teal);
 // Three mussed forelocks with sunlit edges.
 for(let i=-1;i<=1;i++){
    s.at(.044*i,.171,.009,0,0,-.37*i).gilt(.192);
    s.strip([[0,.011,-.156],[0,.123,-.063],[.028,.186,.046],[.091,.161,.204]],
       [.123,.119,.081,0],[.092,.077,.046,0],[0,1,0],
       i?c.rust:c.honey,c.brown,c.wheat);
 }
}
function cubSmallEye(s,d){
 const c=cubInk;
 s.satin(.81).jewel(0,0,0,.081,.099,.044,c.night,12,7)
  .jewel(0,-.007,.022,.069,.085,.034,c.brown,12,7)
  .jewel(-d*.004,.005,.038,.061,.074,.032,c.ink,13,6)
  .jewel(-.022,.033,.069,.019,.021,.009,c.white,7,4)
  .jewel(.021,-.037,.066,.009,.009,.007,c.ice,6,4);
 s.line([[-.059*d,.061,.017],[-.026*d,.097,.005],[.042*d,.089,.01],[.098*d,.053,.013]],.012,c.ink,5);
}
function cubEar(s,d){
 const c=cubInk;
 s.satin(.5).jewel(0,.052,0,.147,.141,.081,c.night,11);
 s.jewel(0,.046,.034,.136,.134,.071,c.amber,11);
 s.jewel(0,.036,.075,.103,.106,.044,c.dark,11);
 s.jewel(0,.024,.093,.089,.087,.036,c.rose,11);
 s.strip([[-d*.072,-.049,.111],[-d*.011,.015,.131],[d*.028,.062,.143]],
    [.037,.044,0],[.019,.025,0],[0,0,1],c.cream,c.amber,c.white);
 const x=.123*d;
 s.gilt(.912).hoop([x,.004,.061],[.53*d,0,1],.047,.009,c.honey,12,4);
}
function cubCollar(s){
 const c=cubInk;
 s.at(0,0,0).gilt(.23);
 s.lathe([[-.081,.203,.24],[-.027,.234,.239],[.025,.222,.234],[.064,.199,.191]],12,
    (i,j)=>j===0?c.berry:j===1?c.scarlet:c.rose);
 s.at(0,0,.23).gilt(.847);
 s.hoop([0,-.024,.02],[0,0,1],.043,.009,c.honey,12,5);
 s.jewel(0,-.103,.047,.061,.057,.062,c.brown,10)
  .jewel(0,-.09,.049,.061,.05,.064,c.honey,10);
 s.gilt(1.74).badge(0,-.104,.114,.027,.034,.021,c.white,c.teal);
}
function makeNoonCub(g){
 const c=cubInk;
 g.joint(null,'root');
 g.joint('root','back',0,.431,0,s=>{
    s.satin(.44).jewel(0,0,-.066,.232,.245,.418,c.amber,12,7);
    s.jewel(0,-.061,.153,.213,.21,.22,c.wheat,12,5);
    s.jewel(0,-.02,.243,.19,.204,.153,c.cream,9,5);
    for(const d of [-1,1])for(let i=0;i<5;i++){
       const z=-.25+.073*i,x=d*(.224-.092*Math.abs(z));
       s.at(x,.096+(i%2)*.04,z,d*1.571,.31);
       s.badge(0,0,.019,.033,.066,.012,c.brown,c.rust);
    }
 });
 g.joint('root','ruff',0,.56,.214,cubCollar);
 g.joint('root','head',0,.798,.336,cubPortrait);
 for(const d of [-1,1]){
    g.joint('head','ear'+d,.269*d,.233,-.016,s=>cubEar(s,d));
    g.joint('head','eye'+d,.151*d,.027,.281,s=>cubSmallEye(s,d));
 }
 for(let i=0;i<4;i++){
    const fore=i<2;
    g.joint('root','leg'+i,0,0,0,s=>s.satin(.34).lathe(
       [[-.09,.061],[.26,.072],[.762,fore?.115:.139],[1,.106],[1.081,.062]],10,c.amber));
    g.joint('root','shin'+i,0,0,0,s=>s.satin(.33).lathe(
       [[-.036,.062],[.29,.076],[.39,.079],[.637,.071],[1.096,.082]],9,
       (p,k)=>k===0?c.cream:k===1?c.blue:k===2?c.sea:c.honey));
    g.joint('root','paw'+i,0,0,0,s=>{
       s.satin(.47).jewel(0,.038,.021,.092,.069,.112,c.wheat,9,4);
       for(let j=-1;j<2;j++)s.jewel(.049*j,.038,.096-.017*Math.abs(j),.045,.043,.048,c.white,7,4);
    });
 }
 for(let i=0;i<9;i++)g.joint(i?'tail'+(i-1):'back','tail'+i,0,i?0:.026,i?-.096:-.34,s=>{
    if(i===8){
       s.satin(.22).jewel(0,0,-.102,.084,.08,.161,c.night,8,6);
       for(const d of [-1,1])s.strip([[0,0,-.01],[d*.041,.014,-.106],[d*.073,-.021,-.238]],
          [.049,.063,0],[.041,.042,0],[0,1,0],c.sea,c.night,c.teal);
    }else s.rod([0,0,.016],[0,0,-.119],.043-.001*i,.042-.001*i,i===6?c.sea:i===7?c.honey:c.amber,8,false);
 });
}
