/* Dear Yesterday. The island clock and physics stop exactly where the
   book was opened. Shared tapes run in an unowned copy of the chapter. */
const yesterdayLoose=()=>mode==='yesterday'&&!!yesterdayDesk?.home;
const yesterdayMenu=d=>d&&!['walk','study','closing'].includes(d.part);
const yesterdayOwner=d=>d&&!d.home&&!d.borrowed;
const yesterdayAvailable=()=>canGoBelow()&&!wildEngaged()&&!trip.cut;
const yesterdayTime=n=>(n/YDAY_HZ).toFixed(2)+' s';
const yesterdayIndex=i=>i===8?'IX':String(i+1).padStart(2,'0');
const yesterdayStamps=book=>yesterdayPages.slice(0,8).filter(p=>book.stamps&p.token).length;
function yesterdayBookRun(book,id,duo=false){
 const code=book.live[id];
 const take=code&&yesterdayRestore(yesterdayRead(code));
 if(take&&take.q.page.id===id&&!take.q.done)return take;
 return yesterdayRun(id,[],duo);
}
function yesterdayNew(r,home,origin,book,borrowed){
 return {r,home,origin,book,borrowed,watch:borrowed,part:'',back:'',wait:true,lock:false,
    time:0,open:CALM||borrowed||book.done||r.q.tick||r.q.copies.length?4:0,turn:null,
    final:0,flash:0,flashInk:0,carry:0,reversing:false,windTime:0,save:0,dirty:true,
    event:'',until:0,star:book.star,stored:true,forecast:true,help:true,age:0,
    held:new Set(),jump:false,hop:false,pointers:new Map(),stick:null,drag:null,
    startAt:r.q.tick,cues:null,soundAt:-1,frame:null,cursor:null,busy:false,started:false};
}
function openYesterday(shared=null){
 const home=mode==='title';
 if(home?!shared:!yesterdayAvailable())return false;
 if(!home)saveRun();
 const book=home?yesterdayBook():journal.yesterday;
 let id=book.page;
 if(!shared&&book.done&1<<id&&!book.live[id]&&id<8&&yesterdayUnlocked(book,id+1)&&!(book.done&1<<(id+1)))id++;
 const r=shared||yesterdayBookRun(book,id);
 const d=yesterdayDesk=yesterdayNew(r,home,mode,book,!!shared);
 switchTo('yesterday');camera.clearViewOffset();
 startSound();
 if(shared){
    d.wait=false;d.lock=true;
    yesterdayPart(d,'visiting');
 }else{
    yesterdayPart(d,'walk');
    if(r.q.tick>0)yesterdayNotice(d,'Pick up your walk with any step.',4);
    else if(d.open<1)yesterdayChime('open');
 }
 yesterdayFrame(0,true);
 return true;
}
function yesterdayKeep(d){
 if(!yesterdayOwner(d)||d.watch||d.encore)return;
 const run=d.cursor?.source||d.r;
 if(!yesterdayCommit(d.book,run))return;
 d.save=0;saveRun();d.stored=lastSaved;
}
function closeYesterday(d=yesterdayDesk){
 if(!d||d!==yesterdayDesk)return;
 yesterdayKeep(d);yesterdayClear(d);silenceWeather();
 putAwayWatch();yesterdayDesk=null;
 if(yesterdaySet)yesterdaySet.root.visible=false;
 if(AC&&!document.hidden)AC.resume();
 camera.clearViewOffset();camera.fov=CAM.fov;camera.updateProjectionMatrix();pace.mode='';
 if(d.home){
    if(location.hash.startsWith('#dear='))try{history.replaceState(null,'',location.pathname+location.search);}catch{}
    switchTo('title');refreshTitle();coverCamera(titleT);draw(0);
    if(!minuteReturn()&&padUI)padFocus($('begin'));
    return;
 }
 switchTo('play');moveCamera(0);draw(0);
 if(!d.started&&d.origin==='pause'){
    pause('atlas');
    if(padUI)padFocus($('legend').querySelector('[data-yesterday]'));
    return;
 }
 grabMouse();
 if(d.book.star&&!d.star)say('Second Thought  ·  Hold '+thoughtKey()+' to rewind up to six seconds.',6.31);
 else if(d.borrowed)say('Your own book is safe.',3.3);
}
function yesterdayPart(d,part,back=''){
 if(d.part==='closing'&&part!=='closing'){
    putAwayWatch();d.final=2.74;
    if(d.encore){
       const c=d.encore;
       part=c.part;back=c.back;d.r=c.r;d.open=c.open;d.final=c.final;d.encore=null;
    }
 }
 yesterdayClear(d);d.carry=0;d.age=0;d.dirty=true;d.back=back;d.part=part;
 silenceWeather();pace.mode='';
 if(AC&&!document.hidden)AC.resume();
 if(part==='walk')canvas.focus({preventScroll:true});
 yesterdayPanels(d);
}
function yesterdayNotice(d,line,span=2.39){
 d.event=line;d.until=d.time+span;d.dirty=true;
}
function yesterdayBookPage(d,id){
 if(!yesterdayOwner(d)||!yesterdayUnlocked(d.book,id))return;
 yesterdayKeep(d);
 const first=!CALM&&id!==d.r.q.page.id;
 d.turn=first?{from:d.r.q,t:0}:null;
 d.r=yesterdayBookRun(d.book,id,d.r.q.duo);
 d.open=4;
 d.wait=true;d.flash=0;d.final=0;d.until=0;d.cues=null;d.watch=false;d.started=true;
 yesterdayPart(d,'walk');yesterdayKeep(d);
 yesterdayChime(first?'turn':'page');
}
function yesterdayRecast(d,action){
 if(!d||d.watch||d.part==='study')return;
 const undo=action==='undo',copy=action==='copy',pair=action==='pair';
 const q=d.r.q;
 if(copy&&!q.tick){yesterdayNotice(d,'Walk to a key or a lift first.');return;}
 if(copy&&q.copies.length>=YDAY_MAX){
    yesterdayNotice(d,'You have two copies. Undo the last to change it.');return;
 }
 if(undo&&!q.copies.length)return;
 const r=copy?yesterdayDuplicate(d.r):pair?yesterdayRun(q.page.id,q.copies,!q.duo):
    action==='fresh'?yesterdayRun(q.page.id,[],q.duo):yesterdayAgain(d.r,undo);
 if(!r)return;
 d.started=true;d.turn=null;d.r=r;d.final=0;d.open=4;d.wait=true;d.flash=CALM?0:1;d.until=0;
 d.flashInk=copy?q.copies.length?0xb958ee:0x37d9ff:0xffb64e;
 d.cues=null;
 yesterdayPart(d,'walk');yesterdayKeep(d);
 yesterdayChime(copy?'copy':'page',q.copies.length);
 if(copy)yesterdayNotice(d,(r.q.copies.length===1?'Blue':'Violet')+' starts with your next step.',1.713);
 if(undo)yesterdayNotice(d,'Last copy removed. The clock is ready.');
}
function pauseYesterday(){
 const d=yesterdayDesk;if(mode!=='yesterday'||!d)return;
 if(d.part==='closing'){yesterdayPart(d,'end');return;}
 if(d.part==='study'){d.drag=null;return;}
 if(d.turn)yesterdaySkip(d);
 if(d.part!=='walk')return;
 yesterdayKeep(d);yesterdayPart(d,'pause');
}
function yesterdayFinish(d){
 const q=d.r.q;
 d.first=!d.borrowed&&!(d.book.done&q.page.token);
 const best=d.book.best[q.page.id];
 d.record=!!best&&q.done<best;
 yesterdayKeep(d);d.final=0;d.until=0;d.open=4;d.chord=-1;
 yesterdayPart(d,CALM?'end':'closing');yesterdayChime('end',q.page.id);
}
function yesterdayEncore(d){
 if(d.part!=='letter'||!yesterdayOwner(d)||!d.book.star||d.encore)return;
 const run=yesterdayRestore(yesterdayRead(d.book.encore));
 if(!run?.q.done||run.q.page.id!==8){
    setText('dyFoot','Complete the hidden page again to record this memory.');return;
 }
 // The watch reopens at the moment of your best finish. Keep the
 // unfinished page under it, including any uncommitted future.
 d.encore={part:d.part,back:d.back,final:d.final,r:d.r,open:d.open};
 d.r=run;d.final=0;d.chord=-1;d.open=4;
 yesterdayPart(d,'closing');yesterdayChime('end',8);
}
function yesterdayTake(d){
 if(d.r.q.done||d.r.q.tick>=YDAY_END){
    yesterdaySeek(d.r,Math.max(0,d.r.q.tick-2*YDAY_HZ));
 }
 d.watch=false;d.wait=true;d.lock=false;d.final=0;d.open=4;d.cues=null;
 yesterdayPart(d,'walk');
 yesterdayNotice(d,d.borrowed?'Try your own ending. Your adventure is safe.':'Your next step changes the walk.',3.8);
}
function yesterdayBeginStudy(d){
 const r=d.r;
 d.cursor={source:r,part:d.part,back:d.back,head:r.q.tick,was:d.final,spin:0,tilt:0,zoom:1,follow:false};
 d.lockBefore=d.lock;
 // Scrub a second machine to keep the live shutter, completion and
 // uncommitted future intact even when a visibility event flushes a save.
 d.r=yesterdayRestore(yesterdayUnpack(yesterdayPack(r,true)));
 d.open=4;d.final=0;yesterdayPart(d,'study');
}
function yesterdayEndStudy(d,branch=false){
 const c=d.cursor;if(!c)return;
 d.cursor=null;
 if(branch){
    yesterdayTake(d);yesterdayKeep(d);
 }else{
    d.r=c.source;d.final=c.was;d.lock=d.lockBefore;
    yesterdayPart(d,c.part,c.back);
 }
}
function yesterdayResume(d){
 if(d.part!=='pause')return;
 yesterdayPart(d,'walk');
}
function yesterdaySkip(d){
 if(d.part==='closing'){d.final=2.74;yesterdayPart(d,'end');return;}
 d.open=4;d.turn=null;d.dirty=true;yesterdayPanels(d);
}
function yesterdayBack(d=yesterdayDesk){
 if(!d)return;
 switch(d.part){
    case 'study':yesterdayEndStudy(d);break;
    case 'walk':if(d.turn||d.open<3.65)yesterdaySkip(d);else pauseYesterday();break;
    case 'closing':yesterdaySkip(d);break;
    case 'pause':yesterdayResume(d);break;
    case 'pages':case 'letter':case 'pair':case 'replace':case 'help':
       yesterdayPart(d,d.back||'pause');break;
    case 'end':case 'visiting':closeYesterday(d);break;
 }
}
addEventListener('pagehide',()=>{if(mode==='yesterday')yesterdayKeep(yesterdayDesk);});
