function crewMomentTip(i){
 const k=padUI?crewPrompts:touchUI?crewNames:crewLetters;
 if(i===0)return 'Hold '+k.heavy+' until the hand turns blue.';
 if(i===1)return k.burst+'  ·  '+(padUI?'D-pad down':touchUI?'Miri':'3')+'  ·  '+k.skill+'  ·  '+k.cut;
 return k.skill+'  ·  '+k.burst+'  ·  Hold '+k.cut;
}
function crewMomentCard(d){
 const i=d.watch.moment,m=CREW_MOMENTS[i];
 const earned=d.crane.earned||0;
 const rule=i?' in '+(m.span/120)+' s':'';
 return `<div id="crOrbit" aria-hidden="true"></div>
 <header class="crHeader">
   ${crewButton('watchquit','Iro’s trial','back','crBack')}
   ${crewButton('watchphoto','Photo','Camera','crBack')}
 </header>
 <section class="crMomentSlip">
    <div class="crMomentDots">
       ${crewButton('watchprev','','back','','aria-label="Previous moment"')}
       ${CREW_MOMENTS.map((a,n)=>crewButton('moment-'+n,crewIndex(n),'',(n===i?'selected ':'')+(earned&1<<n?'done':''),'aria-label="'+a.title+(earned&1<<n?', cleared':'')+'" aria-pressed="'+(n===i)+'"')).join('')}
       ${crewButton('watchnext','','right','','aria-label="Next moment"')}
    </div>
    <small>Afterimage &nbsp; / &nbsp; ${crewTime(m.at)}</small>
    <h1>${m.title}</h1>
    <b>${m.goal}${rule}</b>
    <p>${m.hint}</p>
    <div class="crMomentKeys">${crewMomentTip(i)}</div>
    <div class="crMomentButtons">
       ${crewPrime('watchtake','Take over','Play')}
       ${crewButton('watchplay','Watch first','Orbit')}
    </div>
 </section>`;
}
function crewMomentResult(d,r){
 const j=r.drill,i=j.index,m=CREW_MOMENTS[i],win=j.complete;
 const note=i===1?Math.min(30,r.q.stats.hits-j.hits)+' / 30 hits'+(r.q.stats.switches>j.swaps?' · Switched':' · No switch'):
    i===2?Math.max(0,r.q.vigil.crown?.boss.hp||0)+' health left':'Hold heavy through the impact.';
 const earned=crewCount(d.crane.earned||0);
 return `${crewAlbaTop(d)}<div class="crCircleLeaf crLeaf crAlbaScore crAfterScore">
   <div class="crWatchMark"><span>${crewIcon('Backtime')}</span>Afterimage<i></i>${earned} / 3 this visit</div>
   <h2>${win?i===0?'Turned back':i===1?'Linked':'On the bell':m.title}</h2>
   <p>${win?m.goal+' · '+crewTime(r.q.real-j.start)+' elapsed':note}</p>
   <div class="crMomentKeys">${crewMomentTip(i)}</div>
   ${win?crewPrime(earned===3?'vigilgo':'moment-'+([1,2,3].map(n=>(n+i)%3).find(k=>!(d.crane.earned&1<<k))??0),earned===3?'Play the full trial':'Next moment'):crewPrime('afteragain','Try again','Loop')}
   <div class="crRainRow">
      ${crewButton('moment-'+i,'Moments','back')}
      ${win?crewButton('afteragain','Replay','Loop'):crewButton('afterexample','Watch first','Play')}
   </div>
 </div>`;
}
function crewMomentHUD(u,r,x,y){
 const j=r.drill,q=r.q,k=Math.max(0,j.deadline-q.real);
 const size=clamp(u.scale*14,11,16);
 const label=j.index===1?Math.min(30,q.stats.hits-j.hits)+' / 30'+(q.stats.switches>j.swaps?'  ·  Switched':'  ·  Switch'):CREW_MOMENTS[j.index].goal;
 crewLabel(u.c,label,x,y,size,crewHUDGold,'left');
 crewLabel(u.c,(k/120).toFixed(2)+' s',x,y+size*1.63,size*1.43,crewHUDPaper,'left','Deck',600);
 crewGauge(u.c,x,y+size*2.87,Math.min(124,u.w*.29),3.2,k/CREW_MOMENTS[j.index].span,k<118?'#ff8459':'#9bf1ea');
}
