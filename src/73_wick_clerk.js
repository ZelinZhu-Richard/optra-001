/* The clerk at the sixth postbox, close enough to see two brass
   spectacles, a lopsided nightcap and a key on a silk cord. */
const wickUniform={
 skin:0xe6ac88,shade:0xb46447,red:0xee8866,lip:0x96372c,
 brow:0x332939,hair:0x434055,shadeHair:0x251f3d,gloss:0x868799,
 eyes:[0x171733,0x226b81,0x46e8cd],
 base:0x992c36,dark:0x332343,deep:0x68213a,lite:0xdb3439,
 lace:0xffeccf,trim:0xf5ad37
};
function wickCurls(s){
 const p=wickUniform,dark=p.shadeHair;
 s.jewel(0,.024,.101,.213,.216,.181,p.hair,14,7);
 s.jewel(0,.121,.225,.129,.137,.134,dark,11,5);
 s.hoop([0,.135,.244],[0,1,.264],.124,.016,p.lite,17);
 for(const d of [-1,1]){
    for(let i=0;i<5;i++){
       const a=i*.558;
       const x=.159*Math.sin(a+1.17)*d,z=.012+.145*Math.sin(a-.52);
       const h=.24+.039*Math.sin(3.1*i);
       s.strip([[x*.7,.124,z*.91],[x,.06,z],[x*1.15,.024-h*.47,z+.032],
          [x*.928,.077-h,z+.063],[x*.671,.118-h,z+.013]],
          [.067,.072,.066,.049,.014],[.051,.048,.046,.032,.004],[d,0,-.34],i%2?dark:p.hair,p.hair,p.gloss);
    }
    s.satin(.251).strip([[.046*d,.181,-.115],[.126*d,.103,-.115],[.151*d,.027,-.109],[.157*d,-.094,-.077]],
       [.083,.044,.03,0],[.033,.028,.023,.003],[.234*d,0,-1],p.hair,dark,p.gloss);
    // Brass rims are open so the pupils and catchlights read at dusk.
    s.at(.076*d,-.019,-.177,-.253*d,.014);
    s.hoop([0,0,0],[0,0,1],.065,.0053,crewOld,28,5);
    s.hoop([0,0,-.003],[0,0,1],.063,.0032,crewGold,28,5);
    s.rod([.061*d,0,0],[.161*d,.013,.138],.0049,.0035,crewGold,5);
    s.gilt(.77).line([[.011*d,.055,-.005],[.033*d,.042,-.005],[.05*d,.018,-.004]],.002,0xfffcee,4);
    s.reset();
    s.line([[.059*d,.163,-.138],[.108*d,.093,-.143],[.151*d,.004,-.132]],
       [.028,.016,.001],p.gloss,6);
 }
 s.line([[-.016,-.012,-.191],[0,-.003,-.195],[.016,-.012,-.191]],.0044,crewGold,6);
}
function wickNightcap(s){
 const p=wickUniform;
 s.at(0,.012,.015,-.091,.027,.047);
 s.lathe([[.082,.242,.215],[.098,.245,.218],[.149,.246,.22],[.174,.225,.208],
   [.246,.192,.186,.029],[.313,.153,.139,.052],[.404,.092,.101,.129],
   [.421,.055,.06,.19],[.355,.032,.03,.259],[.299,.006,.007,.312]],
   16,(i,k)=>k===1?crewGold:k===2?p.dark:k===3?crewOld:i%3?p.base:p.lite,.08,.067);
 for(let i=0;i<16;i++){
    const a=i*TAU/16;
    s.at(0,.011,.011,a,.029,.046);
    s.badge(0,.124,-.218,.019,.022,-.009,i%4?crewGold:p.trim,p.lace);
 }
 s.reset();s.at(0,.127,-.211);
 s.hoop([0,0,.003],[0,0,1],.049,.007,crewGold,18,5);
 s.jewel(0,0,.001,.044,.044,.01,p.dark);
 s.jewel(-.006,0,-.012,.029,.029,.009,crewFoil,12,6);
 s.jewel(.005,.007,-.018,.024,.024,.007,p.dark,11);
}
function wickOutercoat(s){
 const p=wickUniform;
 s.satin(.26);
 s.lathe([[-.389,.306,.242],[-.349,.303,.239],[-.293,.276,.212],
   [-.058,.174,.147],[.044,.164,.141],[.14,.193,.153],[.223,.197,.168],
   [.342,.188,.133],[.413,.164,.127],[.468,.108,.102]],20,
   (i,l)=>l===1?p.dark:l===2?crewOld:i%2?p.base:0xab3435,.058,.071);
 s.lathe([[.038,.18,.149],[.118,.184,.152]],14,0x392535);
 s.at(0,.073,-.151,.018);
 s.box(0,0,0,.102,.074,.025,crewOld);
 s.box(0,0,-.013,.087,.057,.027,crewGold);
 s.box(0,0,-.022,.056,.044,.012,p.base);s.reset();
 for(const d of [-1,1]){
    s.strip([[.041*d,.161,-.158],[.12*d,.268,-.148],[.175*d,.386,-.1],[.109*d,.437,.043]],
       [.006,.043,.051,.004],.014,[.29*d,.11,-1],p.dark,p.deep,crewGold);
    s.line([[.056*d,.431,-.099],[.081*d,.302,-.179],[.046*d,.229,-.193]],[.004,.005,.006],crewGold);
    s.box(.178*d,-.064,-.089,.139,.155,.071,p.deep);
    s.box(.178*d,-.006,-.093,.147,.061,.082,p.dark);
    s.jewel(.179*d,-.035,-.138,.016,.012,.007,crewGold,6,4);
    s.line([[.021*d,.044,-.163],[.049*d,-.204,-.204],[.066*d,-.361,-.245]],.007,crewGold,5);
    for(let i=0;i<3;i++)s.jewel(.059*d,.157+i*.075,-.167,.013,.013,.01,crewOld);
 }
 s.hoop([0,.209,-.186],[0,0,1],.038,.008,crewOld,18);
 s.gilt(.686).rod([0,.191,-.189],[0,.094,-.19],.008,.008,crewGold);
 s.box(.009,.117,-.193,.024,.013,.008,crewGold);s.reset();
 s.lathe([[.383,.229,.169],[.414,.252,.178],[.458,.173,.126],[.488,.117,.111],
    [.526,.095,.079],[.586,.069,.067]],16,(_,k)=>[crewGold,p.trim,p.lace,p.dark,p.skin][k-1]);
}
function wickClerkRig(dress=null){
 const p=dress?.p||wickUniform,i=dress?.face??1;
 const r=crewTailor(dress?.id||'night-clerk',g=>{
    g.joint(null,'root');g.joint('root','hip');
    g.joint('root','chest',0,0,0,dress?.coat||wickOutercoat);
    g.joint('chest','neck',0,.65,-.012);
    g.joint('neck','head',0,0,0,s=>{crewSculptFace(s,i,p);(dress?.hair||wickCurls)(s);});
    g.joint('head','cap',0,0,0,dress?.cap||wickNightcap);
    if(dress?.bob)g.joint('cap','bob',0,0,0,dress.bob);
    else g.joint('cap','bob',.305,.311,-.012,s=>{
       s.line([[0,0,0],[.009,-.054,0],[.016,-.094,0]],.006,crewGold);
       s.jewel(.016,-.094,0,.04,.043,.04,crewGold,9,5);
       s.jewel(.02,-.135,0,.02,.037,.019,p.trim);
    });
    g.joint('head','mouth',0,-.116,-.1445,s=>crewMouth(s,i,p));
    for(const d of [-1,1]){
       g.joint('head','eye'+d,d*.066,i===0?-.021:-.018,-.1484,s=>crewEyes(s,i,d,p));
       g.joint('head','brow'+d,d*.066,.039,-.149,s=>crewBrow(s,i,d,p));
       g.joint('root','upper'+d,0,0,0,s=>{
          s.lathe([[-.316,.073],[-.237,.091],[-.12,.086],[-.071,.107],[-.031,.112],
             [.005,.094],[.057,.064],[.068,.023]],12,(_,k)=>k===3?crewOld:k===4?p.dark:p.base);
       });
       g.joint('root','fore'+d,0,0,0,s=>{
          s.lathe([[-.305,.057],[-.281,.082],[-.24,.094],[-.221,.094],
             [-.053,.076],[.05,.068]],12,(_,k)=>[crewGold,p.dark,crewOld,p.base,p.deep][k-1]);
       });
       g.joint('root','hand'+d,0,0,0,s=>dress?dress.palm(s,d):crewPalm(s,0,d));
       g.joint('root','thigh'+d,0,0,0,s=>s.lathe([[-.369,.076],[0,.102]],10,p.dark));
       g.joint('root','knee'+d,0,0,0,s=>s.lathe([[-.379,.066],[-.202,.081],[-.166,.094],
          [-.149,.094],[.019,.081]],11,(_,k)=>k===3?crewOld:k<3?0x4d2832:p.dark));
       g.joint('root','foot'+d,0,0,0,s=>{
          s.jewel(0,-.02,-.059,.088,.066,.163,0x482033);
          s.jewel(0,-.068,-.058,.094,.024,.168,p.dark);
          s.box(0,.022,-.097,.106,.023,.071,crewOld);
       });
    }
 },0xffbf75);
 r.i=r.role=i;
 r.j.head.scale.setScalar(dress?.head||1.137);
 return r;
}
