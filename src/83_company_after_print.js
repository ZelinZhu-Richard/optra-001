function crewAfterPrintCard(d){
 const w=d.watch,q=d.q;
 const message=crewAfterNote(q);
 return `<div class="crAfterDesk ${w.tall?'crPortraitPaper':''}">
   <div class="crAfterProof">
      <canvas id="crOrbit" width="960" height="540" aria-label="Preview. Drag to orbit"></canvas>
   </div>
   <div class="crAfterTools">
      ${crewButton('watchquit','Replay','back','crBack')}
      <div class="crWatchMark"><span>${crewIcon('Camera')}</span>${q.alba?'Mount Quire':'Bellwater'} <i></i> <time id="crAfterTime">${crewTime(w.q.real)}</time></div>
      <h2>${q.alba?'Second Sky':'Afterimage'}</h2>
      <p>Drag the picture to move the camera.</p>
      <div class="crAfterAdjust">
         ${crewButton('watchlens',CREW_WATCH_LENS[w.lens],'Orbit','','aria-label="Change lens"')}
         ${crewButton('watchshape',w.tall?'9 × 16':'16 × 9','','','aria-label="Change print orientation"')}
         ${crewButton('watchplain',w.plain?'Clean':'Poster','','','aria-label="Change print design"')}
      </div>
      <label for="crAfterZoom">Zoom<input id="crAfterZoom" type="range" min="65" max="165" step="1" value="${Math.round(w.zoom*100)}"></label>
      ${crewPrime('watchsave','Save PNG','Files')}
      <p class="crAfterTip" role="status">${w.status||message}</p>
   </div>
 </div>`;
}
function crewAfterNote(q){
 if(q.alba)return crewSkyCanPrint(q)?
    'Drop the original PNG on the title screen to watch the duel or join it here.':
    'Photo only. A playable print holds up to five minutes, including story scenes.';
 return q.watchTape.older&&q.real<=CREW_AFTER_MAX?
    'Drop the original PNG on the title screen to watch the fight or take over here.':
    'Photo only. A playable print holds up to three minutes of fighting.';
}
// The original stamp is drawn at export resolution. It keeps the
// clock hand and three lit lanterns in the same orientation as the shot.
function crewAfterImprint(c,q,w,h,playable){
 const s=Math.min(w,h)/1080,tall=h>w,edge=53*s;
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#0313279c');sky.addColorStop(tall?.146:.218,'#03132700');
 sky.addColorStop(tall?.686:.558,'#05112400');sky.addColorStop(1,'#040f21f7');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 const gold='#ffda86',paper='#fff4dc';
 const a=crewLead(q),m=q.vigil,wing=q.alba;
 c.save();
 c.lineWidth=1.53*s;c.strokeStyle='#ffdf9870';c.strokeRect(edge*.58,edge*.58,w-edge*1.16,h-edge*1.16);
 const font=(k,n,f='Body')=>{c.font=k+' '+n*s+'px '+f+',serif';};
 const line=(text,x,y,ink=paper)=>{c.fillStyle=ink;c.fillText(text,x,y);};
 c.shadowColor='#0a0e21ab';c.shadowBlur=9*s;
 font(700,23);line(wing?'D E C K L E     /     M O U N T   Q U I R E':'D E C K L E     /     B E L L W A T E R',edge,edge+31*s,gold);
 c.textAlign='right';
 line('0'+(wing?wing.round:m.round+1)+'    ·    '+crewTime(q.real),w-edge,edge+31*s);
 c.textAlign='left';
 font(600,tall?90:101,'Deck');
 line(wing?'One More Circle':'Borrowed Thunder',edge,h-edge-70*s);
 font(600,tall?29:33,'Book');
 line(crewBio(a).name+'   /   '+q.rules.name+'   /   '+(wing?crewBio(a).arms[a.arm][0]:CREW_KEEPER.arms[m.glass][0]),edge+3*s,h-edge-14*s,gold);
 const r=64*s,cx=w-edge-r,cy=h-edge-r-11*s;
 c.translate(cx,cy);c.lineWidth=1.93*s;c.strokeStyle=gold;
 c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
 for(let j=0;j<48;j++){
    c.beginPath();c.moveTo(0,r*.961);c.lineTo(0,r*(j%4?.91:.761));c.stroke();c.rotate(TAU/48);
 }
 if(wing)crewSkySeal(c,r,wing);
 else{
 c.save();c.rotate(-m.clock);
 c.fillStyle=m.back?'#91fdf9':paper;
 c.beginPath();c.moveTo(0,-r*.87);c.lineTo(r*.085,r*.021);c.lineTo(0,r*.28);c.lineTo(-r*.085,r*.021);c.closePath();c.fill();
 c.restore();
 c.beginPath();c.arc(0,0,r*.102,0,TAU);c.fillStyle=gold;c.fill();
 }
 if(!tall&&playable){
    c.textAlign='right';font(700,21);
    line('P L A Y A B L E   P R I N T',-r*1.47,-7*s,gold);
    font(500,23);line('Drop on the Deckle title screen',-r*1.47,30*s);
 }
 c.restore();
}

// A folded crane in a weather dial. Bank the wingtips with the bird.
function crewSkySeal(c,r,w){
 c.save();c.scale(r,r);c.rotate(-w.pose.bank*.83);
 const fold=(ink,...p)=>{
    c.beginPath();
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fillStyle=ink;c.fill();
 };
 fold('#d54d39',-.72,-.23,-.03,.27,-.31,.44);
 fold('#ffe2a0',-.72,-.23,-.04,-.07,-.03,.27);
 fold('#fff5df',-.03,.27,-.28,-.73,.31,.1);
 fold('#f39865',-.28,-.73,.31,.1,.053,-.025);
 fold('#fff4d5',-.31,.44,.41,-.074,.21,.35);
 fold('#febe71',-.31,.44,.21,.35,-.069,.505);
 fold('#ffe1af',.21,.35,.39,-.37,.55,-.354);
 fold('#ed7e52',.39,-.37,.55,-.354,.761,-.127);
 c.restore();
}
