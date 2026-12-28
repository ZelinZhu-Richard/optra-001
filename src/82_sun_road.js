/* The same seven addresses live on the island, in the journal and
   in the loose flight. No alternate course or pre-recorded motion. */
function solarGuide(){
 const [bow,jump,beat]=solarKeys();
 return 'Face a flower. Hold '+bow+' and release on white. Press '+jump+' twice to glide. Draw again before you reach the centre. Press '+beat+' once per current for a wingbeat.';
}
function solarAtlas(pin,path,current){
 if(!knowsRoad()||journal.road?.shown===false)return;
 const route=trip.focus?.startsWith('sun-rose-');
 if(!solarPractice()&&current!=='places'&&!route)return;
 const points=sunRoses.map(q=>solarPlace(q.i));
 const trail=[noonDial,...points].map(a=>[a.x,a.z]);
 path(trail,'#fff8dcee',8);path(trail,'#be5a20',4,[12,7]);
 const mask=journal.road?.mask||0;
 for(const q of sunRoses){
    const found=mask&1<<q.i;
    pin(q.id,points[q.i],found?'✓':String(q.i+1),found?'#126f64':'#a4481d',true);
 }
}
function solarLegend(icon,pinRow){
 if(!knowsRoad()||journal.road?.shown===false)return '';
 const a=solarNext()||sunRoses[0];
 return pinRow(a.id,icon(a.icon,a.ink),'The Sun Road',solarPop(journal.road?.mask||0)+' / 7');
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
    <p>${b.time?'One flight in '+solarTime(b.time)+(extra.length?'  ·  '+extra.join('  ·  '):''):'Longest flight  ·  '+b.best+' / 7. Collect in any order or fly from one to seven for a time.'}</p>
    <div class="row"><button data-rose="${p.i}" class="alt">Track ${p.title.replace(/^The /,'the ')}</button>
    <button data-flowers aria-pressed="${shown}">${shown?'Hide flowers':'Show flowers'}</button></div>
    <p>${shown?'Look away from the flowers to fly your own line.':'Free aim. The bow follows your camera. Stand near the sundial to start another climb.'}</p>
 </article>`;
}
$('duels').addEventListener('click',e=>{
 const action=e.target.closest('button[data-rose],button[data-flowers]');
 if(!action||mode!=='pause'||!isAdventure()||!knowsRoad())return;
 const ledger=journal.road??=solarBook();
 if(action.hasAttribute('data-flowers')){
    ledger.shown=!ledger.shown;
    if(!ledger.shown&&trip.focus?.startsWith('sun-rose-'))trip.focus=STAT.done?'none':'lamp';
    saveRun();openDuels();$('duels').querySelector('[data-flowers]').focus({preventScroll:true});
    return;
 }
 const q=sunRoses[Number(action.dataset.rose)];
 if(!q)return;
 ledger.shown=true;trip.focus=q.id;saveRun();resume();faceMarker(mapGoal());
});
