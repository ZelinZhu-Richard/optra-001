/* A single-star lesson is a branch with no tape and no finish line.
   Accept steering during the count. Discard a held beat from the menu. */
function morrowWait(f,dt){
 const d=f.drill;
 if(d.count<=0)return false;
 const size=canvas.width+'x'+canvas.height;
 if(d.size!==size){
    morrowResetPose(f.q);morrowPaint(f.q,.2);sparkWords(f.q);morrowLap(f);
    d.size=size;
 }
 d.count=Math.max(0,d.count-Math.min(.1,dt));
 const beat=Math.ceil(d.count/.55);
 if(beat!==d.pulse){
    d.pulse=beat;
    show('morrowCount',!!beat);
    setText('morrowCount',beat?morrowStation(d.i)+'   ·   '+beat:'');
    hillVoices(()=>tine(scaleFor()(beat?5:9),.044,0,.45));
 }
 return true;
}
function morrowDone(f){
 const {q,drill:d}=f;
 const grade=d.i===6?(q.save?Math.max(0,q.save):null):q.marks[d.i]??null;
 if(grade===null)return false;
 if(d.result===null){
    d.result=grade;d.until=q.tick+(d.i===6?124:86);
    if(!d.study){
       setText('morrowCount',morrowGrade(d.i,grade));
       show('morrowCount',true);
    }
 }
 if(q.tick<d.until&&!morrowStudyReady(d.study))return false;
 if(d.follow&&morrowStudyReady(d.study))return morrowRescueJoin(f);
 morrowFinish(f,false);return true;
}
function morrowGrade(i,n){
 return i===6?['Vesper caught it','Early catch · 1','Silver catch · 2'][n]:
    ['Missed','Rim · 1','Centre · 2'][n];
}
function morrowShowTrial(d,score){
 const v=d.viewer;
 const i=v.station,was=morrowStars(morrowCard(d))[i];
 const hint=$('morrowHint');
 hint.firstElementChild.textContent=morrowGrade(i,score);
 hint.lastElementChild.textContent=score>was?'Up '+(score-was)+' in practice. Race again to make it count.':
    score===2?'Clean pass. Pick another star or race again.':'Practice only. Try again or watch the approach.';
 v.trial=true;
}
function morrowNodes(){
 return Array.from($('morrowBoard').querySelectorAll('button:enabled,input:enabled')).filter(b=>b.getClientRects().length);
}
function morrowNav(dir,tab=false){
 const list=morrowNodes();
 if(!list.length)return;
 const from=list.indexOf(document.activeElement);
 if(tab){
    const i=(from+dir+list.length)%list.length;
    morrowFocus(list[i]);return;
 }
 const target=padTarget(list.map(b=>b.getBoundingClientRect()),from,dir);
 morrowFocus(list[target]);
}
function morrowKey(d,e){
 if(d.viewer?.cover){morrowFeatherKey(d,e);return;}
 if(d.still){sunPrintKey(d,e);return;}
 const code=e.code,move=KEY[code];
 const v=d.viewer,focus=document.activeElement;
 const lateral=move==='cl'||move==='cr'||move==='l'||move==='r';
 const step=move==='cl'||move==='l'?-1:1;
 if(code==='Tab')morrowNav(e.shiftKey?-1:1,true);
 else if(e.repeat&&!move)return;
 else if(code==='Escape')morrowExit(d);
 else if(v&&(code==='KeyP'||code==='Space'&&!focus.matches('button')))morrowToggle(d);
 else if(v&&/^Digit[1-7]$/.test(code))morrowJump(d,Number(code[5])-1);
 else if(v&&code==='KeyF')sunPrintOpen(d);
 else if(v&&code==='KeyR')morrowStart(d,v.station);
 else if(!v&&code==='KeyR')morrowStart(d);
 else if(v&&lateral)morrowSeekTo(d,d.tick+step*(e.shiftKey?1:30));
 else if(lateral&&!d.finish)morrowSelect(d,step);
 else if(move)morrowNav(lateral?(step>0?'right':'left'):move==='f'||move==='cu'?'up':'down');
 else if((code==='Enter'||code==='Space')&&!focus.matches('button')){
    if(v)morrowToggle(d);else morrowStart(d);
 }else return;
 e.preventDefault();
}
function morrowPad(d,f,dt=1/60){
 if(d.viewer?.cover){morrowFeatherPad(d,f);return;}
 if(d.still){sunPrintPad(d,f,dt);return;}
 const {nav,tap}=f,v=d.viewer;
 if(tap&PAD.b){morrowExit(d);return;}
 if(tap&(PAD.lb|PAD.rb)){
    const step=tap&PAD.lb?-1:1;
    if(v)morrowJump(d,v.station+step);
    else morrowSelect(d,step);
    return;
 }
 if(v&&tap&(PAD.x|PAD.menu)){morrowToggle(d);return;}
 if(v&&tap&PAD.y){morrowStart(d,v.station);return;}
 if(tap&PAD.a){
    const b=document.activeElement;
    if($('morrowBoard').contains(b)&&b.matches('button'))b.click();
    else if(v)morrowToggle(d);
    else morrowStart(d);
    return;
 }
 if(nav){
    if(v&&document.activeElement===$('morrowSlide')&&(nav==='left'||nav==='right')){
       morrowSeekTo(d,d.tick+(nav==='right'?30:-30));
    }else morrowNav(nav);
 }
}
