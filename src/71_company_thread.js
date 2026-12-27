/* The two brass ends ring at different pitches. A successful cut
   comes from between them, and the unspooling silk opens in stereo.
   Every sound passes through the normal pause and mute gate. */
function crewThreadCueSound(m,e,pan,t,lapse){
 const side=e.side?.56:-.56;
 switch(e.type){
    case 'lit':
       if(!lapse('end'+e.side,.156))break;
       crewPitch(m,e.side?784:523,.053,.29,t,'sine',e.side?776:517,side);
       crewHiss(m,3420,764,.069,.084,t,side,2.24);break;
    case 'doused':
       crewHiss(m,781,125,.223,.257,t,side,.829);
       crewPitch(m,369,.052,.147,t,'triangle',94,side);break;
    case 'inStep':
       for(const s of [-1,1])crewPeal(m,655+2*s,.051,t+.027,s*.613,.684);
       break;
    case 'crossStitch':
       for(const s of [-1,1]){
          crewHiss(m,546,3291,.276,.281,t,-s*.746,1.916);
          crewPitch(m,226+s*31,.048,.277,t+.087,'triangle',794,0,.066);
          crewHiss(m,2682,355,.297,.316,t+.236,s*.697,1.32);
       }
       break;
    case 'threadCut':
       if(!lapse('comb',.093))break;
       crewHiss(m,4821,638,.311,.144,t,pan,1.213);
       crewPitch(m,516,.083,.131,t,'triangle',41,pan);
       crewPeal(m,e.perfect?1321:887,.049,t+.027,pan,.556);break;
    case 'kites':
       if(!lapse('spindle',.112))break;
       for(let i=0;i<6;i++){
          const at=t+.043*i+.00131*i*i;
          crewHiss(m,2601,773,.101,.056,at,pan,1.77);
          crewPitch(m,381+46*i,.051,.087,at,'sine',151+21*i,pan);
       }
       for(const s of [-1,1])crewHiss(m,461,2273,.267,1.015,t+.347,s*.73,1.116);
       break;
    case 'tailor':case 'soar':
       for(const s of [-1,1]){
          crewHiss(m,657,61,.318,.906,t+.051*s+.052,s*.741,.742);
          crewPitch(m,117,.083,.712,t,'sine',34,s*.713,.076);
       }
       crewPitch(m,881,.042,.594,t+.174,'triangle',238,pan,.106);break;
    case 'frayThread':
       for(let i=0;i<2;i++){
          crewHiss(m,4761,469,.289,.111,t+.062*i,pan);
          crewPitch(m,2386,.051,.224,t+.067*i,'sine',546,pan);
       }
       break;
    case 'mended':case 'revive':case 'catchShears':
       crewPeal(m,659,.057,t,pan,.591);
       crewHiss(m,534,2919,.187,.422,t,pan);break;
    case 'needleRain':
       for(const s of [-1,1])crewHiss(m,5248,303,.318,.231,t,s*.54,.97);
       crewPitch(m,357,.083,.317,t,'triangle',39,pan);break;
    case 'wakeRing':
       crewPitch(m,e.back?56:161,.112,.623,t,'sine',e.back?191:39,pan,.041);
       for(const s of [-1,1])crewHiss(m,e.back?161:1479,e.back?1622:189,.243,.741,t,s*.643,1.04);
       break;
    case 'tow':
       crewHiss(m,279,2167,.313,.856,t,-.391,.831);
       crewHiss(m,1821,3741,.143,.211,t+.164,.418,1.213);
       crewPitch(m,179,.067,.937,t,'triangle',957,0,.078);break;
    case 'kitefall':
       crewHiss(m,448,69,.427,.467,t,0,.774);
       crewPitch(m,177,.132,.467,t,'sine',39);
       for(const s of [-1,1])crewHiss(m,1607,333,.216,.483,t+.093,s*.68,.971);
       break;
    default:return false;
 }
 return true;
}

// Follow the picture clock. A slow device never hears a footfall
// before the boot arrives. A skipped take advances no pending sounds.
function crewThreadFoley(d,still=false){
 const end=d.part==='outro',now=end?d.finished:d.introTime;
 const take=end?3:d.reading;
 if(!AC||muted||AC.state!=='running'){
    if(d.audio)crewSilence(d);return;
 }
 if(d.audio?.take!==take)crewSilence(d);
 const m=d.audio||crewSoundGate(d),t=AC.currentTime+.006;
 m.take=take;m.count=0;
 const at=mark=>now>=mark&&mark>(m.frame??-.001)&&now-mark<.291;
 if(still){
    if(at(0))crewHiss(m,1116,342,.094,1.118,t);
 }else if(end){
    if(at(.304))crewHiss(m,616,2274,.18,1.22,t,-.31,.683);
    if(at(1.456)){
       crewHiss(m,2319,499,.198,.367,t,.144);
       crewPeal(m,913,.042,t,.164,.72);
    }
    if(at(1.704)||at(2.846)||at(3.773)){
       const dir=now<2.6?-.759:now<3.76?-.166:.659;
       crewHiss(m,342,887,.249,1.723,t,dir,.641);
       for(let j=0;j<3;j++)crewHiss(m,2518,794,.068,.162,t+.104*j,dir,1.057);
    }
    if(at(4.736)){
       crewHiss(m,1274,171,.226,.231,t,.425,.913);
       crewPitch(m,201,.117,.257,t,'triangle',63,.377);
    }
    for(const [i,mark] of [4.618,4.894,5.141,5.456].entries()){
       if(!at(mark))continue;
       const dir=-.83+.229*i;
       crewHiss(m,1078,222,.162,.134,t,dir);
       crewPitch(m,173,.073,.187,t,'sine',74,dir);
    }
    if(at(5.747))crewHiss(m,726,131,.143,.814,t,.041,.697);
    if(at(7.283)){
       crewPeal(m,436,.052,t,.171,1.996);
       crewHiss(m,428,1611,.107,1.461,t,-.42,.749);
    }
 }else if(at(.101)){
    if(take===0){
       crewHiss(m,407,1367,.18,1.397,t,-.49,.75);
       crewHiss(m,813,232,.137,1.693,t+.47,.371,.722);
    }
    if(take===1){
       crewHiss(m,3287,318,.117,.263,t,.213);
       crewPitch(m,576,.039,.617,t+.139,'triangle',812,-.122);
    }
    if(take===2)crewThreadCueSound(m,{type:'soar'},.316,t);
 }else if(take===2&&at(3.079)){
    crewPitch(m,87,.197,.621,t,'sine',29);
    crewHiss(m,2134,129,.262,.693,t,.317,.439);
 }
 m.frame=now;
}
