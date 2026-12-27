/* A rising whistle, two inward shears, drops in a bowl of water,
   and a spring under tension. A doubled echo has two impacts in
   the same place, the second a little higher and to the other ear. */
function crewGliderSound(m,e,pan,k,t,lapse){
 switch(e.type){
    case 'sailCast':
       if(e.i===1){
          for(const d of [-1,1]){
             crewHiss(m,194,2018,.197,.84,t+d*.002,d*.637,.874);
             crewPitch(m,114,.063,.71,t,'sine',497+d*3.91,d*.36,.137);
          }
       }else if(e.i===2){
          for(const d of [-1,1]){
             const when=t+.033*(d+1);
             crewHiss(m,3898,491,.246,.343,when,d*.873,2.119);
             crewPitch(m,638+d*64,.098,.38,when,'triangle',173+d*36,d*.676,.036);
             crewHiss(m,1167,7142,.113,.163,when+.132,-d*.583,2.64);
          }
       }else if(e.i===3){
          crewHiss(m,2881,341,.174,.532,t,pan,2.36);
          for(let i=0;i<6;i++){
             const v=Math.sin(i*4.21);
             crewPitch(m,1419+v*623,.062,.16,t+.037*i,'sine',677+v*281,v*.713);
          }
       }else{
          crewHiss(m,1658,4641,.137,.348,t,pan,4.963);
          for(let i=0;i<3;i++){
             const p=t+.069*i;
             crewPitch(m,731,.13,.067,p,'triangle',232+i*39,(i-1)*.74);
             crewHiss(m,6371,2896,.21,.042,p,(i-1)*.74);
          }
          crewPitch(m,882,.056,.979,t+.072,'sine',1135,pan,.094);
       }
       break;
    case 'sailCross':
       if(!lapse('shears',.122))return;
       crewHiss(m,5043,318,.33*k,.21,t,pan,.847);
       crewPitch(m,157,.179*k,.366,t,'sine',39,pan);
       crewPitch(m,2291,.083*k,.367,t,'sine',1871,pan);
       break;
    case 'sailPulse':
       if(e.i===1){
          crewHiss(m,384+e.beat*83,1014,.183*k,.918,t,pan,.618);
          crewPitch(m,98,.091*k,.414,t,'sine',61,pan,.046);
       }else{
          const z=CREW_PLEAT_BLOOMS[2].freq;
          crewGlass(m,z,t,.053*k,pan,.89);
          crewHiss(m,486,7162,.134*k,.721,t+.031,pan,.89);
          if(e.watered)crewPitch(m,z*.5,.063,.624,t+.026,'sine',z*1.002,pan);
       }
       break;
    case 'sailWind':
       crewPitch(m,614+e.beat*81,.084*k,.132,t,'triangle',1633,pan);
       crewHiss(m,5591,2491,.187*k,.066,t,pan,2.16);
       break;
    case 'sailEcho':
       if(!lapse('hour',.059))return;
       crewPitch(m,289,.147*k,.303,t,'triangle',79,pan);
       crewGlass(m,733,t,.078*k,pan,.657);
       if(e.swap){
          crewHiss(m,3632,441,.172*k,.334,t,-pan);
          crewGlass(m,923,t+.069,.097*k,-pan,.947);
       }
       break;
 }
}
