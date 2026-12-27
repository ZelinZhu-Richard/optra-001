/* The lamp, the metalwork and a low call beneath both. Use beats
   from the sound clock for the pulse, simulation events for impacts.
   A skipped shot therefore never queues the rest of the scene. */
function crewLumiVoice(m,t,up,pan=0){
 const from=up?126:226,to=up?219:139;
 for(const d of [-1,1]){
    crewPitch(m,from+d,.088,2.491,t,'sine',to+d*.781,pan+d*.277,.476);
    crewPitch(m,from*2.998+d,.028,1.961,t+.066,'sine',to*2.967,pan-d*.23,.428);
 }
 crewHiss(m,up?186:721,up?664:182,.147,1.861,t,pan,.719);
}
function crewLumiCue(m,q,e,pan,t){
 const i=e.i??0,f=CREW_PLEAT_BLOOMS[(i>>1)%4].freq;
 switch(e.type){
    case 'springOpen':
       crewHiss(m,481,3489,.208,.597,t,pan,.92);
       crewPitch(m,119,.167,.34,t,'sine',261,pan);
       crewGlass(m,CREW_PLEAT_BLOOMS[e.slot].freq,t+.056,.086,pan-.336);
       break;
    case 'springBacktrack':{
       const span=e.span/120;
       crewHiss(m,2356,239,.217,span+.051,t,.423,1.654);
       crewPitch(m,626,.071,span,t,'sine',176,-.36,span*.255);
       break;
    }
    case 'springLand':
       if(e.reason!=='returned')crewHiss(m,582,115,.199,.223,t,pan);
       else{
          crewHull(m,t,false,e.hit?.967:.432);
          crewGlass(m,CREW_PLEAT_BLOOMS[e.slot].freq*.5,t,.11,pan);
          if(e.reply)crewGlass(m,587.327,t+.118,.091,.351);
       }
       break;
    case 'callHome':
       crewPeal(m,129,.156,t,-.187,2.412);
       crewPeal(m,193.64,.112,t+.087,.273,2.463);
       crewHiss(m,281,72,.291,1.632,t);
       break;
    case 'lampsWake':
       crewLumiVoice(m,t,true,-.14);
       crewHiss(m,291,3781,.281,1.714,t+.153,-.36,.714);
       crewHiss(m,2637,421,.241,1.31,t+.447,.42,.514);
       break;
    case 'lampsSee':
       crewGlass(m,436.2,t,.086,.287,2.174);
       crewGlass(m,873,t+.246,.066,-.281,2.721);
       break;
    case 'cordPair':
       crewHull(m,t,true,.916);
       crewHiss(m,348,2162,.157,.367,t,pan,1.54);
       crewPeal(m,175+i*7,.083,t+.117,pan,.671);
       break;
    case 'cordNote':
       crewPitch(m,f*.5,.086,.712,t,'triangle',f*.493,pan);
       crewHiss(m,4261,731,.117,.147,t,pan,2.1);
       break;
    case 'cordBreak':
       crewHiss(m,6172,508,.181,.374,t,pan,.771);
       crewPitch(m,178,.149,.414,t,'triangle',49,pan);
       crewGlass(m,f,t+.071,.092,-pan*.673);
       break;
    case 'lightWing':
       crewHiss(m,361,4284,.218,.426,t,pan,.814);
       crewPitch(m,126,.093,.38,t,'sine',524,pan,.047);
       break;
    case 'wingGold':case 'springBack':
       crewGlass(m,915,t,.053,.251,.337);
       crewPitch(m,1370,.043,.528,t+.029,'sine',1370,-.219);
       break;
    case 'castShears':
       crewHiss(m,1167,4931,.191,.19,t,-.487,.728);
       crewHiss(m,5326,342,.176,.219,t+.062,.417,1.9);
       break;
    case 'steelWing':
       crewHull(m,t,false,e.gold?1.066:.731);
       if(e.gold)crewPeal(m,338,.104,t+.031,pan,1.296);
       break;
    case 'cordGift':
       crewGlass(m,CREW_PLEAT_BLOOMS[i].freq,t,.116,-.378);
       crewGlass(m,CREW_PLEAT_BLOOMS[i].freq*1.501,t+.102,.078,.398);
       break;
    case 'tideMiss':crewLumiVoice(m,t,false);break;
    case 'lampsFree':
       crewHallBreath(m,t);
       crewPeal(m,145.91,.143,t,0,2.911);
       break;
    case 'lampsRise':
       crewLumiVoice(m,t,true,.211);
       crewHiss(m,343,4567,.19,1.691,t,-.356);
       break;
    case 'lampsReply':
       for(const [j,b] of CREW_PLEAT_BLOOMS.entries())crewGlass(m,b.freq,t+j*.169,.068,(j-1.5)*.346,1.945);
       crewPitch(m,73.41,.162,2.249,t,'sine',73.14,0,.434);
       break;
    case 'lampsHome':
       crewGlass(m,e.secret?880:587.32,t,.078,.294,1.881);
       break;
    default:return false;
 }
 return true;
}
function crewHallBreath(m,t){
 crewHiss(m,1621,126,.293,1.537,t,.29,.761);
 crewHiss(m,687,3712,.137,1.353,t+.211,-.34);
 crewPitch(m,110,.169,1.071,t,'sine',32);
}

