/* The bow is on loan. Remap only on the live beach, and keep each
   physical source independent so releasing space, touch or a controller
   cannot release somebody else's arrow. */
const noonHolds=new Set();
const noonActions=['bow','step','volley','jump','wing','fold'];
function holdHour(tag,on){
 if(on)noonHolds.add(tag);
 else noonHolds.delete(tag);
 IN.nock=+!!noonHolds.size;
}
function clearHours(){
 noonHolds.clear();IN.nock=0;
 for(const b of $('hourTouch').children)b.classList.remove('held');
}
function hourAction(which,source){
 const practicing=hourHolding();
 if(!practicing&&(mode!=='play'||!trip.noon))return false;
 if(!practicing&&!noonActive(trip.noon)){
    if(noonEnded(trip.noon))noonResult();
    else skipNoon();
    return false;
 }
 if(which==='bow'){
    IN.slash=1;holdHour(source,true);return true;
 }
 const k={jump:'jump',wing:'grab',step:'wing',volley:'gust',fold:'drop'}[which];
 if(k)IN[k]=1;
 return false;
}
const hourKeys={KeyJ:'bow',KeyK:'step',KeyR:'volley',Space:'jump',KeyE:'wing',KeyQ:'fold',KeyC:'fold'};
function noonKey(e){
 const k=e.code;
 if(mode==='noonEcho')return hourStudyKey(e);
 if(mode==='noon'){
    if(k==='Escape'||k==='KeyM'||k==='KeyP'){
       e.preventDefault();if(!e.repeat)noonBack();
    }else if(k==='Enter'||k==='Space'){
       if(e.repeat)e.preventDefault();
       else if(!$('noonSheet').contains(e.target)){
          e.preventDefault();$('hourMain').click();
       }
    }
    return true;
 }
 if(mode!=='play'||!trip.noon)return false;
 if(k==='Tab'||k==='F11')return false;
 e.preventDefault();
 if(padUI)padMode(false);
 if(touchUI&&!TOUCHY&&store.get('deckle-touch')!==true)setTouch(false);
 if(KEY[k])down.add(KEY[k]);
 else if(!e.repeat){
    if(k==='Escape'||k==='KeyP'||k==='KeyM')pause();
    else if(k==='KeyV')enterPhoto();
    else if(hourKeys[k])hourAction(hourKeys[k],k);
    else if(k==='Enter'&&!noonActive(trip.noon))hourAction('skip');
 }
 return true;
}
function noonPad({tap,lift}){
 if(lift&PAD.x)holdHour('pad',false);
 if(tap&PAD.rs){enterPhoto();return;}
 for(const [i,raw] of [PAD.x,PAD.b,PAD.lb,PAD.a,PAD.y,PAD.rb].entries()){
    if(tap&raw){
      const intro=!noonActive(trip.noon);
      hourAction(noonActions[i],'pad');
      if(intro)return;
    }
 }
}
function noonRead(pad,actor=P){
 const f=(a,b)=>+(down.has(a)||down.has(b));
 IN.x=clamp(f('r','cr')-f('l','cl')+stick.mx+pad.x,-1,1);
 IN.y=clamp(f('f','cu')-f('b','cd')+stick.my+pad.y,-1,1);
 IN.sprint=pad.run||down.has('run')||stick.far&&actor.state!=='glide';
 IN.lookAtSail=false;
}
function noonPressMouse(e){
 if(mode==='noonEcho')return hourStudyMouse(e);
 if(mode!=='play'||!trip.noon||touchUI)return false;
 if(e.button===0||e.button===2)hourAction(e.button===0?'bow':'step','mouse');
 e.preventDefault();
 return true;
}
function noonWire(){
 for(const node of $('hourTouch').children){
   const release=e=>{
      if(noonHolds.has(e.pointerId))holdHour(e.pointerId,false);
      node.classList.remove('held');
   };
   node.addEventListener('pointerdown',e=>{
      if(!hourHolding()&&(mode!=='play'||!trip.noon))return;
      e.preventDefault();
      try{node.setPointerCapture(e.pointerId);}catch{}
      node.classList.add('held');hourAction(node.dataset.hour,e.pointerId);
   });
   for(const k of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(k,release);
 }
 $('hourSkip').onclick=()=>hourAction('skip');
}
noonWire();
