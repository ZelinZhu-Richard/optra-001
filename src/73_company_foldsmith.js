/* A scored sheet has a ridge between the two points A and C. The
   darker underside is its own fold, so every silhouette reads from
   both sides of a hand. These surfaces also form the small animals. */
function crewLeafFold(S,A,B,C,D,col,under,crease,trim=0){
 const T=crewLerp3(A,C,.48).map((x,i)=>x+crease[i]);
 const back=crewPaint(under,.72);
 S.tri(A,B,T,col).tri(B,C,T,crewPaint(col,.865)).tri(T,C,D,under).tri(T,D,A,crewPaint(under,1.12));
 S.tri(A,D,C,back).tri(C,B,A,crewPaint(under,.92));
 if(trim)S.line([A,T,C],[trim*.62,trim,trim*.23],crewFoil,4);
 return S;
}
function crewFoxfire(S){
 const wine=0x9d1231,rust=0xe63421,hot=0xffb424;
 crewGrip(S,0,-.14,.132,.025);
 S.lathe([[-.237,0],[-.197,.056,.035,0,0,wine],[-.158,.061,.031,0,0,crewGold],[-.134,.027]],7,crewGold);
 crewEdgeFold(S,[[0,.122,.049,.076,.033],[.017,.323,.099,.077,.041],[.043,.49,.11,.067,.041],
    [.017,.623,.063,.063,.04],[-.071,.933,.094,.061,.039],[-.087,1.22,.078,.112,.024],[0,1.53,0,0,0]],
    rust,0x4a1430,0xffc230,2.28);
 for(const s of [-1,1]){
    // The ears form the guard. Two bright tails run up the fuller.
    const p=(x,y,z=0)=>[s*x,y,z];
    crewLeafFold(S,p(.017,.14),p(.183,.155),p(.28,.395),p(.107,.263),wine,rust,[0,0,.057],.009);
    S.strip([p(0,.112),p(.141,.108),p(.216,.196),p(.28,.395)],
       [.039,.019,.019,0],.023,[0,0,-1],crewGold,crewOld,hot);
    S.gilt(1.83).strip([[0,.187,s*.043],[.04,.344,s*.046],[.019,.53,s*.046],
       [-.079,.875,s*.045],[-.09,1.184,s*.032],[0,1.53,0]],[.024,.026,.014,.018,.023,0],.003,[0,0,s],hot,rust,crewPaper).gilt(0);
    for(let j=0;j<3;j++){
       const y=.317+.168*j,x=.114-j*.025;
       crewLeafFold(S,p(x*.5,y),p(x*1.32,y+.037),p(x*1.26+.08,y+.197),p(x*.79,y+.12),
          j===1?rust:crewPaper,j===2?hot:wine,[0,0,.022],.004);
    }
    S.badge(0,.159,.055*s,.096,.129,.032*s,crewShine,crewGold);
    S.gilt(2.1).jewel(.04*s,.174,.089,.013,.012,.017,hot,6,3).gilt(0);
 }
 crewGem(S,0,.113,0,.049,wine,hot);
}
function crewKestrelLimb(S,d){
 const jade=0x10695c,blue=0x103156,light=0x65ffc6;
 const p=(y,z,x=0)=>[x,y*d,z];
 S.strip([p(0,0),p(.21,-.078),p(.38,-.124),p(.54,-.047),p(.76,.199),p(.853,.16)],
    [.031,.047,.081,.045,.026,0],[.022,.03,.043,.021,.016,0],[1,0,0],jade,blue,crewGold);
 for(let j=0;j<5;j++){
    const y=.07+j*.091,z=-.15+.021*Math.abs(j-2);
    const a=p(y,z+.114),b=p(y+.043,z-.08),end=p(y+.241+.044*j,z-.211+.016*j*j);
    crewLeafFold(S,a,b,end,p(y+.146,z+.012),j%2?jade:crewPaper,j===4?crewGold:0x279c85,[.028*d,0,0],.006);
    S.gilt(1.85).rod(b,end,.008,.001,light,4).gilt(0);
 }
 S.hoop(p(.619,.038),[1,0,0],.121,.012,crewGold,15,5);
 S.gilt(2.2).jewel(0,.76*d,.199,.031,.039,.031,light,7,4).gilt(0);
}
function crewCarpKnife(S,d){
 const ink=d===1?0x164996:0x972f22,scale=d===1?0x39cfff:0xff9c22;
 crewGrip(S,2,-.119,.105,.021);
 const rows=[[0,.105,.05,.065,.032],[.033,.28,.069,.097,.043],[.049,.473,.115,.077,.045],
    [-.007,.681,.085,.052,.042],[-.048,.805,.06,.049,.023],[0,1.04,0,0,0]];
 if(d===-1)for(const v of rows)v[0]*=-1;
 crewEdgeFold(S,rows,ink,scale,crewShine,1.66);
 for(const s of [-1,1]){
    const p=(x,y,z=0)=>[x*s,y,z];
    crewLeafFold(S,p(0,.116),p(.21,.104),p(.149,.284),p(.041,.231),scale,ink,[0,0,.035],.006);
    crewLeafFold(S,p(0,-.098),p(.123,-.221),p(.029,-.176),p(0,-.141),crewPaper,scale,[0,0,.014],.005);
    for(let i=0;i<4;i++)S.badge((.049-.008*i)*d,.29+.081*i,.046*s,.047-.005*i,.055,.018*s,
       i%2?crewGold:scale,i%2?ink:crewPaper);
 }
 crewGem(S,0,.155,0,.051,ink,scale,2.18);
}
function crewBrassHorn(S){
 const coal=0x322336,violet=0x552c4b,sun=0xff8d2a;
 crewGrip(S,3,-.487,.294,.043);
 S.hoop([0,-.589,0],[0,0,1],.103,.031,crewGold,12,6);
 S.lathe([[.238,.041],[.297,.083,.082,0,0,crewGold],[.35,.076,.075,0,0,coal],
    [1.203,.066,.074,0,0,crewBronze],[1.373,.104,.103,0,0,crewOld],[1.627,.221,.139,0,0,coal],
    [1.823,.186,.161,0,0,crewGold],[2.09,0]],9,violet);
 for(const d of [-1,1]){
    S.line([[.071*d,.297,0],[.071*d,1.266,0],[.147*d,1.53,0]],[.019,.012,.043],crewGold,5);
    const horn=[],width=[];
    for(let k=0;k<=22;k++){
       const t=k/22,a=t*TAU*1.15-1.064,R=.077+.245*t;
       horn.push([(.357-R*Math.cos(a))*d,1.623+R*Math.sin(a),.051*Math.sin(a)]);
       width.push(.025+.091*t);
    }
    S.strip(horn,width,width,[0,0,1],crewGold,crewBronze,crewOld);
    for(let k=4;k<horn.length;k+=3)S.rod(horn[k-1],horn[k],width[k]*1.12,width[k]*1.13,k%2?crewFoil:coal,9);
    crewLeafFold(S,[0,.601,0],[.259*d,.704,0],[.394*d,.543,0],[.215*d,.499,0],coal,crewOld,[0,0,.068],.011);
    crewLeafFold(S,[.155*d,1.668,0],[.571*d,1.398,0],[.637*d,1.053,0],[.357*d,1.423,0],
       violet,crewGold,[0,0,.121],.017);
    S.gilt(1.98).badge(.089*d,1.687,.15,.036,.073,.034,crewShine,sun).gilt(0);
 }
 crewGem(S,0,1.829,.096,.141,coal,sun,1.79);
 crewGem(S,0,.599,0,.084,violet,sun,1.64);
}

