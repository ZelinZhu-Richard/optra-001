/* The harbour chart is drawn from the current hinge angles, so the
   distance on the chart changes even halfway through a fold. */
function crewPleatChart(q){
 const l=q.book.pleat,p=CREW_PLEAT,a=crewLead(q),wards=q.field.pleat.wards;
 const dx=a.x-p.x,dz=a.z-p.z;
 const label=['N','E','S','W'];
 const ring=r=>`<circle r="${r}" stroke="#91cfc5" stroke-width=".4" fill="none" opacity=".46" stroke-dasharray="1.41 2.47"/>`;
 return `<svg viewBox="-116 -116 232 232" role="img" aria-label="Pleat. Gold arrow marks your position.">
    <defs>
       <radialGradient id="crDeepSea"><stop stop-color="#225563"/><stop offset="1" stop-color="#0c2235" stop-opacity=".2"/></radialGradient>
       <path id="crKey" d="M-7-17H7L17-7V7L7 17H-7L-17 7V-7Z"/>
    </defs>
    <circle r="112" stroke="#95b7ac" stroke-width=".51" fill="url(#crDeepSea)"/>
    ${[48,86,109].map(ring).join('')}
    ${wards.map((b,i)=>{
       const on=l.pin===i,lit=l.lit&1<<i,tint=crewColorHex(b.trim);
       const y=-(b.r-p.quay),w=(-y-p.hub)*.25;
       const found=l.pearls&1<<i,seek=l.pin===i+5;
       const jewel=found||l.pearls||l.lit===15||seek;
       return `<g transform="rotate(${90*i})">
           <path fill="#80fff6" d="M-3-108L0-112L3-108Z"/>
           <path stroke="${tint}" fill="#0c2038" stroke-width=".83" d="M-6-19V${y}h12V-19Z"/>
           ${b.panels.map((v,j)=>`<path d="M-5 ${-p.hub-w*j}v${-w}h10Z" fill="${tint}" opacity="${.23+(j%2?-.17:.46)*b.open}"/>`).join('')}
           ${jewel?`<g transform="translate(0,${-p.hub-w})">
              ${seek?'<circle r="8.2" stroke="#ffda8b" stroke-width="1.21" fill="none"/>':''}
              <circle r="4.34" stroke="#b2fcff" stroke-width="1" fill="${found?'#ccfffb':'#0e273b'}"/>
              <circle r="1.28" cx="-1" cy="-1" fill="#fff8d7"/>
           </g>`:''}
           <g transform="translate(0,${-b.r}) rotate(${-90*i})" stroke="${tint}" color="${tint}">
              <use href="#crKey" fill="${lit?tint:'#102338'}" stroke-width="1"/>
              ${on?`<circle r="22" stroke="#ffd885" stroke-width="1.1" fill="none"/>`:''}
              <text x="0" y="4.2" font-family="Deck, serif" font-size="13" font-weight="600" text-anchor="middle" stroke="none" fill="${lit?'#162335':tint}">${label[i]}</text>
           </g>
        </g>`;
    }).join('')}
    <use href="#crKey" transform="scale(1.18)" fill="#173346" stroke="#e9cc8a"/>
    ${l.pin===4?'<circle r="22.5" stroke="#ffd885" stroke-width="1.3" fill="none"/>':''}
    <path fill="none" stroke="#ffdda1" stroke-width=".62" d="M0-17 5-5 17 0 5 5 0 17-5 5-17 0-5-5Z"/>
    <g transform="translate(${dx} ${dz}) rotate(${-a.yaw*180/Math.PI})">
       <circle r="10.5" fill="#092139" opacity=".67"/>
       <path d="M0-11L6 6 0 3-6 6Z" fill="#ffcc59" stroke="#130e28" stroke-width="1"/>
    </g>
 </svg>`;
}
function crewPleatAdvice(q,i){
 const turn=padUI?'LS':touchUI?'Fold street':'F',jump=padUI?'A':touchUI?'Jump':'Space';
 const use=padUI?'LS':touchUI?'Springfold':'F';
 const l=q.book.pleat,m=q.pleat.active;
 if(i>=5){
    const b=q.field.pleat.wards[i-5];
    return b.name+'   ·   '+(b.goal?'Jump off the side':'Walk onto the street and '+(touchUI&&!padUI?'tap Fold street':'press '+turn))+
       '. Swim beneath the first arch from the compass.';
 }
 if(i===4){
    if(!m&&l.pearls===15&&!l.reply)return 'Bring the four pearls back to the bell. Answer Lumi one last time.';
    if(!m&&l.reply)return 'On either shore, spring up in midair with '+use+'. Switch courier and fly back for a stronger strike and a shield.';
    return 'Break the clasps or use '+use+' twice to cut a cable on gold. For a gold seal, cut four cables high and lose no one.';
 }
 if(i>=0){
    const tip=[
       'Steer through all nine ribbons. For gold, jump on gold and pass through six centres.',
       'Break the hook’s guard or pull on gold. For gold, keep every rope and lose no one.',
       'Walk the flower song. For gold, play all three phrases without a replay or mistake.',
       'Leave a shadow on each clock. For gold, finish in under 30 seconds without an extra rewind.'
    ];
    if(!m&&l.lit&~l.gliders&1<<i)return 'Collect '+CREW_GLIDERS[i+1].name+' at the striped stall on the left as you approach the lamp.';
    if(m||l.lit&1<<i)return tip[i];
    return CREW_PLEAT_LETTERS[i].name+'   ·   '+CREW_PLEAT_LETTERS[i].hint;
 }
 if(l.pearls===15&&l.lit===15&&!l.reply)return 'Four voices under the water. Ring the bell again and listen for their reply.';
 if(l.clear&&!l.reply)return 'Lumi left one pearl beneath each folded street. Track them here, then bring all four to the bell.';
 return (touchUI&&!padUI?'Tap Fold street as you run.':turn+' folds the street underfoot.')+' Press '+jump+' on gold to soar. Choose a district to mark it.';
}
function crewPleatPause(d){
 const q=d.q,s=q.pleat,l=q.book.pleat,wards=q.field.pleat.wards;
 const free=!s.arrival&&!s.active&&!s.threat;
 const hunt=l.pearls||l.lit===15||l.pin>=5,lit=crewCount(l.lit);
 const title=l.reply?'The fifth light':l.clear?'The letters came home':l.lit===15?'Ring the bell at the compass':'Light the four harbour lamps';
 const action=s.active?.i??l.pin;
 const name=action===4?'The Last Mooring':action>=5?'Pearl   ·   '+wards[action-5].name:
    action>=0?wards[action].title:title;
 const row=(i,key,tint,title,note)=>{
    const on=l.pin===i,mark=on?'◆':key;
    return crewButton('pleatpin-'+i,`<em style="color:${tint}">${mark}</em><span>${title}<small>${note}</small></span>`,'',on?'crSelected':'',
       `aria-pressed="${on}" aria-label="${on?'Unmark':'Mark'} ${title}. ${note}"`);
 };
 const last=l.rounds[q.level];
 return `<div class="crFolio crHarbour">
    <div class="crCap">Starling Sound &nbsp; / &nbsp; ${lit} of 4 lamps</div>
    <h2>Pleat</h2>
    <p>${name}</p>
    <section class="crHarbourGrid">
       <div class="crCompass">
          ${crewPleatChart(q)}
          ${hunt?l.pearls===15?'<span>4 pearls recovered</span>':
             crewButton('findpearl',(l.pin>=5?'Stop tracking':'Track pearls')+' &nbsp; '+crewCount(l.pearls)+' / 4','','',`aria-pressed="${l.pin>=5}"`):''}
       </div>
       <div class="crPiers">
       ${wards.map((b,i)=>{
          const status=l.lit&~l.gliders&1<<i?'Collect '+CREW_GLIDERS[i+1].name:l.lit&1<<i?l.gold&1<<i?'Gold seal':'Lamp lit':b.title;
          const note=status+(l.best[i]?' · '+crewTime(l.best[i]):'');
          return row(i,['N','E','S','W'][i],crewColorHex(b.trim),b.name,note);
       }).join('')}
       ${lit===4?row(4,'✦','#ffda8d','Compass',last.best?'Best · '+crewTime(last.best):'The Last Mooring'):''}
       </div>
    </section>
    <p class="crHarbourTip">${crewPleatAdvice(q,action)}</p>
    ${crewPrime('resume','Resume','Play')}
    <div class="crAway">
       ${s.active&&s.active.mode!=='won'?crewButton('harbourretry','Try again','Loop'):''}
       ${s.active?crewButton('harbourexit','Leave challenge','back'):''}
       ${free?crewButton('pleatback','To the compass','Loop'):''}
       ${free?crewGliderDoor(q):''}
       ${free?crewButton('pleatgo','Take off','lark'):''}
       ${crewButton('guide','Combat guide','fold')}
       ${crewButton('options','Settings','pawl')}
       ${crewButton('pleathome','Return to '+CREW_SOUND_SHORES[+s.voyage.departed],'back')}
    </div>
 </div>`;
}
