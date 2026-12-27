function crewWatchCard(d){
 const b=d.q.watchTape;
 const markers=b.marks.map(e=>`<i style="left:${100*(e.t-b.start)/(b.end-b.start)}%"></i>`).join('');
 return `<div id="crOrbit" aria-hidden="true"></div>
   <header class="crHeader">
     ${crewButton('watchquit','Result','back','crBack')}
     <div class="crWatchCredit"><small>Borrowed Thunder</small><b id="crWatchCall"></b></div>
   </header>
   <div class="crWatchFilm">
     <div class="crFilmRun"><time id="crWatchTime"></time>
       <div><span>${markers}</span><input type="range" min="${b.start}" max="${b.end}" step="1" id="crScrub" aria-label="Replay position"></div>
       <time>${crewTime(b.end)}</time>
     </div>
     <div class="crWatchKeys">
       ${crewButton('watchprev','Previous','back','', 'title="Previous highlight (Shift + left)"')}
       ${crewButton('watchplay','Pause','','crMain','title="Play or pause (Space)"')}
       ${crewButton('watchnext','Next','right','','title="Next highlight (Shift + right)"')}
       ${crewButton('watchspeed','0.5×','','','title="Playback speed (S)"')}
       ${crewButton('watchlens','Orbit','Orbit','','title="Change camera (V)"')}
     </div>
     <small>${touchUI?'Drag the picture to orbit':'Drag to orbit   ·   Left and right step one tick   ·   Shift to jump between highlights'}</small>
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
 text($('crWatchCall'),mark||crewBio(h).name);
 text($('crWatchTime'),crewTime(tick));
 const bar=$('crScrub');
 bar.value=tick;bar.setAttribute('aria-valuetext',crewTime(tick));
 text(button('watchplay'),w.play?'Pause':tick===b.end?'Replay':'Play');
 text(button('watchspeed'),CREW_WATCH_SPEED[w.rate]+'×');
 text(button('watchlens'),CREW_WATCH_LENS[w.lens]);
}
