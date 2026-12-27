/* Phones play in landscape. A browser page cannot turn an iPhone, so an
   upright phone pauses the game and asks. Where the browser can hold an
   orientation (mostly Android), one tap goes full screen and turns it.
   Tablets and desktop windows keep both shapes. */
const UPRIGHT='(pointer: coarse) and (orientation: portrait) and (max-width: 599px)';
const sideways={wait:false,hushed:false};
const canTurnScreen=()=>!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen&&screen.orientation?.lock);
async function turnScreen(){
 try{
   if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
   await screen.orientation.lock('landscape');
   return true;
 }catch{return false;}
}
function holdUpright(){
 if(sideways.wait)return;
 sideways.wait=true;
 // The same path as leaving the tab: every mode pauses and lets go of its keys.
 dispatchEvent(new Event('blur'));
 clearHands();
 sideways.hushed=AC?.state==='running';
 if(sideways.hushed)AC.suspend();
 show('turnPhoneNow',canTurnScreen());
 if(!$('turnPhone').open)$('turnPhone').showModal();
}
function playSideways(){
 if(!sideways.wait)return;
 sideways.wait=false;
 $('turnPhone').close();
 pace.mode='';Q.samples=[];Q.skip=9;
 if(sideways.hushed&&AC&&!document.hidden)AC.resume();
 sideways.hushed=false;
}
function watchSideways(){
 const upright=matchMedia(UPRIGHT),check=()=>upright.matches?holdUpright():playSideways();
 upright.addEventListener('change',check);
 $('turnPhone').addEventListener('cancel',e=>e.preventDefault());
 // Some browsers let a second Back or Esc close a dialog anyway.
 $('turnPhone').addEventListener('close',()=>{if(sideways.wait)$('turnPhone').showModal();});
 $('turnPhoneNow').onclick=async()=>{
   if(await turnScreen())return;
   show('turnPhoneNow',false);
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 };
 check();
}
