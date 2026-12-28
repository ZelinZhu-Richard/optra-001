/* The nearest seal is an invitation, not an order. Drawing a different
   wing into a fold changes the destination while leaving the map pin alone. */
function pageView(h,bind){
 if(airborneShoal)return aerialGuide(paperBird.flight,bind);
 const n=countSeals(h.mask),q=wingLetter(h.intent),foot=stoodOnSheet();
 const p=foot?.p,b=byFold(),active=q&&crease[q.key],face=p&&wingLetter(p.sector);
 const pad=q&&featherSpot(q),here=pad&&distanceTo(pad,P)<4.13;
 const top=q&&floatingLetter(q),bell=active?.target||P.state==='glide'||P.y>24&&P.state==='air';
 const point=q?(bell?top:pad):heartSpot();
 const touch=b?b.name==='tail'?b.target?'Fold':'Open':b.target?'Lower':'Raise':'Grab';
 let target=point,call='',cap='The Unsent  ·  '+n+' / 3',obj=q?.task||'Return to the heart';
 const jump=(line)=>bind('Space',P.state==='air'?'Open':'Jump',line);
 const callBack=()=>bind('Q','Recall',h.recall==='heart'?'Return to the centre':'Return to the last mark');
 if(h.solved){obj='The heron remembers';}
 if(h.hoist>0){obj='A complete letter';target=null;}
 else if(h.bank>0){call='';target=null;}
 else if(P.fade>0||P.y<1){call='';target=null;}
 else if(P.state==='climb'){
    call=b?bind('E',touch,'Turn the fold under your hands'):bind('W','Move','Climb the fold');
 }else if(P.state==='glide'){
    call=active===crease.neck?'Fly through the blue light':bind('W A S D','Move','Steer to the light');
    if(!q||P.y<9)call=callBack();
 }else if(P.state==='air'){
    call=jump('Open your letter');
    if(active===crease.starboard&&h.recall==='starboard'){
       if(P.vy>0&&active.target)call='Rise with the wing';
       else if(P.vy<0&&P.y<56)call=callBack();
    }else if(P.y<9)call=callBack();
 }else if((!p&&b===crease.tail||p?.name==='pier'||p?.name==='heel'||p?.name==='fan')&&crease.tail.value<.88){
    target=midSheet(paperBird.byName.heel,.82);
    obj='Open the first fold';call=crease.tail.target?'Follow the ivory path':bind('E','Open','Flatten the bridge');
 }else if(!p&&P.state==='ground'){
    call=bind('W A S D','Move','Step onto the ivory path');target=midSheet(paperBird.byName.pier,.45);
 }else if(!q){
    call=h.recall==='heart'?bind('M','Map','Fly the heron again'):callBack();
 }else if(face&&sealedWing(face)){
    call=b?.target?bind('Q','Recall','Recall to the centre or glide across'):bind('G','Look','Face the next seal');
 }else if(active===crease.starboard&&b===active&&active.target&&here&&active.t<1){
    call=active.t<.415?'Hold still. Get ready to jump.':active.t<.88?jump('Jump now!'):jump('Jump for the seal');
    target=null;
 }else if(here&&active===b&&!active.target){
    obj=q.name;target=null;call=bind('E',touch,face===wingLetters[2]?'Raise the beak':'Raise this wing');
 }else if(active.target&&q===wingLetters[2]&&p?.sector==='neck'){
    call=p.name==='bill'?jump('Jump, then glide'):p.name==='crown'?
       active.t<.94?'Ride up to the lantern':'Run onto the beak':
       bind('E',touch,'Lower the head and find the round mark');
 }else if(active.target&&q===wingLetters[0]&&p?.sector==='port'){
    call=here?'Ride the wing to the lantern':'Walk to the round mark';
 }else if(active.target&&q===wingLetters[1]&&b===active){
    call=here?bind('E','Lower','Lower the wing to try again'):h.recall===q.key?callBack():bind('E','Lower','Lower the wing first');
 }else if(active.target&&b===active){
    call=bind('E','Lower','Lower the fold and find the seal');
 }else if(q&&p?.name==='breast'){
    const angle=Math.abs(angDiff(Math.atan2(P.x-point.x,P.z-point.z),CAM.yaw));
    call=angle>.31?bind('G','Look','Face the '+(q===wingLetters[2]?'crown':q.name.toLowerCase())):bind('W','Move','Follow the ivory path');
 }else if(q&&p&&p.sector===q.key)call='Stand on the round bird mark';
 else {call='Follow the ivory path to the centre';target=heartSpot();}
 if(b&&P.state==='ground'&&P.stun>0)call='Catch your breath';
 if(P.match>0||P.carry)call=bind('F','Throw','Free your hands to turn the paper');
 return {target,call,cap,obj,icon:bell?'✧':'◇',touch};
}
function resetWingCamera(){
 clearHands();CAM.tx=P.x;CAM.ty=P.y+1.46;CAM.tz=P.z;
 CAM.yaw=IN.cam=P.yaw;CAM.pitch=-.231;CAM.idle=1;CAM.dist=7.81;
 CAM.bearing=null;CAM.flyleaf=0;
 wingLens.wide=wingLens.arc=wingLens.follow=wingLens.high=0;
}
onCrease=b=>{
 unsent.side=b.name;
 if(b.name!=='tail'&&!sealedWing(wingLetter(b.name)))unsent.intent=b.name;
 sayT=sayGap=0;$('say').classList.remove('on');sayLast='';
 if(AC&&!muted&&AC.state==='running'){
    const f=b.target?85:161;
    noise(1.23,.093,'lowpass',592,189,1.19);
    tone(f,b.target?139:72,.72,.054,'sine',0,.74);
    for(let i=0;i<3;i++)noise(.44,.066,'bandpass',1380,401,1.23,i*.113);
 }
};
onWingEvent=(k,q)=>{
 if(mode==='postcard'){if(k==='stroke'&&!cardDesk.seeking)goWingEvent(k);return;}
 if(k==='letter'){
    const n=countSeals(unsent.mask);
    if(CAM.bearing)CAM.bearing=null;
    $('note').innerHTML=`<div class="row"><i class="seal" style="--wax:${q.color}">${q.symbol}</i><b>${q.name}</b></div><div class="prose">${q.words}</div><small>${n} of 3 seals</small>`;
    $('note').classList.add('on');noteT=4.84;
    sfx('letter');bronzeNote(150+n*52,.73);
    const a=floatingLetter(q);
    puff(a.x,a.y,a.z,CALM?8:30,'star');
    puff(P.x,P.y+1,P.z,CALM?6:23,'scrap');
    saveRun();
 }else if(k==='return'){
    resetWingCamera();sfx('open');puff(P.x,P.y+1,P.z,CALM?5:18,'star');
 }else if(k==='enter'){
    say('Three seals are caught in the paper.',3.3);
 }else goWingEvent(k);
};
function aerialGuide(b,bind){
 if(b.relay)return wingRelayGuide(b.relay,bind);
 if(trip.kind==='wingbeat'&&!b.walk&&!b.beats&&b.age-riseSpan<12){
    return {target:null,call:bind('Space','Beat','Beat both wings'),cap:'Pale Finch  ·  Free flight',obj:'Beat the wings',icon:''};
 }
 const post=swiftGuide(b,bind);
 if(canWingRelay(b)&&b.beats&&!b.pursuit&&!b.notice&&b.age-riseSpan<20&&
    (!post||!nearestSwift(b))&&b.rest<1.8&&returnPost.mask!==7){
    return {cap:'Pale Finch　·　Optional',obj:'Wing to Wing',icon:'',target:null,
       call:bind('R','Leap','Leap from the heron')};
 }
 if(post)return post;
 let call='',cap='The Unsent',obj='';
 if(b.age>=riseSpan){
   if(b.walk){
     cap='The Unsent  ·  On foot';
     obj='Along the wings';
     call=bind('Q','Helm','Take the helm');
   }else{
     cap=Math.round(b.y)+' m   ·   '+Math.round(b.speed)+' m/s';
     obj=b.avoid>.48?'Turning inland':b.rising?'Rising over the ridge':'The Unsent';
     const beat=b.rest>0?'Lift in '+b.rest.toFixed(1)+' s':'Wingbeat';
     const t=b.age-riseSpan;
     if(t<8&&!b.beats)call=bind('Space','Beat','Beat both wings');
     else if(t<15)call=bind('E','Walk','Walk along the wings');
     else if(t<23)call=bind('V','Pause','Try photo mode');
     else if(b.rest>0)call=beat;
     else call=touchHints()?'':bind('Space','Beat',beat)+'　'+bind('E','Walk','Walk')+'　'+bind('Q','Land','Land');
   }
 }
 return {target:null,call,cap,obj,icon:'',touch:b.walk?'Helm':'Walk'};
}
function wingPads(){
 const b=paperBird.flight;
 if(b.relay){wingRelayPads(b.relay);return;}
 show('pGift',canWingRelay(b));
 if(canWingRelay(b)){setText('pGift','Leap');$('pGift').disabled=false;}
 show('pUse',!!swiftTarget(b));show('pRun',!!b.walk);
 setText('pUse',b.pursuit?'Steer':'Follow');
 show('pDrop',!b.walk);show('pGrab',true);show('pJump',true);
 setText('pGrab',canReply()?'Read':b.walk?'Helm':'Walk');setText('pDrop','Land');
 setText('pJump',b.walk?P.state==='glide'?'Shut':P.state==='air'?'Open':'Jump':b.rest>.03?b.rest.toFixed(1):'Beat');
}
