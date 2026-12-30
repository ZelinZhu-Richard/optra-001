/* The same invitation on the beach and in the journal. Keep the card
   off the page until Vesper has a feather to spare. */
function wakePass(){
 if(!journal.duels.kite)return '';
 const r=journal.wick?.wake;
 const small=r?r.wins===1?'One rescue':r.wins+' rescues':'New flight';
 return `<button class="wakePass" data-blackfin>
   <svg viewBox="0 0 68 60" aria-hidden="true">
     <circle fill="#fff0cc" cx="32" cy="29" r="23"/>
     <path fill="#0d223b" d="M6 43Q34 14 58 40L63 36L67 47L48 43L37 49L10 51Z"/>
     <path fill="#ed4e26" d="M8 13L27 19L35 15L42 20L63 12L53 33L37 43L19 33Z"/>
     <path fill="#172d44" d="M3 6L26 20L33 15L41 21L66 5L50 31L38 37L24 32Z"/>
     <path fill="#ffcd69" d="M3 6L29 25L18 23ZM63 8L37 24L50 22ZM33 11L37 16L33 21L29 16Z"/>
     <path fill="none" stroke="#7bdfd5" stroke-width="3" d="M2 44Q12 38 21 43T40 42T61 43M12 51Q21 47 30 51T53 50"/>
   </svg>
   <span><small>${small} · Below the Ink</small><b>Blackfin</b><span>${r?'Fly with Vesper again':'Ride Vesper over the water'}</span></span>
   <svg><use href="#iArrow"/></svg>
 </button>`;
}
function wakeBindings(){
 const f=wakeTrip;if(!f||mode!=='blackwater')return;
 const sound=muted?'Sound off':'Sound on';
 const calm=CALM?'Calm camera':'Full motion';
 setText('wakeAudio',sound);setText('wakeCalm',calm);
 $('wakeCalm').setAttribute('aria-pressed',String(CALM));
 $('wakeAudio').setAttribute('aria-pressed',String(!muted));
 $('wakeSound').setAttribute('aria-label',muted?'Sound on':'Mute sound');
 $('wakeSound').querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 if(f.race)wakeReelBindings(f);
 if(f.part==='play'||f.part==='cover'||f.part==='film'||f.part==='cuts')return;
 const watch=f.practice?null:journal.wick?.wake;
 show('wakeWatch',f.part==='ready'&&!!watch);
 if(watch){
    setText('wakeWatch',watch.show?'Hide Blackfin at sea':'Show Blackfin at sea');
    $('wakeWatch').setAttribute('aria-pressed',String(watch.show));
 }
 for(const [i,b] of Array.from($('wakeLevels').children).entries())b.setAttribute('aria-pressed',String(i===f.level));
 const gentle=!f.level,tap=touchHints();
 const best=watch?.best[f.level];
 if(f.returnTo&&f.part==='won')setText('wakeRetry','Fly again · '+DUEL_RULES[f.level].name);
 setText('wakeAdvice',[
    'Vesper steers and keeps one heart. Hold Beat to guard.',
    'Five hearts. A silver cut heals one.',
    'Three hearts. Faster attacks and a shorter parry.'
 ][f.level].replace('Hold Beat',padUI?'Hold Y':tap?'Hold Beat':'Hold E')+(best?'  ·  Best '+fmtRace(best*STEP):''));
 const items=[
    [padUI?'Y':tap?'Beat':'E',gentle?'Hold to return quills and clear waves':'Beat on silver to turn a hit back'],
    [padUI?'Stick':tap?'Drag':'A D',gentle?'Steer or let Vesper follow the stars':tap?'Use the left half to follow the stars':'Follow the stars through the gaps'],
    [padUI?'A':tap?'Dive':'Space','Dive at full charge to cut a knot']
 ];
 $('wakeGuide').innerHTML=items.map(([key,tip])=>`<div><dt>${key}</dt><dd>${tip}</dd></div>`).join('');
}
function wakeMenu(f,part){
 f.part=part;f.breath=0;
 const won=part==='won',lost=part==='lost',pause=part==='pause';
 const q=f.q,level=DUEL_RULES[q.level].name;
 show('wakeField',false);show('wakePanel',true);
 $('wakePanel').dataset.part=part;
 setText('wakeChapter',f.practice?level+'  ·  Practice':pause?'Below the Ink  ·  Paused':won?level+'  ·  Three knots cut':lost?level+'  ·  Flight ended':'Flyleaf Beach  ·  Below the Ink');
 setText('wakeName',pause?'Take a breath':won?f.practice&&wakeTwinLights(q)?'Twin Lights':'The night boat':lost?'One more flight':'Blackfin');
 const plea='Vesper hears a bell inside the ink. It belonged to a night boat that never came home.';
 const story=won?f.practice&&wakeTwinLights(q)?
    '“I lit a lamp for one lost bird. Two came home.”  — The night clerk':
    '“I thought I’d lost you at sea. All this time, you were looking for my lamp.”  — The night clerk':
    lost?q.last?.kind==='quill'?'Let the gold ring close. Beat when it touches silver, or turn aside to let the quill pass.':
       q.last?.kind==='wave'?'A low wave crosses the whole channel. Beat when the arrows turn silver to lift over it.':
       'Fly to a gold star. Let go of the stick once you’re in the gap.' :
    pause?(f.practice?'Beat again as the swallow reaches the knot. A silver echo adds two charges to your dive.':'The tide is holding still. Your island is just where you left it.'):
    journal.wick?.wake?'One more race across the water. Cut the three knots and ring the night bell.':plea;
 setText('wakeStory',story);
 const levels=!f.race&&!pause&&(!won||!!f.returnTo);
 show('wakeLevels',levels);show('wakeAdvice',levels);show('wakeGuide',!won&&!lost);
 show('wakeStats',won||lost);
 if(f.race&&won)wakeReelResult(f);
 else if(f.returnTo&&(won||lost))wakeEchoResult(q,won);
 else if(won||lost){
    const records=[[q.parries,'returns'],[q.perfect,'perfect'],[won?fmtRace(q.finish*STEP):q.knots+' / 3',won?'time':'knots']];
    const mark=won?[(f.verdict?.faster?'New best':'Sea glass'),(!q.damage?'Untouched':''),
       (q.marks===3?'Three silver cuts':'')].filter(Boolean).join('  ·  '):'';
    $('wakeStats').innerHTML=`<div>${records.map(([n,h])=>`<span><b>${n}</b>${h}</span>`).join('')}</div>`+
       (won?`<p>${mark}</p><p>${journal.wick?.wake?.show?'At Vesper’s post, board the Night Boat for Pale Finch. ':''}Choose Sea glass in the clerk’s letter to take her home.</p>`:'');
 }
 setText('wakeExit',f.race?'Twin Lights':f.returnTo?'Back to rescue':'To the island');
 setText('wakeList',f.practice?'Game menu':'All duels');
 $('wakeStart').firstElementChild.textContent=won?(f.race?'Back to the cover':f.returnTo?'Back to rescue':'Back to the island'):lost?'Fly again':pause?'Resume':'Ride with Vesper';
 show('wakeExit',!won);show('wakeList',!pause);show('wakeRetry',pause||won);
 setText('wakeRetry',won?'Fly again':'Retry');
 show('wakeAudio',pause);show('wakeCalm',pause||part==='ready');
 wakeBindings();$('wakePanel').scrollTop=0;wakeMove(0);wakeShow(f);
}

