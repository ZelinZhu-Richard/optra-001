/* Two notes answer from opposite ears. On the second stamp the
   answering note rises. The tiny gust belongs to the arriving side. */
function facingHand(){return padUI?'RT + LS':touchHints()?'Page':'B';}
function turnFacing(reset=false){
 if(mode!=='play'||!facingBook())return;
 if(!reset)IN.cam=CAM.yaw;
 stampPage(reset);
}
function facingCue(event,from,to,hit,spark){
 if(mode!=='play')return;
 const pages=journal.pages,trial=trip.trial>=0;
 const light=event==='spark',step=event==='step';
 const sayPage=(line,dur=3.3)=>{
   if(!trial){sayLast='pages';say(line,dur);}
 };
 if(!['step','home','far','sky','close','spark'].includes(event)){
   const line={
      stop:'Find your footing or open your glider.',
      hands:'Put down your cargo to open a page.',
      overlap:'Red is under the Sky Post. Move it at least 12 metres away.',
      near:'Move at least 12 metres from the red page.',
      room:'Face a clear stretch of land or open sky.',
      shut:'Something is blocking the other side.'
   }[event];
   if(line)sayPage(line,2.63);
   return;
 }
 if(!trial)saveT=7;
 if(event==='close'){
    sayPage('Both pages folded away.',2.2);
    sfx('fold');return;
 }
 if(event==='sky'){
    sayPage('The Sky Post is open. Walk through red to take flight.',4.6);
 }else if(event==='home'){
    sayPage('Red page set. Travel 12 metres, then press '+facingHand()+' for blue.',4.85);
 }else if(event==='far'){
    sayPage('Pages linked  ·  '+Math.round(facingSpan(pages.home,from))+' m. Walk, fly or throw a match through.',4.4);
 }
 if(step&&!trial){
    if(sayLast==='pages'){sayT=0;sayLast='';$('say').classList.remove('on');}
    if(pages.walk+pages.fly===1)sayPage('First crossing  ·  '+pages.longest+' m',2.13);
 }
 if(light){
    if(spark.burning<=.1)return;
    if(trial&&facingTrial()==='spark')trip.slip.crossed=clock;
    puff(spark.x,spark.y,spark.z,CALM?3:9,'ember');
 }else if(step){
    for(const d of [-1,1]){
       const q=facingWorld(to,-hit.u+1.29*d,hit.h+.43,hit.side*.28);
       puff(q.x,q.y,q.z,CALM?3:11,'scrap');
    }
 }else{
    for(const d of [-1,1]){
       const q=facingWorld(from,2.86*d,.15,.29);
       puff(q.x,q.y,q.z,CALM?4:17,'star');
    }
 }
 if(AC&&!muted&&AC.state==='running'){
    const k=light?.36:step?.88:.68,pan=from===pages.home?-.42:.42;
    noise(.33,.158*k,'bandpass',step?240:660,step?1880:2520,.89);
    for(let j=0;j<4;j++)noise(.06,.076*k,'highpass',3320,609,.86,.038*j);
    paperVoice(1,step?1:3,0,.72,.066*k,pan);
    paperVoice(2,event==='home'?6:8,.116,.9,.076*k,-pan);
    if(step||event==='far'||event==='sky')paperVoice(1,11,.233,1.6,.048*k,.14);
 }
}


function foldGuide(t,sayKey,obj){
 const q=journal.pages,k=trip.gate;
 let call='';
 if(trip.slip?.finish)return {call:'',obj:'Seal earned'};
 if(t.fold==='sky'){
    if(!q.walk&&!q.fly){
       obj='Step through the red page';
       call=sayKey('W','Up','Walk toward the mountain');
    }else{
       obj=k+' of 3 seals';
       call=k?'Stay level through the gold seal':sayKey('W A D','Stick','Steer through gold');
    }
 }else if(t.fold==='spark'){
    obj='Light the lamp from the beach';
    if(LAMPWICK.burning>0)call='The wick is catching';
    else if(P.match>0)call=sayKey('F','Throw',stitchAim.frame?.contact==='wick'?'The wick is in reach':'Aim for the brass bowl');
    else if(clock-handCamera.released<2.29)call='Watch the wick';
    else call=sayKey('F','Match',q.sparks?'Adjust your aim and try again':'Strike a match');
 }else{
    obj=k+' of 3 passes';
    if(k===0)call=sayKey('W','Up','Fly straight ahead');
    else if(P.z>96&&padUI)call=k===1?'Lean left on the stick':'Lean right on the stick';
    else if(P.z>96)call=k===1?sayKey('W + A','Up left','Lean left'):sayKey('W + D','Up right','Lean right');
    else call=sayKey('W','Up','Straighten out');
 }
 return {obj,call};
}
