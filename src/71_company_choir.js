/* The crossing is scored live in six. Each voice has a call, an
   answer and a part to play once it joins the flock. Hold the tone
   for the pilot even when the camera cuts to the other side. */
function crewRayVoice(m,i,f,t,v,pan,reply=false){
 if(i===0){
    // Cricket curls the end of a reed. A pair of short breath sounds.
    for(const j of [0,1]){
       const now=t+j*.116,b=f*(j?1:reply?.89:1.125);
       crewHiss(m,b*2.51,b*1.587,v*.823,.193,now,pan,1.83);
       crewPitch(m,b*(j?.919:1.061),v*(j?1:.62),j?.412:.157,now,'sine',b,pan,.033);
       crewPitch(m,b*2.019,v*.21,.233,now,'sine',b*1.998,pan,.013);
    }
 }else if(i===1){
    // Lune dives toward a glass harmonic. Beating partials come
    // back into tune as the wing passes the listener.
    const bend=reply?.929:1.124;
    for(const [part,l,det] of [[.5,.414,.996],[1,.812,1],[1,.33,1.012],[2,.189,1.017],[3.01,.08,1.024]]){
       crewPitch(m,f*part*bend*det,v*l,1.361,t,'sine',f*part,pan,.149);
    }
    crewHiss(m,1117,427,v*.661,1.069,t,pan,1.428);
 }else if(i===2){
    // Trellis knocks the sides of a hollow seed. The short high
    // click and wider ring leave room for the centre cue.
    for(const [part,l,span] of [[1,.91,.434],[1.987,.5,.217],[3.864,.196,.103],[.5,.37,.638]]){
       crewPitch(m,f*part*1.043,v*l,span,t,'sine',f*part,pan);
    }
    crewPitch(m,f*(reply?.749:1.499),v*.59,.349,t+.18,'triangle',f*(reply?.713:1.517),-.436*pan);
    crewHiss(m,3871,984,v*.663,.187,t,pan,.517);
 }else{
    // The old ray sings under the other three.
    crewHiss(m,219,881,v*1.54,1.768,t,pan,.73);
    for(const [part,l,det] of [[.5,.89,.662],[1,.73,.785],[1.5,.381,.897],[2,.138,.927],[2.003,.246,.984]]){
       crewPitch(m,f*part*det,v*l,2.782,t,'sine',f*part,pan,.457);
    }
 }
}
const CREW_CALL_STEPS=[26,31,28,19,24,21,31,28,33];
function crewRefrain(m,q,e,pan,t){
 switch(e.type){
    case 'piper':
       crewPeal(m,e.gilt?1174.66:587.33,.036,t+.849,.313,1.34);
       break;
    case 'takeoff':
       crewHiss(m,376,2076,.217,.68,t,-.31,.684);
       crewRayVoice(m,1,293.66,t+.16,.054,.17,true);
       break;
    case 'calling':
    case 'refrain':{
       const i=Math.floor(e.i/3),p=q.pod;
       const reply=e.type==='refrain',f=crewScaleStep(CREW_CALL_STEPS[e.i]);
       const ray=p.rays[i],s=Math.sin(q.plane.yaw-crewYaw(crewLead(q),ray))*.751;
       if(reply){
          crewPitch(m,f*.498,.052,.842,t,'triangle',f*.501,-s*.427,.022);
          crewRayVoice(m,i,f*(e.gold?1.5:1),t+.067,.047,s,true);
          if(e.gold)crewPeal(m,f*1.003,.042,t+.01,-s,.856);
          if(e.newVoice)crewRayVoice(m,i,f*.751,t+.436,.042,-s*.761,true);
       }else crewRayVoice(m,i,f,t,.061,s);
       break;
    }
    case 'reunion':
       crewRayVoice(m,3,crewScaleStep(0),t+.169,.07,.09);
       crewPeal(m,crewScaleStep(19),.022,t+1.112,.344,1.784);
       break;
    case 'listen':crewPitch(m,364,.032,.236,t,'sine',603,.11,.049);break;
    case 'newCoast':crewHiss(m,621,1807,.157,.681,t,pan);break;
    case 'openSea':crewPitch(m,841,.027,.057,t,'sine',517,.42);break;
    case 'mailway':
    case 'landfall':
    case 'seaPass':{
       const high=e.type==='landfall';
       const p=crewScaleStep((e.city?7:0)+(high?12:0));
       crewPeal(m,p,.042,t,0,1.479);
       if(high)crewPeal(m,p*1.495,.037,t+.227,.37,1.34);
       crewHiss(m,high?1256:541,high?259:2147,.124,1.258,t+.031,e.city?.21:-.21,.746);
       break;
    }
    default:return false;
 }
 return true;
}

