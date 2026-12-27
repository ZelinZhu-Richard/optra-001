function crewSaddleDoor(q){
 return crewButton('antlers',crewHartCrest()+(q.stag?'Ride with Aster':'Rescue Aster'),'','crSaddleDoor');
}
function crewSaddleTips(rank){
 const controls=padUI?crewPrompts:touchUI?{...crewNames,mount:'Stag',cut:'Volley',jump:'Bound',evade:'Charge',heavy:'Bell drop'}:crewLetters;
 const rows=[
    ['mount','Call or dismount on open ground'],
    ['jump',rank===2?'Leap, then bound twice in midair':'Leap, then bound again in midair'],
    ['evade','Charge through the front line'],
    ['cut','Hold to fire your colour at nearby foes'],
    ['heavy','Vault off and ring a shockwave on landing'],
    ['skill','Dismount into a skill']
 ];
 return `<div class="crKeys">${rows.map(([key,text])=>`<div><b>${controls[key]}</b><span>${text}</span></div>`).join('')}</div>`;
}
function crewStagHint(q,touch){
 const action=padUI?'X':touch?'Volley':'J';
 return action+'  ·  '+CREW_MOUNTED[crewRole(q.ember||crewLead(q))].name;
}
function crewSaddleArsenal(d){
 const role=crewRole(d.q.ember||crewLead(d.q));
 const tip=padUI?'tap your current D-pad direction':touchUI?'tap your active portrait':'press Z';
 return `<div class="crFolio crManual crStagArms">
   <div class="crCap">Aster &nbsp; / &nbsp; Mounted combat</div><h2>Eight riding arts</h2>
   <p class="crHandIntro">Land a shot, then ${tip} as your portrait lights up. Your partner fires back. If that shot lands, the pair strike a duet together.</p>
   <div class="crGuide crPartnerRows">${CREW_MOUNTED.map((m,i)=>`<article style="${crewStyle(i)}">
      <div class="crPairNames">${crewFaceArt(i)}<div><b>${m.name}</b><small>${CREW_ROSTER[i].name}${i===role?' · Riding now':''}</small></div></div>
      <p>${m.note}</p></article>`).join('')}</div>
   ${crewButton('back','Aster','back','crBack')}
 </div>`;
}
function crewSaddleCard(d){
 const q=d.q,rank=crewHartRank(d.book),away=!crewHartSafe(q),stay=d.book.hart.stay;
 const next=rank?'The last crossing':'The eighth bell';
 const go=rank?'Four-duet rematch':'Answer the bell';
 const place=q.port?'Flyleaf Beach on Mount Quire':'First Ferry in Bellwater';
 const art=CREW_MOUNTED[crewRole(q.ember||crewLead(q))];
 const progress=rank===1?'Free all four bells in the rematch to earn the brass saddle and one more bound.':
    rank===2?'Hand off on a hit to have your partner return fire.':'';
 const keys=padUI?'the D-pad':touchUI?'the portraits':'1–4 and Z';
 const salutation=rank?'Aster':'A bell in the fog';
 return `<div class="crFolio crBreak crStagBook">
   ${crewHartCrest()}<div class="crCap">${rank?rank===2?'Brass saddle':'Travelling companion':'An optional rescue'}</div>
   <h2>${salutation}</h2>
   ${rank?`<p>Switch with ${keys} as you ride. Gallop across water while your stamina lasts.</p>
    ${crewSaddleTips(rank)}<p><b>${art.name}</b> · ${art.note} ${progress}</p>`:
    `<p>The children followed the white stag’s bells across the flood. The children got home. The stag is still tied to the clock.</p>
    <p>${crewHartControls({need:2})}</p>
    <p>Free Aster to ride through Bellwater and over Mount Quire. A second bell hangs at ${place}.</p>`}
   ${away?'<p>Finish the fight or land safely before answering the bell.</p>':
      `<div class="crCap">${next} &nbsp; · &nbsp; ${CREW_STORY[d.book.level].name}</div>${crewPrime('hart-'+(rank?1:0),go)}`}
   <div class="crAway">
    ${rank&&crewHasDawn(d.book.port?.archive)?crewButton('companyWings',d.book.hart.foldWings?'Wear dawn wings':'Stow dawn wings','',d.book.hart.foldWings?'':'crSelected'):''}
    ${rank?crewButton('ridingarts','Eight riding arts','Book'):''}
    ${rank?crewButton('companyStay',crewHartCrest()+(stay?'Let Aster follow':'Wait until called'),'',stay?'crSelected':''):''}
    ${rank?crewButton('hart-0','First rescue','Backtime','',away?'disabled':''):''}
    ${crewButton('back',d.fromDock?'Leave the bell':'Back','back')}
   </div>
  </div>`;
}
