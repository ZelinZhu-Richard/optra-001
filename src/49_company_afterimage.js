/* Afterimage. A take shares only the unchanging stage, sealed pages
   and the input prefix. Nothing in the next second can mutate the
   first performance, its awards, or the field waiting on the island. */
function crewAfterPoint(base,tick){
 const b=base.watchTape;
 if(b.scenes)return crewSkyPoint(b,tick);
 return clamp(Math.round(tick>=b.end?b.end-240:tick),b.start,b.end-1);
}
function crewAfterFork(base,tick){
 const b=base?.watchTape;
 if(!b?.pages.length||!(base.outcome||b.closed)||!Number.isFinite(tick))return null;
 const t=crewAfterPoint(base,tick);
 if(t<b.start)return null;
 const q=crewWatchSeek(base,null,t);
 if(!q||q.outcome||q.real!==t)return null;
 if(q.vigil){
    q.book=structuredClone(base.book);
    q.vigil.practice=true;
 }
 // The last page may end inside a hold. Split that run rather than
 // letting it grow into the old performance. At an exact boundary
 // capture a fresh page on the first input from the new player.
 const pages=[];
 for(const page of b.pages){
    if(page.tick>=t)break;
    if(page.tick+CREW_WATCH_BLOCK<=t){pages.push(page);continue;}
    const frames=[];
    for(const f of page.frames){
       frames.push({...f,until:Math.min(t,f.until)});
       if(f.until>=t)break;
    }
    pages.push({tick:page.tick,state:page.state,frames,track:page.track.filter(s=>s.tick<t)});
 }
 q.watchTape={pages,older:b.older?.slice()||null,marks:b.marks.filter(m=>m.t<=t),
    start:b.start,end:t,clear:true};
 if(b.scenes)q.watchTape.scenes=b.scenes.filter(s=>s.t<=t);
 crewClear(q);
 return q;
}
function crewAfterRace(base,tick){
 const q=crewAfterFork(base,tick);
 if(!q)return null;
 const echo=crewWatchSeek(base,null,q.real);
 return {q,echo,base,at:q.real,draw:true,hold:1.35,tries:1};
}
function crewAfterWin(q){return q.alba?q.alba.mode==='won':q.outcome==='won';}
function crewAfterTime(q){return q.alba?q.alba.duration:q.real;}
function crewAfterCompare(r){
 const {q,base}=r;
 if(crewAfterWin(q)){
    if(!crewAfterWin(base))return 'Defeat turned into victory';
    const dt=crewAfterTime(q)-crewAfterTime(base);
    if(!dt)return 'The same time';
    return (Math.abs(dt)/CREW_HZ).toFixed(2)+' s '+(dt<0?'faster':'slower');
 }
 if(crewAfterWin(base))return 'The first run held the clock';
 if(q.alba?.round>base.alba?.round)return 'You reached the storm';
 if(q.vigil?.round>base.vigil?.round)return 'A bell further';
 if(crewAfterTime(q)>crewAfterTime(base))return ((crewAfterTime(q)-crewAfterTime(base))/CREW_HZ).toFixed(2)+' s longer';
 return 'Try a different move';
}
function crewAfterAdvance(r){
 // Seek only the short forward gap between display frames. The echo
 // remains in its own world with no combatants, events or camera in
 // common with the new route. No callbacks fire into the real game.
 if(r.echo.real<r.q.real&&!r.echo.outcome&&r.echo.real<r.base.watchTape.end)r.echo=crewWatchSeek(r.base,r.echo,r.q.real);
 return r.echo;
}
