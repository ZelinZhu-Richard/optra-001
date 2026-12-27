function crewSoundLedger(log){
 const choir=crewSoundChorus(log.notes);
 return `<div class="crChoir">${CREW_SOUND_VOICES.map(({name,color},i)=>{
    const found=(log.notes>>(3*i))&7,shone=(log.gold>>(3*i))&7;
    return `<div style="--voice:#${color.toString(16).padStart(6,'0')}" aria-label="${name}, ${crewCount(found)} of 3 replies, ${crewCount(shone)} gold">
       <b>${name}</b><div aria-hidden="true">${[1,2,4].map(x=>`<i class="${shone&x?'g':found&x?'w':''}"></i>`).join('')}</div>
       <small>${choir&(1<<i)?'Singing':crewCount(found)+' / 2'}</small>
    </div>`;
 }).join('')}</div>`;
}
function crewSoundKeys(){
 const touch=touchUI&&!padUI;
 const use=padUI?'LS':touch?'Reply':'F';
 const follow=padUI?'RS':touch?'Follow':'Tab',aim=padUI?'X':touch?'Turn back':'X',camera=padUI?'RB':touch?'Camera':'G';
 return `<div class="crAirGoals">
    <small>${follow}</small><span>Follow the lights or steer freely</span>
    <small>${use}</small><span>Hold to sing back. Tap at the centre for gold.</span>
    <small>${padUI?'RT':touch?'Pleat':'E'}</small><span>Visit the folding harbour</span>
    <small>${aim} · ${camera}</small><span>Reverse course · Switch view</span>
 </div>`;
}
function crewSoundBrief(d,q,header,lock){
 const to=q.carbon?1:0,log=d.book.air.sound,leg=log.legs[to];
 const name=CREW_SOUND_SHORES[to],found=crewSoundChorus(log.notes)===7;
 const message=!found?'Answer two calls from each ray to meet Piper.':
    log.gold===CREW_SOUND_FULL?'Nine gold calls. Piper wears the dawn. Visit the Hangar.':
    'Ride Piper in the Hangar. Gold calls for golden wings · '+crewCount(log.gold)+' / 9';
 const active=d.q?.plane?.runway;
 const resume=!to&&(d.origin==='title'?crewSoundOccupied(saved()):quireStopReason());
 const follow=crewButton('airguide','Follow '+(d.airGuide?'on':'off'),'lock','','aria-pressed="'+!!d.airGuide+'"');
 const best=leg.best?'Best '+crewTime(leg.best):'About a minute';
 const where=to?'Touch down in the city.':'Land in your island adventure.';
 return header+`<section class="crAirLetter crLeaf crFlightBrief crCrossing">
    ${crewNightTabs(d)}
    <h1><i>Starling</i> Sound</h1>
    <p class="crSeaAim">${message}</p>
    ${crewSoundLedger(log)}
    ${crewSoundKeys()}
    <div class="crAirTune">${follow}${crewButton('flightguide','Pilot guide','fold')}<span>${best}</span></div>
    ${lock?crewButton('back',lock,'back','crAirLock'):crewPrime('depart',active?'Resume crossing':'Fly to '+name,'lark')}
    ${d.airShow?crewButton('pleat','Fly straight to Pleat','fold','crHarbourCall'):''}
    <small class="crAirNote">${resume?'At the light your island journey resumes where you left it.':where+' Your last foothold stays safe at sea.'}</small>
 </section>`;
}
function crewSoundPause(d){
 const q=d.q,p=q.pod,from=CREW_SOUND_SHORES[+p.departed],coast=p.town?'Pleat':CREW_SOUND_SHORES[+p.city];
 const range=Math.round(crewAirDistance(crewLead(q),p.town?CREW_PLEAT_GATE:p.gates[+p.city]));
 return `<div class="crFolio crBreak crSoundRest">
   <div class="crCap">${p.city?'Eastbound':'Westbound'} &nbsp; / &nbsp; ${crewTime(q.t,true)}</div>
   <h2>Starling Sound</h2>
   <p>${coast} &nbsp; · &nbsp; ${range} m &nbsp; · &nbsp; ${crewCount(p.notes)} / 9 this flight</p>
   ${p.reward?'<p>'+(p.reward.gilt?'Golden wings for Piper':'Meet Piper in the Hangar after landing')+'</p>':''}
   ${crewSoundLedger(q.book.air.sound)}
   ${crewSoundKeys()}
   ${crewPrime('resume','Resume flight','Play')}
   <div class="crAway">
    ${crewButton('seatown',p.town?'Resume crossing':'Visit Pleat','fold')}
    ${crewButton('seafollow','Follow '+(q.plane.lock?'on':'off'),'lock','','aria-pressed="'+!!q.plane.lock+'"')}
    ${crewButton('seareverse','Fly to '+CREW_SOUND_SHORES[+!p.city],'Loop')}
    ${crewButton('options','Settings','pawl')}
    ${crewButton('soundback','Return now to '+from,'back')}
   </div>
 </div>`;
}

/* Passages from the pilots' log, read at the table before takeoff. */
const CREW_SEA_LOG=[
 'I lit a match to show her where I was. She lit the whole sea.',
 'I made my first kite here. I still send up a spool of string, in case it wants to come down.',
 'There’s a mark beneath each wing. Look closely. Someone signed them.',
 'My first passenger paid for the crossing with a song. You’re about to hear it.',
 'Cut the engine over the reeds. You’ll hear the little one trying to start it again.',
 'The clouds look solid from above. It took me years to trust a street.',
 'Count the stars in the lake. One of them will swim up to meet you.',
 'I used to ring the bell for the boats. One morning the water rang back.'
];
function crewSoundManual(d,q,form,seats){
 const touch=touchUI&&!padUI;
 const use=padUI?'LS':touch?'Reply':'F',turn=padUI?'X':touch?'Turn back':'X';
 const lens=padUI?'RB':touch?'Camera':'G';
 const key=(name,action)=>touch?action:name+' · '+action;
 return `<header class="crHeader">${crewButton('back','Crossing','back','crBack')}
    <span class="crLine"></span><span class="crFlyName">${crewIcon('fold')} Pilot guide</span>
 </header>
 <section class="crAirLetter crLeaf crAirCodex crSeaLog">
    <div class="crAirSeats">${seats}</div>
    <h1>${form.name} <i>/ ${form.job}</i></h1>
    <p>“${CREW_SEA_LOG[d.airManual]}”</p>
    ${d.airShow?crewPrime('flywith','Choose '+form.name,'lark'):crewPrime('back','Return to crossing','back')}
    <div class="crCap">Starling Sound</div>
    <p class="crAirTip"><b>${key(use,'Reply')}.</b> Hold as a ray calls. Answer two of each ray’s three calls to meet Piper. Your replies carry across flights.</p>
    <p class="crAirTip"><b>For gold</b>, release first, then tap at the centre of the ring. Get all nine for Piper’s golden wings.</p>
    <p class="crAirTip"><b>${key(turn,'Turn back')}.</b> Try a missed call again or fly through the light to reach land.</p>
    <p class="crAirTip"><b>${key(lens,'Camera')}.</b> Cycle through chase, ${CALM?'steady follow':'flight film'} and cockpit. The middle view turns Follow on.</p>
 </section>`;
}
