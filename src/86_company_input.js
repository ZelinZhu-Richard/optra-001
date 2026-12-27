/* Tap edges survive a frame that does not run an action step. Sources
   release independently so lifting one finger never drops another. */
const crewKeys=Object.freeze({
 KeyJ:'cut',KeyK:'heavy',KeyE:'skill',KeyQ:'burst',KeyR:'chorus',
 ShiftLeft:'evade',ShiftRight:'evade',Space:'jump',Tab:'lock',KeyX:'aim',KeyF:'use',KeyC:'ride',KeyV:'copy',KeyZ:'handoff',KeyB:'mount',KeyG:'fly',
 Digit5:'keeper',Numpad5:'keeper',Digit1:'tuck',Digit2:'sen',Digit3:'miri',Digit4:'orris',
 Numpad1:'tuck',Numpad2:'sen',Numpad3:'miri',Numpad4:'orris',
 BracketLeft:'prev',BracketRight:'next'
});
// Both players can reach a full set without a chord or modifier.
// A generic Shift key would also send the first player a dodge.
const crewRightKeys=Object.freeze({
 KeyN:'cut',KeyM:'heavy',Comma:'skill',Period:'burst',KeyO:'chorus',Slash:'evade',
 ShiftRight:'jump',Enter:'use',KeyU:'next',KeyI:'handoff',Backspace:'lock',KeyY:'aim',
 Numpad4:'cut',Numpad5:'heavy',Numpad6:'skill',Numpad8:'burst',Numpad9:'chorus',
 Numpad1:'evade',Numpad2:'jump',NumpadEnter:'use',Numpad7:'next',Numpad0:'handoff',Numpad3:'lock'
});
const crewPadMap={x:'cut',y:'heavy',rt:'skill',rb:'burst',lb:'chorus',a:'jump',b:'evade',
 up:'tuck',right:'sen',down:'miri',left:'orris',rs:'lock',lt:'aim',ls:'use'};
