const tinDesk={q:null,acc:0,held:new Set(),target:null,from:'journal',finger:-1,stick:0,state:'',variant:0,dial:false};
function holdTin(){
 const a=tinDesk;
 a.held.clear();a.stick=0;a.finger=-1;a.target=null;a.dial=false;
}
function tinStory(from){
 if(!canUseGifts()||journal.rain.seals!==7||!['talk','pause','tin'].includes(mode))return;
 if(mode==='talk')endTalk('mail');
 tinDesk.from=from;holdTin();tinDesk.acc=0;tinDesk.state='';
 const q=tinDesk.q=newTin(tinDesk.variant++%6);
 q.calm=CALM;
 switchTo('tin');startSound();tinFrame(0);
 $('tinWatch').focus({preventScroll:true});
}
function closeTin(){
 if(mode!=='tin')return;
 const from=tinDesk.from;
 holdTin();tinDesk.q=null;tinDesk.state='';
 switchTo('play');moveCamera(0);draw(0);clearHands();saveRun();
 if(from==='street'){grabMouse();guidance(0);}
 else{
    streetReturn=true;pause('mail');
    if($('tinShow'))$('tinShow').focus();
 }
}
function toggleTin(){
 const q=tinDesk.q;if(!q||q.stage>=3)return;
 holdTin();q.watch=!q.watch;
 if(q.watch)sfx('open');else sfx('shut');
 tinCaption(q);
}
function tinSound(note){
 if(!AC||muted||AC.state!=='running')return;
 if(note.startsWith('chime')){
    // A short brass impact. Each hanging bell has its own size and decay.
    const j=Number(note[5]),f=[529,377,673][j];
    noise(.087,.078,'highpass',1840,4670,1);
    for(const [a,b,c]of [[1,1,.104],[1.53,.56,.044],[2.72,.48,.038],[4.551,.36,.024]]){
       tone(f*a,f*a*.9986,b*(j===1?1.49:1.16),c,'sine',0,1);
    }
 }else if(note==='lens'||note==='dock')sfx('open');
 else if(note==='miss')sfx('splash');
 else if(note==='fish')sfx('spool');
 else if(note==='found'||note==='gate')sfx('ringKite');
 else if(note==='bells')sfx('sail');
 else if(note==='credit')sfx('letter');
}
function tinFrame(dt){
 const a=tinDesk,q=a.q;if(!q)return;
 const held=(k,l)=>+(a.held.has(k)||a.held.has(l));
 const control={x:held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')||a.stick,target:a.target};
 const before=q.stage;
 a.acc+=Math.min(.15,dt);
 while(a.acc>=tinStep){
   tinNext(q,control);a.acc-=tinStep;
   if(q.stage!==before){holdTin();a.acc=0;break;}
 }
 for(const n of q.notes)tinSound(n);
 q.notes.length=0;
 if(q.stage===4&&q.stage!==before){
    journal.rain.saw=true;saveRun();
 }
 if(dt===0||before<4){frameNo++;paintTin(q);}
 tinCaption(q);
 if(q.stage!==before&&q.stage===4)$('tinBack').focus({preventScroll:true});
}
const tinNumbers=['First letter','Second letter','Third letter','Home'];
function tinCaption(q){
 const i=q.stage,t=q.t;
 let line='',how='';
 const watch=q.watch,ready=tinOrderReady(q);
 if(!i){
    line=q.passed?'“That little speck of green. I was waving.”':'Find the green mitten. Hold the light there.';
    if(!q.passed&&!watch)how=padUI?'Move the left stick':touchUI?'Drag the brass sight':'Drag the sight or use ← →';
 }else if(i===1){
    line=q.gate===3?'“A fish showed me the way home.”':q.oops?'Try the same lanterns again.':'Lead the boat between the lanterns.';
    if(q.gate<3)how=(watch?'':(padUI?'Left stick':touchUI?'Drag the kite':'Drag or use ← →')+'   ·   ')+Math.min(3,q.gate+(q.safe>0?1:0))+' of 3 gates';
 }else if(i===2){
    if(q.oops)line='Listen again. Watch the light on each bell.';
    else if(q.heard===3)line='“One, two, three. There was the shore.”';
    else if(q.shown<3||!ready&&q.heard===0)line='Remember the order of the bells.';
    else line='Ring the bells in the same order.';
    if(!q.oops&&q.heard<3){
       if(q.heard)how='Answered   ·   '+q.order.slice(0,q.heard).map(k=>k+1).join('   ');
       else if(ready)how=watch?'':padUI?'Choose with ← →    ·    A to ring    ·    Y to listen':tinDesk.dial?'← → to choose   ·   Enter to ring   ·   R to listen':'Choose a bell or press 1, 2 or 3';
       else if(q.echo>=0)how='Bell '+(q.echo+1);
       else how='One mark on the left. Three on the right.';
    }
 }else if(i===3){
    line=t<3.22?'“I know this boat.”':t<6.86?'“I kept the other mitten under my pillow.”':
       t<9.584?'“I was six when I wrote those letters.”':'“Today I got to deliver them.”';
    if(t>=9.584)how='— Tuck';
 }else if(i===4){
    line='Three letters, delivered at last.';how='Tuck  ·  Flyleaf Beach';
 }
 if(i===0||i===1)$('tinPull').value=String(q.aim);
 const key=[i,line,how,q.watch,+tinDesk.dial,+padUI,+muted,+ready,q.bell,q.heard,q.echo,q.gate,q.passed>0,q.oops>0,q.pulse.findIndex(p=>p>.4)].join('|');
 if(key===tinDesk.state)return;
 tinDesk.state=key;
 setText('tinLine',line);setText('tinHelp',how);
 setText('tinChapter',tinTitles[Math.min(3,Math.max(0,i))]);
 setText('tinAct',tinNumbers[Math.min(3,Math.max(0,i))]);
 show('tinTitle',i>=0&&i<3);show('tinHands',i>=0);show('tinHelp',!!how);
 show('tinWatch',i<3);setText('tinWatch',watch?'Take over':'Watch');
 $('tinSound').querySelector('use').setAttribute('href',muted?'#iMute':'#iSound');
 $('tinSound').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
 show('tinPull',!watch&&(i===0&&!q.passed||i===1&&q.gate<3));
 $('tinPull').setAttribute('aria-label',i?'Steer the kite':'Move the brass sight');
 show('tinAnswer',i===2&&q.heard<3&&!watch);
 for(const [j,b] of [...$('tinAnswer').querySelectorAll('[data-chime]')].entries()){
    b.disabled=!ready;
    b.classList.toggle('chosen',(padUI||tinDesk.dial)&&q.bell===j&&ready);
    b.classList.toggle('lit',q.pulse[j]>.4);
 }
 $('tinListen').disabled=!ready;
 show('tinEnd',i===4);setText('tinBack',tinDesk.from==='street'?'Return to island':'Back to journal');
}
function tinKey(e){
 const q=tinDesk.q,k=e.code;if(!q)return;
 if(k==='Tab'){
    tinDesk.dial=false;
    const options=[...$('theatre').querySelectorAll('button:enabled,input')].filter(n=>n.getClientRects().length);
    const i=options.indexOf(document.activeElement);
    options[i<0?(e.shiftKey?options.length-1:0):(i+(e.shiftKey?-1:1)+options.length)%options.length]?.focus();
    e.preventDefault();return;
 }
 if((k==='Enter'||k==='Space')&&e.target.closest('button')&&e.target.getClientRects().length&&
    !(tinDesk.dial&&q.stage===2))return;
 if(k==='Escape'){e.preventDefault();if(!e.repeat)closeTin();return;}
 if(k==='KeyV'||k==='Space'&&q.stage!==2){
    e.preventDefault();if(!e.repeat){if(q.stage===4)closeTin();else toggleTin();}
    return;
 }
 if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k)){
    e.preventDefault();
    if(q.stage<2){
       if(q.watch)toggleTin();
       tinDesk.target=null;tinDesk.held.add(k);
    }else if(q.stage===2&&!e.repeat){
       if(q.watch)toggleTin();
       const focused=e.target.closest('[data-chime]');
       if(!tinDesk.dial&&focused)q.bell=+focused.dataset.chime;
       q.bell=(q.bell+(k==='ArrowLeft'||k==='KeyA'?2:1))%3;
       tinDesk.dial=true;
       if(tinOrderReady(q))$('tinAnswer').querySelectorAll('[data-chime]')[q.bell].focus({preventScroll:true});
       else $('theatre').focus({preventScroll:true});
    }
    return;
 }
 if(q.stage===2&&!e.repeat){
    if(k==='KeyR'&&tinOrderReady(q))tinAgain(q);
    if(k==='Enter'||k==='Space'||k==='KeyE'||/^(Digit|Numpad)[123]$/.test(k)){
       if(q.watch)toggleTin();
       e.preventDefault();
       tinStrike(q,/\d$/.test(k)?+k.slice(-1)-1:q.bell);
    }
 }
}
function tinPad(f){
 const q=tinDesk.q;if(!q)return;
 if(f.tap&(PAD.b|PAD.menu)){closeTin();return;}
 if(f.tap&PAD.x)toggleTin();
 if(q.stage<2){
    if(f.x){
       if(q.watch)toggleTin();
       tinDesk.target=null;
    }
    tinDesk.stick=f.x;
 }else if(q.stage===2){
    if(f.nav==='right'||f.nav==='left')q.bell=(q.bell+(f.nav==='right'?1:2))%3;
    if(f.tap&PAD.a){if(q.watch)toggleTin();tinStrike(q,q.bell);}
    if((f.tap&PAD.y)&&tinOrderReady(q))tinAgain(q);
 }else if(q.stage===4&&f.tap&PAD.a)closeTin();
 else if(q.stage===4&&f.tap&PAD.y)tinStory(tinDesk.from);
}
function pointTin(e){
 const q=tinDesk.q;
 if(!q||q.stage<0||q.stage>2||q.watch)return;
 const x=e.clientX,y=e.clientY;
 const point=(a,b,c)=>{
    const v=V3.set(a,b,c).project(tinhouse.eye);
    return [(v.x*.5+.5)*innerWidth,(.5-.5*v.y)*innerHeight];
 };
 if(q.stage===2){
    if(e.type!=='pointerdown'||!tinOrderReady(q))return;
    const radius=Math.max(34,Math.abs(point(1.584,4.93,1.38)[0]-point(0,4.93,1.38)[0]));
    for(let j=0;j<3;j++){
       const [u,v]=point((j-1)*3.509,(j===1?4.929:5.597),1.38);
       if(Math.hypot(x-u,y-v)<radius*1.046){q.bell=j;tinStrike(q,j);break;}
    }
    return;
 }
 // A tap on the water refers to the plane of the moving gate.
 // A higher drag follows the kite, closer to the camera.
 const eye=tinhouse.eye,water=q.stage===1&&y>=point(0,2.718,1.18)[1];
 const z=q.stage===0?tinTrack(q):water?tinGateZ(q):1.189;
 const ray=V3.set(2*x/innerWidth-1,1-2*y/innerHeight,.5).unproject(eye).sub(eye.position);
 if(Math.abs(ray.z)<1e-6)return;
 const depth=(z-eye.position.z)/ray.z;
 if(depth>0)tinDesk.target=clamp((eye.position.x+ray.x*depth)/tinRange,-1,1);
}
$('theatre').addEventListener('pointerdown',()=>{tinDesk.dial=false;},true);
$('tinPlay').onpointerdown=e=>{
 if(!e.isPrimary)return;
 tinDesk.finger=e.pointerId;$('tinPlay').setPointerCapture(e.pointerId);pointTin(e);
};
$('tinPlay').onpointermove=e=>{if(tinDesk.finger===e.pointerId)pointTin(e);};
$('tinPlay').onlostpointercapture=()=>{tinDesk.finger=-1;};
$('tinPull').oninput=e=>{tinDesk.target=+e.target.value;};
$('tinAnswer').onclick=e=>{
 const b=e.target.closest('[data-chime]');
 if(b&&tinDesk.q){tinDesk.q.bell=+b.dataset.chime;tinStrike(tinDesk.q,+b.dataset.chime);}
};
$('tinListen').onclick=()=>tinAgain(tinDesk.q);
$('tinWatch').onclick=toggleTin;
$('tinSound').onclick=()=>{toggleAudio();if(!muted)startSound();tinCaption(tinDesk.q);};
$('tinLeave').onclick=$('tinBack').onclick=closeTin;
$('tinReplay').onclick=()=>tinStory(tinDesk.from);