function crewSoundBar(m,q,t,s){
 const p=q.pod,f=q.plane,night=q.climate.night,b=Math.floor(s/12),step=s%12;
 const i=b%8,phase=b%3;
 const a=crewLead(q),alt=ss(21,132,a.y),roll=ss(.035,.314,Math.abs(f.bank));
 const duck=ss(2,54,p.range??54)*(p.rest?.37:1);
 const weight=.597+.401*duck;
 const voices=p.friends;
 const chord=[0,-3,-5,2,0,-5,-3,2][i];
 const low=crewScaleStep(chord-12);
 const side=slot=>.741*Math.sin(f.yaw-crewYaw(a,p.rays[slot]));
 const pulse=step===0||step===6;
 if(pulse){
    const hz=step?low*1.499:low;
    const span=1.524;
    crewPitch(m,hz,.063*weight,span,t,'sine',hz*1.003,-.08,.162);
    crewPitch(m,hz*2,.017*weight,span,t,'triangle',hz*2.004,.085,.217);
    crewHiss(m,151,284,.074,.472,t,0,.64);
    if(!step&&p.friends&8)crewPitch(m,hz*.5,.046,2.257,t,'sine',hz*.499,.178,.278);
 }
 // An open D and A pass through the folds. A thin upper partial
 // catches the aurora at the top of the climb.
 if(step===4||step===10||!step){
    const k=[0,4,10].indexOf(step);
    const top=[19,24,28,26,21,24,16,19,26][(b*3+k+phase)%9];
    const hz=crewScaleStep(top);
    crewPitch(m,hz*.996,weight*(.009+.017*night),1.536,t,'sine',hz,Math.sin(.453*s)*.673,.281);
    crewPitch(m,hz*2.017,.008*alt,1.068,t+.146,'sine',hz*1.997,-.367,.164);
 }
 if((voices&1)&&[0,2,5,9,11].includes(step)){
    const k=[0,2,5,9,11].indexOf(step);
    const part=[[12,21,16,19,12],[16,19,12,14,21],[19,24,21,16,14]][phase][k];
    crewLyre(m,part,t,(.02+.01*roll)*weight,side(0));
 }
 if((voices&2)&&(step===1||step===7)){
    const note=step===1?[16,14,19,21,14,12,16,19]:[19,12,21,14,9,16,12,16];
    const pitch=crewScaleStep(note[i]);
    crewPitch(m,pitch*.969,weight*.031,1.476,t,'sine',pitch,side(1),.223);
    crewPitch(m,pitch*1.493,weight*.012,1.236,t,'sine',pitch*1.5,-side(1),.241);
 }
 if((voices&4)&&[0,3,4,6,8,10].includes(step)){
    const n=(step===3||step===8)?7:phase===2?2:0,pitch=crewScaleStep(n);
    const v=weight*(pulse?.044:.017);
    crewPitch(m,pitch*1.54,v,.183,t,'sine',pitch*.692,side(2));
    crewPitch(m,pitch*2.016,v*.518,.273,t,'sine',pitch*1.991,side(2));
    crewHiss(m,2138,361,2.117*v,.118,t,side(2),.731);
 }
}
