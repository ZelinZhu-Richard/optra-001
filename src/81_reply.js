/* The reply is optional. The pinned swift supplies the bearing. The
   wingbeat always reaches the birds you actually fly up alongside. */
function swiftGuide(b,bind){
 const h=returnPost;
 if(b.age<riseSpan||b.answer||h.quiet||h.read)return null;
 const cap='The Reply  ·  '+swiftCount()+' / 3';
 if(h.mask===7){
    if(b.notice>0)return {cap,obj:'Three flocks together',target:null,call:''};
    if(!b.walk)return {cap:'The Reply',obj:'A letter at the tail',target:null,call:bind('E','Walk','Walk to the tail')};
    const goal=tailSign(),near=canReply();
    const a=angDiff(Math.atan2(P.x-goal.x,P.z-goal.z),CAM.yaw);
    const call=near?bind('E','Read','Read the reply'):Math.abs(a)>.283?
       bind('G','Look','Face the tail'):bind('W','Move','Walk to the gold seal');
    return {cap:'The Reply',obj:near?'Break the seal':'Follow the tail',target:near?null:goal,icon:'✦',call};
 }
 if(b.walk)return null;
 const k=swiftTarget(b);
 if(!k)return null;
 const q=k.flock;
 const near=k.dist<=wingCall;
 if(b.notice>0&&!b.pursuit&&!near)
    return {cap,obj:'Flock joined',target:null,call:''};
 const hDiff=k.y-b.y,err=angDiff(Math.atan2(k.z-b.z,k.x-b.x),b.heading);
 const align=Math.abs(err)<.28?'':err<0?'Left':'Right';
 const altitude=Math.abs(hDiff)>28?(hDiff<0?'Dive ':'Climb ')+Math.round(Math.abs(hDiff))+' m':'';
 const dir=[align,altitude].filter(Boolean).join('  ·  ');
 let call='',obj=q.title;
 if(near){
    obj=b.rest>0?'Stay with the flock':'Beat your wings!';
    call=b.rest>0?'Next wingbeat in '+b.rest.toFixed(1)+' s':bind('Space','Beat','Gather the swifts');
 }else if(b.pursuit){
    call=bind('Space','Beat','Beat when the flock shines');
    obj='Following '+q.label;
 }else{
    call=(dir?dir+'　':'')+bind('G','Follow','Follow the flock');
 }
 const icon=String(q.index+1);
 return {cap,obj,target:near?null:k,call,icon};
}
function toggleSwiftPilot(){
 if(!followSwifts())return;
 const b=paperBird.flight;
 if(b.pursuit){
   sayT=0;$('say').classList.remove('on');sayLast='';
   if(!CALM)pipChirp(.57);
 }else say('Back to free steering.',1.32);
}
function pagePip(){
 if(!returnPost.read)return '';
 const home=returnPost.companion;
 return `<div class="pipVisit"><p><b>Pip</b> ${home?'flies toward nearby lost letters and rests on your satchel.':'is resting at Pale Finch.'}</p>
   <button class="alt" data-finch="pip" aria-pressed="${home}">${home?'Let Pip rest':'Bring Pip along'}</button></div>`;
}
onReturnPost=(type,k,tip)=>{
 if(mode==='postcard')return;
 if(type==='collect'){
    const q=k.flock;
    sayT=sayGap=0;$('say').classList.remove('on');sayLast='';
    $('note').innerHTML=`<div class="row"><i class="seal" style="--wax:${q.seal}">${q.index+1}</i><b>${q.title}</b></div>
      <div class="prose">${q.words}</div>
      <small>${tip?'Wingtip catch　·　':''}${swiftCount()} of 3 flocks</small>`;
    $('note').classList.add('on');noteT=3.72;
    pipChirp();bronzeNote(192+q.index*49,.765);
    saveRun();
    return;
 }
 clearHands();resetGuidance();resetWingCamera();skyClothes();skyLook.first=true;skyLook.walkFrom=null;
 if(type==='sign'){
    secondInk.last=0;
    if(AC&&!muted)noise(.641,.086,'bandpass',2600,371,1.29);
 }
 if(type==='answered'){
    pipChirp();
    if(trip.kind==='wingbeat')say('All three flocks. Find Pip in your adventure at Pale Finch.',4.12);
    else if(!k)say('Pip will help you find lost letters on the island.',4.12);
    else say('You have the helm.',1.82);
 }
 saveRun();
};
