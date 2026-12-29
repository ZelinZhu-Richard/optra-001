/* On the doorstep the clock can run forever. The last handoff belongs
   to the player, even on a guided flight. */
function wickLanding(f){
 if(!f||f.part!=='sky')return;
 wickRelease();silenceWeather();wickRemoveFlight(f.view);f.view=null;
 f.part='door';f.arrive=0;f.gift=-1;
 for(const id of ['wickTicket','wickSkyTitle','wickInput','wickVoice','wickHands','wickReward','wickGive'])show(id,false);
 show('wickDoorText',true);
 f.door=wickDoorScene(f);
 wickDoorFrame(f,0);
}
function wickDoorFrame(f,dt){
 if(f.part==='reply'){
    if(!f.q.calm){f.arrive+=dt;f.after+=dt;}
    wickThreshold(f);return;
 }
 f.arrive+=dt;
 const t=f.arrive,calm=f.q.calm;
 if(f.sent){
    const old=f.gift;
    f.gift+=dt;
    if(old<1.323&&f.gift>=1.323)wickDoorSound('lit',f);
    if(old<1.731&&f.gift>=1.731)show('wickDoorSkip',true);
    if(old<5.857&&f.gift>=5.857)wickDoorSound('choir',f);
    if(f.gift>=(calm?6.983:11.694)){wickFinish(f);return;}
 }
 const g=f.gift,ready=!f.sent&&t>=(calm?.16:1.947);
 if(ready)$('wickGive').querySelector('kbd').textContent=padUI?'A':'E';
 if(ready&&$('wickGive').hidden){
    show('wickGive',true);
    if(padUI)padFocus($('wickGive'));
 }
 const line=f.sent?
    g<.797?'':g<3.31?'“There it is.”':g<7.098?journal.seen?'“Seven lights now. Come in, Tuck.”':'“I’ll leave it on for the last courier.”':''
    :calm||t>1.276?'“I thought I’d given you the last of it.”':'North sorting house';
 setText('wickCaption',line);
 $('wickIris').style.opacity=calm?0:ss(.756,.08,t);
 if(!f.sent&&!calm&&t>=.374&&!f.opened){wickDoorSound('key',f);f.opened=true;}
 $('wickShade').style.setProperty('--bars',calm?'0':(ss(11.71,8.43,g)*Math.min(4.173,3.765*innerWidth/innerHeight)).toFixed(2)+'vh');
 wickThreshold(f);
}
function wickHandOver(f){
 if(!f||f.part!=='door'||f.paused)return;
 if(f.sent){
    if(f.gift>=1.731)wickFinish(f);
    return;
 }
 if($('wickGive').hidden||!isAdventure()||mode!=='homeFlight')return;
 const {q,d}=f,prior=journal.wick?.sent;
 f.first=!prior;f.record=!prior||q.score>prior.best;
 if(!wickSend(journal,d,q.names,q.score))return;
 f.gift=0;f.sent=true;
 saveRun();wickRelease();wickDoorSound('promise',f);
 show('wickGive',false);canvas.focus({preventScroll:true});
}
function wickFinish(f){
 if(!f?.sent||f!==wickTrip||f.part!=='door')return;
 if(f.paused)wickPause(false);
 f.part='reply';f.gift=12;f.after=0;
 wickRelease();show('wickTools',false);show('wickDoorText',false);
 $('wickShade').style.setProperty('--bars','0');
 const {q}=f,sent=journal.wick.sent;
 const seals=q.names.map(voice=>wickSeal(wickVoice(voice))).join('');
 $('wickCancel').innerHTML=seals;
 setText('wickSigned',(q.score===36?'Perfect delivery':journal.seen?'All seven lights':'North sorting house')+'  ·  '+sent.count);
 setText('wickLetterTitle',journal.seen?'A window for Tuck':'Dear Tuck,');
 const reply=journal.seen?'All six of us were watching for you. We folded this one together. It’s your turn to be seen from home.':
    'My key went straight into the lock tonight. I could see the little scratches where I used to miss.';
 setText('wickPostscript',reply+'\n\n'+(sent.worn?'I made a second lantern for your bag. Take the long way back.':'Your own little lantern is waiting in my letter.')+'\n\n— The night clerk');
 const rank=q.score===36?'All eighteen perfect':f.record&&!f.first?'New best':q.best+' in a row';
 setText('wickScore',q.score+' / 36  ·  '+rank+(lastSaved?'':'  ·  Save unavailable'));
 show('wickReceipt',true);$('wickReceipt').scrollTop=0;
 wickNavigate(0);wickThreshold(f);
}
function wickDoorSound(event,f){
 hillVoices(()=>{
    const face=scaleFor();
    if(event==='key'){
       noise(.42,.095,'bandpass',636,346,1.7);
       tine(face(10),.024,.052,.553);tine(face(8),.021,.122,.537);
    }else if(event==='promise'){
       noise(.276,.065,'lowpass',676,176,.56);
       paperVoice(4,0,.038,2.341,.074,.239);
    }else{
       const band=event==='choir';
       const notes=band?journal.seen?[-2,2,4,5,7,10]:[0,2,5,7]:[-2,0,5,9];
       for(const [i,n] of notes.entries()){
          paperVoice(f.q.knots[i%3*6].verse,n,i*(band?.346:.136),3.846,.061,(i-2)*.216);
       }
       tine(face(band?7:5),.046,.111,2.63);
    }
 });
}
