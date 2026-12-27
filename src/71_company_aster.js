/* One family of peals. Height means jump, the lower double knock
   means run, and the rake leans toward the side the crown will hit.
   Start each cue at its simulation event so hit stop cannot outrun it. */
function crewHartCueSound(m,v,q,e,pan,distance,t,lapse){
 const id=e.type,side=e.lean?-Math.cos(v.eye.yaw-e.yaw)*e.lean:0;
 const bell=(p,k=.084,span=1,a=pan,delay=0)=>crewPeal(m,p,k, t+delay,a,span);
 const k=Math.sqrt(distance),vol=.089*k;
 const knock=(a,power,delay)=>{
    const f=t+delay;
    crewPitch(m,224,.098*power,.141,f,'sine',56,a,.003);
    crewPitch(m,784,.051*power,.087,f,'triangle',312,a,.002);
    crewHiss(m,3462,891,.139*power,.099,f,a,.827);
 };
 switch(id){
    case 'mount':
       crewPitch(m,612,.049,.487,t,'sine',938,0,.075);
       crewPitch(m,951,.063,.354,t+.212,'sine',846,0,.053);
       bell(1107,.053,.878,.36,.344);break;
    case 'dismount':knock(-.17,.652,.078);break;
    case 'gather':
       crewHiss(m,152,1934,.143,.28,t,.04);
       bell(e.count===e.rank?416.2:625.61,.064,.941);
       break;
    case 'alight':
       if(!lapse('alight',.112))return true;
       knock(-.12,1.019,0);knock(.12,.84,.047);
       if(e.wet)crewHiss(m,3908,391,.237,.431,t,0,.47);
       break;
    case 'rush':crewHiss(m,3174,113,.258,.497,t,0,.646);break;
    case 'bellDrop':bell(113.5,.13,1.783);knock(-.22,1.314,0);break;
    case 'saddleShot':crewPitch(m,613,.034,.146,t,'sine',176,pan);break;
    case 'hoof':{
       if(!lapse('hoof',.087))return true;
       const strength=(e.guide?.77:.978)*k*e.pace;
       knock(clamp(pan+e.side*.139,-1,1),strength,0);
       knock(clamp(pan-e.side*.139,-1,1),strength*.686,.036);
       return true;
    }
    case 'tell':
       if(e.kind==='hartRun'){
          bell(174.54,vol,1.154);
          bell(177.81,vol*.894,.931,pan,.163);
          crewHiss(m,164,803,.077*k,.726,t,pan,.66);
       }else if(side){
          bell(394.66,vol,.937,side*.87);
          crewHiss(m,486,1696,.094*k,.417,t,side*.87,.78);
       }else if(CREW_PLANS[e.kind]?.low){
          bell(662.19,vol,1.362);
          crewPitch(m,510,.047*k,.417,t,'sine',948,pan,.071);
       }else if(e.kind==='hartRing'){
          bell(261.31,vol,1.743,-.79);
          bell(262.63,vol*.86,1.817,.79);
       }else{
          bell(223.36,vol,1.34);
          crewHiss(m,446,122,.169*k,.617,t,pan,.756);
       }
       break;
    case 'releaseFoe':
       knock(pan,1.21*k,0);
       crewHiss(m,1047,107,.314*k,.456,t,pan,.777);
       crewPitch(m,113,.204*k,.467,t,'sine',33,pan);
       break;
    case 'change':
       crewHiss(m,771,164,.143,1.74,t,pan,.751);
       bell(97.8,.127,2.673);
       break;
    case 'invite':bell(1321,.039,.423);break;
    case 'attune':bell([392.1,526.4,622,294.2][e.slot],.087,1.636);break;
    case 'fray':
       crewHiss(m,3322,1178,.141,.263,t,pan,.683);
       crewPitch(m,376,.074,.161,t,'triangle',64,pan,.004);
       break;
    case 'unbind':
       crewHiss(m,4807,812,.248,.733,t,pan,.48);
       crewPitch(m,246,.116,.293,t,'triangle',71,pan,.006);
       bell(787.11,.073,1.716,pan,.062);break;
    case 'clapper':bell([196.1,293.4,392,587.7][e.slot],.107,1.98,[-.6,-.3,.3,.6][e.slot]);break;
    case 'released':
       bell(130.16,.063,3.66,-.16);
       bell(261.45,.071,2.611,.29);
       crewHiss(m,107,1472,.134,1.81,t,0,.449);
       break;
    default:return false;
 }
 return true;
}
