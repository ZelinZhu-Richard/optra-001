/* Short locked transients for the opening rib, brass escapement
   and return stroke. Group the little lightning strikes so a full
   canopy does not swamp the clock warning. */
function crewKeeperCue(m,e,pan,k,t,lapse){
 switch(e.type){
    case 'vigilAim':
       crewPitch(m,1762,.059*k,.229,t,'sine',850,pan);
       crewPitch(m,930,.047*k,.193,t+.041,'triangle',713,pan);
       return true;
    case 'vigilPeal':
       crewHiss(m,1089,89,k*.127,.136,t,pan,.746);
       crewPitch(m,224,.118*k,.184,t,'sine',47,pan);
       return true;
    case 'gearFall':case 'turnBack':{
       const reverse=e.type==='turnBack';
       crewPitch(m,reverse?83:352,.091*k,.318,t,'triangle',reverse?627:51,pan);
       crewHiss(m,reverse?164:5217,reverse?3611:96,.133*k,.31,t,pan,1.46);
       for(let i=0;i<4;i++)crewHiss(m,964+i*61,6214,.117*k*(1-i*.18),.046,
          t+.061+i*i*.017,clamp(pan+(i-1.5)*.29,-1,1),4.1);
       return true;
    }
    case 'canopy':
       crewHiss(m,638,3181,.169*k,.124,t,pan,2.39);
       crewPitch(m,61,.111*k,.184,t,'sine',273,pan);
       return true;
    case 'wirePlant':case 'wireCrown':
       crewPitch(m,234,.078*k,.44,t,'sine',1046,pan);
       crewHiss(m,551,4096,.133*k,.228,t,pan,2.19);
       return true;
    case 'wireBolt':case 'wireEnd':
       if(e.type==='wireEnd'||lapse('shower',.173))crewAlbaThunder(m,t,pan,(e.type==='wireEnd'?.696:.351)*k);
       return true;
    case 'swing':
       if(e.role!==8||!CREW_KEEPER_MOVES[e.key])return false;
       for(const cut of CREW_KEEPER_MOVES[e.key].strikes){
          if(!cut.arc)continue;
          const at=t+Math.max(0,cut.at/120-.049);
          const side=clamp(.671*pan+(cut.arc[0]>0?.266:-.266),-1,1);
          crewHiss(m,4531,338,.133*k,.146,at,side,1.738);
          crewPitch(m,481,.041*k,.113,at,'sine',96,side);
       }
       return true;
    case 'draw':
       if(e.role!==8)return false;
       crewHiss(m,861,5267,.163*k,.079,t,pan,3.152);
       crewPitch(m,222,.062*k,.128,t+.028,'triangle',91,pan);
       return true;
 }
 return false;
}
