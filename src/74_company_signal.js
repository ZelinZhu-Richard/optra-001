/* A folded dispatch for four people at the eastern edge of the beach.
   The kite and its dye samples are also visible in the opening pass. */
let quireMast=null;
function crewSignalKit(){
 const S=new CrewClay(),root=new THREE.Group();
 const ink=crewRuskInk,red=0xca3434;
 S.rod([0,-.32,0],[0,4.176,0],.111,.052,crewBronze,9);
 for(const y of [.2,.4,1.17,2.311,3.291,4.034])S.rod([0,y,0],[0,y+.117,0],.126,.131,crewGold,8);
 S.rod([0,4.176,0],[0,4.734,0],.112,0,crewOld,7);
 S.jewel(0,4.233,0,.169,.171,.169,crewGold,9,5);
 S.lathe([[.215,.406,.327,0,0,ink],[.284,.411,.332,0,0,red],
    [.933,.586,.482,0,0,crewGold],[1.017,.534,.452,0,0,ink],[1.123,.342,.296]],8,crewRuskNavy,.391);
 S.plate([-.397,.944,.458],[.384,.944,.458],[0,.488,.391],.042,crewPaper,crewOld);
 S.plate([-.333,.934,.487],[.368,.934,.487],[0,.711,.479],.037,crewShine,crewGold);
 crewGem(S,0,.746,.517,.099,red,crewGold);
 S.rod([-1.289,3.23,0],[1.289,3.23,0],.043,.045,crewBronze,7);
 for(let j=0;j<4;j++){
    const x=(j-1.5)*.621;
    S.rod([x,3.212,0],[0,4.075,0],.009,.009,crewGold,4);
    const high=3.21,low=2.48-.139*(j%2);
    S.plate([x-.276,high,0],[x+.276,high,0],[x,low,.163],.033,CREW_CAST[j].color,crewPaper);
    S.badge(x,2.996,.074,.098,.127,.018,crewShine,crewPaper);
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
 root.rotation.y=-.46;scene.add(root);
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
