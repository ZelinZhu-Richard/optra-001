/* The couriers on the reverse of the four seals. All measurements
   are local to a hinge. A plait is free to trail the skull and a
   bob on a hat hangs from its own pin. */
function crewPrismStar(S,x,y,z,r,c=crewFoil,b=crewGold,n=4){
 const point=(a,t,d=0)=>[x+r*t*Math.sin(a),y+r*t*Math.cos(a),z+d*r];
 for(let k=0;k<n;k++){
    const a=k*TAU/n,mid=point(a,1);
    S.tri([x,y,z-.24*r],point(a-Math.PI/n,.351),mid,c);
    S.tri([x,y,z-.24*r],mid,point(a+Math.PI/n,.351),b);
    S.tri([x,y,z+.18*r],point(a-Math.PI/n,.351),mid,b);
    S.tri([x,y,z+.18*r],mid,point(a+Math.PI/n,.351),c);
 }
}
function crewPlume(S,b,end,w,d,p,tint,edge){
 const t=(f,c=0)=>[lerp(b[0],end[0],f)+d*c*w,lerp(b[1],end[1],f),lerp(b[2],end[2],f)+Math.sin(f*Math.PI)*w*.34];
 const centre=[t(0),t(.29,-.14),t(.68,-.09),t(1)];
 S.strip(centre,[w*.24,w,w*.677,0],[.002,w*.223,w*.162,0],[.14*d,.05,-1],tint,p.deep,edge);
 S.line(centre,[.008,.005,.003,0],edge,4);
 for(const f of [.27,.44,.56])S.plate(t(f),t(f-.118,d>0?.72:.68),t(f+.18,.71),.003,tint,p.deep);
}
function crewPart(S,i,p){
 const tavi=i===5,cal=i===4,bell=i===7;
 const front=tavi?.058:bell?.087:cal?.091:.076;
 const top=tavi?.225:cal?.221:bell?.193:.207;
 const h=bell?-.301:tavi?-.193:cal?-.138:-.186;
 // The final row of facets hugs the cheek, then falls behind the ears.
 const n=28;
 const point=(k,j)=>{
    const a=k*TAU/n,g=Math.cos(a),dark=ss(.81,-.06,g);
    const wave=(k%2?.932:1);
    const r=[0,.132,.192,.201,.191,.166][j]*wave;
    const f=[top,top*.82,.118,front,front-.013,front-.022][j];
    return [Math.sin(a)*r,f-dark*ss(2,5,j+1)*[0,0,.016,.049,.133,front-h][j]-.011*(k%2),.012-g*r+dark*.033];
 };
 for(let j=1;j<=5;j++)for(let k=0;k<n;k++){
    const a=point(k,j-1),b=point(k+1,j-1),c=point(k+1,j),v=point(k,j);
    const col=j===5?p.shadeHair:k%2?crewPaint(p.hair,.776):p.hair;
    if(j===1)S.tri(a,c,v,col);else S.quad(a,b,c,v,col);
 }
 for(const d of [-1,1]){
    for(let k=0;k<6;k++){
       const a=(1.318+k*.308)*d,x=Math.sin(a),z=-Math.cos(a);
       const t=h-(k%2)*.029-(bell?.029:0),r=cal?.166:.203;
       const col=(k===0||k===4)&&!cal?p.gloss:p.hair;
       S.strip([[.107*x,.162,.021+.11*z],[.199*x,.074,.021+.202*z],
          [.198*x,-.044,.018+.218*z],[r*x,t*.77,.029+r*z],[x*r*.86,t,.041+r*.93*z]],
          [.012,.054,.05,.029,0],[.001,.024,.014,.007,0],[x,.15,z],col,p.shadeHair,p.gloss);
    }
 }
 if(cal){
    // A short, flame-shaped ridge seen through the lifted goggles.
    for(let j=-4;j<=4;j++){
       const x=j*.035,h=.199-.013*Math.abs(j),z=-.163+.031*j*j/8;
       S.strip([[x,.067,z],[x+.004,.134,z-.008],[x+.012,h,z+.045],[x+.063,h+.058,z+.16]],
          [.011,.038,.05,0],[.005,.018,.024,0],[0,.71,-1],j%2?p.hair:p.gloss,p.shadeHair,p.hair);
    }
 }else{
    // Direction and length of each separate forelock set the part.
    const locks=tavi?[[-.12,-.138,-.106],[-.095,-.05,.019],[-.04,.016,.051],[.02,.085,.033],[.09,.137,-.081]]:
       bell?[[-.13,-.125,-.106],[-.067,-.101,.009],[0,-.035,.044],[.077,.087,.053],[.113,.14,-.106]]:
       [[-.139,-.127,-.108],[-.112,-.089,.04],[-.063,-.005,.024],[-.031,.059,.05],[.028,.141,-.086]];
    for(let j=0;j<locks.length;j++){
       const [x,v,y]=locks[j],z=-.203+.037*Math.abs(x)/.14;
       const light=bell&&j===2?0xffb843:tavi&&j===3?0x97ffdf:p.hair;
       S.strip([[x-.016,.146,z+.077],[x,.113,z],[lerp(x,v,.57),Math.max(.045,y+.036),z-.014],[v,y,z-.003]],
          [.036,.065,.042,0],[.011,.025,.021,0],[0,.18,-1],light,p.shadeHair,p.gloss);
    }
 }
 S.reset();
}
function crewSecondFace(S,i,p){
 crewSculptFace(S,i);
 crewPart(S.reset(),i,p);
 for(const d of [-1,1]){
    S.at(d*.092,-.063,-.129,-.645*d,-.15);
    if(i===4){
       for(const [x,y,r] of [[.008,-.004,.0036],[.026,.004,.0034],[-.002,-.013,.0028],[-.022,.001,.0026],[-.01,.008,.003]])
          crewFaceOval(S,x*d,y,-.002,r,r,0x74332b,0,6);
       if(d<0)S.line([[-.026,-.004,-.003],[-.011,.003,-.004],[.009,.016,-.003]],[.0004,.0027,.0002],p.lace);
    }
    if(i===5){
       for(let k=0;k<2;k++)S.strip([[.03*d,.009-.012*k,0],[.007*d,-.004-.011*k,-.004],[-.012*d,-.007-.01*k,.001]],
          [.002,.005,0],[.001,.002,0],[0,0,-1],k?p.trim:0xdf3821,k?p.lite:0x952129);
    }
    if(i===7){
       S.badge(.002,-.006,-.004,.006,.011,-.003,crewGold,crewFoil);
       S.badge(.018,.001,-.002,.003,.006,-.002,crewGold,crewFoil);
    }
    if(i===6){
       S.reset().at(.073*d,-.019,-.182,-d*.209);
       S.gilt(.912).hoop([0,0,0],[0,0,1],.061,.0047,crewGold,19,5);
       S.hoop([0,0,0],[0,0,1],.057,.0018,p.dark,18,4);
       S.hoop([0,0,0],[0,0,1],.051,.0021,p.lace,10,4,.9,2.15);
       S.rod([.058*d,0,0],[.105*d,.016,.176],.005,.003,crewGold,5);
    }
 }
 S.reset();
 if(i===6)S.line([[-.018,-.01,-.18],[0,-.003,-.188],[.018,-.01,-.18]],.0038,crewGold);
 if(i===5||i===7){
    S.gilt(1).badge(0,.032,-.166,.008,.014,-.005,i===5?0xbe3626:crewGold,crewFoil);
 }
}
function crewGoggles(g,p){
 g.joint('head','knot',.022,.219,.112,S=>{
    S.satin(.32).lathe([[-.083,.061],[-.029,.055],[-.024,.084,0.075,0,0,crewGold],[.003,.079,.071,0,0,p.deep],
       [.018,.062],[.025,.111,.104,0,.019],[.093,.123,.16,-.019,.073],[.159,.084,.123,-.04,.116],[.194,0,0,-.054,.127]],14,
       k=>k%2?p.hair:p.shadeHair,0,.079);
    for(let k=0;k<7;k++){
       const a=k/7*TAU,x=Math.sin(a),z=Math.cos(a);
       S.strip([[x*.07,.019,z*.071],[x*.128,.093,.054+z*.16],[x*.117-.04,.174,.115+z*.113],[-.106+x*.042,.186,.124+z*.07]],
          [.012,.038,.031,0],[.008,.018,.011,0],[x,.23,z],p.hair,p.shadeHair,p.gloss);
    }
    S.rod([-.174,.008,0],[.193,-.019,.051],.006,.011,crewGold,7);
    S.jewel(.19,-.019,.051,.023,.023,.023,crewFoil);
 });
 g.joint('head','goggles',0,.114,-.152,S=>{
    S.satin(.12).line([[-.189,-.017,.182],[-.17,.002,.07],[0,.003,-.007],[.17,.002,.07],[.189,-.017,.182]],.027,0x562026,6);
    for(const d of [-1,1]){
       S.at(.079*d,0,-.025,-.262*d,.19);
       S.jewel(0,0,0,.078,.067,.037,crewOld,15,5);
       S.gilt(.85).hoop([0,0,-.031],[0,0,1],.062,.011,crewGold,16,5);
       S.jewel(0,0,-.035,.056,.054,.023,0x10344f,14,4);
       S.hoop([0,0,-.052],[0,0,1],.036,.005,0x8dffff,9,4,.55,2.24);
       S.jewel(-.017,.019,-.057,.012,.006,.002,0xffffe4);
    }
 });
}
function crewWingCrown(g,p){
 for(const d of [-1,1]){
    g.joint('head','comb'+d,d*.161,.057,.017,S=>{
       for(let j=0;j<4;j++){
          const end=[(.048+j*.048)*d,.281-j*.051,.183+j*.055];
          crewPlume(S,[0,0,0],end,.043-j*.002,d,p,j===2?p.trim:p.base,j===2?crewFoil:p.lite);
       }
       S.gilt(.81).jewel(.014*d,.026,-.036,.043,.046,.021,crewGold,10,4);
       S.jewel(.014*d,.026,-.052,.032,.032,.013,0xbc2b21,10,4);
       S.badge(.014*d,.026,-.067,.014,.023,-.005,crewFoil,crewGold);
    });
 }
 let parent='head';
 for(let k=0;k<8;k++){
    const n='plume'+k;
    g.joint(parent,n,0,k?0:.17,k?.095:.116,S=>{
       const w=.093-.008*k;
       for(const d of [-1,1]){
          S.strip([[.024*d,0,-.026],[w*.39*d,-.021,.041],[w*.418*d,-.041,.114],[w*.97*d,-.034,.21]],
           [w*.5,w*.66,w*.55,0],[.021,.038,.026,0],[.11*d,1,0],k>4?p.trim:p.hair,p.shadeHair,p.gloss);
       }
       if(!k||k===4)S.hoop([0,-.01,0],[0,0,1],w*.824,.011,crewGold);
    });
    parent=n;
 }
}
function crewAstrologer(g,p){
 g.joint('head','hood',0,.137,.012,S=>{
    // Brim with a folded lip only on the right. The wearer can see
    // past it to read the horizon with his left eye.
    const at=(a,t)=>[Math.sin(a)*t,.074*Math.sin(a-.6)*t+.034*Math.sin(a*3+.38)*t/.45,-Math.cos(a)*t*.855];
    const n=32;
    for(let k=0;k<n;k++){
       const a=k*TAU/n,b=(k+1)*TAU/n;
       let u=at(a,.182),v=at(b,.182);
       for(const [r,c] of [[.28,p.deep],[.297,crewGold],[.401,p.base],[.421,p.lite],[.437,crewGold]]){
          const x=at(a,r),z=at(b,r);
          S.quad(u,v,z,x,c);u=x;v=z;
       }
       if(!(k%2))S.jewel(...at(a,.352),.009,.007,.009,k%4?p.trim:crewGold,5,3);
    }
    S.satin(.38).lathe([[-.011,.222,.212],[.051,.215,.21,0,.008,crewGold],
       [.068,.204,.189,0,.012,p.trim],[.117,.171,.173,-.016,.02,crewGold],[.128,.168,.159,-.019,.02,p.base],
       [.218,.118,.113,-.066,.051],[.309,.072,.072,-.137,.094],[.362,.044,.041,-.228,.122],[.338,0,0,-.355,.173]],18,
       k=>k%3?p.base:p.deep,0,.081);
    S.at(-.027,.109,-.198,.1);
    S.gilt(.898).hoop([0,0,0],[0,0,1],.075,.009,crewGold,17);
    S.jewel(0,0,.009,.059,.059,.012,p.dark);
    crewPrismStar(S,0,0,-.017,.067,p.lace,p.lite);
    S.reset().jewel(-.352,.337,.168,.026,.026,.026,crewFoil);
 });
 g.joint('hood','charm',-.351,.338,.167,S=>{
    S.rod([0,0,0],[0,-.115,0],.003,.003,crewGold);
    crewPrismStar(S,0,-.148,0,.066,crewFoil,p.trim);
 });
}
function crewBellHelm(g,p){
 g.joint('head','crown',0,.098,.02,S=>{
    S.satin(.42).lathe([[-.017,.204,.183,0,0,crewBronze],[-.004,.208,.191,0,0,crewGold],
       [.021,.204,.192,0,0,p.dark],[.044,.201,.186,0,0,crewGold],
       [.053,.197,.18,0,0,p.base],[.092,.181,.153],[.139,.122,.104],[.159,0]],20,
       i=>i%2?p.base:p.lite,0,.029);
    for(const d of [-1,1]){
       S.strip([[0,-.034,-.21],[d*.078,.011,-.19],[d*.148,.081,-.144],[d*.217,.218,-.065]],
          [.011,.042,.035,0],[.005,.023,.024,0],[.121*d,.421,-1],crewGold,crewBronze,crewFoil);
       for(let k=0;k<3;k++){
          const a=[.156*d,-.045+k*.034,-.034],b=[(.272+k*.01)*d,.029+.059*k,.284-.041*k];
          S.strip([a,[.242*d,.018+.038*k,.093],b],[.013,.041,0],[.006,.021,0],[d*.81,.214,-1],
             k===1?crewGold:p.trim,crewBronze,crewFoil);
       }
       S.at(d*.194,-.066,-.027,-d*1.14);
       S.jewel(0,0,0,.083,.09,.048,p.deep,13,5);
       S.hoop([0,0,-.026],[0,0,1],.063,.014,crewGold);
       S.badge(0,.001,-.047,.029,.058,-.014,crewGold,crewFoil);
       S.reset();
    }
    S.at(0,.037,-.2);
    S.badge(0,0,0,.059,.086,-.034,crewGold,crewBronze);
    S.badge(0,.005,-.024,.039,.053,-.023,p.lite,p.base);
    S.jewel(-.009,.027,-.043,.008,.008,.004,crewFoil);
 });
 for(const d of [-1,1]){
    let root='head';
    for(let k=0;k<5;k++){
       const name='lock'+d+'_'+k;
       g.joint(root,name,k?0:d*.126,k?-.108:-.055,k?0:.142,S=>{
          const w=.073-.006*k;
          S.lathe([[.055,.026],[0,w],[-.065,w*.89],[-.127,.014]],10,j=>j%2?p.hair:p.shadeHair,0,.132);
          S.hoop([0,-.072,0],[0,1,0],w*.842,.009,k%2?p.trim:crewGold,11,4);
          if(k===4)S.jewel(0,-.146,0,.03,.059,.03,crewGold);
       });
       root=name;
    }
 }
}
function crewOtherHead(g,i){
 const p=crewDye[i],face=i===5||i===7?2:1;
 g.joint('neck','head',0,0,0,S=>crewSecondFace(S,i,p));
 g.joint('head','mouth',0,-.116,-.1445,S=>crewMouth(S,i===4?0:i===6?3:1,p));
 for(const d of [-1,1]){
    g.joint('head','eye'+d,d*.066,-.019,-.1484,S=>crewEyes(S,face,d,p));
    g.joint('head','brow'+d,d*.066,.033,-.149,S=>crewBrow(S,i===4?0:face,d,p));
    g.joint('head','drop'+d,d*.185,-.084,-.018,S=>{
       S.jewel(0,0,0,.016,.016,.016,crewGold,7,4);
       if(i===4)return;
       S.rod([0,0,0],[0,-.073,0],.004,.002,crewGold);
       if(i===6)crewPrismStar(S,0,-.093,0,.032,p.foil,p.trim);
       if(i===5)S.jewel(0,-.098,0,.015,.042,.015,p.trim);
       if(i===7)S.lathe([[-.104,.028],[-.072,.019],[-.061,0]],9,crewGold).jewel(0,-.112,0,.01,.01,.01,p.lite);
    });
 }
 [crewGoggles,crewWingCrown,crewAstrologer,crewBellHelm][i-4](g,p);
}
