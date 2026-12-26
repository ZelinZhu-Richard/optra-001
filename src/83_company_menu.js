/* The press sits across the water from the island. A single screen
   owns its four-courier roster and the local book of trial records. */
function crewBackHead(d,label){
 return `<div class="crHeader">${crewButton('back',label,'back','crBack')}
    <span class="crLine"></span>
    ${crewRound('mute',muted?'Mute':'Sound',muted?'Turn sound on':'Mute sound')}
    ${crewRound('options','pawl','Battle settings')}</div>`;
}
function crewPlaque(i){
 return `<span class="crTone" style="${crewStyle(i)}">${crewIcon(crewToneID[i])}${CREW_CAST[i].element}</span>`;
}
function crewHubCard(d){
 const b=d.book,reach=crewReachPage(b),index=Math.min(CREW_PAGE.length-1,reach);
 const name=CREW_PAGE[index].title,complete=reach===CREW_PAGE.length;
 const arms=crewArmCount(b);
 return `${crewBackHead(d,d.origin!=='title'?'Return to the island':'Deckle')}
 <div class="crLeaf crHome">
   <div class="crLogo"><span>${crewSigil()}</span><p>Deckle<i></i>The far shore</p></div>
   <h1>The Drowned<br><em>Press</em></h1>
   <p class="crSummary">${complete?'Eight letters recovered. Harrow’s fleet returns at midnight.':'Take four couriers across the water. Recover the letters that should never have come back.'}</p>
   ${crewPrime('city',b.port.visited?'Return to Bellwater':'Explore Bellwater')}
   <div class="crNext"><b>${complete?'Final battle':'Letter '+crewIndex(index)}</b><span>${name}</span></div>
   ${crewButton('continue',complete?'Face Harrow':reach?'Continue story':'Begin story','Play','crCourtWay')}
   <div class="crWays">
    ${crewButton('pages','Battles<small>'+reach+' / 8</small>','Company')}
    ${crewButton('party','Party &amp; weapons<small>'+arms+' / 16</small>','sword')}
    ${crewButton('practice','Practice','sigil')}
    ${crewButton('guide','Combat guide','Book')}
   </div>
 </div>
 <div class="crBottom">${crewButton('level',CREW_STORY[b.level].name,'guard','crDifficulty','title="Change difficulty"')}
  <small>${crewFlagCount(b)} / 24 ribbons</small><span></span>
  ${crewButton('daily','Daily crossing','Clock','crChallenge')}
  ${crewButton('endless','Endless','Loop','crChallenge')}
 </div>`;
}
function crewPagesCard(d){
 const b=d.book,reach=crewReachPage(b),id=d.page,selected=CREW_PAGE[id];
 const row=b.pages[id][b.level];
 const [i,k]=selected.prize;
 const rows=CREW_PAGE.map((page,n)=>{
    const open=n<=reach,flags=crewSeals(b,n);
    const s=`<span>${crewIndex(n)}</span><b>${open?page.title:'Sealed letter'}</b>${open?crewPlate(flags):crewIcon('guard')}`;
    return crewButton('select-'+n,s,'',n===id?'crSelected':'',open?`aria-pressed="${n===id}"`:'disabled');
 }).join('');
 return `${crewBackHead(d,'The Drowned Press')}
  <div class="crFolio">
   <div class="crCap">The court of tides</div><h2>Eight letters</h2>
   <div class="crBook">
    <div class="crList">${rows}</div>
    <div class="crDetail">
      <div class="crCap">Letter ${crewIndex(id)}</div>
      <h3>${selected.title}</h3>
      <p>${selected.note}</p>
      <div class="crInside"><span>${row.best?'Best time &nbsp; '+crewTime(row.best):selected.waves.length===1?'Marshal duel':selected.waves.length+' waves'}</span><span>${CREW_STORY[b.level].name}</span></div>
      <div class="crObjectives">${['Complete the letter',...selected.goals.map(crewGoalText)].map((text,n)=>`<p class="${row.flags&1<<n?'won':''}"><i></i>${text}</p>`).join('')}</div>
      <div class="crPrize" style="${crewStyle(i)}">${crewIcon(crewArmID[i])}<div><small>${crewArmOwned(b,i,k)?'Recovered':'Weapon reward'}</small><b>${CREW_CAST[i].arms[k][0]} &nbsp; · &nbsp; ${CREW_CAST[i].name}</b></div></div>
      ${crewPrime('page-'+id,row.best?'Fight again':'Enter battle')}
    </div>
   </div>
  </div>`;
}
function crewPracticeCard(d){
 const arms=d.trialArms;
 const lessons=CREW_LABS.map((l,i)=>crewButton('lab-'+i,
    `<span>${crewIndex(i)}</span><div><b>${l.title}</b><small>${l.note}</small>${crewPlate(d.book.practice[i],'stitches')}</div>${crewIcon('right')}`)).join('');
 return `${crewBackHead(d,'The Drowned Press')}
 <div class="crFolio crLessons">
  <div class="crCap">Practice room &nbsp; · &nbsp; ${crewStitches(d.book)} / 18 stitches</div>
  <h2>Make your own rhythm</h2>
  <p>Try any weapon with full bursts and no knockouts. Each room has three challenges. Pause to see all three.</p>
  <div class="crLoan">
    ${CREW_CAST.map((h,i)=>crewButton('borrow-'+i,`${crewFaceArt(i)}<span>${h.name}<small>${h.arms[arms[i]][0]}</small></span>`,'','','title="Try a different weapon"')).join('')}
  </div>
  <div class="crTraining">${lessons}</div>
 </div>`;
}
function crewRosterCard(d){
 const b=d.book,i=d.card,cast=CREW_CAST[i],pending=d.chosen,old=d.trial?d.trialArms[i]:b.arms[i];
 const open=d.trial||crewArmOwned(b,i,pending),page=crewArmPage(i,pending);
 const buttons=CREW_CAST.map((h,j)=>crewButton('hero-'+j,`${crewFaceArt(j)}<small>${h.name}</small>`,'',j===i?'crCurrent':'',`aria-label="${h.name}" aria-pressed="${j===i}"`)).join('');
 const arms=cast.arms.map(([name],j)=>{
    const available=d.trial||crewArmOwned(b,i,j);
    return crewButton('arm-'+j,`${crewIcon(available?crewArmID[i]:'guard')}<span>${name}</span>${old===j?crewIcon('ok'):''}`,
       '',pending===j?'crSelected':'',`aria-pressed="${pending===j}"`);
 }).join('');
 const chosen=open?crewButton('wear',pending===old?(d.trial?'On loan':'Equipped'):(d.trial?'Try in practice':'Equip weapon'),old===pending?'ok':'sword',
    'crWear',pending===old?'disabled':''):pending===3?`<p class="crUnlock">Return a letter to ${CREW_ADDRESSES[i].person} in Bellwater.</p>`:`<p class="crUnlock">Earn this in Letter ${crewIndex(page)} · ${CREW_PAGE[page].title}</p>`;
 return `${crewBackHead(d,d.returnCity?'Bellwater':d.trial?'Practice room':'The Drowned Press')}
 <div class="crTurner" aria-hidden="true"><span>${crewIcon('Orbit')} Drag to turn</span></div>
 <div class="crLeaf crWard" style="${crewStyle(i)}">
   <div class="crCast">${buttons}</div>
   <div class="crPerson"><h2>${cast.name}</h2>${crewPlaque(i)}</div>
   <div class="crJob">${cast.role} · ${cast.class}</div>
   <p class="crBio">${cast.bio}</p>
   <div class="crMiniTabs">
    ${crewButton('weapons','Weapons','',!d.moves?'crSelected':'')}
    ${crewButton('moves','Abilities','',d.moves?'crSelected':'')}
   </div>
   ${d.moves?`<div class="crAbilities">${[[cast.skill,cast.gift],[cast.burst,cast.finish],[cast.heavy,cast.practice]].map(([n,t],j)=>`<article>${crewIcon(j===0?crewToneID[i]:j===1?'sigil':crewArmID[i])}<div><b>${n}</b><p>${t}</p></div></article>`).join('')}</div>`:
   `<div class="crArmList">${arms}</div><p class="crBenefit">${cast.arms[pending][1]}</p><div class="crEquip">${chosen}</div>`}
   <div class="crSlotRow">${d.returnCity?'':crewButton('lead',b.front===i?'Party leader':'Lead with '+cast.name,b.front===i?'ok':'seal','crLeader',b.front===i?'disabled':'')}
    ${crewButton('turn','Turn','Orbit','crTurn')}</div>
 </div>`;
}
