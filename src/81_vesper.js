/* A flight can begin from any safe patch of Quire. The storm court
   and the island book share this invitation. Pausing keeps the saddle.
   A saved page opens on a glide, just like leaving by hand. */
function hawkOffer(){
 if(!hasGift('kite'))return '';
 const q=trip.hawk,reason=q?'':hawkRefusal();
 return `<button class="wakePass grassPass" data-hawk-flight ${reason?'disabled':''}>
   <svg viewBox="0 0 78 67" aria-hidden="true">
    <circle cx="39" cy="33" r="28" fill="#ffa22a"/>
    <path fill="#f8dc90" d="M2 13 27 23 22 33 9 27ZM76 13 51 23 56 33 69 27Z"/>
    <path fill="#fa5a22" d="M27 23 23 40 12 31 22 33 12 24ZM51 23 55 40 66 31 56 33 66 24Z"/>
    <path fill="#ffeeb7" d="M20 23H58V47H20Z"/>
    <path fill="#c94428" d="M20 23 39 32 58 23 39 39Z"/>
    <path fill="#fffce1" d="M20 23 39 34 58 23Z"/>
    <path fill="#ad2422" d="M39 30 44 36 39 41 34 36Z"/>
    <path fill="#243960" d="M19 51 27 54 28 51 35 58 41 55 48 58 57 53 56 57 65 54 48 64 40 61 32 64Z"/>
   </svg>
   <span><small>${q?'On the wing':'Free flight  ·  Mount Quire'}</small>
     <b>${q?'Back to Vesper':'Fly with Vesper'}</b>
     <span>${reason||'Find six seals in one flight. Drop off to explore. Saves reopen on your glider.'}</span></span>
   <svg><use href="#iArrow"/></svg></button>`;
}
function hawkJoin(){
 if(trip.hawk){if(mode==='pause')resume();return;}
 if(hawkRefusal())return;
 hourDesk.guide=false;
 clearHands();resetGuidance();
 if(mode==='pause')resume();
 hawkLaunch();
}
const hawkPlaces=['The thicket','The Dog-Ear','Vellum Falls','The Inkwell','The Spindle','The Old Post','East shore'];
function hawkTitle(i){
 return i===hawkField||!STAT.found.includes(MAIL[i].id)?hawkPlaces[i]:MAIL[i].place;
}
// The response estimate is used only by the text prompt, for one
// flight. It never changes input, steering, the save, or the replay.
let hawkLook=null;
function hawkCue(q,angle,d){
 const cross=Math.cos(P.yaw)*P.air.x-Math.sin(P.yaw)*P.air.z;
 angle+=clamp(.145*cross/Math.max(11,P.speed),-.145,.145);
 if(hawkLook?.q!==q)hawkLook={q,at:0,delay:28,side:0};
 const look=hawkLook,p=Math.abs(q.pressure),dir=Math.sign(q.pressure);
 if(look.side&&dir===look.side&&p<=25){
    const ticks=q.tick-p-look.at;
    if(ticks>7&&ticks<=51)look.delay=.25*look.delay+.75*ticks;
    look.side=0;
 }
 // Predict the beak's bearing after the player releases the stick.
 // The residual turn is a geometric series, followed by the current
 // pressure ramp during the reaction interval.
 const t=look.delay;
 // A late release makes even the shortest tap swing farther. Leave
 // enough slack to avoid asking for opposite taps all the way home.
 const trim=t+4;
 const slack=trim*(hawkGain(trim*.211)+hawkGain(trim*.789))*.288*hawkRate(P.speed)*STEP;
 const width=clamp(.756*hawkReach(q.to)/Math.max(1,d),Math.max(.14,slack),.74);
 const delta=dir*t*(hawkGain(p+t*.211)+hawkGain(p+t*.789))*.5;
 const lead=angle+(delta+q.turn*hawkCarry)*hawkRate(P.speed)*STEP;
 if(p&&lead*dir>=-width*.126||!p&&Math.abs(q.turn)>.105&&Math.abs(lead)<.62){
    look.side=0;return 'Level out';
 }
 if(!p&&Math.abs(lead)<width){look.side=0;return '';}
 const side=lead<0?1:-1;
 if(!p&&look.side!==side){look.side=side;look.at=q.tick;}
 return side>0?'Right  →':'←  Left';
}
function hawkWords(q,keys){
 const {stick,up,beat,drop,find,run,touch}=keys;
 const chord=(key,action)=>touch?action:key+'   '+action;
 const hint=touch?'':'  ·  '+drop+'  Glide';
 const status=(call,guide='',tone='')=>({call,guide,tone});
 const end=q.lit>hawkSix,age=q.tick-q.at;
 if(end){
    if(age<258)return status('I used to count six lights below.', 'A letter from Vesper','letter');
    if(age<579)return status('Now there’s a seventh.','A letter from Vesper','letter');
    if(age<927)return status('It’s the one I carry.', '— Vesper','letter');
    return status('Seven lights  ·  '+solarPop(q.gold)+' gold',chord(find,'Fly again')+hint,'gold');
 }
 const i=q.inside;
 if(i>=0){
    const a=hawkTarget(i),r=hawkReach(i),centre=horiz(P,a)<=r*.5;
    // If the current track crosses gold, let the player see it first.
    // A glancing pass still gets the whole outer window for a catch.
    const x=a.x-P.x,z=a.z-P.z;
    if(!centre&&x*P.vx+z*P.vz>0&&Math.abs(x*P.vz-z*P.vx)<r*.463*Math.hypot(P.vx,P.vz))
       return status('Wait for gold',chord(beat,'Beat in the middle'),'near');
    return status(chord(beat,centre?'Beat on gold':'Beat now'),i===hawkField?'Open the letter':'Gold in the middle',centre?'gold':'near');
 }
 if(q.at>=0&&age<147){
    const perfect=!!(q.gold&1<<q.last);
    return status(perfect?'Gold seal':'Seal caught',q.lit===hawkSix?'Find the chalk envelope':chord(drop,'Glide down here'),perfect?'gold':'');
 }
 const dest=hawkTarget(q.to),d=horiz(P,dest),angle=hawkBearing(dest);
 const turn=hawkCue(q,angle,d);
 if(q.tick<299&&!q.lit&&d>35)return status('Six seals in one flight',stick+'  Bank  ·  '+up+'  Climb or dive');
 if(turn)return status(turn,turn==='Level out'?(touch||stick==='Stick'?'Release the stick':'Release A / D'):stick+'  Bank'+hint);
 if(q.lit===hawkSix)return status('Find the chalk envelope',chord(beat,'Beat over the field'));
 if(d<41)return status('Over the envelope',chord(beat,'Beat when it lights up'));
 if(!q.lit)return status('Fly over the seal',chord(beat,'Beat above it')+hint);
 return status(chord(find,'Next address')+hint,chord(run,'Rush')+'  ·  '+up+'  Climb or dive');
}
let hawkDressed=false;
function hawkUndress(){
 document.body.classList.remove('hawkBack');
 show('hawkSeal',false);show('hawkWind',false);
 runLatch=false;$('pRun').classList.remove('dn');
 hawkLook=null;hawkDressed=false;
}
function hawkGuide(q){
 if(!hawkDressed){
    hawkDressed=true;
    document.body.classList.add('hawkBack');
    show('hawkSeal',true);show('hawkWind',true);show('marker',false);
    hideWildHud();wickPutAway();
    $('pGrab').classList.remove('takeHawk');
    $('pDrop').classList.remove('hot');
    $('pRun').classList.remove('gold','swooping');
 }
 prevRegion=niceRegion();
 const i=q.inside>=0?q.inside:q.to,end=q.lit>hawkSix;
 const touch=touchHints()&&!padUI;
 const keys={touch,stick:padUI?'Stick':touch?'Stick':'A / D',up:padUI||touch?'↑ / ↓':'W / S',
    beat:padUI?'A':'Space',drop:padUI?'B':'Q',find:padUI?'Y':'E',run:padUI?'RT':'Shift'};
 const {call,guide,tone}=hawkWords(q,keys);
 if(touchUI){
    for(const [id,text] of [['pJump','Beat'],['pDrop','Glide'],['pRun','Rush'],['pGrab',end?'Again':'Next']]){
       show(id,id!=='pGrab'||q.lit<hawkSix||end&&q.tick-q.at>926);
       setText(id,text);
    }
 }
 const word=$('hawkWind'),meter=$('hawkStamps'),bearing=$('hawkBearing');
 if(word.dataset.glow!==tone)word.dataset.glow=tone;
 setText('hawkCall',call);setText('hawkKeys',guide);
 setText('hawkPlace',end?'The letter in the grass':hawkTitle(i));
 const count=Math.min(q.marks.length,6);
 const label=count+' of 6 seals, '+solarPop(q.gold&hawkSix)+' gold';
 if(meter.getAttribute('aria-label')!==label)meter.setAttribute('aria-label',label);
 for(let j=0;j<6;j++){
    const slot=meter.children[j],kind=q.gold&1<<j?'gold':q.lit&1<<j?'lit':i===j?'to':'';
    if(slot.className!==kind)slot.className=kind;
 }
 show('hawkStamps',tone!=='letter');
 show('hawkBearing',!end);
 if(!end){
    const w=hawkTarget(i),angle=hawkBearing(w);
    const dist=Math.round(horiz(P,w)),direction=Math.abs(angle)<.171?'Ahead':angle>0?'Left':'Right';
    const line=direction+'  ·  '+dist+' m';
    if(line!==bearing.lastElementChild.textContent)bearing.lastElementChild.textContent=line;
    bearing.firstElementChild.style.transform='rotate('+(-angle-Math.PI*.5).toFixed(3)+'rad)';
 }
}
