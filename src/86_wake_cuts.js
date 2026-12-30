/* Three Cuts is a rehearsal. Tuck flies the route while the player
   decides when to cut. Leaving it drops all three decisions. */
function wakeCutInvite(){
 if(mode!=='title'||noPicture||document.querySelector('dialog[open]'))return false;
 openWakeReel();
 if(!wakeTrip?.race||wakeTrip.part!=='cover')return false;
 wakeCutEnter(wakeTrip,true);
 return true;
}
function wakeCutEnter(f,ready=false){
 if(f?.part!=='cover'||!f.race)return;
 wakeFreeHands(f);
 f.part='cuts';f.cuts={run:wakeCutsNew(),hold:CALM,freeze:false,sheet:'',hint:0};
 f.score=null;f.q=f.cuts.run.q;f.view.wings=null;
 show('wakeCover',false);show('wakeReel',false);
 show('wakeField',false);show('wakePanel',false);
 show('wakeCutter',true);show('wakeVolume',true);
 wakeCutPage(f,ready?'ready':'');
}
function wakeCutClear(f){
 if(!f?.cuts)return;
 wakeFreeHands(f);show('wakeCutter',false);
 f.cuts=null;
}
function wakeCutExit(){
 const f=wakeTrip;
 if(f?.part!=='cuts')return;
 wakeReturn();$('wakeCutPick').focus({preventScroll:true});
}
function wakeCutJoin(){
 const f=wakeTrip;
 if(f?.part!=='cuts'||f.cuts.sheet||f.q.knots===3)return;
 f.race.cross=f.q;
 wakeCutClear(f);
 wakeLaunch();
}
function wakeCutPage(f,sheet){
 const c=f.cuts,r=c.run;
 c.sheet=sheet;c.freeze=false;
 wakeFreeHands(f);f.clock=0;f.score=null;
 show('cutRide',!sheet);show('cutSlab',!!sheet);
 if(sheet){
    hillQuiet();silenceWeather();
    const done=sheet==='result',start=sheet==='ready',miss=wakeCutsFirstMiss(r),win=wakeTwinLights(r.q);
    const key=padUI?'Press Y':touchHints()?'Tap':'Press E';
    const action=key+' when the ring turns silver.';
    setText('cutTitle',start?'Three Cuts':!done?'Flight paused':win?'Twin Lights':'One light');
    setText('cutRead',start?'Tuck flies. '+action+' Hit all three to bring both birds home.':
       !done?action+' Pause on silver to hold each ring until you’re ready.':
       win?'“I lit a lamp for one lost bird. Two came home.”  — The night clerk':
       r.q.marks+' of 3 on silver. '+wakeCutNames[miss]+(r.marks[miss]?' was early.':' slipped past.')+' Try again from there.');
    setText('cutGo',start?'Play three cuts':!done?'Resume':win?'Fly again':'Retry '+wakeCutNames[miss]);
    show('cutReset',!start&&!(done&&win));
    $('cutHold').setAttribute('aria-pressed',String(c.hold));
    $('cutSlab').scrollTop=0;
    $('cutGo').focus({preventScroll:true});
 }else{
    startSound();
    canvas.focus({preventScroll:true});
 }
 wakeBindings();wakeCutDraw(f);
}
function wakeCutPause(f,on){
 const c=f.cuts;
 if(on&&!c.sheet)wakeCutPage(f,'pause');
 else if(!on&&c.sheet==='pause')wakeCutPage(f,'');
}
function wakeCutRestart(f,fromMiss){
 if(f?.part!=='cuts')return;
 const c=f.cuts;
 c.run=fromMiss?wakeCutsRetry(c.run):wakeCutsNew();
 f.q=c.run.q;c.hint=0;f.view.wings=null;
 wakeCutPage(f,'');
}
function wakeCutDraw(f){
 const c=f.cuts,r=c.run,q=r.q;
 wakePicture(f.view,c.sheet==='ready'?{...q,t:25,at:185,jacket:true}:q);
 const stamps=$('cutCoins');
 const key=r.marks.join('/')+' '+q.phase;
 if(stamps.dataset.print!==key){
    stamps.dataset.print=key;
    const labels=r.marks.map((v,k)=>{
       const word=v===null?k===q.phase?'next':'waiting':['missed','early','silver'][v];
       stamps.children[k].dataset.stamp=word;
       return wakeCutNames[k]+' '+word;
    });
    stamps.setAttribute('aria-label',labels.join(', '));
 }
 if(c.sheet)return;
 const ring=$('cutTap'),phase=wakeCutsLine(r),name=wakeCutNames[q.phase];
 const prompt=wakeCutsFeedback(r),first=r.head<318,prepare=wakeCutsDive(q.phase)-r.head;
 const waiting=!phase&&!prompt;
 const keyText=padUI?'Y':touchHints()?'Tap':'E';
 const on=!!(first||phase||prompt||prepare>=0&&prepare<154);
 const missed=wakeCutsFirstMiss(r);
 show('cutJoin',q.knots<3);
 show('cutAgain',missed>=0);
 if(missed>=0){
    const word='Retry '+wakeCutNames[missed],label=$('cutAgain').lastElementChild;
    if(label.textContent!==word)label.textContent=word;
 }
 if(!on||waiting){
    show('cutTap',false);
    const lead=keyText==='Tap'?'Tap':'Press '+keyText;
    setText('cutHint',first?'Tuck flies. '+lead+' on silver.':on?name+' ahead':q.state==='dawn'&&q.t>388?(wakeTwinLights(q)?'Two birds home':'One light still burning'):'');
    return;
 }
 show('cutTap',true);
 const silver=phase?.rank===2;
 const flag=silver?'silver':prompt?'struck':'wait';
 if(ring.dataset.state!==flag)ring.dataset.state=flag;
 const sweep=$('cutSweep');
 sweep.style.strokeDashoffset=phase?String(100*phase.span):'0';
 setText('cutSay',prompt?name+' · '+prompt:silver?'Cut now':name+' · Wait');
 setText('cutKey',keyText);show('cutKey',!prompt);
 setText('cutHint',prompt?(prompt==='Silver'?'':prompt==='Early'?'Wait for silver':'Cut when the ring turns silver'):
    silver?(c.hold?'Paused on silver':''):r.head<c.hint?'Too soon. Watch the ring.':'Cut on silver');
}

