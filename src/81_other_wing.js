/* The last three seconds of First Class. Only an explicit press on
   an invitation can leave the climb. Keep the Rookery's upstroke,
   silk, barrelling, trains and a journal pin ahead of the invitation. */
let otherShown=null,otherDressed=false;
const otherWords=['I','left','room','for','your','wing.'];
function otherOffer(q){
 const w=wingmateOf(q);
 if(!w||!q?.end||!otherCan(w)||CALM||wingGlass.active)return null;
 return w;
}
function otherCast(){
 if(unsent.crossing){
    if(unsent.crossing.boat&&IN.grab)unsent.crossing.ring=true;
    IN.grab=0;return;
 }
 if(IN.grab&&!IN.jump&&!IN.use&&!IN.cast&&!IN.drop&&!IN.roll&&!IN.gust&&!IN.slash&&
    otherShown&&otherShown===otherOffer(trip.classRun))otherJoin(otherShown);
}
function otherHint(q,pad,touch){
 const say=(text,mode='')=>({text,mode});
 const beat=touch?'':pad?'A    ':'Space    ';
 const left=q.paint[0]<q.paint[1]||q.paint[0]===q.paint[1]&&q.side>0;
 const lean=touch?(left?'Drag left':'Drag right'):pad?(left?'Stick left':'Stick right'):(left?'A   Left':'D   Right');
 const n=q.tick,delta=n+1-otherBeat(q.next);
 if(q.flash>0){
    if(!q.grade)return say('Wait for silver');
    if(q.grade===2){
       if(q.gold===63&&q.paint[0]===3)return say('Golden flock!','won');
       const d=+(q.marks[q.next-1].side>0);
       return say((d?'Red wing':'Jade wing')+'   '+Math.min(3,q.paint[d])+' / 3','won');
    }
    return say(q.marks[q.next-1].time>otherBeat(q.next-1)?'A little late':'A little early');
 }
 if(q.next===6)return say('Pale Finch');
 if(n<140)return say('Fly with the swallows');
 if(n-q.stroke<86)return say('Wings rising');
 if(delta>=-27&&delta<=36)return say(beat+'Beat now','jump');
 if(delta>36)return say(beat+'Beat');
 if(q.next>0&&delta< -101)return say(lean+(left?'  ·  Jade wing':'  ·  Red wing'));
 return say(beat+'Beat on silver');
}
function otherGuide(q){
 const page=$('northPage'),lead=$('starLead'),row=$('northLetters');
 if(!otherDressed){
    otherDressed=true;
    document.body.classList.add('otherBack','stairBack','northBack','starBack');
    show('northPage',true);show('starLead',true);
    $('starThread').hidden=true;
    for(const id of ['region','say','note'])$(id).classList.remove('on');
    show('marker',false);hideWildHud();wickPutAway();
    sayT=regionClock=regionTime=0;sayLast='';markerPoint=null;
    $('pGrab').classList.remove('slingOffer','takeHawk');
 }
 prevRegion=niceRegion();
 if(q.boat)return ferryGuide(q);
 const touch=touchHints()&&!padUI,word=otherHint(q,padUI,touch);
 if(lead.dataset.cue!==word.mode)lead.dataset.cue=word.mode;
 setText('starWord',word.text);
 setText('starBail',touch?'':key('Q','Land')+'   Land now');
 if(touchUI){
    show('pGrab',false);show('pJump',q.next<6);show('pDrop',true);
    setText('pJump','Beat');setText('pDrop','Land');
    $('pJump').dataset.starCue=word.mode==='jump'?'gold':'';
 }
 const intro=q.tick<199,end=q.tick>=1914;
 const behind=otherBeat(q.next)-q.tick;
 const beat=q.next<6&&behind<146&&behind> -36;
 lead.classList.toggle('otherWait',beat);
 if(beat)lead.style.setProperty('--wing',sat(1-(behind+27)/162).toFixed(3));
 lead.hidden=end;
 const keyNow=['flight',q.next,q.lit,q.gold,intro,end].join('.');
 if(page.dataset.words===keyNow)return;
 page.dataset.words=keyNow;row.hidden=intro||end;
 setText('northLine',intro?'The Other Wing':end?'“I left room for your wing.”':'');
 const read=[];
 for(let i=0;i<6;i++){
    const m=q.marks[i],slot=row.children[i];
    slot.textContent=m?.grade?otherWords[i]:'✦';
    slot.className=m?.grade?(m.grade===2?'shining echoed':'inked')+(m.side<0?' left':' right'):i===q.next?'now':m?'missed':'';
    if(m?.grade)read.push(otherWords[i]);
 }
 row.setAttribute('aria-label',read.length+' of 6 strokes. '+read.join(' '));
}
function otherPutAway(){
 otherDressed=false;
 document.body.classList.remove('otherBack','ferryBack','sableBack');
 $('northLetters').setAttribute('aria-label','The dragon’s six words');
 $('starLead').classList.remove('otherWait');
 $('starLead').style.removeProperty('--wing');
 $('northPage').dataset.words='';
 stairPutAway();
}
function otherChart(q){
 if(q.boat)return ferryChart(q);
 const count=q.marks.filter(m=>m.grade).length;
 $('wingPlan').setAttribute('aria-label','The folded heron at Pale Finch');
 drawFinchPlan();
 $('wingLetter').innerHTML=`<div class="cap">The Other Wing   ·   ${count} of 6 beats</div>
 <h3>Over the southern strait</h3>
 <p>Lean left or right to choose a wing. Press <b>${key('Space','Beat')}</b> on silver to draw a word in the air.</p>
 <p>At Pale Finch, find three lanterns on a folded bird. Your saved journey begins on its pier. Fly back to return to Flyleaf Beach.</p>
 <button class="go" data-finch="touchdown">Land at Pale Finch <svg><use href="#iArrow"/></svg></button>`;
}
function otherVoice(event,q){
 hillVoices(()=>{
    if(event==='start'||event==='land'){
       noise(1.19,.072,'bandpass',event==='start'?216:1628,event==='start'?1529:444,.74);
       if(event==='start')replyCallVoice(q.side<0,true);
       else bronzeNote(q.lit===63?177:132,.665);
    }else if(event==='silver'){
       tine(scaleFor()(8+q.next),.041,.002,.474);
       noise(.162,.047,'bandpass',1881,3981,1.612);
    }else if(event==='beat'){
       const perfect=q.grade===2;
       noise(perfect?.791:.421,perfect?.124:.068,'bandpass',1416,106,1.027);
       if(q.grade){
          tine(scaleFor()(7+q.next),perfect?.072:.042,.026,.756);
          if(perfect)replyCallVoice(q.side<0,false);
       }
    }
 });
}
onOtherWing=(event,q)=>{
 if(event==='start'){
    otherStartCamera(q);clearHands();afterDark=0;
    saveRun();
 }else if(event==='land'){
    if(otherDressed)otherPutAway();
    resetWingCamera();resetGuidance();
    moveCamera(1);saveRun();
    say(unsent.solved?'Pale Finch  ·  You can fly again.':'Pale Finch  ·  Gather the three seals.',2.73);
 }
 otherVoice(event,q);
};
