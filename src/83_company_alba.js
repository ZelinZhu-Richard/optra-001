function crewAlbaDoor(d){
 return crewButton('crane','One More Circle<small>'+ (d.book.crane.clear?'Rematch':'Sky duel')+'</small>','crane','crSkyDoor');
}
function crewAlbaTop(d){
 const p=d.crane.parked;
 const title=p.q?.carbon?'Mount Quire':p.q?.port?'Bellwater':p.from==='direct'?'Deckle':'The Press';
 return `<div class="crHeader">${crewButton('rainquit',title,'back','crBack')}<span class="crLine"></span>
    ${d.part==='crane'&&d.q.alba?crewButton('skyshow','Play trailer','Play','crBack')+crewRound('afteropen','Files','Open a playable print'):''}
    ${crewRound('mute',muted?'Mute':'Sound',muted?'Turn sound on':'Mute sound')}</div>`;
}
function crewAlbaCard(d){
 const a=d.crane,role=crewActorRole(a.hand,a.lead);
 const person=CREW_ROSTER[role],arm=person.arms[crewRoleArm(d.book,role)][0];
 const log=d.book.crane,mark=log.rows[a.level];
 const faces=CREW_ROSTER.map((actor,i)=>crewButton('rainlead-'+i,crewFaceArt(i),'',i===role?'chosen':'',
    `aria-pressed="${role===i}" title="${actor.name} · ${actor.class}" aria-label="Start with ${actor.name}"`)).join('');
 const entries=mark.best?`Best &nbsp; ${crewTime(mark.best)}`:log.clear?'New difficulty':'Two phases';
 return `${crewAlbaTop(d)}
 <div class="crCircleLeaf crLeaf">
    <div class="crWatchMark"><span>${crewIcon('crane')}</span>Mount Quire <i></i> Night watch</div>
    <h1>One More<br><em>Circle</em></h1>
    <p>Earn the keeper’s place on a paper crane. Dodge her blade, turn the rain against her and keep the lamp lit.</p>
    <div class="crRainCrew"><b>${person.name}</b><i></i>${arm}</div>
    <div class="crRainFaces" aria-label="Choose the first courier">${faces}</div>
    <div class="crRainRow">${crewButton('rainlevel',CREW_STORY[a.level].name,'guard','','title="Change difficulty"')}
        ${crewButton('rainhelp','How to fight','Book')}${crewButton('vigil','Try Iro','canopy')}</div>
    ${crewPrime('rainstart',log.clear?'Take the watch':'Meet Iro','right')}
    <div class="crRainInfo"><span>${entries}</span><span>${log.home?'Delivered':a.mail.home?'Letter aboard':'Sitting Crane'}</span></div>
 </div>`;
}
function crewAlbaKeys(){
 const touch=touchUI&&!padUI;
 const k=padUI?crewPrompts:touch?crewNames:crewLetters;
 return [
    [padUI?'LS · RS':touch?'Drag':'WASD · Arrows','Move and look'],
    [padUI||touch?k.cut+' · '+k.heavy:'J · K','Strike and charge'],
    [k.evade+' · '+k.jump,'Dodge and jump'],
    [k.lock,'Lock on or look freely'],
    [k.skill+' · '+k.burst,'Use skill or full burst'],
    [padUI?'D-pad':touch?'Portrait':'1 – 4','Switch courier'],
    [padUI?'Same arrow':touch?'Your portrait':'Z','Call your partner'],
    [k.chorus,'Use all four colours']
 ];
}
function crewAlbaHelpCard(d){
 const a=d.crane;
 const state=a.mail,b=d.book.crane;
 const rows=crewAlbaKeys().map(([key,text])=>`<li><kbd>${key}</kbd><span>${text}</span></li>`).join('');
 const clue=b.home?'Iro keeps the letter in her sleeve.':'Deliver the Wing letter at Sitting Crane and clear its Carbon Fleet patrol on the same journey.';
 return `<div class="crFolio crRainGuide">
 <div class="crHeader">${crewButton('back',d.suspended?'Pause':'One More Circle','back','crBack')}<span class="crLine"></span></div>
 <div class="crCap">Keeper’s notes</div>
 <h2>Take the watch</h2>
 <div class="crLessonSplit"><ul>${rows}</ul>
 <div class="crLessonText">
    <h3>Watch her umbrella</h3>
    <p>Red ink marks her next cut. Dodge into it just before it lands. Jump the low rings. If you slip off the wing, strike when the little cranes arrive.</p>
    <h3>Turn the storm</h3>
    <p>She catches arrows with the open canopy. Get behind her, or bait the lightning onto her feet. When the gold bar fills, land a close cut for extra damage.</p>
    <h3>Storm relay ${b.clear?'· learned':''}</h3>
    <p>Win the watch to call Iro on Mount Quire and in Bellwater. Jump after a perfect dodge, then switch midair. Each new colour calls lightning. All four earn a shield.</p>
    <h3>One letter ${b.home?'· delivered':''}</h3>
    <p>${clue}</p>
    <div class="crRainSeals"><span class="${state.given||b.home?'paid':''}">Wing</span><span class="${state.side||b.home?'paid':''}">Carbon</span></div>
 </div></div>
 ${crewPrime('back',d.suspended?'Back to pause':'Back to the wing','back')}
 </div>`;
}
function crewAlbaRest(d){
 if(d.retake)return crewAfterRest(d);
 const q=d.q,w=q.alba;
 const name=w.mode==='duel'||w.mode==='lift'?'Night watch':'One More Circle';
 return `<div class="crFolio crBreak crRainRest"><div class="crCap">${q.rules.name} &nbsp; · &nbsp; ${crewTime(w.duration,true)}</div>
    <h2>${name}</h2>
    <p>${w.round===2?'The storm':'The wager'} &nbsp; · &nbsp; ${crewBio(crewLead(q)).name}</p>
    ${crewPrime('resume','Resume','Play')}
    <div class="crAway">
       ${crewButton('rainhelp','How to fight','Book')}
       ${crewButton('mute',muted?'Sound off':'Sound on',muted?'Mute':'Sound')}
       ${crewButton('rainmotion',d.book.cinema?'Cinematic camera':'Steady camera','chart')}
       ${crewButton('raincues',d.book.cues?'Hints on':'Hints off','bell')}
       ${crewButton('rainagain','Restart duel','Loop')}
       ${crewButton('rainquit','Leave the wing','back')}
    </div>
 </div>`;
}
function crewAlbaResult(d){
 if(d.retake)return crewAfterResult(d);
 const q=d.q,w=q.alba,win=w.mode==='won',row=d.book.crane.rows[q.level];
 const a=crewAlbaFlags(w);
 const stamps=CREW_ALBA_BADGES.map(([name,hint],i)=>`<li class="${a&1<<i?'lit':''}" title="${hint}">${name}</li>`).join('');
 const epilogue=w.home?'The letter has reached its last address.':'The flock will stay with Iro until the morning.';
 const lesson=w.lastMove&&CREW_IRO_MOVES[w.lastMove];
 const tip=lesson?lesson.name+' · '+lesson.tell+'.':'Switch couriers while a strike lands to carry the combo into the next weapon.';
 return `${crewAlbaTop(d)}
 <div class="crCircleLeaf crLeaf crAlbaScore">
    <div class="crWatchMark"><span>${crewIcon('crane')}</span>${q.rules.name} <i></i> ${win?w.record?'Best time':'Watch kept':'Night watch'}</div>
    <h2>${win?w.home?'Before us':'First light':'One more try'}</h2>
    <p>${win?w.first?'Iro joins you. Call her on either shore, or jump after a perfect dodge to strike from her parasol.':epilogue:tip}</p>
    <div class="crAlbaRecord"><span>${crewTime(w.duration)}</span>${win?w.record?'New best':row.best?'Best &nbsp; '+crewTime(row.best):'':'Phase '+w.round}</div>
    ${win?`<ul>${stamps}</ul>`:`<p>${q.stats.perfect} perfect dodges &nbsp; · &nbsp; ${w.breaks} guard breaks</p>`}
    ${!d.crane.saved?'<p role="status">Record held in this tab. Storage is unavailable.</p>':''}
    ${q.watchTape?.closed?crewButton('watch','Watch the duel','Play','crFilmOpen'):''}
    ${win?crewVigilReturn(d):crewPrime('rainagain','Try again','Loop')}
    <div class="crRainRow">${crewButton('raindesk','Change party','Company')}
    ${crewButton(win?'rainagain':'rainquit',win?'Rematch':'Leave',win?'Loop':'back')}${win?crewButton('rainquit','Return','right'):''}</div>
 </div>`;
}