function wakeCutTap(f){
 if(f?.part!=='cuts'||f.cuts.sheet)return;
 const c=f.cuts;
 if(!wakeCutsRank(c.run)){
    if(wakeCutsOpen(c.run))c.hint=c.run.head+46;
    return;
 }
 f.beat=true;
}
function wakeCutFrame(f,dt){
 const c=f.cuts,r=c.run;
 if(c.sheet||c.freeze&&!f.beat)return;
 if(c.freeze){c.freeze=false;startSound();}
 f.clock+=Math.min(.1,dt);
 const tell=(e,k)=>wakeAccent(f.q,e,k);
 while(f.clock>=STEP&&r.head<wakeReelEnd){
    if(!f.beat&&c.hold&&wakeCutsDue(r)){
       c.freeze=true;f.clock=0;hillQuiet();silenceWeather();break;
    }
    wakeCutsStep(r,f.beat,tell);
    f.beat=false;f.clock-=STEP;
 }
 if(r.head>=wakeReelEnd){wakeCutPage(f,'result');return;}
 if(!c.freeze)wakeScore(f);
 wakeCutDraw(f);
}
function wakeCutBack(f){
 const pane=f.cuts.sheet;
 if(pane==='ready'||pane==='result')wakeCutExit();
 else wakeCutPause(f,!pane);
}
function wakeCutMove(f,d){
 const pane=f.cuts.sheet;
 const ids=pane?['cutGo','cutReset','cutHold','cutLeave','wakeVolume']:
    ['cutStand','cutJoin','wakeVolume','cutTap','cutAgain'];
 const options=ids.map($).filter(b=>!b.hidden);
 const pos=options.indexOf(document.activeElement);
 const n=pos<0?(d<0?options.length-1:0):(pos+d+options.length)%options.length;
 options[n].focus({preventScroll:true});
 options[n].scrollIntoView({block:'nearest',inline:'nearest'});
}
function wakeCutKey(f,e){
 const k=e.code;
 const dir=['ArrowLeft','ArrowUp'].includes(k)?-1:['ArrowRight','ArrowDown'].includes(k)?1:0;
 if(k==='Tab'||dir){
    e.preventDefault();wakeCutMove(f,dir||(e.shiftKey?-1:1));return;
 }
 const command=['Space','Enter','KeyE','KeyJ'].includes(k);
 if(!command&&!['Escape','KeyP','KeyK','KeyR','KeyT'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='Escape'||k==='KeyP'||k==='KeyK'){wakeCutBack(f);return;}
 if(k==='KeyR'){wakeCutRestart(f,wakeCutsFirstMiss(f.cuts.run)>=0);return;}
 if(k==='KeyT'){wakeCutJoin();return;}
 const button=document.activeElement;
 if((k==='Enter'||k==='Space')&&button?.matches('#inkWake button')&&button.getClientRects().length)button.click();
 else if(f.cuts.sheet)$('cutGo').click();
 else wakeCutTap(f);
}
function wakeCutPad(f,s){
 const tap=s.tap;
 if(tap&(PAD.menu|PAD.b)){wakeCutBack(f);return;}
 if(s.nav){wakeCutMove(f,s.nav==='left'||s.nav==='up'?-1:1);return;}
 if(f.cuts.sheet){
    if(tap&PAD.a){
       const b=document.activeElement;
       if(b?.matches('#inkWake button')&&b.getClientRects().length)b.click();
       else $('cutGo').click();
    }
    return;
 }
 if(tap&PAD.rb)wakeCutJoin();
 else if(tap&PAD.lb&&wakeCutsFirstMiss(f.cuts.run)>=0)wakeCutRestart(f,true);
 else if(tap&PAD.a&&document.activeElement?.matches('#inkWake button')&&document.activeElement.getClientRects().length)document.activeElement.click();
 else if(tap&(PAD.y|PAD.a|PAD.x))wakeCutTap(f);
}
$('wakeCutPick').onclick=()=>wakeCutEnter(wakeTrip);
$('cutStand').onclick=()=>wakePause(true);
$('cutJoin').onclick=wakeCutJoin;
$('cutHold').onclick=()=>{
 const c=wakeTrip?.cuts;
 if(!c)return;
 c.hold=!c.hold;
 $('cutHold').setAttribute('aria-pressed',String(c.hold));
};
$('cutGo').onclick=()=>{
 const f=wakeTrip;if(!f?.cuts)return;
 if(f.cuts.sheet==='result')wakeCutRestart(f,true);
 else wakeCutPage(f,'');
};
$('cutAgain').onclick=()=>wakeCutRestart(wakeTrip,true);
$('cutReset').onclick=()=>wakeCutRestart(wakeTrip,false);
$('cutLeave').onclick=wakeCutExit;
$('cutTap').onclick=e=>{if(!e.detail)wakeCutTap(wakeTrip);};
$('cutRide').onpointerdown=e=>{
 if(e.isPrimary===false||e.button!==0||e.target.closest('button:not(#cutTap)'))return;
 e.preventDefault();
 wakeCutTap(wakeTrip);
};
