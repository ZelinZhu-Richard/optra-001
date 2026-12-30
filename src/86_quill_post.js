/* The playable copy is an explicit choice. An ordinary Last cut
   photograph still carries pixels only. Check again after the last
   asynchronous step so cancelling the shutter cannot produce a file. */
async function quillCheck(item,valid){
 if(!item)return null;
 const w=quillWorker(item);
 let wall=performance.now();
 while(valid()){
    const ok=quillAdvance(w);
    if(ok)return ok>0?w:null;
    if(performance.now()-wall>=7){
       await new Promise(resolve=>requestAnimationFrame(resolve));
       wall=performance.now();
    }
 }
 return null;
}
async function quillPrint(q,job,file,here){
 const bytes=quillPack(duel,q);
 if(!bytes||file.size+12+bytes.length>cardPngLimit)throw Error('Print too large');
 const page=stampPng(new Uint8Array(await file.arrayBuffer()),bytes);
 if(!here())return;
 const item=readPaperPng(page,quillMaxBytes,quillRead);
 const check=await quillCheck(item,here);
 if(!here())return;
 if(!check)throw Error('Cannot reproduce duel');
 const name='Deckle-'+q.name+'-Challenge.png';
 job.deliver(new Blob([page],{type:'image/png'}),name,'Take over the last cut against '+q.name);
}
function quillLabels(q,busy){
 const b=$('lastPost'),save=$('lastSave'),mail=duel.mail;
 const {width,height}=q.photo.box;
 const label=[busy,!!mail,q.playable,!!duel.pen,width,height].join('/');
 if(label===q.postLabel)return;
 q.postLabel=label;
 show('lastPrint',!!mail&&!busy);
 const canPost=duel.pen?.ticks===Math.round(duel.d.real*120)&&duel.pen?.ticks>0;
 show('lastPost',!busy&&(!!mail||canPost));
 show('lastLink',!busy&&q.playable&&/^https?:$/.test(location.protocol));
 if(busy)return;
 if(mail){
    b.removeAttribute('aria-pressed');
    b.lastElementChild.textContent='Take over';
    b.title='Try to beat this finish · T';
 }else{
    b.setAttribute('aria-pressed',String(!!q.playable));
    b.lastElementChild.textContent='Playable';
    b.title='Include duel controls in the photo · T';
 }
 const res=Math.max(width,height)<3840?'HD':'4K';
 save.lastElementChild.textContent=q.playable?'Save duel':'Save '+res;
 save.title='Save '+width+' × '+height+(q.playable?' playable':'')+' PNG · P';
}
function quillPortrait(q){
 const {at,view}=duel.mail.item;
 lastCutHold(q);
 Object.assign(q,view);q.still=CALM||view.still;
 q.beforePose=null;q.fromPrint=true;
 lastCutSeek(q,at);
}
$('lastPrint').onclick=()=>{
 if(duel?.mail&&duel.edit&&!duel.edit.photo.job)quillPortrait(duel.edit);
};
function quillToggle(){
 const a=duel,q=a?.edit;
 if(!q||q.photo.job)return;
 if(a.mail){quillStart(a.mail);return;}
 if(!a.pen?.ticks||a.pen.ticks!==Math.round(a.d.real*120))return;
 q.playable=!q.playable;
 lastCutMeter(q);
}
$('lastPost').onclick=quillToggle;
function quillSeconds(n){return (Math.abs(n)/120).toFixed(3)+' s';}
function quillClock(a){
 const {lead}=quillScore(a.race,a.d);
 const hp=quillRival(a.race,Math.round(a.d.real*120));
 if(a.otherHp!==hp){
    a.otherHp=hp;
    $('quillMark').style.left=100*hp/a.d.card.hp+'%';
 }
 return (lead<0?'+':'')+(Math.abs(lead)/120).toFixed(2);
}
// Only the title admits an outside duel. No invitations, save slots,
// weather, journey seals or stored best times belong to a borrowed cut.
function quillOpen(w,cup=null){
 if(mode!=='title'||duel||noPicture)return;
 startSound();resetRun();freshJournal();trip.kind='quill';prepScene();
 const race=quillRace(w);
 moveCourt(w.item.index);
 if(cup)race.cup=cup;
 if(cup&&!cup.single)quillStart(race);
 else quillShow(race);
}
function quillShow(race){
 const {item,tape}=race;
 clearHands();
 if(duel)clearFence();
 const d=duelPicture(tape.at(-1));
 duel=contestState(d.index,d.level,d);
 duel.mail=race;duel.tape=tape;duel.pen=null;
 inkLayer.at=-1;fightingTuck.arc.clear();
 switchTo('duelResult');lastCutOpen();
 if(AC&&!document.hidden)AC.resume();
}
function quillStart(race){
 if(noPicture)return;
 if(duel?.edit){
    lastCutLost(duel.edit);show('lastTable',false);
 }
 startSound();clearHands();clearFence();
 const a=quillAttempt(race),{d}=a;
 duel=Object.assign(contestState(d.index,d.level,d),a,{
    race,waiting:true,played:d.next,sceneT:d.time
 });
 inkLayer.at=-1;fightingTuck.arc.clear();
 setCourtScreen('duel');drawCourt(d,0);
}
function quillWaiting(a){
 const {d}=a,f=controller.frame;
 if(!down.size&&!(a.pen?.taps?.length>1)&&!d.input.press&&!d.input.held&&
    d.next===a.race.before.at(-1).next&&Math.hypot(stick.mx,stick.my)<.14&&Math.hypot(f.x,f.y)<.14){
    const key=[canvas.width,canvas.height,camera.aspect,touchUI,padUI,CALM].join('/');
    if(a.still!==key){a.still=key;a.cut=true;drawCourt(d,0);}
    return true;
 }
 a.waiting=false;
 return false;
}
function quillLeave(){
 const race=duel.mail||duel.race,cup=race?.cup;
 clearFence();clearHands();hillQuiet();
 court.root.visible=false;camera.clearViewOffset();inkLayer.at=-1;fightingTuck.arc.clear();
 if(location.hash.startsWith('#quill-')||location.hash==='#quill'){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 duel=null;foldSheetOpen();goHome();
 if(cup)cupOpen(cup.viaStudio,cup.full,cup.single?race.item.index:-1,cup.shared);
 else $('titleFiles').focus({preventScroll:true});
}
function quillChoice(pick){
 const race=duel.race;
 if(pick==='retry')quillStart(race);
 else if(pick==='cupNext'&&race.cup)cupAdvance();
 else if(pick==='cupAgain'&&race.cup)cupAgain();
 else if(pick==='original')quillShow(race);
 else if(pick==='home')quillLeave();
 else return false;
 return true;
}
function quillSheet(next){
 const {d,race}=duel,{ticks,lead,hurt,won,ahead}=quillScore(race,d);
 const pause=next==='duelPause';
 const title=pause?d.card.name:!won?'Try another fold':ahead?'A faster finish':lead===0?'An exact tie':'A new ending';
 const target=quillSeconds(race.length);
 const reply=duel.pen?' Open Last cut and turn on Playable to send yours back.':'';
 const result=!won?INK_MOVES[d.record.lastMove]?.advice||d.card.tip:
    (lead===0?'You matched the original cut.':quillSeconds(lead)+(ahead?' faster than ':' behind ')+'the original cut.')+reply;
 const line=pause?'Finish before the clock reaches zero. The blue diamond follows the original hit points. Your adventure stays on the island.':result;
 $('duelSheet').innerHTML=`<div class="row spread"><span class="cap">Pass the quill</span>
    <span class="fightClock">${quillSeconds(ticks)}</span></div>
    <h2 id="challengeName">${title}</h2><p class="lore">${line}</p>
    ${pause?fightControls():`<div class="fightResult quillTimes">
      <div><b>${target}</b>original</div><div><b>${quillSeconds(ticks)}</b>your time</div>
      <div><b>${hurt}</b>damage</div></div>`}
    ${pause?`<div class="row duelPref"><button class="alt" id="fenceMute">${muted?'Sound off':'Sound on'}</button>
    <button class="alt" id="fenceCalm">${CALM?'Calm camera':'Full motion'}</button>
    <button class="alt" data-duel="retry">Retry</button></div>`:''}
    <div class="courtChoices"><button id="duelMain" class="go" data-duel="${pause?'resume':'retry'}">
    ${pause?'Resume duel':'Try again'} <svg><use href="#iArrow"/></svg></button></div>
    <div class="row underDuel"><button data-duel="original">Original cut</button><button data-duel="home">Game menu</button></div>`;
 if(race.cup)cupScoreSheet(pause);
 $('duelPanel').scrollTop=0;
 $('duelMain').focus({preventScroll:true});
}

$('lastLink').onclick=async()=>{
 const q=duel?.edit;
 if(!q?.playable||q.photo.job||!/^https?:$/.test(location.protocol))return;
 lastCutHold(q);lastCutFrame(q,0);
 const code=quillCode(quillPack(duel,q));
 let note='Too long for a link. Save a playable PNG.';
 if(code){
    try{
       await navigator.clipboard.writeText(location.origin+location.pathname+'#quill-'+code);
       note='Link copied with duel controls.';
    }catch{note='Couldn’t copy here. Save a playable PNG.';}
 }
 if(duel?.edit===q&&!q.photo.job){q.note=note;lastCutMeter(q);q.note='';}
};
async function followQuill(){
 const hash=location.hash;
 if(mode!=='title'||hash!=='#quill'&&!hash.startsWith('#quill-')||document.querySelector('dialog[open]'))return;
 const item=quillDecode(hash==='#quill'?quillFeather:hash.slice(7));
 if(!item)return;
 const req=++titleRequest;
 const valid=()=>req===titleRequest&&mode==='title'&&location.hash===hash&&!document.querySelector('dialog[open]')&&!noPicture;
 const w=await quillCheck(item,valid);
 if(w&&valid())quillOpen(w);
}
addEventListener('hashchange',followQuill);
