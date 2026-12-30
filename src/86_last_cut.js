/* A detachable view of a won duel. Keep the original result, scroll,
   clock and tape intact, including on the way back to a practice flight. */
function lastCutOpen(){
 if(mode!=='duelResult'||duel?.edit||!lastCutAvailable(duel)||noPicture)return;
 const q=duel.edit=lastCutBook(duel.tape,CALM);
 q.epoch=duel.endLight??liveT-duel.d.time;
 q.points=new Map();
 q.name=duel.d.card.name;
 q.scroll=$('duelPanel').scrollTop;
 q.photo={x:.5,y:.5,z:1,mode:0,focus:4,s:null,plate:null,job:null};
 q.expose=()=>lastCutPreview(q);
 duel.reel='last';
 switchTo('duelReel');show('duelReel',false);show('lastTable',true);
 $('lastHead').lastElementChild.textContent=q.name;
 $('lastHead').firstElementChild.textContent=duel.mail?'Challenge':'Last cut';
 $('lastTable').classList.toggle('challenge',!!duel.mail);
 $('lastBack').title=duel.mail?'Return to the game menu · Esc':'Return to the result · Esc';
 if(duel.mail)quillPortrait(q);
 $('lastTime').max=q.hero;
 lastCutFrame(q,0);
 $(duel.mail?'lastPost':'lastPlay').focus({preventScroll:true});
}
function lastCutHold(q){
 if(q.playing){q.playing=false;q.dirty=true;}
 q.points.clear();hillQuiet();
}
function lastCutLost(q){
 lastCutHold(q);q.photo.job=null;
 sunPrintDispose(q.photo);q.size=null;
}
function lastCutClose(){
 const q=duel?.edit;
 if(!q)return;
 if(q.photo.job){
    lastCutCancel(q);return;
 }
 lastCutLost(q);
 show('lastTable',false);
 duel.edit=null;duel.reel='';
 if(duel.mail){quillLeave();return;}
 fightingTuck.arc.clear();inkLayer.at=-1;
 switchTo('duelResult');drawCourt(duel.poster,0);
 $('duelPanel').scrollTop=q.scroll;
 $('lastCut').focus({preventScroll:true});
}
function lastCutToggle(q){
 if(q.photo.job)return;
 if(q.playing){lastCutHold(q);return;}
 if(q.fromPrint){
    // A tight portrait can hide the attacking wing a few beats earlier.
    // Show the whole exchange on first play. Photo recovers the exact crop.
    q.subject=q.angle=q.rise=0;q.zoom=1;
 }
 if(q.at===q.hero||q.fromPrint){q.fromPrint=false;lastCutSeek(q,0);}
 q.playing=true;q.dirty=true;
}
function lastCutStep(q,i){
 if(q.photo.job)return;
 lastCutHold(q);q.fromPrint=false;lastCutSeek(q,i);
}
function lastCutHero(q){
 if(q.photo.job)return;
 const pose=q.heroPose??=lastCutFind(q);
 q.portrait??=lastCutPortrait(q);
 const {subject,angle,rise,zoom}=q;
 q.beforePose??={subject,angle,rise,zoom};
 q.subject=1;q.angle=pose.turn-q.portrait.turn;q.rise=pose.tilt-q.portrait.tilt;q.zoom=1;
 lastCutStep(q,pose.at);
}
function lastCutEnd(q){
 if(q.photo.job)return;
 if(q.beforePose){Object.assign(q,q.beforePose);q.beforePose=null;}
 lastCutStep(q,q.hero);
}
function lastCutResize(q){
 const p=q.photo;
 q.points.clear();p.job=null;sunPrintDry(p);
 if(!p.s&&!p.plain){
    closeDaybreak();
    try{p.s=sunPrintStudio();}catch{}
    p.plain=!p.s;
 }
 p.box=sunPrintFrame(camera.aspect,TOUCHY||Q.small||p.hd,renderer.capabilities.maxTextureSize);
 const edge=$('lastBorder');
 edge.style.width=p.box.w*100+'%';edge.style.height=p.box.h*100+'%';
 q.dirty=true;
}
function lastCutMeter(q){
 const frame=q.tape[q.at],end=q.tape[q.hero],before=end.real-frame.real;
 const play=$('lastPlay'),seek=$('lastTime');
 if(q.state!==q.playing){
    q.state=q.playing;
    play.querySelector('use').setAttribute('href',q.playing?'#iHold':'#iPlay');
    play.setAttribute('aria-label',q.playing?'Pause':'Play');
 }
 seek.value=q.at;seek.style.setProperty('--at',100*q.at/q.hero+'%');
 seek.setAttribute('aria-valuetext',before?before.toFixed(2)+' seconds before victory':'Final hit');
 setText('lastRead',(before?'−':'')+before.toFixed(2)+' s');
 const pose=q.at===q.hero,hit=$('lastHit');
 if(pose!==q.showingPose){
    q.showingPose=pose;
    hit.lastElementChild.textContent=pose?'Hero pose':'Final hit';
    hit.querySelector('use').setAttribute('href',pose?'#iCompany':'#iSkip');
    hit.setAttribute('aria-label',hit.lastElementChild.textContent);
    hit.title=pose?'Find a portrait in this swing · H':'Final hit · End';
 }
 const button=$('lastShot'),name=['Both','Tuck',q.name][q.subject];
 button.lastElementChild.textContent=name;
 button.setAttribute('aria-label','Subject · '+name+'. Change subject');
 const busy=!!q.photo.job;
 $('lastStatus').setAttribute('aria-live',busy?'off':'polite');
 show('lastRail',!busy);show('lastSave',!busy);quillLabels(q,busy);
 $('lastBack').lastElementChild.textContent=busy?'Cancel':'Back';
 if(busy)return;
 const guide=padUI?'Left stick to seek · Right to orbit · LB / RB zoom':touchUI?
    'Drag to orbit · Pinch to zoom':'Drag to orbit · Scroll to zoom';
 const target=duel.mail&&'Beat '+quillSeconds(duel.mail.length)+' · '+
    (padUI?'Select Take over':touchUI?'Tap Take over':'Press T to take over');
 setText('lastStatus',q.note||target||(q.playable?'Includes duel controls · Drop the PNG on the title to play':guide));
}
function lastCutFrame(q,dt){
 const p=q.photo;
 if(noPicture)return;
 const size=canvas.width+'x'+canvas.height+'@'+camera.aspect;
 if(q.size!==size){q.size=size;lastCutResize(q);}
 if(!p.job&&(q.pad!==padUI||q.touch!==touchUI)){
    q.pad=padUI;q.touch=touchUI;
    if(!q.dirty)lastCutMeter(q);
 }
 const from=q.tape[q.at].next;
 lastCutRun(q,Math.min(dt,.1));
 if(q.dirty){
    q.dirty=false;
    p.mode=p.s&&q.subject?1:0;
    const d=q.tape[q.at];
    if(d.next>from)hillVoices(()=>{
       for(const e of d.events)if(e.id>from)markSound(d,e);
    });
    lastCutDraw(q);lastCutMeter(q);
    q.note='';
 }else if(p.job)lastCutDevelop(q);
 else if(!q.playing&&p.s&&p.plate&&p.plate.count<p.plate.total){
    try{sunPrintRay(p);}catch{lastCutPlain(q);}
 }
}
function lastCutPlain(q){
 sunPrintDispose(q.photo);q.photo.plain=true;q.photo.mode=0;
 q.dirty=true;
}
function lastCutPreview(q){
 const p=q.photo;
 if(!p.s||p.job||q.playing&&!daybreakLevel(Q,canvas.width,canvas.height,'photo'))return false;
 try{sunPrintProject(p);sunPrintRay(p);return true;}
 catch{lastCutPlain(q);return false;}
}
function lastCutPhoto(q,deliver=offerStill){
 if(!q||q.photo.job||noPicture)return;
 // Flush any input that arrived between the last paint and the shutter.
 lastCutHold(q);lastCutFrame(q,0);
 const p=q.photo,{width,height}=p.box;
 sunPrintDry(p);
 p.job={deliver,width,height,hd:Math.max(width,height)<3840,mail:q.playable};
 lastCutMeter(q);setText('lastStatus','Opening shutter…');
 $('lastBack').focus({preventScroll:true});
}
function lastCutCancel(q){
 q.photo.job=null;sunPrintDry(q.photo);
 q.dirty=true;lastCutMeter(q);
 $('lastSave').focus({preventScroll:true});
}
function lastCutFail(q){
 const p=q.photo,hd=p.job.hd;
 lastCutCancel(q);
 if(!hd){p.hd=true;q.size=null;q.note='Try Save HD.';}
 else if(p.s){lastCutPlain(q);q.note='Try again with the clear lens.';}
 else q.note='Couldn’t save this frame. Try another moment.';
}
// The output has its own aspect. Show the developing photograph in
// its actual rectangle, without stretching the image on a wide phone.
function lastCutProof(p){
 if(!p.s)return;
 const old=renderer.getViewport(new THREE.Vector4());
 const w=canvas.width/renderer.getPixelRatio(),h=canvas.height/renderer.getPixelRatio();
 const x=w*p.box.w,y=h*p.box.h;
 try{
    renderer.setViewport((w-x)*.5,(h-y)*.5,x,y);
    displayNegative(p.s,p.plate);
 }finally{renderer.setViewport(old);}
}
function lastCutDevelop(q){
 const p=q.photo,job=p.job;
 if(job.encoding)return;
 const here=()=>!noPicture&&duel?.edit===q&&p.job===job;
 try{
    if(!p.plate)sunPrintProject(p);
    sunPrintRay(p);lastCutProof(p);
    const {count,total,width,height}=p.plate;
    if(count<total){
       setText('lastStatus','Exposure '+count+' of '+total+' · '+width+' × '+height);return;
    }
    job.encoding=true;
    setText('lastStatus','Developing '+width+' × '+height+'…');
    const page=sunPrintDevelop(p);
    sunPrintDry(p);
    page.toBlob(file=>{
       if(!here())return;
       try{
          if(!file)throw Error('No photograph');
          if(job.mail){
             quillPrint(q,job,file,here).then(()=>{
                if(here())lastCutCancel(q);
             },()=>{
                if(!here())return;
                q.playable=false;q.note='Duel unavailable. Save a plain photo instead.';
                lastCutCancel(q);
             });
             return;
          }
          job.deliver(file,'Deckle-'+q.name+'-'+q.at+'.png','Tuck and '+q.name+' · Last cut');
          if(here())lastCutCancel(q);
       }catch{if(here())lastCutFail(q);}
    },'image/png');
 }catch{if(here())lastCutFail(q);}
}
function lastCutNav(dir){
 const list=[...$('lastTable').querySelectorAll('button,input')].filter(b=>b.getClientRects().length);
 if(!list.length)return;
 const from=list.indexOf(document.activeElement);
 const i=from<0?0:typeof dir==='number'?(from+dir+list.length)%list.length:
    padTarget(list.map(b=>b.getBoundingClientRect()),from,dir);
 list[i].focus({preventScroll:true});
}
function lastCutKey(q,e){
 const k=e.code;
 if(e.metaKey||e.ctrlKey||e.altKey||$('imageView').open)return;
 if(k==='Tab')lastCutNav(e.shiftKey?-1:1);
 else if(k==='Escape'){if(!e.repeat)lastCutClose();}
 else if(q.photo.job)return;
 else if(k==='Space'&&!e.target.matches('button')||k==='KeyK'){
    if(!e.repeat)lastCutToggle(q);
 }else if(k==='KeyP'){if(!e.repeat)lastCutPhoto(q);}
 else if(k==='KeyT'){if(!e.repeat)quillToggle();}
 else if(k==='KeyF'&&duel.mail){if(!e.repeat)quillPortrait(q);}
 else if(k==='KeyC'||k==='KeyR'){if(!e.repeat)$(k==='KeyC'?'lastShot':'lastReset').click();}
 else if(k==='Home')lastCutStep(q,0);
 else if(k==='End')lastCutEnd(q);
 else if(k==='KeyH'){if(!e.repeat)lastCutHero(q);}
 else if(['ArrowLeft','ArrowRight','Comma','Period'].includes(k)){
    lastCutStep(q,q.at+(k==='ArrowLeft'||k==='Comma'?-1:1)*(e.shiftKey?15:1));
 }else if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(k)){
    lastCutTurn(q,0,0,k==='Equal'||k==='NumpadAdd'?1.1:1/1.1);
 }else if(['KeyA','KeyD','KeyS','KeyW'].includes(k)){
    const step=e.shiftKey?.03:.1;
    lastCutTurn(q,((k==='KeyD')-(k==='KeyA'))*step,((k==='KeyW')-(k==='KeyS'))*step,1);
 }else return;
 e.preventDefault();
}
function lastCutPad(q,f,dt){
 if($('imageView').open){if(f.tap&(PAD.b|PAD.a))$('imageView').close();return;}
 if(f.tap&(PAD.b|PAD.menu)||q.photo.job&&f.tap&PAD.a){lastCutClose();return;}
 if(q.photo.job)return;
 if(f.tap&PAD.x){lastCutToggle(q);return;}
 if(f.tap&PAD.y){lastCutEnd(q);return;}
 const b=document.activeElement;
 if(f.tap&PAD.a){
    if($('lastTable').contains(b)&&b.matches('button'))b.click();
    else lastCutToggle(q);
    return;
 }
 if(Math.abs(f.sx)>.12){
    q.advance=(q.advance||0)+Math.sign(f.sx)*f.sx*f.sx*109*Math.min(.08,dt);
    const ticks=Math.trunc(q.advance);
    if(ticks){lastCutStep(q,q.at+ticks);q.advance-=ticks;}
 }else{
    q.advance=0;
    if(f.nav)lastCutNav(f.nav);
 }
 const z=f.tap&PAD.rb?1.17:f.tap&PAD.lb?1/1.17:1;
 const speed=2.26*Math.min(.08,dt);
 if(z!==1||f.rx||f.ry)lastCutTurn(q,(f.rx||0)*speed,(f.ry||0)*speed,z);
}
function lastCutPoint(e){
 const q=duel?.edit;
 if(!q||q.photo.job)return;
 const floor=$('lastGround'),id=e.pointerId,v=q.points.get(id);
 if(e.type==='wheel'){
    if(e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    lastCutTurn(q,0,0,Math.exp(-clamp(e.deltaY*(e.deltaMode?.028:.0014),-.205,.205)));
    return;
 }
 const x=e.clientX,y=e.clientY;
 if(e.type==='pointerdown'){
    if(e.button!==0||q.points.size>=2)return;
    floor.setPointerCapture(id);
    for(const other of q.points.values())other.drag=true;
    q.points.set(id,{x,y,drag:q.points.size>0});
 }else if(!v)return;
 else if(e.type!=='pointermove'){
    q.points.delete(id);
    if(e.type==='pointerup'&&!v.drag)lastCutToggle(q);
 }else{
    if(!v.drag&&Math.hypot(x-v.x,y-v.y)<5)return;
    v.drag=true;
    const scale=3.76/Math.max(260,Math.min(floor.clientWidth,floor.clientHeight));
    if(q.points.size===1)lastCutTurn(q,(v.x-x)*scale,(y-v.y)*scale,1);
    else for(const other of q.points.values())if(other!==v){
       const dist=(u,t)=>Math.max(12,Math.hypot(u-other.x,t-other.y));
       lastCutTurn(q,0,0,dist(x,y)/dist(v.x,v.y));
    }
    v.x=x;v.y=y;
 }
}
$('lastCut').onclick=lastCutOpen;
$('lastPlay').onclick=()=>lastCutToggle(duel.edit);
$('lastTime').oninput=e=>lastCutStep(duel.edit,+e.target.value);
$('lastHit').onclick=()=>{
 const q=duel.edit;
 if(q.at===q.hero)lastCutHero(q);
 else lastCutEnd(q);
};
$('lastShot').onclick=()=>{
 const q=duel.edit;
 q.beforePose=null;q.subject=(q.subject+1)%3;q.angle=q.rise=0;q.zoom=1;q.dirty=true;
};
$('lastReset').onclick=()=>{
 const q=duel.edit;
 q.beforePose=null;q.angle=q.rise=q.subject=0;q.zoom=1;q.dirty=true;
};
$('lastSave').onclick=()=>lastCutPhoto(duel.edit);
$('lastBack').onclick=lastCutClose;
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel'])
 $('lastGround').addEventListener(type,lastCutPoint,{passive:false});
