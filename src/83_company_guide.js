function crewGuideLines(which,q,log){
 const coast=!!q?.carbon,harbour=!!q?.pleat,shore=coast||!!q?.port;
 const spring=shore&&log.clear;
 const use=harbour?'Fold the street or follow a prompt':coast?'Read a letter or tend the summit':'Interact at a city bell';
 const rows=[
    ['W A S D','Left stick','Left thumb','Move'],
    ['Drag / arrows','Right stick','Swipe','Turn the camera'],
    ['J / left click','X','Sword','Hold to chain attacks'],
    ['K / right click','Y','Heavy','Hold and release on gold'],
    ['E','RT','Element','Skill'],
    ['Q','RB','Star','Burst at full energy'],
    ['1 2 3 4','D-pad','Portrait','Switch colour'],
    ['Z','Active direction','Active portrait','Hand off to your partner'],
    ['Shift','B','Dash','Dodge through a hit'],
    ['Space','A','Jump','Jump, then glide or plunge with attack'],
    ['R','LB','Seal','Four Signatures or Eightfold'],
    ['Tab / X','RS / LT','Target','Lock or choose another foe'],
    ...(harbour||shore?[
       ['F','LS','Prompt',use],
       ['C',harbour?'LT + LS':spring?'LT + A':'LS','Art','Use your travel ability'],
       ['G','LT + RB','Plane',harbour?'Leave for the next coast':'Board the Skylark'],
       ['M','View','Map',harbour?'Open the harbour chart':'Open your atlas']
    ]:[]),
    ...(shore?[['B','LT + RS','Stag','Call Aster after the rescue or dismount']]:[]),
    ...(coast?[['V','LT + LS','Overprint','Repeat the last three seconds of hits'],['H','Menu','Pause','Go solo on the island']]:[]),
    ...(spring?[['Air F','Air LS','Springfold','Leap in midair, then retrace your flight']]:[]),
    ...(log.wing&&(shore||harbour)?[['Glide + J','Glide + X','Glide + Attack','Cast '+CREW_GLIDERS[log.wing].art+' in free flight']]:[]),
    ['Esc / P','Menu','Pause','Pause and settings']
 ];
 return rows.map(row=>[row[which],row[3]]);
}
function crewGuideCard(d){
 const mode=d.manual||0,b=d.book,i=padUI?1:touchUI?2:0;
 const toggles=['Controls','Timing','Reactions','Partners'].map((s,n)=>crewButton('guide-'+n,s,'',mode===n?'crSelected':'',
    `aria-pressed="${mode===n}"`)).join('');
 const keys=crewGuideLines(i,d.q,b.pleat).map(([action,label])=>`<div><b>${action}</b><span>${label}</span></div>`).join('');
 const tactics=[
    ['One beat before impact','The gold line reaches the red rim as an enemy strikes. Step through it just before contact for slow motion, a full stamina refund and a coloured counter. Jump over low waves.'],
    ['Switch on the spark','Hit, then switch while the portraits glow. The new courier strikes harder. The old one finishes the whole move. Switch just before a hit to counter it.'],
    ['Eight hands, four signatures','Partners share health and burst energy. Hand off after a hit. Land the next attack to strike together and shorten both skill waits.'],
    ['Draw, then let go','Hold the heavy attack until its mark goes gold. You have about a quarter of a second for a perfect release. Tuck spins, Sen pierces, Miri slips behind and Orris slams.'],
    ['Break the guard','A shield catches light strikes. Hit from behind or fill the thin gold line with heavy blows to expose an enemy. Deal much more damage before it stands.'],
    ['Four Signatures','Skills and the end of each attack string leave a colour. Land all four and trigger reactions to fill the seal. Spend it to call everyone in, raise a shield and rescue one fallen courier.'],
    ...(b.pleat.clear?[['Springfold','On either shore, press '+['F','LS','Springfold'][i]+' in the air. Press again to retrace the ribbon and strike. Change courier before returning for a stronger hit.'+(b.pleat.reply?' A full return grants a shield.':'')+(i===1?' Use LT + A for a travel art.':'')]]:[]),
    ...(d.q?.pleat?[['Fold the street','Run out along a street and press '+['F','LS','Fold street'][i]+'. Jump when the seam turns gold. If you land in the sea, look for a pearl under the rise or call for a lift to the compass.']]:[]),
    ...(b.pleat.gliders?[['Gifts from the market','Choose Gliders while exploring. Jump again in the air to unfold a glider. Attack once to use its power. Land and let the gauge refill before casting again.']]:[]),
    ['Make a route','After jumping, press jump again to glide. Firestorms and wind lift the letter. Miri dives with two blades. Sen can loose arrows in the air.']
 ];
 const mix=CREW_PAIRS.map(({pair,name,text},n)=>{
    const [a,b]=pair;
    return `<article><div class="crPair">${crewPlaque(a)}<i>+</i>${crewPlaque(b)}</div><b>${name}</b><p>${text}</p></article>`;
 }).join('');
 const tips=tactics.map(([s,t])=>`<article><b>${s}</b><p>${t}</p></article>`).join('');
 return `${crewBackHead(d,d.suspended?'Battle paused':'The Drowned Press')}
  <div class="crFolio crManual">
    <div class="crCap">The courier’s handbook</div><h2>Combat guide</h2>
    <div class="crMiniTabs">${toggles}</div>
    ${mode===0?`<div class="crKeys">${keys}</div>
     <p>${i===0?'Scroll to zoom. Drag the background or use the arrows to look around. ':''}Press a glowing portrait to make a timed switch. A coloured hit from a new fighter can trigger a reaction.</p>`:
     mode===3?crewPartnerGuide(i):`<div class="crGuide">${mode===1?tips:mix}</div>`}
  </div>`;
}
function crewPartnerGuide(scheme){
 const key=['Press Z','Press the current D-pad direction','Tap your active portrait'][scheme];
 const notes=[
    'Land the opening strike to crack armour. Let Calder fill six bars, then use Flashpoint to lift the target for Tuck.',
    'Catch a group in one rising gust. Vault with Tavi, switch to Sen in the air and loose a volley before you land.',
    'Restore a little health to the entire party. Set Vale’s stars first and send Miri across the lines to heal again.',
    'Shield the lead and shake nearby enemies. Face an incoming shot with Fenna, block at the last instant and send Orris in.'
 ];
 return `<p class="crHandIntro">${key} to trade places. Hit first and hand off while the portraits glow. If your partner connects, you both recover skill time. You share one health bar and one burst.</p>
 <p class="crHandIntro"><b>Eightfold</b> · Land handoffs in two different colours. Watch for gold outlines on the diamonds. At full seal all eight couriers join in and each pair strikes again.</p>
 <div class="crGuide crPartnerRows">${notes.map((text,j)=>`<article style="${crewStyle(j)}">
   <div class="crPairNames">${crewFaceArt(j)}${crewFaceArt(j+4)}<div><b>${CREW_DUETS[j]}</b><small>${CREW_CAST[j].name} &amp; ${CREW_PARTNERS[j].name} · ${CREW_CAST[j].element}</small></div></div>
   <p>${text}</p>
 </article>`).join('')}</div>`;
}
function crewSettingsCard(d){
 const b=d.book,live=!!d.suspended;
 const f=(name,label,on)=>crewButton(name,label+`<span>${on?'On':'Off'}</span>`,'','','aria-pressed="'+on+'"');
 const levels=['More health and a longer dodge window.','The standard fight. Time your counters.','Faster enemies and tighter timing.'];
 const list=CREW_STORY.map((s,i)=>crewButton('level-'+i,`<b>${s.name}</b><small>${levels[i]}</small>`,'',b.level===i?'crSelected':'',
    `aria-pressed="${b.level===i}"`)).join('');
 return `${crewBackHead(d,live?'Battle paused':'The Drowned Press')}
  <div class="crFolio crPreferences"><div class="crCap">Deckle</div><h2>Battle settings</h2>
    <div class="crLevels">${list}</div>
    <div class="crSwitches">
      ${f('motion','Reduced motion',CALM)}${f('films','Burst close-ups',b.cinema)}
      ${f('hints','Battle hints',b.cues)}${f('numbers','Damage numbers',b.numbers)}
      ${f('mute','Game audio',!muted)}${f('touch','Touch controls',padUI?controller.touch:touchUI)}
      ${crewButton('quality','Graphics<span>'+({detail:'High',speed:'Fast',auto:'Auto'})[Q.preferred]+'</span>')}
      ${crewButton('sensitivity','Look speed<span>'+lookSpeed.toFixed(1)+'×</span>')}
    </div>
    <p>${live?'Difficulty changes take effect on the next battle. ':''}Reduced motion disables camera shake and burst close-ups. Sound, motion, touch and graphics also apply on the island.</p>
  </div>`;
}
function crewRestCard(d){
 const q=d.q,info=q.playlist;
 const rows=q.heroes.map(a=>{
    const h=crewBio(a);
    return `<div class="crRestOne">${crewFaceArt(crewRole(a))}<div><b>${h.name}</b><small>${h.arms[a.arm][0]}</small></div><span>${a.hp} HP</span></div>`;
 }).join('');
 return `<div class="crFolio crBreak">
   <div class="crCap">${q.lab?'Practice':q.rules.name} &nbsp; / &nbsp; ${crewTime(q.real,true)}</div>
   <h2>${info.title}</h2>
   ${q.port?`<p>${crewPortAim(q)?.label||'Free exploration'} &nbsp; · &nbsp; ${crewCountBits(q.port.log.sent)} / 4 names restored</p>`:q.lab?'':`<p>${q.hart?crewHartControls(q.hart):info.note}</p>`}
   ${q.lesson?crewTrainingSteps(d,q):`<div class="crRestSquad">${rows}</div>`}
   ${crewPrime('resume',q.plane?'Resume flight':q.port?'Return to the city':q.lab?'Keep practising':'Resume battle','Play')}
   <div class="crAway">
    ${crewButton('guide','Combat guide','Book')}
    ${crewButton('options','Settings','pawl')}
    ${q.port?crewButton('atlas','Bellwater atlas','chart')+crewButton('reequip',q.port.threat?'Equipment locked':'Change weapons','sword','',q.port.threat?'disabled':''):q.lab?crewButton('lab-'+((info.id+1)%CREW_LABS.length),'Next practice','right'):crewButton('retry','Restart','Backtime')}
    ${q.port?crewGliderDoor(q)+crewAirDoor(q)+crewArchiveDoor(q)+(q.stag?.borrowed?'':crewSaddleDoor(q)+crewThreadDoor(q)):''}
    ${q.port?crewButton('sail','Mount Quire','back'):''}
    ${crewButton(q.lab?'practice':'retire',q.port?'The Drowned Press':q.lab?'Practice room':info.type==='endless'?'Bank waves & leave':d.hartTrip?'Back to the trail':'Leave battle','back')}
   </div>
  </div>`;
}
function crewIntroCard(d){
 if(d.q.hart)return crewHartIntro(d);
 const info=d.q.playlist,second=d.reading===1,id=second?info.voice2:info.voice;
 const who=id===4?'Harrow':CREW_CAST[id].name;
 return `<div class="crIntro"><div class="crCap">Letter ${crewIndex(info.id)} &nbsp; · &nbsp; ${info.title}</div>
   ${crewButton('skip','Skip','Skip','crSkip')}
   <div><b>${who}</b><p>${second?info.reply:info.line}</p>
    ${crewButton('read',second?'Fight':'Next','right','crRead')}</div></div>`;
}
function crewResultCard(d){
 if(d.q.hart)return crewHartResult(d);
 const q=d.q,info=q.playlist,rec=q.recorded,win=rec.won,s=q.stats;
 const main=info.type==='page',rush=info.type==='endless',next=win&&main&&info.id+1<CREW_PAGE.length;
 const name=rush?'Watch ended':win?main?'Letter returned':'Crossing complete':'All hands down';
 const reward=rec.prize;
 let boon='';
 if(reward){
    boon=crewArmGifts(...reward).map(([i,k],j)=>{
       const h=CREW_ROSTER[i],newArm=h.arms[k],worn=crewRoleArm(d.book,i)===k;
       return `<div class="crBoon" style="${crewStyle(i)}">${crewIcon(crewArmID[i])}
       <div><small>New ${h.class.toLowerCase()} · ${h.name}</small><b>${newArm[0]}</b><p>${newArm[1]}</p></div>
       ${crewButton('claim-'+j,worn?'Equipped':'Equip',worn?'ok':'','crWear',worn?'disabled':`aria-label="Equip ${newArm[0]} for ${h.name}"`)}</div>`;
    }).join('');
 }
 const news=main&&win?info.after:rush?'You held the court for '+q.wave+' full waves. Best in '+q.rules.name+' · '+rec.best+'.':
    win?'Today’s fleet is clear of the harbour.':'Try '+crewBio(crewLead(q)).name+'’s technique. '+crewBio(crewLead(q)).practice;
 return `<div class="crFolio crResult">
   <div class="crCap">${info.title} &nbsp; · &nbsp; ${q.rules.name}</div>
   <h2>${name}</h2><p class="crStoryText">${news}</p>
   <div class="crScores">${[['Time',crewTime(q.real)],['Best chain',s.combo],['Reactions',s.react.reduce((u,v)=>u+v,0)],['Counters',s.perfect+s.parries]].map(([k,n])=>`<div><b>${n}</b><small>${k}</small></div>`).join('')}</div>
   ${win&&main?`<div class="crObjectives">${['Won',...info.goals.map(crewGoalText)].map((t,n)=>`<p class="${rec.earned&1<<n?'won':''}"><i></i>${t}</p>`).join('')}</div>`:''}
   ${boon}
   ${win&&!next&&main?`<p class="crClose">All eight letters have reached the quay.</p>`:''}
   <div class="crFinally">
    ${crewPrime(next?'page-'+(info.id+1):win&&main?'retire':'retry',next?'Next letter':win&&main?'Return to port':'Try again')}
    ${win&&main?crewButton('retry','Replay','Backtime'):''}
    ${!win||!main||next?crewButton('retire','Leave','back'):crewButton('pages','Battles','Company')}
   </div>
  </div>`;
}

function crewTrainingSteps(d,q){
 const rows=CREW_LESSONS[q.lesson.id].map(([key,n,title,help],i)=>{
    const met=q.lesson.flags&1<<i,old=d.book.practice[q.lesson.id]&1<<i;
    const amount=q.lesson.values[i];
    return `<article><div class="crStep"><i class="${met?'won':''}"></i>
       <b>${title}</b><small>${met?'Done':old?'Earned  ·  '+amount+' / '+n:amount+' / '+n}</small></div><p>${help}</p></article>`;
 });
 return `<div class="crSteps">${rows.join('')}</div>`;
}
