/* The race desk lives inside the same prologue as the opening, with a
   separate clock and no way to write an adventure or a film slot. */
function morrowOpen(mail=null,feature=false){
 if(mode!=='title')return;
 const film=morrowCards.film??=morrowTuck();
 if(feature||morrowSameShot(mail,film))mail=film;
 else if(mail)morrowCards.mail=mail;
 const pilots=morrowPilots(morrowCards,-1);
 const pick=mail?pilots.findIndex(x=>x.run===mail):0;
 const d={pilots,pick,finish:null,viewer:null,head:null,poster:true,dirty:true};
 sparkTitle(false,false,d);
 if(feature&&film){
    morrowReview(d);
    morrowFocus($('morrowTry'));
 }
}
function morrowClothes(f){
 const board=!!f.board,race=!!f.race,rescue=!!f.drill?.follow;
 $('sparkFlight').classList.toggle('atMorrow',board);
 $('sparkFlight').classList.toggle('inMorrow',race);
 show('morrowBoard',board);show('morrowCount',false);show('morrowLap',false);
 const skip=$('sparkSkip');
 skip.firstElementChild.textContent=race?'Exit':'Skip';
 skip.setAttribute('aria-label',rescue?'Return to the flight':race?'Exit race':'Skip opening');
 skip.querySelector('use').setAttribute('href',race?'#iNext':'#iSkip');
 $('sparkBreak').querySelector('small').textContent=rescue?'Practice':race?'Race the Dawn':'Prologue';
 $('sparkBreak').querySelector('h2').textContent=rescue?'Silver Feather':f.drill?morrowStation(f.drill.i):race?'Against '+f.race.name:'Catch the Light';
}
function morrowLeave(d){
 morrowUncover(d);
 if(d.still)sunPrintExit(d,true);
 morrowClearNotice(d);show('morrowBoard',false);
 $('sparkFlight').classList.remove('atMorrow','inMorrow');
}
function morrowAudio(){
 const b=$('morrowAudio');
 b.querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 b.setAttribute('aria-label',muted?'Sound on':'Mute sound');
}
function morrowPilot(d){
 return d.pilots[d.pick];
}
function morrowCard(d){
 return d.finish?.run||morrowPilot(d).run;
}
function morrowExit(d){
 if(d.viewer?.cover){sparkEnd(true);return;}
 if(d.still){sunPrintCancel(d);return;}
 morrowClearNotice(d);
 if(d.viewer){morrowCloseView(d);return;}
 if(d.finish){
    const kind=morrowPilot(d).kind,run=morrowPilot(d).run;
    // The previous best is still an opponent on the results page,
    // even when it was beaten. Refresh only on leaving that page.
    d.pilots=morrowPilots(morrowCards,-1);
    d.pick=d.pilots.findIndex(a=>a.run===run||a.kind===kind);
    if(d.pick<0)d.pick=0;
    d.finish=null;morrowBill(d);return;
 }
 sparkEnd(true);
}
function morrowSelect(d,step){
 if(d.finish||d.viewer)return;
 d.pick=(d.pick+step+d.pilots.length)%d.pilots.length;
 morrowBill(d,true);
}
function morrowRow(name,run,precision){
 const row=document.createElement('div');
 const label=document.createElement('strong'),marks=document.createElement('div');
 label.textContent=name;
 const stars=morrowStars(run);
 marks.setAttribute('role','img');
 marks.setAttribute('aria-label',stars.slice(0,6).join(', ')+' points through the stars and '+stars[6]+' on the catch');
 for(const n of stars){
    const dot=document.createElement('i');dot.dataset.points=n;marks.append(dot);
 }
 const score=document.createElement('b'),time=document.createElement('span');
 score.textContent=run.score+' pts';time.textContent=morrowTime(run.time,precision);
 row.append(label,marks,score,time);
 return row;
}
function morrowBill(d,keep=false){
 morrowClearNotice(d);
 const pilot=morrowPilot(d),result=d.finish,run=morrowCard(d),q=run.last;
 const rival=pilot.name,win=result&&morrowDecision(run,pilot.run);
 const who=rival==='Your flight'?'your flight':rival==='Your best'?'your best':rival==='Last run'?'your last run':rival;
 d.poster=true;d.dirty=true;d.head=null;
 d.viewer=null;d.playing=false;
 sparkFlight.race=null;
 show('morrowBill',true);show('morrowViewer',false);show('morrowTitle',false);
 show('morrowPick',!result);show('morrowScores',!!result);show('morrowCast',true);
 $('morrowBoard').classList.toggle('result',!!result);
 $('morrowBoard').classList.remove('viewing');
 $('morrowBack').lastElementChild.textContent=result?'Rivals':'Title';
 $('morrowBack').setAttribute('aria-label',result?'Back to rivals':'Back to title');
 if(result){
    setText('morrowHead',win.title==='Rival won'&&pilot.kind!=='best'&&pilot.kind!=='recent'?rival+' won':win.title);
    setText('morrowRules',win.why);
    const precision=morrowPrecision(run,pilot.run);
    $('morrowScores').replaceChildren(morrowRow('You',run,precision),morrowRow(rival,pilot.run,precision));
    const {i,delta}=morrowLesson(run,pilot.run);
    d.lesson=i;
    const timing=delta&&run.time>pilot.run.time&&pilot.run.score===14;
    setText('morrowWhy',timing?rival+' gained '+morrowTime(delta,precision)+' on the way to star '+(i+1)+'.':
       run.score===14?'Six centres and a silver catch.':morrowAdvice(run,i,padUI?'Y':touchUI?'the wing':'E',padUI?'stick up':touchUI?'a swipe up':'W'));
    $('morrowLearn').lastElementChild.textContent='Try '+(i===6?'the spark':'star '+(i+1));
 }else{
    $('morrowHead').innerHTML='Race the <em>Dawn</em>';
    setText('morrowRules','Catch six stars and a spark. Most points wins. Ties go to the fastest at star six.');
    setText('morrowRank',pilot.label);setText('morrowName',rival);
    $('morrowStats').firstElementChild.textContent=run.score+' / 14';
    $('morrowStats').lastElementChild.textContent=morrowTime(run.time);
    setText('morrowWhy',pilot.kind==='film'?'Choose See frame to try the catch from the film.':'Centre or silver catch +2    ·    Rim or early catch +1');
 }
 $('morrowGo').lastElementChild.textContent=result?'Race again':'Race '+who;
 $('morrowWatch').lastElementChild.textContent=result?'Replay':run.shutter?'See frame':'Watch';
 show('morrowLearn',!!result&&d.lesson>=0&&(run.score<14||pilot.run.score===14&&pilot.run.time<run.time));
 const local=!!result||!['starling','lark'].includes(pilot.kind);
 show('morrowMore',local);
 const link=local&&/^https?:$/.test(location.protocol)&&morrowAddress(run);
 show('morrowLink',!!link);
 $('morrowLink').title='Copy a link to race this flight';
 $('morrowStill').title='Download a playable race PNG';
 const cast=$('morrowCast');
 cast.firstElementChild.textContent=result?'Your flight':'The course';
 cast.lastElementChild.textContent=sparkLanes[+(q.side<0)];
 d.tick=morrowPosterTime(run,d);
 morrowAudio();
 morrowBoardFrame(sparkFlight,0);
 if(!keep)morrowFocus($('morrowGo'));
}
function morrowPosterTime(run,d){
 // A plate from the selected courier's actual line, with the foreground
 // framed for the letterpress title. Show the catch on the return page.
 if(d.finish)return run.catchAt-25;
 if(morrowPilot(d).kind==='film')return run.shutter;
 return run.last.side<0?run.splits[1].tick-183:run.splits[2].tick-77;
}
function morrowBoardFrame(f,dt){
 const d=f.board;
 if(d.playing&&dt>0)morrowAdvance(d,dt);
 const cover=d.viewer?.cover;
 if(cover&&dt>0&&cover.time<5){cover.time=Math.min(5,cover.time+Math.min(.1,dt));d.dirty=true;}
 const size=canvas.width+'x'+canvas.height;
 if(!d.dirty&&d.size===size){
    if(d.still)sunPrintFrameStep(d);
    return;
 }
 if(d.still)sunPrintResize(d.still);
 const run=morrowCard(d);
 const tick=clamp(Math.round(d.tick),Math.ceil(sparkLaunch*120)+1,run.tape.ticks-1);
 const before=d.head?.q.tick;
 const old=d.viewer&&d.playing&&d.head?{...d.head.q}:null;
 const snap=d.size!==size||!d.head||d.poster||tick<before||tick-before>19;
 const study=d.viewer?.study;
 d.head=study?morrowStudySeek(study,tick):morrowSeek(run,tick,d.head);
 d.size=size;d.dirty=false;
 // Calm keeps the same composed portrait, with a stationary eye.
 // The render-only flag never travels back into the stored take.
 f.q=cover&&CALM?{...d.head.q,stillCover:true}:d.head.q;
 if(snap)morrowResetPose(f.q);
 morrowPaint(f.q,snap?.2:(tick-before)/120);
 if(d.viewer&&!cover){morrowMeter(d);morrowListen(d,old);}
 if(d.still)sunPrintFrameStep(d);
}
function morrowResetPose(q){
 if(sparkStage)for(const w of sparkStage.ribbons)w.history=null;
 closeFolds();letter.open=+q.open;POSE.sq=0;
 for(const k of jointKeys)POSE.a[k]=0;
}
function morrowPaint(q,delta){
 const was=liveT;
 try{
    liveT=q.tick/120-delta;
    sparkPaint(q,delta);
 }finally{liveT=was;}
}
function morrowHold(d){
 if(d.playing){d.playing=false;morrowPlayIcon(d);}
}
function morrowFocus(el){
 const board=$('morrowBoard');
 for(const e of board.querySelectorAll('.sel'))e.classList.remove('sel');
 if(padUI)el.classList.add('sel');
 el.focus({preventScroll:true});
 el.scrollIntoView({block:'nearest',inline:'nearest'});
}
function morrowClearNotice(d){
 clearTimeout(d.note);show('morrowNote',false);
}
function morrowNotice(d,message){
 if(d!==sparkFlight?.board)return;
 clearTimeout(d.note);
 setText('morrowNote',message);show('morrowNote',true);
 d.note=setTimeout(()=>{if(d===sparkFlight?.board)show('morrowNote',false);},4350);
}
$('morrowReel').onclick=()=>studioPlay(()=>morrowOpen());
$('morrowAudio').onclick=()=>{toggleAudio();morrowAudio();};
$('morrowBack').onclick=()=>morrowExit(sparkFlight.board);
$('morrowPrev').onclick=()=>morrowSelect(sparkFlight.board,-1);
$('morrowNext').onclick=()=>morrowSelect(sparkFlight.board,1);
$('morrowGo').onclick=()=>morrowStart(sparkFlight.board);
$('morrowWatch').onclick=()=>morrowReview(sparkFlight.board);
$('morrowLearn').onclick=()=>{
 const d=sparkFlight.board;
 morrowReview(d,d.lesson);
};
