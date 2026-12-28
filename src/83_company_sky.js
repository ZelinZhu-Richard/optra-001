/* Every segment has a source tick. The large button hands that very
   state to the player. The rest of the uncut fight is one click away. */
function crewSkyCard(d){
 const w=d.watch;
 const source=d.q===d.crane.skyDemo?'Duel':d.q.imported?'Close':'Result';
 const track=w.reel.moments.map(m=>`<i style="flex:${m.end-m.start}"></i>`).join('');
 return `<div id="crOrbit" aria-hidden="true"></div>
   <header class="crHeader crSkyHead">
     ${crewButton('watchquit',source,'back','crBack','aria-label="Leave highlights"')}
     <span class="crLine"></span>
     ${crewButton('watchfull','Full replay','Orbit','crBack','title="Scrub, change lens or take over (R)"')}
     ${crewRound('watchphoto','Camera','Print this shot (P)')}
     ${crewRound('watchsound',muted?'Mute':'Sound',muted?'Turn sound on':'Mute sound')}
   </header>
   <div class="crSkyReel">
     <div id="crSkyLine"></div>
     <div class="crSkyDash">
       <div class="crSkyScene"><small id="crSkyNumber"></small><h2 id="crSkyName"></h2></div>
       <div class="crSkyPlay">
          ${crewRound('watchprev','back','Previous scene')}
          ${crewButton('watchplay',w.play?'Pause':'Play','','crSkyToggle','title="Play or pause (Space)"')}
          ${crewRound('watchnext','right','Next scene')}
       </div>
       <div class="crSkyJoin">${crewPrime('watchtake','Take over','Play')}</div>
     </div>
     <div class="crSkyProgress" aria-hidden="true">${track}</div>
     <div class="crSkyTime"><span id="crSkyClock"></span>
       <span>${padUI?'X to take over   ·   LB and RB for scenes':touchUI?'Tap to hide controls':'T to take over   ·   Arrows change scene   ·   C hides controls'}</span>
       <span>${crewTime(w.reel.duration)}</span></div>
   </div>`;
}
function crewSkyLabels(w,b){
 const root=$('crPage'),r=w.reel,i=w.chapter;
 const line=r.moments[i].line;
 const text=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
 const wing=w.q.alba;
 const end=w.reelTime>=r.duration;
 text($('crSkyName'),end?'Your turn':r.moments[i].name);
 text($('crSkyNumber'),'Second Sky   /   '+crewIndex(i)+' of '+crewIndex(r.moments.length-1));
 text($('crSkyLine'),line?line[3]:'');
 text($('crSkyClock'),crewTime(Math.floor(w.reelTime)));
 text(root.querySelector('[data-cr="watchplay"]'),end?'Replay':w.play?'Pause':'Play');
 text(root.querySelector('[data-cr="watchtake"] b'),crewSkyControl(wing.mode)?'Take over':'Join duel');
 const dots=root.querySelector('.crSkyProgress').children;
 for(let j=0;j<dots.length;j++){
    const m=r.moments[j];
    dots[j].style.setProperty('--played',String(sat((w.reelTime-m.start)/(m.end-m.start))));
 }
}
