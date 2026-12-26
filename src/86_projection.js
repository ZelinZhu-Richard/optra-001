/* The viewer is also an instrument. Compare what the recording actually
   did with the movements the planner suggests from this frame. */
function cinemaGhost(d,q){
 if(!d.future||d.future.start>q.tick||q.tick-d.future.start>=12){
    d.future={start:q.tick,path:filmPath(d.book,q)};
 }
 return d.future.path;
}
function filmAwake(d,seconds=3.32){
 d.awake=performance.now()+seconds*1000;
 $('screening').classList.toggle('fellAsleep',d.play&&!seconds);
}
function setReelIcon(id,icon,word){
 const b=$(id);
 const el=b.querySelector('use');
 if(el.getAttribute('href')!=='#'+icon)el.setAttribute('href','#'+icon);
 if(b.getAttribute('aria-label')!==word)b.setAttribute('aria-label',word);
}
function filmMoment(d,q){
 const k=q.marks.findLast(e=>['part','perfect','tear'].includes(e.what));
 if(k&&q.t-k.t<=.875)return {part:'Cord cut',perfect:'Perfect roll',tear:'Torn wing'}[k.what];
 const a=q.incoming.find(a=>a.at>q.t&&!a.clear&&!a.touched);
 if(a)return squallCalls[a.move][0]+' in '+(a.at-q.t).toFixed(2)+' s';
 return q.between?'Clasp released':stormNames[q.section];
}
function updateScreening(d,sample){
 const {q,part,lens,time}=sample;
 const intro=part==='arrival',out=part==='free';
 const {min,max}=filmRange(d);
 const total=max-min,n=d.head-min,percent=sat(n/total)*100;
 const done=d.head>=max;
 const hide=d.play&&!d.trace&&!d.hover&&performance.now()>=d.awake&&!padUI;
 show('showFollow',d.trace);
 show('filmCue',hide&&!intro&&!out&&(time<4.96||q.between>.35&&q.between<2.88));
 $('screening').classList.toggle('fellAsleep',hide);
 $('screening').classList.toggle('sighting',d.trace);
 const scene=intro?'Three cords':out?'A flying lesson':stormNames[q.section];
 const who=d.source==='own'?'Your take':d.source==='shared'?'Shared film':q.rules.name;
 const report=q.score.perfect+' perfect roll'+(q.score.perfect===1?'':'s');
 setText('showLabel',done?(q.won?'Ravel is free':max<d.book.end?'End of clip':'End of take')+'   ·   '+report:
    who+'   /   '+scene);
 setText('showName','The Threadstorm');
 setText('filmSpeech',squallCaption(part,time));
 const t=filmTime(n)+'  /  '+filmTime(total);
 setText('showTime',t);
 const slider=$('showScrub');slider.value=d.head;slider.style.setProperty('--head',percent+'%');
 slider.setAttribute('aria-valuetext',t);
 setReelIcon('showPlay',d.play?'iHold':done?'iBacktime':'iPlay',d.play?'Pause film':done?'Replay film':'Play film');
 setReelIcon('showSound',muted?'iMute':'iSound',muted?'Sound on':'Mute film');
 setText('showTakeLabel',done&&q.outcome?'Fly the ending':'Take over');
 $('showAhead').disabled=done;
 show('showTip',d.trace&&!intro&&!out);
 if(d.trace&&!intro&&!out){
    const read=lens.sight?.count?lens.sight.count.toLocaleString()+' turns tested':'Watching the wind';
    setText('showMoment',filmMoment(d,q)+'  ·  '+read);
 }
}
function traceCinema(){
 const d=filmRoom;d.trace=!d.trace;
 $('showTrace').setAttribute('aria-pressed',String(d.trace));
 if(d.trace&&(d.head<0||d.head>=d.book.end))d.head=d.rack.current.start;
 d.speed=d.trace?1:0;
 setText('showSpeed',cinemaSpeeds[d.speed]+'×');
 d.dirty=true;d.future=d.forecast=null;
 filmAwake(d);cinemaFrame(0);
}
function speedCinema(){
 const d=filmRoom;d.speed=(d.speed+1)%cinemaSpeeds.length;
 setText('showSpeed',cinemaSpeeds[d.speed]+'×');filmAwake(d);
}
function filmLayout(){
 const d=filmRoom;
 if(!d?.editing||mode!=='cinema'||d.printing)return;
 const box=$('cutStage').getBoundingClientRect();
 const pad=box.width<640||box.height<320?9:19;
 const w=Math.max(32,Math.min(box.width-2*pad,(box.height-2*pad)*16/9));
 const h=w*9/16;
 const layout={W:Math.round(w),H:Math.round(h),X:Math.round(box.left+(box.width-w)*.5),Y:Math.round(box.top+(box.height-h)*.5)};
 for(const [k,v] of Object.entries(layout))document.body.style.setProperty('--frame'+k,v+'px');
 d.dirty=d.repaint=true;
}
new ResizeObserver(()=>filmLayout()).observe($('cutStage'));
const wakeScreen=()=>{
 const d=filmRoom;
 if(mode==='cinema'&&d&&!d.editing)filmAwake(d);
};
for(const key of ['pointermove','pointerdown','focusin'])$('screening').addEventListener(key,e=>{
 if(!e.target.closest('#filmCue'))wakeScreen();
});
for(const bar of [$('showTop'),$('showBottom')]){
 bar.addEventListener('pointerenter',e=>{if(filmRoom&&e.pointerType==='mouse')filmRoom.hover=true;});
 bar.addEventListener('pointerleave',()=>{if(filmRoom)filmRoom.hover=false;});
}
$('showGlass').addEventListener('pointerdown',()=>{
 if(!filmRoom)return;
 filmRoom.asleep=$('screening').classList.contains('fellAsleep');
});
$('showGlass').onclick=()=>{if(!filmRoom.asleep)playCinema();};
$('showScrub').oninput=e=>filmSeek(+e.target.value);
$('showSpeed').onclick=speedCinema;
$('showTrace').onclick=traceCinema;
$('showSound').onclick=()=>{startSound();toggleAudio();filmRoom.dirty=true;};
$('showPlay').onclick=playCinema;
$('showBack').onclick=cinemaBack;
$('showTake').onclick=$('showFollow').onclick=$('filmCue').onclick=()=>takeCinema();
$('showStudio').onclick=()=>filmDisplay(true);
$('showAhead').onclick=()=>nextMoment(filmRoom);
