/* The passport opens over the live folding map. All player-supplied
   state has already been simulated. None of the controls accept HTML. */
const turnTime=seconds=>fmtTime(seconds)+'.'+String(Math.floor(seconds*100)%100).padStart(2,'0');
function trailPrompt(r){
 return padUI?'Stick to steer · A rolls · LT slows':touchHints()?'Drag to steer · Roll to surge · Hold Brake to slow':
    r.level?'A D bank · W S tilt · Space rolls · Shift slows':'A D bank · Space rolls · Shift slows';
}
function waxRow(q,small=false){
 return MAIL.map((m,j)=>{
    const front=q.marks[j],back=q.marks[j+6];
    const on=front?.value,paired=back?.paired;
    const at=q.next%6===j&&q.next<12;
    const state=paired?'paired':back?back.value?'under':'miss':front?on?'warm':'miss':'';
    return `<span class="${state}${at&&small?' soon':''}" title="${m.seal}${paired?' · paired':on?' · stamped':''}">${sealDrawing(m)}</span>`;
 }).join('');
}
function turnByline(q){
 return q.both+' of 6 pairs · '+q.score.toLocaleString('en-US')+' pts · '+turnTime(q.time);
}
function turnPageButton(label,doIt,style='',container=$('turnChoices')){
 const b=document.createElement('button');
 b.textContent=label;b.className=style;
 b.onclick=doIt;container.append(b);return b;
}
function turnClue(r){
 const keys=$('turnKeys');
 if(r.part==='desk'){
    const wind=$('turnRead').querySelector('.turnWind');
    if(wind)wind.textContent=r.level?'Gale · Bank and dive to hit the narrow rings.':'Breeze · Steer left and right. Let go to centre.';
    setText('turnKeys',trailPrompt(r));
 }else if(r.part==='pause')keys.textContent=r.watch?
    (padUI?'A holds · X takes over · Triggers seek':'Space holds · ← → seek · F takes over'):trailPrompt(r);
}
function showTurnMenu(r){
 const {part,home,watch,q,owner,shared}=r;
 const keys=$('turnKeys'),lines=$('turnRead'),box=$('turnChoices');
 box.replaceChildren();lines.replaceChildren();keys.replaceChildren();
 const dock=r.home?'Title screen':'Island';
 const cap=(tag,heading)=>{
    setText('turnKicker',tag);setText('turnName',heading);
 };
 const addText=(s,css='')=>{
    const p=document.createElement('p');p.textContent=s;p.className=css;lines.append(p);return p;
 };
 const row=()=>{
    const span=document.createElement('div');span.className='turnWax';span.innerHTML=waxRow(q);lines.append(span);
    addText(turnByline(q),'turnMarks');
 };
 let first=null;
 const main=(name,action)=>first=turnPageButton(name,action,'turnMain');
 const link=(name,action)=>turnPageButton(name,action,'turnLink');
 const exit=()=>link(dock,()=>leaveTurn(r));
 const table=()=>link('Inspect fold',()=>turnPhotoTable(r));
 const live=turnSummary(owner.turn?.live);
 let footer='';
 if(part==='desk'){
    cap(shared?'A flight from another courier':'A one-minute race','The Endless Letter');
    if(shared){
       addText(turnByline(shared.q),'turnMarks');
       addText('Watch or take over to practise. Choose Race to fly against their violet glider. Pairs win, then points, then time.');
       main('Watch flight',()=>prepareTurn(r,'watch',shared));
       link('Race this route',()=>prepareTurn(r,'new'));
       link('Today’s course',()=>{r.shared=null;r.seed=turnToday();turnDesk(r);});
       exit();
    }else{
       addText('Fly through six stamps. Follow your gold thread under the island and catch each stamp from the other side.');
       const switches=document.createElement('div');switches.id='turnClasses';lines.append(switches);
       addText('','turnWind');
       for(const [j,level] of twinRules.entries()){
          const button=turnPageButton(level.title,()=>{
             r.level=j;r.q=twinPilot(r.seed,j);
             showTurnMenu(r);lines.querySelector('#turnClasses').children[j].focus({preventScroll:true});
          },'',switches);
          button.setAttribute('aria-pressed',String(j===r.level));
       }
       const best=owner.turn?.best[r.level];
       if(live){
          main('Resume '+twinRules[live.level].title+' · '+turnTime(live.time),()=>prepareTurn(r,'resume'));
          link('New flight',()=>prepareTurn(r,'new'));
       }else main('Fly '+twinRules[r.level].title,()=>prepareTurn(r,'new'));
       link('Watch',()=>prepareTurn(r,'watch',letterLesson(r.seed,r.level)));
       if(best){
          link('Best flight',()=>prepareTurn(r,'watch',unpackTurn(best)));
          if(turnSummary(best).seed!==r.seed)link('Race best',()=>{
             prepareTurn(r,'new',null,turnSummary(best).seed);
          });
       }
       link('Open flight',()=>{$('turnInput').value='';$('turnInput').click();});
       exit();
       footer=best?'Best · '+turnByline(turnSummary(best)):home?'Flights here save separately from the adventure.':'Progress travels with your journal.';
    }
    turnClue(r);
    if(r.error)footer=r.error;
 }else if(part==='replace'){
    cap('An unfinished flight','Start again?');
    addText(live?'Your '+twinRules[live.level].title+' flight is paused at '+turnTime(live.time)+'. A new flight will take its place.':'A new flight will replace the current one.');
    main('Keep flight',()=>turnScene(r,r.beforeReplace||'desk'));
    link('Start again',()=>prepareTurn(r,'new',null,r.requestedCourse));
 }else if(part==='pause'){
    cap(r.watch?'Replay paused':r.practice?'Practice paused':twinRules[r.level].title+' · Flight paused',
       q.s>=TURN_SPAN?'The return':'The crossing');
    row();
    addText('Hit each seal to earn a roll. The centre scores double. Catch both sides of a seal to make a pair.');
    turnClue(r);
    main(watch?'Resume replay':'Resume flight',()=>continueTurn(r));
    if(!watch&&!r.practice&&!twinDone(q))link('Restart',()=>prepareTurn(r,'new'));
    if(watch&&q.tick&&!twinDone(q))link('Take over',()=>takeTurn(r));
    table();link('Photo',()=>printTurn(r));
    if(r.ghost)link(r.showGhost?'Hide rival':'Show rival',()=>{r.showGhost=!r.showGhost;r.dirty=true;showTurnMenu(r);});
    link(r.guide?'Hide guide':'Show guide',()=>{r.guide=!r.guide;r.stopImage={...r.stopImage,guide:r.guide};r.dirty=true;showTurnMenu(r);});
    link(muted?'Sound off':'Sound on',()=>{toggleAudio();showTurnMenu(r);});
    link('Flight desk',()=>turnDesk(r));
    exit();
    footer=watch||r.practice?'Practice and replays leave your record intact.':!q.tick?'Your flight begins at the first fold.':
       r.stored?'Saved · Return to this point at any time.':r.conflict?
       'Another tab saved a flight. Finish here to keep this score.':'This flight is in memory. Keep this tab open.';
 }else if(part==='end'){
    const kind=watch?'End of replay':r.practice?'Practice complete':r.better?'New personal best':'Flight complete';
    const all=q.both===6;
    cap(r.ghost?raceStanding(q,r.ghost.q)+' · '+kind:kind,all?'Marble’s reply':q.both?'Mail returned':'One more turn');
    row();
    if(all){
       addText('“I was the gold line on the back of your letter. Thank you for giving me a sky to swim in.”','turnCoda');
       if(!watch&&!r.practice)addText('Marble will swim beside your glider on the island.','turnWind');
    }else addText(q.hits+' stamps and '+q.gilt+' bullseyes. Catch a seal on both sides to pair it. Six pairs draw out a reply.');
    main(watch||r.practice?'Fly this course':'Fly again',()=>prepareTurn(r,'new'));
    link('Replay',()=>prepareTurn(r,'watch',r.run));
    table();
    link('Share',openPrint);
    link('Flight desk',()=>turnDesk(r));
    exit();
    footer=watch||r.practice?'Replay and practice flights leave records unchanged.':r.stored?'Best flights saved · Pairs, then points, then time.':'Your record is in this tab only.';
 }
 setText('turnFine',footer);
 $('turnPaper').scrollTop=0;
 if(first)first.focus({preventScroll:true});
}
function turnPanels(r){
 const p=r.part,desk=turnMenuPart(p),fly=p==='fly',atlas=p==='atlas';
 $('ribbonRide').dataset.scene=p;
 show('turnPaper',desk);show('turnFlight',fly);show('turnScrim',p==='enter'||p==='return');show('turnTable',atlas);
 if(desk){showTurnMenu(r);return;}
 if(atlas){
    setText('turnTitle','The Endless Letter');
    setText('turnScale',padUI?'Stick to orbit · Triggers zoom · B back':'Drag to orbit · Scroll to zoom');
    $('turnBack').focus({preventScroll:true});
 }else canvas.focus({preventScroll:true});
 if(fly){
    show('turnReview',r.watch);
    show('turnThumb',touchHints()&&!r.watch);show('turnHand',touchHints()&&!r.watch);
    $('turnSeek').max=r.run.q.tick;
    $('turnFlight').classList.toggle('turnWatching',r.watch);
    $('turnFlight').classList.toggle('turnTouch',touchHints()&&!r.watch);
    setText('turnNews','');setText('turnRoll','Hold');
 }
}
$('turnInput').onchange=async e=>{
 const r=ribbonRide,file=e.target.files?.[0];
 if(!r||r.part!=='desk'||!file)return;
 setText('turnFine','Opening…');
 const {turn}=await openDeckleMedia(file);
 if(r!==ribbonRide||r.part!=='desk')return;
 if(!turn){
    setText('turnFine','Choose an original Endless Letter MP4 or PNG. A screenshot has no controls.');
    return;
 }
 r.shared=turn;r.seed=turn.q.seed;r.level=turn.q.level;
 turnDesk(r);
};
