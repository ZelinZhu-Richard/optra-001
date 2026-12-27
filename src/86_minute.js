/* The Minute Mail runs against an integer playhead. Entering the scene
   list, closing the tab and borrowing a camera cannot advance the story. */
const MIN_PERSONAL='deckle-minute-v1';
const minuteModes=['Fly the postcard','Cast a line','Meet Sable','Walk the clock','Sail the sound','Ride the fold','Face Ravel','Fly Pale Finch','Go to the island'];
const minuteTracks=Array.from({length:9},()=>{
 const bar=document.createElement('span'),ink=document.createElement('i');
 bar.append(ink);$('minuteProgress').append(bar);return {bar,ink};
});
const minuteStubs=minuteActs.map((act,i)=>{
 const row=document.createElement('button');
 row.innerHTML='<i>0'+(i+1)+'</i><b>'+act.name+'</b><small></small><svg><use href="#iNext"/></svg>';
 row.onclick=()=>minuteSelect(i);
 $('minuteStubs').append(row);return row;
});
function openMinute(print=null,link=false){
 if(mode!=='title'||print&&!minutePack(print.hands,print.shutter))return;
 if(!link)startSound();
 const d=minuteDesk=minuteStudio(print?.hands);
 Object.assign(d,{menu:false,speed:1,letter:-1,played:-1,beat:'',shareAt:0,end:false,fade:false,
    playing:!link&&!print?.shutter,wasPlaying:false,printing:false,nudge:0,message:'',wrote:-1,body:null});
 switchTo('minute');canvas.focus({preventScroll:true});
 // For a borrowed still, rebuild the stamps before its shutter using
 // exactly the decisions carried by the guest. No score is trusted.
 if(print?.shutter)minuteScope('postcard',()=>{
    for(let i=0;i<8&&(i+1)*MIN_CUT<=print.shutter;i++){
       minuteScene(d.reel,i);minuteProof(d.reel);
    }
 });
 minutePicture(d,print?.shutter||0);
 minuteUI(d);
 if(d.reel.at===MIN_END)minuteList(d);
}
function leaveMinute(){
 const d=minuteDesk;if(!d||mode!=='minute')return;
 d.playing=false;minuteQuiet(d);minuteStrikeSet(d);minuteDesk=null;
 $('minuteScreen').inert=false;
 if(location.hash.startsWith('#minute=')){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 goHome();skyClothes();onSim(0);coverCamera(titleT);draw(0);
 if(padUI)padFocus($('minuteDoor'));
}
function minuteFrame(elapsed){
 const d=minuteDesk;if(!d||d.printing)return;
 if(!d.playing&&!d.dirty)return;
 const r=d.reel,prev=r.at,view=d.view,oldSeal=minuteResult(r)===2;
 if(d.playing){
    d.carry+=elapsed*d.speed/STEP;
    const step=Math.floor(d.carry);d.carry-=step;
    if(!step&&!d.dirty)return;
    minutePicture(d,r.at+step,true);
    minuteSound(d,prev,oldSeal&&view===d.view);
 }else minutePicture(d,r.at);
 if(view!==d.view||!oldSeal&&minuteResult(r)===2)minuteStore(d);
 if(r.at>=MIN_END&&d.playing){
    minuteList(d);return;
 }
 minuteUI(d);
}
function minuteStore(d){
 const {medals}=minuteCredit(d);
 if(!medals||d.wrote>=medals)return;
 const slot=store.get(MIN_PERSONAL),best=minuteSaved(slot)?slot.medals:0;
 d.wrote=medals;
 if(medals>best)store.set(MIN_PERSONAL,minuteKeep(d));
}
function holdMinute(){
 const d=minuteDesk;
 if(!d)return;
 d.playing=false;d.carry=0;minuteQuiet(d);minuteUI(d);
}
function minuteRoll(d){
 if(!d||d.busy||d.menu)return;
 if(d.playing){holdMinute();return;}
 startSound();
 if(d.reel.at>=MIN_END)minuteScrub(0);
 d.playing=true;d.carry=0;d.dirty=true;
 canvas.focus({preventScroll:true});minuteUI(d);
}
function minuteScrub(n){
 const d=minuteDesk;
 if(!d||d.busy||!Number.isFinite(n))return;
 holdMinute();d.nudge=0;d.letter=-1;d.dirty=true;
 minutePicture(d,n);minuteStore(d);minuteUI(d);
}
function minuteRepeat(i){
 const d=minuteDesk;
 if(!d||d.busy||!minuteRedo(d,i))return;
 d.menu=false;d.hide=false;minuteScrub(i*MIN_CUT);
 if(d.auto&&!d.shared)minuteLend(d,false);
 minuteRoll(d);
}
function minutePress(){
 const d=minuteDesk;if(!d||d.busy||d.menu)return;
 if(!d.playing){minuteRoll(d);return;}
 if(d.hide){d.hide=false;holdMinute();return;}
 if(d.view===8)return;
 const slot=minuteSlot(d);
 if(minuteHand(d)){
    d.nudge=0;d.dirty=true;minuteTrigger(d,'press');minuteUI(d);return;
 }
 if(slot==='ready'||slot==='pilot'||slot==='missed'){
    d.nudge=d.reel.at+91;
    d.message=slot==='ready'?'Wait for gold':padUI?'X to retry':touchUI?'Tap Retry':'R to retry';
    minuteUI(d);
 }
}

$('minuteDoor').onclick=()=>crewLastOpen();
$('minutePlay').onclick=$('minuteContinue').onclick=()=>minuteRoll(minuteDesk);
$('minuteLeave').onclick=$('minuteHome').onclick=leaveMinute;
$('minuteList').onclick=()=>minuteList(minuteDesk);
$('minuteBack').onclick=()=>minuteCloseList(minuteDesk);
$('minuteIsland').onclick=()=>minuteFull(8);
$('minuteBeyond').onclick=()=>minuteFull(minuteDesk.view);
$('minuteRetry').onclick=$('minuteRehearse').onclick=()=>minuteRepeat(Math.min(7,minuteDesk.view));
$('minuteSeek').oninput=e=>minuteScrub(e.target.valueAsNumber);
$('minuteAction').onclick=e=>{if(!e.detail)minutePress();};
$('minuteVerse').onpointerdown=e=>{if(e.button===0&&e.isPrimary)minutePress();};
$('minuteScreen').addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||!minuteDesk?.playing||e.target.closest('button:not(#minuteAction),input'))return;
 e.preventDefault();minutePress();
});
