/* Piper carries the courier's saddle. The reins, hands and gauges
   are in metres. The living sheet below them keeps its own scale,
   so the wake can use the same bone pins as the shoal. */
function crewPiperSeat(S,c,gilt){
 const ink=gilt?0x21466d:c.wine,cloak=gilt?0xffbe35:c.poppy;
 S.satin(.32).jewel(0,.214,.016,.457,.15,.587,ink,14,7);
 S.jewel(0,.298,.029,.366,.077,.446,cloak,12,5);
 S.jewel(0,.371,.392,.383,.26,.129,ink,12,6);
 S.jewel(0,.402,.44,.284,.192,.104,c.midnight,9,5);
 S.gilt(.684).hoop([0,.425,.534],[0,0,1],.13,.018,crewGold,16,5);
 S.gilt(1.721).jewel(0,.425,.554,.047,.091,.023,c.glass,5,4);
 S.reset();
 for(const d of [-1,1]){
    const v=(x,y,z)=>[x*d,y,z];
    S.line([v(.112,.311,.477),v(.291,.283,.441),v(.402,.19,.051),
       v(.38,.198,-.387),v(.196,.312,-.526)],[.028,.036,.041,.028,.019],crewBronze);
    S.gilt(.391).line([v(.145,.588,-.377),v(.337,.442,-.786),
       v(.371,.317,-.981),v(.326,.146,-1.13)],[.017,.015,.011,.008],crewGold,6);
    // Scabbards for the two pedals hang either side of the head.
    S.gilt(0).line([v(.317,.264,-.157),v(.49,.169,-.339),v(.495,.028,-.472)],[.037,.046,.043],ink);
    S.hoop(v(.494,.088,-.436),[.07*d,.399,1],.132,.02,crewGold,12);
    S.rod(v(.365,-.02,-.421),v(.625,-.02,-.421),.027,.028,crewOld);
    // Carry the three brass instruments on an open frame.
    S.line([v(.197,.33,-.346),v(.277,.366,-.568),v(.239,.537,-.644)],[.043,.041,.02],crewGold,6);
    S.strip([v(.287,.603,-.653),v(.369,.647,-.651),v(.415,.71,-.67)],
       [.047,.028,.001],[.035,.029,.004],[0,0,1],crewGold,c.honey,c.white);
    // Unfurled side fans and a worn airmail stripe.
    S.strip([v(.21,.263,.406),v(.458,.261,.637),v(.563,.31,.866),v(.718,.429,.959)],
       [.085,.116,.065,.007],[.043,.071,.026,.002],[0,1,0],cloak,ink,c.white);
    S.line([v(.275,.345,.47),v(.413,.354,.65),v(.657,.432,.918)],[.011,.037,.004],crewGold);
 }
 for(let i=-1;i<=1;i++){
    const x=i*.216,y=.632-Math.abs(i)*.022;
    S.rod([x,y,-.693],[x,y,-.619],.092,.104,c.midnight,14);
    S.hoop([x,y,-.619],[0,0,1],.104,.009,crewBronze,16);
 }
 S.reset();crewSkylarkMeters(S,c,true);
}
function crewPiper(ghost=false,gilt=false){
 const c=crewLarkColor(CREW_PIPER);
 const r=crewTailor(gilt?'Piper in gold':'Piper',g=>{
    g.joint(null,'hull',0,0,0,S=>crewPiperSeat(S,c,gilt));
    crewSkylarkHands(g,c);
    crewRayPattern(g,gilt?5:4,'hull','mantle');
 },ghost?0x84fbff:gilt?0xffca49:0x44ffde,ghost);
 crewBindManta(r,r.spec.find(b=>b.name==='mantle').id);
 r.living=true;r.gilt=gilt;
 r.j.gloves.scale.setScalar(.00001);
 r.j.mantle.scale.setScalar(.168);
 return r;
}
const crewPiperWingTime=time=>time*3.217+.277*Math.sin(time*.763);
const crewPiperPower=s=>.626+.281*ss(0,18,s.climb||0)-.126*ss(.2,.9,s.brake||0);
function crewPiperBeat(r,state,time,tuck){
 const h=r.j.mantle,beat=crewPiperWingTime(time);
 h.position.y=-.084+.014*Math.cos(beat);
 h.scale.set(.168-.12*tuck,.168,.168-.139*tuck);
 const work=crewPiperPower(state);
 crewRayBend(r,beat,work,clamp(state.bank*1.268,-1,1),CALM);
}
