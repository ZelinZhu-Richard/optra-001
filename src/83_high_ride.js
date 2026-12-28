/* The night mail uses the bow's white interval and the bell tower's
   moving timing mark. Neither the HUD nor the camera hit a target. */
function nightKeys(r,a){
 const bow=solarKeys()[0],move=touchUI?'Steer':padUI?'Left stick':'A / D';
 const jump=touchUI?'Beat':padUI?'A':'Space',meter=$('chimeGate');
 meter.hidden=true;
 if(r.flash&&r.last>=0&&r.sent&1<<r.last)return [null,'Delivered  ·  '+nightLamps[r.last].title];
 if(a){
    if(r.shot)return [null,r.shot.blocked?'Blocked  ·  Try again':'Letter away'];
    const ready=r.held&&nightReady(r,a);
    if(r.held)return [bow,r.white?'Release now!':ready?'Release or hold for white':'Hold for white'];
    if(r.flash&&r.last===a.i)return [bow,'Shutter closed  ·  Try again'];
    return [bow,'Draw for '+a.who];
 }
 const star=nightNext(r);
 if(!star)return [null,r.back?'The High Post':'The blue door'];
 const until=nightUntil(r,star);
 const prev=supperStars[star.i+(r.back?1:-1)];
 if(prev&&nightUntil(r,prev)>-132)return [null,r.caught&1<<prev.i?
    (r.perfect&1<<prev.i?'Perfect  ·  ':'Star  ·  ')+prev.title:'Missed  ·  Try next flight'];
 const offset=nightStarSide(r,star)-r.lane-.083*r.turn;
 if(Math.abs(offset)>2.47&&until>69)return [move,offset>0?'Bear right  ›':'‹  Bear left'];
 if(star.high&&until<338){
    const ready=until>=42&&until<=142;
    if(r.beat>=0&&r.tick-r.beat<164)return [null,'Wings up'];
    meter.hidden=false;
    meter.classList.remove('hot');meter.classList.toggle('strike',ready);
    meter.style.setProperty('--from',(338-142)*100/338+'%');
    meter.style.setProperty('--to',42*100/338+'%');
    meter.style.setProperty('--hand',sat(1-until/338)*100+'%');
    return [jump,ready?'Lift now!':'Lift on white'];
 }
 if(r.tick<365)return [move,'Guide Mora through the stars'];
 return [null,star.high?'High star ahead':'Hold this line'];
}
// The presentation belongs to this particular arrival. A reload keeps
// the pin and the four handwritten replies without replaying the toast.
const nightPin=new WeakMap();
function nightHud(r){
 const a=nightAim(r),log=supperBook(),post=r.back&&log.home;
 document.body.classList.add('onMora','highTask');
 document.body.classList.remove('moraPilot','atSupper','starDinner','supperStory','inMora','moraFilm');
 for(const id of ['airNote','highFace','moraTitle','moraMeasure','highMarks','solarWin','solarBeat','pGrab','pDrop'])show(id,false);
 show('solarStamps',true);show('solarHint',true);
 const gift=r.tick-nightPin.get(r)<483;
 show('solarWin',!!gift);
 if(gift){
    setText('solarLaurel','Four replies delivered');
    setText('solarBest','Mora’s pin');
    setText('solarStory','After landing, '+(touchUI?'tap ':'press ')+moraKey()+'. Find Nacre on the map.');
 }
 const star=nightNext(r);
 for(const [i,e] of Array.from(solarTally.children).entries()){
    e.classList.toggle('bloom',!!(log.stars&1<<i));e.classList.toggle('aiming',star?.i===i);
 }
 solarTally.setAttribute('aria-label',solarPop(log.stars)+' of seven stars');
 setText('solarName',a?a.who+' → '+a.title:post?'The four replies':'Mora’s crossing');
 setText('solarTime',post?solarPop(log.post)+' / 4 letters':solarPop(log.stars)+' / 7 stars');
 if(a){
    show('solarStamps',false);
    setText('solarTime',r.shot?'In flight':r.white?'White shot':nightReady(r,a)?'Shutter open':'Shutter closed');
 }
 show('highExit',r.tick>=89&&r.tick<nightSpan-89);
 setText('highExit',touchUI?'Glide':(padUI?'B':'Q')+'  ·  Glide');
 if(touchUI){
    show('pJump',true);setText('pJump','Beat');
    solarButton.hidden=!a;
    solarButton.classList.toggle('white',r.white);
    solarButton.classList.toggle('drawn',r.held);
 }
 const [key,info]=nightKeys(r,a);
 show('solarDraw',!!r.held);show('solarKey',!!key);
 if(key)setText('solarKey',key);
 setText('solarCue',info);
 if(r.held){
    $('solarDraw').style.setProperty('--draw',Math.min(100,100*r.bow/1.18)+'%');
    $('solarDraw').classList.toggle('white',r.white);
 }
}
function supperHud(h){
 const log=supperBook(),reading=supperInStory(h);
 show('highMarks',false);show('solarStamps',false);
 setText('solarName',supper.title);
 setText('solarTime',log.home?(log.post===15?'Four replies delivered':'The four replies'):
    log.open?'A place for five':h.knock?h.knock+' / 3 knocks':'The lost address');
 if(reading||h.film){
    show('highExit',true);setText('highExit',touchUI?'Leave':(padUI?'B':'Q')+'  ·  Leave');
    solarButton.hidden=true;
 }
 if(h.film){
    setText('highExit',touchUI?'Skip':(padUI?'B':'Q')+'  ·  Skip');
    setText('supperSeal',h.secret?'The seventh star':'The fifth address');
    setText('supperTitle',h.secret?'A night of our own':'A place for five');
    $('supperFinal').style.opacity=ss(h.secret?857:731,h.secret?967:886,h.film)*ss(1140,1093,h.film);
 }
}
function supperCue(h,keys,act){
 if(!h||h.here!==4)return null;
 const key=touchUI?null:keys[2],log=supperBook();
 const walk=touchUI?null:padUI?'Left stick':'WASD';
 if(h.film)return [null,''];
 if(act==='Stay')return [key,h.secret?'Look up':'Stay for supper'];
 if(act==='Next')return [key,touchUI?'Next line':'Next'];
 if(act==='Knock')return [key,h.knock?'Once more':'Three knocks, then wait'];
 if(h.knock===3)return [null,'Listen…'];
 if(!log.open)return [walk,'Walk to the door'];
 if(act==='Sit')return [key,'Take the fifth chair'];
 if(act==='Stars')return [key,'Turn the letter over'];
 if(act==='Visit')return [key,'Sit with the family'];
 if(!log.home||supperGold()&&!log.secret)return [walk,'Come to the table'];
 if(act==='Ride')return [key,log.post===15?'Fly to the High Post':'Carry the four replies'];
 if(inSupper())return [touchUI?'↓':padUI?'Left stick ↓':'S','Walk out to the landing'];
 return [walk,'Return to the landing'];
}
function nightSound(kind,w,r){
 if(kind==='pin'){
    nightPin.set(r,r.tick);
    setText('solarVoice','Four replies delivered. After landing, call Mora with '+moraKey()+'. Fly freely or answer Nacre’s bell on the map.');
    return;
 }
 const line={
    come:'Mora answers. Steer, beat to accelerate or follow your map.',shelter:'Fly under open sky to guide Mora.',
    watch:'Flying to your pin at '+w.title+'.',circle:'Circling your pin. Steer to take the reins, or open your letter to glide.',
    offer:'Following the map to '+w.title+'.',perch:'Landed at '+w.title+'.',
    lift:'Fly with Mora. Steer left or right. Beat for high stars.',
    upstroke:'Wings up.','star-eye':'Perfect star.','star-leaf':'Star collected.',
    'star-miss':'Missed star.',moor:w.title+'. Landed.','let-fly':'Open letter.',
    reply:w.who+'’s letter delivered.','shade-post':'Closed shutter. Release on white.',
    'knock-home':'Knock.',welcome:'A fourth knock. The door opens.',
    stay:'A place for five. Carry their replies to the High Post.','star-supper':'A night of our own.'
 }[kind];
 if(line)setText('solarVoice',line);
 if(kind==='shelter'&&!freeMora())say('Mora needs open sky to take off.',2.13);
 if(isAdventure()&&['come','offer','watch','circle','perch','lift','moor','reply','welcome','stay','star-supper'].includes(kind))saveT=6.11;
 if(!AC||muted||AC.state!=='running')return;
 if(kind==='come'||kind==='lift'||kind==='upstroke')noise(kind==='upstroke'?.573:1.76,.187,'bandpass',261,1464,.672);
 if(kind==='knock-home'||kind==='welcome')sfx('knock');
 if(kind==='welcome')noise(.769,.149,'bandpass',1404,176,.341);
 if(kind==='circle')sfx('ringKite',P.x,P.y,P.z,.83);
 if(kind==='star-eye'||kind==='star-leaf')sfx('ringKite',P.x,P.y,P.z,kind==='star-eye'?1.42:1.12);
 if(kind==='reply'||kind==='stay'||kind==='star-supper')sfx('lamp');
 if(kind==='shade-post')noise(.266,.113,'lowpass',1824,132,.337);
}
