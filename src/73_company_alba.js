/* Alba, the keeper's white crane. The gold lines run along the creases
   used by the collision sheet. The primary feathers hang below that
   sheet on a second comb of joints. The body and all twenty panels,
   thirty-two primaries, eyes, trailing legs and bells share one colour pass. */
const CREW_ALBA_INK={
 rice:0xfffae7,milk:0xede9ec,mist:0xc7cfe6,blue:0x708aab,indigo:0x242a50,
 black:0x14192c,deep:0x111c3c,sea:0x12677e,peacock:0x117f92,mint:0x59e9cf,
 scarlet:0xed3729,poppy:0xff603b,lake:0xbd2023,cord:0x741732,peach:0xff9873
};
// A five-petal plum blossom split into faces like small sheets of paper.
function crewAlbaPlum(S,x,z,y,r,ink,twist=0){
 const p=(a,d,h=0)=>[x+d*r*Math.sin(a),y+h*r,z+d*r*Math.cos(a)];
 for(let j=0;j<5;j++){
    const a=twist+j*TAU/5;
    S.tri(p(a,.092),p(a-.43,.69),p(a-.147,1),ink);
    S.tri(p(a,.092),p(a-.147,1),p(a,.76),ink);
    S.tri(p(a,.092),p(a,.76),p(a+.157,.99),ink);
    S.tri(p(a,.092),p(a+.157,.99),p(a+.43,.69),ink);
    S.tri(p(a,0,.009),p(a-.693,.24,.009),p(a+.693,.24,.009),crewGold);
 }
}
function crewAlbaPanelArt(S,i){
 const d=i<CREW_ALBA_HALF?-1:1;
 const a=CREW_ALBA_CUT[i],b=CREW_ALBA_CUT[i+1],w=b[0]-a[0];
 const k=Math.max(Math.abs(i-CREW_ALBA_HALF),Math.abs(i+1-CREW_ALBA_HALF));
 const C=CREW_ALBA_INK;
 // s goes from root to tip, t from the leading to the trailing edge.
 const P=(s,t,h=0)=>{
    const u=d>0?s:1-s;
    return [w*u,h,lerp(lerp(a[1],a[2],t),lerp(b[1],b[2],t),u)];
 };
 const q=(s,t,j,z,col,h=0)=>S.quad(P(s,t,h),P(s,z,h),P(j,z,h),P(j,t,h),col);
 const stripe=(t,u,col,h=.012)=>q(0,t,1,u,col,h);
 const front=k>9?C.black:k>7?C.indigo:C.rice;
 const back=k>9?C.black:k>7?C.deep:k>6?C.mist:k%2?C.milk:0xfff2d9;
 S.tri(P(0,0),P(0,1),P(1,0),front);
 S.tri(P(1,0),P(0,1),P(1,1),back);
 // The underside is tucked back to the actual hinge on both sides.
 const thick=k===1?1.17:lerp(.872,.11,k/10);
 const tip=P(.47,.368,-thick),lip=k>7?C.deep:C.mist;
 S.tri(P(0,0),P(1,0),tip,k>7?C.black:C.milk);
 S.tri(P(1,0),P(1,1),tip,lip).tri(P(0,1),P(0,0),tip,0x91a5c8);
 S.tri(P(1,1),P(0,1),tip,k<5?0xd6bbc0:C.blue);
 // Each panel has an individual V fold. The strokes meet at the
 // leading edge in silhouette and on the gold rim below the feet.
 if(k>1){
    S.gilt(.031);
    const face=k>7?0x323d68:k>6?0xede7eb:0xfffcf2;
    const shade=k>7?0x1d274a:k>6?0xb2bfdb:0xd4d7e1;
    for(let j=0;j<3;j++){
       const t=.206+.203*j,g=.3+.07*Math.sin(k*2.8+j);
       const A=P(0,t,.013),M=P(g,t+.062,.024),B=P(1,t+.201,.013),T=P(g,t+.217,.012);
       S.tri(A,M,T,face).tri(M,B,T,shade);
       S.gilt(.16).tri(P(.02,t-.002,.018),M,P(.02,t+.011,.018),k>=8?C.sea:C.mist).gilt(.01);
    }
 }
 if(k===1){
    // The two halves of the runner meet on the keel.
    q(0,.003,.881,.999,C.cord,.014);
    q(0,.003,.797,.999,C.lake,.022);
    q(0,.01,.636,.99,C.scarlet,.026);
    S.gilt(.61);
    for(const u of [.649,.814])q(u,0,u+.025,1,crewGold,.032);
    for(let j=0;j<26;j++){
       const f=j/26+.0035;
       S.tri(P(.744,f,.041),P(.706,f+.024,.041),P(.774,f+.023,.041),j%2?crewGold:C.peach);
    }
    // The plum crest belongs to the keeper's house.
    for(const [t,r] of [[.49,2.26],[.21,.867],[.78,.867]]){
       const z=lerp(-9.41,10.27,t);
       for(const [rad,c] of [[1,crewGold],[.94,C.lake],[.836,crewFoil],[.804,C.scarlet]]){
          const pt=j=>[w*(d>0?0:1)+r*d*rad*Math.sin(j*Math.PI/22),.052-rad*.019,z+rad*r*Math.cos(j*Math.PI/22)];
          for(let j=0;j<22;j++)S.tri([d>0?0:w,.052-rad*.019,z],pt(j),pt(j+1),c);
       }
       for(let j=0;j<4;j++){
          const u=(j+.5)*Math.PI/4;
          const pt=(a,m)=>[(d>0?0:w)+d*m*r*Math.sin(a),.047,z+m*r*Math.cos(a)];
          const A=pt(u,.719),B=pt(u-.261,.364),T=pt(u,.11),D=pt(u+.261,.364);
          S.tri(A,B,T,crewFoil).tri(A,D,T,crewGold);
       }
    }
 }
 if(k===4||k===7||k===9){
    // Match the gold rings seen from above to the underside letter.
    const ink=k===4?C.scarlet:k===7?C.poppy:C.peacock;
    S.gilt(.121);
    q(.07,.039,.244,.921,ink,.031);
    S.gilt(.94);
    q(.078,.037,.104,.93,crewGold,.035);
    q(.252,.037,.287,.93,crewGold,.035);
    for(let j=0;j<7;j++){
       const P0=P(.163,.116+.11*j,.039);
       crewAlbaPlum(S,P0[0],P0[2],.042,.304,crewFoil,1.81*j);
    }
 }
 S.gilt(.28);
 if(k<10&&k>1){
    // Inlaid plumes on the leading edge.
    for(let j=0;j<4;j++){
       const s=j/4;
       const A=P(s,.089,.029),B=P(s+.25,.089,.029),D=P(s+.249,.207+.082*(j%2),.031);
       S.tri(A,B,D,k>=8?C.peacock:0xffd588);
       S.tri(P(s+.041,.089,.034),P(s+.235,.089,.034),P(s+.217,.19+.063*(j%2),.034),k>=8?C.deep:C.rice);
    }
 }
 S.gilt(.613);
 stripe(0,.014,crewFoil,.047);stripe(.014,.026,crewOld,.047);
 stripe(.026,.084,k>7?C.sea:k===1?C.cord:C.lake,.047);stripe(.084,.098,crewGold,.047);
 stripe(.959,1,k>=8?C.sea:C.indigo,.046);
 stripe(.949,.959,crewGold,.046);
 S.gilt(1.1).rod(P(0,.002,.017),P(1,.002,.017),.061,.059,crewGold,5,false);
 S.gilt(.529).rod(P(0,.996,-.025),P(1,.996,-.025),.058,.058,crewGold,5,false);
 S.gilt(.285).rod(P(.996,.004,-.012),P(.996,.995,-.012),.046,.046,k<5?C.mist:C.sea,4,false);
}
function crewAlbaPlume(S,w,l,k,side,tint=0){
 const C=CREW_ALBA_INK;
 const dark=k>=6,lead=dark?C.indigo:k%2?C.rice:C.milk;
 const shade=dark?C.deep:0xbecbe4;
 const jewelled=k%3===1;
 const rib=[0,.169,-.03],cap=[side*l*.1,.172,l*.679],end=[side*l*.236,-.108,l];
 const edge=d=>[side*l*.067+d*w*.581,-.102,l*.51];
 for(const d of [-1,1]){
    const A=[w*d*.469,-.09,-.069],B=edge(d),T=crewLerp3(B,end,.4);
    const c=d*side<0?shade:lead;
    S.gilt(.027).quad(A,B,cap,rib,c).tri(cap,B,end,dark?C.black:shade);
    S.gilt(.193).tri(A,crewLerp3(rib,A,.079),B,dark?C.deep:C.mist);
    S.gilt(.238).tri(cap,T,end,tint||(!dark&&k<4?C.milk:dark?C.sea:C.indigo));
    if(jewelled){
       S.gilt(.681).tri(crewLerp3(cap,B,.866),crewLerp3(cap,B,.923),end,crewGold);
    }
 }
 S.gilt(.43).line([rib,cap,end],[.038,.029,.006],dark?crewGold:C.rice,4);
}
