function crewWatchCard(d){
 if(d.watch.print)return crewAfterPrintCard(d);
 if(d.watch.moment!=null)return crewMomentCard(d);
 if(d.watch.reel)return crewSkyCard(d);
 const b=d.q.watchTape;
 const markers=b.marks.map(e=>`<i class="${e.kind==='circle'?'crWingCut':''}" style="left:${100*(e.t-b.start)/(b.end-b.start)}%"></i>`).join('');
 return `<div id="crOrbit" aria-hidden="true"></div>
   <header class="crHeader">
     <div class="crAfterBar">
       ${crewButton('watchquit',d.q.imported?'Close':d.q===d.crane.skyDemo?'Duel':d.q===d.crane.demo?'Moments':'Result','back','crBack','aria-label="Leave replay"')}
       ${b.scenes&&crewSkyPoint(b,b.end)>b.start?crewButton('watchcut','Highlights','Loop','crShutter crSkyCut','title="Play highlights (R)"'):''}
       ${crewButton('watchphoto','Photo','Camera','crShutter','aria-label="Print this moment" title="Print this moment (P)"')}
       ${crewButton('watchtake','<span>Take over</span>','Play','crTakeOver','title="Play from this frame (T)"')}
     </div>
     <div class="crWatchCredit"><small>${d.q.imported?'A shared print':d.retake?'Practice':d.q.alba?'One More Circle':'Borrowed Thunder'}</small><b id="crWatchCall"></b></div>
   </header>
   <div class="crWatchFilm">
     ${b.scenes?'<div id="crSkyLine"></div>':''}
     <div class="crFilmRun"><time id="crWatchTime"></time>
       <div><span>${markers}</span><input type="range" min="${b.start}" max="${b.end}" step="1" id="crScrub" aria-label="Replay position"></div>
       <time>${crewTime(b.end)}</time>
     </div>
     <div class="crWatchKeys">
       ${crewButton('watchprev','Previous','back','', 'title="Previous highlight (Shift + left)"')}
       ${crewButton('watchplay','Pause','','crMain','title="Play or pause (Space)"')}
       ${crewButton('watchnext','Next','right','','title="Next highlight (Shift + right)"')}
       ${crewButton('watchspeed','0.5×','','','title="Playback speed (S)"')}
       ${crewButton('watchlens',CREW_WATCH_LENS[d.watch.lens],'Orbit','','title="Change camera (V). Director cuts between angles."')}
     </div>
     <small>${padUI?'Stick to orbit   ·   X to take over   ·   Y for photo   ·   LB and RB for highlights':touchUI?'Tap to hide controls   ·   Drag to orbit':'V changes camera   ·   C hides controls   ·   Drag to orbit   ·   Shift + arrows jump to highlights   ·   T takes over'}</small>
   </div>`;
}
function crewWatchLabels(w,b){
 const text=(e,v)=>{if(e.textContent!==v)e.textContent=v;};
 const button=word=>$('crPage').querySelector('[data-cr="'+word+'"]');
 const tick=w.q.real;
 let mark='';
 for(let i=b.marks.length-1;i>=0;i--){
    const e=b.marks[i],dt=tick-e.t;
    if(dt>=0){if(dt<138)mark=e.label;break;}
 }
 const h=crewLead(w.q);
 if(b.scenes){
    const wing=w.q.alba,line=crewAlbaLine(wing);
    const subtitle=$('crSkyLine');
    text(subtitle,line?line[3]:'');
    const shot={arrive:'Over Mount Quire',change:'The wing turns',lift:'The flock',quiet:'First light',
       lost:'The night watch',home:'Before us',won:'The watch kept',retry:'One more try'};
    if(wing.mode!=='duel')mark=shot[wing.mode];
 }
 text($('crWatchCall'),mark||crewBio(h).name);
 text($('crWatchTime'),crewTime(tick));
 const bar=$('crScrub');
 bar.value=tick;bar.setAttribute('aria-valuetext',crewTime(tick));
 const point=b.scenes?crewSkyPoint(b,tick):tick;
 text(button('watchtake').querySelector('span'),point<tick||tick>=b.end?'Last 2 s':point>tick?'Join duel':'Take over');
 text(button('watchplay'),w.play?'Pause':tick===b.end?'Replay':'Play');
 text(button('watchspeed'),CREW_WATCH_SPEED[w.rate]+'×');
 text(button('watchlens'),CREW_WATCH_LENS[w.lens]);
}
