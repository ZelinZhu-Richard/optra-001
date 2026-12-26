function yesterdayClear(d){
 d.held.clear();d.pointers.clear();
 d.stick=d.drag=null;d.jump=d.hop=d.reversing=d.rewindHeld=false;d.go=false;
 $('dyThumb').querySelector('b').style.transform='';
 $('dyWind').classList.remove('dyOn');
}
function yesterdayControl(d){
 const q=d.r.q;
 const k=key=>+d.held.has(key);
 const ax=k('ArrowRight')-k('ArrowLeft'),az=k('ArrowDown')-k('ArrowUp');
 const f=padUI?controller.frame:null;
 let x=k('KeyD')-k('KeyA'),z=k('KeyS')-k('KeyW');
 if(f){
    const dx=+(!!(f.held&PAD.right))-+(!!(f.held&PAD.left));
    const dz=+(!!(f.held&PAD.down))-+(!!(f.held&PAD.up));
    x=dx||f.x||x;z=dz||-f.y||z;
 }
 const go=d.go;d.go=false;
 const slow=d.held.has('ShiftLeft')||d.held.has('ShiftRight')||f&&f.held&PAD.rt;
 const speed=slow?.419:1;
 return {x:d.stick?.x||speed*(x||(!q.duo&&ax)||0),z:d.stick?.z||speed*(z||(!q.duo&&az)||0),
    hx:q.duo?ax*speed:0,hz:q.duo?az*speed:0,go,wind:!!(k('KeyQ')||d.rewindHeld||f&&f.held&(PAD.lt|PAD.lb))};
}
function yesterdayRoll(d){
 if(!d.watch)return;
 if(d.r.q.tick>=d.r.end)yesterdaySeek(d.r,0);
 d.lock=!d.lock;d.dirty=true;pace.mode='';
 if(d.lock)silenceWeather();
}
function yesterdayOrbit(d,x,y,z=0){
 if(!d.cursor)return;
 const c=d.cursor;c.spin+=x;
 c.tilt=clamp(c.tilt+y,-1.034,.623);c.zoom=clamp(c.zoom*Math.exp(z),.107,1.613);
 d.dirty=true;
}
function yesterdayFollow(d){
 if(!d?.cursor)return;
 const c=d.cursor;c.follow=!c.follow;d.dirty=true;
 if(c.follow&&c.zoom>.77){c.zoom=.459;c.tilt=-.384;}
 else if(!c.follow&&c.zoom<.7){c.zoom=1;c.tilt=0;}
 setText('dyFollow',c.follow?'Wide':'Follow');
}
function yesterdayKey(e){
 const d=yesterdayDesk,k=e.code;
 if(!d||e.altKey)return;
 if(k==='Escape'){e.preventDefault();if(!e.repeat)yesterdayBack(d);return;}
 if(yesterdayMenu(d)){
    if((k==='KeyP'||k==='KeyM')&&d.part==='pause'){if(!e.repeat)yesterdayResume(d);e.preventDefault();}
    if(k==='Enter'&&!e.target.closest('button')){if(!e.repeat)$('dyChoices').querySelector('button:enabled')?.click();e.preventDefault();}
    return;
 }
 if(d.part==='study'){
    if(k==='KeyV'||k==='KeyM'){if(!e.repeat)yesterdayEndStudy(d);}
    else if(k==='KeyF'){if(!e.repeat)yesterdayEndStudy(d,true);}
    else if(k==='KeyJ'){if(!e.repeat)yesterdayPrint(d);}
    else if(k==='KeyC'){if(!e.repeat)yesterdayFollow(d);}
    else if(k==='KeyW'||k==='KeyS')yesterdayOrbit(d,0,k==='KeyW'?.056:-.056);
    else if(k==='KeyA'||k==='KeyD')yesterdayOrbit(d,k==='KeyA'?.068:-.068,0);
    else if(k==='Minus'||k==='Equal')yesterdayOrbit(d,0,0,k==='Minus'?.058:-.058);
    else if(k==='ArrowLeft'||k==='ArrowRight')yesterdayJumpTo(d,d.r.q.tick+(k==='ArrowLeft'?-1:1)*(e.shiftKey?30:1));
    else return;
    e.preventDefault();return;
 }
 if(d.part==='closing'||d.turn||d.open<3.65){
    if(k==='Enter'||k==='Space'){e.preventDefault();if(!e.repeat)yesterdaySkip(d);return;}
    if(d.part==='closing')return;
 }
 const once=!e.repeat;
 if(d.turn&&k==='KeyV')yesterdaySkip(d);
 if(k==='KeyP'||k==='KeyM'){if(once)pauseYesterday();}
 else if(k==='KeyV'){if(once)yesterdayBeginStudy(d);}
 else if(k==='KeyH'){if(once){d.help=!d.help;d.dirty=true;}}
 else if(k==='KeyG'){if(once){d.forecast=!d.forecast;d.dirty=true;}}
 else if(d.watch){
    if(k==='Space'){if(once)yesterdayRoll(d);}
    else if(k==='KeyF'){if(once)yesterdayTake(d);}
    else if(k==='ArrowRight'||k==='ArrowLeft')yesterdayJumpTo(d,d.r.q.tick+(k==='ArrowLeft'?-60:60));
    else return;
 }else if(k==='KeyR'){if(once)yesterdayRecast(d,'copy');}
 else if(k==='Backspace'){if(once)yesterdayRecast(d,'undo');}
 else if(k==='KeyT'){if(once)yesterdayRecast(d,'retry');}
 else if(k==='Space'){if(once)d.jump=true;}
 else if(k==='Enter'&&d.r.q.duo){if(once)d.hop=true;}
 else if(k==='Enter'||k==='KeyF'){if(once)d.go=true;}
 else if(k==='KeyQ'||KEY[k])d.held.add(k);
 else return;
 e.preventDefault();
}
function yesterdayPad(d,f,dt){
 if(!d)return;
 const {tap,held}=f;
 if(d.part==='study'){
    if(tap&(PAD.b|PAD.view|PAD.menu)){yesterdayEndStudy(d);return;}
    if(tap&PAD.a){yesterdayEndStudy(d,true);return;}
    if(tap&PAD.x)yesterdayPrint(d);
    if(tap&PAD.y)yesterdayFollow(d);
    if(f.x||f.y||held&(PAD.lt|PAD.rt))yesterdayOrbit(d,-f.x*1.78*dt,f.y*1.38*dt,
       (+(!!(held&PAD.lt))-+(!!(held&PAD.rt)))*dt);
    if(held&(PAD.left|PAD.right))yesterdayJumpTo(d,d.r.q.tick+(held&PAD.left?-1:1)*Math.ceil(177*dt));
    return;
 }
 if(d.part==='closing'||d.turn||d.open<3.65){
    if(tap&(PAD.a|PAD.b)){yesterdaySkip(d);return;}
    if(d.part==='closing')return;
 }
 if(tap&(PAD.b|PAD.menu)){pauseYesterday();return;}
 if(tap&PAD.view){if(d.turn)yesterdaySkip(d);yesterdayBeginStudy(d);return;}
 if(d.watch){
    if(tap&PAD.a)yesterdayRoll(d);
    if(tap&PAD.x)yesterdayTake(d);
    if(tap&(PAD.right|PAD.left))yesterdayJumpTo(d,d.r.q.tick+(tap&PAD.left?-60:60));
    return;
 }
 if(tap&PAD.ls)d.go=true;
 if(tap&PAD.a)d.jump=true;
 if(tap&PAD.x)yesterdayRecast(d,'copy');
 if(tap&PAD.y)yesterdayRecast(d,'retry');
 if(tap&PAD.rb)yesterdayRecast(d,'undo');
}
function yesterdayStick(e){
 const d=yesterdayDesk,s=d?.stick;
 if(!s||s.id!==e.pointerId)return;
 e.preventDefault();
 const a=$('dyThumb').getBoundingClientRect();
 const x=e.clientX-a.x-a.width/2,z=e.clientY-a.y-a.height/2;
 const r=Math.hypot(x,z),f=Math.max(r,a.width*.283);
 s.x=r<7?0:x/f;s.z=r<7?0:z/f;
 if(Math.abs(s.x)<.234)s.x=0;if(Math.abs(s.z)<.234)s.z=0;
 $('dyThumb').querySelector('b').style.transform=`translate(${s.x*33}px,${s.z*33}px)`;
}
$('dyThumb').onpointerdown=e=>{
 const d=yesterdayDesk;if(!d||d.stick)return;
 d.stick={id:e.pointerId,x:0,z:0};e.currentTarget.setPointerCapture(e.pointerId);yesterdayStick(e);
};
$('dyThumb').onpointermove=yesterdayStick;
$('dyThumb').onlostpointercapture=e=>{
 const d=yesterdayDesk;if(d?.stick?.id!==e.pointerId)return;
 d.stick=null;$('dyThumb').querySelector('b').style.transform='';
};
$('dyWind').onpointerdown=e=>{
 const d=yesterdayDesk;if(!d)return;
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);d.rewindHeld=true;
};
$('dyWind').onlostpointercapture=()=>{if(yesterdayDesk)yesterdayDesk.rewindHeld=false;};
$('dyWind').onclick=e=>{
 const d=yesterdayDesk;
 if(!d||e.detail!==0)return;
 yesterdayJumpTo(d,d.r.q.tick-120);d.wait=true;yesterdayKeep(d);
};
$('dySkip').onpointerdown=e=>{
 const d=yesterdayDesk;if(!d)return;
 e.preventDefault();d.jump=true;
};
$('dySkip').onclick=e=>{if(!e.detail&&yesterdayDesk)yesterdayDesk.jump=true;};
$('dyStart').onclick=()=>{if(yesterdayDesk)yesterdayDesk.go=true;};
$('dyFollow').onclick=()=>yesterdayFollow(yesterdayDesk);
$('dyPause').onclick=pauseYesterday;
$('dyCopy').onclick=()=>yesterdayRecast(yesterdayDesk,'copy');
$('dyUndo').onclick=()=>yesterdayRecast(yesterdayDesk,'undo');
$('dyAgain').onclick=()=>yesterdayRecast(yesterdayDesk,'retry');
$('dyOpen').onclick=()=>yesterdaySkip(yesterdayDesk);
$('dyRoll').onclick=()=>yesterdayRoll(yesterdayDesk);
$('dyTake').onclick=()=>yesterdayTake(yesterdayDesk);
$('dyCancel').onclick=()=>yesterdayEndStudy(yesterdayDesk);
$('dyBranch').onclick=()=>yesterdayEndStudy(yesterdayDesk,true);
$('dySeek').oninput=$('dyScrub').oninput=e=>yesterdayJumpTo(yesterdayDesk,+e.target.value);
$('dySnap').onclick=()=>yesterdayPrint(yesterdayDesk);
$('yesterday').addEventListener('pointerdown',e=>{
 const d=yesterdayDesk;
 if(d?.part!=='study'||e.target.closest('button,input,#dyStudy'))return;
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
 d.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
$('yesterday').addEventListener('pointermove',e=>{
 const d=yesterdayDesk,v=d?.pointers.get(e.pointerId);
 if(!v||!d.cursor)return;
 const x=e.clientX,y=e.clientY;
 if(d.pointers.size>1){
    const b=[...d.pointers.values()].find(k=>k!==v);
    yesterdayOrbit(d,0,0,Math.log(Math.max(11,Math.hypot(v.x-b.x,v.y-b.y))/Math.max(11,Math.hypot(x-b.x,y-b.y))));
 }else yesterdayOrbit(d,(v.x-x)*.0069,(y-v.y)*.0059);
 v.x=x;v.y=y;
});
$('yesterday').addEventListener('lostpointercapture',e=>yesterdayDesk?.pointers.delete(e.pointerId));
$('yesterday').addEventListener('wheel',e=>{
 if(!yesterdayDesk?.cursor)return;
 yesterdayOrbit(yesterdayDesk,0,0,Math.sign(e.deltaY)*.092);e.preventDefault();
},{passive:false});
