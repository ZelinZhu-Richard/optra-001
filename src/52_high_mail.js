/* The Lion's address. The letter and its impressions belong to the
   adventure. Loose practice has its own ledger and never opens a slot. */
const highLetters=[
 ['Oriel','“She said I could come home.”'],
 ['Oriel','“But I’ve stood at that sundial so long, I’ve forgotten the way.”'],
 ['A letter with no address','The rain has left three marks. A peach stone, a shard of green glass and a tiny bell.'],
 ['Tuck','“I know those places. Let me take the letter.”']
];
const highFragments=[
 ['Dawn Orchard','A blue door, under a leaning peach tree.'],
 ['The Glass Quay','In the window, a ship with a bottle-green sail.'],
 ['The Last Belfry','Three notes and a pause. The sound of someone knocking.']
];
const highWelcomeWords=[
 'The sorting house','Wake the orchard','Look through the glass','Ring the hour'
];
let onHigh=()=>{};
function highBook(v){
 const integer=(n,m)=>Number.isSafeInteger(n)&&n>=0&&n<=m?n:0;
 const seen=integer(v?.seen,15);
 const letter=!!(seen&1)&&v?.letter===true;
 const marks=letter?integer(v?.marks,7)&(seen>>1):0;
 const gold=integer(v?.gold,7)&marks;
 const orchard=marks&1?integer(v?.orchard,86400*120):0;
 const windowTime=marks&2?integer(v?.window,86400*120):0;
 const chime=marks&4?integer(v?.chime,86400*120):0;
 const mora=marks===7&&v?.mora?moraBook(v.mora):null;
 const house=mora?.invited?supperRecord(v.supper):null;
 const nacre=house?.post===15&&v.nacre?nacreBook(v.nacre):null;
 if(house&&gold!==7)house.secret=false;
 return {seen,letter,marks,gold,...(mora?{mora}:{}),...(house?{supper:house}:{}),...(nacre?{nacre}:{}),chime:chime>=720?chime:0,orchard:orchard>=720?orchard:0,window:windowTime>=620?windowTime:0};
}
const highLog=()=>journal.road?.high;
const highMark=(k,log=highLog())=>!!(log?.marks&1<<(k-1));
const highChapters=(log=highLog())=>solarPop(log?.marks||0);
const highDesk=w=>{
 const a=highHouses[w.i][0];
 const d=w.i===0?4.16:w.i===1?2.02:3.162;
 return {x:w.x+a.x+Math.sin(a.yaw)*d,y:w.y,z:w.z+a.z+Math.cos(a.yaw)*d};
};
const highNext=(from=highFeet(),log=highLog())=>{
 if(!highOpen())return null;
 const q=highStops.find(w=>w.id===trip.focus);
 const seek=q&&q!==from?q:log?.letter?highStops.find(w=>w.i&&!highMark(w.i,log))||highPost:highPost;
 if(seek===from)return null;
 return distanceTo(P,highDock(seek))>solarRange&&from?highPost:seek;
};
function highAssign(w,log=highLog()){
 const next=log?.letter&&highStops.find(k=>k.i&&!highMark(k.i,log))||highPost;
 if(w!==next&&distanceTo(w,highDock(next))>solarRange)trip.focus=highPost.id;
 else trip.focus=next.id;
}
function highClear(){
 highEnd(trip.high);
 trip.high=null;
}
function highNew(){
 return {here:-1,reading:-1,age:0,notice:0,game:null};
}
function highRead(h=trip.high){
 if(h?.here===4)return supperRead(h);
 if(!h||h.reading<0)return null;
 if(h.reading>=moraEndIndex())return moraEnding[h.reading-moraEndIndex()]||null;
 if(h.reading>=moraOpenIndex())return moraWords[h.reading-moraOpenIndex()]||null;
 return highLetters[h.reading]||highFragments[h.reading-highLetters.length]||null;
}
function highOnDeck(w,h=trip.high){
 return !!w&&h&&w.i===h.here&&!h.game&&solarSafe()&&
    (horiz(P,w)<3.172||!w.i&&horiz(P,highDesk(w))<3.15||h.reading>=highLetters.length);
}
function highChoice(w=highFeet(),h=trip.high){
 if(w===supper&&h?.here===4)return supperChoice(h);
 if(!highOnDeck(w,h))return '';
 if(highRead()){
    if(h.reading===moraEndIndex()-1)return 'Answer';
    if(h.reading===moraEndIndex()+moraEnding.length-1)return 'Keep';
    return h.reading===highLetters.length-1?'Take':'Next';
 }
 const log=highLog();
 if(!log)return '';
 if(!w.i){
    if(!log.letter)return 'Read';
    if(log.mora?.invited&&horiz(P,w)<3.172)return 'Ride';
    if(log.marks===7)return log.mora?.wins?log.mora.invited?'Again':'Open':log.mora?.second?'Retry':'Return';
    return horiz(P,w)<3.172?'':'Read';
 }
 if(!log.letter)return '';
 return highMark(w.i)?'Again':'Begin';
}
function highSeal(h,w,star=false){
 const log=highLog();
 if(!w?.i||!log?.letter||!(log.seen&1<<w.i))return;
 log.marks|=1<<(w.i-1);
 if(star)log.gold|=1<<(w.i-1);
 highEnd(h);h.reading=highLetters.length+w.i-1;h.notice=0;h.age=0;
 highAssign(w,log);onHigh('seal',w);
}
function highTurn(w,h){
 const log=highLog();
 if(highRead(h)){
    if(h.reading===moraEndIndex()-1){
       moraStart(h);return;
    }
    if(h.reading===moraEndIndex()+moraEnding.length-1){
       log.mora.invited=true;openSupper();trip.focus=supper.id;
       h.reading=-1;h.age=0;onHigh('invited',w);return;
    }
    if(h.reading>=moraOpenIndex()||h.reading+1<highLetters.length){
       h.reading++;
    }else{
       if(!log.letter){
          log.letter=true;highAssign(w,log);onHigh('letter',w);
       }
       h.reading=-1;
    }
    h.age=0;onHigh('paper',w);
    return;
 }
 if(!w.i){
    if(log.mora?.invited&&horiz(P,w)<3.172){nightStart(h,w);return;}
    if(log.mora?.second){moraStart(h,true);return;}
    h.reading=log.mora?.wins&&!log.mora.invited?moraEndIndex():log.marks===7?moraOpenIndex():0;
    h.age=0;onHigh('paper',w);
    return;
 }
 if(w.i){
    h.game=w.i===1?dawnGame():w.i===2?quayGame():belfryGame();
    solarCancel();
    onHigh('task',w,h.game);
 }
}
function highEnd(h){
 if(!h?.game)return;
 h.game=null;
 if(trip.road)trip.road.kick=0;
 solarCancel();
}
function highTask(h){
 const g=h.game,w=highStops[g.kind];
 if(IN.drop||P.fade>0||P.state==='swim'||horiz(P,w)>w.r+.26||P.y<w.y-.41||P.y>w.y+9.71){
    IN.drop=0;highEnd(h);onHigh('leave',w);
    return;
 }
 g.tick++;
 if(g.kind===0)moraStep(h,g);
 if(g.kind===1)dawnStep(h,g,w);
 if(g.kind===2)quayStep(h,g,w);
 if(g.kind===3)belfryStep(h,g,w);
}
function highMailStep(){
 if(!highOpen()||!solarGround()||P.fade>0){highClear();return;}
 const w=highFeet(),h=trip.high;
 if(h?.game){highTask(h);return;}
 if(!w&&!h)return;
 if(!w){highClear();return;}
 const u=h||(trip.high=highNew());
 if(w===supper){supperStep(u);return;}
 u.age++;
 if(u.notice>0)u.notice--;
 if(u.here!==w.i){
    const log=journal.road.high??=highBook();
    log.seen|=1<<w.i;
    u.here=w.i;u.age=0;u.notice=285;
    u.reading=-1;
    if(w.id===trip.focus||solarPractice()&&!trip.focus?.startsWith('high-post-'))highAssign(w,log);
    if(solarPractice())pressStop(w);
    onHigh('step',w);
 }
 if(!highOnDeck(w,u)){u.reading=-1;return;}
 if(IN.grab&&!IN.jump&&highChoice(w,u)){
    IN.grab=0;highTurn(w,u);
 }
}
