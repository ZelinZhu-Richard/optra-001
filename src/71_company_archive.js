/* Each pair of brass feet lands together. Follow the measured gait
   instead of a metronome, even if Octavo slows or the player pauses.
   An open gold hand-off has a different sound from a hostile stamp. */
function crewArchiveHear(m,v,q,t){
 const w=q.archive,h=crewLead(q);
 const b=crewArchiveWindow(q);
 if(b&&b!==m.minute){
    m.minute=b;
    const at=crewArchiveWorld(w.pose,b.x,0,b.z);
    const pan=Math.sin(v.eye.yaw-crewYaw(h,at))*.666;
    crewPitch(m,954,.102,.131,t,'sine',1136,pan);
    crewPitch(m,2171,.047,.133,t+.009,'sine',2254,pan);
    crewHiss(m,7314,1342,.083,.092,t,pan);
 }
 const stamp=Math.floor(w.t/(CREW_ARCHIVE.stride*.25));
 if(stamp===m.stamp)return;
 const step=m.stamp;
 m.stamp=stamp;
 if(step==null||crewGap(h,w.pose)>103)return;
 const roof=crewArchiveHere(q,h);
 let at,d=Infinity;
 for(const leg of w.legs){
    if(leg.phase>.249)continue;
    const k=crewGap(leg.foot,h);
    if(k<d){d=k;at=leg.foot;}
 }
 if(!at)return;
 const vol=(w.mode==='duel'?.36:roof?.77:1)*ss(86,4,d);
 if(vol<.008)return;
 const pan=Math.sin(v.eye.yaw-crewYaw(h,at))*.791;
 crewPitch(m,stamp%2?96:113,.142*vol,.443,t,'sine',34,pan);
 crewHiss(m,1281,94,.371*vol,.42,t,pan,.661);
 crewPitch(m,361,.046*vol,.343,t+.027,'triangle',118,pan);
 if(roof){
    crewHiss(m,3417,572,.123*vol,.068,t+.126,-pan);
 }else{
    crewHiss(m,373,2874,.195*vol,.296,t+.103,pan*.671,.611);
 }
}
function crewArchiveCue(m,e,pan,k,t){
 switch(e.type){
    case 'midnight':case 'stroke':{
       const end=e.type==='stroke';
       crewHiss(m,5246,298,.254,.139,t,pan);
       crewPitch(m,211,.192,.738,t,'triangle',34,pan);
       crewPeal(m,end?178:125,.201,t+.032,pan,2.628);
       crewPitch(m,end?623:317,.064,1.882,t+.067,'sine',end?625:315,-pan,.052);
       break;
    }
    case 'raceOn':case 'clasp':{
       const last=e.seals===4;
       const damp=Math.max(.492,k);
       crewHiss(m,3857,229,.398*damp,.186,t,pan,.771);
       crewPitch(m,283,.166*damp,.168,t,'triangle',57,pan);
       for(let i=0;i<3;i++)crewHiss(m,5526-i*464,789,.17*damp,.077,t+.035*i,pan);
       crewPeal(m,last?817:517,.135*damp,t+.051,-pan*.341,last?1.714:.755);
       break;
    }
    case 'catch':
       crewHiss(m,212,4132,.346,.546,t,pan,.562);
       crewPitch(m,73,.097,.484,t,'triangle',523,-pan);
       break;
    case 'reprise':
       if(!e.count)break;
       for(const side of [-1,1]){
          crewHiss(m,511,5138,.186,.511,t,.671*side,3.079);
          crewPitch(m,842+24*side,.049,.698,t,'sine',89+7*side,.711*side,.157);
       }
       crewHiss(m,3983,138,.293,.163,t+.32,0);
       break;
    case 'reclaimed':case 'borrowed':case 'answer':{
       const big=e.type==='reclaimed';
       crewPitch(m,117,.13,.325,t,'triangle',584,pan);
       crewHiss(m,7137,717,.151,.611,t,-pan,.96);
       crewPeal(m,big?761:911,big?.131:.074,t+.053,-pan,big?1.5:.656);
       break;
    }
    case 'borrow':
       crewPitch(m,1061,.072,.238,t,'sine',211,pan);
       crewHiss(m,6011,1237,.091,.143,t,pan);break;
    case 'learned':
       crewHiss(m,2981,92,.413,.259,t,pan);
       crewPitch(m,711,.082,.237,t,'triangle',136,pan);
       crewPitch(m,621,.071,.263,t+.036,'triangle',114,-pan);
       break;
    default:return false;
 }
 return true;
}