function crewPadMask(held){
 let n=0;
 for(const [name,key] of Object.entries(crewPadMap))if(held&PAD[name])n|=CREW_KEY[key];
 return n;
}
function crewHandle(right=false){
 return {right,strokes:[],previous:{x:0,y:0,held:0},sampleAt:performance.now(),tap:0,keys:new Set(),fingers:new Map(),stick:null,look:null,mouse:0,zoom:1,lock:false,px:0,py:0};
}
function crewDropHands(d){
 if(!d)return;
 d.controls=crewHandle();d.carry=0;d.spin=null;
 if(d.q)crewClear(d.q);
 if(d.q?.thread){
    crewClear(d.q.thread.other);
    d.q.thread.ask.fill(0);
 }
 d.dual=null;
 crewReleaseStick();
 for(const b of $('crArea').querySelectorAll('.crHeld'))b.classList.remove('crHeld');
 if(document.pointerLockElement===$('crArea'))document.exitPointerLock?.();
}
function crewRightHandle(d){
 const c=d.controls;
 if(!c.partner){
    c.partner=crewHandle(true);
    c.partner.sampleAt=c.sampleAt;
 }
 return c.partner;
}
function crewLockMouse(d){
 if(document.pointerLockElement===$('crArea')){document.exitPointerLock?.();return;}
 const no=()=>crewSay(d,'Hold the middle button and drag to look around.',3);
 try{
    const promise=$('crArea').requestPointerLock();
    if(promise?.catch)promise.catch(no);
 }catch{no();}
}
document.addEventListener('pointerlockchange',()=>{
 const d=companyDesk;
 if(!d||mode!=='company')return;
 const c=d.controls,was=c.lock;
 c.lock=document.pointerLockElement===$('crArea');
 if(was&&!c.lock&&d.part==='play'&&!padUI)crewRest(d);
});
function crewKeyDown(e){
 const d=companyDesk;
 if(!d)return;
 const key=e.code;
 if(d.post&&crewLastKey(d,e))return;
 if(d.crane&&crewAlbaKey(d,e))return;
 if(key==='Escape'){
    e.preventDefault();if(!e.repeat)crewMenuBack(d);return;
 }
 if((d.q?.port||d.q?.carbon||d.q?.pleat)&&key==='KeyM'&&['atlas','mail','play','rest'].includes(d.part)){
    e.preventDefault();if(!e.repeat)crewCommand('atlas');return;
 }
 if(d.part==='gliders'){crewGliderKey(d,e);return;}
 if(d.part==='ninth'){
    if(key==='KeyF'||key==='Space'||key==='KeyP'){
       e.preventDefault();
       if(!e.repeat)crewCommand(d.foldTrip.letter.done?'foldcontinue':'foldhold');
    }
    return;
 }
 if(d.part==='fold'){
    if(key==='KeyL'){e.preventDefault();if(!e.repeat)crewCommand('foldletter');return;}
    if(key==='KeyF'||key==='KeyP'&&d.q?.foldTrial){
       e.preventDefault();if(!e.repeat)crewCommand(d.q?.foldTrial?'resume':d.foldTrip.mode==='won'?'foldwear':'foldtry');
    }
    return;
 }
 if(d.part==='voyage'){
    if(['Space','KeyJ','Enter','KeyF'].includes(key)){
       e.preventDefault();if(!e.repeat)crewVoyageEnd(d);
    }
    return;
 }
 if(d.part==='mail'){
    if(['KeyF','KeyJ','Space'].includes(key)){
       e.preventDefault();if(!e.repeat)crewCommand('forward');
    }
    return;
 }
 if(d.part==='outro'){
    if(!e.repeat&&(key==='Enter'||key==='Space')){e.preventDefault();crewChange(d,'result');}
    return;
 }
 if(d.part==='intro'){
    if((key==='Enter'||key==='Space'||key==='KeyJ'||key==='KeyF')&&!e.repeat){
       e.preventDefault();crewReadNext(d);
    }
    return;
 }
 if(d.part==='rest'&&key==='KeyP'){e.preventDefault();if(!e.repeat)crewUnpause(d);return;}
 if(key==='KeyH'&&(d.part==='guide'||d.part==='threadkeys')){e.preventDefault();if(!e.repeat)crewMenuBack(d);return;}
 if(d.part==='wardrobe'){
    if(key==='ArrowLeft'||key==='ArrowRight'){
       d.roll+=key==='ArrowLeft'?-.174:.174;e.preventDefault();
    }
    if(key==='KeyZ'&&!e.repeat)crewCommand('hero-'+(d.card^4));
    if(CREW_TAGS.includes(CREW_KEY[crewKeys[key]])&&!e.repeat)crewCommand('hero-'+(CREW_TAGS.indexOf(CREW_KEY[crewKeys[key]])+(d.card&4)));
    return;
 }
 if(d.part!=='play')return;
 if(key==='KeyP'||key==='KeyH'||key==='KeyL'){
    e.preventDefault();
    if(!e.repeat){
       if(key==='KeyP')crewRest(d);
       else if(key==='KeyH'&&d.q?.pod)crewRest(d);
       else if(key==='KeyH')crewCommand(d.q?.carbon?'island':'guide');
       else crewLockMouse(d);
    }
    return;
 }
 const right=d.q?.thread?.person&&(crewRightKeys[key]||key.startsWith('Arrow'));
 const keys=right?crewRightKeys:crewKeys;
 const bit=CREW_KEY[keys[key]];
 if(!bit&&!['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key))return;
 e.preventDefault();
 const c=right?crewRightHandle(d):d.controls;
 const first=!c.keys.has(key);
 c.keys.add(key);
 if(first||!e.repeat)crewInputStamp(c,e.repeat?0:bit,e.timeStamp);
 if(!e.repeat&&muted===false&&AC?.state==='suspended')AC.resume();
}
function crewKeyUp(e){
 const c=companyDesk?.controls;
 if(c?.keys.delete(e.code))crewInputStamp(c,0,e.timeStamp);
 if(c?.partner?.keys.delete(e.code))crewInputStamp(c.partner,0,e.timeStamp);
}
function crewPadFrame(f,dt,first){
 const d=companyDesk;
 if(d?.post&&crewLastPad(d,f,dt,first))return;
 if(!d||d.part!=='play')return;
 if(f.tap&PAD.menu){crewRest(d);return;}
 if(d.crane&&f.tap&PAD.a&&crewAlbaSkip(d))return;
 if(f.tap&PAD.view){if(d.q?.pod||d.q?.pleat)crewRest(d);else crewCommand(d.q?.port||d.q?.carbon?'atlas':'guide');return;}
 let taps=crewPadMask(f.tap);
 const active=CREW_TAGS[d.q.front];
 if(taps&active)taps=(taps&~active)|CREW_KEY.handoff;
 const shore=d.q?.carbon;
 if(d.q?.pod){
    // No trigger chord on the water. LT can safely be held before
    // opening the flight plan without reversing the plotted heading.
    taps&=~CREW_KEY.aim;
    if(taps&CREW_KEY.cut)taps=taps&~CREW_KEY.cut|CREW_KEY.aim;
    if(taps&CREW_KEY.burst)taps=taps&~CREW_KEY.burst|CREW_KEY.fly;
 }
 if(d.crane&&!d.q.vigil)d.controls.tap|=taps;
 else if(crewRainStreet(d.q)&&taps&CREW_KEY.chorus&&f.held&PAD.lt)
    d.controls.tap|=(taps&~(CREW_KEY.chorus|CREW_KEY.aim))|CREW_KEY.keeper;
 else if((d.q?.port||shore||d.q?.pleat)&&taps&CREW_KEY.burst&&f.held&PAD.lt)
    d.controls.tap|=(taps&~(CREW_KEY.burst|CREW_KEY.aim))|CREW_KEY.fly;
 else if(d.q?.plane&&taps&CREW_KEY.use&&f.held&PAD.lt)
    d.controls.tap|=(taps&~(CREW_KEY.use|CREW_KEY.aim))|CREW_KEY.ride;
 else if(d.q?.plane)d.controls.tap|=taps;
 else if(d.q?.stag&&taps&CREW_KEY.lock&&f.held&PAD.lt)d.controls.tap|=(taps&~(CREW_KEY.lock|CREW_KEY.aim))|CREW_KEY.mount;
 else if(d.q?.pleat&&taps&CREW_KEY.use&&f.held&PAD.lt)d.controls.tap|=(taps&~(CREW_KEY.use|CREW_KEY.aim))|CREW_KEY.ride;
 else if((shore||d.q?.port)&&d.book?.pleat?.clear&&taps&CREW_KEY.jump&&f.held&PAD.lt)
    d.controls.tap|=(taps&~(CREW_KEY.jump|CREW_KEY.aim))|CREW_KEY.ride;
 else if(shore&&taps&CREW_KEY.use&&f.held&PAD.lt)d.controls.tap|=(taps&~CREW_KEY.use)|CREW_KEY.copy;
 else if(!d.post&&(d.q?.port||shore)&&taps&CREW_KEY.use&&!(d.q.port||shore).focus)d.controls.tap|=(taps&~CREW_KEY.use)|CREW_KEY.ride;
 else d.controls.tap|=taps;
}
function crewReadInput(d,dt){
 const c=d.controls,pressed=k=>+c.keys.has(k);
 const duo=!!d.q.thread?.person;
 const pad=duo?d.dual?.frames[0]:padUI?controller.frame:null;
 const local=crewDevice(c);
 const padX=pad?.sx||0,padY=pad?.sy||0,padHeld=pad?crewPadMask(pad.held):0;
 const held=d.q?.pod&&(pad?.held&PAD.lt)?padHeld&~CREW_KEY.use:padHeld;
 const dx=(duo?0:pressed('ArrowRight')-pressed('ArrowLeft'))+padAim(pad?.rx||0);
 const dy=(duo?0:pressed('ArrowDown')-pressed('ArrowUp'))+padAim(pad?.ry||0);
 const speed=lookSpeed*(crewLead(d.q).aim?.64:1);
 const eye=d.view.eye;
 crewPan(eye,dx*dt*2.971*speed,dy*dt*1.89*speed);
 return {x:clamp(local.x+padX,-1,1),y:clamp(local.y+padY,-1,1),
    tap:c.tap,held:local.held|held,yaw:eye.yaw,pitch:eye.pitch,padX,padY,padHeld:held};
}
function crewReadRight(d){
 const c=crewRightHandle(d),pad=d.dual?.frames[1],eye=d.view.eye;
 const local=crewDevice(c),padX=pad?.sx||0,padY=pad?.sy||0,padHeld=pad?crewPadMask(pad.held):0;
 return {x:clamp(local.x+padX,-1,1),y:clamp(local.y+padY,-1,1),
    held:local.held|padHeld,tap:c.tap,yaw:eye.yaw,pitch:eye.pitch,padX,padY,padHeld};
}
function crewReleaseStick(){
 const el=$('crMove');
 el.classList.remove('crUsing');
 el.style.left='';el.style.top='';
 el.firstElementChild.firstElementChild.style.removeProperty('transform');
}
function crewStickMove(d,e){
 const c=d.controls,s=c.stick;
 const x=(e.clientX-s.x)/s.radius,y=(e.clientY-s.y)/s.radius;
 const v=Math.max(.01,Math.hypot(x,y)),u=Math.max(0,Math.min(1,(v-.08)/.92))/v;
 c.px=x*u;c.py=-y*u;crewInputStamp(c,0,e.timeStamp);
 $('crMove').firstElementChild.firstElementChild.style.transform=`translate(${c.px*36}px,${-c.py*36}px)`;
}
function crewPointerDown(e){
 const d=companyDesk;
 if(!d||d.part!=='play'||mode!=='company')return;
 if(e.target.closest('#crHelp,#crPause,#crMap'))return;
 const c=d.controls,id=e.pointerId,hit=e.target.closest('[data-move]');
 const mouse=e.pointerType==='mouse';
 const zone=$('crArea');
 if(d.entrance)d.entrance.skip=true;
 if(d.crane&&d.q.alba?.mode==='lift'){
    if(!mouse||e.button===0)crewInputStamp(c,CREW_KEY.cut,e.timeStamp);
    e.preventDefault();return;
 }
 const visit=d.q?.pleat?.active;
 if(visit&&!hit&&(visit.mode!=='play'&&visit.mode!=='ribbon'||visit.i===0&&visit.mode==='play')){
    crewInputStamp(c,visit.mode==='play'?CREW_KEY.jump:CREW_KEY.use,e.timeStamp);
    e.preventDefault();return;
 }
 if(d.q?.pleat?.arrival&&!hit){crewInputStamp(c,CREW_KEY.use,e.timeStamp);e.preventDefault();return;}
 e.preventDefault();
 if(hit){
    const key=hit.dataset.move,bit=CREW_KEY[key];
    const player=crewPointerHandle(d,hit);
    player.fingers.set(id,{bit,el:hit});crewInputStamp(player,bit,e.timeStamp);hit.classList.add('crHeld');
 }else if(!mouse&&e.clientX<innerWidth*.436&&c.stick===null){
    const s=c.stick={id,x:e.clientX,y:e.clientY,radius:Math.min(62,innerHeight*.142)};
    const knob=$('crMove');
    knob.classList.add('crUsing');
    knob.style.left=s.x+'px';knob.style.top=s.y+'px';
    crewStickMove(d,e);
 }else{
    if(!mouse&&!touchUI&&!padUI){setTouch(true);crewControlStyle();}
    if(mouse&&!e.altKey){
       const bit=e.button===0?CREW_KEY.cut:e.button===2?CREW_KEY.heavy:0;
       c.mouse|=bit;crewInputStamp(c,bit,e.timeStamp);
    }
    if(!c.look)c.look={id,x:e.clientX,y:e.clientY};
 }
 try{zone.setPointerCapture(id);}catch{}
}
function crewPointerMove(e){
 const d=companyDesk;if(!d||d.part!=='play')return;
 const c=d.controls,s=c.look;
 if(c.stick?.id===e.pointerId){crewStickMove(d,e);return;}
 if(c.lock||s?.id===e.pointerId){
    const x=c.lock?e.movementX:e.clientX-s.x,y=c.lock?e.movementY:e.clientY-s.y;
    if(s){s.x=e.clientX;s.y=e.clientY;}
    const scale=(e.pointerType==='mouse'?c.lock?.0027:.0051:.0066)*lookSpeed*(crewLead(d.q).aim?.617:1);
    if(Math.abs(x)+Math.abs(y)<487)crewPan(d.view.eye,x*scale,y*scale);
 }
}
function crewPointerHandle(d,button){
 return d.q?.thread?.person&&button.dataset.peer==='1'?crewRightHandle(d):d.controls;
}
function crewPointerEnd(e){
 const first=companyDesk?.controls;if(!first)return;
 const k=e.pointerId;
 const c=first.partner?.fingers.has(k)?first.partner:first;
 const ends=c.stick?.id===k||c.fingers.has(k)||e.pointerType==='mouse'&&c.mouse;
 if(c.stick?.id===k){c.px=c.py=0;c.stick=null;crewReleaseStick();}
 if(c.look?.id===k)c.look=null;
 if(e.pointerType==='mouse')c.mouse=0;
 if(c.fingers.has(k)){c.fingers.get(k).el?.classList.remove('crHeld');c.fingers.delete(k);}
 if(ends)crewInputStamp(c,0,e.timeStamp);
}
$('crArea').addEventListener('pointerdown',crewPointerDown);
$('crArea').addEventListener('pointermove',crewPointerMove);
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('crArea').addEventListener(type,crewPointerEnd);
$('crArea').addEventListener('contextmenu',e=>e.preventDefault());
$('crArea').addEventListener('wheel',e=>{
 if(companyDesk?.part!=='play')return;
 e.preventDefault();
 const eye=companyDesk.view.eye;
 eye.zoom=clamp(eye.zoom*(1+.076*Math.sign(e.deltaY)),.653,1.733);
},{passive:false});
$('crArea').addEventListener('click',e=>{
 if(e.detail||e.pointerType)return;
 const hit=e.target.closest('[data-move]'),name=hit?.dataset.move;
 if(name&&companyDesk?.part==='play')crewInputStamp(crewPointerHandle(companyDesk,hit),CREW_KEY[name],e.timeStamp);
});
