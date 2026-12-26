/* Keep the editor in 120 Hz time. Draw only what changes. The print
   itself always uses the full selected frame, without these controls. */
const shotColors=['#327875','#416280','#8f574f','#786593','#95652f','#93614b','#427083','#36636b','#357d68'];
const knobLabels={pan:'Turn',tilt:'Tilt',zoom:'Zoom',roll:'Bank'};
function drawCutLine(d){
 const paper=$('cutPaper'),g=paper.getContext('2d');
 const width=paper.clientWidth,height=paper.clientHeight;
 if(width<12||height<12)return;
 const ratio=Math.min(2.25,devicePixelRatio||1);
 paper.width=Math.round(width*ratio);paper.height=Math.round(height*ratio);
 g.scale(ratio,ratio);
 const x=t=>t*width/d.book.end;
 const {cuts,start,stop}=d.rack.current;
 const wide=width>600&&height>35;
 g.font='600 '+(wide?12:11)+'px Body, system-ui';
 g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#081721';g.fillRect(0,0,width,height);
 const bars=height>35?6:3,band=height-bars*2;
 for(let i=0;i<cuts.length;i++){
    const a=cuts[i],left=x(a.tick),right=x(cuts[i+1]?.tick??d.book.end);
    const w=right-left;
    if(w<=.25)continue;
    g.save();g.beginPath();g.rect(left,0,Math.max(.25,w-1.4),height);g.clip();
    g.fillStyle=shotColors[a.lens];g.fillRect(left,0,w,height);
    if(a.move){
       g.fillStyle='#ffe6a929';g.beginPath();
       g.moveTo(left-w*.42,0);g.lineTo(left+w*.21,height);g.lineTo(left+w*.44,height);g.lineTo(left-w*.19,0);g.fill();
    }
    const k=i===d.shot;
    const text=lensNames[a.lens];
    g.fillStyle=k?'#ffdf99':'#fff3de';
    if(w>17)g.fillText(g.measureText(text).width+13<w?text:i+1,left+w*.5,bars+band*.5);
    if(k){
       g.strokeStyle='#ffdb90';g.lineWidth=2;g.strokeRect(left+1,1,w-3,height-2);
    }
    g.restore();
 }
 if(height>31){
    g.fillStyle='#10222ec7';
    for(let i=2;i<width-3;i+=10){
       g.fillRect(i,2,5,2.1);g.fillRect(i,height-4.1,5,2.1);
    }
 }
 for(const b of d.beats){
    if(!['part','perfect','tear'].includes(b.what))continue;
    g.fillStyle=b.what==='part'?'#ffdc89':b.what==='perfect'?'#83f8e1':'#ff6850';
    g.save();g.translate(x(b.tick),height-4);g.rotate(Math.PI*.25);g.fillRect(-3,-3,6,6);g.restore();
 }
 g.fillStyle='#07131cd9';
 if(start>0)g.fillRect(0,0,x(start),height);
 if(stop<d.book.end)g.fillRect(x(stop),0,width-x(stop),height);
 g.fillStyle='#ffdc8c';g.fillRect(x(start),0,2,height);g.fillRect(x(stop)-2,0,2,height);
}
function flashCut(s){
 const d=filmRoom;
 clearTimeout(d.flash);setText('frameToast',s);
 d.flash=setTimeout(()=>{if(filmRoom===d)setText('frameToast','');},1350);
}
function updateCut(d){
 const t=filmAt(d),r=d.rack,e=r.current;
 const index=shotIndex(e.cuts,t),a=e.cuts[index],b=e.cuts[index+1];
 const time=filmTime(t,true);
 setText('frameLabel',time+' / '+filmTime(d.book.end,true));
 $('cutScrub').value=t;
 $('cutScrub').setAttribute('aria-valuetext',time+' · tick '+t);
 $('cutNeedle').style.left='calc('+100*t/d.book.end+'% - 1px)';
 setReelIcon('cutPlay',d.play?'iHold':'iPlay',d.play?'Pause film':'Play film');
 $('cutPrev').disabled=t===0;$('cutNext').disabled=t===d.book.end;
 $('cutSplit').disabled=t===a.tick||t===d.book.end||e.cuts.length>=cutLimit;
 $('markStart').disabled=t>=e.stop||t===e.start;
 $('markEnd').disabled=t<=e.start||t===e.stop;
 if(!d.repaint&&index===d.shot)return;
 d.shot=index;
 setText('shotLabel','Shot '+(index+1)+' / '+e.cuts.length);
 setText('trimSpan',filmTime(e.stop-e.start,true));
 $('trimSpan').title=filmTime(e.start,true)+' – '+filmTime(e.stop,true);
 $('clearTrim').disabled=e.start===0&&e.stop===d.book.end;
 $('shotLens').value=a.lens;
 $('shotMove').disabled=!index;
 $('shotMove').setAttribute('aria-pressed',String(a.move));
 $('cutRemove').disabled=!index;
 $('cutUndo').disabled=!r.undo.length;$('cutRedo').disabled=!r.redo.length;
 for(const k in frameKnobs){
    $('knob-'+k).value=a[k];
    setText('number-'+k,a[k]+(k==='zoom'?'%':'°'));
 }
 setText('shotHint',b?.move?'This camera glides into the next shot.':a.move?'Ease in from the previous angle. Use the timeline to see the move.':'Drag the picture to turn the camera. Scroll to zoom.');
 drawCutLine(d);
}
function cutCommand(after,carry=false){
 const d=filmRoom;if(!d||d.printing)return false;
 holdCinema();const r=d.rack;
 const changed=typeof after==='string'?r.back(after==='redo'):r.set(after,carry);
 if(!changed)return false;
 d.repaint=d.dirty=true;d.forecast=null;
 saveCutSoon(d);cinemaFrame(0);return true;
}
function cutFocus(){
 const d=filmRoom,e=d.rack.current,t=filmAt(d),i=shotIndex(e.cuts,t);
 return {d,e,t,i,c:e.cuts[i]};
}
function setCameraKnobs(patch,carry=false){
 const {e,t}=cutFocus();
 return cutCommand(changeCut(e,t,patch),carry);
}
function selectCamera(lens){
 const {i}=cutFocus();
 setCameraKnobs({...shotAt(0,lens),tick:filmRoom.rack.current.cuts[i].tick,move:filmRoom.rack.current.cuts[i].move});
}
function cycleCamera(by){
 const {c}=cutFocus();
 selectCamera((c.lens+by+lensNames.length)%lensNames.length);
}
function stepCamera(by){
 const {d,e,t,i,c}=cutFocus();
 filmSeek(by>0?e.cuts[i+1]?.tick??d.book.end:t-c.tick>8?c.tick:e.cuts[i-1]?.tick??0);
}
function splitShot(){
 const {d,e,t,c}=cutFocus();
 if(t===d.book.end||t===c.tick||!cutCommand(changeCut(e,t,{},true)))return;
 flashCut('Shot '+(d.shot+1)+'  ·  Choose an angle');
}
function mergeShot(){
 const {e,t}=cutFocus();cutCommand(trimCut(e,t));
}
function markCinema(key){
 const {e,t,d}=cutFocus();
 const all=key==='clear';
 if(cutCommand({...e,...(all?{start:0,stop:d.book.end}:{[key]:t})})){
    flashCut(all?'Full flight':(key==='start'?'In  ·  ':'Out  ·  ')+filmTime(t,true));
 }
}
function autoCinema(){
 const {d,e}=cutFocus();
 cutCommand({...e,cuts:flightEdit(d.beats,d.book.end).cuts});
 flashCut('Cut to the action');
}
function dragLens(e){
 const d=filmRoom;if(!d?.drag||d.drag.id!==e.pointerId)return;
 const b=d.drag,turn=Math.round((b.x-e.clientX)*b.factor);
 const up=Math.round((e.clientY-b.y)*b.factor);
 if(!turn&&!up&&!b.moved)return;
 const pan=clamp(b.pan+turn,-180,180),tilt=clamp(b.tilt+up,-68,68);
 if(setCameraKnobs({pan,tilt},b.moved))b.moved=true;
 d.drag=b;
}
$('cutStage').addEventListener('pointerdown',e=>{
 if(e.button!==0||filmRoom.drag)return;
 holdCinema();
 const {d,c}=cutFocus();
 const factor=Math.min(.84,175/Math.max(97,$('cutGlass').clientWidth));
 d.drag={x:e.clientX,y:e.clientY,pan:c.pan,tilt:c.tilt,factor,id:e.pointerId,moved:false};
 try{$('cutStage').setPointerCapture(e.pointerId);}catch{}
});
$('cutStage').addEventListener('pointermove',dragLens);
for(const key of ['pointerup','pointercancel','lostpointercapture']){
 $('cutStage').addEventListener(key,e=>{if(filmRoom?.drag?.id===e.pointerId)filmRoom.drag=null;});
}
$('cutStage').addEventListener('wheel',e=>{
 e.preventDefault();
 const {d,c}=cutFocus(),now=performance.now();
 setCameraKnobs({zoom:clamp(c.zoom-Math.sign(e.deltaY)*4,50,210)},d.scrollAt>now&&d.scrollShot===c.tick);
 d.scrollAt=now+220;d.scrollShot=c.tick;
},{passive:false});
$('shotKnobs').innerHTML=Object.keys(frameKnobs).map(k=>{
 const {min,max}=frameKnobs[k];
 return `<label>${knobLabels[k]}<output id="number-${k}"></output>
    <input aria-label="${knobLabels[k]}" type="range" min="${min}" max="${max}" step="1" id="knob-${k}"></label>`;
}).join('');
for(const k in frameKnobs){
 const node=$('knob-'+k);
 let rolling=false;
 node.oninput=()=>{setCameraKnobs({[k]:+node.value},rolling);rolling=true;};
 node.onchange=node.onblur=node.onpointerdown=node.onpointercancel=()=>{rolling=false;};
}
$('shotLens').innerHTML=lensNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('');
$('shotLens').onchange=e=>selectCamera(+e.target.value);
$('lensPrev').onclick=()=>cycleCamera(-1);
$('lensNext').onclick=()=>cycleCamera(1);
$('shotMove').onclick=()=>setCameraKnobs({move:!cutFocus().c.move});
$('shotReset').onclick=()=>selectCamera(cutFocus().c.lens);
$('cutScrub').oninput=e=>filmSeek(+e.target.value);
$('cutUndo').onclick=()=>cutCommand('undo');
$('cutRedo').onclick=()=>cutCommand('redo');
$('cutSplit').onclick=splitShot;
$('cutRemove').onclick=mergeShot;
$('cutPrev').onclick=()=>stepCamera(-1);
$('cutNext').onclick=()=>stepCamera(1);
$('cutBack').onclick=cinemaBack;
$('cutPlay').onclick=playCinema;
$('cutTake').onclick=()=>takeCinema();
$('cutAuto').onclick=autoCinema;
$('markStart').onclick=()=>markCinema('start');
$('markEnd').onclick=()=>markCinema('stop');
$('clearTrim').onclick=()=>markCinema('clear');
