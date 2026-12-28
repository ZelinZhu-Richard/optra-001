function hourStudyKey(e){
 const k=e.code;
 if(k==='F11'||k==='Tab')return true;
 if((k==='Space'||k==='Enter')&&e.target?.tagName==='BUTTON'&&!hourHolding())return true;
 e.preventDefault();
 if(padUI)padMode(false);
 if(touchUI&&!TOUCHY&&store.get('deckle-touch')!==true)setTouch(false);
 if(k==='Escape'||k==='KeyM'){
    if(!e.repeat)hourStudyClose();
    return true;
 }
 if(hourHolding()){
    if(KEY[k])down.add(KEY[k]);
    else if(!e.repeat&&hourKeys[k])hourAction(hourKeys[k],k);
    return true;
 }
 if(!hourWatching())return true;
 if(k==='ArrowLeft'||k==='ArrowRight'){
    const by=(k==='ArrowLeft'?-1:1)*(e.shiftKey?12:1);
    hourStudySeek(hourCursor(hourReader)+by);
    return true;
 }
 if(e.repeat)return true;
 if(hourReader.index>=0){
    if(k==='KeyE')hourStudyTake(false,true);
    else if(/^Digit[1-6]$/.test(k))hourStudyNext(+k.at(-1)-1);
    else if(k==='KeyN'||k==='ArrowDown')hourStudyNext(hourReader.index+1);
    else if(k==='ArrowUp')hourStudyNext(hourReader.index-1);
 }
 switch(k){
   case 'Home':hourStudySeek(0);break;
   case 'End':hourStudySeek(hourReader.reel.len);break;
   case 'Space':case 'Enter':hourStudyToggle();break;
   case 'KeyK':hourStudyTake(true);break;
   case 'KeyT':hourStudyTake(false);break;
   case 'KeyF':hourStudyFind();break;
   case 'KeyV':hourStudyRate();break;
   case 'KeyC':hourStudyView();break;
 }
 return true;
}
function hourStudyMouse(e){
 if(touchUI)return true;
 if(e.button===0||e.button===2){
    if(hourHolding())hourAction(e.button===0?'bow':'step','mouse');
    else if(hourWatching()&&e.button===2)hourStudyTake(true);
 }
 e.preventDefault();return true;
}
function hourStudyPad(f,dt){
 const a=hourReader;
 if(f.tap&(PAD.menu|PAD.view)){hourStudyClose();return;}
 if(hourHolding()){
    if(f.lift&PAD.x)holdHour('pad',false);
    for(const [i,b] of [PAD.x,PAD.b,PAD.lb,PAD.a,PAD.y,PAD.rb].entries()){
       if(f.tap&b)hourAction(noonActions[i],'pad');
    }
    return;
 }
 if(!hourWatching())return;
 if(Math.abs(f.rx)>.12)a.orbit+=f.rx*dt*2.431;
 if(a.index>=0&&f.tap&PAD.lt)hourStudyTake(false,true);
 else if(a.index>=0&&f.tap&(PAD.up|PAD.down))hourStudyNext(a.index+(f.tap&PAD.down?1:-1));
 else if(f.tap&PAD.rb)hourStudyView();
 else if(f.tap&PAD.a)hourStudyToggle();
 else if(f.tap&PAD.b)hourStudyTake(true);
 else if(f.tap&PAD.x)hourStudyTake(false);
 else if(f.tap&PAD.y)hourStudyFind();
 else if(f.tap&PAD.lb)hourStudyRate();
 else if(f.tap&(PAD.left|PAD.right))hourStudySeek(hourCursor(a)+(f.tap&PAD.left?-1:1));
 else if(Math.abs(f.x)>.23)hourStudySeek(a.at+f.x*dt*184);
}
$('echoExit').onclick=hourStudyClose;
$('echoShow').onclick=()=>hourStudyTake(false,true);
$('echoNext').onclick=()=>hourStudyNext(hourReader.index+1);
$('echoWatch').onclick=hourStudyToggle;
$('echoRate').onclick=hourStudyRate;
$('echoFind').onclick=hourStudyFind;
$('echoSeek').oninput=e=>hourStudySeek(+e.target.value);
$('echoDrive').onclick=()=>hourStudyTake(false);
$('echoTry').onpointerdown=e=>{
 if(e.button!==0)return;
 e.preventDefault();hourStudyTake(true);
};
$('echoTry').onclick=e=>{if(!e.detail)hourStudyTake(true);};

function hourStudyView(){
 const a=hourReader;
 if(!a||hourHolding())return;
 a.over=!a.over;a.orbit=0;
 hourStudyLabels();
}
$('echoWide').onclick=hourStudyView;
canvas.addEventListener('pointerdown',e=>{
 if(!hourWatching()||e.button!==0)return;
 hourReader.drag={x:e.clientX,y:e.clientY,id:e.pointerId,from:hourReader.orbit,moved:false};
 try{canvas.setPointerCapture(e.pointerId);}catch{}
});
canvas.addEventListener('pointermove',e=>{
 const a=hourReader,b=a?.drag;
 if(!b||e.pointerId!==b.id||!hourWatching())return;
 if(Math.hypot(e.clientX-b.x,e.clientY-b.y)<5&&!b.moved)return;
 b.moved=true;a.orbit=b.from-(e.clientX-b.x)*TAU/Math.max(490,canvas.clientWidth);
});
for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{
 const a=hourReader,b=a?.drag;
 if(!b||e.pointerId!==b.id)return;
 a.drag=null;
 if(k==='pointerup'&&!b.moved&&hourWatching())hourStudyToggle();
});
