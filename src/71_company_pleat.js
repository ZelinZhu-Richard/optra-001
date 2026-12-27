/* The sound of a lamp is a small glass strike over an air cavity.
   Its pitch is shared by the flower, the district and the flying
   ribbons. Each restored lamp lets one more part of the harbour
   sound, even on a return flight. */
function crewGlass(m,hz,t,weight,pan=0,span=1.27){
 crewPitch(m,hz,weight,span,t,'sine',hz*.999,pan,.016);
 crewPitch(m,hz*2.009,weight*.486,span*.83,t+.003,'sine',hz*2,pan,.007);
 crewPitch(m,hz*3.81,weight*.192,span*.49,t+.011,'sine',hz*3.825,pan,.004);
 crewHiss(m,4489,1506,weight*.237,.115,t,pan,2.356);
}
function crewPleatCue(m,q,e,pan,now){
 const scale=CREW_PLEAT_BLOOMS,N=e.i??e.side??0;
 const pitch=scale[N%4]?.freq||440;
 switch(e.type){
    case 'pleatRoute':
       crewGlass(m,e.on?659.255:329.628,now,.091,pan);
       crewHiss(m,733,2513,.146,.54,now);
       break;
    case 'skyExit':if(e.reason!=='pleat')return false;break;
    case 'townApproach':
       crewHiss(m,2821,216,.226,1.571,now,.18,.62);
       crewPitch(m,89,.146,2.31,now,'sine',71,-.31,.28);
       crewGlass(m,293.665,now+.177,.133,-.29,3.462);
       crewGlass(m,739.989,now+.713,.059,.22,2.813);
       break;
    case 'townArrive':
       crewHiss(m,1727,223,.21,.273,now);
       crewGlass(m,220,now+.093,.081,0,1.7);break;
    case 'hinge':
       crewHiss(m,e.rise?296:2459,e.rise?3211:292,.339,.617,now,-.153,.81);
       crewPitch(m,e.rise?79:182,.093,.841,now,'triangle',e.rise?147:82,.27,.186);
       crewGlass(m,pitch,now+.415,.091,.153,.673);
       break;
    case 'paperLeap':
       crewHiss(m,366,3584,.261,.476,now,pan,.644);
       crewPitch(m,111,.11,.473,now,'sine',612,pan,.017);
       crewGlass(m,pitch*(e.gold?2:1),now+.084,e.gold?.145:.072,pan);
       break;
    case 'littleLetter':
       crewGlass(m,pitch,now,.082,-.19);
       crewPitch(m,pitch*.86,.074,.471,now+.063,'sine',pitch*1.5,.22,.177);break;
    case 'littleTry':crewHiss(m,3754,691,.153,.417,now,-.36);break;
    case 'littleMiss':
       crewPitch(m,261,.137,.636,now,'triangle',132);
       crewHiss(m,1388,126,.157,.644,now,.12,.69);break;
    case 'littleLight':
    case 'harbourPearl':
       crewHiss(m,5317,1981,.177,1.133,now,.18,.78);
       crewGlass(m,pitch*.5,now,.147,-.11,2.546);
       crewGlass(m,pitch,now+.174,.113,.11,2.153);
       crewGlass(m,pitch*1.5,now+.339,.064,.397,2.511);
       if(e.gold)crewGlass(m,pitch*3,now+.655,.071,.19,1.518);
       break;
    case 'gardenNote':
       crewGlass(m,pitch,now,e.show?.14:.167,pan*.67,1.37);
       crewPitch(m,pitch*.5,.084,.693,now,'triangle',pitch*.499,pan,.026);break;
    case 'gardenLeaf':crewHiss(m,1173,4177,.196,.675,now,.311);break;
    case 'gardenHush':crewPitch(m,196,.073,.587,now,'sine',113,pan);break;
    case 'wharfCrew':
       crewHull(m,now,false,.811);
       if(e.i===2){
          crewHull(m,now+.261,true,.67);
          crewHiss(m,456,81,.39,.874,now,0,.71);
          crewPitch(m,78,.136,.933,now,'triangle',34,-.17,.18);
       }
       break;
    case 'lobsterDown':
       crewHull(m,now,false,1.17);
       crewPitch(m,122,.211,.73,now,'sine',47,0,.01);
       crewHiss(m,1417,76,.388,.961,now,-.061,.837);
       crewHiss(m,5012,671,.213,.523,now+.091,.351,1.483);break;
    case 'lobsterRattle':
       for(const d of [-1,1]){
          const at=now+.066*(1+d);
          crewHiss(m,3191,311,.238,.267,at,.44*d);
          crewPitch(m,114,.096,.278,at,'triangle',69,.42*d);
       }
       break;
    case 'wharfHook':
       crewHiss(m,4421,2117,.193,.192,now,pan);
       crewPitch(m,743,.079,.22,now+.04,'triangle',273,pan);
       crewHiss(m,1317,892,.146,.773,now+.106,pan,2.132);
       break;
    case 'wharfGold':
       crewPitch(m,294,.092,.169,now,'sine',587,0,.045);
       crewGlass(m,739.989,now+.068,.143,.04,.627);
       break;
    case 'wharfPull':{
       const missed=e.kind==='miss',counter=e.kind==='answer';
       const freq=missed?203:counter?879:586;
       crewHull(m,now,true,.76);
       crewHiss(m,missed?4782:611,missed?418:3674,.297,.431,now,pan);
       crewPitch(m,freq,.147,.554,now+.026,'triangle',missed?83:freq*1.498,pan,.079);
       if(counter)crewGlass(m,1318.511,now+.079,.139,pan,1.074);
       break;
    }
    case 'shedShell':
       for(let j=0;j<5;j++){
          const when=now+.023*j+.033*(j%2);
          crewHiss(m,3441+j*941,317+j*239,.167,.153,when,(j-2)*.287);
          crewPitch(m,213+j*91,.063,.327,when,'sine',79+j*43,pan);
       }
       break;
    case 'hourMark':
       crewGlass(m,220*[1.5,2,2.5][e.i],now,.138,pan,.818);
       crewHiss(m,1691,523,.249,.08,now,pan);break;
    case 'rewindSteps':
       crewHiss(m,273,4716,.22,.633,now,-.28,.871);
       crewPitch(m,612,.084,.692,now,'triangle',144,.17,.236);
       if(e.how!=='again')crewGlass(m,e.how==='next'?880:554.365,now+.391,.112,.28);
       break;
    case 'watchBeat':
    case 'windWatch':{
       const low=N%2,h=N>=6?.098:.051;
       crewHiss(m,2752,1543,.119,.034,now,low?-.521:.521);
       crewPitch(m,low?1577:1931,h,.086,now,'sine',913,low?-.342:.342);
       break;
    }
    case 'kiteHook':
       crewPitch(m,118,.137,.713,now,'triangle',270,-.339);
       crewHiss(m,2573,151,.223,.797,now,.37,.691);break;
    case 'kiteMark':{
       const slip=q.pleat?.active?.slip||0;
       crewHiss(m,4871,337,.216,.347,now,slip*.076,.623);
       if(e.pass)crewGlass(m,pitch*(e.gold?2:1),now+.027,.111,slip*.089,1.753);
       break;
    }
    default:return crewLumiCue(m,q,e,pan,now);
 }
 return true;
}
function crewPleatBar(m,q,t,s){
 const lamp=q.book.pleat.lit,M=q.pleat.active,u=s%16,k=(s>>4)%4;
 const flight=M?.mode==='ribbon',quiet=M?.mode==='letter'||M?.mode==='won'||q.pleat.arrival;
 const battle=q.pleat.threat;
 if(M?.i===4){
    if(m.mooring!==M.mode){m.mooring=M.mode;m.take=s;}
    return crewLumiPulse(m,q,t,s-m.take,M);
 }
 m.mooring=null;
 if(M?.i===2&&M.notes&&M.mode!=='won')return;
 const gain=quiet?.529:battle?.917:.731;
 const low=[-12,-17,-15,-10][k],freq=crewScaleStep(low);
 if(!(u%8)){
    crewPitch(m,freq,gain*.141,1.673,t,'sine',freq*.996,-.17,.117);
    crewPitch(m,freq*1.503,gain*.064,2.471,t+.04,'triangle',freq*1.501,.29,.377);
    crewHiss(m,361,1771,gain*.114,.97,t+.037,.581-k*.33,.61);
 }
 if(battle||flight||lamp&2){
    if(!(u%4)||u===9||u===6)crewHull(m,t,!!(u%8),gain*(battle?.91:.531));
    if(u%8===4)crewHiss(m,4789,777,gain*.079,.271,t,-.26);
 }
 if(u===0||u===7||u===13||flight&&u===4)
    crewLyre(m,low+[19,24,16,28][(u+k)%4],t,gain*.071,(k-1.5)*.21);
 if((lamp&1||flight)&&[2,5,9,14].includes(u))
    crewPitch(m,crewScaleStep(low+[12,19,27,33][(u>>2)%4]),.036*gain,.42,t,'triangle',freq*4,.51,.052);
 if(lamp&4&&u===10)crewGlass(m,CREW_PLEAT_BLOOMS[k].freq,t,.046*gain,-.37,2.063);
 if(lamp&8&&u%2===1){
    crewPitch(m,u%4===1?1438:1369,.018*gain,.071,t,'sine',841,u%4===1?.517:-.519);
 }
 if(flight&&!(u%4))crewHiss(m,1134,380,.219,.727,t,Math.sin(s)*.451,.561);
}
