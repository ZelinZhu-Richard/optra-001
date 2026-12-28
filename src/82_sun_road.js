/* The same seven addresses live on the island, in the journal and
   in the loose flight. No alternate course or pre-recorded motion. */
function solarGuide(){
 const [bow,jump,beat]=solarKeys();
 const rest=touchUI||padUI?'centre the stick':'let go of the movement keys';
 return 'Face a flower. Hold '+bow+' and release on white. Press '+jump+' twice to glide. Draw before the centre to fly through, or '+rest+' to rest on the flower. Press '+beat+' once per current for a wingbeat.';
}
function solarAtlas(pin,path,current){
 if(moraEarned())pin(nacreSite.id,nacreSite,nacreSite.icon,nacreSite.ink);
 if(freeMora()){
    const aim=freeMoraAim(mapGoal());
    if(aim){
       const dash=[[P.x,P.z],[aim.q.x,aim.q.z]];
       path(dash,'#f6fff7',8);path(dash,'#22417a',4,[9,5]);
    }
    if(aim&&aim.type!=='port'){
       const m=moraCircle(aim.q),loop=[];
       for(let i=0;i<=56;i++)loop.push([m.x+moraRadius*Math.cos(i*TAU/56),m.z+moraRadius*Math.sin(i*TAU/56)]);
       path(loop,'#fff5d9',7);path(loop,'#ab3831',3.7,[8,5]);
    }
    for(const w of moraPorts())pin(w.id,w,w.icon,w.ink,true);
    return;
 }
 if(!knowsRoad()||journal.road?.shown===false)return;
 const route=trip.focus?.startsWith('sun-rose-')||trip.focus?.startsWith('high-post-')||highRegion();
 if(!solarPractice()&&current!=='places'&&!route)return;
 const points=sunRoses.map(q=>solarPlace(q.i));
 const trail=[noonDial,...points].map(a=>[a.x,a.z]);
 path(trail,'#fff8dcee',8);path(trail,'#be5a20',4,[12,7]);
 const mask=journal.road?.mask||0;
 if(highOpen()){
    nightAtlas(pin,path);
    for(const w of highStops){
       const a=w.i?highPost:points[6];
       path([[a.x,a.z],[w.x,w.z]],'#57325f',4,[8,6]);
       const done=w.i?highMark(w.i):highLog()?.letter;
       pin(w.id,w,done?'✓':w.icon,w.ink,true);
    }
 }
 for(const q of sunRoses){
    const found=mask&1<<q.i;
    pin(q.id,points[q.i],found?'✓':String(q.i+1),found?'#126f64':'#a4481d',true);
 }
}
function solarLegend(icon,pinRow){
 const rescue=moraEarned()?pinRow(nacreSite.id,icon(nacreSite.icon,nacreSite.ink),'Nacre',
    nacreLog()?.cuts?nacreLog().cuts+' / 3 cut':nacreLog()?.wins?'Rescued':'Distress call'):'';
 if(freeMora()){
    const aim=freeMoraAim(mapGoal());
    return rescue+moraPorts().map(w=>pinRow(w.id,icon(w.icon,w.ink),w.title,
       w===aim?.q?'Destination':spotMeters(w))).join('');
 }
 if(!knowsRoad()||journal.road?.shown===false)return rescue;
 const a=solarNext()||sunRoses[0];
 const rows=pinRow(a.id,icon(a.icon,a.ink),'The Sun Road',solarPop(journal.road?.mask||0)+' / 7');
 if(!highOpen())return rows;
 const house=supperOpen()?pinRow(supper.id,icon(supper.icon,supper.ink),supper.title,
    highFeet()===supper?'Here':solarPop(supperBook().stars)+' / 7 stars'):'';
 return rescue+rows+house+highStops.map(w=>pinRow(w.id,icon(w.icon,w.ink),w.title,
    w.i&&highMark(w.i)?'Clue found':w===highFeet()?'Here':spotMeters(w))).join('');
}
function solarBookPage(){
 if(!isAdventure()||!knowsRoad())return '';
 const b=journal.road||solarBook(),shown=b.shown;
 const count=solarPop(b.mask),p=solarNext()||sunRoses[0];
 const stamps=sunRoses.map(q=>`<button data-rose="${q.i}" aria-pressed="${trip.focus===q.id}" title="${q.title}" aria-label="${q.title}${b.mask&1<<q.i?', collected':''}" class="${b.mask&1<<q.i?'gathered':''}">${b.mask&1<<q.i?'✓':q.i+1}</button>`).join('');
 const extra=[b.bright?'Seven white shots':'',b.feathers?'Seven wingbeats':''].filter(Boolean);
 return `<article id="solarLeaf">
    <div class="cap">Bow of Hours  ·  ${count} / 7 flowers</div>
    <h3>The Sun Road</h3>
    <p>${solarGuide()}</p>
    <div id="roseMarks">${stamps}</div>
    ${highOpen()?highJournal():''}
    <p>${b.time?'One flight in '+solarTime(b.time)+(extra.length?'  ·  '+extra.join('  ·  '):''):'Longest flight  ·  '+b.best+' / 7. Collect in any order or fly from one to seven for a time.'}</p>
    <div class="row"><button data-rose="${p.i}" class="alt">Track ${p.title.replace(/^The /,'the ')}</button>
    <button data-flowers aria-pressed="${shown}">${shown?'Hide flowers':'Show flowers'}</button></div>
    <p>${shown?'Look away from the flowers to fly your own line.':'Free aim. The bow follows your camera. Stand near the sundial to start another climb.'}</p>
 </article>`;
}
function moraGuide(){
 const [bow,jump,grab]=solarKeys(),parry=touchUI?'Parry':grab,cut=touchUI?'Cut':grab;
 return 'Release '+bow+' on white. '+jump+' clears the low wave. '+parry+' returns the high wave. Run out of red marks. Fill the blue bar and use '+cut+' up close. Stand in gold to shoot through each seal.';
}
function highJournal(){
 const log=highLog();
 const badge=w=>w.i?(highMark(w.i)?'✓':w.icon):'✉';
 const places=highStops.map(w=>`<button data-dock="${w.i}" aria-pressed="${trip.focus===w.id}">${badge(w)} ${w.title}</button>`).join('');
 return `<h3>The lost address</h3><p>${highMission(highPost)}</p>
    <div class="row" id="highList">${places}</div>
    ${supperJournal(log)}
    ${log?.mora?.wins?`<p>Mora · ${log.mora.wins} cleared${log.mora.time?' · '+solarTime(log.mora.time):''}${log.mora.clean?' · No wounds':''}</p>`:''}
    ${log?.orchard?`<p>Orchard · ${solarTime(log.orchard)}${log.gold&1?' · Six white shots':' · Six white shots earn a gold seal.'}</p>`:''}
    ${log?.window?`<p>Glass Quay · ${solarTime(log.window)}${log.gold&2?' · Perfect fit':' · Lock three exact fits without hints for a gold seal.'}</p>`:''}
    ${log?.chime?`<p>Last Belfry · ${solarTime(log.chime)}${log.gold&4?' · The golden hour':' · Clear all nine knocks with six perfect and no misses for gold.'}</p>`:''}
    ${highFragments.map(([title,line],i)=>highMark(i+1,log)?`<p><b>${title}</b> · ${line}</p>`:'').join('')}`;
}
function highMission(w){
 const log=highLog(),[bow,jump,grab]=solarKeys();
 if(!log?.letter)return 'A letter for Oriel is waiting at the High Post. Stand on the seal or go to the counter. '+(touchUI?'Tap Read.':'Press '+grab+' to read.');
 const here=highFeet();
 if(inMora())return moraGuide();
 if(supperOpen()&&(w===supper||nightFlying()||here===supper||w===highPost&&here===highPost))return supperGuide();
 const near=w===here&&w.i&&!highMark(w.i);
 if(near)return w.hint+'. On the centre seal, '+(touchUI?'tap Begin.':'press '+grab+' to begin.');
 if(here&&distanceTo(P,highDock(w))>solarRange)return 'This kite is out of reach. Travel via the High Post or the Glass Quay.';
 if(log.mora?.second)return 'One knot left. Return to the centre of the High Post to pick up where you left off.';
 if(log.mora?.wins)return log.mora.invited?'Bring the invitation to the High Post.':'Finish reading Oriel’s letter at the High Post.';
 if(log.marks===7)return 'All three clues are on the letter. Bring it back to Oriel.';
 return highChapters()+' of 3 clues. Face a winged kite, release '+bow+' and press '+jump+' twice to catch the current.';
}
$('duels').addEventListener('click',e=>{
 const action=e.target.closest('button[data-rose],button[data-flowers],button[data-dock]');
 if(!action||mode!=='pause'||!isAdventure()||!knowsRoad())return;
 const ledger=journal.road??=solarBook();
 if(action.hasAttribute('data-flowers')){
    ledger.shown=!ledger.shown;
    if(!ledger.shown&&(trip.focus?.startsWith('sun-rose-')||trip.focus?.startsWith('high-post-')))trip.focus=STAT.done?'none':'lamp';
    saveRun();openDuels();$('duels').querySelector('[data-flowers]').focus({preventScroll:true});
    return;
 }
 if(action.hasAttribute('data-dock')&&highOpen()){
    const index=Number(action.dataset.dock);
    const w=action.dataset.dock==='nacre'&&moraEarned()?nacreSite:index===4&&supperOpen()?supper:highStops[index];
    if(!w)return;
    ledger.shown=true;trip.focus=w.id;saveRun();resume();
    if(!moraMounted()&&!supperSitting())faceMarker(w===nacreSite?w:highBearing()||w);
    return;
 }
 const q=sunRoses[Number(action.dataset.rose)];
 if(!q)return;
 ledger.shown=true;trip.focus=q.id;saveRun();resume();faceMarker(mapGoal());
});

// A press on the chart makes a choice. Only the explicit flight row
// can replace a pin, resume play and ask Mora to follow it.
function freeMoraAim(dest){
 if(!freeMora()||moraOutOfReach())return null;
 const w=moraPort();
 if(nacreOpen())return {q:w,type:'nacre'};
 if(moraMarked())return {q:w,type:'mark'};
 if(dest&&trip.focus!=='road'&&!moraPorts().includes(dest)&&moraValidPoint(dest))return {q:dest,type:'place'};
 return {q:w,type:'port'};
}
function freeMoraFollow(){
 const r=freeMora();
 if(mode!=='pause'||!r)return;
 const to=freeMoraAim(mapGoal());
 if(!to)return;
 if(to.type==='place'&&!editMark(to.q))return;
 if(to.type==='port')trip.focus=to.q.id;
 saveRun();resume();
 if(!r.leg)IN.grab=1;
}
