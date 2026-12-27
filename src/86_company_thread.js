/* A memory occupies a fresh set, never the visitor's field. Going
   back keeps the exact world clock, mount, position, weapon choices
   and progress from the moment the invitation was opened. */
function crewOpenThread(d,onFoot=false){
 const live=d.q?.port||d.q?.carbon;
 if(live){
    if(onFoot&&live.dialog?.kind==='thread')live.dialog=null;
    const trip=crewHartPause(d.q);
    if(!trip)return;
    crewStore(d);trip.eye=d.view.eye;d.threadTrip=trip;
 }else if(d.part!=='hub'&&!d.q?.thread)return;
 crewSilence(d);
 if(!d.q?.thread){
    const front=live?d.q.front:d.book.front,hand=live?d.q.hand:d.book.hand;
    d.duet={person:false,first:crewActorRole(hand,front),second:crewActorRole(hand,front^1),hand,
       level:d.book.level,origin:d.threadJournal?'Mount Quire':live?(d.q.port?'Bellwater':'Mount Quire'):'The Drowned Press'};
    crewTakeStage(d,Object.assign(crewCourt(23.7),{loom:true}));
 }
 crewThreadCast(d);
 crewChange(d,'thread','weave');
}
function crewThreadCast(d){
 if(d.view.cameo){
    const v=d.view,r=v.cameo.r;
    r.mesh.visible=false;
    if(!v.pool.has('tailor'))v.pool.set('tailor',[]);
    v.pool.get('tailor').push(r);v.cameo=null;
 }

 const p=d.duet,front=p.first%4,second=p.second%4;
 const hand=(p.hand&~(1<<front|1<<second))|((p.first>>2)<<front)|((p.second>>2)<<second);
 const q=d.q=crewSeries(d.book,crewThreadInfo(),{field:d.view.field,level:p.level,hand,front,second,person:p.person});
 d.suspended=d.trial=false;d.finished=d.reading=d.introTime=d.carry=0;
 d.view.floodClock=d.soundSerial=0;
 d.dirty=true;d.last=0;d.audio=null;d.padLost=false;
 crewReadyPortrait(d);crewResetHUD(d);
 return q;
}
function crewThreadLeave(d){
 const trip=d.threadTrip;
 crewSilence(d);crewStore(d);
 d.threadTrip=null;d.duet=null;d.padLost=false;
 if(d.threadJournal){leaveCompany();return;}
 if(trip){
    const q=d.q=crewHartWake(trip);
    crewTakeStage(d,q.field);crewReadyPortrait(d);crewResetHUD(d);
    d.view.eye=trip.eye;d.view.eye.start=true;
    d.overlay.cursor=d.soundSerial=q.serial;
    crewStore(d);crewChange(d,'play');
    if(crewThreadWon(d.book))crewSay(d,crewRelayHelp(),3.4,4);
    return;
 }
 crewTakeStage(d,d.field);d.q=null;
 d.view.eye=crewLens(crewLead(d.cover));
 crewChange(d,'hub','thread');
}
function crewThreadBegin(d,intro=true){
 if(!d.duet)return;
 startSound();crewSilence(d);
 crewThreadCast(d);
 crewChange(d,intro?'intro':'play');
 crewChime('start');
}
function crewThreadForward(d,skip){
 d.introTime=0;
 if(!skip&&++d.reading<CREW_THREAD_LINES.length){
    crewChange(d,'intro');crewChime('port');
 }else crewThreadBegin(d,false);
}
function crewThreadCommand(d,word,n){
 const choice=d.duet;
 if(word==='thread'){
    if(d.part==='hub'||d.part==='rest'&&!d.q?.thread||d.part==='result'||d.part==='threadkeys')crewOpenThread(d);
    return true;
 }
 if(!choice||!d.q?.thread)return false;
 if(word==='threadkeys'||word==='guide'){
    if(d.part==='play')crewRest(d);
    d.threadBack=d.part;
    crewChange(d,'threadkeys');return true;
 }
 if(word==='solo'&&d.part==='rest'){
    choice.person=d.q.thread.person=false;
    d.q.thread.assist={};crewUnpause(d);return true;
 }
 if(word==='retry'){
    crewThreadBegin(d,false);return true;
 }
 if(word==='curtain'&&d.part==='outro'){crewChange(d,'result');return true;}
 if(word==='relay'&&d.part==='result'&&!d.threadTrip&&!d.threadJournal){
    crewThreadLeave(d);crewEnterPort(d);return true;
 }
 if(d.part!=='thread')return false;
 const refresh=name=>{crewThreadCast(d);crewChange(d,'thread',name);};
 if(word==='seat'){
    const f=n<2?'first':'second',k=f==='first'?'second':'first';
    const step=n%2?1:-1;
    let id=choice[f];
    do id=(id+step+8)%8;while(id%4===choice[k]%4);
    choice[f]=id;
    refresh('seat-'+n);crewChime('wear',id%4);
    return true;
 }
 if(word==='duo'){choice.person=!!n;refresh('duo-'+n);return true;}
 if(word==='threadlevel'){choice.level=(choice.level+1)%3;refresh('threadlevel');return true;}
 if(word==='weave'){crewThreadBegin(d,true);return true;}
 if(word==='launch'){crewThreadBegin(d,false);return true;}
 return false;
}


function crewThreadCaption(d){
 const card=$('crPromise');
 if(!card)return;
 const t=CALM||!d.book.cinema?8:d.finished;
 const index=t<2.788?0:t<5.964?1:2;
 if(card.dataset.shot===String(index))return;
 card.dataset.shot=index;
 card.querySelector('b').textContent=index===1?'Her brother':'Sen';
 card.querySelector('p').textContent=['One more loop.','Can I let go now?','Yes. I’ve got you.'][index];
}
