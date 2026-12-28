/* A loose leaf at the brass dial. The title rehearsal carries no book
   and can neither claim a gift nor write through to a real journey. */
const hourDesk={page:'',level:0,book:false,guide:false,rival:null};
const noonMedals=['Free Oriel','Return three strikes','Six white hits in a row','No damage','Five airborne hits'];
function hourSeal(wing='hourEmblem'){
 const rays=Array.from({length:24},(_,i)=>`<path transform="rotate(${i*15})" d="M-2 -45 0 ${i%2?-50:-55} 2 -45Z"/>`).join('');
 return `<svg viewBox="-55 -55 110 110" class="hourSeal" aria-hidden="true">
   <g fill="#f3bf5a">${rays}</g>
   <circle r="45" fill="#132843" stroke="#f8d687" stroke-width="2"/>
   <circle r="40" fill="none" stroke="#d08445" stroke-width=".8"/>
   <g id="${wing}">
     <path fill="#c55c29" d="M0 -40 -14 -27 -28 -33 -27 -19 -43 -12 -32 -2 -41 7 -29 13 -27 26 -18 26 0 43Z"/>
     <path fill="#ffd079" d="M0 -40 -7 -25 -15 -21 -28 -33 -26 -17 -43 -12 -21 -7 -41 7 -22 4 -27 26 -15 13 0 43 -6 14 0 6Z"/>
     <path fill="#233f63" d="M0 -28 -12 -19 -22 -24 -20 -12 -25 -4 -18 4 -16 13 -11 15 0 28Z"/>
     <path fill="#39738a" d="M0 -25 -14 -13 -7 -5 0 -12Z"/>
     <path fill="#ffcb65" d="M-22 -10 -6 -5 -4 2 -14 0ZM0 -20 -4 -13 0 -9Z"/>
     <path fill="#0e293c" d="M-14 -9 -10 -3 -9 -7Z"/>
     <path fill="#fff1c3" d="M0 -6 -10 6 -9 13 -4 15 0 12Z"/>
     <path fill="#14293f" d="M0 3 -6 5 0 11Z"/>
   </g><use href="#${wing}" transform="scale(-1 1)"/>
   <path fill="#ffdc99" d="M0 -36 3 -29 0 -24 -3 -29Z"/>
 </svg>`;
}
function noonStampRow(){
 if(!isAdventure())return '';
 const wins=journal.noon?.wins||0;
 return `<button class="foxLetter noonStamp" data-hour-book>${hourSeal('hourBookEmblem')}<span>
   <small>Flyleaf Beach  ·  ${wins?'Sunstep earned':'Bow of Hours'}</small><strong>The Lion at Noon</strong>
   <span>${noonReady()?'Ring the brass dial':'Track the sundial'}  ·  ${wins?wins===1?'First victory':wins+' victories':'Wake the lion beneath the tide'}</span></span>
   <svg class="toDen"><use href="#iArrow"/></svg></button>`;
}
$('duels').addEventListener('click',e=>{
 if(!e.target.closest('[data-hour-book]')||mode!=='pause'||!isAdventure())return;
 if(noonReady())noonInvite(false,true);
 else{
    trip.focus='oriel';resume();faceMarker(noonDial);saveRun();
    say('Oriel’s sundial  ·  Follow the little suns east of the red flags.',4.65);
 }
});
$('noonDoor').onclick=()=>borrowNoon();
function borrowNoon(rival=null){
 if(mode!=='title')return;
 hourDesk.rival=rival;
 turnPage();visitNoon(0,true);prepScene();switchTo('play');
 moveCamera(1);draw(0);noonInvite(true);
}
function noonInvite(rehearsal=false,book=false){
 if(!rehearsal&&!noonReady())return;
 hourDesk.level=rehearsal?hourDesk.rival?.level??0:journal.noon?.wins?1:0;
 hourDesk.book=book;
 noonPaper('dial');
}
function pauseNoon(savedFight=false){
 if(!trip.noon)return;
 if(noonEnded(trip.noon)){noonResult();return;}
 if(!savedFight&&isAdventure())saveRun();
 noonPaper(savedFight?'return':'pause');
}
function noonResult(){
 if(!noonEnded(trip.noon))return;
 if(isAdventure())saveRun();
 noonPaper('result');
}
function noonBack(){
 if(mode!=='noon')return;
 if(!$('hourAlbum').hidden){closeHourAlbum();return;}
 if(hourDesk.page==='dial'&&hourDesk.book){
    switchTo('play');pause('duels');$('duels').querySelector('[data-hour-book]')?.focus();return;
 }
 if(['pause','return'].includes(hourDesk.page)){startSound();resume();return;}
 noonLeave();
}
function noonLeave(){
 if(noonPractice()){goHome();return;}
 const won=trip.noon?.scene==='won';
 if(trip.noon)closeNoon('leave');
 if(won){CAM.pitch=-.173;CAM.yaw=P.yaw;CAM.want=6.6;CAM.dist=6.6;}
 saveRun();startSound();resume();
 if(won)say('Sunstep and the Bow of Hours  ·  Open Duels to chart the Sun Road.',5.68);
}
function beginHour(){
 if(mode!=='noon')return;
 const p=hourDesk.page,level=hourDesk.level;
 if(p==='dial'||p==='result'){
    const ok=noonPractice()?visitNoon(level,p==='result'):p==='dial'?startNoon(level):repeatNoon(level);
    if(!ok){noonLeave();say('Approach the sundial on dry sand with both hands free.',4);return;}
    if(noonPractice())prepScene();
    else saveRun();
 }
 startSound();resume();
}
function hourBindings(){
 const list=$('hourLesson');
 if(!list)return;
 const keys=padUI?['LS','X','B','LB','A  ·  Y']:touchUI?['Stick','Bow','Slip','Rain','Jump  ·  Beat']:['WASD','J  /  left click','K  /  right click','R','Space  ·  E'];
 const guide=['Circle Oriel. The bow aims for you.','Hold and release on white for a heavy hit.','Slip through a hit to send it back.','Fire nine arrows when the sun fills.','Jump twice to glide. Beat to rise.'];
 list.innerHTML=guide.map((line,i)=>`<div><dt>${keys[i]}</dt><dd>${line}</dd></div>`).join('');
}
function hourStars(a){
 return `<span class="hourStars" aria-label="${noonMedals.filter((m,i)=>a&1<<i).length} out of 5 stamps">${noonMedals.map((m,i)=>`<i class="${a&1<<i?'gold':''}" title="${m}" aria-label="${m}">✦</i>`).join('')}</span>`;
}
function hourOptions(){
 for(const b of $('hourLevel').children)b.setAttribute('aria-pressed',String(+b.dataset.hourLevel===hourDesk.level));
 const i=hourDesk.level,row=journal.noon?.bests?.[i];
 const tips=['10 hearts. Recover one each act.','6 hearts. Quicker strikes.','4 hearts. Shortest timing window.'];
 const race=hourRival(i);
 $('hourTip').innerHTML=race?'Beat '+hourClock(race.ticks/120)+'  ·  Follow the blue mark':noonPractice()&&hourDesk.rival?
    tips[i]+'  ·  Pick '+noonRules[hourDesk.rival.level].name+' to race.':
    tips[i]+(row?.time?'  ·  '+hourClock(row.time)+hourStars(row.medals):'');
}
function hourButtons(){
 setText('hourMotion',CALM?'Reduced motion':'Full motion');
 setText('hourSound',muted?'Sound off':'Sound on');
 $('hourMotion').setAttribute('aria-pressed',String(CALM));
 $('hourSound').setAttribute('aria-pressed',String(!muted));
}
function hourResult(n,won){
 const q=n.stats;
 const race=hourRival(n.level);
 const result=race&&won?hourVerdict(n,race):won?noonPractice()?'Find the dial on Flyleaf Beach to earn Sunstep and the Bow of Hours.':
    (n.first?'Sunstep and the Bow of Hours are yours. ':'')+hourGiftTip()+' Hold '+solarKeys()[0]+' to draw a path through the sky.':
    n.wrong==='left'?'Stay close to the brass dial. Slip back towards its centre.':
    (noonAttacks[n.wrong]?.tip||'Keep moving')+'. Slip as the marker closes to send the blow back.';
 return `<p class="hourLore">${result}</p>
 <div class="hourScore">${[[hourClock(n.seconds),'time'],[q.parries,'returns'],[q.best,'best chain'],[q.high,'air hits']].map(([v,k])=>`<span><b>${v}</b>${k}</span>`).join('')}</div>
 <div class="hourAward">${won?hourStars(n.medals):'Act '+(n.act+1)+'  ·  '+noonActs[n.act]}${won&&n.record?'  Personal best':''}</div>`;
}
function noonPaper(page){
 hourDesk.page=page;
 const n=trip.noon,info=page==='dial',end=page==='result',paused=!info&&!end;
 const won=n?.scene==='won',practice=noonPractice();
 if(!info)hourDesk.level=n.level;
 switchTo('noon');if(AC)AC.suspend();
 if(info&&practice)noonBill();
 const level=noonRules[hourDesk.level].name;
 const top=info?(practice?'Rehearsal  ·  No save':'Flyleaf Beach  ·  Island duel'):end?level+'  ·  '+(won?'Three seals broken':'The Lion at Noon'):level+'  ·  '+noonActs[n.act];
 const title=info?'The Lion at Noon':end?won?'The hour is yours':'Try the hour again':page==='return'?'Welcome back':'Time stands still';
 const main=info?'Ring the sundial':end?'Try again':'Resume';
 const out=practice?'Back to title':info&&hourDesk.book?'Back to duels':info||end?'Back to the beach':'Leave duel';
 const borrow=practice&&hourDesk.rival;
 const lesson=!info&&!won&&hourLast(n);
 const lore=borrow?'A challenge from the sundial. Break all three seals faster than the blue mark. Only time in combat counts.':'A child asked the noon bell to wait for her father’s ship. Oriel has held the sun still ever since. Break the three seals in his mane.';
 const controls=`<div class="hourLevels" id="hourLevel" role="group" aria-label="Difficulty">${noonRules.map((r,i)=>`<button data-hour-level="${i}">${r.name}</button>`).join('')}</div>
    <div id="hourTip"></div>`;
 $('hourPage').innerHTML=`<header>${hourSeal()}<div><div class="hourLabel">${top}</div><h2 id="hourTitle">${title}</h2></div></header>
    ${info?'<p class="hourLore">'+lore+'</p>':''}
    ${end?hourResult(n,won):''}
    ${paused?'':controls}
    ${end?'':'<dl id="hourLesson"></dl>'}
    <div class="hourFields">
       <button id="hourSound"></button><button id="hourMotion"></button>
       ${end&&won&&hourFinish(n)?'<button id="hourPrint">Save challenge</button>':''}
       ${end||info?'<button id="hourStamps" aria-expanded="false" aria-controls="hourAlbum">Stamps</button>':''}
       ${info?'<button id="hourSchool" title="Try each of Oriel’s six attacks">Six strokes</button>':''}
       ${lesson?'<button id="hourStudyOpen">Study hit</button>':''}
       ${paused?'<button id="hourPhoto">Photo</button>':''}
       ${paused&&!practice?'<button id="hourSave">Save &amp; quit</button>':''}
    </div>
    <div id="hourAlbum" hidden></div>
    <span id="hourPrintNote" role="status" hidden></span>
    <footer>
       ${end&&won?`<button id="hourRoad" title="${practice?'Rehearse the flight without changing your journey':'Keep your gear and mark the first flower'}">
          <svg viewBox="0 0 36 32" aria-hidden="true"><path d="M2 28Q18 26 26 10M11 27 5 21M15 24 6 17M4 27 4 31M8 26 8 30"/>
             <path d="M26 1 28 6 34 5 31 10 35 14 29 14 27 20 24 14 18 15 21 10 17 6 24 6Z" fill="#ffbc50"/><circle cx="26" cy="10.5" r="2.1"/></svg>
          ${practice?'Try':'Fly'} the Sun Road<svg aria-hidden="true"><use href="#iArrow"/></svg></button>`:''}
       <button id="hourMain">${main}</button><button id="hourClose">${out}</button>
    </footer>`;
 if(!paused){
    hourOptions();
    $('hourLevel').onclick=e=>{
       const b=e.target.closest('button');if(b){hourDesk.level=+b.dataset.hourLevel;hourOptions();if(borrow&&info)setText('hourMain',hourRival(hourDesk.level)?'Start challenge':'Ring the sundial');closeHourAlbum();}
    };
 }
 hourButtons();hourBindings();
 $('hourMain').onclick=beginHour;
 if($('hourRoad'))$('hourRoad').onclick=hourToRoad;
 $('hourClose').onclick=info?noonBack:noonLeave;
 if(lesson)$('hourStudyOpen').onclick=()=>hourStudyOpen();
 if(info)$('hourSchool').onclick=()=>hourStudyOpen(0);
 if($('hourPrint'))$('hourPrint').onclick=e=>saveNoonLetter(e.currentTarget,hourFinish(n));
 if($('hourStamps'))$('hourStamps').onclick=hourAlbum;
 if(borrow&&info)setText('hourMain','Start challenge');
 $('hourSound').onclick=()=>{toggleAudio();hourButtons();};
 $('hourMotion').onclick=()=>{$('motion').click();hourButtons();};
 if(paused){
    $('hourPhoto').onclick=()=>{resume();enterPhoto();};
    if(!practice)$('hourSave').onclick=goHome;
 }
 $('noonSheet').scrollTop=0;
 $('hourMain').focus({preventScroll:true});
}

