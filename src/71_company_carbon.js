/* One print has two sounds. Stolen ink closes toward the listener
   in simulation time. Returned ink opens out to both sides. */
function crewPrintWarning(m,q,t){
 const b=q.carbon.trace.enemy;
 if(!b||b.good||b.played||!b.strikes.length)return;
 const target=b.strikes[0].at,left=target-q.t;
 if(left<=0||left>99)return;
 if(m.pull!==target){m.pull=target;m.close=99;}
 const stage=left<=q.rules.window?0:left<=43?1:left<=72?2:3;
 if(stage>=m.close)return;
 m.close=stage;
 const f=[1051,792,641,459][stage],gap=[.031,.24,.465,.75][stage];
 for(const d of [-1,1]){
    crewPitch(m,f+d*(stage?6:1),stage?.043:.086,.196,t,'sine',stage?f*1.31:f*.996,gap*d,.009);
 }
 if(!stage)crewHiss(m,4116,793,.129,.134,t);
}
function crewCarbonCue(m,q,e,pan,k,t,lapse){
 if(e.type==='fleet'){
    if(e.kind==='steal'){
       crewPitch(m,72,.193,.811,t,'triangle',205,0,.084);
       crewHiss(m,92,2846,.36,.626,t,.216,.421);
    }else if(e.kind==='play'||e.kind==='turn'){
       const turn=e.kind==='turn';
       for(const sign of [-1,1]){
          const at=t+(sign>0?.013:0);
          crewHiss(m,turn?5103:3246,263,.193,.44,at,sign*.69,.47);
          crewPeal(m,turn?872:521,.068,at,sign*.851,.768);
       }
       crewPitch(m,271,.223,.378,t,'sine',41);
    }else if(e.kind==='tear'){
       for(let i=0;i<5;i++){
          crewHiss(m,4273-241*i,631,.234,.09+i*.043,t+.016*i,.149*i-.36,.621);
       }
       crewPitch(m,572,.092,.624,t,'triangle',94);
    }
 }else if(e.type==='shell'){
    if(!lapse('gun',.114))return;
    crewPitch(m,138,.194,.791,t,'sine',26,pan);
    crewHiss(m,556,108,.416,.611,t,pan,.27);
    crewHiss(m,2872,1212,.126,.311,t+.023,pan);
 }else if(e.type==='battery'){
    if(!lapse('powder',.096))return;
    crewPitch(m,201,.282*k,.621,t,'triangle',38,pan);
    crewPitch(m,93,.237*k,.794,t,'sine',32,pan);
    crewHiss(m,2303,116,.389*k,.767,t,pan,.731);
    if(e.returned)crewPeal(m,386,.141,t+.094,-pan,.893);
 }else if(e.type==='carbon'&&e.value>0&&lapse('carbon',.057)){
    crewHiss(m,e.hostile?642:2712,94,.177*k,.24,t,pan,.45);
    crewPitch(m,e.hostile?218:587,.053*k,.244,t,'triangle',e.returned?1270:191,pan);
 }
}
// The six pairs of shutters have their own pan, independent of
// Bellwater's eight harbour stops. Skipping a page stops all tails.
function crewCarbonFoley(d){
 crewSilence(d);
 if(!AC||muted)return;
 const i=d.reading,m=crewSoundGate(d),t=m.tick,kind=d.q.carbon.dialog.kind;
 const dusk=kind==='dusk',dawn=kind==='dawn';
 if(dawn&&i===3){
    crewHiss(m,933,239,.106,2.161,t,0,.47);
    for(let j=0;j<6;j++){
       const at=t+.276+j*.197;
       crewPeal(m,263+j*24,.049,at,(j-2.5)*.319,2.839);
    }
 }else if(dawn&&!i){
    for(let j=0;j<6;j++){
       const at=t+.17+.47*j,side=.329*(j-2.5);
       crewHiss(m,782,3616,.061,.51,at,side,.86);
       crewPitch(m,142+31*j,.054,.18,at+.451,'triangle',92,side);
       crewHiss(m,1006,129,.11,.124,at+.483,side,.73);
    }
 }else if(dawn&&i===1){
    crewPeal(m,759,.064,t+.34,-.07,3.824);
    crewHiss(m,1361,332,.039,1.111,t,.313);
 }else if((kind==='call'||dusk)&&i===0){
    crewHiss(m,227,1674,.154,3.576,t,-.441,.57);
    crewHiss(m,2753,116,.088,2.396,t+.116,.466,.642);
    crewPitch(m,dusk?86:53,.157,3.48,t,'sine',dusk?33:67,.119,.374);
    crewPitch(m,dusk?137:84,.113,3.753,t+.047,'triangle',dusk?69:108,-.177,.531);
    for(let hit=0;hit<3;hit++)crewHiss(m,458,92,.18,.513,t+.416+.932*hit,.386*(-1+hit),.324);
 }else{
    crewHiss(m,3291,573,.042,.466,t,-.24,.793);
    crewHiss(m,711,1816,.024,.321,t+.135,.391,.72);
    if(kind==='call'&&i===1)crewPeal(m,187,.068,t+.141,-.164,1.738);
    if(dawn&&i===2)crewHiss(m,1114,4528,.091,.217,t+.326,.157,.551);
 }
}
