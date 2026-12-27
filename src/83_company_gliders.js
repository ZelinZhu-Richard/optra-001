function crewGliderDoor(q){
 const log=q.book?.pleat;
 if(!log||!log.gliders&&!q.pleat||!crewGliderAccess(q))return '';
 return crewButton('gliders','Gliders','fold');
}
function crewWingDevice(){
 return padUI?['A','X']:touchUI?['Jump','Attack']:['Space','J'];
}
function crewWingStamp(i){
 const halves=[
    'M2 19 31 7 30 28 26 24 1 38 10 25 13 25 17 17Z',
    'M2 9 22 12 31 20 31 27 20 35 20 29 12 29 16 24 6 22 13 19Z',
    'M3 15 9 7 22 5 30 14 26 17 14 14 8 13ZM1 19 10 23 23 20 29 26 20 35 9 33Z',
    'M4 6Q23 7 23 19Q20 3 30 1L31 31Q22 42 12 36L16 31Q5 31 3 22L13 21Q5 17 4 6Z',
    'M3 3Q19 3 31 19L30 30 21 38 14 41 18 34Q8 38 10 30L14 23Q3 22 3 3Z'
 ];
 const piece=`<path d="${halves[i]}" fill="currentColor" fill-opacity=".21"/><path d="${halves[i]}"/>`;
 return `<svg viewBox="0 0 64 44" aria-hidden="true">${piece}<g transform="translate(64 0) scale(-1 1)">${piece}</g>
    <path d="M32 10V34M16 15 32 23 48 15"/><circle cx="32" cy="22" r="3" fill="currentColor"/></svg>`;
}
function crewGliderCard(d){
 const q=d.q,r=d.workbench,i=r.key,log=q.book.pleat,m=CREW_GLIDERS[i],b=CREW_PLEAT_WARDS[i-1];
 const worn=i===log.wing,owned=crewGliderOwns(log,i),earned=i>0&&log.lit&1<<(i-1),near=i-1===crewGliderNear(q);
 const where=!earned?'Light the lamp in '+b?.name+'.':'Visit the striped awning on the left in '+b.name+'.';
 const [jump,hit]=crewWingDevice();
 const acts=CREW_GLIDERS.map((item,key)=>{
    const equipped=key===log.wing,got=crewGliderOwns(log,key);
    const tag=equipped?'Equipped':got?'In your bag':log.lit&1<<(key-1)?'Ready for collection':'Locked';
    const title=item.name+' · '+tag;
    return crewButton('pattern-'+key,crewWingStamp(key)+(equipped?'<i>◆</i>':''),
       '',(key===i?'crSelected ':'')+(got?'':'crUnmade'),
       `style="--tint:${crewColorHex(item.ink)}" title="${title}" aria-label="${title}" aria-pressed="${key===i}"`);
 }).join('');
 const caption=worn?'Equipped':owned?'In your bag':earned?'Lamp lit':'Lamp unlit';
 const label=worn?'Keep flying':owned?'Equip glider':earned&&near?'Collect & equip':'';
 return `<div class="crWings" style="--paint:${crewColorHex(m.ink)}">
    <div class="crWingHero">
       <header>${crewButton('wingback',(padUI?'B  ·  ':'')+(r.shop?'Market':'Back'),'back','crBack')}
          <span class="crLine"></span><small>${crewCount(log.gliders)} / 4 collected</small>
       </header>
       <div id="crWingLook" role="img" aria-label="${m.name} glider. ${r.tilt<0?'Underside':'Top view'}"></div>
       <div class="crWingTurn">
          ${crewButton('wingleft',padUI?'LT':'', 'back','', 'aria-label="Rotate left"')}
          ${crewButton('wingflip',(padUI?'Y  ·  ':'')+(r.tilt<0?'Show top':'Turn over'),'roll')}
          ${crewButton('wingright',padUI?'RT':'', 'right','', 'aria-label="Rotate right"')}
       </div>
    </div>
    <section class="crWingBook" aria-label="Glider workshop">
       <div class="crCap">${padUI?'LB  ‹  Gliders  ›  RB':'Gliders'}<span class="crLine"></span>${caption}</div>
       <div class="crWingRow" role="group" aria-label="Select a pattern">${acts}</div>
       <div class="crWingInfo" aria-live="polite">
          <h2>${m.name}</h2>
          <small>${i?b.name:'Sen’s post room'}</small>
          <blockquote>“${m.line}”</blockquote>
          <strong>${crewIcon(['fold','wind','knives','ink','orrery'][i])}${m.art}
             ${i?`<small>${(m.cool/120).toFixed(1)} s</small>`:''}</strong>
          <p>${m.move}</p>
          <div class="crWingSteps"><kbd>${jump}</kbd> in air ${i?`<span>→</span><kbd>${hit}</kbd> to cast`:'to glide'}</div>
       </div>
       ${label?crewPrime('wingfit',(padUI?'A  ·  ':'')+label,worn?'ok':'fold'):
          `<div class="crWingLock">${crewIcon(earned?'chart':'lock')}<span>${where}</span></div>`}
    </section>
 </div>`;
}