// Compose the title rehearsal against the open portion of the screen.
// Restore projection immediately so the first live frame never inherits it.
function noonBill(){
 const w=$('view').clientWidth,h=$('view').clientHeight,main=w>930&&h>530;
 if(main)camera.setViewOffset(w,h,-Math.min(353,w*.241),0,w,h);
 renderWorld();
 if(main)camera.clearViewOffset();
}

function hourClock(seconds){
 return fmtRace(Math.round(seconds*100)/100);
}
function hourRival(level){
 const r=hourDesk.rival;
 return noonPractice()&&r?.level===level?r:null;
}
function hourVerdict(n,r){
 const gap=Math.round(n.seconds/STEP)-r.ticks;
 const amount=(Math.abs(gap)*STEP).toFixed(2)+' s';
 const lead=gap<0?'You won by '+amount:gap>0?'The letter won by '+amount:'A tie to the tick';
 return lead+'. Your rival finished in '+hourClock(r.ticks*STEP)+'.';
}
function closeHourAlbum(){
 const button=$('hourStamps');
 if(!button)return;
 $('hourAlbum').hidden=true;
 button.setAttribute('aria-expanded','false');
 setText('hourStamps','Stamps');
}
function hourAlbum(){
 const el=$('hourAlbum');
 if(!el.hidden){closeHourAlbum();return;}
 const n=trip.noon,run=hourDesk.page==='result',level=hourDesk.level;
 const race=hourRival(level),last=run&&n.level===level,visitor=noonPractice();
 const record=visitor?null:journal.noon?.bests?.[level];
 const marks=last?n.medals:race?.marks||record?.medals||0;
 const title=noonRules[level].name+'  ·  '+(last?'This duel':race?'On the letter':record?.time?'Island record':'Five stamps');
 const best=record?.time?'<p>Best '+hourClock(record.time)+'  ·  '+record.parries+' returns  ·  Chain of '+record.streak+'</p>':'';
 const clock=race||(last&&hourFinish(n));
 const split=clock?'<p>'+(race?'Rival':'Your')+' times  ·  '+clock.gates.map(t=>(t/120).toFixed(2)).join('  /  ')+' s</p>':'';
 el.innerHTML='<h3>'+title+'</h3>'+noonMedals.map((s,i)=>{
    const got=!!(marks&1<<i);
    return '<div><b class="'+(got?'gold':'')+'">'+(got?'✦':'◇')+'</b> '+s+'<span>'+(got?'Earned':'Open')+'</span></div>';
 }).join('')+split+best;
 $('hourStamps').setAttribute('aria-expanded','true');
 setText('hourStamps','Close stamps');
 el.hidden=false;
 $('noonSheet').scrollTop=0;
}
