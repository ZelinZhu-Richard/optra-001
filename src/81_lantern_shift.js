/* Cues follow the same time-to-contact calculation as Mallow's
   warning bell. Thumb controls, pad legends and keyboard share it. */
const lampShape='<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M8 2H16L17 5L20 8L22 14L21 19L16 24H8L3 19L2 14L4 8L7 5Z"/><path fill="none" d="M6 6H18M3 13H21M3 16H21M6 22H18M12 24V29M9 25V28M15 25V28"/></svg>';
let nightDesign='',lineText='',nightState='';
function shiftTime(ticks){
 const s=ticks/120,m=Math.floor(s/60);
 return m+'∶'+(s%60).toFixed(2).padStart(5,'0');
}
function shiftClothes(){
 const d=mode==='play'&&caravan.duty;
 const shifted=!!d,won=shifted&&d.phase==='finish';
 document.body.classList.toggle('onLine',mode==='play'&&!!(caravan.rider||caravan.duty));
 document.body.classList.toggle('inShift',shifted);
 document.body.classList.toggle('wonShift',won);
 if($('lineFight').hidden===shifted)show('lineFight',shifted);
 const plus=mode==='play'&&touchHints()&&journal.line.wins>0&&lineWaiting();
 if($('linePlus').hidden===!!plus)show('linePlus',plus);
 if(!shifted&&nightState){
    nightState='';nightDesign='';lineText='';
    gustKey='';
 }
}
function turnForTrain(reverse=false){
 if(mode!=='play'||!caravan.rider&&!caravan.duty)return false;
 const yaw=angDiff(caravan.cam+(reverse?Math.PI:0),CAM.yaw);
 CAM.bearing={yaw:CAM.yaw,pitch:CAM.pitch,dYaw:yaw,dPitch:-.15-CAM.pitch,t:0,span:CALM?.001:.272+Math.abs(yaw)*.146};
 CAM.idle=0;
 return true;
}
$('lineTurn').onclick=()=>{turnForTrain();canvas.focus({preventScroll:true});};
$('lineLeave').onclick=()=>{if(mode==='play'&&caravan.duty)IN.drop=1;};
$('lineSkip').onclick=()=>{if(mode==='play'&&caravan.duty?.phase==='finish')IN.grab=1;};
$('linePlus').onclick=()=>{if(mode==='play'&&lineWaiting())IN.grab=2;};
function shiftControls(d){
 const tool=touchHints();
 const draw=d.phase==='charge'||d.phase==='cast';
 const ready=draw&&lineTurnChance(d);
 const v=[d.expert,d.stage,d.health,d.hits,padUI,touchUI,tool,d.phase==='finish',ready].join(',');
 if(nightDesign===v)return;
 nightDesign=v;
 setText('lineCaption',(d.expert?'Expert':'Night Shift')+'   ·   '+(d.stage+1)+' of 3');
 setText('lineName',lineGates[d.stage].title);
 setText('lineLeave',tool?'Leave':key('Q','')+'  ·  Leave');
 setText('lineTurn',tool?'Face Mallow':key('G','')+'  ·  Face Mallow');
 const ticks=(id,n,k)=>{
    const box=$(id);
    box.innerHTML=Array.from({length:n},(_,i)=>'<i class="'+(i<k?'burning':'empty')+'">'+lampShape+'</i>').join('');
    box.setAttribute('aria-label',k+' of '+n+(id==='lineLives'?' lives':' sparks returned'));
 };
 ticks('lineHits',lineNeed(d),d.hits);
 ticks('lineLives',3,d.health);
 if(touchUI)setText('pUse','Fan');
 if(d.phase==='finish'){
    const record=d.at===0||d.time<d.at;
    const clean=d.rescues===0&&!d.damage;
    setText('lineWon',(d.expert?'Expert':'Night Shift')+(clean?'   ·   Flawless':record?'   ·   Personal best':'   ·   Complete'));
    setText('lineGift','The Firefly Fan');
    setText('lineResult',shiftTime(d.time)+'   ·   '+d.perfect+' perfect   ·   '+d.rescues+(d.rescues===1?' rescue':' rescues'));
    setText('lineAction',fanFieldHint());
 }
}
function shiftSigns(d){
 const eta=lineReadyTime(d),turn=lineTurnChance(d),waiting=d.phase==='approach';
 const move=d.move,quiet=d.phase==='quiet',tool=touchHints();
 const lift=move==='thread',glint=move==='spark';
 const playing=d.phase==='charge'||d.phase==='cast';
 const open=glint?(d.expert?.37:.519):(d.expert?.454:.52);
 const early=Math.abs(d.v-d.lane)>3.025;
 const jump=eta<=open&&eta>-.03&&!!caravan.rider;
 let cue='',status='',beat='air',prompt=key('W','Move'),meter=0;
 const fan=key('F','Fan'),leap=key('Space','Jump');
 if(d.phase==='rescue'){
    cue=d.assist?'The thread slows for you':'Hold tight';
    status='Orra’s rescue line';prompt='';
 }else if(d.phase==='gather'||d.phase==='rise'){
    const end=d.stage===2;
    cue=end?'Reach the crown':'Run to the next lamp';
    status=d.phase==='rise'?lineGates[d.stage].title+' is lit':'All nine carriages are alight';
    beat='won';
 }else if(waiting){
    cue=(!d.stage&&d.time<510)?'Run toward Mallow':'Reach the next lamp';
    status=d.stage?'Follow the gold arrows':'Turn her sparks back with the fan';
 }else if(d.phase==='return'){
    cue=d.arm?'Perfect return':'Sent it back';
    status='';prompt='';beat='won';
 }else if(quiet){
    prompt='';
    if(d.thud>0){
       cue=glint?'Fan the gold spark':lift?'Jump the red thread':'Step clear of blue';
       prompt=glint?fan:lift?leap:key('A D','Move');beat='hurt';
    }else if(d.flash>0){cue='Wick caught';beat='won';}
    else if(glint&&!d.cue){cue='Hold the line';}
    else if(glint&&d.start>Math.round(75*(d.expert?.67:1)+d.assist*5)){
       cue='Catch the next spark';
    }else if(!glint&&d.start<=Math.round(75*(d.expert?.67:1)+d.assist*5)){
       cue='Clear';beat='won';
    }
 }else if(playing){
    if(glint||lift){
       const adv=glint?turn:jump;
       meter=sat(1-(eta-.111)/(open*2.9));
       if(glint){
          prompt=fan;beat=adv?'now':'wait';
          if(lineGuard(d)){cue='Fan open';prompt='';}
          else if(lineCooling(d)){cue='Folding';prompt='';}
          else if(early){
             const sign=d.v<d.lane?1:-1;
             prompt=padUI||tool?(sign>0?'→':'←'):sign>0?'D':'A';
             cue='Follow the spark';
          }else cue=adv?'Fan now':'Wait for gold';
          if(!d.hits&&!d.stage&&eta>.67)status='Return the spark when the marks meet';
       }else{
          beat=jump?'now':'red';
          if(!caravan.rider){prompt='';cue='Over the thread';}
          else cue=jump?'Jump now':'Red thread';
       }
    }else{
       beat='blue';
       if(!lineRisk(d)){
          cue='Hold here';prompt='';beat='won';
       }else{
          const sign=d.lane>0?-1:1;
          prompt=padUI||tool?(sign>0?'→':'←'):sign>0?'D':'A';
          cue=sign>0?'Move right':'Move left';
          status='Get clear of the blue';
       }
    }
 }
 if(tool&&prompt&&(cue==='Fan now'||cue==='Jump now'))cue='Tap <kbd>'+prompt+'</kbd> now';
 else if(prompt)cue='<kbd>'+prompt+'</kbd> '+cue;
 if(status)cue+='<small>'+status+'</small>';
 const next=cue+'|'+beat;
 if(next!==lineText){
    $('lineAnswer').innerHTML=cue;
    $('lineBeat').dataset.beat=beat;
    $('lineBeat').hidden=!cue;
    lineText=next;
 }
 const visible=playing&&(glint||lift);
 if($('lineBeatMarks').hidden===visible)show('lineBeatMarks',visible);
 if(visible)$('lineBeatMarks').style.setProperty('--gap',(5+69*(1-meter)).toFixed(1)+'px');
}
function shiftPrompt(d){
 nightState=d.phase;
 shiftControls(d);
 const won=d.phase==='finish',rescue=d.phase==='rescue';
 const turn=Math.abs(angDiff(caravan.cam,CAM.yaw))>.48||Math.abs(CAM.pitch+.15)>.421;
 $('lineLeave').hidden=rescue||won;
 $('lineTurn').hidden=!turn||rescue||won;
 const skip=won&&d.cue<linePrizeTicks-49;
 $('lineSkip').hidden=!skip;
 $('lineFight').style.setProperty('--hurt',CALM?'0':String(ss(12,63,d.thud)*.58));
 if(touchUI){
    const showGame=!won&&!rescue;
    show('pUse',showGame);show('pGrab',false);show('pDrop',false);
    show('pJump',showGame);show('pRun',showGame);
    setText('pUse','Fan');
    $('pUse').classList.toggle('parry',lineTurnChance(d));
 }
 if(won){
    const tick=linePrizeTicks-d.cue;
    const v=CALM?1:ss(452,549,tick)*ss(0,42,d.cue);
    $('lineFare').style.opacity=String(v);
    $('lineOrra').hidden=CALM||tick>440;
    $('lineOrra').style.opacity=String(ss(7,47,tick)*ss(429,355,tick));
 }else{
    setText('lineTimer',shiftTime(d.time));
    shiftSigns(d);
 }
 return {target:null,cap:'',obj:'',call:''};
}

