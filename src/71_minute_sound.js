/* Deckle's glass, reeds and punched strip. One seven-second bar per
   scene, and a tail at the summit. A strike can land between pulses. */
function minuteQuiet(d){
 silenceWeather();
 const b=d.bus;if(!b)return;
 for(const node of [b.out,b.wet])node.gain.setTargetAtTime(0,AC.currentTime,.024);
 d.bus=null;
}
function minuteVoices(d,play){
 if(!AC||AC.state!=='running'||muted)return;
 const dry=OUT,wet=WET;
 if(!d.bus){
    const out=AC.createGain(),rv=AC.createGain();
    out.connect(dry);rv.connect(wet);rv.gain.value=.87;
    d.bus={out,wet:rv};
 }
 try{OUT=d.bus.out;WET=d.bus.wet;play();}
 finally{OUT=dry;WET=wet;}
}
function minuteBeat(i,k){
 const tune=tuneLine(),chord=[0,2,-1,0,3,1,-2,3,0][i],s=scaleFor();
 const pan=.41*Math.sin(k*1.19+i*.47);
 if(k===0){
    paperVoice(3,chord,0,3.21,.077,-.18);
    paperVoice(4,chord+3,.057,2.63,.047,.32);
    if(i>0){
       noise(.57,.108,'bandpass',824,3367,.68);
       noise(.305,.161,'lowpass',2106,472,.6,.26);
       paperDrum(.53,.406);
    }
 }
 if(i===8){
    if(k===1){
       for(const [n,p] of [0,3,6,10,9].entries())tine(s(p),.079,.156*n,2.41);
       paperVoice(0,8,.205,2.55,.044,-.61);
    }
    if(k===2)paperVoice(3,5,0,2.68,.059,.23);
    if(k===4)paperVoice(1,10,0,1.56,.041,-.27);
    return;
 }
 if(k===7||k===10)paperVoice(3,chord+(k===7?2:0),.008,2.08,.078,.26);
 if(k===1||k===4||k===8||k===10||k===11){
    const n=tune[(k+i*2)%tune.length];
    if(n!=null)paperVoice([1,0,4,5,2,2,4,0][i],clamp(n+chord,1,10),.014,1.31,.042,pan);
 }
 if(k===3||k===8||k===12)paperDrum(i===6?.65:.371);
 if(k===5)noise(.41,.055,'bandpass',510,2200,.87);
 if(k===6){tine(s(8),.083);tine(s(11),.042,.073,.46);}
 if(i===3&&k%2===0)tone(475,330,.045,.064,'triangle',.205);
 if(i===6&&k%2)noise(.33,.119,'lowpass',441,119,.93,.131);
 if(i===0&&k===1){noise(.116,.293,'highpass',3060,6389,.69);noise(.55,.121,'bandpass',1421,612);}
 if(i===2&&k===2)foxCall(2);
 if(i===4&&k===2)noise(.63,.155,'bandpass',1131,467,.69,.12);
}
function minuteHit(i,what){
 if(what==='press'){
    paperDrum(.46);tone(554,884,.11,.039,'triangle');return;
 }
 if(what==='win'){
    const s=scaleFor();
    for(const [k,n] of [5,8,9].entries())tine(s(n),.043,k*.078,.69);
    return;
 }
 sweepQuill(.691);
 if(i===0||i===1||i===7)noise(.53,.187,'lowpass',476,2526,.68,.105);
 else if(i===2)tone(713,283,.261,.13,'triangle',.035,.43);
 else if(i===3)paperVoice(1,7,0,.75,.072,.21);
 else if(i===4)noise(.67,.148,'bandpass',761,2049,.46);
 else if(i===5)tone(135,489,.381,.149,'sine',.047,.37);
 else if(i===6){noise(.391,.238,'bandpass',965,206,.7);paperDrum(.87,.14);}
}
function minuteAir(i,k){
 const exposed=i===1||i===5||i===6||i===7,peak=ss(6,11,k);
 setLoop('wind',exposed?.162+.054*peak:.082,exposed?450+362*peak:377);
 setLoop('hiss',i===0?.105:i===6?.167:.038,i===0?768:1220);
 setLoop('sea',i===4?.121:.012,448);
 setLoop('roar',i===0||i===8?.151:i===6?.243:.037,230);
 setLoop('portLeaf',i===7?.128+.03*Math.sin(k*.67):0,1145);
 setLoop('starLeaf',i===7?.127-.03*Math.sin(k*.67):0,1275);
}
function minuteTrigger(d,hit){
 minuteVoices(d,()=>minuteHit(d.view,hit));
}
function minuteSound(d,prev,was){
 const r=d.reel,{m,at}=r,i=d.view;
 minuteVoices(d,()=>{
    const k=Math.floor((at-i*MIN_CUT)/60);
    if(!prev||Math.floor(at/60)!==Math.floor(prev/60))minuteBeat(i,k);
    if(i<8){
       const press=i*MIN_CUT+minutePulse(r.hands[i]);
       if(prev<=press&&at>press)minuteHit(i,'fly');
       if(minuteResult(r)===2&&!was)minuteHit(i,'win');
    }
    minuteAir(i,k);
 });
}
