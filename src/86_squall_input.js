/* Both touch and mouse drags use the ray through the actual rendered
   pixel, undoing the camera's roll before applying the common stick. */
function steerStorm(s){
 const has=(a,b)=>Number(s.held.has(a)||s.held.has(b));
 const pad=controller.frame;
 const h={x:has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+pad.x,
    y:has('KeyW','ArrowUp')-has('KeyS','ArrowDown')+pad.y,
    roll:s.edge,star:s.boost,fire:!!(touchUI||s.held.has('KeyJ')||s.shots.size||pad.held&PAD.rt)};
 if(s.axis&&stormScene?.view&&Math.abs(h.x)+Math.abs(h.y)<.086){
    const point=squallBasis(stormScene.view,camera.aspect).ray(s.axis.x,s.axis.y);
    if(point){h.tx=clamp(point.x,-STORM_X,STORM_X);h.ty=clamp(point.y,-STORM_Y,STORM_Y);}
 }
 return h;
}
function stormBindings(s){
 if(!s)return;
 emptyJet(s);
 if(!s.part)return;
 if(s.part==='chase')rayControls(s);
 else if(!$('rayPaper').hidden){
    const last=document.activeElement;
    const identity=last.dataset?.ray,level=last.dataset?.stormlevel;
    rayPaper(s,false);
    let node;
    if(identity)node=$('rayMenu').querySelector('[data-ray="'+identity+'"]');
    if(level!=null)node=$('rayMenu').querySelector('[data-stormlevel="'+level+'"]');
    if(node)node.focus({preventScroll:true});
 }
}
function stormKey(e){
 const s=squallRun,k=e.code;
 if(!s)return;
 if(k==='Escape'||k==='KeyP'&&['chase','pause','review'].includes(s.part)){
    e.preventDefault();
    if(!e.repeat&&(s.part!=='pause'||performance.now()-pausedAt>138))stormEscape(s);
    return;
 }
 if(s.part==='review'){
    if(e.target.tagName==='BUTTON'&&(k==='Enter'||k==='Space'))return;
    if(!['Space','KeyC','KeyX','ArrowLeft','ArrowRight','KeyR','Home','End'].includes(k))return;
    e.preventDefault();
    if(!e.repeat&&k==='Space')changeReview('play');
    if(!e.repeat&&k==='KeyC')changeReview('angle');
    if(!e.repeat&&k==='KeyX')changeReview('speed');
    if(k==='ArrowLeft'||k==='ArrowRight')changeReview(s.head+(k==='ArrowLeft'?-1:1)*(e.shiftKey?1:30));
    if(k==='Home'||k==='KeyR')changeReview(s.book.start);
    if(k==='End')changeReview(s.book.end);
    return;
 }
 if(s.part==='arrival'||s.part==='free'){
    if(!['Space','Enter','KeyF','KeyJ'].includes(k))return;
    e.preventDefault();if(!e.repeat)skipStorm();return;
 }
 if(k==='KeyT'&&['ready','chase','pause'].includes(s.part)){
    if(!e.repeat)forecastSwitch();
    e.preventDefault();return;
 }
 if(s.part!=='chase'){
    if(k==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat){
       e.preventDefault();$('rayMenu').querySelector('.rayStart')?.click();
    }
    return;
 }
 if(e.target.tagName==='BUTTON'&&k==='Space'&&e.target.matches(':focus-visible'))return;
 if(k==='Space'||k==='KeyK'||k==='KeyJ'||duelWalk[k]){
    e.preventDefault();
    if(!e.repeat){
       if(k==='Space')s.edge=1;
       else if(k==='KeyK')s.boost=1;
       else s.held.add(k);
    }
 }
}
function stormPad(s,f,dt){
 const {tap,x}=f;
 if(!s)return;
 if(tap&(PAD.b|PAD.menu|PAD.view)){stormEscape(s);return;}
 if(s.part==='chase'){
    if(tap&PAD.lt)forecastSwitch();
    if(tap&PAD.x)s.boost=1;
    if(tap&PAD.a)s.edge=1;
 }else if(s.part==='review'){
    if(tap&PAD.a)changeReview('play');
    if(tap&PAD.x)changeReview('angle');
    if(tap&PAD.y)changeReview('speed');
    if(Math.abs(x)>.06)changeReview(s.head+x*dt*120*4.27);
 }else if(tap&PAD.a)skipStorm();
}
function jetPoint(s,e){
 const r=renderer.domElement.getBoundingClientRect();
 s.axis={x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height};
}
function takeBow(e){
 const s=squallRun;if(s?.part!=='chase')return;
 const touch=e.pointerType==='touch';
 if(touch&&!touchUI){setTouch(true);rayControls(s);}
 if(e.button===2){s.boost=1;e.preventDefault();return;}
 if(e.button!==0||s.finger!==null)return;
 e.preventDefault();
 try{renderer.domElement.setPointerCapture(e.pointerId);}catch(_){}
 s.finger=e.pointerId;s.startPin={x:e.clientX,y:e.clientY};
 s.shots.add(e.pointerId);
 if(touch||touchUI)jetPoint(s,e);
}
function moveBow(e){
 const s=squallRun;
 if(s?.part!=='chase'||s.finger!==e.pointerId)return;
 if(s.axis||Math.hypot(e.clientX-s.startPin.x,e.clientY-s.startPin.y)>9)jetPoint(s,e);
}
function dropBow(e){
 const s=squallRun;if(!s)return;
 s.shots.delete(e.pointerId);
 if(s.finger===e.pointerId){s.axis=s.finger=null;}
}
renderer.domElement.addEventListener('pointerdown',takeBow);
renderer.domElement.addEventListener('pointermove',moveBow);
for(const ev of ['pointerup','pointercancel','lostpointercapture']){
 renderer.domElement.addEventListener(ev,dropBow);
}
function fireJet(e){
 const button=e.target.closest('[data-jet]');
 const s=squallRun;
 if(!button||s?.part!=='chase')return;
 if(e.type==='click'&&e.detail)return;
 if(button.dataset.jet==='roll')s.edge=1;
 if(button.dataset.jet==='star')s.boost=1;
 e.preventDefault();
}
$('rayPad').addEventListener('pointerdown',fireJet);
$('rayPad').addEventListener('click',fireJet);
$('raySight').onclick=forecastSwitch;
$('rayPause').onclick=bindStormPause;
$('raySkip').onclick=skipStorm;
$('rayMenu').addEventListener('click',e=>{
 const s=squallRun,b=e.target.closest('button');if(!s||!b)return;
 if(b.dataset.stormlevel!=null){chooseStorm(+b.dataset.stormlevel);return;}
 switch(b.dataset.ray){
    case 'start':launchSquall();break;
    case 'leave':backFromStorm();break;
    case 'list':backFromStorm(true);break;
    case 'retry':launchSquall(true);break;
    case 'resume':resumeStorm();break;
    case 'rewind':unwindStorm();break;
    case 'camera':editMyFlight(s);break;
    case 'review':openStormReview();break;
    case 'sight':forecastSwitch();break;
    case 'calm':
       CALM=!CALM;store.set('deckle-calm',CALM);syncOptions();
       b.textContent=CALM?'Calm camera':'Full motion';s.dirty=true;break;
    case 'mute':toggleAudio();b.textContent=muted?'Sound off':'Sound on';break;
 }
});