const fanControl=()=>padUI?'LT + X':touchHints()?'Fan':'L';
function fanFieldHint(){
 return fanControl()+'  ·  Raise a whirlwind and glide up it.';
}

$('pFan').onclick=()=>{
 if(mode==='play'&&hasFan()){IN.fan=1;canvas.focus({preventScroll:true});}
};
function fanHud(){
 const f=trip.firefly,b=$('pFan');
 const visible=hasFan()&&!caravan.call&&!caravan.duty&&!passage&&!airborneShoal&&!isHeronZone()&&
   !wildEngaged()&&!P.carry&&!P.on&&!P.fade&&!isSailing()&&!onSilkLine()&&!trip.wing;
 if(b.hidden===visible)show('pFan',visible);
 if(!visible)return;
 const ready=canFan();
 b.disabled=!ready;b.classList.toggle('spent',!!f);
 const n=!f?100:f.tick<fireflyTicks?100*(1-f.tick/fireflyTicks):100*f.rest/fireflyRest;
 $('fanArc').style.strokeDasharray=n.toFixed(2)+' 100';
 setText('fanKey',f?f.tick>=fireflyTicks?P.state==='ground'||P.state==='swim'?'Rest':'Land':Math.ceil((fireflyTicks-f.tick)*STEP)+' s':fanControl());
}
