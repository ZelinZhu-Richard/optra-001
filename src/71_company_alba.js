/* A response across the rain. Each beat is ten simulation steps.
   A full phrase takes just as long as one stroke of Alba's wings.
   The roll and the airborne catch can slow it without playing a
   warning early. Returning to the watch never replays old bars. */
function crewAlbaReed(m,n,t,level,side,span){
 const f=crewScaleStep(n);
 crewPitch(m,f*.993,level,span,t,'sine',f*1.003,side,.134);
 crewPitch(m,f*2.011,level*.181,span*.93,t+.004,'triangle',f*2.001,side,.149);
 crewHiss(m,f*4.44,f*2.142,level*.49,.246,t,side,1.36);
}
function crewAlbaThunder(m,t,pan,strength){
 crewPitch(m,97,strength*.221,.731,t,'triangle',27,pan);
 crewHiss(m,3911,137,strength*.243,.341,t,pan,.36);
 for(const d of [-1,1]){
    const time=t+.027+(d>0?.181:0);
    crewHiss(m,317,56,strength*.341,1.379,time,d*.631,.381);
    crewPitch(m,75,strength*.156,1.413,time,'sine',33,d*.697,.191);
 }
}
function crewAlbaBar(m,q,t,step){
 const w=q.alba,mode=w.mode,bar=Math.floor(step/48),u=step%48;
 const night=mode==='duel',calm=mode==='quiet'||mode==='home';
 const storm=night&&w.round===2,thick=mode==='change'||storm;
 const key=calm?[5,0,7,0]:[0,-5,-2,-9];
 const base=key[bar%4],soft=calm?.817:night?.891:.733;
 if(mode==='lift'||mode==='lost'){
    if(!u)crewAlbaReed(m,mode==='lift'?19:5,t,.051,-.176,2.13);
    return;
 }
 if(u===0||u===24){
    const p=crewScaleStep(base-12+(u?7:0));
    crewPitch(m,p,soft*.107,2.76,t,'triangle',p*.996,.11,.231);
    crewPitch(m,2*p*.993,soft*.05,2.61,t,'sine',2*p,.374,.436);
    if(!u)crewAlbaReed(m,base+7,t,.043,-.47,3.48);
 }
 // The keeper plays a question in the opening. The return letter
 // gives the last two notes to another instrument across the stage.
 const motif=calm?[[0,19],[13,24],[21,26],[30,31],[39,28]]:
    bar%2?[[4,7],[10,12],[16,14],[30,19],[42,14]]:[[0,14],[9,19],[18,22],[36,19]];
 for(const [at,n] of motif)if(at===u){
    const side=at>23?-.56:.53;
    if(calm&&at>=30||!night&&at===0)crewAlbaReed(m,base+n,t,.069,side,1.216);
    else crewLyre(m,base+n,t,.054*soft,side);
 }
 if(thick&&u%6===3){
    const pan=Math.sin(step*1.327)*.793;
    crewPitch(m,crewScaleStep(base+((u%12===3)?31:26)),.027,.48,t,'sine',crewScaleStep(base+19),pan);
 }
 if(!night)return;
 if(u===0||u===18||u===24||u===39||storm&&u%12===9)
    crewHull(m,t,u!==0&&u!==24,storm?.63:.489);
 if((u+3)%6===0){
    const side=Math.sin(step*.631)*.737;
    crewHiss(m,4137,1570,.043,.142,t,side,.416);
 }
 if(u%12===0){
    const n=[0,7,10,14][q.front];
    crewLyre(m,base+n+(u===24?12:0),t,.031+sat(q.combo/31)*.018,-.41);
 }
}
function crewAlbaEar(m,q,t){
 const w=q.alba,mode=w.mode,x=w.moment;
 const change=mode!==m.scene;
 const last=change?-1:m.reel;
 const cue=n=>last<n&&x>=n&&x-n<19;
 if(change){
    m.scene=mode;
    m.pulse=Math.ceil(x/10)-1;
    if(mode==='lift')crewHiss(m,125,4733,.182,.542,t,-.321,.521);
 }
 m.reel=x;
 // Listen to the angle of the actual wing, including the soft
 // stroke before the ridge and the reversal under the storm.
 const arc=Math.sin(w.pose.beat-.13)>0;
 if(!change&&arc!==m.arc){
    const level=w.pose.strength*(arc?.541:.862);
    for(const d of [-1,1]){
       crewHiss(m,arc?193:1349,arc?761:83,level*.211,.876,t,d*.833,.69);
       crewHiss(m,3921,271,level*.063,.371,t+.084,d*.771,.74);
    }
    if(!arc)crewPitch(m,98,level*.086,.714,t,'sine',39,.1,.091);
 }
 m.arc=arc;
 if(w.call>.639&&!m.called){
    crewPitch(m,426,.057,.99,t,'triangle',578,-.284,.149);
    crewPitch(m,886,.041,.684,t+.141,'sine',1164,-.304,.092);
    crewHiss(m,941,1241,.113,.832,t,-.271,6.21);
 }
 m.called=w.call>.471;
 if(mode==='change'&&(cue(313)||cue(374)))crewAlbaThunder(m,t,cue(313)?-.51:.73,.783);
 if(mode==='home'&&cue(60)){
    crewHiss(m,3131,486,.142,.378,t,.17);
    crewHiss(m,970,2531,.098,.248,t+.097,-.19);
 }
 const pulse=Math.floor(x/10);
 if(pulse>m.pulse){
    const first=Math.max(m.pulse+1,pulse-1);
    for(let i=first;i<=pulse;i++)crewAlbaBar(m,q,t+.024*(i-first),i);
    m.pulse=pulse;
 }
 if(w.storm>.55&&x-(m.drip||0)>=48||change)m.drip=x;
 else return;
 if(w.storm>.55){
    const side=.421*Math.sin(x*.743);
    crewHiss(m,7161,3774,.063*w.storm,.855,t,side,.673);
    crewHiss(m,1873,941,.059*w.storm,.762,t,-side,.341);
 }
}


