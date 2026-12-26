/* The cue under the coat is feedback. The key on the throwing hand
   always describes the action that will happen on the *next* press. */
function skipWildShot(){
 const w=trip.wild;if(!w)return;
 w.skipFilm=true;
 if(w.phase==='meet')w.age=w.span;
 else if(w.phase==='free')w.age=Math.max(w.age,4.21);
}
function hideWildHud(){
 document.body.classList.remove('inWild','wildShot','wildGold','wildTale');
 show('wildHud',false);show('pWing',false);
}
function wildTactic(w){
 if(w.phase==='split')return 'A second wind';
 if(w.phase==='meet')return 'Find the wax knot';
 if(w.phase==='free')return 'Free';
 if(w.phase==='shy')return 'The binding holds';
 if(w.phase==='wind'||w.phase==='strike')return wildTells[w.move][0];
 if(wildOpen(w))return w.left===1?'Last binding':'Knot exposed';
 return 'Guarded';
}
const wildLines=[
 'He was carrying a letter to the sea.',
 'She had carried the same envelope for seven winters.',
 'All three names are written in her hand.'
];
const wildReplies=[
 'The address was a pawprint.',
 'Inside, a single tuft of red fur.',
 '“Come home before the light goes out.”'
];
const wildPrizes=['','Waxwing  ·  Fetch loose letters and matches','Air step  ·  Catch the wing in flight','P.S.  ·  A little fox joins your journey'];
function wildDots(id,n,left){
 const el=$(id),sig=n+'-'+left;
 if(el.dataset.sig===sig)return;
 el.dataset.sig=sig;
 el.innerHTML=Array.from({length:n},(_,i)=>'<i'+(i<left?'':' class="spent"')+'></i>').join('');
}
function wildAction(w,b,gold,catching){
 const keycap=(key,title)=>touchUI&&title.startsWith(key+' ')?title:'<kbd>'+key+'</kbd>'+title;
 const cast=padUI?wildEngaged()||wildShot(w)||b||catching?'X':'RT + X':touchUI?wildShot(w)?'Skip':catching?'Catch':b&&!b.back?'Recall':'Wing':'K';
 if(wildShot(w)||w?.phase==='meet')return keycap(cast,'Skip');
 if(w?.phase==='free'){
    if(w.age<5.83)return w.first?wildPrizes[wildFreed()]:'Freed in '+w.real.toFixed(1)+' s';
    if(wildFreed()===1)return keycap(cast,'Aim at a loose letter and throw');
    if(wildFreed()===2)return keycap(cast,'Catch in the air to rise');
    return 'P.S. will lend you two folds when your glider tires.';
 }
 if(w?.phase==='shy'){
    if(nearWild())return keycap(key('E','Retry'),'Try again');
    return w.age<.52?'Take a breath':'Return to the clearing to retry';
 }
 if(w?.far>0)return 'Return to the clearing';
 if(catching)return keycap(cast,'Catch now');
 if(b){
    if(b.caught)return 'Catch timed';
    if(b.back)return 'Catch at the hand';
    if(gold)return keycap(cast,'Recall now');
    return 'Wait for gold';
 }
 if(!w)return '';
 if(canDouse())return keycap(key('Q','Roll'),'Put out the fire');
 if(!waxReady())return P.match>0?keycap(key('F','Throw'),'Throw the match'):P.carry?keycap(key('E','Grab'),'Put it down'):'Free your hands';
 if(w.waves.some(a=>!a.hit&&wildNear(a,P)>a.r&&wildNear(a,P)-a.r<5.37))return keycap(key('Space','Jump'),'Jump the ring');
 if(wildOpen(w))return keycap(cast,w.number?'Throw through the opening':'Throw the Waxwing');
 if(w.phase==='split')return 'Watch the next strike';
 if(w.phase==='wind'||w.phase==='strike'){
    if(w.move==='crest'||w.move==='surge')return keycap(key('Space','Jump'),'Jump the blue edge');
    if(w.move==='wheel'||w.move==='fan')return keycap(cast,'Slice the sparks');
    const moon=w.move==='moon'||w.move==='eclipse';
    return keycap(key(moon?'W A S D':'A D','Move'),w.move==='leap'?'Leave the circle':moon?'Dodge the shadows':'Move clear of red');
 }
 return 'Dodge the next strike';
}
function wildGuide(){
 const a=trip.wild,b=trip.wing;
 const w=a&&(wildBusy(a)||(a.phase==='free'||a.phase==='shy')&&wildNear(P,a.den)<26)?a:null;
 const showWing=!!(b||waxReady()||wildShot(w));
 show('pWing',touchUI&&showWing);
 const gold=!!waxCanRecall(b),catching=!!waxCanCatch(b)||trip.waxFlash>0&&waxReady(),film=wildShot(w);
 if(touchUI&&showWing){
    setText('pWing',film?'Skip':catching?'Catch':b&&!b.back?'Recall':'Wing');
    $('pWing').classList.toggle('hot',gold||catching);
 }
 const entry=w&&w.phase==='meet',free=w&&w.phase==='free',loss=w&&w.phase==='shy';
 const title=!!(entry||free&&w.age<4.12||loss&&w.age<4.9);
 const active=!!(w||b||catching);
 document.body.classList.toggle('inWild',!!w);
 document.body.classList.toggle('wildShot',film);
 document.body.classList.toggle('wildGold',gold||catching);
 document.body.classList.toggle('wildTale',title);
 show('wildHud',active);
 if(!active)return '';
 show('wildTitle',title);show('wildTop',!!w&&!title);show('wildCoat',!!w&&!title);
 show('wildMeter',!!b);
 if(b){
    const f=b.back?1-sat(waxDistance(b,waxHand())/Math.max(9,b.span*24)):sat(b.age/b.span);
    $('wildMeter').firstElementChild.style.transform='scaleX('+f.toFixed(3)+')';
 }
 if(title){
    setText('wildCaption',entry?'The Wild Post   ·   '+w.den.home:free?'Letter released   ·   '+w.real.toFixed(1)+' s':'The Wild Post');
    setText('wildName',loss?'A torn coat':w.den.name);
    setText('wildSubtitle',entry?wildLines[w.den.index]:free?wildReplies[w.den.index]:
       w.lastHit==='wave'?'Jump just before the blue edge reaches your feet.':w.lastHit==='ink'?'Throw the wing through the sparks.':'Step clear of the red ink, then throw.');
 }else if(w){
    setText('wildLabel',w.den.name);
    setText('wildMove',wildTactic(w));
    $('wildTop').classList.toggle('opened',wildOpen(w));
    wildDots('wildKnots',w.den.seals,w.left);
    wildDots('wildStitches',w.help?7:4,w.coat);
    setText('wildCue',w.cueT>0?w.cue:trip.waxCharge?'Charged':'Coat');
 }
 return wildAction(w,b,gold,catching);
}
