/* Use the same live warning and timing scale as the Last Belfry.
   Jump and parry carry colour, silhouette, text and an audio cue. */
function moraCue(g,r,keys){
 const [bow,jump,use]=keys,b=g.state;
 const action=b==='rise'||b==='shift'?'Skip':b==='won'?'Read':b==='fall'?'Retry':b==='open'?'Cut':'Parry';
 const hand=touchUI?action:use,move=touchUI?'Move':padUI?'Left stick':'WASD';
 const scene=['rise','shift','won','fall'].includes(b);
 document.body.classList.toggle('moraFilm',scene);
 show('moraTitle',scene);show('moraMeasure',!scene);
 setText('solarName',g.phase?'Mora   ·   Second knot':'Mora   ·   First knot');
 const meter=$('chimeGate');meter.hidden=true;
 if(touchUI){
    show('pGrab',b!=='lens');
    setText('pGrab',action);
 }
 if(scene){
    const victory=b==='won',again=b==='fall',shift=b==='shift';
    const title=again?'Thread broken':victory?'The fourth knock':shift?'The second knot':'Mora';
    const chapter=again?'The High Post':victory?'The Long Night':shift?'Mora':g.phase?'The second knot':'The Long Night';
    const sub=again?(g.phase?'Retry from the second knot':'Your three clues are safe'):
       victory?(g.clean?'No wounds  ·  ':g.restart?'Second knot  ·  ':'')+solarTime(g.active):
       shift?(g.life<moraLife?'Lights restored  ·  ':'')+'Watch for pairs':g.phase?'High waves follow low':'The sister who carried the night';
    setText('moraName',title);
    setText('moraChapter',chapter);setText('moraSub',sub);
    return [hand,action==='Read'?'Read the letter':action==='Retry'?'Try again':'Skip'];
 }
 const meterbox=$('moraMeasure');
 meterbox.style.setProperty('--silk',g.hp/moraHP[g.phase]*100+'%');
 meterbox.style.setProperty('--cut',b==='open'?100*(1-g.age/513)+'%':g.poise/13*100+'%');
 meterbox.classList.toggle('hurt',g.flinch>0);
 meterbox.classList.toggle('down',b==='open');
 const wax=$('moraLives');
 wax.setAttribute('aria-label',g.life+' of '+moraLife+' lights');
 for(let j=0;j<moraLife;j++)wax.children[j].classList.toggle('spent',j>=g.life);
 setText('solarTime',b==='lens'?'The broken seal':b==='open'?'Knot exposed':
    g.burst&&g.last?'−'+g.last+'   ·   '+g.hp+' thread':g.hp+' thread');
 if(b==='lens'){
    const m=moraSeal(g);
    if(g.burst&&g.last===0)return [move,'The arrow missed the seal'];
    if(m.aligned)return [bow,r?.held?'Release through the seal':'Shoot through the seal'];
    return [touchUI?null:move,m.hint+' to the gold ring'];
 }
 if(b==='open'){
    if(g.struck)return [null,'Knot cut'];
    if(g.age<62&&g.last===8)return [null,'Returned!   ·   Knot exposed'];
    if(distanceTo(solarOrigin(),moraCore(g))<=4.9)return [hand,touchUI?'The knot is open':'Cut the knot now'];
    return [move,'Get close for a cut'];
 }
 const m=moraFigure(g),a=moraWarning(g);
 if(g.flinch>0)return [null,'One light lost'];
 if(a&&a.until<=156){
    meter.hidden=false;
    meter.classList.toggle('hot',!a.high);meter.classList.toggle('strike',a.ready);
    const first=a.high?34:70,last=a.high?-10:17;
    meter.style.setProperty('--from',(156-first)*100/176+'%');
    meter.style.setProperty('--to',(last+20)*100/176+'%');
    meter.style.setProperty('--hand',sat((156-a.until)/176)*100+'%');
    if(a.high&&g.cut&&g.cut<=41&&a.until<=41-g.cut)return [null,'Guard up'];
    if(a.high&&g.cut&&a.until>41-g.cut&&a.until<=47-g.cut)return [null,'Early   ·   Parry on white'];
    if(!a.high&&P.y-highPost.y>.48&&a.until<42)return [null,'Over the wave'];
    if(a.high)return [hand,a.ready?(touchUI?'Now!':'Parry now'):(touchUI?'High wave  ·  On white':'High wave  ·  Parry on white')];
    return [jump,a.ready?(touchUI?'Now!':'Jump now'):(touchUI?'Low wave  ·  On white':'Low wave  ·  Jump on white')];
 }
 if(m==='rain'||m==='starfall'){
    const danger=g.marks.some(v=>v.land>g.age&&horiz(v,P)<v.r+.42);
    if(danger)return [move,'Leave the red circles'];
 }
 if(m==='dive'&&g.marks.length&&!g.replies&&g.age<282){
    if(Math.abs(moraLocal().x-g.marks[0].x)<3.07)return [move,'Step out of the lane'];
 }
 if(g.returning&&g.tick-g.returning.tick<44)return [null,'Returned  ·  +5 stagger'];
 if(r?.held)return [bow,r.white?'Release now!':r.bow>.94?'Release':'Hold for white'];
 return [bow,g.cool?'Shot away':'Hold to draw  ·  Auto aim'];
}

function moraSound(kind,w,g){
 const line={
    'mora-rise':'Mora, the Long Night. Use the bow. Jump low waves and parry high ones.',
    'mora-battle':'Hold the bow, then release on white.',
    'mora-open':'The knot is exposed. Step close and cut.',
    'mora-lens':'Stand in the gold ring. Shoot through the seal.',
    'mora-shift':'First knot cut. Retry from the second knot. Watch for pairs.',
    'mora-fall':'Thread broken. Retry this knot.',
    'mora-won':'The fourth knock. Read the letter.',
    'invited':'An invitation for four.',
    'rain-ink':'Move out of the circles.','rush':'Sidestep the dive.',
    'red':'Low wave. Jump.','silver':'High wave. Parry.',
    'breaker':'Knot cut.','glass-miss':'Arrow missed the glass.'
 }[kind];
 if(line)setText('solarVoice',line);
 if(kind==='mora-hurt')setText('solarVoice',g.life+' lights left.');
 if(isAdventure()&&['mora-shift','mora-won','invited'].includes(kind))saveT=6.11;
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='mora-rise'||kind==='mora-shift'||kind==='mora-won'){
    noise(3.627,.24,'bandpass',128,1826,.995);
    sfx('ringKite',w.x,w.y+10,w.z,.474);
 }
 if(kind==='red'||kind==='silver')tone(389,kind==='red'?112:941,.273,.09,'sine',0,.36);
 if(kind==='rush')noise(1.329,.26,'bandpass',137,1889,.863);
 if(kind==='rain-ink')noise(.812,.117,'bandpass',4261,366,.414);
 if(kind==='ink-drop'||kind==='mora-hurt')noise(.317,.173,'lowpass',796,64,.617);
 if(kind==='pierce')tone(763,401,.173,.038,'triangle',0,.27);
 if(kind==='breaker'){noise(.576,.24,'bandpass',3756,284,.286);sfx('lamp');}
 if(kind==='invited'||kind==='mora-lens'||kind==='mora-open')sfx('ringKite',w.x,w.y,w.z,.81);
}
