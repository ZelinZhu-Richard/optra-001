/* The letter can be opened over a parked ascent or the printed summit.
   Reading, turning the lantern and choosing a route never tick the island. */
let wickDesk=null;
function wickLive(){
 return wickStory(STAT,journal,unsent,crewReadRecord(store.get(CREW_BOOK_KEY)));
}
function wickInvitation(){
 const open=mode==='pause'&&folioCanRead()&&!isHeronZone();
 show('wickJournal',open);show('pauseTitle',!open);
 if(!open)return;
 const s=wickLive(),a=$('wickJournal');
 a.classList.toggle('ready',s.ready);
 a.querySelector('span').textContent=s.ready?'Home flight':'Clerk’s letter';
 a.lastElementChild.textContent='◆'.repeat(s.names.length)+'◇'.repeat(3-s.names.length);
 a.setAttribute('aria-label','Night clerk’s letter. '+s.names.length+' of 3 memories. '+(s.ready?'Ready to fly.':s.lit?'Lamp lit.':'Light the summit lamp.'));
}
function wickOpen(){
 if(wickDesk||!canUseGifts()||isHeronZone()||mode!=='end'&&!folioCanRead())return;
 const s=wickLive();
 const d=wickDesk={...s,origin:mode,browse:false,index:0,slot:0,age:0,turn:0,want:0,hand:null,flare:0};
 startSound();sfx('fold');
 switchTo('wick');
 const w=journal.wick||(journal.wick={});
 if(!w.opened){w.opened=true;saveRun();}
 d.view=wickStage(d);
 wickPage(d);wickFrame(0);
}
function wickClose(d,seek=false){
 if(!d||d!==wickDesk||mode!=='wick')return;
 wickClearStage(d.view);
 wickDesk=null;
 if(d.origin==='end'){
    if(!seek){draw(0);showEnd(true);$('wickEnd').focus({preventScroll:true});return;}
    afterDark=20;resetGuidance();switchTo('play');draw(0);pause();
 }else{
    switchTo('pause');wickInvitation();draw(0);
    if(!seek)$('wickJournal').focus({preventScroll:true});
 }
 AC?.suspend();
}
function wickBack(){
 const d=wickDesk;if(!d)return;
 if(d.browse){wickPage(d,d.slot);sfx('fold');}
 else wickClose(d);
}
function wickKey(e){
 const d=wickDesk;
 if(!d)return;
 const k=e.code;
 if(k==='Escape'||k==='KeyM'||k==='KeyP'){
    e.preventDefault();if(!e.repeat)wickBack();
 }else if(d.browse&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)){
    e.preventDefault();
    const step=k==='ArrowLeft'?-1:k==='ArrowRight'?1:k==='ArrowUp'?-6:6;
    wickMove(step,true);
 }
}
function wickFrame(dt){
 const d=wickDesk;
 if(!d)return;
 d.age+=Math.min(.083,dt);d.flare=Math.max(0,d.flare-dt*1.17);
 d.turn=CALM?d.want:damp(d.turn,d.want,6.4,dt);
 wickStageFrame(d);
}
function wickPage(d,slot=-1){
 d.browse=false;
 const w=journal.wick,sent=w.sent,lit=d.lit,n=d.names.length;
 d.want=Math.round(d.turn/TAU)*TAU;
 setText('wickDear',sent?
    'Dear Tuck,\nMy key went straight into the lock tonight. I could see the little scratches where I used to miss. I’ve left the lamp in my window for you.':
    d.ready?'Dear Tuck,\nI see your light on the summit. Fold three memories into your letter and fly it to the sorting house. Mine is the dark window.':
    lit?'Dear Tuck,\nI see your light on the summit. Could you bring a little home for me? Fold three memories from your travels into the paper.':
    'Dear Tuck,\nThe keeper left me one spark. I sent it up to you. Light the lamp on Mount Quire, then fold three memories into a lantern and bring a little back.');
 setText('wickLamp',lit?'✦  Summit lit':'◇  Light the summit');
 setText('wickNumber',n+' / 3 memories');
 $('wickTrio').innerHTML=Array.from({length:3},(_,i)=>{
    const v=wickVoice(d.names[i]);
    return `<button data-fold-slot="${i}" aria-label="${v?'Change '+v.title:'Find a memory'}">${wickSeal(v)}<span>${v?v.title:'Find a memory'}</span></button>`;
 }).join('');
 setText('wickAlbum',d.ready?'Change route':'Postmarks');
 setText('wickNext',d.ready?sent?'Fly again':'Fly the light home':lit?'Find a memory':'Mark the summit');
 show('wickWear',!!sent);
 if(sent){
    setText('wickWear',(sent.worn?'Put away':'Wear')+' the lantern  ·  Best '+sent.best+'/36');
    $('wickWear').setAttribute('aria-pressed',String(sent.worn));
 }
 $('wickClose').lastElementChild.textContent=d.origin==='end'?'Postcard':'Journal';
 show('wickPage',true);show('wickDrawer',false);
 $('wickPaper').scrollTop=0;
 const target=slot>=0?$('wickTrio').children[slot]:$('wickNext');
 if(padUI)padFocus(target);
 else (slot>=0?target:$('wickPaper')).focus({preventScroll:true});
}
function wickBrowse(d,slot,missing=false){
 const list=wickVoices,earned=d.earned;
 d.browse=true;d.slot=slot;
 let v=!missing&&wickVoice(d.names[slot]);
 if(!v)v=list.find(x=>!earned.includes(x.id))||list[0];
 setText('wickHeading',earned.length+' of '+list.length+' postmarks');
 $('wickClose').lastElementChild.textContent='Letter';
 $('wickStamps').innerHTML=list.map(a=>{
    const chosen=d.names.indexOf(a.id),got=earned.includes(a.id);
    const state=chosen>=0?'Fold '+(chosen+1):got?'Earned':'Find';
    return `<button data-wick-stamp="${a.i}" title="${a.title} · ${state}" aria-label="${a.title}. ${state}.">${wickSeal(a,got)}${chosen<0?'':'<small>'+(chosen+1)+'</small>'}</button>`;
 }).join('');
 show('wickPage',false);show('wickDrawer',true);$('wickPaper').scrollTop=0;
 wickSelect(d,v.i,true);sfx('fold');
}
function wickHint(v){
 if(v.id==='dawn'&&journal.wick?.fall){
    const f=journal.wick.fall;
    return (f.save<0?'Vesper caught the spark for you.':f.save===2?'You caught the spark on silver.':'You saved the spark.')+
       ' '+sparkLanes[+(f.side<0)]+'  ·  '+f.caught+'/6 stars.';
 }
 return '“'+v.line+'”';
}
function wickSelect(d,i,focus=false){
 const v=wickVoices[i];if(!v)return;
 const owned=d.earned.includes(v.id),chosen=d.names.indexOf(v.id);
 d.index=i;d.flare=1;
 for(const [j,b] of [...$('wickStamps').children].entries())b.setAttribute('aria-pressed',String(i===j));
 setText('wickName',v.title);setText('wickWhere',v.place);
 setText('wickStatus',chosen>=0?'Fold '+(chosen+1):owned?'Earned':'To find');
 const route=wickRouteTo(v.action);
 setText('wickNote',owned?wickHint(v):v.task);
 setText('wickChoose',!owned?route[0]:chosen===d.slot||chosen>=0&&!d.names[d.slot]?'Keep this fold':chosen>=0?'Swap with fold '+(d.slot+1):'Use in fold '+(d.slot+1));
 d.want=Math.round(d.turn/TAU)*TAU;
 if(focus)padFocus($('wickStamps').children[i]);
}
function wickMove(step,focus=false){
 const d=wickDesk;if(!d?.browse)return;
 const n=wickVoices.length;
 wickSelect(d,(d.index+step+n)%n,focus||padUI);
 sfx('pick');
}
function wickFold(d){
 const v=wickVoices[d.index];
 if(!d.earned.includes(v.id))return wickSeek(d,wickRouteTo(v.action));
 d.names=wickRefold(d,d.slot,v.id);
 if(wickNames(d.names)){
    journal.wick.picks=d.names.slice();saveRun();
 }
 d.flare=1;wickPage(d,d.slot);sfx('fold');
}
function wickRouteTo(id){
 switch(id){
    case 'mail':return ['Trace a letter',STAT.found.find(inBag)||MAIL.find(a=>!STAT.found.includes(a.id))?.id||'mail'];
    case 'grate':return ['Mark the grate',id];
    case 'duels':return ['Meet Vesper',id];
    case 'train':return ['Find the train',id];
    case 'den0':return ['Track Rust',id];
    case 'heron':return ['Find Pale Finch','wingPage'];
    case 'ravel':return ['Find the bell',id];
    case 'trials':return ['Open trials',id];
    case 'oriel':return ['Find Oriel',id];
    case 'road':return knowsRoad()&&journal.road?.shown!==false?['Mark the flower',solarNext()?.id||'sun-rose-0']:['Seek Sunstep','oriel'];
    case 'deep':return ['Go below','under'];
    case 'city':return ['Visit Bellwater',id];
    case 'party':return ['Meet the party',id];
    case 'mara':return ['Meet Mara',id];
    case 'sound':return ['Fly the Sound',id];
    case 'pleat':return ['Visit Pleat',id];
    case 'rain':return ['Track a letter',journal.rain.taken?'rain0':'rainKit'];
    case 'keeper':return ['Visit Alba',id];
    default:return ['Mark the summit','lamp'];
 }
}
function wickSeek(d,[text,id]){
 wickClose(d,true);
 if(mode!=='pause')return;
 if(['mail','duels','trials','wingPage'].includes(id)){
    openJournal(id);
    const target=id==='duels'?'[data-contest="0"]':id==='wingPage'?'[data-finch="depart"]':'button:enabled';
    const action=$(id).querySelector(target);
    if(action)padFocus(action.disabled?$('pages'):action);
 }else if(id==='party'||id==='keeper'){
    const c=openCompany();if(c&&id==='keeper')crewAlbaOpen(c);
 }else if(id==='under'&&!canGoBelow()){
    trip.focus='underprint';openJournal('atlas');
 }else if(mapGoal(id)){
    trip.focus=id;hourDesk.guide=id===noonDial.id;resetGuidance();saveRun();
    const dest=mapGoal(id);resume();
    say((id==='lamp'?'Summit lamp':dest.title||text)+'  ·  On your compass',3.6);
 }else if(['city','mara','sound','pleat','under'].includes(id)){
    folioVisit(id,text);
 }else openJournal('atlas');
}
$('wickJournal').onclick=$('wickEnd').onclick=wickOpen;
$('wickClose').onclick=$('wickLetter').onclick=wickBack;
$('wickTrio').onclick=e=>{
 const el=e.target.closest('[data-fold-slot]'),d=wickDesk;
 if(el&&d){
    const n=Number(el.dataset.foldSlot);
    wickBrowse(d,Math.min(n,d.names.length),n>=d.names.length);
 }
};
$('wickAlbum').onclick=()=>{const d=wickDesk;wickBrowse(d,Math.min(2,d.names.length),d.names.length<3);};
$('wickNext').onclick=()=>{
 const d=wickDesk;
 if(d.ready)wickStartDelivery(d);
 else if(!d.lit)wickSeek(d,wickRouteTo('lamp'));
 else wickBrowse(d,d.names.length,true);
};
$('wickWear').onclick=()=>{
 const d=wickDesk,sent=journal.wick.sent;
 sent.worn=!sent.worn;saveRun();sfx('pick');wickPage(d);padFocus($('wickWear'));
};
$('wickPrev').onclick=()=>wickMove(-1);
$('wickForward').onclick=()=>wickMove(1);
$('wickChoose').onclick=()=>wickFold(wickDesk);
$('wickStamps').onclick=e=>{
 const el=e.target.closest('[data-wick-stamp]');
 if(el){wickSelect(wickDesk,Number(el.dataset.wickStamp));sfx('pick');}
};
{
 const glass=$('wickWindow');
 glass.onpointerdown=e=>{
    const d=wickDesk;if(!e.isPrimary||!d)return;
    d.hand={x:e.clientX,start:d.want};
    glass.setPointerCapture(e.pointerId);
 };
 glass.onpointermove=e=>{
    const d=wickDesk;if(!d?.hand||!e.isPrimary)return;
    d.want=d.hand.start+(e.clientX-d.hand.x)*4.85/Math.max(220,glass.clientWidth);
 };
 glass.onlostpointercapture=()=>{if(wickDesk)wickDesk.hand=null;};
}
