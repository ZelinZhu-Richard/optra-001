/* The result sheet stays attached to the real defeat the whole time. */
function foldSheetOpen(){
 const s=mode==='duel'&&duel?.study;
 $('duelLens').classList.toggle('foldStudy',!!s);
 show('foldCoach',!!s);
}
function startFoldStudy(timed){
 const plan=duel?.review?.plan;
 if(mode!=='duelResult'||!plan)return;
 const s=foldPractice(plan.tape,plan.fold,timed);
 if(!s)return;
 startSound();sfx('fold');
 clearHands();clearFence();inkLayer.at=-1;fightingTuck.arc.clear();
 s.axis=toward(s.d.p,s.d.b);
 duel.study=s;duel.cut=true;duel.accum=0;
 setCourtScreen('duel');
 drawCourt(s.d,0);
}
function finishFoldStudy(){
 const s=duel?.study;
 if(!s)return;
 if(s.phase==='done'){
    const {reason,perfect,timed,hit,reply,fold,enter}=s;
    duel.correction={reason,perfect,timed,hit,reply,fold,enter,lead:s.last.real-enter};
 }
 duel.study=null;duel.accum=0;duel.cut=true;
 clearHands();inkLayer.at=-1;fightingTuck.arc.clear();
 setCourtScreen('duelResult');drawCourt(duel.poster,0);
 if(AC&&!document.hidden)AC.resume();
}
function foldStudyAction(key){
 const s=duel?.study;
 if(!s||mode!=='duel')return;
 const x=clamp((+down.has('r'))-(+down.has('l'))+stick.mx+controller.frame.x,-1,1);
 const y=clamp((+down.has('f'))-(+down.has('b'))+stick.my+controller.frame.y,-1,1);
 if(foldAttempt(s,key,x,y))foldCoach(s);
}
function foldStudyFrame(dt){
 const s=duel.study,prior=s.phase,previous=s.d.real;
 duel.accum+=dt*(!CALM&&!s.timed&&prior==='roll'?.68:1);
 while(duel.accum>=DUEL_DT){
    duel.accum-=DUEL_DT;
    foldPracticeStep(s);
    if(s.phase==='done'){finishFoldStudy();return;}
 }
 const audible=AC&&!muted&&AC.state==='running';
 if(audible&&prior==='lead'){
    for(let i=2;i>=0;i--){
       const chime=s.gate[0]-.361*i;
       if(previous<chime&&s.d.real>=chime)tine(i?546:819,i?.056:.091,0,i?.68:1.3);
    }
 }
 if(audible&&prior!==s.phase&&s.phase==='reply'){tine(675,.063,0,.84);tine(901,.059,.056,1.2);}
 for(const e of s.d.events)if(e.id>s.played){
    s.played=e.id;
    if(e.type!=='free'&&e.type!=='fall')markSound(s.d,e);
 }
 secondRingSound(s);
 drawCourt(s.d,dt);
}
$('foldHit').addEventListener('pointerdown',e=>{
 if(mode!=='duel'||!duel?.study)return;
 e.preventDefault();
 foldStudyAction(duel.study.phase==='reply'?duel.study.reply:'roll');
});
$('foldHit').addEventListener('click',e=>{
 if(!e.detail&&duel?.study)foldStudyAction(duel.study.phase==='reply'?duel.study.reply:'roll');
});
