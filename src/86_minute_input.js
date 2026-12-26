function minuteKey(e){
 const d=minuteDesk;if(!d||d.busy||e.altKey)return;
 const k=e.code,activate=k==='Space'||k==='Enter';
 if(d.menu){
    if(k!=='Escape'&&k!=='KeyM')return;
    e.preventDefault();if(!e.repeat)minuteCloseList(d);return;
 }
 if(activate&&e.target.matches('button:focus-visible'))return;
 const arr=k==='ArrowLeft'||k==='ArrowRight';
 if(!arr&&!activate&&!['Home','End','KeyP','KeyM','KeyR','KeyF','KeyH','Escape','KeyJ','BracketLeft','BracketRight'].includes(k))return;
 e.preventDefault();
 if(!arr&&e.repeat)return;
 const r=d.reel;
 if(k==='Escape')leaveMinute();
 else if(k==='KeyP')minuteRoll(d);
 else if(activate)minutePress();
 else if(k==='KeyR')minuteRepeat(Math.min(7,d.view));
 else if(k==='KeyM')minuteList(d);
 else if(k==='KeyF')minuteFull(d.view);
 else if(k==='KeyH'){d.hide=!d.hide;minuteUI(d);}
 else if(k==='KeyJ'){minuteList(d);minutePrint(d);}
 else if(arr)minuteScrub(r.at+(k==='ArrowLeft'?-1:1)*(e.shiftKey?1:30));
 else if(k==='Home'||k==='End')minuteScrub(k==='Home'?0:MIN_END);
 else minuteSelect(clamp(d.view+(k==='BracketRight'?1:-1),0,7));
}
function minutePad(f){
 const d=minuteDesk,p=f.tap;
 if(!d||d.busy||d.menu)return;
 if(p&PAD.b)leaveMinute();
 else if(p&PAD.menu)minuteRoll(d);
 else if(p&PAD.a)minutePress();
 else if(p&PAD.x)minuteRepeat(Math.min(7,d.view));
 else if(p&PAD.y)minuteList(d);
 else if(p&PAD.view)minuteFull(d.view);
 else if(p&(PAD.lb|PAD.rb))minuteSelect(clamp(d.view+(p&PAD.rb?1:-1),0,7));
 else if(f.nav==='left'||f.nav==='right')minuteScrub(d.reel.at+(f.nav==='left'?-30:30));
}
function followMinuteLink(){
 if(mode!=='title'||document.querySelector('dialog[open]')||!location.hash.startsWith('#minute='))return;
 const item=minuteReadCode(location.hash.slice(8));
 if(item)openMinute(item,true);
 else{
    titlePaper('This minute is incomplete. Try another link or the original PNG.');
    titleDropTimer=setTimeout(()=>titlePaper(''),3500);
 }
}
addEventListener('hashchange',followMinuteLink);
