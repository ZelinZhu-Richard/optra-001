/* The Second Ticket. An editable local performance, independent of
   the story save. The original remains available after every edit. */
const ticketRates=[1,.5,.25,1.5];
function openTicket(r=firstTicket(),how='show'){
 if(mode!=='title'||!ticketLegal(r))return;
 if(how!=='link')startSound();
 const d=ticketDesk={forecast:WX,age:liveT,home:how,pressed:new Set(),heldPad:null,swipe:null,drag:null,
    auto:true,coach:true,speed:0,printing:false,busy:false,share:false,hide:false,recover:null,changed:false};
 switchTo('ticket');ticketLoad(d,r);
 d.playing=how==='show';d.live=how==='own';d.intro=true;
 ticketPaint(d,true);
 if(how==='practice')ticketReady(d);
 ticketUI(d);
 canvas.focus({preventScroll:true});
}
function ticketKeep(d){
 if(!d.live||!d.changed||d.state==='coach')return;
 const code=ticketCode(ticketRecord(d.q,d.q.tick,d.view));
 if(!code)return;
 d.changed=false;d.saved=d.q.end;
 studioLast=code;store.set(TICKET_KEY,code);
}
function leaveTicket(home=false){
 const d=ticketDesk;if(!d||d.busy||mode!=='ticket')return;
 if(d.state==='coach')ticketCloseLesson(d,false);

 ticketKeep(d);ticketSilence(d);minuteClearStage();ticketGhost(null);
 WX=d.forecast;liveT=d.age;simClock=burntCells=0;blueHour=0;
 if(location.hash==='#ticket'||location.hash.startsWith('#ticket=')){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 goHome();ticketDesk=null;
 onSim(0);coverCamera(titleT);draw(0);
 if(home)studioBill();
 else if(padUI)padFocus($('matinee'));
}
function ticketClear(d){
 d.pressed.clear();d.swipe=null;d.drag=null;d.strike=0;d.heldPad=null;
 d.carry=0;d.hide=false;d.fade=0;
 $('tkKnob').style.transform='';
}
function ticketBackground(){
 const d=ticketDesk;if(!d||mode!=='ticket')return;
 if(d.playing)ticketHold();
 else ticketClear(d);
}
function ticketHold(){
 const d=ticketDesk;if(!d||d.busy||mode!=='ticket')return;
 if(d.state==='coach'){
    d.playing=false;
 }else{
    const live=d.state==='ride'||d.state==='watch'&&!d.playing&&d.resume;
    d.state='watch';d.playing=false;d.resume=live;d.dirty=true;
 }
 ticketSilence(d);ticketClear(d);d.handoff=null;
 ticketKeep(d);ticketUI(d);
}
function ticketPlay(d){
 if(!d||d.busy)return;
 if(d.state==='coach'){
    if(d.lesson.part==='end')ticketStudyAgain(d,d.lesson.after);
    else {d.playing=!d.playing;ticketUI(d);}
    return;
 }
 if(d.playing||d.state==='ready'){ticketHold();return;}
 startSound();ticketClear(d);
 if(d.q.tick===d.q.end){
    ticketPlace(d,d.live&&d.q.fork?Math.max(0,d.q.fork-120):0);
 }
 d.state='watch';d.playing=true;d.dirty=true;d.resume=false;
 canvas.focus({preventScroll:true});ticketUI(d);
}
function ticketMoveTo(t){
 const d=ticketDesk;
 if(!d||d.busy||d.state==='coach')return;
 ticketHold();d.resume=false;d.intro=false;
 ticketPlace(d,t);ticketUI(d);
}
function ticketReset(d){
 if(!d||d.busy)return;
 ticketHold();ticketKeep(d);
 const here=Math.min(d.q.tick,TICKET_END);
 const backup={record:ticketRecord(d.q,d.q.tick,d.view),live:d.live};
 ticketLoad(d,firstTicket(here));d.undo=backup;d.resume=false;
 ticketPaint(d,true);ticketUI(d);
}
function ticketUndo(d){
 if(!d||d.busy||!d.undo)return;
 ticketHold();
 const {record,live}=d.undo;
 const redo={record:ticketRecord(d.q,d.q.tick,d.view),live:d.live};
 ticketLoad(d,record);d.undo=redo;d.resume=false;
 d.live=live;d.changed=live;ticketKeep(d);
 ticketPaint(d,true);ticketUI(d);
}
function ticketReady(d){
 if(d.busy||d.state==='coach')return;
 if(d.q.stop){
    ticketPlace(d,d.q.exit?Math.max(0,d.q.exit-152):Math.max(0,d.q.tick-360));
    ticketPaint(d,true);
 }
 ticketHandoff(d);ticketSilence(d);ticketClear(d);
 d.state='ready';d.playing=false;d.intro=false;d.resume=false;
 d.dirty=true;d.drawn=-1;
 canvas.focus({preventScroll:true});
 ticketUI(d);
}
function ticketTake(d){
 if(!d||d.busy)return;
 if(d.state==='watch'&&!d.resume){ticketReady(d);return;}
 if(d.state==='ready'||d.state==='watch')ticketGo(d);
}
function ticketRemember(d){
 const q=d.q;
 d.undo={record:ticketRecord(q,q.tick,d.view),live:d.live};
}
function ticketGo(d,bits=0,keepUndo=false){
 if(d.busy)return;
 const q=d.q;
 if(q.stop){ticketReady(d);return;}
 if(!keepUndo&&(q.tick<q.end||!d.undo))ticketRemember(d);
 startSound();
 if(d.state==='watch')ticketHandoff(d);
 d.state='ride';d.playing=true;d.resume=false;
 d.strike|=bits;
 d.view.lens=1;d.fade=d.carry=0;d.live=true;d.dirty=true;
 d.lesson=null;d.recover=null;d.submitted=false;
 canvas.focus({preventScroll:true});ticketUI(d);
}
function ticketRollBack(d){
 if(!d||d.busy)return;
 const q=d.q,s=d.lesson,t=s?.hit??q.tick;
 const last=q.events.findLast(e=>e.tick<t&&e.type==='charge');
 const to=t>TICKET_END&&q.exit?Math.max(q.exit,t-350):
    last&&t-last.tick<465?Math.max(TICKET_START,last.tick-18):Math.max(0,t-360);
 if(d.state==='coach')ticketCloseLesson(d,false);
 ticketMoveTo(to);ticketPaint(d,true);ticketReady(d);
}
function ticketRate(d){
 if(!d||d.busy)return;
 d.speed=(d.speed+1)%ticketRates.length;
 d.fade=0;ticketUI(d);
}
function ticketRide(d,ticks){
 const q=d.q;
 for(let i=0;i<ticks;i++){
    const hand=ticketReadHands(d);
    if(!ticketTick(q,hand))break;
    d.changed=true;
    const e=q.events.at(-1);
    if(d.coach&&e?.tick===q.tick&&ticketMiss(e)){
       d.recover=e;break;
    }
    if(q.stop)break;
 }
 if(q.tick-d.saved>420)ticketKeep(d);
}
function ticketFrame(dt){
 const d=ticketDesk;if(!d||d.busy||d.printing)return;
 if(d.state==='coach'){
    ticketLessonFrame(d,dt);
    return;
 }
 if(!d.playing&&!d.dirty)return;
 const q=d.q,prior=q.tick;
 if(d.playing){
    d.carry+=Math.min(dt,.135)*ticketRates[d.speed]/STEP;
    const n=Math.floor(d.carry);d.carry-=n;
    if(!n&&!d.dirty)return;
    d.fade+=dt;
    const ride=d.state==='ride';
    ticketVoices(d,()=>{
       if(ride)ticketRide(d,n);
       else for(let i=0;i<n;i++)if(!ticketTick(q))break;
       if(q.tick!==prior)soundscape((q.tick-prior)*STEP);
    });
    if(d.recover){
       ticketBeginLesson(d,d.recover);
       d.recover=null;
    }else if(q.stop||!ride&&q.tick===q.end)ticketHold();
 }
 ticketPaint(d);ticketUI(d);
}
function followTicketLink(){
 if(mode!=='title'||document.querySelector('dialog[open]'))return;
 const hash=location.hash;if(hash!=='#ticket'&&!hash.startsWith('#ticket='))return;
 const r=hash==='#ticket'?firstTicket():ticketReadCode(hash.slice(8));
 if(r)openTicket(r,'link');
 else{
    titlePaper('This ticket is torn. Try the original PNG or MP4.');
    titleDropTimer=setTimeout(()=>titlePaper(''),3300);
 }
}
addEventListener('hashchange',followTicketLink);
addEventListener('pagehide',()=>{
 const d=ticketDesk;if(!d||mode!=='ticket')return;
 ticketKeep(d);
});
