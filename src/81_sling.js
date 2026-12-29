/* Two paths from the same patch of sand. Ordinary actions keep
   priority if Tuck has moved, picked something up or lit the grate. */
let slingDressed=false;
function slingOffer(){
 return !CALM&&slingReady()&&!pickupTarget()&&!activeDelivery()&&!atCarbonSignal()&&!atLineStop()&&!nearWild();
}
function setTextSlingKey(){
 const cap=$('sparkRescue').firstElementChild,k=padUI?'Y':'E';
 if(cap.textContent!==k)cap.textContent=k;
}
function slingUndress(){
 slingDressed=false;document.body.classList.remove('onThread');
 $('pJump').classList.remove('silverRoll');
 show('slingLesson',false);setText('pJump','Jump');
}
function slingWords(q){
 const n=q.tick,k=touchHints()&&!padUI?'':key('Space','Roll')+'   ';
 if(n>=334)return '';
 if(q.roll)return slingGrade(q)===2?'Perfect roll':'Through the ink';
 if(n>slingLate)return 'Vesper shielded you';
 return k+(n>=slingSilver?'Roll now!':'Roll on silver');
}
function slingGuide(q){
 if(!slingDressed){
    slingDressed=true;
    document.body.classList.add('onThread');
    for(const id of ['region','say','note'])$(id).classList.remove('on');
    sayT=regionClock=regionTime=0;sayLast='';markerPoint=null;
    show('marker',false);hideWildHud();wickPutAway();
    $('pGrab').classList.remove('slingOffer');
 }
 const n=q.tick;
 const silver=slingWindow(n)===2&&!q.roll;
 const win=q.roll&&slingGrade(q)===2;
 const rail=$('slingLesson');
 show('slingLesson',n<334);
 rail.classList.toggle('shining',!!(silver||win));
 setText('slingWord',slingWords(q));
 setText('slingDrop',touchHints()&&!padUI||n>=slingEarly?'':key('Q','Let go')+'   Let go');
 show('slingBeat',n<=slingStrike+3&&!q.roll&&!CALM);
 rail.style.setProperty('--close',(47*(1-ss(34,slingSilver,n))).toFixed(3)+'%');
 if(touchUI){
    show('pDrop',true);setText('pDrop','Let go');
    show('pJump',true);setText('pJump','Roll');
    $('pJump').classList.toggle('silverRoll',silver);
 }
}

onSling=(action,q)=>{
 if(mode!=='play')return;
 slingVoice(action,q);
 if(action==='draw')slingWindup(q);
 if(action==='post'||action==='release'){
    slingOff();
    if(slingDressed)slingUndress();
    if(action!=='post'||journal.duels.kite||!canChallenge(0)||nearestGuardian()!==0)return;
    inviteGuardian(0);
    if(mode==='duelReady'&&duel){
       startContest();
       duel.thread={grade:slingGrade(q),age:0};
    }
 }
};
