/* Polychrome card. The eyes, lashes, mouth, brows and earrings ride
   independent hinges. Faces and hands share the same pigments. */
const crewDye=[
 {skin:0xffc78f,shade:0xce7650,red:0xf39066,lip:0x9e452c,
  brow:0x612e24,hair:0x723120,shadeHair:0x401b24,gloss:0xbc5e2e,
  eyes:[0x542319,0xb54918,0xffb536],base:0x183e78,lite:0x396ab1,dark:0x192549,
  trim:0xe4351b,deep:0x962323,foil:0xffc644,lace:0xffedc0,shoe:0xaf2e25},
 {skin:0xc37147,shade:0x813831,red:0xbe5234,lip:0x7a2b2f,
  brow:0x422135,hair:0xfff6d9,shadeHair:0x79aca7,gloss:0xe3ffef,
  eyes:[0x123846,0x017770,0x79f7bb],base:0x087372,lite:0x22bd99,dark:0x113b49,
  trim:0x31efb4,deep:0x006665,foil:0xfab648,lace:0xfff6cf,shoe:0x164245},
 {skin:0xffcca7,shade:0xc57069,red:0xf6997e,lip:0xb7485a,
  brow:0x341c41,hair:0x201949,shadeHair:0x0c1231,gloss:0x504490,
  eyes:[0x16114e,0x354de7,0x54eaff],base:0xfcebdc,lite:0xdcc6fb,dark:0x261844,
  trim:0x8854d7,deep:0x402782,foil:0x89cbff,lace:0xfff0df,shoe:0x302261},
 {skin:0x94502d,shade:0x59212a,red:0xa34030,lip:0x491927,
  brow:0x172437,hair:0x20434f,shadeHair:0x162337,gloss:0x92b6bf,
  eyes:[0x3c1f1a,0x96651a,0xf6dd75],base:0x1e3454,lite:0x335679,dark:0x131931,
  trim:0xef8b2e,deep:0x963a22,foil:0xffc945,lace:0xffe8bd,shoe:0x503435},
 {skin:0xca7046,shade:0x8e412a,red:0xc54931,lip:0x75312b,
  brow:0x612027,hair:0xce4225,shadeHair:0x69172a,gloss:0xff9843,
  eyes:[0x533119,0xcb441b,0xffdb5b],base:0x243655,lite:0x446491,dark:0x1b1629,
  trim:0xfc5125,deep:0x88212b,foil:0xffd478,lace:0xffdda7,shoe:0x7f2d26},
 {skin:0xffcc94,shade:0xb27758,red:0xed8860,lip:0xb8403a,
  brow:0x183e4c,hair:0x0f797b,shadeHair:0x10304b,gloss:0x52ffcb,
  eyes:[0x13433c,0x00b585,0xadffbc],base:0xfff5cf,lite:0xc0fff1,dark:0x103354,
  trim:0x10bd93,deep:0x01636b,foil:0xffba5c,lace:0xffffff,shoe:0x198070},
 {skin:0x774133,shade:0x562633,red:0x994034,lip:0x3d1824,
  brow:0x352444,hair:0xdaccff,shadeHair:0x755294,gloss:0xfff6ff,
  eyes:[0x422263,0xbc6ec5,0xffc872],base:0x302668,lite:0x625dda,dark:0x181439,
  trim:0x7e99fe,deep:0x39328b,foil:0xffcf68,lace:0xefeaff,shoe:0x261930},
 {skin:0xefa873,shade:0xa45035,red:0xe06847,lip:0x9f3231,
  brow:0x6e1725,hair:0x941a38,shadeHair:0x3c1235,gloss:0xff6740,
  eyes:[0x54231e,0xac4111,0xffc850],base:0x712338,lite:0xcc3843,dark:0x341b39,
  trim:0xffb32f,deep:0xb65c28,foil:0xffeb95,lace:0xffe8b3,shoe:0x402532}
];
function crewFaceOval(S,x,y,z,rx,ry,c,bow=0,n=14,depth=.001){
 const at=a=>[x+Math.cos(a)*rx,y+Math.sin(a)*ry,z+bow*Math.cos(a)**2];
 for(let i=0;i<n;i++){
    const t=TAU*i/n,w=TAU*(i+1)/n;
    S.tri([x,y,z-depth],at(w),at(t),typeof c==='function'?c(Math.sin(t+Math.PI/n),i):c,6);
 }
}
function crewIris(S,p,d,y,k,ink){
 crewFaceOval(S,-d*.004,-.001,-.0014,k,y*.97,ink,.002,16);
 crewFaceOval(S,-d*.004,-.001,-.0026,k*.83,y*.862,h=>p.eyes[h>.25?0:h<-.45?2:1],.001,16);
 crewFaceOval(S,-d*.004,.002,-.0039,k*.47,y*.64,0x1d1125,0,12);
 crewFaceOval(S,-d*.004+.009,y*.33,-.0056,.0065,.0075,0xffffff,0,9);
 crewFaceOval(S,-d*.004-.01,-y*.48,-.005,.003,.004,0xfff7e9,0,7);
}
function crewEyes(S,i,d,p=crewDye[i],separate=false){
 const t=i===0,old=i===3,big=i===2,ink=old?0x100f19:0x240f22;
 const x=old?.036:t?.038:.041,y=old?.018:t?.037:big?.029:.028;
 const k=old?.016:t?.027:.024;
 const slope=t?-.012:big?.224:old?.024:.148;
 S.satin(.88).at(0,0,0,0,0,d*slope);
 crewFaceOval(S,0,0,0,x,y,0xfff9e6,.004,16,.001);
 if(!separate)crewIris(S,p,d,y,k,ink);
 S.satin(.66).line([[-x*d,0,.003],[-x*d*.65,y*.76,-.001],[0,y,-.0025],
    [x*.7*d,y*.84,-.001],[x*d,y*.21,.002],[(x+.011)*d,y*.535,.009]],
    [.0002,.003,.005,.006,.005,.0002],ink,5);
 if(big||i===1)S.tri([x*d,0,0],[x*.69*d,y*.9,-.004],[(x+.017)*d,y*.6,.004],ink);
 S.line([[x*d,0,.003],[x*.64*d,-y*.78,.002],[x*.1*d,-y,.0006]],
    [.0033,.0022,.0004],p.brow,5);
}
function crewBrow(S,i,d,p=crewDye[i]){
 const k=i===3?.016:i===0?.009:.0068;
 S.satin(.32).strip([[-d*.036,-.005,0],[-d*.017,0,-.003],[d*.012,.011,-.003],[d*.031,.012,.001],[d*.047,.003,.011]],
    [k*.46,k,k*.91,k*.51,0],[.001,.004,.004,.002,0],[0,0,-1],p.brow,p.shadeHair,i===3?0x6f929f:null);
}
function crewSculptFace(S,i,p=crewDye[i]){
 const old=i===3,girl=i===1||i===2;
 S.satin(.87).lathe([
    [-.17,0,0,0,-.075],[-.162,.049,.058,0,-.065],[-.144,old?.1:.084,.088,0,-.047],
    [-.118,old?.134:.119,.119,0,-.024],[-.078,.151,.142,0,-.007],
    [-.039,.166,.157,0,.001],[.022,.169,.166,0,.006],
    [.079,.165,.161,0,.012],[.127,.14,.139,0,.015],[.16,.089,.084,0,.023],[.179,0,0,0,.024]
 ],24,p.skin);
 const nz=old?-.198:-.175,nw=old?.026:.014;
 S.satin(.42).lathe([[-.092,0,0,0,-.143,p.shade],[-.083,nw,old?.029:.015,0,nz+(old?.029:.015),p.red],
   [-.068,nw*.94,old?.028:.015,0,nz+(old?.028:.015),p.skin],[-.042,.007,.008,0,-.154],[.007,0,0,0,-.152]],7,p.skin);
 for(const d of [-1,1]){
    S.satin(.75).at(d*.168,-.046,.005,0,.117,-d*.26);
    S.jewel(0,0,0,.028,.044,.024,p.skin,9)
       .jewel(.01*d,0,-.013,.015,.024,.014,p.red,7,4);
    S.at(d*.093,-.068,-.123,-.645*d,-.15);
    if(i===0){
       for(const [x,y,r] of [[0,0,.004],[.016,.002,.0032],[.008,-.012,.0031],[-.015,-.004,.0022]])
          crewFaceOval(S,x*d,y,-.002,r,r,0xb96540,0,7);
    }else if(i===2){
       S.strip([[.028*d,.009,.002],[.008*d,-.002,-.001],[-.011*d,-.006,.002]],
          [.0005,.005,0],[.001,.002,0],[0,0,-1],p.trim,p.deep);
       if(d<0)S.badge(.004,-.015,-.001,.005,.007,-.001,p.deep,p.deep);
    }else if(i===1){
       for(let j=0;j<3;j++)S.badge(.012*d*(j-1),-.002+j*.002,-.002,.0038,.006,-.002,crewFoil,crewGold);
    }
    if(old||girl){
       S.at(d*.18,-.077,-.004,-.466*d);
       S.hoop([0,-.016,0],[0,0,1],old?.026:.018,old?.006:.003,crewGold,13,5);
       S.jewel(0,0,-.019,.008,.008,.008,crewFoil,6,3);
    }
 }
 S.reset();
 if(i===1){
    S.badge(0,.043,-.164,.01,.018,-.004,crewGold,crewFoil);
    S.badge(0,.018,-.164,.004,.006,-.004,p.trim,p.deep);
 }
}
function crewMouth(S,i,p=crewDye[i]){
 const arc=i===0?.011:i===2?.001:.005;
 S.satin(.59).line([[-.033,arc,.003],[-.018,arc*.26,.0001],[0,0,0],[.02,arc*.42,0],[.033,arc*.67,.003]],
    [.0012,.0033,.003,.0036,0],p.lip,6);
 if(i===1||i===2){
    S.jewel(0,-.004,.001,.021,.005,.002,p.red,7,3);
    S.rod([-.006,-.004,-.002],[.005,-.004,-.002],.001,.0014,crewPaper,4);
 }
}
function crewHeads(g,i,sight=false){
 const p=crewDye[i];
 g.joint('neck','head',0,0,0,S=>{crewSculptFace(S,i);crewHair(S.reset(),i);});
 g.joint('head','mouth',0,-.116,-.1445,S=>crewMouth(S,i));
 for(const d of [-1,1]){
    g.joint('head','eye'+d,d*.066,i===0?-.021:-.018,-.1484,S=>crewEyes(S,i,d,p,sight));
    if(sight)g.joint('eye'+d,'pupil'+d,0,0,0,S=>{
       S.satin(.88).at(0,0,0,0,0,d*-.012);
       crewIris(S,p,d,.037,.027,0x240f22);
    });
    g.joint('head','brow'+d,d*.066,i===3?.021:.033,-.149,S=>crewBrow(S,i,d));
    if(i===1||i===2)g.joint('head','drop'+d,d*.18,-.103,-.004,S=>{
       S.rod([0,0,0],[0,-.046,0],.003,.002,crewGold,5);
       S.badge(0,-.047,-.004,.013,.035,.013,p.trim,p.deep);
       S.badge(0,-.047,.006,.013,.035,-.013,p.lite,p.foil);
       S.jewel(0,-.018,0,.007,.009,.007,crewFoil,6,3);
    });
 }
 crewHeaddress(g,i);
}
