/* A folded dispatch for four people at the eastern edge of the beach.
   The kite and its dye samples are also visible in the opening pass. */
let quireMast=null;
function crewSignalKit(){
 const S=new CrewClay(),root=new THREE.Group();
 const ink=crewRuskInk,red=0xca3434;
 // Flyleaf, the signal and the hawk are almost collinear. The signal
 // is still at the centre of its interaction circle, between two posts.
 const span=2.128;
 for(const d of [-1,1]){
    S.at(span*d,0,0);
    S.rod([0,-.32,0],[0,4.269,0],.112,.067,crewBronze,9);
    for(const y of [.2,.4,1.17,2.311,3.718,4.093])S.rod([0,y,0],[0,y+.117,0],.126,.131,crewGold,8);
    S.rod([0,4.176,0],[0,4.734,0],.112,0,crewOld,7);
    S.jewel(0,4.233,0,.169,.171,.169,crewGold,9,5);
    S.lathe([[-.12,.261,.248,0,0,ink],[.215,.406,.327,0,0,ink],[.284,.411,.332,0,0,red],
       [.933,.536,.473,0,0,crewGold],[1.017,.484,.452,0,0,ink],[1.123,.342,.296]],8,crewRuskNavy,.391);
    S.plate([-.397,.944,.458],[.384,.944,.458],[0,.488,.391],.042,crewPaper,crewOld);
    S.plate([-.333,.934,.487],[.368,.934,.487],[0,.711,.479],.037,crewShine,crewGold);
    crewGem(S,0,.746,.517,.099,red,crewGold);
    S.rod([0,3.38,0],[-d*.609,4.011,0],.052,.041,crewOld,6);
    S.rod([d*.195,4.117,0],[-d*span,4.696,0],.061,.053,crewGold,6);
    S.rod([d*.479,3.984,0],[d*.479,3.461,0],.019,.022,crewGold,6);
    const x=d*.479;
    S.lathe([[2.723,.035,.035,x,0,crewFoil],[3.138,.102,.082,x,0,ink],
       [3.249,.21,.156,x,0,red],[3.458,.241,.198,x,0,crewGold],[3.551,.113,.098,x]],7,red);
 }
 S.reset().rod([-2.81,4.017,0],[2.81,4.017,0],.068,.069,crewBronze,7);
 S.rod([0,4.02,0],[0,5.276,0],.063,.048,crewRuskNavy,7);
 for(let j=0;j<4;j++){
    const x=(j-1.5)*.903,high=3.994,low=3.296-.096*(j===0||j===3),cast=CREW_CAST[j];
    const a=[x-.423,high,0],b=[x+.423,high,0],c=[x,low,.154],m=[x+.05,high,.109];
    S.plate(a,m,c,.026,cast.color,cast.ink);
    S.plate(m,b,c,.026,cast.cloth,cast.color);
    S.line([a,c,b],[.014,.022,.014],crewGold,4);
    S.badge(x,3.744,.142,.112,.165,.018,crewShine,crewGold);
 }
 model(S,{double:true,crease:.141},root);
 const kite=new CrewClay();
 for(const d of [-1,1]){
    kite.plate([0,.771,0],[d*.637,0,.081],[0,-.84,0],.039,d>0?red:ink,crewGold);
    kite.plate([0,.584,.046],[d*.444,.024,.121],[0,-.513,.051],.029,crewPaper,crewOld);
    kite.line([[0,.771,.031],[d*.646,0,.119],[0,-.84,.031]],[.021,.024,.016],crewGold,5);
 }
 crewGem(kite,0,.021,.14,.172,0xe84136,crewFoil);
 const flag=model(kite,{double:true,crease:.12},root);
 root.position.set(carbonSignal.x,carbonSignal.y,carbonSignal.z);
 root.rotation.y=-.782;scene.add(root);
 return {root,flag};
}
function drawCarbonSignal(t,live){
 const near=live&&Math.hypot(P.x-carbonSignal.x,P.z-carbonSignal.z)<118;
 if(!near){if(quireMast)quireMast.root.visible=false;return;}
 if(!quireMast)quireMast=crewSignalKit();
 const {root,flag}=quireMast;
 root.visible=true;
 flag.position.y=5.213+.129*Math.sin(3.184*t);
 flag.rotation.set(.087*Math.sin(2.015*t),.221*Math.sin(1.376*t),.14*Math.sin(3.571*t));
}
