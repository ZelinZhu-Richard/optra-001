/* Minnow has two independent sets of hands. Combining analogue
   controls here lets the guide take the rudder only once it is free. */
const bathHelmKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft',
 'ArrowRight','Space','ShiftLeft','ShiftRight']);
const wetAction={KeyE:'hook',KeyK:'hook',KeyJ:'ping',KeyF:'dash',KeyG:'guide'};
function waterControls(w){
 const {held,shots,stick}=w,f=padUI&&!controller.quiet?controller.frame:null;
 const key=(a,b)=>Number(held.has(a)||held.has(b));
 const thrust=stick?stick.y:f?.y||0,turn=stick?stick.x:f?.x||0;
 let rise=Number(held.has('Space')||held.has('rise')||!!(f?.held&PAD.a));
 rise-=Number(key('ShiftLeft','ShiftRight')||held.has('dive')||!!(f?.held&PAD.lt));
 return {drive:clamp(key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+thrust,-1,1),
    turn:clamp(key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+turn,-1,1),rise,
    guide:!w.d.q.shell&&shots.has('guide'),ping:shots.has('ping'),dash:shots.has('dash'),hook:shots.has('hook')};
}
function diveBack(w){
 if(!w)return;
 if(w.part==='photo'&&w.photo.job){cancelWetPhoto(w);return;}
 switch(w.part){
   case 'ready':surfaceAgain(w);break;
   case 'pause':case 'report':waterContinue(w);break;
   case 'log':case 'story':waterLayer(w,'pause');break;
   case 'photo':case 'chart':waterLayer(w,w.previous==='pause'?'pause':'helm');break;
   default:pauseWater();
 }
}
function rebindDive(w){
 if(!w)return;
 emptyWaterHands(w);waterPanels(w,false);
 if(w.part==='photo')photoHelp();
}
function doWet(w,id){
 const {d}=w,q=d.q;
 switch(id){
   case 'go':diveOff(w);return;
   case 'shore':surfaceAgain(w);return;
   case 'resume':waterContinue(w);return;
   case 'chart':waterChart(w);return;
   case 'log':waterLayer(w,'log');return;
   case 'pause':pauseWater();return;
   case 'back':diveBack(w);return;
   case 'again':
       if(w.cut&&w.part==='pause'){
          w.back='';w.backTime=0;
          playDiveCut(w,w.cut);
       }
       return;
   case 'skip':
       if(w.part==='pause'&&w.cut)waterContinue(w);
       if(w.part==='cut')finishDiveCut(w);
       return;
   case 'replay':playDiveCut(w,'reply');return;
   case 'photo':photoDive(w);return;
   case 'print':saveBathPhoto(w);return;
   case 'lens':changeWetLens(w);return;
   case 'focus':chooseWetFocus(w);return;
   case 'lodge':toLodge(w);return;
   case 'audio':toggleAudio();break;
   case 'withdraw':departTypesetter(d);break;
   case 'leaveRace':stopCourse(d);break;
   case 'recall':returnBell(d);break;
   case 'reef':
       if(returnToReef(d)){
          w.aim=flatDiveAim(q.p);w.fade=.91;w.note='';
          waterLayer(w,'helm');
       }
       break;
   case 'rematch':case 'gentle':
       if(id==='gentle')q.guided=true;
       w.pressSeen=true;
       enterTypesetter(d);waterLayer(w,'helm');break;
   case 'guide':
       if(q.shell)return;
       if(w.part==='chart'){chooseGuide(d);break;}
       // fall through
   case 'ping':case 'hook':case 'dash':
       if(w.part==='helm')w.shots.add(id);
       return;
   default:return;
 }
 if(d.id>w.mark)readDiveEvents(w);
 saveWater(w);
 if(w.paused){
    waterPanels(w,false);
    const button=$('bathText').querySelector('[data-wet="'+id+'"]')||$('bathText').querySelector('button');
    button?.focus({preventScroll:true});
 }
}
function waterKey(e){
 const w=diving,k=e.code;
 if(!w||e.altKey)return;
 if(k==='Tab'||(e.target.closest?.('button')&&(k==='Enter'||k==='Space')))return;
 const at=w.part,ok=k==='Enter'||k==='Space';
 if(at==='photo'&&(k==='KeyF'||k==='KeyJ')){
    e.preventDefault();if(!e.repeat)k==='KeyJ'?changeWetLens(w):chooseWetFocus(w);return;
 }
 if(k==='Escape'||k==='KeyP'){
    e.preventDefault();if(!e.repeat)diveBack(w);return;
 }
 if(k==='KeyM'&&(at==='helm'||at==='pause'||at==='chart')){
    e.preventDefault();
    if(!e.repeat)at==='chart'?diveBack(w):waterChart(w);
    return;
 }
 if(k==='KeyV'&&(at==='helm'||at==='photo')){
    e.preventDefault();
    if(!e.repeat)at==='photo'?diveBack(w):photoDive(w);
    return;
 }
 if(at==='helm'){
    if(bathHelmKeys.has(k)){w.held.add(k);e.preventDefault();}
    if(wetAction[k]){
       e.preventDefault();if(!e.repeat)doWet(w,wetAction[k]);
    }
    return;
 }
 if(at==='chart'&&k==='KeyG'){
    e.preventDefault();if(!e.repeat)doWet(w,'guide');return;
 }
 if(!ok||e.repeat)return;
 if(at==='ready')diveOff(w);
 else if(at==='cut')finishDiveCut(w);
 else if(at==='photo')saveBathPhoto(w);
 else if(w.paused)$('bathText').querySelector('.brassButton')?.click();
 e.preventDefault();
}
function panBelow(w,dx,dy){
 const aim=w.part==='photo'?w.photo:w.aim;
 if(w.part==='photo'?aim.job:w.d.q.shell)return;
 aim.dx=angDiff(aim.dx+dx,0);
 aim.dy=clamp(aim.dy-dy,-1.346,1.246);
 aim.idle=2.07;
}
function zoomBelow(w,times){
 if(w.photo.job)return;
 w.photo.dist=clamp(w.photo.dist*times,3.55,51.8);
}
function divePad(w,f,dt){
 const {tap,held}=f;
 if(w.part==='photo'){
    if(tap&(PAD.menu|PAD.rs|PAD.b)){diveBack(w);return;}
    if(w.photo.job)return;
    if(tap&PAD.a){saveBathPhoto(w);return;}
    if(tap&PAD.x)changeWetLens(w);
    if(tap&PAD.y)chooseWetFocus(w);
    zoomBelow(w,Math.exp(((held&PAD.lt?1:0)-(held&PAD.rt?1:0))*dt*1.84));
 }else{
    if(tap&PAD.menu){pauseWater();return;}
    if(w.part==='cut'){
       if(tap&(PAD.a|PAD.b))finishDiveCut(w);
       return;
    }
    if(w.part!=='helm')return;
    if(tap&PAD.view){waterChart(w);return;}
    if(tap&PAD.rs){photoDive(w);return;}
    if(tap&PAD.x)w.shots.add('ping');
    if(tap&PAD.y)w.shots.add('hook');
    if(tap&PAD.b)w.shots.add('dash');
    if(tap&PAD.rb)w.shots.add('guide');
 }
 if(f.rx||f.ry)panBelow(w,padAim(f.rx)*dt*2.5,padAim(f.ry)*dt*1.9);
}
$('underprint').addEventListener('click',e=>{
 const el=e.target.closest('button'),w=diving;
 if(!el||!w)return;
 const {wet,wetgoal,whisper}=el.dataset;
 if(wet){
    if(e.detail!==0&&el.closest('#bathTouch'))return;
    doWet(w,wet);
 }else if(wetgoal)boardSelect(w,wetgoal);
 else if(whisper!==undefined){
    w.detail=Number(whisper);
    const offset=$('bathText').querySelector('.bathLog').scrollTop;
    waterPanels(w,false);
    $('bathText').querySelector('.bathLog').scrollTop=offset;
    $('bathText').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 }
});
function changeHelm(w,e){
 const s=w.stick;
 if(!s||s.id!==e.pointerId)return;
 const x=(e.clientX-s.cx)/s.r,y=(s.cy-e.clientY)/s.r,l=Math.hypot(x,y);
 const f=sat((l-.09)/.82)/Math.max(.05,l);
 s.x=x*f;s.y=y*f;
 if(w.d.q.guided&&!w.d.q.shell&&s.y>.26&&Math.abs(s.x)<.373)s.x=0;
 $('bathStick').firstElementChild.style.transform='translate('+s.x*s.r+'px,'+-s.y*s.r+'px)';
}
function gripDive(el,id){
 try{el.setPointerCapture(id);}catch(_){/* non-capturing input device */}
}
$('bathTouch').addEventListener('pointerdown',e=>{
 const el=e.target.closest('button,#bathStick'),w=diving;
 if(!el||w?.part!=='helm')return;
 const act=el.dataset.wet;
 if(!act){
    if(w.stick)return;
    const box=el.getBoundingClientRect();
    w.stick={id:e.pointerId,cx:box.x+box.width/2,cy:box.y+box.height/2,r:box.width*.338};
    changeHelm(w,e);
 }else{
    if(act==='rise'||act==='dive')w.held.add(act);else doWet(w,act);
    el.classList.add('pressed');
    w.pointers.set(e.pointerId,el);
 }
 gripDive(el,e.pointerId);e.preventDefault();
});
$('bathStick').addEventListener('pointermove',e=>{if(diving)changeHelm(diving,e);});
function leaveHelm(e){
 const w=diving;
 if(!w)return;
 if(w.stick?.id===e.pointerId){
    w.stick=null;
    $('bathStick').firstElementChild.style.transform='';
 }
 const el=w.pointers.get(e.pointerId);
 if(!el)return;
 w.pointers.delete(e.pointerId);
 if([...w.pointers.values()].includes(el))return;
 w.held.delete(el.dataset.wet);el.classList.remove('pressed');
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('bathTouch').addEventListener(ev,leaveHelm);
{
 const sceneGlass=renderer.domElement;
 sceneGlass.addEventListener('pointerdown',e=>{
    const w=diving;
    if(!w||(w.part!=='helm'&&w.part!=='photo')||w.photo?.job)return;
    if(e.pointerType==='touch'&&!touchUI){setTouch(true);rebindDive(w);}
    if(w.drag){
       if(w.part==='photo'&&!w.drag.two){
          w.drag.two={id:e.pointerId,x:e.clientX,y:e.clientY};w.drag.swept=true;
       }else return;
    }else w.drag={id:e.pointerId,x:e.clientX,y:e.clientY,atX:e.clientX,atY:e.clientY,swept:false,button:e.button};
    gripDive(sceneGlass,e.pointerId);e.preventDefault();
 });
 sceneGlass.addEventListener('pointermove',e=>{
    const w=diving,g=w?.drag;
    if(!g||g.id!==e.pointerId&&g.two?.id!==e.pointerId)return;
    if(g.two){
       const h=g.two,prev=Math.hypot(g.x-h.x,g.y-h.y);
       const a=g.id===e.pointerId?g:h;
       a.x=e.clientX;a.y=e.clientY;
       zoomBelow(w,Math.max(20,prev)/Math.max(20,Math.hypot(g.x-h.x,g.y-h.y)));
    }else{
       if(Math.hypot(g.atX-e.clientX,g.atY-e.clientY)>5)g.swept=true;
       const k=lookSpeed*(e.pointerType==='touch'?.0065:.0049);
       if(g.swept)panBelow(w,(e.clientX-g.x)*k,(e.clientY-g.y)*k);
       g.x=e.clientX;g.y=e.clientY;
    }
 });
 const releaseBelow=e=>{
    const w=diving,g=w?.drag;
    if(!g)return;
    if(g.two?.id===e.pointerId){g.two=null;return;}
    if(g.id!==e.pointerId)return;
    if(w.part==='helm'&&e.type==='pointerup'&&!g.swept)
       w.shots.add(g.button===2?'hook':'ping');
    if(w.part==='photo'&&e.type==='pointerup'&&!g.swept&&!w.photo.job){
       const rect=sceneGlass.getBoundingClientRect();
       chooseWetFocus(w,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
    }
    w.drag=null;
 };
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])sceneGlass.addEventListener(ev,releaseBelow);
 sceneGlass.addEventListener('wheel',e=>{
    if(diving?.part!=='photo')return;
    e.preventDefault();zoomBelow(diving,Math.exp(clamp(e.deltaY,-158,158)*.00175));
 },{passive:false});
}
addEventListener('pagehide',()=>{if(diving)saveWater(diving);});
