/* The Threadstorm. The same ink carries the challenge from the
   journal into the sky. All controls are ordinary focusable buttons. */
function rayEmblem(){
 return `<svg class="rayEmblem" viewBox="0 0 136 80" aria-hidden="true">
    <circle cx="68" cy="40" r="33" fill="none" stroke="#f4bc65" stroke-width="1.3"/>
    <circle cx="68" cy="40" r="30" fill="none" stroke="#ffd889" stroke-dasharray="1 5"/>
    <path fill="#ffb345" d="M68 0l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM26 8l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM113 44l1 5 6 2-6 1-1 5-2-5-5-1 5-2Z"/>
    <path fill="#ed643f" d="M68 27 63 50 70 78 69 51 118 63 84 47Z"/>
    <path fill="#7adad7" d="m1 28 33 4 34-10 35 10 32-4-39 20-28 11-29-11Z"/>
    <path fill="#0e5478" d="m1 28 36 10 31-16 32 16 35-10-47 18-20 11-20-11Z"/>
    <path fill="#f7d276" d="m68 21-7 14-11 4 11 1 7 11 7-11 12-1-12-4ZM8 30l41 13-9 2Zm119 0L86 43l9 2Z"/>
    <path fill="#fff4cd" d="M68 26l2 9 7 3-7 1-2 7-2-7-8-1 8-3Z"/>
    <circle fill="#203b61" cx="60" cy="48" r="4"/><circle fill="#fbffd4" cx="60" cy="48" r="2"/>
    <circle fill="#203b61" cx="76" cy="48" r="4"/><circle fill="#fbffd4" cx="76" cy="48" r="2"/>
 </svg>`;
}
function rayInvitation(){
 const won=journal.ray?.wins;
 return `<article class="nightMail">${rayEmblem()}<div>
    <span class="cap">${won?'Barrel roll earned':'Flight challenge'}</span>
    <h3>Ravel &amp; the Threadstorm</h3>
    <p>${won?'Press '+(padUI?'B':touchUI?'Roll':'Z')+' while gliding to roll into a burst of speed.':'Free the night ray with a threadbow. Learn to roll in flight.'}</p>
 </div><button data-jet="fly">${won?'Fly again':'Find Ravel'}</button></article>`;
}
const rayKeys=()=>padUI?['Stick','RT','A','X','LT']:touchUI?
 ['Drag','Auto','Roll','Star','Sight']:['WASD','J','Space','K','T'];
