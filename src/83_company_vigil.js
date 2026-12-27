function crewVigilReturn(d){
 const q=d.crane.parked.q;
 const ready=q&&crewRainStreet(q)&&q.heroes[0].hp;
 return crewPrime(ready?'calliro':'vigil',ready?'Return as Iro':'Play as Iro','canopy');
}
function crewVigilCard(d){
 const a=d.crane,i=a.glass,p=d.book.crane;
 const row=d.book.vigil[2*a.level+i],borrowed=!p.home&&i;
 const hands=CREW_KEEPER.arms.map(([name],j)=>crewButton('canopy-'+j,name,'canopy',
    j===i?'chosen':'','aria-pressed="'+(j===i)+'"')).join('');
 const ready=a.parked.q&&crewRainStreet(a.parked.q)&&a.parked.q.heroes[0].hp;
 return `${crewAlbaTop(d)}
 <div class="crCircleLeaf crVigilLeaf crLeaf">
    <div class="crWatchMark"><span>${crewIcon('canopy')}</span>Bellwater <i></i> Iro’s trial</div>
    <h1>Borrowed<br><em>Thunder</em></h1>
    <p>Defend the clock for three rounds. Catch the red hand with a heavy attack to reverse it through your enemies.</p>
    <div class="crCanopies">${hands}</div>
    <p class="crCanopyNote">${CREW_KEEPER.arms[i][1]}</p>
    <div class="crRainRow">${crewButton('rainlevel',CREW_STORY[a.level].name,'guard','','title="Change difficulty"')}
        ${crewButton('rainhelp','Iro’s moves','Book')}</div>
    ${crewPrime('vigilgo','Start trial','right')}
    <div class="crRainInfo"><span>${row.best?'Best &nbsp; '+crewTime(row.best):'Three rounds'}</span><span>${!a.saved?'Held in this tab':borrowed||!p.clear?'On loan':p.home?'Equipped on both shores':'Unlocked'}</span></div>
    ${typeof structuredClone==='function'?crewButton('aftershow','Afterimage <small>3 challenges</small>','Backtime','crAfterGate'):''}
    <div class="crRainRow crVigilRoute">${crewButton('raindesk','One More Circle','crane')}
       ${ready?crewButton('calliro','Return as Iro','right'):crewButton('afteropen','Open replay','Files','','title="Open a playable PNG or MP4"')}</div>
 </div>`;
}
function crewVigilGuide(d){
 const k=padUI?crewPrompts:touchUI?crewNames:crewLetters;
 const call=padUI?'LT + LB':touchUI?'Iro’s portrait':'5';
 const keys=[
    [k.cut,'Strike four times to store a drop of rain.'],
    [k.heavy,'Open just before an incoming hit to catch three drops. Face the attacker. Release for lightning.'],
    [k.skill,'Plant a lantern. Run or switch to sweep the wire through enemies and collect rain.'],
    [k.burst,'Trap opponents in a triangle. The wires close in and strike the centre.'],
    [k.jump,'Jump over the hand. After a perfect dodge, jump to start Storm relay. Switch colours in midair.'],
    [call,'Call Iro. She shares Ember health with Tuck and Calder. Switch back with '+(padUI?'D-pad up':touchUI?'her portrait':'1 or Z')+'.']
 ];
 return `<div class="crFolio crManual crVigilGuide">
    <div class="crCap">${crewIcon('canopy')} Borrowed Thunder</div><h2>Catch the hour</h2>
    <p class="crHandIntro">Just before the red hand reaches your feet, hold ${k.heavy} until it turns blue. The blue hand makes one full turn backwards. Each opponent it passes takes a hit.</p>
    <div class="crKeys">${keys.map(([name,help])=>`<div><b>${name}</b><span>${help}</span></div>`).join('')}</div>
    <p>Both parasols are yours to try here. Win One More Circle to bring Iro to either shore. Deliver Wing and win the fourth Carbon Fleet patrol before the duel to keep Rain glass.</p>
    ${crewPrime('back','Back','back')}
 </div>`;
}
function crewVigilRest(d){
 if(d.retake)return crewAfterRest(d);
 const q=d.q;
 return `<div class="crFolio crBreak crRainRest"><div class="crCap">Round ${q.vigil.round+1} / 3 &nbsp; · &nbsp; ${crewTime(q.real,true)}</div>
    <h2>Borrowed Thunder</h2>
    <p>${q.rules.name} &nbsp; · &nbsp; ${CREW_KEEPER.arms[q.vigil.glass][0]}</p>
    ${crewPrime('resume','Resume','Play')}
    <div class="crAway">
       ${crewButton('rainhelp','Iro’s moves','Book')}
       ${crewButton('mute',muted?'Sound off':'Sound on',muted?'Mute':'Sound')}
       ${crewButton('rainmotion',d.book.cinema?'Cinematic camera':'Steady camera','chart')}
       ${crewButton('vigilgo','Restart trial','Loop')}
       ${crewButton('vigil','Change parasol','canopy')}
       ${crewButton('rainquit','Leave trial','back')}
    </div>
 </div>`;
}
function crewVigilResult(d){
 if(d.retake?.drill)return crewMomentResult(d,d.retake);
 if(d.retake)return crewAfterResult(d);
 const q=d.q,m=q.vigil,win=q.outcome==='won',f=crewVigilFlags(q);
 const row=d.book.vigil[2*q.level+m.glass];
 const text=win?(m.turn?'You turned the clock back '+m.turn+(m.turn>1?' times':' time')+' and struck '+m.eyes+(m.eyes===1?' foe.':' foes.'):'The bells are safe. Try catching the hand next time.'):
    'Use a heavy attack as the red hand reaches you. A catch reverses the hand and charges your next strike.';
 return `${crewAlbaTop(d)}<div class="crCircleLeaf crLeaf crAlbaScore">
    <div class="crWatchMark"><span>${crewIcon('canopy')}</span>${q.rules.name}<i></i> ${CREW_KEEPER.arms[m.glass][0]}</div>
    <h2>${win?'The hour is yours':'Another turn'}</h2>
    <p>${text}</p>
    <div class="crAlbaRecord"><span>${crewTime(q.real)}</span>${win?m.best?'New best':'Best &nbsp; '+crewTime(row.best):'Round '+(m.round+1)}</div>
    <ul>${CREW_VIGIL_FLAGS.map((label,i)=>`<li class="${f&1<<i?'lit':''}">${label}</li>`).join('')}</ul>
    ${d.crane.saved?'':'<p role="status">Record held in this tab. Storage is unavailable.</p>'}
    ${q.watchTape?.pages.length?crewButton('watch','Watch replay','Play','crFilmOpen'):''}
    ${crewPrime(win?'raindesk':'vigilgo',win?'Face Iro on the crane':'Try again',win?'crane':'Loop')}
    <div class="crRainRow">${crewButton('vigil','Change parasol','canopy')}
    ${win?crewButton('vigilgo','Retry','Loop'):''}${crewButton('rainquit','Return','back')}</div>
 </div>`;
}
function crewVigilHUD(d,q,u,x,y){
 const {c,scale:s,w,h,touch}=u,m=q.vigil,small=w<620||h<492;
 const timer=crewTime(q.real,true),waiting=m.next;
 if(d.retake?.drill){crewMomentHUD(u,d.retake,x,y);return;}
 crewLabel(c,'ROUND '+(m.round+1)+' / 3',x,y,Math.max(11,13*s),crewHUDGold,'left','Body',700);
 crewLabel(c,timer,x,y+22*s,Math.max(15,21*s),crewHUDPaper,'left','Deck',600);
 if(d.retake)crewAfterHUD(u,d.retake,x,y);
 else if(!small&&m.turn)crewLabel(c,m.turn+' reversed',x,y+44*s,Math.max(12,14*s),'#91fbff','left');
 if(waiting||d.retake?.hold)return;
 const lead=crewLead(q),iro=crewRole(lead)===8;
 const remaining=crewVigilTime(q);
 const key=padUI?crewPrompts:touch?crewNames:crewLetters;
 const t=iro?key.heavy:key.jump;
 const text=m.back?'Reversed':remaining<=36?(iro?'Catch  ·  ':'Jump  ·  ')+t:remaining<116?'Hand approaching':'';
 if(!text)return;
 const len=small?144:172*s,cy=h*(small?.27:.235);
 const k=m.back||remaining<=36;
 c.save();c.fillStyle=m.back?'#083956e0':k?'#991d2cec':'#121a29eb';
 c.beginPath();c.roundRect(u.x-len/2,cy-14,len,29,8);c.fill();
 crewLabel(c,text,u.x,cy,Math.max(12,15*s),m.back?'#7affff':crewHUDPaper,'center','Body',700);
 crewGauge(c,u.x-len/2+3,cy+12,len-6,3,m.back?sat(m.back*m.pace*2.41/TAU):sat(1-remaining/116),m.back?'#66faf6':'#ffcb63');
 c.restore();
}
function crewVigilNotice(d,q,e){
 if(e.type==='gearFall'){
    crewSay(d,e.left?'Lock broken   ·   '+e.left+' left':'Crown broken',1.056,5);return true;
 }
 if(e.type==='vigilChange'){crewSay(d,'Three bells   ·   Leave the red circles',1.961,6);return true;}
 if(e.type==='turnBack'){
    crewSay(d,'Clock reversed  ·  Release heavy',1.389,6);crewLiveWords(d,'Clock reversed. Release heavy.');return true;
 }
 if(e.type==='bellRound'){
    crewSay(d,e.round===2?'Crack the crown   ·   Reverse or mix colours':'Second bell   ·   The pack',1.89,5);return true;
 }
 return false;
}
