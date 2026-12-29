/* After taking the thread we come straight from the beach, so the
   difficulty choices travel with us into Pause and the loss review. */
function threadPace(q){
 return q.enabled?'Rescue  ·  Slow on silver':'Rescue  ·  Full speed';
}
function threadRetry(d){
 const q=duel.thread?.breath;
 const pace=q&&d.level<2?`<button class="alt" id="fencePace" aria-pressed="${q.enabled}">${threadPace(q)}</button>`:'';
 return `${pace}<div class="row duelPref otherDuel">${DUEL_RULES.map((r,i)=>i===d.level?'':
    `<button class="alt" data-retry-level="${i}">Retry on ${r.name}</button>`).join('')}</div>`;
}
function silverWait(){
 if(!padUI&&touchUI)return 'Dodge on silver';
 return (padUI?'A':'Space')+'  ·  Roll on silver';
}
function threadTip(fight,coach,read){
 const {d,thread}=fight;
 const pad=padUI,tap=!pad&&touchUI;
 const cut=pad?'X':tap?'Cut':'J',roll=pad?'A':tap?'Dodge':'Space',heavy=pad?'Y':tap?'Heavy':'K';
 const move=pad?'Stick':tap?'Move':'W';
 if(coach==='silver'||coach==='wait'){
    const gap=CALM?1:threadGap(d,read);
    $('duelLens').style.setProperty('--silver-gap',(gap*42).toFixed(3)+'%');
    if(coach==='wait')return silverWait();
    if(thread.bell!==d.b.cycle){
       thread.bell=d.b.cycle;
       slingVoice('silver');
    }
    if(d.b.move==='feathers'&&d.input.y>.7)return tap?'Dodge forward!':pad?'↑ + A  ·  Roll now!':'W + Space  ·  Roll now!';
    return tap?'Dodge now!':roll+'  ·  Roll now!';
 }
 if(coach==='forward')return tap?'Push forward':pad?'Stick  ·  Push forward':'Hold W to move in';
 if(coach==='release')return 'Release '+(d.input.held==='heavy'?heavy:cut)+' to dodge';
 if(coach==='riposte')return 'Hold '+cut+' to counter';
 if(coach==='chase')return move+'  ·  Close in to counter';
 if(coach==='close')return tap?'Move closer':move+'  ·  Get close';
 if(coach==='heavy')return tap?'Heavy cracks the seal':heavy+'  ·  Crack the seal';
 if(coach==='gust')return tap?'Unleash Gust':(pad?'LB':'R')+'  ·  Unleash Gust';
 if(coach==='mend')return tap?'Mend now':(pad?'B':'E')+'  ·  Mend now';
 return tap?'Hold Cut for a combo':'Hold '+cut+' to cut';
}
