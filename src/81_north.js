let northDressed=false;
function northName(side=northSide()){
 return side<0?'Lune':'Marble';
}
function northCleared(){
 return canUseGifts()&&northKnown(journal,STAT);
}
function northWordAt(bind){
 if(!northCleared()||P.match||P.tired||P.on||P.carry||P.fade||P.burning||P.stun>0||
    P.state!=='ground'||!northFree()||pickupTarget()||activeDelivery()||nearWild())return;
 if(nearestGuardian()===2){
    const tally=journal.wick?.north;
    if(!tally||streetTalker())return;
    if(stairKnown(journal))return {
       target:{...stairTail,y:groundAt(stairTail.x,stairTail.z)},cap:'The Dragon Stair',
       obj:'Follow the gold scale',icon:'☾',call:bind('E','Duel','Rematch Palimpsest')
    };
    return {target:null,cap:'The Last Draft',obj:'Palimpsest',icon:'☾',
       call:bind('E','Duel',hasGift('wyrm')?'Rematch':'Free the dragon')};
 }
 const d=horiz(P,lanternLaunch),ready=northReady(),name=northName();
 if(!ready&&(d>21.24||!['court1','court2','parcel','none','lamp'].includes(trip.focus)||
    streetTalker()||nearestGuardian()>=0||journal.wick?.north&&trip.focus!=='parcel'&&d>9.82))return;
 const cap='The Back Pages',icon='☾';
 if(ready)return {target:null,obj:name+' is waiting',cap,icon,call:bind('E','Ride','Fly to the dragon')};
 return {target:lanternLaunch,obj:'Follow '+name,cap,icon,call:'Walk to the rising lanterns'};
}
function northUndress(){
 northDressed=false;
 document.body.classList.remove('northBack','starBack');
 show('northPage',false);show('starLead',false);
 delete $('pGrab').dataset.starCue;
}
function northPoint(g){
 const {dx,dy}=g,touch=touchHints()&&!padUI;
 const horizontal=Math.abs(dx)>=Math.abs(dy);
 const sign=horizontal?dx:dy;
 const [button,symbol,word]=horizontal?sign<0?['A','←','Left']:['D','→','Right']:
    sign<0?['S','↓','Dive']:['W','↑','Climb'];
 return (padUI?'LS   ':touch?'':button+'   ')+symbol+'   '+word;
}
function northPrompt(q){
 const n=q.tick,g=northGate(q),m=q.marks.at(-1);
 const age=m?n-m.at:Infinity;
 const second=!!m?.grade&&age<=144&&!m.echo;
 const echo=northEcho(q);
 const swing=touchHints()&&!padUI?'':key('E','Cut')+'   ';
 const press=(str,k=0)=>({str,k,second});
 if(n<186)return press('Six words lost to the storm');
 if(n<375)return press((padUI?'LS':touchHints()?'Steer':'WASD')+'   ·   Fly into the circle');
 if(m?.grade&&age<50)return press(m.grade===2?'Perfect return':'Word saved');
 if(second)return echo?press(swing+'Ring the bell',echo):press('Follow the light');
 if(!g&&m?.echo&&n-m.ring<96)return press(m.echo===2?'Perfect echo':'Bell rung');
 if(!m?.grade&&age<88)return press(m.wide?'Steer into the circle':'Cut as the ink arrives');
 if(!g){
    if(n>=2760)return press('The Back Pages');
    return press(q.lit===63?'The letter is whole':northCount(q.lit)+' of 6 words recovered');
 }
 if(g.gap>g.r)return press(northPoint(g));
 if(q.cut>=g.at-northEarly)return press('Quill ready');
 if(!northAim(q))return press('Let the quill return');
 const w=northWindow(g);
 if(w)return press(swing+'Cut now',w);
 if(g.gap>1.45&&g.left>112)return press(northPoint(g));
 return press(n<655?swing+'Cut when the ring closes':'Hold this line');
}
function northGuide(q){
 if(!northDressed){
    northDressed=true;
    document.body.classList.add('northBack','starBack');
    resetGuidance();wickPutAway();hideWildHud();
    show('marker',false);markerPoint=null;
    show('northPage',true);show('starLead',true);
    $('starThread').hidden=true;
 }
 prevRegion=niceRegion();
 const word=northPrompt(q),kind=word.k===2?'gold':word.k?'cut':'';
 const lead=$('starLead'),label=$('northPage');
 const tally=northCount(q.lit),past=journal.wick?.north;
 const reveal=q.tick>2476;
 if(lead.dataset.cue!==kind)lead.dataset.cue=kind;
 if(touchUI){
    const btn=$('pGrab');
    btn.classList.remove('takeHawk','slingOffer');
    if(btn.dataset.starCue!==kind)btn.dataset.starCue=kind;
    show('pGrab',true);setText('pGrab',word.second?'Ring':'Cut');
    show('pJump',true);setText('pJump','Glide');
 }
 setText('starWord',word.str);
 setText('starBail',touchHints()&&!padUI?'':key('Space','Glide')+'   Glide away');
 setText('northLine',q.tick<341?'The Dragon’s Letter':q.tick>=2789?'Palimpsest':
    reveal&&q.lit===63?'“'+northWords.join(' ')+'”':'');
 const row=$('northLetters');
 const hide=q.tick<341||reveal&&q.lit===63||q.tick>=2789;
 if(row.hidden!==hide)row.hidden=hide;
 const keyNow=[q.lit,q.next,q.gold,q.echo,past?.lit].join('.');
 if(label.dataset.words===keyNow)return;
 label.dataset.words=keyNow;
 for(let j=0;j<6;j++){
    const bit=1<<j,slot=row.children[j],hit=q.lit&bit;
    const on=hit||past?.lit&bit;
    slot.textContent=on?northWords[j]:'✦';
    slot.className=hit?(q.gold&bit?'shining':'inked')+(q.echo&bit?' echoed':''):
      q.next===j?'now':on?'old':j<q.next?'missed':'';
 }
 row.setAttribute('aria-label',tally+' of 6 words restored, '+northCount(q.echo)+' bells');
}

