function crewAfterResult(d){
 const r=d.retake,q=d.q,o=r.base;
 const name=crewAfterWin(q)?'A new ending':'Another chance';
 const change=q.stats.taken-o.stats.taken;
 const brief=change?Math.abs(change)+(change<0?' less damage taken':' more damage taken'):'Same damage taken';
 return `${crewAlbaTop(d)}<div class="crCircleLeaf crLeaf crAlbaScore crAfterScore">
   <div class="crWatchMark"><span>${crewIcon('Backtime')}</span>${q.alba?'Second Sky':'Afterimage'}<i></i> Take ${r.tries}</div>
   <h2>${name}</h2>
   <p>${crewAfterCompare(r)}. ${brief}. Practice leaves your record intact.</p>
   <div class="crAfterTimes">
      <div><small>Before</small><b>${crewTime(crewAfterTime(o))}</b><span>${crewAfterWin(o)?'Won':'Fell'}</span></div>
      <div><small>This take</small><b>${crewTime(crewAfterTime(q))}</b><span>${crewAfterWin(q)?'Won':'Fell'}</span></div>
   </div>
   ${q.watchTape?.pages.length?crewButton('watch','Watch this take','Play','crFilmOpen'):''}
   ${crewPrime('afteragain','Restart at '+crewTime(r.at),'Loop')}
   <div class="crRainRow">${crewButton('afterback','Original replay','Backtime')}${q.alba?crewButton('rainagain','New duel','right'):crewButton('vigilgo','New trial','right')}</div>
 </div>`;
}
function crewAfterRest(d){
 const r=d.retake;
 return `<div class="crFolio crBreak crRainRest"><div class="crCap">Practice &nbsp; · &nbsp; Take ${r.tries}</div>
   <h2>${d.q.alba?'Second Sky':'Afterimage'}</h2>
   <p>The blue figure follows your first fight. You can change the outcome here without changing your record.</p>
   ${crewPrime('resume','Keep playing','Play')}
   <div class="crAway">
      ${crewButton('afteragain','Restart at '+crewTime(r.at),'Loop')}
      ${crewButton('afterecho',r.draw?'Hide echo':'Show echo','Orbit','','aria-pressed="'+r.draw+'"')}
      ${crewButton('afterback','Original replay','Backtime')}
      ${crewButton('rainhelp',d.q.alba?'How to fight':'Iro’s moves','Book')}
      ${crewButton('mute',muted?'Sound off':'Sound on',muted?'Mute':'Sound')}
      ${crewButton('rainquit',d.q.alba?'Leave duel':'Leave trial','back')}
   </div>
 </div>`;
}
function crewAfterHUD(u,r,x,y){
 const {c,w,h,scale:s}=u,e=r.echo,q=r.q;
 const small=w<630||h<489;
 const mark=e.outcome?e.outcome==='won'?'Echo won':'Echo fell':e.vigil.round>q.vigil.round?'Echo ahead':
   e.vigil.round<q.vigil.round?'You lead':('Echo  ·  '+crewBio(crewLead(e)).name);
 const size=clamp(s*13,11,16);
 crewLabel(c,small?'Practice':mark,x,y+42*s,size,'#95fbff','left','Body',700);
}
function crewAfterCount(u,r){
 const {c,w,h}=u,small=w<630||h<489;
 const k=Math.min(1.16,w/549,h/409);
 const cx=u.x,cy=h*(small?.388:.354);
 c.save();
 const g=c.createLinearGradient(cx-221*k,0,cx+221*k,0);
 for(const [n,col] of [[0,'#071b3100'],[.24,'#071b31e3'],[.74,'#071b31e3'],[1,'#071b3100']])g.addColorStop(n,col);
 c.fillStyle=g;c.fillRect(cx-221*k,cy-43*k,442*k,86*k);
 const radius=28*k,mx=cx-101*k;
 c.strokeStyle='#71f5e4';c.lineWidth=2.4*k;
 c.beginPath();c.arc(mx,cy,radius,-Math.PI*.5,TAU*r.hold/1.35-Math.PI*.5);c.stroke();
 if(r.q.alba){
    c.fillStyle=crewHUDPaper;
    c.beginPath();c.moveTo(mx-6*k,cy-11*k);c.lineTo(mx+12*k,cy);c.lineTo(mx-6*k,cy+11*k);c.fill();
 }else crewLabel(c,r.drill?crewIndex(r.drill.index):String(Math.ceil(r.hold/.45)),mx,cy,32*k,crewHUDPaper,'center','Deck',600);
 crewLabel(c,r.drill?'Your turn':(r.q.alba?'Practice  ·  ':'')+'Take '+r.tries,cx-56*k,cy-10*k,24*k,crewHUDGold,'left','Deck',600);
 crewLabel(c,r.drill?crewMomentTip(r.drill.index):'Move or strike to start',cx-56*k,cy+15*k,15*k,crewHUDPaper,'left','Body',700,1,215*k);
 c.restore();
}
