function crewCarbonRest(d){
 const q=d.q,c=q.carbon,p=c.ledger;
 const rows=q.heroes.map(a=>{
    const h=crewBio(a);
    return `<div class="crRestOne">${crewFaceArt(crewRole(a))}<div><b>${h.name}</b><small>${h.arms[a.arm][0]}</small></div><span>${a.hp} HP</span></div>`;
 }).join('');
 const at=crewCarbonAim(q);
 if(d.retreat)return `<div class="crFolio crBreak">
    <div class="crCap">Mount Quire</div><h2>Return to solid ground?</h2>
    <p>Leave this encounter and return to your last safe landing as Tuck. The fleet keeps watch at unfinished posts. Your recovered colours are safe.</p>
    ${crewPrime('resume','Stay with the party','Play')}
    ${crewButton('retreat','Go solo','back','crBack')}
 </div>`;
 return `<div class="crFolio crBreak">
   <div class="crCap">Mount Quire &nbsp; / &nbsp; ${q.rules.name}</div>
   <h2>The Carbon Fleet</h2>
   <p>${at?.name||'Free exploration'} &nbsp; · &nbsp; ${crewCarbonSeals(p)} of 6 colours</p>
   ${c.threat?'<small class="crCheckpoint">Reloading returns you to dry ground. Both sides start at full health.</small>':''}
   <div class="crRestSquad">${rows}</div>
   ${crewPrime('resume',q.plane?'Resume flight':'Return to the party','Play')}
   <div class="crAway">
     ${crewButton('atlas','Island map','chart')}
     ${crewButton('reequip',c.threat?'In combat':'Change weapons','sword','',c.threat?'disabled':'')}
     ${crewButton('guide','Combat guide','Book')}
     ${crewButton('options','Settings','pawl')}
     ${crewGliderDoor(q)}${crewAirDoor(q)}${crewSaddleDoor(q)}${crewThreadDoor(q)}
     ${crewAlbaDoor(d)}
     ${crewButton('island','Go solo','back')}
   </div>
 </div>`;
}
function crewCarbonLog(d,q){
 const p=q.carbon.ledger,h=crewLead(q),id=d.focusPoint;
 const seas=crewCarbonSeals(p),end=crewFlagship(p);
 const chosen=q.field.nests[id]||q.field.post;
 const colour=CREW_COLOURS[id-1],counter=CREW_PAIRS[CREW_COUNTERS[id]];
 const done=id===CREW_QUILL?p.dawn:chosen.done;
 const extra=id===CREW_QUILL?end?
    'Find every lost letter, light the lamp and answer the captain at the summit.':'A light in the highest window.':
    id===CREW_LEADER?seas<4?'Recover any four colours to draw out the captain.':'Rusk changes seals during the battle. Return a stolen print to send her shots back.':
    id===0?'Cutters and hounds patrol the beach. Clear a post to learn Overprint.':
    colour?colour[0]+' seal  ·  '+CREW_REPLIES[id-1][0]+' found a note.':'Optional patrol. A clear post stays clear.';
 const available=crewCarbonAvailable(p,id),goal=p.path===id;
 const line=done?'Cleared':available?goal?'On your route':'Set a course':'Locked';
 const names=counter?counter.pair.map(i=>crewBio(q.heroes[i]).name).join(' + '):'';
 return `<div class="crStampList">
   <div class="crLegend"><b>${line}</b><small>${Math.round(crewGap(h,chosen))} m</small></div>
   <h3>${chosen.name}</h3>
   <p>${colour&&!done?'Recover the '+colour[0].toLowerCase()+' colour near the '+MAIL[id-1].recipient.toLowerCase()+'.':extra}</p>
   ${counter&&!done?`<div class="crCarbonPair">${counter.pair.map(i=>crewFaceArt(q.heroes[i].role)).join('')}<div><b>${counter.name}</b><small>${names}</small></div></div>
      <p class="crFine">Use both elements on the same target or return a stolen attack to tear the seal.</p>`:''}
   ${colour&&done?`<p>${colour[2]}</p>`:''}
   ${!q.carbon.dialog&&crewFleetPage(p,id)?crewButton('reread-'+id,id>0&&id<7?'Read the note again':id===0?'Review Overprint':'Replay scene','Book','crRevisit'):''}
   ${available?crewButton('aim-'+id,goal?'Follow course':'Track on the island','chart','crMain'):''}
   ${p.path>=0?crewButton('aim-15','Clear course','close','crClearPath'):''}
   <p class="crFine">${crewCountBits(p.won)} / 14 posts · ${p.strokes} Overprints · ${p.returns} returns</p>
 </div>`;
}
function crewCarbonColours(q){
 const p=q.carbon.ledger;
 const moments=[[15,'The first ship'],[0,'Overprint'],[13,'The Second Morning'],[14,'The last reply']];
 const scenes=moments.filter(([i])=>crewFleetPage(p,i));
 return `<div class="crFieldManual">
   <div class="crLegend"><b>Recovered colours</b><small>${crewCarbonSeals(p)} / 6</small></div>
   ${CREW_COLOURS.map(([name,hue,line],i)=>{
      const done=crewBit(p.won,i+1);
      return crewButton('station-'+(i+1),`<i class="crCarbonChip" style="--mark:${done?crewColorHex(hue):'#677589'}">${crewIcon(done?'ok':'seal')}</i>
       <span><b>${name}</b><small>${done?line:CREW_CARBON[i+1][0]}</small></span>`,'','crGoal');
   }).join('')}
   ${q.carbon.dialog?'':'<h3>Scenes</h3>'+scenes.map(([i,s])=>crewButton('reread-'+i,s,'Play','crRevisit')).join('')}
 </div>`;
}
function crewCarbonHelp(q){
 const key=padUI?'LT + LS':touchUI?'Overprint':'V',jump=padUI?'A':touchUI?'Jump':'Space';
 return `<div class="crFieldManual">
   <div class="crLegend"><b>Overprint</b><small>${key}</small></div>
   <p>Clear a watch to learn Overprint. Fill your gauge by landing hits. ${key} repeats the last three seconds of strikes where they landed.</p>
   <p>A red print is hostile. Dodge, switch or use Kindle when the marks turn gold to send the remaining strikes back.</p>
   <p>Clear a post and it stays clear. Reloading restores both sides to full health at your last safe landing. You keep your ink, energy, weapons and colours.</p>
   <h3>Field arts</h3>
   ${CREW_PASS.map((m,i)=>`<article>${crewFaceArt(i)}<div><b>${m.name}</b><p>${m.tip}</p></div></article>`).join('')}
   <p>Hold ${jump} against a wall to climb. In the air, tap ${jump} to unfold a letter. ${padUI||touchUI?'Go solo from the pause menu':'Press H to go solo'} for island errands.</p>
 </div>`;
}
function crewCarbonChart(d){
 const q=d.q,n=d.travelTab,c=q.carbon,p=c.ledger,h=crewLead(q);
 const percent=u=>clamp((u+MAPX)*50/MAPX,2,98);
 const pins=[...q.field.nests,q.field.post].map(g=>{
    const id=g.id,done=id===CREW_QUILL?p.dawn:g.done;
    const active=d.focusPoint===id,available=crewCarbonAvailable(p,id);
    const type=done?'ok':id===CREW_LEADER?'anchor':id===CREW_QUILL?'sun':id>6||!id?'sword':'seal';
    const mark=CREW_COLOURS[id-1]?.[1]||0xffc45d;
    const line=`style="left:${percent(g.x)}%;top:${percent(g.z)}%;--mark:${crewColorHex(mark)}" aria-label="${g.name}${done?', cleared':''}" title="${g.name}" aria-pressed="${active}"`;
    const klass='crMapPin'+(done?' crQuiet':!available?' crShut':id>0&&id<7?' crBright':' danger')+(active?' crPresent':'');
    return crewButton('station-'+id,'',type,klass,line);
 }).join('');
 return `<div class="crCartHead">
   ${crewButton('back','Back','back','crBack')}<i></i>
   <span>${crewIcon('seal')}${crewCarbonSeals(p)} / 6</span>
   <span>${crewIcon('Book')}${STAT.found.length} letters</span>
   <span>${crewIcon('sun')}${STAT.done?'Lamp lit':'Lamp dark'}</span>
 </div>
 <div class="crChart">
   <div class="crMapPaper"><div class="crMapPane">
    <canvas id="crWaterMap" width="960" height="960" role="img" aria-label="Mount Quire, your trail and fleet patrols"></canvas>
    ${n===4?crewBenchPins(q,percent):pins}
    <svg class="crBearing" aria-hidden="true" viewBox="-13 -13 26 26" style="left:${percent(h.x)}%;top:${percent(h.z)}%;transform:translate(-50%,-50%) rotate(${-d.view.eye.yaw}rad)">
      <path d="M0-10 8 9 0 5-8 9Z" fill="#fff5da" stroke="#0c223d" stroke-width="2"/><path d="M0-6V4L5 6Z" fill="#2fa89b"/>
    </svg>
   </div></div>
   <div class="crPortLog">
    <h2>Mount Quire</h2>
    <div class="crMiniTabs">${['Fleet','Colours','Stamps','Guide','Folds'].map((s,i)=>crewButton('chart-'+i,s,'',i===n?'crSelected':'',`aria-pressed="${i===n}"`)).join('')}</div>
    <div class="crScroll">${n===0?crewCarbonLog(d,q):n===1?crewCarbonColours(q):n===2?crewMapStamps(d,q):n===4?crewBenchList(q):crewCarbonHelp(q)}</div>
   </div>
 </div>`;
}
function crewCarbonDraw(d){
 const sheet=$('crWaterMap');if(!sheet)return;
 const q=d.q,ctx=sheet.getContext('2d'),h=crewLead(q),s=sheet.width;
 const at=(x,z)=>mapPt(s,x,z);
 ctx.fillStyle='#e7d9aa';ctx.fillRect(0,0,s,s);
 ctx.drawImage(islandPrint(s),0,0);
 ctx.lineWidth=1;ctx.strokeStyle='#2949532d';
 for(let n=-200;n<=200;n+=50){
    ctx.beginPath();ctx.moveTo(...at(n,-250));ctx.lineTo(...at(n,250));
    ctx.moveTo(...at(-250,n));ctx.lineTo(...at(250,n));ctx.stroke();
 }
 ctx.lineCap='round';ctx.lineJoin='round';
 const track=STAT.track;
 if(track.length){
    ctx.beginPath();
    for(const [i,a] of track.entries()){
       const p=at(a[0],a[2]);
       if(i===0||a[4])ctx.moveTo(...p);else ctx.lineTo(...p);
    }
    ctx.lineWidth=4.84;ctx.strokeStyle='#fff4d178';ctx.stroke();
    ctx.lineWidth=2.92;ctx.strokeStyle='#48355abe';ctx.stroke();
 }
 const target=crewCarbonAim(q);
 if(target){
    ctx.beginPath();ctx.moveTo(...at(h.x,h.z));ctx.lineTo(...at(target.x,target.z));
    ctx.lineWidth=8;ctx.strokeStyle='#392931ac';ctx.stroke();
    ctx.lineWidth=3.8;ctx.setLineDash([7,10]);ctx.strokeStyle='#ffe293';ctx.stroke();ctx.setLineDash([]);
 }
 for(const m of MAIL){
    const [x,z]=at(m.x,m.z);
    ctx.beginPath();ctx.arc(x,z,6.07,0,TAU);ctx.fillStyle=STAT.found.includes(m.id)?'#296446':'#d9502f';ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle='#fff1c4';ctx.stroke();
 }
 for(const o of q.foes){
    if(!o.hp||o.home||o.asleep)continue;
    ctx.beginPath();ctx.arc(...at(o.x,o.z),4.96,0,TAU);ctx.fillStyle='#ac2626';ctx.fill();
 }
 const points=[
    ['North sorting house',-84,-174],['Sitting Crane',125,-150],['Flyleaf Beach',-19,214],['The Dog-Ear',164,111],
    ['Marigold',-42,187],['Vellum Falls',158,-104],['Blotter Fen',-123,104],['The Spindle',-164,41],
    ['Mount Quire',-14,-19]
 ];
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 20px Deck, Georgia, serif';
 for(const [label,x,z] of points){
    ctx.lineWidth=5;ctx.strokeStyle='#fcf1cbca';ctx.strokeText(label,...at(x,z));
    ctx.fillStyle='#1c3851';ctx.fillText(label,...at(x,z));
 }
 ctx.save();ctx.translate(75,91);ctx.fillStyle='#263a56';
 ctx.fillText('N',0,-47);ctx.beginPath();ctx.moveTo(0,-33);ctx.lineTo(12,19);ctx.lineTo(0,8);ctx.lineTo(-12,19);ctx.closePath();ctx.fill();
 ctx.restore();
}
