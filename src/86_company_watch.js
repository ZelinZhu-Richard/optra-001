/* The result remains in d.q. Scrubbing owns a separate simulation
   and uses the existing scene cache, with no awards or saved state. */
const CREW_WATCH_LENS=['Orbit','Overhead','Close'];
const CREW_WATCH_SPEED=[.25,.5,1];
function crewWatchOpen(d,preset={},restore=false){
 const q=d.q,b=q.watchTape;
 if(!q.vigil||!q.outcome||!b?.pages.length||!restore&&d.part!=='result')return;
 const at=Math.max(b.start,b.end-724);
 d.watch={q:null,at,lens:0,rate:1,play:!CALM,angle:-.978,tilt:.291,drag:null,zoom:1,tall:false,plain:false,...preset};
 crewWatchMount(d,d.watch.moment==null?'watchplay':'watchtake');
}
function crewWatchMount(d,focus){
 const state=d.watch,b=d.q.watchTape;
 state.drag=null;d.dirty=true;
 crewChange(d,'vigilfilm',focus);
 const bar=$('crScrub'),zoom=$('crAfterZoom');
 if(zoom)zoom.oninput=()=>{state.zoom=Number(zoom.value)/100;d.dirty=true;};
 if(bar)bar.oninput=()=>{
    const w=d.watch;
    w.at=clamp(Number(bar.value),b.start,b.end);w.play=false;d.dirty=true;
 };
 const orbit=$('crOrbit');
 orbit.onwheel=e=>{
    if(!d.watch||e.ctrlKey)return;
    e.preventDefault();
    state.zoom=clamp(state.zoom*Math.exp(-clamp(e.deltaY,-100,100)*.002),.65,1.65);
    if(zoom)zoom.value=Math.round(state.zoom*100);
    d.dirty=true;
 };
 orbit.onpointerdown=e=>{
    if(e.button!==0)return;
    orbit.setPointerCapture(e.pointerId);
    const w=d.watch;
    w.drag={id:e.pointerId,x:e.clientX,y:e.clientY,tilt:w.tilt,angle:w.angle};
 };
 orbit.onpointermove=e=>{
    const w=d.watch,r=w?.drag;
    if(!r||r.id!==e.pointerId)return;
    w.angle=r.angle+(e.clientX-r.x)*.009;
    w.tilt=clamp(r.tilt+(e.clientY-r.y)*.006,.031,1.241);
    d.dirty=true;
 };
 orbit.onlostpointercapture=()=>{if(d.watch)d.watch.drag=null;};
}
function crewWatchCommand(d,word){
 const w=d.watch,b=d.q.watchTape;if(!w)return;
 if(crewMomentAction(d,word))return;
 switch(word){
    case 'watchtake':if(!w.print)crewAfterStart(d);return;
    case 'watchphoto':
       if(w.print)return;
       if(!w.q)return;
       w.play=false;w.print=true;w.at=w.q.real;w.status='';
       crewWatchMount(d,'watchsave');return;
    case 'watchsave':if(w.print)crewAfterSave(d);return;
    case 'watchplain':case 'watchshape':
       if(!w.print)return;
       if(word==='watchplain')w.plain=!w.plain;else w.tall=!w.tall;
       w.status='';crewWatchMount(d,word);return;
    case 'back':case 'watchquit':
       if(w.print){
          crewAfterDispose(w);w.print=false;crewWatchMount(d,'watchphoto');return;
       }
       if(d.q===d.crane.demo&&w.moment==null){crewMomentPage(d,d.crane.moment);return;}
       if(d.q.imported||w.moment!=null){crewVigilSetup(d);return;}
       d.watch=null;crewReadyPortrait(d);crewChange(d,'result','watch');return;
    case 'watchplay':
       if(w.print)return;
       if(w.at>=b.end){w.at=b.start;w.play=true;}
       else w.play=!w.play;
       break;
    case 'watchlens':w.lens=(w.lens+1)%3;break;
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
    w.angle+=x*dt*3.43;w.tilt=clamp(w.tilt+y*dt*2.41,.031,1.241);
    d.dirty=true;
 }
 return false;
}
function crewWatchKey(d,e){
 const word={Space:'watchplay',KeyV:'watchlens',KeyP:'watchphoto',KeyT:'watchtake',KeyS:'watchspeed',Escape:'watchquit',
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
 if(w.play&&!w.drag)w.at=Math.min(b.end,w.at+Math.min(dt,.124)*120*CREW_WATCH_SPEED[w.rate]);
 if(w.at>=b.end)w.play=false;
 const v=d.view;
 w.q=crewWatchSeek(d.q,w.q,w.at,q=>crewBindFX(v,q));
 if(w.print){crewAfterPreview(d,w);d.dirty=false;return;}
 crewWatchCamera(v,w.q,w,aspect);
 if(w.moment==null)crewWatchLabels(w,b);
 d.dirty=false;
}
