/* Orla's gift. Two engraved crowns turn on the saddle. Each carries
   a shoulder, a wrist, eight folding primaries and six coverts. The
   wrists open last on take-off and close first when the hooves land. */
function crewDawnRig(){
 return crewTailor('wings-of-dawn',g=>{
    g.joint(null,'root');
    for(const d of [-1,1]){
       const axle='axle'+d,arm='arm'+d,wrist='wrist'+d;
       g.joint('root',axle,.895*d,.317,.476,S=>crewDawnDial(S,d));
       g.joint(axle,arm,0,0,0,S=>crewDawnHand(S,d,1.246));
       g.joint(arm,wrist,d*1.246,0,0,S=>crewDawnHand(S,d,.762));
       for(let i=0;i<8;i++){
          const t=i/7;
          g.joint(wrist,'quill'+d+'/'+i,d*(.674-.669*t),-.022*i,.184*t,
             S=>crewDawnQuill(S,d,i,2.176-.937*t,false));
       }
       for(let i=0;i<6;i++){
          const t=i/5;
          g.joint(arm,'covert'+d+'/'+i,d*(1.236-.964*t),.036-.061*t,.047+.096*t,
             S=>crewDawnQuill(S,d,i,1.809-.625*t,true));
       }
    }
 },0x4affea);
}
function crewDawnDial(S,d){
 const a=CREW_HART_INK,N=crewAside;
 S.rod([-.251*d,0,0],[.112*d,0,0],.171,.236,a.night,10);
 S.rod([.017*d,0,0],[.167*d,0,0],.291,.259,crewGold,12);
 S.rod([.167*d,0,0],[.183*d,0,0],.227,.226,a.deep,16);
 S.hoop([.186*d,0,0],N,.217,.016,crewFoil,16,5);
 for(let i=0;i<12;i++){
    const t=i*TAU/12;
    S.rod([.189*d,.187*Math.sin(t),.187*Math.cos(t)],
       [.189*d,.154*Math.sin(t),.154*Math.cos(t)],.012,.011,a.cream,4);
 }
 S.gilt(1.45).jewel(.19*d,0,0,.087,.124,.124,a.sea,8,5);
 S.gilt(.24);
}
function crewDawnHand(S,d,length){
 const a=CREW_HART_INK;
 S.rod([0,0,0],[d*length,0,0],.133,.113,a.lagoon,8);
 S.rod([0,.024,-.087],[d*length,.022,-.087],.061,.044,crewGold,7);
 S.rod([0,.024,.081],[d*length,.022,.081],.039,.026,crewOld,6);
 for(const i of [.137,.189,.763,.804]){
    S.rod([d*i*length,0,0],[d*(i+.038)*length,0,0],.152,.15,crewFoil,10);
 }
 S.rod([d*length,-.147,0],[d*length,.151,0],.175,.177,crewGold,10);
 S.gilt(1.37).jewel(d*length,.169,0,.118,.054,.118,0x67fff1,8,4);
 S.gilt(.32);
}
function crewDawnQuill(S,d,i,len,short){
 const a=CREW_HART_INK;
 const c=i===0?crewGold:i%3===1?a.mint:i%3===2?a.ice:a.glaze;
 const k=short?.941:1+.118*Math.sin(i*2.36);
 const P=(x,y,z)=>[d*x*len,y,z*k];
 const path=[P(0,0,0),P(.162,.016,.041),P(.451,-.021,.076),P(.691,-.063,.111),
    P(.758,-.038,.163),P(.851,.011,.269),P(.966,.072,.296),P(1,.108,.285)];
 const widths=[.061,.179,.208,.176,.111,.093,.038,0].map(n=>n*k);
 const fill=short?[a.night,a.lagoon,a.sea,crewGold,a.mint,a.ice,crewFoil]:
    [a.deep,a.sea,c,crewGold,i%2?a.cream:a.mint,c,crewFoil];
 S.satin(.384).strip(path,widths,[.061,.077,.084,.063,.056,.034,.024,.016],crewUp,
    fill,short?a.deep:a.lagoon,crewFoil);
 S.line(path.map(([x,y,z])=>[x,y+.048,z-.022]),
    [.033,.033,.026,.022,.021,.016,.009,0],i%2?a.cream:crewGold,5);
 const tip=path[4];
 S.gilt(.862).jewel(tip[0],tip[1]+.064,tip[2],.082,.013,.046,i%2?a.rose:a.sea,6,3);
 S.gilt(0);
}