function crewPhoenixCuff(S,d){
 const gold=0xffca5b,deep=0x8b162d,scarlet=0xef341b;
 for(let j=-2;j<=2;j++){
    const t=j*.49,x=d*Math.cos(t),z=Math.sin(t);
    const p=(r,y,s=0)=>[r*x-s*z,y,r*z+s*x];
    const tip=p(.34-.026*Math.abs(j),-.431+.073*Math.abs(j),-.035*d);
    crewLeafFold(S,p(.16,.086),p(.251,-.161,.063),tip,p(.196,-.081,-.061),
       j%2?deep:scarlet,j%2?scarlet:gold,[x*.049,0,z*.049],.007);
    S.gilt(1.77).rod(p(.247,-.221),tip,.011,.002,gold,5).gilt(0);
 }
 S.jewel(.217*d,.043,0,.034,.041,.032,crewGold,7,4);
 S.gilt(2.04).jewel(.246*d,.043,0,.017,.023,.017,0xff5024,7,4);
}
function crewSkimmerBlade(S){
 const blue=0x08446e,mint=0x58ffcb;
 for(const d of [-1,1]){
    for(const k of [-1,1]){
       const p=(x,y,z=0)=>[x*d,1.775+y*k,z+k*.026];
       const tip=p(k>0?.391:.316,k>0?.329:.293,-.033);
       const front=p(.249,.057),back=p(.134,.19);
       crewLeafFold(S,p(.016,.013),front,tip,back,k>0?0x1ca99d:0x6bdcbd,blue,[0,0,.021],.006);
       S.gilt(1.89).line([front,tip,back],[.011,.007,.004],mint,4).gilt(0);
       S.rod(front,back,.006,.004,crewGold,4);
    }
    S.jewel(d*.071,1.884,-.067,.036,.049,.034,crewFoil,8,5);
 }
}
function crewMantaArm(S,d){
 const p=(x,y,z=0)=>[d*x,.54+y,z];
 const indigo=0x293487,sky=0x609bff;
 crewLeafFold(S,p(.301,-.11),p(.421,.096),p(.696,.253,-.058),p(.481,-.162,-.033),
    indigo,sky,[0,0,.056],.01);
 crewLeafFold(S,p(.297,-.088),p(.469,-.127,-.017),p(.647,-.041),p(.388,-.289,.028),
    0x433b96,crewGold,[0,0,.021],.006);
 S.gilt(1.75);
 for(const [x,y,z] of [[.386,.031,.036],[.452,-.029,.026],[.523,.063,.013],[.602,.134,-.023]]){
    S.jewel(d*x,.54+y,z,.015,.014,.016,crewFoil,6,3);
 }
 S.gilt(0);
}
function crewShellFace(S,surface,rim){
 S.lathe([[-.051,.446],[-.002,.421,undefined,0,0,crewGold],[.021,.341],[.068,.204],[.099,0]],12,surface);
 for(let i=0;i<6;i++){
    S.at(0,0,0,i*TAU/6);
    const tile=i%2?0x195854:0x237872;
    crewLeafFold(S,[0,.113,.126],[-.163,.054,.264],[0,.018,.432],[.163,.054,.264],
       tile,0x123444,[0,.071,0],.009);
    S.line([[-.163,.054,.264],[0,.028,.432],[.163,.054,.264]],[.01,.013,.01],rim,5);
    S.line([[-.163,.054,.264],[0,.137,.138],[.163,.054,.264]],[.011,.012,.011],crewFoil,5);
    S.gilt(1.64).jewel(0,.129,.237,.026,.021,.027,0xffaf2c,7,4).gilt(0);
 }
 S.reset().lathe([[.081,.156],[.133,.166,undefined,0,0,0x0f3f45],[.189,.103],[.204,0]],6,crewGold);
 S.gilt(1.78).hoop([0,.181,0],[0,1,0],.11,.013,0xffb130,12,5);
 S.jewel(0,.208,0,.072,.044,.072,crewPaper,7,4);
}
