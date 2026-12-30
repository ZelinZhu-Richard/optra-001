/* One moment in the practice viewer belongs to this pilot. The original
   letter stays in morrowCard, so Try again always starts from star six. */
function morrowStudyDesk(d,b){
 const v=d.viewer,slide=$('morrowSlide'),photo=$('sunFrame');
 show('morrowMarks',!b);show('morrowPrint',!b);
 show('morrowFollow',!!b);$('morrowSeek').classList.toggle('caught',!!b);
 show('morrowStudy',!!b);show('studySwap',!!v.recall);
 photo.title=b?'Photograph practice · F':'Make a playable photograph · F';
 if(b){
    const q=b.frames[b.hero-b.start],guide=$('morrowHint');
    v.station=6;v.trial=true;
    d.tick=b.hero;
    slide.min=Math.max(b.start,morrowStudyCue(b)-175);
    slide.max=b.hero;
    $('morrowTitle').firstElementChild.textContent='Your practice';
    guide.firstElementChild.textContent=q.save===1&&b.pressed>b.last?'Late catch · 1':morrowGrade(6,Math.max(0,q.save));
    guide.lastElementChild.textContent=morrowStudyMark(b);
    $('studyBeat').lastElementChild.textContent=b.pressed?'Your beat':'Silver';
    $('studyBeat').title=b.pressed?'See the ring just before you pressed':'Go to the start of silver';
    $('studyTurn').title='Return to the full flight';
    $('morrowTry').lastElementChild.textContent='Try again';
    $('morrowTry').setAttribute('aria-label','Practise the catch again');
 }
 v.low=+slide.min;v.high=+slide.max;
}
function morrowStudyMeter(b,q){
 const tick=morrowStudyCue(b);
 const on=Math.abs(q.tick-tick)<8;
 $('studyBeat').setAttribute('aria-pressed',String(on));
 $('studyGrip').setAttribute('aria-pressed',String(q.tick===b.hero));
 const sign=$('morrowHands').lastElementChild;
 if(on){sign.textContent=b.pressed?'Beat':'Silver';sign.hidden=false;}
}
$('studyBeat').onclick=()=>{
 const d=sparkFlight.board,b=d.viewer.study;
 morrowSeekTo(d,morrowStudyCue(b));
};
$('studyGrip').onclick=()=>{
 const d=sparkFlight.board;
 morrowSeekTo(d,d.viewer.study.hero);
};
$('studyTurn').onclick=()=>{
 const d=sparkFlight.board,{study,rate}=d.viewer,tick=d.head.q.tick;
 morrowReview(d,6,1,null,{study,tick,rate});
 morrowFocus($('studySwap'));
};
$('studySwap').onclick=()=>{
 const d=sparkFlight.board,{study,tick,rate}=d.viewer.recall;
 morrowReview(d,6,rate,study);
 if(tick!==study.hero)morrowSeekTo(d,tick);
 morrowFocus($('studyTurn'));
};
