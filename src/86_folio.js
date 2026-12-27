let folioReader=null;
function folioOpen(page=0,link=false,photo=null){
 const island=!link&&folioCanRead();
 if(mode!=='title'&&!island||folioReader||document.querySelector('dialog[open]'))return;
 if(!link){startSound();sfx('fold');}
 const d=folioReader={s:folioState(page),origin:mode,routes:island?folioJourneys():null,record:island?{S:STAT}:saved(),crew:crewReadRecord(store.get(CREW_BOOK_KEY)),
    view:folioStage(Q.small||Q.far<.77),pointers:new Map(),bounds:true,link};
 const wing=d.crew.air.paint===CREW_PIPER?d.crew.air.sound.gold===CREW_SOUND_FULL?2:1:0;
 const port=d.crew.pleat;
 d.paint={lamps:port.lit,mother:port.clear,reply:port.reply,wing,thread:crewThreadWon(d.crew),bells:d.crew.port.bells,birthday:!!d.crew.port.archive.clears,lit:!!d.record?.S?.done};
 d.view.data=photo?.paint||d.paint;
 if(CALM){d.s.time=1.8;d.s.frozen=true;}
 $('foBack').title=island?'Return to journal':'Return to title';
 switchTo('folio');folioMode(d,!!photo);
 if(photo){
    folioRestore(d.s,photo,CALM);
    folioClockUI(d);folioStatus('Your postcard  ·  Press play to set it in motion.');
 }
 $('foNav').replaceChildren(...FOLIO_TABS.map((t,i)=>{
   const b=document.createElement('button');
   b.dataset.plate=String(i);b.textContent=t;
   b.setAttribute('aria-label',FOLIO_INKS[i][3]);b.title=FOLIO_INKS[i][3];
   b.onclick=()=>folioChoose(d,i);return b;
 }));
 folioPageText(d);if(padUI)padFocus(photo?$('foPlay'):$('foGo'));
 else $('foBook').focus({preventScroll:true});
}
function folioClose(d=folioReader,launch=false){
 if(!d||folioReader!==d||mode!=='folio')return;
 folioReader=null;folioDispose(d.view);folioEndPrint(d);
 if(d.link&&location.hash.startsWith('#atlas'))try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 switchTo(d.origin);
 if(d.routes){
    draw(0);AC?.suspend();
    if(!launch)$('folioJournal').focus({preventScroll:true});
 }else{
    refreshTitle();
    if(!launch){sfx('fold');$('folioDoor').focus({preventScroll:true});}
 }
}
function folioBack(d){
 if(d?.s.look){folioMode(d,false);return;}
 folioClose(d);
}
function folioChoose(d,i,sign=0){
 if(!d||d!==folioReader)return;
 if(d.s.look)folioMode(d,false);
 if(!folioAsk(d.s,i,sign))return;
 d.pointers.clear();
 if(CALM)folioFrame(0);
}
function folioChange(n){
 const d=folioReader;
 if(d)folioChoose(d,folioModulo(d.s.target+n),n);
}
function folioLaunch(alt){
 const d=folioReader;
 if(!d||mode!=='folio')return;
 // Follow exactly the address printed on the visible button.
 const n=d.s.page,boat=n===4&&!!d.record?.S?.done;
 folioClose(d,true);
 if(d.routes){folioFromHere(n,alt,d.routes);return;}
 if(n===0||n===4&&boat!==alt){
    if(n===0&&alt)$('daily').click();
    else begin(!!saved());
 }else if(n===1&&alt)openCompany();
 else if(n===1||n===2){
    folioPort(n===2&&!alt);
 }else if(n===3){
    if(alt)openTicket(firstTicket(1120),'practice');
    else openTicket();
 }else if(n===4)loadCard(postcardActs.findIndex(a=>a.id==='sea'));
 else if(n===5){
    if(alt)crewLastOpen();
    else {startSound();openRibbon();}
 }else if(n===6)folioRescue(alt);
 else if(n===7)folioFlight(alt);
 else if(n===8)folioPleatTrip(alt);
}
function folioFrame(dt){
 const d=folioReader;
 if(!d)return;
 const s=d.s,measure=d.bounds||d.w!==innerWidth||d.h!==innerHeight;
 // A paused card holds a full WebGL frame. Invalidate on any camera,
 // paper, clock or viewport change, including context restoration.
 const idle=s.frozen&&s.open===1&&!s.anim&&s.target===s.page&&
    s.yaw===s.lean&&s.tilt===s.pitch&&s.magnify===s.zoom;
 const p=d.still;
 if(idle&&dt>0&&!measure&&p&&p.s===s&&p.time===s.time&&p.yaw===s.yaw&&
    p.tilt===s.tilt&&p.mag===s.magnify&&p.page===s.page)return;
 d.still=idle?{s,time:s.time,yaw:s.yaw,tilt:s.tilt,mag:s.magnify,page:s.page}:null;
 const f=folioStep(s,dt,CALM);
 if(f.start)sfx('fold');
 if(f.land){
    d.view.data=d.paint;d.s.frozen=CALM;d.s.time=CALM?1.8:0;
    folioPageText(d);
 }
 if(s.look)folioClockUI(d);
 if(measure||d.bounds)folioMeasure(d);
 folioDraw(d.view,s,f,d.w,d.h,d.slot,CALM);
}
$('folioDoor').onclick=()=>folioOpen();
$('foPrev').onclick=()=>folioChange(-1);
$('foNext').onclick=()=>folioChange(1);
$('foBack').onclick=()=>folioClose();
$('foInspect').onclick=()=>{
 const d=folioReader;
 if(!d||d.s.anim||d.s.target!==d.s.page)return;
 folioMode(d,!d.s.look);
};
$('foGo').onclick=()=>folioLaunch(false);
$('foAlt').onclick=()=>folioLaunch(true);