/* A low glass chord in the reveal becomes the two winch pulses.
   The pitch of the overtone on each drum follows the line's actual
   extension. As each district lets go, one of its tones rings free. */
function crewLumiPulse(m,q,t,s,M){
 const u=s%16,bar=s>>4,clash=M.mode==='play';
 const k=(bar+(M.wave||0))%4;
 const root=(clash?[-12,-7,-10,-17]:[-12,-15,-7,-10])[k];
 const f=crewScaleStep(root),answer=M.mode==='won'||M.mode==='out';
 const gain=clash?.79:answer?.763:.516;
 if(!u||u===8){
    const low=u===0?f:f*1.504;
    crewPitch(m,low,gain*.134,1.926,t,'sine',low*.996,-.27,.167);
    crewPitch(m,low*2.006,gain*.044,1.333,t+.03,'triangle',low*2.002,.38,.281);
    if(!clash)crewHiss(m,271,1163,.079,1.916,t,bar%2?.5:-.48,.411);
 }
 if(clash){
    if([0,3,6,10,12,15].includes(u))crewHull(m,t,u!==0&&u!==10,u===0?.861:u===10?.723:.423);
    if(u%4===2)crewHiss(m,2976,1161,.091,.11,t,.33,.923);
    if(u%4===1||u===8||u===14){
       const j=(u>>2)%2,line=M.lines[M.wave*2+j];
       if(line.cut<0){
          const a=line.nodes[0],b=line.b;
          const length=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
          const twang=f*(j?6:4)*(1+.011*clamp(length-17,-4,5));
          crewPitch(m,twang*1.081,.034,.293,t,'triangle',twang,j?.42:-.43,.006);
       }
    }
 }
 if(M.broken){
    const part=Math.floor((u+1)/4)%4;
    if(M.broken>part*2&&u%4===(part%2?2:1)){
       const x=CREW_PLEAT_BLOOMS[part].freq;
       crewPitch(m,x,gain*.048,1.413,t,'sine',x*1.001,part*.27-.416,.141);
       crewPitch(m,x*2.009,gain*.011,.74,t,'sine',x*2,.513,.096);
    }
 }
 if(answer||clash&&M.wave>1){
    const j=[0,4,7,9,14].indexOf(u);
    if(j>=0&&(!answer||u!==9))
       crewLyre(m,root+[19,26,33,31,21][j],t,gain*.057,.491*Math.cos(s));
    if(answer&&!u)crewPeal(m,f*3,.043,t,-.481,2.843);
 }
}
