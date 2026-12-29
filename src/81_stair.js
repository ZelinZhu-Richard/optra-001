/* The climb always leaves the rematch and loose paper alone. */
let stairDressed=false;
function stairWordAt(bind){
 if(!canUseGifts()||!stairKnown(journal)||!northFree()||P.state!=='ground'||
    P.on||P.carry||P.burning||P.match||P.fade||P.tired||P.stun>0||
    nearestGuardian()>=0||activeDelivery()||nearWild()||streetTalker())return;
 const cap='The Dragon Stair',icon='☾';
 if(stairReady())return {target:null,cap,icon,obj:'Run to the lamp',call:bind('E','Climb','Step onto the tail')};
 const paper=pickupTarget();
 if(horiz(P,stairTail)>19.6||paper&&!stairStepOn(P))return;
 if(paper)return {target:stairRim(paper),cap,icon,obj:'Step around the paper',call:bind('E','Grab','Pick up')};
 return {target:{...stairTail,y:groundAt(stairTail.x,stairTail.z)},cap,icon,obj:'Climb with Palimpsest',call:'Walk to the gold scale'};
}
function stairHint(q,pad,touch){
 const g=stairCrack(q),jump=stairSpringAt(q,g),cut=stairWindow(q,g);
 const run=pad?'Left stick up':touch?'Drag up':'W';
 const say=(text,mode='')=>({text,mode});
 if(q.slip)return say(q.slip<139?northName()+' caught you':q.tries===2?'A bridge unfolds':'Try the bright edge');
 if(q.tick<stairMount)return say('Run along my back');
 if(q.flash>61)return say(q.gold&(q.lit&(1<<q.next)?1<<q.next:(1<<q.next)>>1)?'Perfect catch':'Light caught','won');
 if(cut)return say((touch?'':pad?'Y   ':'E   ')+(cut===2?'Now!':'Catch the light'),cut===2?'gold':'cut');
 if(!g)return say(run+'   ·   To the lamp');
 if(jump)return say((touch?'':pad?'A   ':'Space   ')+'Jump','jump');
 if(q.lift){
    if(q.lit&(1<<q.next))return say('Light caught');
    if(Math.abs(g.gap)>2.1&&g.left>-.5)return say(g.gap<0?'Reach left':'Reach right');
    if(g.left>2)return say('Quill ready');
 }
 if(g.bridge)return say(run+'   ·   Cross the bridge');
 if(Math.abs(g.gap)>1.21&&g.left<29.4&&g.left>8.8)return say(g.gap<0?(pad||touch?'Move left':'A   Move left'):(pad||touch?'Move right':'D   Move right'));
 if(q.speed<.55||q.s<12)return say(run+'   ·   Run');
 if(g.left<24)return say('Jump from the arrows');
 if(!q.next)return say('Catch the light in midair');
 return say('Follow the spine');
}
function stairGuide(q){
 if(!stairDressed){
    stairDressed=true;
    document.body.classList.add('stairBack','northBack','starBack');
    show('northPage',true);show('starLead',true);
    $('starThread').hidden=true;
 }
 prevRegion=niceRegion();
 const touch=touchHints()&&!padUI,word=stairHint(q,padUI,touch);
 const lead=$('starLead'),label=$('northPage');
 if(lead.dataset.cue!==word.mode)lead.dataset.cue=word.mode;
 setText('starWord',word.text);
 setText('starBail',touch?'':key('Q','Glide')+'   Glide away');
 if(touchUI){
    $('pGrab').classList.remove('takeHawk','slingOffer');
    for(const [k,txt,cue] of [['pJump','Jump',word.mode==='jump'?'gold':''],['pGrab','Catch',word.mode],['pDrop','Glide','']]){
       show(k,true);setText(k,txt);
       if($(k).dataset.starCue!==cue)$(k).dataset.starCue=cue;
    }
 }
 const start=q.tick<328;
 const keyNow=['stair',q.next,q.lit,q.gold,start].join('.');
 if(label.dataset.words===keyNow)return;
 label.dataset.words=keyNow;
 const row=$('northLetters');
 const final=q.next===6;
 row.hidden=start||final;
 setText('northLine',start?'The Dragon Stair':final?'I’ll leave a light on.':'');
 for(let j=0;j<6;j++){
    const bit=1<<j,slot=row.children[j];
    slot.textContent=northWords[j];
    slot.className=q.lit&bit?(q.gold&bit?'shining echoed':'inked'):q.next===j?'now':j<q.next?'missed':'old';
 }
 row.setAttribute('aria-label',northCount(q.lit)+' of 6 lights caught');
}
function stairPutAway(){
 stairDressed=false;
 document.body.classList.remove('stairBack','northBack','starBack');
 show('starLead',false);show('northPage',false);
 for(const k of ['pJump','pGrab','pDrop'])delete $(k).dataset.starCue;
 setText('pDrop','Let go');
}

function stairGuidePost(){
 const near=horiz(P,stairTail)<24;
 const place=near?{...stairTail,y:groundAt(stairTail.x,stairTail.z)}:guardiansHome[2];
 trip.focus='court2';hourDesk.guide=false;resetGuidance();saveRun();
 if(P.state==='ground'&&!P.carry)lookToward(place);
 if(!near)say('The Dragon Stair starts by Palimpsest’s shrine.',3.65);
}
function stairTicket(){
 if(!canUseGifts()||!stairKnown(journal)||starBlocked()||passage||airborneShoal||onSilkLine())return '';
 const r=journal.wick.stair;
 const detail=r?'Best   ·   '+r.best+' of 6 lights   ·   '+r.clean+' clean':northName()+' waits by the gold scale';
 return `<button class="wakePass starCall stairCall" data-stair-post>
   <svg viewBox="0 0 80 68" aria-hidden="true">
    <circle cx="39" cy="34" r="31" fill="#ed8224"/>
    <circle cx="39" cy="34" r="28" fill="#0d3148"/>
    <path fill="#1e9b91" d="M39 8 17 26 37 57 66 42Z"/>
    <path fill="#78f9d9" d="m39 8 2 34-20-15Z"/>
    <path fill="#ffbb40" d="M40 59 10 47 15 38 40 49 62 28 71 33Z"/>
    <path fill="#ffeb85" d="M38 41 23 14 40 30 66 6 54 32Z"/>
    <path fill="#fff9bd" d="m39 40-8-19 8-16 8 15Z"/>
   </svg>
   <span><small>${detail}</small><b>The Dragon Stair</b><span>Find the tail by Palimpsest’s shrine</span></span>
   <svg><use href="#iArrow"/></svg>
 </button>${stairMemory()}`;
}

/* A player who lit the lamp before meeting the dragon can watch the
   answer from the book. This never calls onLamp or awards a finish. */
function stairKeepsake(){
 return !!(STAT.done&&journal.summit&&summitReturn(journal)&&canUseGifts()&&
    !starBlocked()&&!passage&&!airborneShoal&&!onSilkLine()&&!paperBird.borrowed&&
    !(pendingFestival>0)&&['ground','air','glide'].includes(P.state)&&!P.fade&&!P.carry&&!P.on);
}
function stairMemory(){
 if(!stairKeepsake())return '';
 return `<button class="stairMemory" data-stair-memory>
   <span aria-hidden="true">▶</span> Watch the dragon’s reply
 </button>`;
}
