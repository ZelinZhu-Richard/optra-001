/* The result remains in d.q. Scrubbing owns a separate simulation
   and uses the existing scene cache, with no awards or saved state. */
const CREW_WATCH_LENS=['Orbit','Overhead','Close','Director'];
// The director is an edit over the ordinary lenses. Resolve a shot
// before a manual adjustment or print, so no new file format is needed.
function crewWatchFilm(d,w){
 if(d.q.alba){
    w.edit??=crewSkyPlan(d.q.watchTape);
    return crewSkyPose(w.edit,w.q?.real??Math.round(w.at),CALM);
 }
 w.edit??=crewShotPlan(d.q.watchTape);
 return crewShotPose(w.edit,w.q?.real??Math.round(w.at),CALM);
}
function crewWatchFree(d,w){
 if(w.lens===3){
    const {lens,angle,tilt,zoom}=crewWatchFilm(d,w);
    Object.assign(w,{lens,angle,tilt,zoom});
 }
 w.shutter=null;
}
function crewWatchDefault(d){return CALM||d.book.cinema===false?0:3;}
const CREW_WATCH_SPEED=[.25,.5,1];
function crewWatchOpen(d,preset={},restore=false){
 const q=d.q,b=q.watchTape;
 if(!b?.pages.length||!(q.vigil&&q.outcome||q.alba&&b.closed)||!restore&&d.part!=='result')return;
 const finish=b.scenes?.find(s=>s.mode==='lost'||s.mode==='quiet')?.t??b.end;
 const at=Math.max(b.start,finish-724);
 d.watch={q:null,at,lens:crewWatchDefault(d),rate:1,play:!CALM,angle:-.978,tilt:.291,drag:null,zoom:1,tall:false,plain:false,...preset};
 crewWatchMount(d,d.watch.moment==null&&!d.watch.reel?'watchplay':'watchtake');
}
function crewWatchClean(w,hide){
 if(w.print||w.moment!=null)return;
 w.clean=!!hide;
 $('crOrbit')?.classList.toggle('crClean',w.clean);
}
function crewWatchMount(d,focus){
 const state=d.watch,b=d.q.watchTape;
 state.drag=null;state.clean=false;d.dirty=true;
 if(state.play&&!muted)startSound();
 if(!state.play&&d.audio)crewSilence(d);
 crewChange(d,'vigilfilm',focus);
 const bar=$('crScrub'),zoom=$('crAfterZoom');
 if(zoom)zoom.oninput=()=>{state.shutter=null;state.zoom=Number(zoom.value)/100;d.dirty=true;};
 if(bar)bar.oninput=()=>{
    const w=d.watch;
    w.at=clamp(Number(bar.value),b.start,b.end);w.play=false;d.dirty=true;
 };
 const orbit=$('crOrbit');
 orbit.onwheel=e=>{
    if(!d.watch||e.ctrlKey)return;
    e.preventDefault();
    crewWatchFree(d,state);
    state.zoom=clamp(state.zoom*Math.exp(-clamp(e.deltaY,-100,100)*.002),.65,1.65);
    if(zoom)zoom.value=Math.round(state.zoom*100);
    d.dirty=true;
 };
 orbit.onpointerdown=e=>{
    if(e.button!==0)return;
    orbit.setPointerCapture(e.pointerId);
    const w=d.watch;
    w.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 };
 orbit.onpointermove=e=>{
    const w=d.watch,r=w?.drag;
    if(!r||r.id!==e.pointerId)return;
    if(!r.moved){
       if(Math.hypot(e.clientX-r.x,e.clientY-r.y)<5)return;
       crewWatchFree(d,w);
       r.tilt=w.tilt;r.angle=w.angle;r.moved=true;
    }
    w.angle=r.angle+(e.clientX-r.x)*.009;
    w.tilt=clamp(r.tilt+(e.clientY-r.y)*.006,.031,1.241);
    d.dirty=true;
 };
 orbit.onpointerup=e=>{
    const r=state.drag;
    if(!r||r.id!==e.pointerId)return;
    if(!r.moved)crewWatchClean(state,!state.clean);
    state.drag=null;d.dirty=true;
 };
 orbit.onlostpointercapture=()=>{state.drag=null;d.dirty=true;};
}
function crewWatchCommand(d,word){
 const w=d.watch,b=d.q.watchTape;if(!w)return;
 if(w.clean&&word!=='watchclean'){
    crewWatchClean(w,false);
    if(word==='watchquit')return;
 }
 if(crewMomentAction(d,word)||crewSkyAction(d,word))return;
 switch(word){
    case 'watchclean':crewWatchClean(w,!w.clean);return;
    case 'watchtake':if(!w.print)crewAfterStart(d);return;
    case 'watchphoto':
       if(w.print)return;
       if(!w.q)return;
       {
          const shutter=d.q.alba&&w.lens===3?crewWatchFilm(d,w):null;
          crewWatchFree(d,w);w.shutter=shutter;
       }
       w.play=false;w.print=true;w.at=w.q.real;w.status='';
       crewWatchMount(d,'watchsave');return;
    case 'watchsave':if(w.print)crewAfterSave(d);return;
    case 'watchplain':case 'watchshape':
       if(!w.print)return;
       if(word==='watchplain')w.plain=!w.plain;else w.tall=!w.tall;
       w.status='';crewWatchMount(d,word);return;
    case 'back':case 'watchquit':
       if(w.print){
          crewAfterDispose(w);w.print=false;
          if(w.shutter){w.lens=3;w.shutter=null;}
          crewWatchMount(d,'watchphoto');return;
       }
       if(d.q===d.crane.demo&&w.moment==null){crewMomentPage(d,d.crane.moment);return;}
       if(d.q.alba&&(d.q.imported||d.q===d.crane.skyDemo)){
          d.watch=null;crewAlbaPrepare(d,true);return;
       }
       if(d.q.imported||w.moment!=null){crewVigilSetup(d);return;}
       d.watch=null;crewReadyPortrait(d);crewChange(d,'result','watch');return;
    case 'watchplay':
       if(w.print)return;
       if(w.at>=b.end){w.at=b.start;w.play=true;}
       else w.play=!w.play;
       if(w.play&&!muted)startSound();
       break;
    case 'watchlens':
       w.shutter=null;w.lens=(w.lens+1)%(w.print||w.moment!=null?3:4);break;
    case 'watchspeed':w.rate=(w.rate+1)%3;break;
    case 'watchprev':case 'watchnext':{
       if(w.moment!=null)return;
       const dir=word==='watchprev'?-1:1;
       const index=dir>0?b.marks.findIndex(e=>e.t>w.at+5):
          b.marks.length-1-b.marks.slice().reverse().findIndex(e=>e.t<w.at-5);
       const e=b.marks[index];
       w.at=e?e.t:dir>0?b.end:b.start;
       w.play=false;break;
    }
    case 'watchstep':case 'watchprior':
       if(w.moment!=null)return;
       w.at=clamp(Math.round(w.at)+(word==='watchstep'?1:-1),b.start,b.end);
       w.play=false;break;
    default:return;
 }
 d.dirty=true;
}
function crewWatchPad(d,f,dt){
 const w=d.watch;
 if(!w)return false;
 const tap=f.tap;
 const cmd=tap&PAD.x?'watchtake':tap&PAD.y?'watchphoto':tap&PAD.lb?'watchprev':tap&PAD.rb?'watchnext':
    tap&PAD.rs?'watchlens':'';
 if(cmd){
    if(!w.print||cmd==='watchlens')crewWatchCommand(d,cmd);
    return true;
 }
 const x=padAim(f.rx||0),y=padAim(f.ry||0);
 if(x||y){
    if(w.lens===3||w.shutter)crewWatchFree(d,w);
    w.angle+=x*dt*3.43;w.tilt=clamp(w.tilt+y*dt*2.41,.031,1.241);
    d.dirty=true;
 }
 return false;
}
function crewWatchKey(d,e){
 const word={KeyR:d.q.alba?'watchcut':'',KeyC:'watchclean',Space:'watchplay',KeyV:'watchlens',KeyP:'watchphoto',KeyT:'watchtake',KeyS:'watchspeed',Escape:'watchquit',
    ArrowLeft:e.shiftKey?'watchprev':'watchprior',ArrowRight:e.shiftKey?'watchnext':'watchstep'}[e.code];
 if(!word||d.watch.print&&e.target?.id==='crAfterZoom'&&e.code.startsWith('Arrow'))return false;
 e.preventDefault();
 if(!e.repeat||word==='watchstep'||word==='watchprior')crewWatchCommand(d,word);
 return true;
}
function crewWatchFrame(d,dt,aspect){
 const w=d.watch,b=d.q.watchTape;
 const gallery=w.moment!=null&&!w.print&&!CALM;
 if(!w.play&&!d.dirty&&(!gallery||d.age-w.painted<.04))return;
 if(gallery&&!w.drag){
    const time=d.age-(w.arrived??=d.age);
    w.sway=.098*Math.sin(time*.45)-.177*Math.exp(-time*2.4);
 }else if(!gallery)w.sway=0;
 w.painted=d.age;
 if(w.reel&&!w.print)crewSkyAdvance(w,dt);
 else if(w.play&&!w.drag)w.at=Math.min(b.end,w.at+Math.min(dt,.124)*120*CREW_WATCH_SPEED[w.rate]);
 if(w.at>=b.end&&w.play){w.play=false;crewWatchClean(w,false);}
 const v=d.view;
 w.q=crewWatchSeek(d.q,w.q,w.at,q=>crewBindFX(v,q));
 // Strike sounds follow recorded event IDs, not the slider. Dropping
 // the output gate on a seek also cancels scheduled hits and tails.
 if(w.play&&!w.drag&&!w.print){
    if(w.heard==null||w.q.real<w.heard||w.q.real>w.heard+18){
       if(d.audio)crewSilence(d);
       d.soundSerial=w.q.serial;
    }
    crewAudioFrame(d,w.q);
    w.heard=w.q.real;
 }else{
    if(d.audio)crewSilence(d);
    w.heard=null;
 }
 if(w.print){crewAfterPreview(d,w);d.dirty=false;return;}
 const shot=w.lens===3?{...crewWatchFilm(d,w),play:w.play}:w;
 crewWatchCamera(v,w.q,shot,aspect);
 if(w.reel)crewSkyLabels(w,b);
 else if(w.moment==null)crewWatchLabels(w,b);
 d.dirty=false;
}
