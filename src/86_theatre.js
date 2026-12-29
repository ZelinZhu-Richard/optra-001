/* A page on a paused island. Tracking is the only exit that writes
   a destination. Nothing in here can create a pickup or delivery. */
let toyDesk=null;
function toyOpen(i){
 if(mode!=='pause'||openPage!=='mail'||wetLetters||!canUseGifts()||!MAIL[i])return;
 const d=toyDesk={i,view:null,scroll:$('pages').scrollTop,source:i,drag:null};
 switchTo('theatre');startSound();
 toyTurn(d,i);
}
function toyTurn(d,i){
 const old=d.view;
 const view=toyStage(i,MAIL.map(m=>completed(m.id)));
 Object.assign(d,{i,view,age:0,t:0,playing:false,started:false,label:'',drag:null,turn:-.166,
    want:-.166,nod:0,lean:0,dirty:true});
 if(old)toyOffstage(old);
 const m=MAIL[i],inside=inBag(m.id),done=completed(m.id);
 const goal=inside?m:postBoxFor(m.id);
 const address=done?'Delivered':inside?'To the '+m.recipient.toLowerCase():toySites[i];
 $('toyStation').innerHTML=wax(m)+'<b>'+address+(done?'':'  ·  '+spotMeters(goal))+'</b>';
 setText('toyTitle',m.title);
 setText('toyIndex','0'+(i+1)+' / 06');
 $('toyWindow').setAttribute('aria-label',toySites[i]+'. '+m.clue);
 setText('toyTrack',done?'Back to letters':inside?'Track '+m.place+'  →':'Track this letter  →');
 $('toyPlay').focus({preventScroll:true});
 $('toyPanel').scrollTop=0;
 toyFrame(0);sfx('fold');
}
function toyClose(trackNow=false){
 const d=toyDesk;
 if(!d||mode!=='theatre')return;
 const id=MAIL[d.i].id;
 toyDesk=null;toyOffstage(d.view);
 switchTo('pause');draw(0);
 if(trackNow&&!completed(id)&&mapGoal(id)){
    if(trip.focus!==id)track(id);
    resume();
    if(P.state==='ground'&&!P.carry&&!caravan.rider&&!caravan.duty&&!CALM)lookToward(mapGoal(id));
    return;
 }
 AC?.suspend();
 $('pages').scrollTop=d.scroll;
 const button=$('found').querySelector('[data-theatre="'+d.i+'"]');
 if(button){
    button.focus({preventScroll:true});
    if(d.i!==d.source)button.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 refreshPageMark();
}
function toyRest(){
 if(toyDesk){
    toyDesk.playing=false;toyDesk.drag=null;
    toyDesk.want=toyDesk.turn;toyDesk.lean=toyDesk.nod;
 }
}
function toyCaption(d){
 const device=padUI?2:touchHints()?1:0;
 const step=toyBeat(d.i,d.t);
 const label=[device,d.started,d.playing,step,d.t>=toySpan,CALM].join('.');
 if(label===d.label)return;
 d.label=label;d.dirty=true;
 const m=MAIL[d.i],letter=inBag(m.id),done=completed(m.id);
 const text=d.started?toyLines(d.i)[step]:done?m.reply:letter?'“'+m.note+'”':m.clue;
 setText('toyText',text);
 setText('toyPlay',d.playing?'Ⅱ  Pause':d.t>=toySpan?'↻  Replay':CALM&&d.started?'Next step':d.started?'▶  Play':'▶  Show me');
 $('toyWind').setAttribute('aria-valuetext','Step '+(step+1)+' of 6. '+text);
 $('toyHelp').textContent=device===2?'Right stick to turn  ·  LB / RB for letters  ·  B to go back':
    device===1?'Drag the book to turn it. Slide the gold dot to wind.':
    'Drag to turn   ·   ← → to wind   ·   A D for letters   ·   Esc to return';
}
function toyAdvance(d,t,sound=false){
 const prev=d.t;
 d.t=clamp(t,0,toySpan);d.started=true;d.dirty=true;
 if(d.t>=toySpan)d.playing=false;
 if(sound){
    const step=toyBeat(d.i,d.t);
    if(step>toyBeat(d.i,prev))hillVoices(()=>{
       paperVoice(d.i,[0,1,3,5,6,9][step],0,.761,.064,step%2?.214:-.214);
       if(step===5)paperVoice(5,12,.116,1.307,.057,-.068);
    });
 }
}
function toyWind(d,sign){
 d.playing=false;
 const ticks=[0,...toyTimings[d.i].map(n=>n+.278),toySpan];
 const t=sign===1?ticks.find(a=>a>d.t+.009):ticks.reverse().find(a=>a<d.t-.009);
 toyAdvance(d,t??(sign===1?toySpan:0),true);
}
function toyPlay(){
 const d=toyDesk;if(!d)return;
 if(CALM){
    if(!d.started||d.t===toySpan)toyAdvance(d,0);
    else toyWind(d,1);
    return;
 }
 if(d.t===toySpan)toyAdvance(d,0);
 d.started=true;d.playing=!d.playing;d.dirty=true;
}
function toyFrame(dt){
 const d=toyDesk;if(!d)return;
 d.age+=dt;
 const open=CALM?1:sat(d.age/.772);
 const play=d.playing&&open>=1;
 if(play)toyAdvance(d,d.t+Math.min(dt,.083),true);
 const a=d.turn,b=d.nod;
 d.turn=CALM?d.want:damp(d.turn,d.want,12,dt);
 d.nod=CALM?d.lean:damp(d.nod,d.lean,12,dt);
 toyCaption(d);
 if(dt===0||d.dirty||open!==d.open||Math.abs(a-d.turn)+Math.abs(b-d.nod)>.00001){
    const el=$('toyWind');
    const n=Math.round(d.t*100);
    el.value=n;el.style.setProperty('--turn',n/9+'%');
    toyWindow(d.view,$('toyWindow').getBoundingClientRect(),innerWidth,innerHeight);
    toyDress(d.view,d.t,open,d.turn,d.nod);
    d.open=open;d.dirty=false;
 }
}

function toyAnother(step){
 const d=toyDesk;if(!d)return;
 toyTurn(d,(d.i+step+MAIL.length)%MAIL.length);
}
function toyKey(e){
 const d=toyDesk;if(!d)return;
 const k=e.code;
 if(k==='Escape'||k==='KeyM'||k==='KeyP'){
    e.preventDefault();if(!e.repeat)toyClose();
 }else if(k==='ArrowLeft'||k==='ArrowRight'){
    e.preventDefault();toyWind(d,k==='ArrowRight'?1:-1);
 }else if(k==='KeyA'||k==='KeyD'){
    e.preventDefault();if(!e.repeat)toyAnother(k==='KeyD'?1:-1);
 }else if(k==='Space'&&!e.target?.matches('button')){
    e.preventDefault();if(!e.repeat)toyPlay();
 }
}
function toyPad(f,dt,focus){
 const d=toyDesk;if(!d)return false;
 const {tap,nav,rx,ry}=f;
 if(tap&(PAD.lb|PAD.rb)){toyAnother(tap&PAD.rb?1:-1);return true;}
 if(tap&PAD.view){toyClose();return true;}
 if((nav==='left'||nav==='right')&&focus===$('toyWind')){
    toyWind(d,nav==='right'?1:-1);return true;
 }
 if(rx||ry){
    d.want=clamp(d.want+dt*rx*1.263,-.561,.561);
    d.lean=clamp(d.lean+dt*ry,-.161,.219);
    if(!nav&&!tap)return true;
 }
 return false;
}
$('toyPrev').onclick=()=>toyAnother(-1);
$('toyNext').onclick=()=>toyAnother(1);
$('toyPlay').onclick=toyPlay;
$('toyClose').onclick=()=>toyClose();
$('toyTrack').onclick=()=>toyClose(true);
$('toyWind').oninput=()=>{
 const d=toyDesk;if(!d)return;
 d.playing=false;toyAdvance(d,Number($('toyWind').value)/100);
};
$('toyWindow').onpointerdown=e=>{
 const d=toyDesk;if(!d||d.drag||e.button!==0)return;
 d.drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn:d.turn,nod:d.nod};
 e.currentTarget.setPointerCapture?.(e.pointerId);e.preventDefault();
};
$('toyWindow').onpointermove=e=>{
 const d=toyDesk,h=d?.drag;if(!h||h.id!==e.pointerId)return;
 const span=clamp(e.currentTarget.clientWidth,240,720);
 d.want=clamp(h.turn+2.852*(e.clientX-h.x)/span,-.561,.561);
 d.lean=clamp(h.nod-1.025*(e.clientY-h.y)/span,-.161,.219);
};
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 $('toyWindow').addEventListener(name,e=>{if(toyDesk?.drag?.id===e.pointerId)toyDesk.drag=null;});
}
