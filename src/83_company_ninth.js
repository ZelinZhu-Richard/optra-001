const crewNinthMark=()=>`<svg viewBox="0 0 88 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.77" stroke-linecap="round" stroke-linejoin="round">
 <path d="M5 14l31 21 5-21 7-4 9 7-10-2-1 21 37-24-15 27-21 8-3 13-3-13-22-6z"/>
 <path d="M6 15l36 32-6-12M82 13 47 47l-1-11M25 19l-3-7 11 3M62 19l4-8-10 4M42 5l2-3 2 3-2 3z"/>
</svg>`;
function crewNinthCard(d){
 const t=d.foldTrip,m=t.letter;
 if(m.done){
    const gold=crewNinthGold(d.book);
    return `<article class="crNinthReward">
       <div class="crNinthTitle">${crewNinthMark()}<span>The Ninth Fold &nbsp; / &nbsp; 09</span></div>
       <h2>Letterwing</h2>
       <p>Call three companions with your party’s skills. Land a heavy hit while all three are out to summon Ida’s crane.</p>
       <div class="crNinthRoutes"><section><b>Send</b>Land another heavy hit in three seconds to break guards.</section>
          <section><b>Return</b>Wait for her to heal the party and revive one fallen courier.</section></div>
       <div class="crNinthMerit">${crewIcon(gold?'ok':'seal')}${gold?'Gold wings earned':'Earn eight gold seals to gild her wings.'}</div>
       <div class="crBenchActions">${crewPrime('foldcontinue','Continue')}${crewButton('foldagain','Replay')}</div>
    </article>`;
 }
 return `<article id="crNinthFilm">
    <div class="crNinthBar">
       <span>${crewNinthMark()}<b>The Ninth Fold</b></span>
       <div>${crewButton('foldhold',m.quiet?'Next':m.paused?'Resume':'Pause')}${crewButton('foldskip','Skip')}</div>
    </div>
    <div class="crNinthCopy" id="crNinthCopy">
       <span id="crNinthLine" aria-live="polite"></span>
       <small id="crNinthSign">Ida</small>
    </div>
    <div class="crNinthTrack" aria-hidden="true"><i id="crNinthTime"></i></div>
 </article>`;
}
function crewNinthSubtitles(m,clock){
 const block=$('crNinthCopy');
 if(!block)return;
 if($('crNinthLine').textContent!==clock.line){
    $('crNinthLine').textContent=clock.line;
    block.classList.toggle('crNinthHome',clock.index===4);
 }
 block.style.opacity=m.paused?1:clock.text;
 $('crNinthTime').style.transform='scaleX('+sat(m.time/CREW_NINTH_LENGTH)+')';
}
