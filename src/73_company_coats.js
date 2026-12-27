/* Measurements at ease. Hips, shoulder pivot and head height are
   vertical distances. span and stance are horizontal half widths. */
const crewCuttings=[
 {hip:.784,shoulder:.396,neck:.233,span:.192,stance:.097,coat:.995,cap:1.09,
    thigh:.361,shin:.362,sole:.108,shoe:1.02,upper:.283,lower:.312,mitten:1,arm:1,leg:1},
 {hip:.888,shoulder:.419,neck:.247,span:.177,stance:.101,coat:.905,cap:1.022,
    thigh:.414,shin:.413,sole:.119,shoe:.966,upper:.297,lower:.323,mitten:.953,arm:.866,leg:.925},
 {hip:.819,shoulder:.406,neck:.232,span:.176,stance:.102,coat:.903,cap:1.037,
    thigh:.388,shin:.375,sole:.106,shoe:.927,upper:.289,lower:.317,mitten:.966,arm:.901,leg:1},
 {hip:.887,shoulder:.514,neck:.303,span:.287,stance:.128,coat:1.431,cap:1.192,
    thigh:.419,shin:.417,sole:.133,shoe:1.306,upper:.366,lower:.398,mitten:1.369,arm:1.42,leg:1.334},
 {hip:.822,shoulder:.472,neck:.264,span:.244,stance:.121,coat:1.208,cap:1.136,
    thigh:.391,shin:.371,sole:.124,shoe:1.164,upper:.332,lower:.371,mitten:1.091,arm:1.195,leg:1.121},
 {hip:.851,shoulder:.404,neck:.243,span:.17,stance:.1,coat:.895,cap:1.011,
    thigh:.405,shin:.394,sole:.107,shoe:.961,upper:.293,lower:.321,mitten:.934,arm:.91,leg:.91},
 {hip:.913,shoulder:.448,neck:.269,span:.211,stance:.109,coat:1.047,cap:1.072,
    thigh:.432,shin:.426,sole:.119,shoe:1.055,upper:.321,lower:.353,mitten:1.044,arm:1.021,leg:1.025},
 {hip:.873,shoulder:.476,neck:.282,span:.248,stance:.122,coat:1.245,cap:1.15,
    thigh:.409,shin:.405,sole:.129,shoe:1.185,upper:.35,lower:.369,mitten:1.107,arm:1.293,leg:1.186}
];
function crewCrest(S,i,x=0,y=0,z=0,r=.047,dir=-1){
 const t=r/.047,p=crewDye[i],pnt=(x1,y1,z1=0)=>[x+x1*t,y+y1*t,z+z1*t*dir];
 S.hoop([x,y,z],[0,0,dir],r,.0053*t,crewGold,14,5);
 S.jewel(x,y,z,.045*t,.045*t,.009*t,p.deep,12,4);
 S.gilt(1.36);
 if(i===0){
    for(const d of [-1,1])S.plate(pnt(.012*d,.005,.011),pnt(.039*d,.013,.009),
       pnt(.012*d,-.009,.011),.003*t,crewFoil,crewGold);
    S.badge(x,y,z+.011*t*dir,.014*t,.029*t,.007*t*dir,crewGold,crewFoil);
 }else if(i===1){
    for(const d of [-1,1])S.plate(pnt(.028*d,.013,.012),pnt(0,.033,.01),pnt(0,-.036,.017),.004*t,d<0?p.trim:crewFoil,p.lace);
 }else if(i===2){
    for(let j=0;j<5;j++){
       const a=TAU*j/5,at=(k,q)=>pnt(k*Math.sin(a)+q*Math.cos(a),k*Math.cos(a)-q*Math.sin(a),.012);
       S.tri(at(-.001,0),at(.026,-.009),at(.036,0),p.lite);
       S.tri(at(-.001,0),at(.026,.009),at(.036,0),p.foil);
    }
 }else{
    S.rod(pnt(0,-.027,.011),pnt(0,.028,.011),.004*t,.004*t,crewFoil,5);
    S.rod(pnt(-.019,.012,.011),pnt(.019,.012,.011),.004*t,.004*t,crewFoil,5);
    S.line([pnt(-.029,-.008,.011),pnt(-.02,-.02,.013),pnt(0,-.027,.012),pnt(.02,-.02,.013),pnt(.029,-.008,.011)],.005*t,crewGold);
 }
 S.gilt(0);
}
function crewTorso(S,i){
 const p=crewDye[i],b=p.base,c=p.lite,d=p.dark,old=i===3,tuck=i===0;
 const w=old?.182:tuck?.143:.129,high=old?.202:.184;
 S.satin(.38).lathe([
    [-.037,.176,.134], [.045,w+.021,.12],[.138,w,.102],
    [.195,w+.008,.111],[.294,high-.003,.141,0,-.012],
    [.357,high+.009,.139,0,-.012],[.404,.184,.111],[.432,.119,.099],[.444,.065,.06]
 ],16,(k,j)=>i===1&&j<5?d:i===2&&j<=3?p.deep:(k%4===1?crewPaint(b,.915):b));
 S.satin(.71).lathe([[.371,.066],[.445,.061],[.528,.058],[.554,.071]],10,p.skin);
 if(i===0||i===3)crewPeacoat(S,i);
 else if(i===1)crewFlightsuit(S,p);
 else crewKimono(S,p);
 crewBelt(S.reset(),i);
}
function crewPeacoat(S,i){
 const p=crewDye[i],old=i===3;
 const cloth=old?p.lace:0xffeed1;
 // A little striped jumper under the lapels.
 S.satin(.5);
 for(let j=0;j<6;j++){
    const y=.227+j*.038,z=-.165+.068*ss(.327,.48,y);
    const w=.016+j*.018,v=-.165+.068*ss(.327,.48,y+.038);
    S.quad([-w,y,z],[w,y,z],[w+.016,y+.038,v],[-w-.016,y+.038,v],
       j%2&&old?0x284c6b:cloth);
 }
 for(const d of [-1,1]){
    const a=[d*.153,.421,-.087],b=[d*.052,.443,-.106],c=[d*.088,.338,-.159],
       e=[d*.139,.358,-.146],f=[.013*d,.19,-.132],v=[d*.029,.264,-.171];
    S.satin(.1).plate(a,b,c,.016,p.lite,p.dark)
       .plate(e,c,f,.012,p.lite,p.dark).tri(e,v,f,p.lite).tri(e,c,v,p.lite);
    S.line([a,b,c,v,f],.004,crewGold,5);
    S.rod([.136*d,.398,-.104],[.108*d,.385,-.134],.009,.007,crewOld,5);
    S.jewel(.116*d,.389,-.134,.011,.012,.007,crewFoil,6,3);
    for(let k=0;k<3;k++){
       const y=.173+k*.058,x=(.061+k*.013)*d,z=-.11-k*.019;
       S.jewel(x,y,z,.014,.013,.009,crewGold,7,4)
          .jewel(x,y,z-.008,.007,.006,.003,crewOld,5,3);
    }
 }
 if(old){
    S.satin(.16).lathe([[.399,.146,.112,0,0,0x5a2831],[.43,.169,.144,0,.018,p.deep],
       [.459,.166,.135,0,.022,crewGold],[.47,.164,.136,0,.018]],16,p.deep);
    for(const s of [-1,1]){
       // Flared storm collar and brass rivets.
       S.plate([.059*s,.33,-.177],[.173*s,.456,-.142],[.118*s,.52,.044],.019,0x6c3024,crewBronze);
       S.plate([.173*s,.456,-.142],[.184*s,.5,.104],[.118*s,.52,.044],.016,0xb54728,p.deep);
       S.line([[.059*s,.33,-.183],[.177*s,.46,-.142],[.184*s,.507,.105],[0,.526,.171]],.009,crewGold,6);
       S.plate([.18*s,.489,.11],[.164*s,.37,.067],[0,.52,.17],.016,p.base,p.dark);
       S.plate([0,.52,.17],[.164*s,.37,.067],[0,.36,.136],.013,p.lite,p.dark);
       S.line([[.124*s,.372,-.156],[.154*s,.337,-.126],[.151*s,.314,-.133],[.089*s,.282,-.154]],
          .006,crewOld,6);
    }
    crewCrest(S,i,0,.231,-.178,.034);
 }else{
    // Satchel strap is interrupted by a broad folded scarf.
    S.strip([[.156,.428,.047],[.138,.428,-.084],[.078,.354,-.173],
       [-.013,.274,-.177],[-.099,.183,-.11],[-.16,.099,.012]],
       [.022,.026,.021,.024,.023,.022],.009,[0,0,-1],0x8f3721,0x682522,0x9c4a28);
    S.line([[.137,.429,-.097],[.077,.356,-.184],[-.014,.274,-.189],[-.096,.184,-.121]],.002,crewGold);
    S.satin(.235).lathe([[.374,.096,.153,0,-.012,p.deep],
       [.394,.162,.156,0,-.012,p.trim],[.428,.189,.178,0,.002,0xff5424],
       [.439,.184,.166,0,0,p.trim],[.459,.181,.162,0,0,p.deep],[.476,.122,.127]],14,p.trim,.144,.045);
    S.strip([[-.111,.423,-.118],[-.067,.391,-.172],[.011,.368,-.172],[.106,.426,-.149]],
       [.027,.034,.04,.026],[.012,.018,.014,.018],[0,0,-1],0xf43813,p.deep,0xff632f);
    crewCrest(S,i,-.082,.397,-.178,.033);
 }
}
function crewFlightsuit(S,p){
 S.satin(.58).lathe([[.128,.129,.11,0,0,p.base],[.22,.156,.124,0,0,p.deep],
    [.318,.199,.149,0,-.011,p.base],[.367,.184,.129,0,-.009,p.lace],
    [.422,.098,.099],[.457,.074,.076,0,0,crewGold],[.47,.076,.078]],16,p.base);
 for(const d of [-1,1]){
    const a=[.146*d,.424,-.096],b=[.092*d,.393,-.127],
       c=[.064*d,.308,-.173],e=[0,.233,-.145],f=[.169*d,.327,-.109];
    S.plate(a,b,c,.009,p.lite,p.deep).plate(a,c,f,.011,p.trim,p.base)
       .plate(f,c,e,.007,p.base,p.dark);
    S.line([[.079*d,.457,-.059],b,c,e],.005,crewGold)
       .line([a,[.184*d,.374,-.063],f,[.056*d,.21,-.142],[0,.171,-.138]],.004,crewFoil);
    S.tri([.196*d,.366,.028],[.169*d,.442,-.034],[.237*d,.486,.079],p.trim);
    S.strip([[.064*d,.449,.016],[.118*d,.435,.029],[.198*d,.451,.111],[.232*d,.501,.186]],
       [.049,.063,.066,0],[.022,.038,.037,0],[.16*d,1,-.14],p.lace,p.deep,p.lite);
    for(let k=0;k<3;k++){
       const u=k*.02;
       S.plate([(.118+u)*d,.353,-.146+u],[d*(.146+u),.364,-.114+u],[d*(.13+u),.418-u,-.133+u],
         .008,k===1?crewGold:p.lace,p.base);
    }
 }
 S.satin(.3).badge(0,.33,-.173,.039,.083,-.019,p.deep,p.lite);
 crewCrest(S,1,0,.368,-.169,.044);
 S.jewel(0,.259,-.167,.013,.022,.012,crewGold,7,4);
}
function crewKimono(S,p){
 S.lathe([[.216,.153,.124,0,0,p.deep],[.354,.201,.153,0,-.004,p.base],
    [.404,.193,.124,0,.008,p.lite],[.442,.124,.096]],16,p.base);
 for(const d of [-1,1]){
    S.strip([[.072*d,.446,.009],[.097*d,.416,-.109],[.056*d,.352,-.17],
       [-.026*d,.258,-.169],[-.098*d,.18,-.12]],[.028,.039,.038,.043,.035],
       [.011,.015,.017,.015,.012],[0,0,-1],p.lite,p.deep,d===1?p.deep:p.trim);
    S.line([[.043*d,.419,-.117],[.019*d,.345,-.17],[-.044*d,.282,-.176],[-.113*d,.19,-.132]],.004,crewFoil);
 }
 S.satin(.26).lathe([[.059,.17,.124,0,0,p.dark],[.112,.151,.117,0,0,p.deep],
    [.18,.158,.127,0,0,p.trim],[.215,.172,.137,0,-.006,crewGold],[.227,.174,.139,0,-.006]],16,p.trim);
 S.satin(.15).lathe([[.445,.074,.074,0,0,crewGold],[.453,.074,.075,0,0,p.dark],
    [.47,.074,.074]],12,p.dark);
 S.at(.102,.352,-.145,-.44);crewFlower(S,p.lite,p.trim);S.reset();
 // The obi folds to a butterfly in back.
 for(const d of [-1,1]){
    const a=[d*.028,.152,.133],b=[d*.243,.261,.161],c=[d*.214,.058,.193],v=[d*.147,.155,.239];
    S.plate(a,b,v,.015,p.trim,p.deep).plate(a,c,v,.015,p.deep,p.dark).plate(b,c,v,.016,p.lite,p.trim);
    S.line([b,v,c],.006,crewGold);
 }
 S.jewel(0,.151,.205,.076,.074,.054,p.deep,8,4);
 crewCrest(S,2,0,.154,.261,.048,1);
}
function crewBelt(S,i){
 const p=crewDye[i],old=i===3,w=old?.221:.176,h=old?.157:.136,t=i===2?p.trim:i===1?p.deep:0x703032;
 S.lathe([[.048,w,h,0,0,crewOld],[.058,w+.002,h+.002,0,0,t],
    [.112,w-.006,h,0,0,crewGold],[.119,w-.008,h-.001]],18,t);
 for(const d of [-1,1]){
    for(let j=0;j<3;j++){
       const a=.43+j*.421,x=Math.sin(a),z=-Math.cos(a);
       S.at(d*x*w,.084,z*h,-a*d).box(0,0,0,.019,.074,.019,j===1?crewOld:p.deep)
          .jewel(0,.016,-.011,.006,.007,.005,crewGold,6,3);
    }
 }
 S.reset();
 crewCrest(S,i,0,.086,-h-.016,.042);
 if(i===2){
    // The stoppered ink flask on her left hip.
    S.at(-.183,.089,-.027,-.77,.071,-.213).lathe([
       [-.127,.016,.019,0,0,crewGold],[-.115,.047,.042,0,0,p.deep],
       [-.058,.049,.043,0,0,p.foil],[-.041,.031,.032,0,0,crewGold],[-.026,.028,.027,0,0,p.dark],
       [-.013,.021,.019,0,0,crewOld],[.009,.025,.025]
    ],9,p.dark).badge(0,-.084,-.046,.018,.027,-.009,crewFoil,p.lite);
 }
}