function wakeCommand(q){
 const h=wakeHit(q),tap=touchHints(),beat=padUI?'Y':tap?'Beat':'E';
 const dive=padUI?'A':tap?'Dive':'Space';
 if(q.state==='dive'){
    if(q.t>209)return [];
    if(q.skill)return ['','Hold on!',''];
    return [beat,wakeCutWindow(q)===2?'Cut now!':'Cut on silver','A perfect cut heals a heart'];
 }
 if(q.state!=='ride')return [];
 if(q.charge===wakeNeed(q))return [dive,'Dive for the knot','Full charge'];
 if(q.echo){
    const age=wakeEchoAge(q);
    if(age>=0)return [beat,age<19?'Wait for silver':wakeEchoRank(age)===2?'Echo now!':'Beat again',
       age<19?'Release, then beat again':'Follow the swallow'];
 }
 if(!h)return [];
 const {a,d}=h;
 if(h.beat){
    const wave=a.kind==='wave';
    if(!h.inRange&&a.locked)return ['','Clear of the quill','Stay in line to parry'];
    const silver=h.window===2;
    const cooling=!h.ready&&q.at-q.beat>wakeRules[q.level].beat;
    if(!q.level)return [beat,'Hold to guard',wave?'Lift over the wave':'Turn the quill back'];
    if(d>156)return [beat,wave?'Lift over the wave':'Return the quill','Wait for silver'];
    if(cooling&&d<=37)return ['','Wings recovering','Watch the next ring'];
    return [beat,silver?wave?'Lift now!':'Parry now!':wave?'Lift on silver':'Parry on silver',
       q.phase?'':silver?'':'Let the gold ring close'];
 }
 const middle=a.kind==='eye',either=a.kind==='part',safe=wakeSafe(a,q.x);
 const action=middle?'Through the middle':either?'Pick a side':a.side>0?'Bank right':'Bank left';
 const key=padUI?'Stick':tap?'Drag':either||middle?'A / D':a.side>0?'D':'A';
 return safe?['',wakeGold(a,q.x)<.205?'On the star':'In the clear','Hold this line']:
   [key,action,q.level?tap?'Drag on the left':'Aim for the gold star':'Vesper can steer for you'];
}
function wakeLozenge(id,n,current){
 const e=$(id);
 if(e.children.length!==n)e.innerHTML='<i></i>'.repeat(n);
 if(e.dataset.n!==''+n||e.dataset.value!==''+current){
    e.dataset.n=n;e.dataset.value=current;
    for(let i=0;i<n;i++)e.children[i].classList.toggle('lit',i<current);
 }
}
function wakeFlightWords(f){
 const q=f.q,t=q.t,dive=q.state==='dive',ride=q.state==='ride',after=q.state==='dawn',intro=q.state==='rise';
 const full=q.charge===wakeNeed(q),h=wakeHit(q);
 const tap=touchHints();
 const echo=q.echo?wakeEchoAge(q):-1;
 const silver=ride&&h?.window===2&&h.inRange||dive&&wakeCutWindow(q)===2||echo>=0&&wakeEchoRank(echo)===2;
 const skip=padUI?'A':'Space';
 const line=intro?(t<118?'Do you hear it, Vesper?':q.echo?'Guard, then beat again.':'Cut the three knots.'):
    after?(t<167?'':t<441?'A boat bell…':t<719?'She was looking for the light.':'Come on. We’ll take you home.'):
    dive&&(t>=214&&t<=418)?(q.skill===2?(q.heal>0?'Silver cut  ·  Heart restored':'Silver cut'):q.knots===3?'The last knot!':'Knot cut'):
    q.state==='fall'?'Vesper!':'';
 const tell=wakeCommand(q);
 const [button,action,hint]=tell;
 const field=$('wakeField');
 field.classList.toggle('silver',!!silver);field.classList.toggle('charged',full);
 field.classList.toggle('thumb',tap);field.classList.toggle('quiet',after||intro||q.state==='fall');
 field.classList.toggle('cutting',dive);
 show('wakeTop',!after&&!intro);
 show('wakePads',tap&&q.state!=='fall'||full&&ride);
 show('wakeDive',full&&ride||tap&&(intro||after)&&t>(intro?60:176));
 show('wakeFlap',tap&&(ride||dive&&q.t<209));
 setText('wakeDive',after||intro?'Skip':'Dive');
 $('wakeFlap').classList.toggle('held',f.presses.size>0||f.jolt);
 $('wakeBorder').style.opacity=CALM?0:.73*q.bruise;
 show('wakeSpeech',!!line);if(line)setText('wakeSpeech',line);
 show('wakePlay',(!tap&&after&&t>471)||ride||dive&&t<=209);
 show('wakeBank',ride);
 if(ride){
    const bank=$('wakeBank'),n=wakeNeed(q);
    wakeLozenge('wakeBank',n,q.charge);
    bank.setAttribute('aria-valuemax',n);bank.setAttribute('aria-valuenow',q.charge);
 }
 show('wakeAction',!!action);
 if(action){
    const name=$('wakeAction'),cap=name.firstElementChild;
    cap.hidden=!button||tap&&button!=='Drag';
    if(cap.textContent!==button)cap.textContent=button;
    if(name.lastElementChild.textContent!==action)name.lastElementChild.textContent=action;
 }
 setText('wakeTip',after&&t>471?skip+'  ·  Continue':hint||'');
 if(!after&&!intro){
    const e=$('wakeKnots'),number=q.knots+' / 3';
    if(e.firstElementChild.textContent!==number)e.firstElementChild.textContent=number;
    e.lastElementChild.textContent='knots';
    wakeLozenge('wakeHearts',wakeRules[q.level].max,q.hp);
    $('wakeHearts').setAttribute('aria-label',q.hp+' hearts');
 }
 const g=q.last,age=g?q.at-g.when:999;
 const answer=q.echo&&q.at-q.echo.at<79&&!after&&(!dive||q.t<54);
 const tag=answer?(q.echo.rank===2?'Silver echo':'Echo')+'  +'+q.echo.gain:
    (!after&&(!dive||q.t<53)&&age<=109)?
    g.grade<0?'Evaded':!g.grade?g.saved?'Vesper held on':'−1 heart':
    (g.grade===2?'Perfect':wakeQuill(g)?'Returned':'Clear')+(g.gain?'  +'+g.gain:''):'';
 show('wakeGain',!!tag);
 if(tag){
    setText('wakeGain',tag);$('wakeGain').classList.toggle('wound',!g.grade);
    $('wakeGain').style.opacity=answer?ss(79,46,q.at-q.echo.at):ss(110,82,age);
 }
}

function wakeEchoResult(q,won){
 const e=q.echo;
 const play=[e.count+' '+(e.count===1?'echo':'echoes'),q.marks+' silver cut'+(q.marks===1?'':'s'),!q.damage&&won?'Untouched':''];
 const notes=play.filter(Boolean).join('  ·  ');
 const next=wakeTwinLights(q)?'Take the Night Boat out in your adventure. Follow Vesper’s thread on Flyleaf Beach.':
    !e.silver?'Earn a Silver Feather on the rescue to bring a silver wing into the chase.':
    'For Twin Lights, stay unhurt and land a silver echo and a silver cut at each knot.';
 const report=[[q.parries,'returns'],[e.perfect,'silver echoes'],[won?fmtRace(q.finish*STEP):q.knots+' / 3',won?'time':'knots']];
 $('wakeStats').innerHTML=`<div>${report.map(([n,h])=>`<span><b>${n}</b>${h}</span>`).join('')}</div>
    <p>${notes}</p>${won?`<p>${next}</p>`:''}`;
}