function northTicket(){
 if(!northCleared()||passage||airborneShoal||starBlocked()||onSilkLine())return '';
 const r=journal.wick?.north;
 const line=r?.lit===63?'“'+northWords.join(' ')+'”':r?northCount(r.lit)+' / 6 words   ·   '+northCount(r.echo)+' / 6 bells':'Catch the six missing words';
 return `<button class="wakePass starCall northCall" data-north-post>
   <svg viewBox="0 0 80 68" aria-hidden="true">
     <circle cx="39" cy="33" r="29" fill="#ffe998"/>
     <circle cx="46" cy="29" r="22" fill="#26365d"/>
     <path fill="#1b162d" d="M5 61 25 49 52 49 76 54 62 65 21 68Z"/>
     <path fill="#4ed8cb" d="M9 50 18 34 13 20 32 28 48 24 63 13 59 28 74 39 67 48 46 40 33 47 29 60Z"/>
     <path fill="#127483" d="M18 34 13 20 39 36 59 28 67 48 51 40 44 47 40 62 26 60Z"/>
     <path fill="#092644" d="M15 33 34 41 26 47ZM51 40 62 31 65 44Z"/>
     <path fill="#ffcc48" d="M4 13 27 29 25 9 35 35 9 25 16 24ZM49 25 64 1 59 20 76 10 57 32ZM18 36 30 41 24 42ZM55 40 62 36 61 40Z"/>
     <path fill="#fff6bf" d="M31 53 36 50 48 54 40 62 26 60ZM41 7 43 14 50 16 43 18 41 24 39 18 32 16 39 14Z"/>
   </svg>
   <span><small>${northName()}   ·   ${line}</small><b>The Dragon’s Letter</b><span>Mark the lantern maker at the Dog-Ear</span></span>
   <svg><use href="#iArrow"/></svg>
 </button>`;
}
