function crewLastQuiet(d){
 crewSilence(d);d.post.music=null;
}
function crewLastSheet(d,pane,focus=''){
 const p=d.post;
 if(p.printing)return;
 crewLastQuiet(d);crewLastHands(d);
 if(pane==='end'||pane==='shelf'&&p.play)p.challenges=true;
 p.pane=pane;p.peek=d.age+4;
 crewLastLayout(d);
 if(focus)crewLastMenu(d,focus);
}
function crewLastPause(d,away=false){
 const p=d.post;
 if(p.pane||p.printing)return;
 if(p.play&&!p.echo)crewLastSheet(d,p.play.result?'result':'rest');
 else if(away)crewLastHold(d,true);
 else crewLastSheet(d,p.echo?'replay':'shelf');
}
function crewLastHold(d,yes=!d.post.hold){
 const p=d.post;
 if(p.pane||p.printing||p.play&&!p.echo)return;
 if(!yes&&p.tick===CREW_LAST_END&&!p.echo){crewLastFilm(d,0);return;}
 if(!yes&&p.echo&&p.play.age===p.echo.age){crewLastPlayBack(d,p.echo,!!p.echo.borrowed);return;}
 if(yes)crewLastQuiet(d);
 else if(!muted)startSound();
 p.hold=yes;p.peek=d.age+3.9;p.deep=false;
 d.dirty=true;
 crewLastLabels(d);
}
function crewLastContinue(d){
 const p=d.post;
 if(!muted)startSound();
 p.pane='';p.hold=false;p.deep=false;p.peek=d.age+3.9;
 if(p.play&&!p.echo&&p.play.result){crewLastFilm(d,p.tick);return;}
 crewLastLayout(d);
}
function crewLastBack(d){
 const p=d.post;
 if(p.printing)return;
 if(!p.pane)crewLastPause(d);
 else if(p.pane==='end')crewLastLeave(d);
 else if(['result','watched'].includes(p.pane))crewLastFilm(d,p.tick);
 else crewLastContinue(d);
}
function crewLastAction(d,key){
 const p=d.post;
 if(!key||p.printing)return;
 const [what,j]=key.split('-');
 switch(what){
    case 'take':crewLastTake(d);break;
    case 'full':crewLastTake(d,true);break;
    case 'resume':crewLastContinue(d);break;
    case 'watch':crewLastFilm(d,p.tick);break;
    case 'exit':crewLastLeave(d);break;
    case 'start':crewLastFilm(d,0);break;
    case 'card':crewLastSave(d);break;
    case 'movie':minuteLaboratory(d);break;
    case 'pick':{
       p.challenges=j==='1';
       crewLastMenu(d,key);break;
    }
    case 'cut':{
       const i=+j;if(!Number.isInteger(i)||i<0||i>7)return;
       crewLastFilm(d,CREW_LAST_TIMES[i]);
       if(p.challenges)crewLastTake(d,true);
       break;
    }
    case 'adventure':crewLastLeave(d);begin(!!saved());break;
    case 'next':crewLastFilm(d,p.m.i===7?CREW_LAST_TIMES[7]+819:CREW_LAST_TIMES[p.m.i+1]);break;
    case 'shelf':crewLastSheet(d,'shelf');break;
    case 'retry':crewLastAgain(d);break;
    case 'rewind':crewLastAgain(d,360);break;
    case 'replay':{
       if(!p.play)return;
       const x=p.echo||p.play;
       crewLastPlayBack(d,x,!!x.borrowed);
       break;
    }
    case 'assist':{
       p.guide=!p.guide;
       if(p.play&&!p.echo)p.play.guide=p.guide;
       crewLastMenu(d,'assist');break;
    }
 }
}
function crewLastSlide(d,value,hold){
 const p=d.post;
 if(p.pane||p.printing||p.play&&!p.echo)return;
 if(p.echo){
    const at=clamp(value|0,0,p.echo.age);
    if(at<p.play.age)crewLastPlayBack(d,p.echo,p.echo.borrowed,at,hold);
    else{
       crewLastReplay(p.play,p.echo.strip,at);
       d.soundSerial=d.q.serial;p.first=true;d.dirty=true;
       crewLastHold(d,hold);
    }
 }else{
    const m=p.m=crewLastSplice(value);
    p.tick=m.tick;p.hold=hold;p.first=true;p.finish=0;
    crewLastQuiet(d);
    crewLastStage(d,m.i,m.input);
 }
 p.peek=d.age+3.716;crewLastLabels(d);
}
function crewLastStep(d,dir,seconds=false){
 const p=d.post;
 if(p.echo||seconds){
    crewLastSlide(d,(p.echo?p.play.age:p.tick)+dir*360,p.hold);
    return;
 }
 const i=clamp(p.m.i+(dir===-1&&p.m.t>264?0:dir),0,8);
 crewLastFilm(d,CREW_LAST_TIMES[i],p.hold);
}
function crewLastWake(d){
 const p=d.post;
 p.peek=d.age+3.7;
 if(!p.pane)crewLastLabels(d);
}
function crewLastSound(d){
 toggleAudio();if(!muted)startSound();else crewLastQuiet(d);
 crewLastWake(d);
}
function crewLastRate(d){
 const p=d.post;
 p.rate=p.rate===1?.5:p.rate===.5?.25:1;
 crewLastQuiet(d);crewLastWake(d);
}
function crewLastKey(d,e){
 const p=d.post,key=e.code;
 if(p.printing)return true;
 if(key==='Escape'){e.preventDefault();if(!e.repeat)crewLastBack(d);return true;}
 if(p.pane){
    if(key==='KeyP'&&!e.repeat)crewLastBack(d);
    return true;
 }
 if(p.play&&!p.echo){
    if(key==='Enter'&&p.ready){e.preventDefault();p.ready=false;return true;}
    if(key==='Backspace'){
       e.preventDefault();if(!e.repeat)crewLastAgain(d,360);return true;
    }
    if(['KeyM','KeyH','KeyP'].includes(key)){
       e.preventDefault();if(!e.repeat)crewLastPause(d);return true;
    }
    return false;
 }
 crewLastWake(d);
 if(e.target?.closest?.('button')&&(key==='Enter'||key==='Space'))return true;
 if(key==='Tab')return true;
 if(e.target===$('postSeek')&&['ArrowLeft','ArrowRight','Home','End'].includes(key))return true;
 if(!['KeyT','KeyJ','Enter','KeyP','Space','KeyX','KeyM','KeyH','ArrowLeft','ArrowRight','BracketLeft','BracketRight'].includes(key))return true;
 e.preventDefault();
 if(e.repeat)return true;
 if(key==='KeyT'||key==='Enter'||key==='KeyJ'){
    crewLastTake(d);
    return key!=='KeyJ';
 }
 if(key==='Space'||key==='KeyP')crewLastHold(d);
 else if(key==='KeyM')crewLastSound(d);
 else if(key==='KeyX')crewLastRate(d);
 else if(key==='KeyH')crewLastPause(d);
 else crewLastStep(d,key.endsWith('Left')?-1:1,key.startsWith('Arrow'));
 return true;
}
function crewLastPad(d,f,dt,first){
 const p=d.post;
 if(p.pane||p.printing)return true;
 if(p.play&&!p.echo){
    if(p.ready&&f.tap&PAD.a){p.ready=false;return true;}
    if(f.tap&PAD.view){crewLastAgain(d,360);return true;}
    return false;
 }
 if(!f.tap)return true;
 crewLastWake(d);
 const t=f.tap;
 if(t&PAD.x)crewLastTake(d);
 else if(t&PAD.a)crewLastHold(d);
 else if(t&(PAD.menu|PAD.view|PAD.b))crewLastPause(d);
 else if(t&(PAD.lb|PAD.rb))crewLastStep(d,t&PAD.lb?-1:1);
 else if(t&PAD.y)crewLastRate(d);
 else if(t&(PAD.left|PAD.right))crewLastStep(d,t&PAD.left?-1:1,true);
 return true;
}
function crewLastWire(){
 const use=(fn,event)=>{
    const d=companyDesk;if(!d?.post||mode!=='company'||d.post.printing)return;
    if(event&&!muted&&AC?.state!=='running')startSound();
    fn(d);
 };
 const click=(id,fn)=>$(id).onclick=e=>use(fn,e);
 click('postExit',crewLastLeave);
 click('postPrev',d=>crewLastStep(d,-1));
 click('postNext',d=>crewLastStep(d,1));
 click('postToggle',crewLastHold);
 click('postSign',crewLastTake);
 click('postTask',d=>{if(d.post.ready){d.post.ready=false;canvas.focus({preventScroll:true});}else crewLastPause(d);});
 click('postShelf',crewLastPause);
 click('postRate',crewLastRate);click('postMute',crewLastSound);
 $('crPage').addEventListener('click',e=>{
    const action=e.target.closest('[data-post]');
    if(action)use(d=>crewLastAction(d,action.dataset.post),e);
 });
 const glass=$('postGlass');
 glass.addEventListener('pointermove',()=>use(crewLastWake));
 glass.addEventListener('focusin',()=>use(crewLastWake));
 glass.addEventListener('click',e=>{
    if(e.target!==glass)return;
    use(d=>{
       if(glass.classList.contains('postHide'))crewLastWake(d);
       else crewLastHold(d);
    },e);
 });
 const seek=$('postSeek');
 function update(d,final){
    const p=d.post;
    if(!p.slide)p.slide={hold:p.hold};
    p.seek=+seek.value;
    if(final){
       const hold=p.slide.hold;p.slide=null;
       crewLastSlide(d,p.seek,hold);p.seek=null;
    }
 }
 seek.oninput=()=>use(d=>update(d,false));
 seek.onchange=e=>use(d=>update(d,true),e);
}
crewLastWire();
