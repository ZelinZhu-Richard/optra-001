/* Keyboard, pointer and gamepad all end up as the same pair of
   seven-bit axes and two buttons in the control journal. */
function freeTurnHands(r){
 r.held.clear();r.roll=false;r.stick=r.drag=null;
 r.pointers.clear();r.brake=false;
 $('turnThumb').firstElementChild.style.transform='';
 $('turnThumb').firstElementChild.firstElementChild.style.transform='';
 $('turnGo').classList.remove('isDown');$('turnSlow').classList.remove('isDown');
}
function turnControl(r){
 if(padUI){
    const f=controller.frame;
    const x=+(!!(f.held&PAD.right))-+(!!(f.held&PAD.left));
    const h=+(!!(f.held&PAD.up))-+(!!(f.held&PAD.down));
    return {x:x||f.x,h:h||f.y,slow:!!(f.held&(PAD.lt|PAD.lb)),boost:r.roll};
 }
 const e=(a,b)=>Number(r.held.has(a)||r.held.has(b));
 return {x:r.stick?.x||e('ArrowRight','KeyD')-e('ArrowLeft','KeyA'),
    h:r.stick?.h||e('ArrowUp','KeyW')-e('ArrowDown','KeyS'),
    slow:r.brake||e('ShiftLeft','ShiftRight'),boost:r.roll};
}
function turnBack(r=ribbonRide){
 if(!r)return;
 switch(r.part){
    case 'atlas':backFromTable(r);return;
    case 'enter':case 'return':skipTurnCut(r);return;
    case 'pause':continueTurn(r);return;
    case 'replace':turnScene(r,r.beforeReplace||'desk');return;
    case 'fly':pauseTurn();return;
    default:leaveTurn(r);
 }
}
function toggleTurn(r){
 if(!r.watch)return;
 r.lock=!r.lock;r.dirty=true;pace.mode='';
 setText('turnRoll',r.lock?'Play':'Hold');
 if(r.lock)silenceWeather();
}
function changeTurnZoom(r,dir){
 r.zoom=clamp(r.zoom*Math.exp(dir),.49,1.67);r.dirty=true;
}
function turnKey(e){
 const r=ribbonRide;
 if(!r||e.altKey)return;
 const k=e.code,single=!e.repeat;
 if(e.target.matches('input')&&k!=='Escape')return;
 if(k==='Escape'){if(single)turnBack(r);e.preventDefault();return;}
 if(turnMenuPart(r.part)){
    if((k==='KeyP'||k==='KeyM')&&r.part==='pause'&&single){continueTurn(r);e.preventDefault();}
    if(k==='Enter'&&single&&!e.target.closest('button')){$('turnChoices').querySelector('button')?.click();e.preventDefault();}
    return;
 }
 if(r.part==='atlas'){
    if(k==='KeyM'||k==='KeyV'){if(single)backFromTable(r);}
    else if(k==='ArrowLeft'||k==='ArrowRight')r.spin+=k==='ArrowLeft'?.084:-.084;
    else if(k==='ArrowUp'||k==='ArrowDown')r.tilt=clamp(r.tilt+(k==='ArrowUp'?.061:-.061),-1.41,1.41);
    else if(k==='Minus'||k==='Equal')changeTurnZoom(r,k==='Minus'?.08:-.08);
    else return;
    r.dirty=true;e.preventDefault();return;
 }
 if(r.part==='enter'||r.part==='return'){
    if(k==='Space'||k==='Enter'){if(single)skipTurnCut(r);e.preventDefault();}
    else if(k==='KeyP'){if(single)pauseTurn();e.preventDefault();}
    return;
 }
 if(r.part!=='fly')return;
 if(k==='KeyP'){if(single)pauseTurn();}
 else if(k==='KeyM'||k==='KeyV'){if(single)turnPhotoTable(r);}
 else if(k==='KeyG'){if(single)r.guide=!r.guide;}
 else if(r.watch&&k==='KeyF'){if(single)takeTurn(r);}
 else if(r.watch&&(k==='ArrowLeft'||k==='ArrowRight'))seekTurn(r,r.q.tick+(k==='ArrowLeft'?-360:360));
 else if(r.watch&&k==='Space'){if(single)toggleTurn(r);}
 else if(!r.watch&&k==='Space'){if(single)r.roll=true;}
 else if(!r.watch&&KEY[k])r.held.add(k);
 else return;
 e.preventDefault();
}
function turnPad(r,f,dt){
 if(!r)return;
 const {tap,held}=f;
 if(r.part==='atlas'){
    if(tap&(PAD.b|PAD.menu|PAD.view)){backFromTable(r);return;}
    if(tap&PAD.a)printTurn(r);
    if(f.x||f.y){
       r.spin-=f.x*dt*1.63;r.tilt=clamp(r.tilt+f.y*dt*1.44,-1.41,1.41);r.dirty=true;
    }
    if(held&(PAD.lt|PAD.rt))changeTurnZoom(r,(held&PAD.rt?-1:1)*dt);
    return;
 }
 if(r.part==='enter'||r.part==='return'){
    if(tap&(PAD.a|PAD.b))skipTurnCut(r);
    else if(tap&PAD.menu)pauseTurn();
    return;
 }
 if(tap&(PAD.menu|PAD.b)){pauseTurn();return;}
 if(tap&PAD.view){turnPhotoTable(r);return;}
 if(tap&PAD.y)r.guide=!r.guide;
 if(r.watch){
    if(tap&PAD.x){takeTurn(r);return;}
    if(tap&PAD.a)toggleTurn(r);
    if(held&(PAD.lt|PAD.rt))seekTurn(r,r.q.tick+Math.round(dt*928)*(held&PAD.lt?-1:1));
 }else if(tap&(PAD.a|PAD.rt))r.roll=true;
}
function newTurnStick(r,e){
 r.stick={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,h:0};
 const zone=$('turnThumb').getBoundingClientRect(),el=$('turnThumb').firstElementChild;
 el.style.transform=`translate(${e.clientX-zone.x-70}px,${e.clientY-zone.bottom+76}px)`;
}
function dragTurnHand(r,e){
 const f=r.stick;
 if(f?.id!==e.pointerId)return;
 const dx=e.clientX-f.ox,dy=e.clientY-f.oy;
 const span=clamp(.124*Math.min(innerWidth,innerHeight),33,58);
 f.x=clamp(dx/span,-1,1);f.h=clamp(-dy/span,-1,1);
 const k=43/Math.max(1,Math.hypot(f.x,f.h));
 $('turnThumb').firstElementChild.firstElementChild.style.transform=`translate(${f.x*k}px,${-f.h*k}px)`;
}
function turnPointer(e){
 const r=ribbonRide;
 if(!r||e.button>0)return;
 const el=e.target.closest('button');
 if(r.part==='atlas'&&!el){
    r.drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:r.spin,b:r.tilt};
 }else if(r.part==='fly'&&!r.watch){
    if(el?.id==='turnGo'){r.roll=true;el.classList.add('isDown');}
    else if(el?.id==='turnSlow'){r.brake=true;el.classList.add('isDown');}
    else if(!el&&!r.stick)newTurnStick(r,e);
    else return;
    r.pointers.set(e.pointerId,el?.id||'stick');
 }else return;
 $('ribbonRide').setPointerCapture(e.pointerId);e.preventDefault();
}
function releaseTurnPointer(e){
 const r=ribbonRide;
 if(!r)return;
 if(r.drag?.id===e.pointerId)r.drag=null;
 const id=r.pointers.get(e.pointerId);
 if(!id)return;
 r.pointers.delete(e.pointerId);
 if([...r.pointers.values()].includes(id))return;
 if(id==='turnSlow')r.brake=false;
 if(id==='stick'){
    r.stick=null;
    $('turnThumb').firstElementChild.style.transform='';
    $('turnThumb').firstElementChild.firstElementChild.style.transform='';
 }else $(id).classList.remove('isDown');
}
$('ribbonRide').addEventListener('pointerdown',turnPointer);
$('ribbonRide').addEventListener('pointermove',e=>{
 const r=ribbonRide;
 if(!r)return;
 if(r.drag?.id===e.pointerId){
    const a=r.drag;
    r.spin=a.a+(e.clientX-a.x)*.0076;
    r.tilt=clamp(a.b+(e.clientY-a.y)*.0067,-1.41,1.41);
    r.dirty=true;
 }else dragTurnHand(r,e);
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('ribbonRide').addEventListener(name,releaseTurnPointer);
$('turnTable').addEventListener('wheel',e=>{
 if(ribbonRide?.part!=='atlas'||e.ctrlKey)return;
 e.preventDefault();changeTurnZoom(ribbonRide,Math.sign(e.deltaY)*.084);
},{passive:false});
$('turnStop').onclick=pauseTurn;$('turnAtlas').onclick=()=>turnPhotoTable(ribbonRide);
$('turnRoll').onclick=()=>toggleTurn(ribbonRide);
$('turnTake').onclick=()=>takeTurn(ribbonRide);
$('turnSeek').oninput=e=>seekTurn(ribbonRide,+e.target.value);
$('turnSeek').onchange=()=>canvas.focus({preventScroll:true});
$('turnSkip').onclick=()=>skipTurnCut(ribbonRide);
$('turnOut').onclick=()=>changeTurnZoom(ribbonRide,.126);
$('turnIn').onclick=()=>changeTurnZoom(ribbonRide,-.126);
$('turnPrint').onclick=()=>printTurn(ribbonRide);
$('turnBack').onclick=()=>backFromTable(ribbonRide);
