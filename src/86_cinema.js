/* The cinema only borrows the renderer. The film, any practice attempt
   and the original adventure flight have independent clocks. */
let filmRoom=null;
const FILM_FIRST=-Math.round(120*stormFilmIn),FILM_TAIL=Math.round(120*stormFilmOut);
const cinemaSpeeds=[1,.5,.25,1.5];
function newCinema(piece,source,previous=null,host=null){
 const {book,edit,shutter}=piece;
 const {beats,q}=readClips(book);
 const d={
   book,beats,last:q,rack:filmRack(edit,book.end),source,previous,host,
   head:shutter,carry:0,play:false,editing:false,dirty:true,repaint:true,
   trace:false,speed:0,nav:0,shot:-1,awake:0,hover:false,drag:null,
   sound:null,future:null,info:0,notice:null,printing:false,stamp:null,
   sight:true,forecast:null,nextForecast:0
 };
 return d;
}
function filmRange(d){
 const e=d.rack.current;
 const full=!e.start&&e.stop===d.book.end;
 return {min:full?FILM_FIRST:e.start,max:full&&d.last.won?d.book.end+FILM_TAIL:e.stop};
}
function filmAt(d){return clamp(Math.round(d.head),0,d.book.end);}
function filmTime(tick,precise=false){
 const t=Math.max(0,Math.floor(tick));
 const row=n=>String(n).padStart(2,'0');
 return Math.floor(t/7200)+':'+row(Math.floor(t/120)%60)+(precise?'.'+row(Math.floor(t*5/6)%100):'');
}
function filmNote(message){
 const d=filmRoom;if(!d)return;
 clearTimeout(d.notice);
 setText('filmNote',message);show('filmNote',true);
 d.notice=setTimeout(()=>{if(d===filmRoom)show('filmNote',false);},2860);
}
function openMatinee(){
 if(mode!=='title')return;
 startSound();
 const d=newCinema(unrollFilm(firstMatinee),'matinee');
 d.head=FILM_FIRST;d.play=true;
 openCinema(d,false);
 ravelCall(.86);
}
function openCinema(d,editing){
 filmRoom=d;
 silenceWeather();clearHands();squallRun=null;camera.clearViewOffset();
 switchTo('cinema');
 show('filmNote',false);show('filmDrop',false);
 const {start,stop}=d.rack.current;
 const cover=d.source==='shared'&&!d.opened&&(d.head<start||d.head>stop);
 d.opened=true;
 filmDisplay(editing||cover);
 if(cover)filmNote('This frame is outside the trim. Play to see the cut.');
 if(AC&&!document.hidden)AC.resume();
}
function editMyFlight(s){
 if(!s||s.book.start||!s.book.end||s!==squallRun)return;
 const fork=s.practice&&filmRoom;
 const host=fork?fork.host:s;
 const {beats}=readClips(s.book);
 const edit=fork?joinEdit(fork.rack.current,s.practice.pivot,beats,s.book.end):flightEdit(beats,s.book.end);
 const shutter=fork?Math.min(s.book.end,s.practice.pivot):Math.max(0,s.book.end-320);
 const d=newCinema({book:s.book,edit,shutter},'own',fork||null,host);
 if(fork)limitTakes(d);
 openCinema(d,true);saveCutSoon(d);
}
function limitTakes(d){
 // Retain the three prior drafts plus the return to the source fight.
 if(d.previous?.previous?.previous)d.previous.previous.previous.previous=null;
}
function holdCinema(damage=false){
 const d=filmRoom;if(!d||mode!=='cinema')return;
 if(damage&&d.job)d.job.cancel=true;
 if(d.play)silenceWeather();
 d.play=false;d.carry=0;d.dirty=true;d.drag=null;
 filmAwake(d);
}
function filmDisplay(editing){
 const d=filmRoom;if(!d)return;
 const {min,max}=filmRange(d);
 if(editing){
    d.trace=false;d.speed=0;
    holdCinema();
    d.head=filmAt(d);
 }else d.head=clamp(d.head,min,max);
 d.editing=editing;d.drag=null;d.hover=false;d.follow=null;
 $('showTrace').setAttribute('aria-pressed',String(d.trace));
 setText('showSpeed',cinemaSpeeds[d.speed]+'×');setText('frameToast','');
 d.repaint=d.dirty=true;d.shot=-1;d.sound=null;d.future=null;
 show('cutting',editing);show('screening',!editing);
 show('savedCut',!!d.saved);
 if(d.saved)setText('savedCut',d.saved);
 document.body.classList.toggle('cutting',editing);
 $('showScrub').min=min;$('showScrub').max=max;$('cutScrub').max=d.book.end;
 const points=[0,...d.beats.filter(a=>a.what==='part').map(a=>a.tick)];
 $('showStars').innerHTML=points.filter(t=>t>min&&t<max).map(t=>
    `<i style="left:${100*(t-min)/(max-min)}%"></i>`).join('');
 $('screening').classList.toggle('fromFile',d.source==='shared');
 $('showBack').querySelector('span').textContent=d.previous?'Original':d.host?'Flight':'Back';
 filmAwake(d,d.play&&d.head<0?0:3.12);
 filmLayout();fit();
 canvas.focus({preventScroll:true});pace.mode='';
 cinemaFrame(0);
}
function cinemaBack(){
 const d=filmRoom;if(!d||d.job)return;
 holdCinema();silenceWeather();
 if(d.editing){filmDisplay(false);return;}
 clearTimeout(d.notice);finishDraft(d);
 if(d.previous){openCinema(d.previous,d.previous.editing);return;}
 camera.clearViewOffset();clearHands();
 if(location.hash==='#film'||location.hash.startsWith('#film=')){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 if(stormScene)stormScene.group.visible=false;
 filmRoom=null;
 if(d.host){
    const s=squallRun=d.host;
    switchTo('squall');rayPanels(s);s.dirty=true;
    if(AC&&s.part==='pause')AC.suspend();
    squallFrame(0,true);
 }else{
    switchTo('title');refreshTitle();
    coverCamera(titleT);draw(0);
    if(!minuteReturn()&&padUI)padFocus($('matinee'));
 }
}
function takeCinema(at,source=null){
 const d=filmRoom;if(!d||d.printing)return;
 let tick=Number.isFinite(at)?at:filmAt(d);
 if(tick===d.book.end&&d.last.outcome)tick=Math.max(0,tick-600);
 const cut=clipFlight(source||d.book,tick);
 if(!cut||cut.q.outcome)return;
 holdCinema();startSound();clearHands();
 document.body.classList.remove('cutting');
 const q=cut.q,s=squallRun=flightSession(q.level,q.seed,d.trace||q.level===0);
 s.q=q;s.book=cut.book;
 s.mark=q.id;s.bar=Math.floor(q.real*2.9);
 s.practice={pivot:q.tick,firstCut:s.book.cuts};s.lead=1.61;
 stormLayer(s,'chase');fit();squallFrame(0,true);
}
function returnToCinema(s){
 if(!s?.practice||!filmRoom)return;
 emptyJet(s);clearHands();
 openCinema(filmRoom,filmRoom.editing);
}
function playCinema(){
 const d=filmRoom;if(!d||d.printing)return;
 if(d.play){holdCinema();cinemaFrame(0);return;}
 startSound();
 const {start,stop}=d.rack.current;
 const {min,max}=d.editing?{min:start,max:stop}:filmRange(d);
 if(d.head>=max||d.head<min)d.head=min;
 d.play=true;d.sound=null;d.carry=0;d.dirty=true;
 filmAwake(d,1.65);
 cinemaFrame(0);
}
function filmSeek(n){
 const d=filmRoom;if(!d||d.printing||!Number.isFinite(n))return;
 const {min,max}=d.editing?{min:0,max:d.book.end}:filmRange(d);
 holdCinema();
 d.head=clamp(Math.round(n),min,max);
 d.carry=0;d.future=d.sound=d.forecast=null;
 d.dirty=true;
 cinemaFrame(0);
}
function nextMoment(d){
 const list=[0,...d.beats.filter(a=>a.what==='part').map(b=>b.tick+65),d.book.end];
 filmSeek(list.find(t=>t>d.head+35)??filmRange(d).max);
}
function filmSample(d,at,trace=false){
 const end=d.book.end,n=clamp(Math.round(at),0,end);
 const q=seekChase(d.book,n);
 let lens,part='chase',time=n/120;
 if(at<0){
    part='arrival';time=(at-FILM_FIRST)/120;
    lens=enterTempest(q,time);
 }else if(at>end){
    part='free';time=(at-end)/120;
    const fade=sat(1-time*1.92);
    q.shine*=fade;q.fierce*=fade;q.hit*=fade;
    lens=leaveTempest(q,time);
 }else{
    lens=trace?{plane:true,route:true}:filmLens(q,d.rack.current.cuts,camera.aspect,CALM);
    if(lens.route)lens.sight=stormForecast(d,q,true);
    if(trace)lens.ghost=cinemaGhost(d,q);
 }
 return {q,lens,part,time};
}
function cinemaSound(d,frame){
 const {q,part,time}=frame;
 if(!d.sound||d.sound.part!==part){
    d.sound={q,part,time,bar:0,beat:0,soundAt:0,mark:q.id,alarm:-1};
 }
 const s=d.sound;s.q=q;s.time=time;
 if(part==='chase')squallSound(s);
 else stormMusic(s);
}
function cinemaFrame(dt){
 const d=filmRoom;
 if(!d||d.printing||noPicture||mode!=='cinema')return;
 if(!d.play&&!d.dirty&&!d.repaint)return;
 if(d.play){
    const stop=d.editing?d.rack.current.stop:filmRange(d).max;
    d.carry+=dt*120*(d.editing?1:cinemaSpeeds[d.speed]);
    const more=Math.floor(d.carry);d.carry-=more;
    d.head=Math.min(stop,d.head+more);
    if(d.head>=stop)holdCinema();
 }
 d.dirty=false;
 const shot=filmSample(d,d.head,!d.editing&&d.trace);
 d.stamp=shot;
 if(d.play)cinemaSound(d,shot);
 stormPicture(shot.q,shot.lens);
 if(d.editing)updateCut(d);
 else updateScreening(d,shot);
 d.repaint=false;
}
$('matinee').onclick=openMatinee;