function rayLessons(){
 const key=rayKeys();
 return `<dl class="rayLessons">${['Steer',touchUI?'Fire':'Hold to fire','Dodge','Star arrow','Wind Sight'].map((v,j)=>
    `<div><dt>${key[j]}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
function rayInstructions(){
 return `<p class="rayBrief">${padUI?'':touchUI?'Drag to steer. ':'Arrows also steer. '}Dodge red marks. Catch a star or roll at the last moment. Fire a star arrow to clear incoming attacks.</p>`;
}
function stampFlight(s){
 const {score:o,level}=s.q,rewound=!s.practice&&s.book.cuts>0;
 const old=!s.practice&&journal.ray?.best[level];
 const speed=s.score?.faster?(s.score.old?'New best':'Best time'):rewound?'Rewound':'Flight time';
 return `<div class="rayResult">
    <div><b>${fmtRace(s.q.real)}</b><span>${speed}</span></div>
    <div><b>${o.perfect}</b><span>Perfect rolls</span></div>
    <div><b>${o.specials}</b><span>Star arrows</span></div>
    </div><p class="raySmall">${s.q.rules.name}${s.practice?' · Film take':''}${old?' · Best '+fmtRace(old):''}${s.q.won&&!o.harm&&!rewound?' · Untouched':''}${rewound?' · Practice time':''}</p>`;
}
function rayDifficulty(s){
 return `<div class="raySettings">
     <div class="rayChoice" role="group" aria-label="Difficulty">${stormRules.map((lv,i)=>
     `<button data-stormlevel="${i}" aria-pressed="${s.level===i}">${lv.name}</button>`).join('')}</div>
     <div class="rayDetails"><span id="rayLevelTip"></span><button data-ray="sight" aria-pressed="${s.sight}">Wind Sight</button></div>
   </div>`;
}
function showRayLevel(){
 const {level,sight}=squallRun,v=journal.ray?.best[level];
 for(const b of $('rayMenu').querySelectorAll('[data-stormlevel]')){
    b.setAttribute('aria-pressed',String(+b.dataset.stormlevel===level));
 }
 if($('rayLevelTip')){
    const label=['Slower attacks','Standard pace','Faster attacks'][level];
    setText('rayLevelTip',v?'Best time '+fmtRace(v):stormRules[level].feathers+' feathers · '+label);
 }
 const button=$('rayMenu').querySelector('[data-ray="sight"]');
 if(button){
    button.textContent='Wind Sight '+(sight?'on':'off');
    button.setAttribute('aria-pressed',String(sight));
 }
 $('raySight').setAttribute('aria-pressed',String(sight));
 $('raySight').setAttribute('title','Wind Sight '+(sight?'on':'off')+' · '+rayKeys()[4]);
}
function rayPaper(s,focus=true){
 const q=s.q,ready=s.part==='ready',won=s.part==='result',lost=s.part==='loss',paused=s.part==='pause';
 const title=ready?'Ravel':won?'Unbound':lost?'Torn wing':'Flight paused';
 const top=ready?'The Threadstorm':won?'Ravel is free':lost?squallCalls[q.score.last]?.[0]||'The Threadstorm':q.rules.name+' · '+fmtRace(q.real);
 const screen=!!s.practice,cuttable=!!s.book.end&&!s.book.start;
 const button=ready?'Take flight':paused?'Resume':won?(screen?'Back to film':'Back to the island'):'Rewind 4 seconds';
 const verb=ready?'start':paused?'resume':won?'leave':'rewind';
 const gift=`${padUI?'Press B':touchUI?'Tap Roll':'Press Z'} while gliding to roll into a burst of speed.`;
 const copy=ready?'Cut the three red cords with your threadbow. Set the night ray free.':
    won&&screen?'You changed the ending. Use this take to edit your flight, or return to the original.':
    won?(s.score?.first?'Barrel roll learned. ':'')+gift:
    lost?(squallCalls[q.score.last]?.[1]||'Watch the red marks')+'. Rewind to keep going. Only uninterrupted flights set a best time.':
    'Keep the seal on your bag clear of red marks. Wind Sight can show a safe turn.';
 const extra=paused?
    `<div class="rayChoices"><button data-ray="mute">${muted?'Sound off':'Sound on'}</button><button data-ray="calm">${CALM?'Calm camera':'Full motion'}</button><button data-ray="sight"></button></div>`:
    (ready?rayDifficulty(s):'');
 $('rayMenu').innerHTML=`<div class="raySmall rayKicker"><i></i>${top}</div>
    <h2 id="rayTitle">${title}</h2><p class="rayIntro">${copy}</p>
    ${ready||paused?rayLessons()+rayInstructions():stampFlight(s)}
    ${extra}
    <button class="rayStart" data-ray="${verb}">${button}<span aria-hidden="true">→</span></button>
    <div class="rayFoot">${(lost||won||paused&&s.book.end)?'<button data-ray="review">Review flight</button>':''}
     ${cuttable?'<button data-ray="camera">'+(screen?'Use this take':'Make film')+'</button>':''}
     ${!ready?'<button data-ray="retry">'+(screen?'Retake':won?'Rematch':'Restart')+'</button>':''}
     ${!won?'<button data-ray="leave">'+(screen?'Back to film':'Back to island')+'</button>':''}
     ${(ready||won)&&!screen?'<button data-ray="list">All duels</button>':''}
    </div>`;
 showRayLevel();
 if(focus){
    $('rayPaper').scrollTop=0;
    $('rayMenu').querySelector('.rayStart').focus({preventScroll:true});
 }
}
function rayControls(s){
 const key=rayKeys();
 $('rayControls').innerHTML=touchUI?'Drag to steer · Auto fire':
    ['Steer','Fire','Roll','Star arrow','Sight'].map((a,j)=>`<span><kbd>${key[j]}</kbd> ${a}</span>`).join('');
 show('rayControls',true);
 show('rayPad',touchUI);
 s.charges=-1;
 showRayLevel();
}
function rayStatus(s,q,review=false){
 const {p}=q;
 const active=q.section,life=q.life/q.rules.hp[active];
 const meter=Math.max(0,Math.ceil(100*life));
 if($('rayMeter').getAttribute('aria-valuenow')!==String(meter)){
    $('rayMeter').setAttribute('aria-valuenow',meter);
    $('rayMeter').firstElementChild.style.transform='scaleX('+sat(life)+')';
 }
 setText('rayLabel',q.between?'Cord cut':stormNames[active]+'  ·  '+(active+1)+' / 3');
 const health=p.charge+3*p.life+40*q.level;
 if(s.charges!==health){
    s.charges=health;
    const text=p.life+' of '+q.rules.feathers+' feathers, '+p.charge+' star arrows';
    $('rayLife').setAttribute('aria-label',text);
    $('rayLife').innerHTML=`<div class="plumes" aria-hidden="true">${'<i></i>'.repeat(p.life)}${'<i class="torn"></i>'.repeat(q.rules.feathers-p.life)}</div>
      <div class="stars"><i class="${p.charge>0?'lit':''}"></i><i class="${p.charge>1?'lit':''}"></i>
      <span>${p.charge===0?'Star arrows':rayKeys()[3]+'  ·  Star arrow'}</span></div>`;
    $('rayPad').querySelector('[data-jet="star"]').classList.toggle('lit',p.charge>0);
 }
 $('rayPad').querySelector('[data-jet="roll"]').classList.toggle('cool',p.delay>0);
 $('rayScope').classList.toggle('hurt',!CALM&&p.flash>.296);
 const a=q.incoming.find(b=>!b.clear&&b.at>=q.t-frontWidth);
 const warn=a&&squallCalls[a.move];
 show('rayAlert',!!a);
 if(a){
    setText('rayThreat',warn[0]);
    const k=sat((a.at-q.t)/(a.at-a.begin));
    $('rayBeat').style.transform='scaleX('+k+')';
    $('rayAlert').classList.toggle('hot',a.at-q.t<.25);
 }
 let line=q.hintUntil>q.t?q.hint:'';
 if(!line&&!review&&q.t<1.54)line=touchUI?'Steer the seal on your bag':padUI?'Hold RT to shoot':'Hold J or left click to shoot';
 if(!line&&!review&&a&&q.level===0&&q.t<14.1)line=warn[1];
 if(s.tellUntil>q.t)line=s.tell;
 if(review)line='';
 setText('rayNotice',line);show('rayNotice',!!line);
 show('rayControls',!review&&!line&&q.t<10.5);
 show('rayPad',!review&&touchUI);
 show('rayDeck',!review);
}
function rayPanels(s){
 const menu=['ready','pause','result','loss'].includes(s.part);
 const chase=s.part==='chase',film=s.part==='arrival'||s.part==='free';
 const review=s.part==='review';
 $('squall').dataset.state=s.part;
 show('rayScope',chase||review&&s.angle===0);
 show('rayFilm',film);
 show('rayPaper',menu);
 show('rayReel',review);
 if(menu)rayPaper(s);
 if(film)setText('rayCaption','');
 if(chase||review){rayControls(s);rayStatus(s,s.q,review);}
 if(!menu)canvas.focus({preventScroll:true});
}
