/* One short pulse per press, irrespective of browser key repeat,
   refresh rate or controller polling frequency. */
function ticketReadHands(d){
 const keys=d.pressed,pad=d.heldPad,joy=d.swipe,a=caravan.duty;
 const state=(left,right)=>+keys.has(left)-keys.has(right);
 let x=state('KeyD','KeyA')||state('ArrowRight','ArrowLeft')||joy?.x||pad?.x||0;
 let y=state('KeyW','KeyS')||state('ArrowUp','ArrowDown')||joy?.y||pad?.y||0;
 const run=keys.has('ShiftLeft')||keys.has('ShiftRight')||pad?.run||joy?.fast;
 if(d.auto&&a&&!y&&Math.abs(x)<.16){
    const stop=a.phase==='cast'||a.phase==='charge'||a.phase==='quiet';
    if(!stop||a.u<lineLimit(a)-.9)y=1;
 }
 const strike=d.strike;d.strike=0;
 return ticketStick(x,y,!!run)|strike;
}
function ticketThrust(d,mask){
 if(!d||d.busy)return;
 if(d.state==='ready')ticketGo(d,mask);
 else if(d.state==='ride')d.strike|=mask;
}
function ticketWake(d){
 if(!d||d.busy)return;
 d.hide=false;d.fade=0;ticketUI(d);
}
function ticketInfo(d){
 if(!d||d.busy)return;
 if(d.playing||d.state==='ready')ticketHold();
 const pad=padUI,touch=touchHints();
 const rows=pad?[
    ['Stick · RT','Move · Sprint'],['A · X · Y','Jump · Fan · Launch'],['LB','Retry an attack'],
    ['Menu · B','Pause · Back'],['LB / RB','Previous / next scene'],['Y · Right stick','Camera · Orbit'],
    ['X while watching','Take over'],['View','Share a frame'],['Coach · A · X','Compare · Retry'],['Coach · Y · B','Use timing · Keep mine']
 ]:touch?[
    ['Stick','Steer or run near the rim'],['Jump','Clear a red thread'],['Fan','Send back a spark'],
    ['Launch','Ride an updraft'],['Drag the scene','Orbit while watching'],['Slide the strip','Find another frame']
 ]:[
    ['WASD · Shift','Move · Sprint'],['F · Space · L','Fan · Jump · Launch'],['R · P','Retry attack · Pause'],
    ['F while watching','Take over'],['← / → · Shift','Step a frame · Step a second'],
    ['[ / ]','Previous / next scene'],['C · Drag · Scroll','Camera · Orbit · Zoom'],
    ['X · M · H','Speed · Sound · Hide'],['Z','Swap takes while paused'],
    ['Coach · Space','Compare moves'],['Coach · F · E','Use timing · Keep mine']
 ];
 $('tkGuide').innerHTML=rows.map(([keys,desc])=>'<dt>'+keys+'</dt><dd>'+desc+'</dd>').join('');
 ticketAssist(d);$('tkBook').showModal();
}
function ticketAssist(d){
 for(const [id,label,on] of [['tkPace','Auto-run',d.auto],['tkCoach','Coach',d.coach]]){
    setText(id,label+(on?' on':' off'));$(id).setAttribute('aria-pressed',String(on));
 }
 setText('tkAssistInfo',(d.auto?'Tuck runs up to each encounter. ':'Move toward the engine yourself. ')+
    (d.coach?'Orra can replay a miss and test another move.':'Keep running after a miss.'));
}
function ticketKey(e){
 const d=ticketDesk;if(!d||d.busy||e.altKey)return;
 const k=e.code,accept=k==='Enter'||k==='Space';
 if(accept&&e.target.matches('button:focus-visible'))return;
 const move=/^Key[WASD]$|^Shift|^Arrow/.test(k),live=d.state==='ride'||d.state==='ready';
 if((live&&move)||k==='Escape'||accept||/^(Key[FJLXRCZPHMQE]|Home|End|BracketLeft|BracketRight|ArrowLeft|ArrowRight)$/.test(k))e.preventDefault();
 else return;
 if(!e.repeat&&touchUI&&!TOUCHY&&store.get('deckle-touch')!==true)setTouch(false);
 if(live&&move){
    if(d.state==='ready'&&!k.startsWith('Shift'))ticketGo(d);
    d.pressed.add(k);return;
 }
 if(e.repeat&&k!=='ArrowRight'&&k!=='ArrowLeft')return;
 if(k==='Escape'){
    if(d.state==='coach'){ticketCloseLesson(d,false);ticketHold();}
    else if(live)ticketHold();
    else leaveTicket();
    return;
 }
 if(k==='KeyM'){ticketSound(d);return;}
 if(k==='KeyP'){ticketPlay(d);return;}
 if(k==='KeyR'){ticketRollBack(d);return;}
 if(d.state==='coach'){
    if(k==='KeyF'||k==='KeyJ')ticketAccept(d,true);
    else if(k==='KeyE')ticketAccept(d,false);
    else if(accept)ticketStudyAgain(d,!d.lesson.after);
    return;
 }
 if(k==='KeyH'){d.hide=!d.hide;d.fade=0;ticketUI(d);return;}
 if(k==='KeyX'){ticketRate(d);return;}
 if(live){
    if(k==='Enter'&&d.state==='ready')ticketGo(d);
    else ticketThrust(d,({KeyF:4096,KeyJ:4096,Space:2048,KeyE:8192,KeyL:16384,KeyQ:32768})[k]||0);
    return;
 }
 d.hide=false;d.fade=0;
 if(k==='KeyF'||k==='KeyJ')ticketTake(d);
 else if(accept)ticketPlay(d);
 else if(k==='KeyC')ticketPick(d);
 else if(k==='KeyZ'&&d.undo)ticketUndo(d);
 else if(k==='ArrowLeft'||k==='ArrowRight')ticketMoveTo(d.q.tick+(k==='ArrowLeft'?-1:1)*(e.shiftKey?120:2));
 else if(k==='Home'||k==='End')ticketMoveTo(k==='Home'?0:d.q.end);
 else if(k==='BracketLeft'||k==='BracketRight')ticketChapter(d,k==='BracketLeft'?-1:1);
}
function ticketPad(f,dt,first){
 const d=ticketDesk;if(!d||d.busy)return;
 const p=f.tap;
 d.heldPad=f;
 if(p)ticketWake(d);
 if(p&PAD.menu){ticketPlay(d);return;}
 if(d.state==='coach'){
    if(p&PAD.x)ticketRollBack(d);
    else if(p&PAD.b)ticketAccept(d,false);
    else if(p&PAD.a)ticketStudyAgain(d,!d.lesson.after);
    else if(p&PAD.y)ticketAccept(d,true);
    return;
 }
 if(d.state==='ready'||d.state==='ride'){
    if(p&PAD.lb){ticketRollBack(d);return;}
    if(p&PAD.b){ticketHold();return;}
    if(d.state==='ready'&&p&PAD.a){ticketGo(d);return;}
    if(p&PAD.a)ticketThrust(d,2048);
    if(p&PAD.x)ticketThrust(d,4096);
    if(p&PAD.y)ticketThrust(d,caravan.duty?.phase==='finish'?8192:16384);
    return;
 }
 if(p&PAD.b){leaveTicket();return;}
 if(p&PAD.x){ticketTake(d);return;}
 if(p&PAD.view){ticketShare(d);return;}
 if(p&PAD.y){ticketPick(d);return;}
 if(p&(PAD.lb|PAD.rb)){ticketChapter(d,p&PAD.lb?-1:1);return;}
 if(Math.abs(f.rx)>.18||Math.abs(f.ry)>.18){
    ticketTurn(d,f.rx*dt*162,f.ry*dt*108);return;
 }
 if(p&PAD.a&&!$('ticket').contains(document.activeElement)){ticketPlay(d);return;}
 if(f.nav||p&PAD.a)menuPad($('ticket'),f,dt,first);
}
function ticketSound(d){
 toggleAudio();if(!muted)startSound();
 d.fade=0;ticketUI(d);
}
const tkAction=(id,cb)=>$(id).onclick=()=>{
 const d=ticketDesk;if(d&&!d.busy&&mode==='ticket')cb(d);
};
tkAction('tkBack',()=>leaveTicket(true));
tkAction('tkClose',()=>leaveTicket());
tkAction('tkRate',ticketRate);
tkAction('tkLens',d=>ticketPick(d));
tkAction('tkSound',ticketSound);
tkAction('tkHelp',ticketInfo);
tkAction('tkPace',d=>{d.auto=!d.auto;ticketAssist(d);});
tkAction('tkCoach',d=>{d.coach=!d.coach;ticketAssist(d);});
tkAction('tkBookBack',()=>$('tkBook').close());
tkAction('tkUnderstood',()=>$('tkBook').close());
tkAction('tkHold',ticketPlay);
tkAction('tkPlay',ticketPlay);
tkAction('tkTake',ticketTake);
tkAction('tkPrev',d=>ticketChapter(d,-1));
tkAction('tkNext',d=>ticketChapter(d,1));
tkAction('tkCompare',ticketUndo);
tkAction('tkOriginal',ticketReset);
tkAction('tkShare',d=>ticketShare(d));
tkAction('tkGo',d=>ticketGo(d));
tkAction('tkStandDown',ticketHold);
tkAction('tkRetry',ticketRollBack);
tkAction('tkAgain',ticketRollBack);
tkAction('tkSee',d=>ticketStudyAgain(d,!d.lesson.after));
tkAction('tkFix',d=>ticketAccept(d,true));
tkAction('tkSkip',d=>ticketAccept(d,false));
$('tkScrub').oninput=e=>ticketMoveTo(Number(e.target.value));

