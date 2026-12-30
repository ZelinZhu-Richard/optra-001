/* The scoring clock starts at the seal. The viewer starts where Tuck
   leaves it. Hands, diamonds and sound all read the same flight. */
function morrowReview(d,station,rate=1,study=null,recall=null){
 morrowClearNotice(d);
 const f=sparkFlight,run=morrowCard(d),solo=!d.finish;
 const pilot=morrowPilot(d);
 const picked=Number.isInteger(station);
 d.tick=picked?morrowSight(run,station):run.shutter||morrowTakeoff(run,0);
 d.poster=false;d.dirty=true;d.head=null;
 d.viewer={rate,station:-1,study,recall};
 d.playing=!picked&&!run.shutter&&!CALM;f.board=d;
 f.race=solo||study?null:{run:pilot.run};
 if(f.race&&!CALM&&sparkStage){
    const v=sparkStage.rival||(sparkStage.rival=morrowGlass(sparkStage.root));
    f.race.trail=morrowTrail(v,f.race);
 }
 show('morrowBill',false);show('morrowViewer',true);show('morrowTitle',true);show('morrowCast',false);
 $('morrowBoard').classList.add('viewing');
 $('morrowBack').lastElementChild.textContent=solo?'Rivals':'Result';
 $('morrowBack').setAttribute('aria-label',solo?'Back to rivals':'Back to result');
 const title=$('morrowTitle');
 title.firstElementChild.textContent=solo&&pilot.kind==='film'?pilot.label:solo?pilot.name:'Your flight';
 title.lastElementChild.textContent=sparkLanes[+(run.last.side<0)];
 const slide=$('morrowSlide');
 slide.min=morrowTakeoff(run,0);
 slide.max=run.tape.ticks-1;
 setText('morrowRate',rate+'×');
 const rack=$('morrowMarks');
 rack.replaceChildren();
 morrowStars(run).forEach((grade,i)=>{
    const b=document.createElement('button');
    b.dataset.points=grade;
    b.setAttribute('aria-label',morrowStation(i)+' · '+grade+' of 2 points');
    b.innerHTML='<i aria-hidden="true"></i><span>'+(i===6?'Catch':String(i+1))+'</span>';
    b.onclick=()=>morrowJump(d,i);
    rack.append(b);
 });
 morrowStudyDesk(d,study);
 if(recall)d.tick=morrowStudyCompare(run,recall.study,recall.tick);
 morrowPlayIcon(d);
 morrowBoardFrame(f,0);
 morrowFocus($(picked?'morrowTry':'morrowPlay'));
}
function morrowCloseView(d){
 morrowHold(d);
 const f=sparkFlight;
 f.race=null;
 morrowBill(d,true);morrowFocus($('morrowWatch'));
}
function morrowPlayIcon(d){
 const b=$('morrowPlay');
 b.setAttribute('aria-label',d.playing?'Pause':'Play');
 b.querySelector('use').setAttribute('href',d.playing?'#iHold':'#iPlay');
 if(!d.playing){hillQuiet();silenceWeather();}
}
function morrowSeekTo(d,tick){
 morrowClearNotice(d);morrowHold(d);
 if(!d.viewer.study){d.viewer.trial=false;d.viewer.station=-1;}
 d.tick=clamp(Math.round(tick),d.viewer.low,d.viewer.high);
 d.dirty=true;
 morrowBoardFrame(sparkFlight,0);
}
function morrowJump(d,i){
 const to=clamp(i,0,6);
 if(d.viewer.study){morrowReview(d,to);return;}
 morrowSeekTo(d,morrowSight(morrowCard(d),to));
}
function morrowToggle(d){
 const v=d.viewer;
 d.playing=!d.playing;
 if(d.playing){
    morrowClearNotice(d);
    if(!v.study){v.station=-1;v.trial=false;}
    startSound();
    if(d.tick>=v.high){
       d.tick=v.low;
       d.dirty=true;d.head=null;
    }
 }
 morrowPlayIcon(d);
}
function morrowRate(d){
 const rates=[1,.5,.25];
 const v=d.viewer;
 v.rate=rates[(rates.indexOf(v.rate)+1)%rates.length];
 setText('morrowRate',v.rate+'×');
}
function morrowAdvance(d,dt){
 const end=d.viewer.high;
 d.tick=Math.min(end,d.tick+Math.min(.1,dt)*120*d.viewer.rate);
 d.dirty=d.dirty||d.head?.q.tick!==Math.round(d.tick);
 if(d.tick===end)morrowHold(d);
}
function morrowMeter(d){
 const {q,run}=d.head,v=d.viewer;
 const input=d.head.hand||morrowHand(d.head),grip=$('morrowHands');
 const i=v.study?6:morrowCurrent(run,q.tick);
 const time=morrowTime(q.tick);
 const slide=$('morrowSlide');
 slide.value=q.tick;
 const text=v.study?(q.tick===morrowStudyCue(v.study)?(v.study.pressed?'Your beat':'Silver'):
    q.tick===v.study.hero?'The catch':'Practice'):morrowPoints(q)+' points';
 slide.setAttribute('aria-valuetext',time+' · '+text);
 slide.style.setProperty('--play',((q.tick-slide.min)/(slide.max-slide.min)*100).toFixed(3)+'%');
 setText('morrowTime',time);
 grip.firstElementChild.firstElementChild.style.transform='translate('+16*input.steer+'px,'+-16*input.dive+'px)';
 const sign=morrowSignal(q);
 grip.lastElementChild.textContent=sign;
 grip.lastElementChild.hidden=!sign;
 grip.children[1].textContent=!q.open?'':Math.abs(input.steer)>.15?(input.steer<0?'Left':'Right'):
    Math.abs(input.dive)>.15?(input.dive>0?'Dive':'Climb'):'Glide';
 if(v.study){morrowStudyMeter(v.study,q);return;}
 const hands=padUI?'pad':touchUI?'touch':'key';
 if(v.trial||i===v.station&&hands===v.hands)return;
 v.hands=hands;v.station=i;
 morrowRescueButton(i===6,false);
 const rack=$('morrowMarks');
 Array.from(rack.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 const guide=$('morrowHint');
 guide.firstElementChild.textContent=morrowStation(i);
 guide.lastElementChild.textContent=morrowAdvice(run,i,padUI?'Y':touchUI?'the wing':'E',padUI?'stick up':touchUI?'a swipe up':'W');
 const b=$('morrowTry');
 b.lastElementChild.textContent=i===6?'Try catch':'Try star '+(i+1);
 b.setAttribute('aria-label','Practise '+morrowStation(i));
}
function morrowListen(d,old){
 if(!old||!d.playing)return;
 const q=d.head.q;
 if(q.tick<=old.tick)return;
 if(!old.open&&q.open)sparkAccent(q,'unfold');
 if(!old.beat&&q.beat&&!q.save)sparkAccent(q,'beat');
 if(!old.side&&q.side)sparkAccent(q,'turn',q.side);
 if(old.next<q.next&&q.marks[old.next])sparkAccent(q,'thread',q.marks[old.next]);
 if(!old.save&&q.save)sparkAccent(q,q.save<0?'assist':'rescue',q.save);
 sparkScore(q);
}
$('morrowSlide').oninput=e=>morrowSeekTo(sparkFlight.board,Number(e.target.value));
$('morrowPlay').onclick=()=>morrowToggle(sparkFlight.board);
$('morrowRate').onclick=()=>morrowRate(sparkFlight.board);
$('morrowTry').onclick=()=>{
 const d=sparkFlight.board;
 morrowStart(d,d.viewer.station);
};
