/* The Red Wake. Keep the duel beside the departure option. The
   landing is on the original beach, in reach of Vesper's post. */
let redDressed=false;
function redOffer(bind){
 if(!canUseGifts()||!redKnown(journal,STAT))return;
 const cap='The Red Wake',icon='★';
 if(redReady()){
    const tap=touchHints()&&!padUI;
    const call=bind('J','Ride',tap?'To Vesper':'Ride to Vesper')+' &nbsp; '+bind('E','Duel','Rematch');
    return {cap,obj:'Carmine’s star',call,icon,target:null};
 }
 if(!northCleared()||!journal.wick.red||!northFree()||P.state!=='ground'||P.stun||P.on||
    P.fade||P.carry||P.match||P.burning||pickupTarget()||activeDelivery()||nearWild()||
    streetTalker()||horiz(P,guardiansHome[1])>18||journal.wick.north||
    !['court1','court2','lamp','none'].includes(trip.focus))return;
 const hint=nearestGuardian()===1?' &nbsp; '+bind('E','Duel','Rematch'):'';
 return {cap:'The Back Pages',obj:'Follow '+northName(),icon:'☾',target:lanternLaunch,
    call:'To the rising lanterns'+hint};
}
function redCommand(q){
 const m=q.marks[q.next];
 return m?.hit&&!m.wing&&q.tick>=m.hit&&q.tick-m.hit<=redLast?'cast':'slash';
}
function redPrompt(q){
 const n=q.tick,i=q.next,m=q.marks[i];
 if(!m)return {word:n<1564?starCount(q.lit)+' of 3 birds free':'Vesper is waiting'};
 if(n<333)return {word:n<139?'Bring the star to Vesper':padUI?'Left stick   ·   Carve':touchHints()?'Steer with the stick':'A   D   ·   Carve'};
 const left=m.at-n,age=n-m.hit;
 const touch=touchHints()&&!padUI;
 const press=k=>touch?'':key(k,'')+'   ·   ';
 if(m.wing){
    if(n<m.free)return {word:northName()+' is coming'};
    return {word:q.gold&1<<i?'Perfect return':'Bird freed',cue:q.gold&1<<i?'gold':'cut'};
 }
 if(!m.cut&&left< -redLate)return {word:left< -108?'Meet the next strike':'Slipped past'};
 if(!m.cut){
    const grade=redDeflect(left);
    return {word:press('J')+(grade===2?'Deflect now':'Deflect on silver'),cue:grade===2?'silver':'',
       time:left<=151?(151-left)/163:null};
 }
 if(age<0)return {word:'Blade ready'};
 if(age>redLast)return {word:i===2?'The star is safe':'Watch the next bird'};
 const gold=redAnswer(age)===2;
 return {word:press('X')+(gold?'Wing now':'Wing on gold'),cue:gold?'gold':'',time:age/redLast,wing:true};
}
function redUndress(){
 redDressed=false;
 document.body.classList.remove('redBack','starBack');
 show('starLead',false);show('starWrit',false);
 $('starThread').classList.remove('answering');
 delete $('starLead').dataset.cue;
 delete $('pGrab').dataset.starCue;
}
function redGuide(q){
 if(!redDressed){
    redDressed=true;document.body.classList.add('starBack','redBack');
    resetGuidance();hideWildHud();wickPutAway();markerPoint=null;
    show('starWrit',true);show('starLead',true);
    $('pGrab').classList.remove('takeHawk');
 }
 prevRegion=niceRegion();
 const n=q.tick,{word,cue='',time,wing}=redPrompt(q);
 if(touchUI){
    show('pGrab',true);show('pJump',true);
    setText('pJump','Glide');setText('pGrab',redCommand(q)==='cast'?'Wing':'Deflect');
 }
 const bar=$('starCount'),box=$('starThread');
 const label=starCount(q.lit)+' of 3 birds free';
 if(bar.getAttribute('aria-label')!==label)bar.setAttribute('aria-label',label);
 for(let j=0;j<3;j++){
    const slot=bar.children[j],bit=1<<j;
    const kind=q.gold&bit?'pure':q.lit&bit?'free':j===q.next?'target':j<q.next?'lost':'';
    if(slot.className!==kind)slot.className=kind;
 }
 const lead=$('starLead');
 if(lead.dataset.cue!==cue)lead.dataset.cue=cue;
 if($('pGrab').dataset.starCue!==cue)$('pGrab').dataset.starCue=cue;
 setText('starVerse',n<246?'The Red Wake':n>1513&&n<1658?'Flyleaf Beach':'');
 setText('starWord',word);
 setText('starBail',touchHints()&&!padUI?'':key('Space','Glide')+'   Glide away');
 box.hidden=time==null||CALM;
 if(!box.hidden){
    box.style.setProperty('--hawk',time*100+'%');
    box.classList.toggle('answering',!!wing);
 }
}