for(const [id,bits] of [['tkBurst',0],['tkLeap',2048]]){
 const el=$(id);
 el.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();
    ticketThrust(ticketDesk,bits||(caravan.duty?caravan.duty.phase==='finish'?8192:4096:16384));
 };
 el.onclick=e=>{if(!e.detail)ticketThrust(ticketDesk,bits||(caravan.duty?4096:16384));};
}
function ticketThumb(e){
 const a=ticketDesk?.swipe;if(!a||a.id!==e.pointerId)return;
 const x=e.clientX-a.cx,y=a.cy-e.clientY;
 const r=Math.hypot(x,y),k=Math.min(1,a.radius/Math.max(r,1));
 const v=padVector(x/a.radius,y/a.radius,.137);
 a.x=v.x;a.y=v.y;a.fast=r>a.radius*1.03;
 $('tkKnob').style.transform='translate('+x*k+'px,'+(-y*k)+'px)';
}
$('tkStick').onpointerdown=e=>{
 const d=ticketDesk;if(!d||d.swipe)return;
 e.preventDefault();
 const b=e.currentTarget.getBoundingClientRect();
 d.swipe={id:e.pointerId,cx:b.left+b.width*.5,cy:b.top+b.height*.5,radius:b.width*.35,x:0,y:0};
 e.currentTarget.setPointerCapture(e.pointerId);ticketThumb(e);
};
$('tkStick').onpointermove=ticketThumb;
$('tkStick').onlostpointercapture=e=>{
 const d=ticketDesk;
 if(d?.swipe?.id!==e.pointerId)return;
 d.swipe=null;$('tkKnob').style.transform='';
};
$('ticket').addEventListener('pointerdown',e=>{
 const d=ticketDesk;
 if(!d||d.busy||e.target.closest('button,input')||e.button!==0)return;
 if(e.pointerType==='touch'&&!touchUI)setTouch(true);
 if(d.state!=='watch'){ticketWake(d);return;}
 const hidden=d.hide||$('ticket').dataset.hide==='true';
 d.drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false,hidden};
 e.currentTarget.setPointerCapture(e.pointerId);ticketWake(d);
});
$('ticket').addEventListener('pointermove',e=>{
 const d=ticketDesk;if(!d||d.busy)return;
 const a=d.drag;
 if(!a||a.id!==e.pointerId){
    if(e.pointerType==='mouse'&&d.state==='watch'&&d.playing&&Math.abs(e.movementX)+Math.abs(e.movementY)>0)ticketWake(d);
    return;
 }
 const x=e.clientX-a.x,y=e.clientY-a.y;
 if(Math.hypot(x,y)<(a.moved?2:5))return;
 a.moved=true;a.x=e.clientX;a.y=e.clientY;
 ticketTurn(d,-x*.384,y*.316);ticketUI(d);
});
$('ticket').addEventListener('pointerup',e=>{
 const d=ticketDesk,a=d?.drag;
 if(!a||a.id!==e.pointerId)return;
 d.drag=null;
 if(!a.moved&&!a.hidden&&d.state==='watch')ticketPlay(d);
});
$('ticket').addEventListener('lostpointercapture',e=>{
 if(ticketDesk?.drag?.id===e.pointerId)ticketDesk.drag=null;
});
$('ticket').addEventListener('wheel',e=>{
 if(!ticketDesk||ticketDesk.state!=='watch'||e.target.closest('button,input'))return;
 e.preventDefault();ticketTurn(ticketDesk,0,0,Math.sign(e.deltaY)*3);ticketUI(ticketDesk);
},{passive:false});
