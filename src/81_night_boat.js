/* A request for passage leaves the hawk, the kite and the quill in
   place. On the water the route borrows the heron’s map and berth. */
let ferryPin=null;
function ferryOffer(bind,fish){
 if(!journal.wick?.wake?.show)return;
 const pin=ferryPin===journal&&trip.focus==='court0';
 if(!ferryReady()){
    if(!pin||!canUseGifts()||!northFree()||P.state!=='ground'||P.carry||P.match||P.on||
       P.tired||P.stun||P.burning||activeDelivery()||atLineStop()||readyGrate()||pickupTarget()||
       distanceTo(P,guardiansHome[0])>22)return;
    return {target:guardiansHome[0],icon:'☾',cap:'The Night Boat',obj:'Passage to Pale Finch',call:'Walk to Vesper’s post'};
 }
 if(!pin&&trip.focus==='silk0')return;
 const kite=fish?.key===0;
 const call=(padUI?'<kbd>RT + LB</kbd> ':bind('R','Boat',''))+(kite?'Blackfin':'Ride Blackfin')+
    (kite?' &nbsp; '+bind('X','Cast','Kite'):'')+' &nbsp; '+bind('E','Duel',kite&&(!touchHints()||padUI)?'Duel':'Again');
 return {target:null,cap:'The Night Boat',obj:'Passage to Pale Finch',call,icon:'☾'};
}
function ferryTicket(){
 const w=journal.wick?.wake;
 if(!w?.show||!hasGift('kite')||starBlocked()||passage||isHeronZone()||onSilkLine())return '';
 const count=starCount(w.lamps||0),stars=starCount(w.stars||0);
 const line=stars===3?'Three golden lights over Sable':count===3?'Sable lit  ·  '+stars+' of 3 gold':count+' of 3 lights for Sable';
 return `<button class="wakePass starCall" data-hawk-post data-night-boat>
   <svg viewBox="0 0 70 62" aria-hidden="true">
     <circle fill="#19354a" cx="33" cy="31" r="28"/>
     <path fill="#ffd25b" d="M10 41 22 28 41 31 58 15 55 34 38 45 21 41 14 52Z"/>
     <path fill="#41afab" d="M3 35 22 31 34 38 60 23 67 40 51 35 35 47 21 38 8 43Z"/>
     <path fill="#fff4b2" d="M29 6 32 16 40 18 32 21 29 28 26 21 18 18 26 16Z"/>
   </svg>
   <span><small>${line}</small><b>The Night Boat</b><span>Mark Vesper’s post  ·  Ride Blackfin to Pale Finch</span></span>
   <svg><use href="#iArrow"/></svg>
 </button>`;
}
function ferryHint(q,pad,touch){
 const say=(text,mode='')=>({text,mode});
 const run=touch?'Drag up':pad?'Stick up':'W',jump=touch?'Jump':pad?'A':'Space',bell=touch?'Bell':pad?'Y':'E';
 if(q.phase==='arrival')return say(q.tick<246?'Blackfin heard you':run+'   Run along her back');
 if(q.phase==='sky'){
    if(q.helm<277)return say(q.lit===7?'Three lights for Sable':'Over Sable',q.lit===7?'won':'');
    if(sableInvite(q))return say(touch?'Visit Sable':bell+'   Visit Sable   ·   '+jump+'   Beat','jump');
    if(q.helm<862)return say(touch?'Beat your wings':jump+'   Beat your wings');
    return say('Pale Finch');
 }
 const i=ferryGaps.findIndex(g=>g>q.s-.974);
 if(q.reel)return say(q.misses[q.gap]>1?'Run. I’ll lift you.':'I’ve got you!');
 if(ferryNear(q))return say(touch?'Ring the bell':bell+'   Ring the bell','jump');
 if(q.flash&&(q.notice==='star'||q.notice==='lamp'))return say(q.notice==='lamp'?'Lantern lit':q.gold===7?'Three golden lights!':'Golden light!','won');
 if(q.flash&&q.notice==='help')return say('Up we go!','won');
 if(i<0)return say(run+'   To the bell');
 if(q.air)return say(q.lane<ferryReach[i]-.75?'Lean right':q.lane>ferryReach[i]+.75?'Lean left':'Catch the light');
 const d=ferryGaps[i]-q.s;
 if(d<=4.32&&q.along>1.22)return say(touch?'Jump now':jump+'    Jump now','jump');
 if(q.misses[i]>=2)return say(run+'   I’ll lift you');
 if(q.s<1.81||q.along<.91)return say(run+'   Run to the gold');
 return say(touch?'Jump on gold':jump+'    Jump on gold');
}
const ferryLetter=['I’ll','wait','till','you','come','home.'];
function ferryGuide(q){
 document.body.classList.add('ferryBack');
 if(q.isle)return sableGuide(q);
 const page=$('northPage'),lead=$('starLead'),row=$('northLetters');
 const touch=touchHints()&&!padUI,w=ferryHint(q,padUI,touch),near=q.phase==='deck'&&ferryNear(q);
 if(lead.dataset.cue!==w.mode)lead.dataset.cue=w.mode;
 setText('starWord',w.text);
 setText('starBail',touch?'':key('Q','Land')+'   Land at Pale Finch');
 const end=q.phase==='sky'&&q.helm>923;
 if(touchUI){
    show('pGrab',near||sableInvite(q));show('pDrop',true);
    show('pJump',q.phase==='deck'||q.phase==='sky'&&q.helm<902);
    setText('pJump',q.phase==='sky'?'Beat':'Jump');
    setText('pGrab',sableInvite(q)?'Isle':'Bell');setText('pDrop','Land');
    $('pJump').dataset.starCue=!near&&w.mode==='jump'?'gold':'';
    $('pGrab').dataset.starCue=near||sableInvite(q)?'gold':'';
 }
 lead.hidden=end;
 const keyNow=['boat',q.phase,q.lit,q.gold,end].join('.');
 if(page.dataset.words===keyNow)return;
 page.dataset.words=keyNow;
 row.hidden=q.phase==='arrival'||end;
 const line=q.phase==='arrival'?'The Night Boat':end?'Pale Finch':
    q.phase==='sky'&&q.lit===7?'A letter for Sable':q.phase==='sky'?'Across the strait':'';
 setText('northLine',line);
 const s=[];
 for(let i=0;i<6;i++){
    const slot=row.children[i],bit=1<<(i>>1);
    slot.textContent=(q.lit&bit)?ferryLetter[i]:i%2?'·':'✦';
    slot.className=q.gold&bit?'shining':q.lit&bit?'inked':'';
    if(q.lit&bit)s.push(ferryLetter[i]);
 }
 row.setAttribute('aria-label',s.length/2+' of 3 lights. '+s.join(' '));
}
function ferryChart(q){
 if(q.isle)return sableChart(q);
 $('wingPlan').setAttribute('aria-label','Pale Finch and its folded heron');
 drawFinchPlan();
 const count=ferryGaps.filter((_,i)=>q.lit&(1<<i)).length;
 $('wingLetter').innerHTML=`<div class="cap">The Night Boat   ·   ${count} of 3 lights</div>
 <h3>Passage for one</h3>
 <p>${q.phase==='sky'?'The bell has rung. Steer left and right. Tap <b>'+key('Space','Beat')+'</b> to catch the wind.':
    'Run forward and jump from the gold stripes with <b>'+key('Space','Jump')+'</b>. Steer into each light for gold. At the bow, ring the bell with <b>'+key('E','Bell')+'</b> to post the letter.'}</p>
 ${sableInvite(q)?'<p>Press <b>'+key('E','Isle')+'</b> to drop into Sable and hear a reply. Or visit from Duels later.</p>':''}
 <p>Fly back from Pale Finch to return to Vesper’s post. ${q.phase==='sky'?'Your lights are on their way to Sable.':'Landing early leaves the lights aboard.'}</p>
 <button class="go" data-finch="touchdown">Land at Pale Finch <svg><use href="#iArrow"/></svg></button>`;
}
function ferrySound(event,q){
 hillVoices(()=>{
    if(event==='start'||event==='bell'||event==='land'){
       const bell=event==='bell';
       bronzeNote(bell?103.826:155.563,bell?.89:.493);
       if(bell)bronzeNote(q.lit===7?311.126:207.652,.487,.117);
       noise(1.904,.075,'bandpass',bell?281:778,bell?1425:187,.813);
    }else if(event==='board'||event==='feet'){
       noise(.129,.104,'lowpass',621,184,.532);
       tine(124,.027,.003,.143);
    }else if(event==='jump'||event==='help'||event==='flap'){
       noise(.496,.067,'bandpass',287,1544,.736);
    }else if(event==='catch'){
       replyCallVoice(false,true);noise(.638,.116,'bandpass',1372,227,.723);
    }else if(event==='lamp'||event==='star'){
       const top=event==='star';
       tine(scaleFor()(6+q.last+(top?3:0)),top?.062:.047,.007,.65);
       if(top)replyCallVoice(q.last!==1,false);
    }
 });
}
onFerry=(event,q)=>{
 if(event==='start'){
    ferryPin=null;otherStartCamera(q);clearHands();afterDark=0;saveRun();
 }else if(event==='bell')saveRun();
 else if(event==='land'){
    if(otherDressed)otherPutAway();
    resetWingCamera();resetGuidance();moveCamera(1);saveRun();
    say(unsent.solved?'Pale Finch  ·  Beat the Wings':'Pale Finch  ·  Gather the three seals.',2.73);
 }
 ferrySound(event,q);
};
