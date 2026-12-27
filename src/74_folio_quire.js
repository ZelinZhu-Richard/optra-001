/* Plate I. A contour survey at two paper scales, from the very
   tables the island generator uses. The terraces are deliberately
   exaggerated vertically so you can see the switchbacks in relief. */
function folioContour(r,x,z,n=64){
 return Array.from({length:n},(_,i)=>{
   const a=i*TAU/n,d=ringAt(r,a);
   return [d*x*Math.cos(a),d*z*Math.sin(a)];
 });
}
function folioLantern(S,k=1){
 const blood=0xa8231a;
 S.lathe([[-.067,.56],[.063,.56],[.066,.405],[.116,.405]],8,folioCream);
 S.lathe([[.104,.246],[.174,.196],[.276,.179],[.309,.087]],8,folioBlue);
 S.jewel(0,.427,0,.158,.22,.158,0xffbf46,8,5);
 for(const i of [-1,1])for(const j of [-1,1])S.box(.27*i,.359,.27*j,.052,.507,.052,blood);
 S.lathe([[.603,.6],[.66,.6],[.862,.142],[.93,.119]],12,(i,j)=>j===1?crewGold:i%2?blood:0xe33a24,0,.137);
 S.lathe([[.93,.104],[1.101,.076],[1.109,.147],[1.259,.026]],8,(i,j)=>j>1?blood:folioCream);
}
function folioQuire(v){
 const S=new CrewClay(),land=folioLayer(v,0,0,0,.017),peak=MZ*.01373;
 const beach=folioContour(COAST,.0187,.01323);
 folioBank(S,beach,.011,.181,0xffd985,0xde9458,true);
 folioBank(S,folioContour(COAST,.0171,.01187),.172,.312,0xa8b654);
 const high=h=>.321+(h-14)*.0216;
 for(let j=0;j<TIERS.length;j++){
    const tier=TIERS[j],top=high(tier.y),y=high(TIERS[j-1]?.y||14);
    const x=.0179+.000074*tier.y,d=.01303+.000079*tier.y;
    for(let n=0;n<3;n++){
       const k=1+.029*(2-n),a=lerp(y,top,n/3),b=lerp(y,top,(n+1)/3);
       S.at(0,0,peak);
       folioBank(S,folioContour(tier.r,x*k,d*k,36),a-.014,b,
        n===2?[0x93ac58,0x68a376,0x498a70,0x8aada1,0xfceabc][j]:0xffe1a3,
        [0x967467,0xa18479,0x928081,0x70808e,0xafaea3][j]);
    }
 }
 const rand=rng(1807);
 for(let i=0;i<65;i++){
    const a=rand()*TAU,r=lerp(119,161,rand()),x=r*.0164*Math.cos(a),z=r*.01105*Math.sin(a);
    if(z<0&&Math.abs(x)<2.08||z>.54&&Math.abs(x)<.53)continue;
    if(Math.hypot(x/.019,(z-peak)/.0131)<117)continue;
    S.at(x,.292,z,rand()*TAU);
    folioTree(S,.226+.418*rand(),[0xc84127,0xdf6726,0xffbf39,0x267466,0x026152][i%5],i%5<3);
 }
 for(const [x,z,k,a] of [[-2.44,.292,.391,.34],[-2.077,.551,.334,-.17],[-2.39,.918,.305,.34],
   [1.957,.961,.396,-.43],[2.324,.637,.453,-.101],[2.72,.824,.467,-.626],[2.707,.22,.352,-.626]]){
    S.at(x,.304,z,a);folioHouse(S,k);
 }
 // The first row of homes on the road and the mountain grove.
 for(let i=0;i<34;i++){
    const a=TAU*i/34,d=ringAt(TIERS[1].r,a)*.936;
    if(d<53)continue;
    const x=.0222*d*Math.cos(a),z=.0174*d*Math.sin(a)+peak;
    S.at(x,high(60)-.025,z,-a+.72);
    if([6,9,10,11].includes(i))folioHouse(S,.281,0xffdf99);
    else if(i%3)folioTree(S,.168+.253*rand(),i%4?folioPine:0xcb532a,i%4===0);
 }
 for(let i=0;i<21;i++){
    const k=i/20;
    S.at(1.46*Math.sin(k*1.675),.318,2.341-2.243*k,-1.361+k);
    S.box(0,i>4?0:-.002,0,.111,.014,.196,0xffe2a0);
 }
 // A pier, the ferry and two guard flags on Flyleaf Beach.
 S.reset();S.box(-.453,.234,2.346,.324,.048,1.089,folioOak,0xaf6938);
 for(const s of [-1,1])for(let i=0;i<4;i++)S.box(-.45+s*.166,.207,2.032+.256*i,.039,.215,.04,folioOak);
 folioSculpt(v,S,land);
 const peakY=high(118),top=folioLayer(v,0,peakY,peak,.216,-.236);
 const L=new CrewClay();folioLantern(L);folioSculpt(v,L,top);
 folioPennon(v,top,0,1.127,0,.787);
 folioPennon(v,land,.579,.292,1.928,.494,folioRed,.92);
 folioPennon(v,land,.244,.297,1.883,.454,folioRed,1.92);
 if(v.data?.lit){
    const flame=gleam(0xffae31,2.543,.916,top);
    flame.position.set(0,.413,0);
    v.play.push(t=>flame.material.opacity=.771+.115*Math.sin(t*6.927)+.074*Math.cos(13.74*t));
 }
 const ferry=folioFleet(v,land,-1.146,2.267,.088,.696);
 v.play.push(t=>{
    ferry.position.x=-1.412+.586*Math.cos(.592*t);
    ferry.position.z=2.179+.21*Math.cos(.592*t);
    ferry.rotation.set(.075*Math.sin(1.697*t),-.231,.038*Math.cos(1.756*t));
 });
 const plane=folioLayer(v,0,0,0,.296);
 folioPlane(v,plane,.441,t=>{
    const a=t*.651+.55;
    return [Math.cos(a)*3.075,1.653+.405*Math.sin(a*2),Math.sin(a)*1.793+peak*.239];
 });
 for(const [x,z,k] of [[-4.044,-1.112,.338],[-3.647,-1.411,.294],[3.827,1.658,.416]]){
    const Q=new CrewClay();Q.at(x,0,z);folioBank(Q,folioOval(k,k*.734,k),.024,.261,0x7ea658,folioTan,true);
    Q.at(x,.25,z);folioTree(Q,.611,folioPine);folioSculpt(v,Q,land);
 }
}
