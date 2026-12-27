function crewThreadCrest(){
 return `<svg viewBox="-22 -22 44 44" fill="none" aria-hidden="true">
  <path fill="#e74231" stroke="#ffe1a6" d="M-14-10 -1-20 12-10 -1 6Z"/>
  <path stroke="#ffdf9b" d="M-1-20V6M-14-10Q-2-15 12-10"/>
  <path d="M-1 6C-12 17 10 9 5 19" stroke="currentColor"/>
  <path d="M-9 10-1 8-2 14ZM10 12 4 12 7 17Z" fill="#fa4337" stroke="#ffe7c4" stroke-width=".91"/></svg>`;
}
function crewThreadDoor(q=null){
 const safe=!q||crewHartSafe(q);
 const desc=q?safe?'The Red Thread':'Land safely to play':'<span>Red Thread</span><small>1–2P</small>';
 return crewButton('thread',crewThreadCrest()+desc,'',q?'crSaddleDoor':'crHartDoor crKiteDoor',
    safe?'aria-label="The Red Thread · one or two players"':'disabled');
}
function crewRelayHelp(){
 return (padUI?'Tap your active D-pad direction':touchUI?'Tap your active portrait':'Press Z')+
    ' while gliding for a kite tow. Land to send out a shockwave.';
}
function crewThreadPair(d,i){
 const id=i?d.duet.second:d.duet.first,who=CREW_ROSTER[id],a=d.q.heroes[id%4];
 const name=!i?'P1':d.duet.person?'P2':'Ally';
 const arrow=k=>crewButton('seat-'+(2*i+k),'',k?'right':'back','crShiftSeat',
    `aria-label="${k?'Next':'Previous'} courier for ${name}"`);
 return `<div class="crLoomHero" style="${crewStyle(id)}">
    ${arrow(0)}
    ${crewFaceArt(id)}
    <div><strong>${name}</strong><b>${who.name}</b><small>${who.class} &nbsp;·&nbsp; ${who.arms[a.arm][0]}</small></div>
    ${arrow(1)}
 </div>`;
}
function crewThreadCard(d){
 const t=d.duet,b=d.book.thread,row=b.rows[+t.person][t.level];
 const mode=(n,label)=>crewButton('duo-'+n,label,'','',`aria-pressed="${+t.person===n}"`);
 return `${crewBackHead(d,t.origin)}
 <div class="crLeaf crLoom">
    <div class="crCap">${crewThreadCrest()} Needle Point &nbsp; / &nbsp; Sen’s letter</div>
    <h1>The Red <em>Thread</em></h1>
    <p class="crLoomLine">Twenty people are stranded on the mill roof. Fight in pairs to free the kites that can lift them home.</p>
    <div class="crLoomTabs">${mode(0,'Solo + ally')}${mode(1,'Local co-op')}</div>
    <div class="crLoomCrew">${crewThreadPair(d,0)}${crewThreadPair(d,1)}</div>
    <p class="crLoomNote">${t.person?'Share a keyboard, add a controller or use two controllers.':'Your ally fights beside you and follows your lead.'}</p>
    ${crewPrime('weave',row.clears?'Play again':'Begin rescue','Play')}
    <div class="crLoomSelect">
       ${crewButton('threadlevel',CREW_STORY[t.level].name,'guard','','title="Change difficulty"')}
       ${crewButton('threadkeys','How to play','Book')}
    </div>
 </div>
 <div class="crBottom crLoomFoot"><span>${row.clears?'Best time &nbsp; '+crewTime(row.best):b.rescued[+t.person]?b.rescued[+t.person]+' of 20 kites released':'Reward &nbsp; · &nbsp; Kite Relay'}</span>
    ${row.clears?crewPlate(row.flags):''}
    <span class="crLine"></span>${crewButton('launch','Skip to fight','right','crLaunchNow')}
 </div>`;
}
const CREW_THREAD_LINES=[
   ['Sen’s brother','Sen, I got the string round a chimney just like you said. There are twenty of us here. Please send more kites.'],
   ['Sen','I counted the windows going dark. Then I saw a red kite, higher than the mill.'],
   ['Sen','Take this end. Strike when I do. If we pull the thread through those knots, the kites can reach them.']
];
function crewThreadIntro(d){
 const line=CREW_THREAD_LINES[d.reading];
 return `<div class="crIntro crHartScript"><div class="crCap">Needle Point &nbsp; / &nbsp; Night of the flood</div>
   ${crewButton('skip','Skip','Skip','crSkip')}
   <div><b>${line[0]}</b><p>${line[1]}</p>
   ${crewButton('read',d.reading===2?'Take the thread':'Next','right','crRead')}</div></div>`;
}
function crewThreadCurtain(){
 return `<div class="crIntro crHartScript crLastKite">
    ${crewButton('curtain','Skip','Skip','crSkip')}
    <div aria-live="polite" id="crPromise"><b>Sen</b><p>One more loop.</p></div>
 </div>`;
}
function crewThreadKeys(d){
 const q=d.q,t=q.thread;
 const keys=[
    ['Move','WASD','Arrows','Left stick'],
    ['Attack · hold to chain','J / left click','N','X'],
    ['Heavy · hold, release','K / right click','M','Y'],
    ['Dodge','Left Shift','/','B'],
    ['Jump / glide','Space','Right Shift','A'],
    ['Skill / burst','E / Q',', / .','RT / RB'],
    ['Cross-stitch','F','Enter','LS'],
    ['Switch colour','1–4','U',t.person?'D-pad ← →':'D-pad'],
    ['Hand off','Z','I',t.person?'D-pad ↑ ↓':'Current colour'],
    ['Team seal','R','O','LB'],
    ['Lock on','Tab','Backspace','RS']
 ];
 const pad=touchUI&&!padUI?'Tap the red kite and use the lit portraits to switch.':'Press the stick in for LS or RS.';
 return `<div class="crFolio crThreadGuide">
    <div class="crCap">${q.rules.name} &nbsp; / &nbsp; The Red Thread</div>
    <h2>Work the line</h2>
    <p>Hit a foe to light your end. When both ends shine, get on opposite sides so the ribbon cuts through the knot. Keep attacking while the ring is green.</p>
    <p><strong>Cross-stitch</strong> vaults both couriers into position. ${touchUI&&!padUI?(t.person?'Tap the kite and have P2 press Enter.':'Tap the kite and your ally follows.'):t.person?'Use F and Enter together, or press both left sticks.':'Press F or click your left stick.'} Jump the red waves. If the bird cuts the thread, meet up to mend it. Stand by a fallen partner to lift them.</p>
    <p>Perfect dodges and parries light your end. Time them together to restore Cross-stitch instantly. ${q.level===2?'On Tempest, unblocked hits from the bird cost you your spark. In the second half the waves come back.':''}</p>
    <table><thead><tr><th>Action</th><th>P1</th>${t.person?'<th>P2</th>':''}<th>Controller</th></tr></thead>
    <tbody>${keys.map(([a,b,c,e])=>`<tr><td>${a}</td><td>${b}</td>${t.person?'<td>'+c+'</td>':''}<td>${e}</td></tr>`).join('')}</tbody></table>
    <p>${t.person?'One pad controls P2. With two, each player gets a pad. P1 steers the camera. Each player can swap between two colours. ':''}${pad}</p>
    ${crewPrime('back',d.suspended?'Back to pause':'Choose couriers','back')}
 </div>`;
}
function crewThreadRest(d){
 const q=d.q,t=q.thread;
 return `<div class="crFolio crBreak">
   <div class="crCap">${t.person?'Local co-op':'Solo'} &nbsp; / &nbsp; ${q.rules.name} &nbsp; / &nbsp; ${crewTime(q.real,true)}</div>
   <h2>The Red Thread</h2>
   <p>${d.padLost?'Controller disconnected. Reconnect it or use the keyboard.':t.lifted+' of 20 kites released &nbsp; · &nbsp; '+t.cuts+' cuts'}</p>
   ${crewPrime('resume','Resume rescue','Play')}
   <div class="crAway">
      ${crewButton('threadkeys','How to play','Book')}${crewButton('options','Settings','pawl')}
      ${crewButton('retry','Start over','Backtime')}
      ${t.person?crewButton('solo','Let an ally take over','Company'):''}
      ${crewButton('retire',d.duet.origin,'back')}
   </div></div>`;
}
function crewThreadResult(d){
 const q=d.q,t=q.thread,rec=q.recorded,win=rec.won,home=d.threadTrip||d.threadJournal;
 const flags=['Bring all twenty home','Keep the thread intact','Under '+crewThreadPar(q.level)+' seconds'];
 const row=(label,n)=>`<div><b>${n}</b><small>${label}</small></div>`;
 const note=win?rec.relay?'Kite Relay unlocked. '+crewRelayHelp():'“The red one is yours. I can make another.”  — Sen':
    'Both ends fell. Stand beside a fallen partner to get them back up, or heal the whole party.';
 return `<div class="crFolio crResult crHartResult">
    <div class="crCap">The Red Thread &nbsp; · &nbsp; ${t.person?'Local co-op':'Solo'} &nbsp; · &nbsp; ${q.rules.name}</div>
    <h2>${win?'All twenty home':'The thread falls'}</h2><p class="crStoryText">${note}</p>
    <div class="crScores">${row(rec.fast?'New best':'Time',crewTime(q.real))}${row('Kites',t.lifted+' / 20')}${row('Cuts',t.cuts)}${row('In sync',t.perfect)}</div>
    ${win?`<div class="crObjectives">${flags.map((text,n)=>`<p class="${rec.earned&1<<n?'won':''}"><i></i>${text}</p>`).join('')}</div>`:''}
    <div class="crFinally">
       ${win?crewPrime(home?'retire':'relay',home?'Return to '+d.duet.origin:'Try Kite Relay in Bellwater'):crewPrime('retry','Try again')}
       ${win?crewButton('retry','Retry','Backtime'):''}
       ${crewButton('thread','Change pair','Company')}
       ${win&&home?'':crewButton('retire',d.duet.origin,'back')}
    </div></div>`;
}