/* Families of danger. A rising sound means low paper, the dry snap
   of a rib warns of a moving line and falling pitches call for cover. */
const CREW_ALBA_KNOCK={
 hem:[412],turn:[412,412],pin:[582,873],stone:[516,738,1021],
 rain:[231,178,97],glass:[1475,911,1475],loom:[682,781,729,781],
 flight:[470,711,490,721],leap:[218,1021],dry:[309,207,154,104]
};
function crewAlbaCue(m,q,e,pan,k,t){
 const id=e.type,key=e.kind;
 if(id==='tell'&&CREW_ALBA_KNOCK[key]){
    const tones=CREW_ALBA_KNOCK[key];
    for(const [i,f] of tones.entries()){
       const side=key==='flight'?(i*.49-.796)*e.lean:pan;
       crewPitch(m,f,.057,.284,t+.083*i,'triangle',f*.984,side);
    }
    crewHiss(m,1797,611,.146,.337,t,pan,.741);
    return true;
 }
 if(id==='lock'&&CREW_ALBA_KNOCK[key]){
    const f=key==='stone'||key==='leap'?988:key==='rain'||key==='dry'?283:693;
    crewPitch(m,f,.068,.134,t,'sine',f*1.027,pan);
    crewHiss(m,5468,793,.216,.116,t,pan,1.29);
    return true;
 }
 if(id==='release'&&CREW_ALBA_KNOCK[key]){
    const low=key==='stone'||key==='leap',rush=key==='flight'||key==='pin';
    if(key==='rain'||key==='dry')return true;
    if(rush){
       const sign=q.alba.keeper.plan?.sign||1;
       const span=key==='flight'?.267:.033;
       for(let i=0;i<6;i++){
          const side=(i*.375-.934)*sign;
          crewHiss(m,1471,127,.187,span+.193,t+i*span,side,.681);
          crewHiss(m,4675,1108,.121,span+.114,t+i*span+.012,side,1.167);
       }
    }else{
       crewHiss(m,low?816:4837,92,.291,.453,t,pan,.476);
       crewPitch(m,low?186:728,.093,.431,t,'triangle',53,pan);
       if(low)crewPitch(m,311,.052,.861,t+.051,'sine',1161,-pan);
    }
    return true;
 }
 if(id==='bolt'){crewAlbaThunder(m,t,pan,e.direct?1:.746);return true;}
 if(id==='clear'||id==='feather'){
    crewHiss(m,226,3372,.149,.299,t,pan,1.6);
    crewLyre(m,26,t,.058,-.36);
    crewLyre(m,31,t+.057,.063,.46);
    return true;
 }
 if(id==='seam'||id==='conductor'){
    crewPeal(m,id==='seam'?587.33:440,.088,t,pan,1.933);
    crewHiss(m,6878,372,.197,.384,t,pan,.672);
    return true;
 }
 if(id==='defeat'||id==='last'||id==='circle')return true;
 return false;
}
