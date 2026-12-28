/* All three input schemes share the white band. The warning comes
   first, then the timing call. Once through a lane, hold until clear. */
function nacreCue(g,v){
 const [bow,jump,use]=solarKeys();
 const hand=touchUI?'Guard':use,beat=touchUI?'Beat':jump;
 const key=k=>touchUI?'Stick '+k:padUI?'LS '+k:k==='↓'?'S':k==='←'?'A':'D';
 if(g.state==='fall')return [use,'Try again'];
 if(g.state==='rise')return [use,'Skip'];
 if(g.state==='free')return [use,'Fly on'];
 if(g.state==='sever')return [null,'Cable cut  ·  '+(g.part+1)+' / 3'];
 if(g.state==='back')return [null,g.bright?'Perfect return!':'Hook returned'];
 if(g.state==='open'){
    if(g.shot)return [null,g.flash?(g.good?'Hit  ·  Draw again':'Missed the clasp'):'Arrow away'];
    if(g.held)return [bow,g.white?'Release now!':g.bow>.94?'Release and redraw':'Hold for white'];
    return [bow,g.bright?'Draw  ·  White hits for three':'Draw at the open clasp'];
 }
 if(v.left<=0)return [null,g.stun?'One light lost':v.move==='hook'?'Dodged  ·  Wait for a hook':'Clear'];
 if(v.move==='hook'){
    if(nacreSafe(g,'hook'))return [null,'Centre to return the hook'];
    if(g.guard&&g.guard>v.left)return [null,'Brace for impact'];
    if(g.wait&&g.wait>=v.left)return [key('←'),'Too early  ·  Dodge!'];
    if(g.wait)return [null,'Wait for the white band'];
    return [hand,v.soon?'Guard now!':'Guard on white'];
 }
 if(v.move==='low')return [beat,v.soon?'Lift now!':'Lift on white'];
 const point=v.move==='high'?'↓':v.move==='left'?'←':'→';
 const move=v.move==='high'?'Dive':v.move==='left'?'Bank left':'Bank right';
 if(nacreSafe(g,v.move))return [key(point),'Hold this line'];
 return [key(point),move+(v.soon?' now!':' on white')];
}
function nacreHud(g){
 const v=nacreAttack(g),b=g.state,open=b==='open',fight=b==='fight';
 const fall=b==='fall',free=b==='free',film=fall||free||b==='rise';
 document.body.classList.add('inNacre');
 document.body.classList.toggle('moraFilm',film);
 show('moraTitle',film);show('moraMeasure',!film);
 if(film){
    const finish=free&&g.age>542;
    setText('moraChapter',fall?'Over Windrow Shore':free?finish?'Nacre’s gift':'Three cables cut':'A bell above the sea');
    setText('moraName',fall?'The Dredge':free?finish?'Pearl wake':'Out of the deep':'Nacre');
    setText('moraSub',fall?g.part?'Retry from cable '+(g.part+1):'Time your guard to turn the hook back':
       free?finish?'Dive, then beat your wings for a rush of speed.':'“I thought nobody could hear me up here.”':
       g.from?'The broken cables are still loose.':'Turn the hooks back. Cut her loose.');
 }
 setText('solarName','The Dredge');
 setText('solarTime',open?'Clasp  ·  '+g.lock+' left':b==='sever'?'Cable cut':v.title);
 const measure=$('moraMeasure');
 measure.style.setProperty('--silk',g.lock*100/nacreAnchors[g.part]+'%');
 measure.style.setProperty('--cut',open?sat(1-g.age/nacreOpening)*100+'%':(g.part+(b==='sever'?1:0))*100/3+'%');
 measure.classList.toggle('hurt',g.stun>0);
 measure.classList.toggle('down',open);
 const lives=$('moraLives');
 lives.setAttribute('aria-label',g.life+' of five lights');
 for(let i=0;i<5;i++)lives.children[i].classList.toggle('spent',i>=g.life);
 const meter=$('chimeGate');
 show('chimeGate',fight&&v.left>0);
 if(fight&&v.left>0){
    meter.classList.toggle('hot',v.move==='hook');meter.classList.toggle('strike',v.soon);
    meter.style.setProperty('--from',(v.hit-nacreMoves[v.move].window)*100/v.hit+'%');
    meter.style.setProperty('--to','0%');
    meter.style.setProperty('--hand',sat(1-v.left/v.hit)*100+'%');
 }
 show('solarDraw',open&&g.held);
 if(g.held){
    $('solarDraw').style.setProperty('--draw',Math.min(100,100*g.bow/1.18)+'%');
    $('solarDraw').classList.toggle('white',g.white);
 }
 if(touchUI){
    show('pGrab',film||fight&&v.move==='hook');
    setText('pGrab',fall?'Retry':free?'Fly on':film?'Skip':'Guard');
    show('pJump',fight&&v.move==='low');setText('pJump','Beat');
    solarButton.hidden=!open;
    solarButton.classList.toggle('white',g.white);solarButton.classList.toggle('drawn',g.held);
 }
 const [key,action]=nacreCue(g,v);
 show('solarKey',!!key);
 if(key)setText('solarKey',key);
 setText('solarCue',action);
}
function nacreSound(kind,g){
 let hint;
 if(kind==='alarm'||kind==='brace'){
    const v=nacreAttack(g),q=nacreCue(g,v);
    hint=(kind==='alarm'?v.title+'. ':'')+(q[0]?q[0]+'. ':'')+q[1];
 }else hint={
    pearl:'Pearl wake. Pull up to climb.',watch:'Flying to the bell above Windrow Shore.',circle:'Nacre is trapped in three cables.',
    sos:'Nacre calls for help. Guard against the hooks and shoot the exposed clasps.',
    'catch-hook':'Guard up.',snagged:'One light lost.',evade:'Clear.',
    deflect:g?.bright?'Perfect guard. The next white shot hits for three.':'Hook returned.',
    'open-lock':'Clasp exposed. Draw with '+solarKeys()[0]+'. Release on white.',
    'strike-lock':'Hit. '+g?.lock+' left.',glance:'Missed. Shoot again.',
    'cut-cable':'Cable cut. Watch for the next move.','lost-hook':'Lights out. Retry this cable.',
    freed:'Nacre is free. Dive then beat your wings to summon the pearl wake.',
    'clear-air':'Free flight.'
 }[kind];
 if(hint)setText('solarVoice',hint);
 if(isAdventure()&&['watch','sos','cut-cable','lost-hook','freed','clear-air'].includes(kind))saveT=6.11;
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='pearl')noise(1.666,.194,'bandpass',204,2017,.719);
 if(kind==='sos'||kind==='watch')sfx('ringKite',P.x,P.y,P.z,.483);
 if(kind==='alarm')noise(.712,.176,'bandpass',187,1363,.941);
 if(kind==='brace')tone(862,1243,.219,.059,'sine',0,.294);
 if(kind==='catch-hook')sfx('knock');
 if(kind==='evade')noise(.369,.133,'highpass',2221,307,.391);
 if(kind==='deflect'||kind==='strike-lock')sfx('ringKite',P.x,P.y,P.z,g.bright?1.36:1.08);
 if(kind==='snagged'||kind==='lost-hook')noise(.487,.293,'lowpass',1189,76,.552);
 if(kind==='cut-cable'||kind==='freed'){
    sfx('snap');noise(1.16,.266,'bandpass',944,133,.428);
    if(kind==='freed')sfx('lamp');
 }
}
