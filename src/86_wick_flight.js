/* A light to take home is an optional coda. Leave the original journal
   and summit screen under it. Only a hand delivery may write a receipt. */
let wickTrip=null;
function wickStartDelivery(d){
 if(mode!=='wick'||d!==wickDesk||!d.ready||d.browse||wickTrip)return;
 const q=wickNew(d.names,journal.wick.fall,CALM);
 if(!q)return;
 q.calm=CALM;
 const f=wickTrip={q,d,part:'sky',paused:false,tap:false,padX:0,hand:null,dragX:0,clock:0,
    view:wickFlightView(q),stamp:-1,arrive:0,door:null,gift:-1,guide:0,sent:false};
 startSound();switchTo('homeFlight');canvas.focus({preventScroll:true});
 show('wickTools',true);
 for(const id of ['wickStick','wickVoice','wickInput','wickBreak','wickDoorText','wickDoorSkip','wickReceipt'])show(id,false);
 for(const id of ['wickTools','wickInput','wickDoorText'])$(id).inert=false;
 $('wickIris').style.opacity=0;
 wickSpeaker();wickShowFlight(f);
}
function wickSpeaker(){
 $('wickSound').querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 $('wickSound').setAttribute('aria-label',muted?'Sound on':'Mute sound');
}
function wickRelease(){
 down.clear();
 const f=wickTrip;if(!f)return;
 Object.assign(f,{dragX:0,hand:null,tap:false,padX:0});
 show('wickStick',false);
}
function wickReturn(explore=false){
 const f=wickTrip;if(!f||mode!=='homeFlight')return;
 wickRelease();hillQuiet();silenceWeather();
 if(f.view)wickRemoveFlight(f.view);
 if(f.door)wickClearDoor(f.door);
 wickTrip=null;
 const d=f.d;
 switchTo('wick');
 if(explore){wickClose(d);if(d.origin==='end')backToIsland();else resume();return;}
 d.hand=null;d.flare=1;
 wickPage(d);wickFrame(0);
}
function wickReset(){
 const f=wickTrip;if(!f||f.sent)return;
 wickRelease();hillQuiet();silenceWeather();
 if(f.door){wickClearDoor(f.door);f.door=null;}
 const q=wickNew(f.q.names,journal.wick.fall,f.q.assist);q.calm=CALM;
 Object.assign(f,{q,stamp:-1,arrive:0,gift:-1,part:'sky',clock:0,hit:null,lastNote:null});
 if(!f.view)f.view=wickFlightView(q);
 f.opened=false;f.rang=false;f.view.wake=null;
 show('wickDoorText',false);show('wickReceipt',false);
 if(f.paused)wickPause(false);
 wickShowFlight(f);
}
function wickGuideText(){
 const f=wickTrip;
 const steer=padUI?'Move the stick':touchUI?'Drag left or right':'Steer with A and D or the arrows';
 const beat=padUI?'press A':touchUI?'tap the wing':'press E or Space';
 const guide=f.q.assist;
 const give=touchUI&&!padUI?'tap Give her the light':beat+' to give her the lantern';
 setText('wickGuide',f.sent?'The night clerk has your lantern. Watch the windows light up or go straight to her reply.':
    f.part==='door'?'The night clerk is waiting at the door. When she offers her hand, '+give+'.':
    steer+' through the stars. For a burst of speed, '+beat+'. When a moth dives, '+beat+' as the rings meet. '+
    (guide?'Your swallow can steer and intercept for you. Take over at any time.':'Every route reaches the house, even if you miss a star.'));
 $('wickAssist').setAttribute('aria-pressed',String(guide));
 $('wickAssist').lastElementChild.textContent=guide?'Guidance on':'Guide me';
 show('wickAssist',f.part==='sky');
 show('wickRetry',!f.sent);
 setText('wickExit',f.sent?'Read the reply':'Back to the letter');
}
function wickPause(on){
 const f=wickTrip;if(!f||mode!=='homeFlight'||f.paused===on||f.part==='reply')return;
 f.paused=on;wickRelease();show('wickBreak',on);
 for(const id of ['wickTools','wickInput','wickDoorText'])$(id).inert=on;
 if(on){
    hillQuiet();silenceWeather();wickGuideText();wickNavigate(0);
 }else{
    startSound();canvas.focus({preventScroll:true});
 }
}
function wickNavigate(delta){
 const f=wickTrip;
 const root=$(f.part==='reply'?'wickReceipt':'wickBreak');
 const list=Array.from(root.querySelectorAll('button:not([hidden])'));
 const i=list.indexOf(document.activeElement);
 const j=delta?(Math.max(0,i)+delta+list.length)%list.length:0;
 list.forEach((el,n)=>el.classList.toggle('sel',n===j&&padUI));
 padFocus(list[j]);
}
function wickTap(){
 const f=wickTrip;if(!f||f.paused)return;
 if(f.part==='sky')f.tap=true;
 else if(f.part==='door')wickHandOver(f);
 if(AC?.state!=='running')startSound();
}
function wickFlightKey(e){
 const f=wickTrip;if(!f)return;
 const k=e.code,esc=k==='Escape'||k==='KeyP';
 if(f.paused||f.part==='reply'){
    if(esc||k==='KeyM'){
       e.preventDefault();
       if(!e.repeat){if(f.paused)wickPause(false);else wickReturn();}
    }else if(f.paused&&k==='KeyR'&&!f.sent){e.preventDefault();if(!e.repeat)wickReset();}
    else if(k==='Tab'||KEY[k]){
       const back=k==='Tab'?e.shiftKey:['f','l','cu','cl'].includes(KEY[k]);
       e.preventDefault();if(!e.repeat)wickNavigate(back?-1:1);
    }
    return;
 }
 if(k==='Tab')return;
 const activation=k==='Enter'||k==='Space';
 if(activation&&e.target?.matches('button'))return;
 if(KEY[k]){down.add(KEY[k]);e.preventDefault();return;}
 if(!(activation||esc||k==='KeyE'||k==='KeyM'))return;
 e.preventDefault();if(e.repeat)return;
 if(esc||k==='KeyM')wickPause(true);
 else wickTap();
}
function wickPad(s){
 const f=wickTrip;if(!f)return;
 if(f.paused||f.part==='reply'){
    const panel=$(f.part==='reply'?'wickReceipt':'wickBreak');
    if(s.tap&(PAD.menu|PAD.b)){if(f.paused)wickPause(false);else wickReturn();}
    else if(s.tap&PAD.a){
       const el=document.activeElement;
       if(panel.contains(el)&&el.matches('button'))el.click();else wickNavigate(0);
    }else if(s.nav)wickNavigate(s.nav==='left'||s.nav==='up'?-1:1);
    return;
 }
 f.padX=s.x;
 if(s.tap&(PAD.b|PAD.menu))wickPause(true);
 else if(s.tap&(PAD.a|PAD.y|PAD.x))wickTap();
}
function wickShowFlight(f){
 if(f.part==='sky'){
    wickFlightPicture(f.q,f.view);wickFlightWords(f);
 }else wickThreshold(f);
}
function wickFlightFrame(dt){
 const f=wickTrip;
 if(!f||f.paused)return;
 if(f.part!=='sky'){wickDoorFrame(f,Math.min(dt,.1));return;}
 const q=f.q;
 const has=(a,b)=>+(down.has(a)||down.has(b));
 const input={steer:has('r','cr')-has('l','cl')+f.dragX+(padUI?f.padX:0),tap:f.tap};
 f.clock+=Math.min(dt,.1);
 while(f.clock>=STEP&&!q.ended){
    wickStep(q,input,(event,k,n)=>wickAccent(f,event,k,n));wickWake(f.view,q);
    f.clock-=STEP;input.tap=f.tap=false;
 }
 if(q.ended){wickLanding(f);return;}
 wickShowFlight(f);wickAirScore(f);
}
$('wickHold').onclick=()=>wickPause(true);
$('wickResume').onclick=()=>wickPause(false);
$('wickRetry').onclick=wickReset;
$('wickExit').onclick=()=>wickTrip?.sent?wickFinish(wickTrip):wickReturn();
$('wickAssist').onclick=()=>{
 const f=wickTrip;if(!f||!f.paused)return;
 f.q.assist=!f.q.assist;wickGuideText();
};
$('wickSound').onclick=()=>{toggleAudio();wickSpeaker();canvas.focus({preventScroll:true});};
$('wickRefly').onclick=()=>wickReturn();
$('wickKeep').onclick=()=>wickReturn(true);
$('wickGive').onclick=wickTap;
$('wickDoorSkip').onclick=wickTap;
$('wickAction').onclick=e=>{if(!e.detail)wickTap();};
$('wickAction').onpointerdown=e=>{
 e.preventDefault();if(e.pointerType==='touch'&&!touchUI)setTouch(true);wickTap();
};
$('wickHands').onpointerdown=e=>{
 const f=wickTrip;if(!f||f.paused||f.part!=='sky')return;
 e.preventDefault();
 if(e.pointerType==='touch'&&!touchUI)setTouch(true);
 if(e.clientX>innerWidth*.56&&e.pointerType==='touch'){wickTap();return;}
 if(f.hand)return;
 f.hand={x:e.clientX,id:e.pointerId,move:0};
 $('wickHands').setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'){
    const s=$('wickStick');s.style.left=e.clientX-58+'px';s.style.top=e.clientY-21+'px';
    s.firstElementChild.style.transform='none';s.hidden=false;
 }
};
$('wickHands').onpointermove=e=>{
 const f=wickTrip,h=f?.hand;if(!h||e.pointerId!==h.id)return;
 const x=e.clientX-h.x;h.move=Math.max(h.move,Math.abs(x));
 f.dragX=clamp(x/38,-1,1);
 $('wickStick').firstElementChild.style.transform='translateX('+f.dragX*36+'px)';
};
$('wickHands').onpointerup=$('wickHands').onpointercancel=$('wickHands').onlostpointercapture=e=>{
 const f=wickTrip,h=f?.hand;if(!h||h.id!==e.pointerId)return;
 if(e.type==='pointerup'&&h.move<8)wickTap();
 f.hand=null;f.dragX=0;show('wickStick',false);
};
