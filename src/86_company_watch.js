/* The result remains in d.q. Scrubbing owns a separate simulation
   and uses the existing scene cache, with no awards or saved state. */
const CREW_WATCH_LENS=['Orbit','Overhead','Close'];
const CREW_WATCH_SPEED=[.25,.5,1];
function crewWatchOpen(d){
 const q=d.q,b=q.watchTape;
 if(!q.vigil||!q.outcome||!b?.pages.length||d.part!=='result')return;
 const at=Math.max(b.start,b.end-724);
 d.watch={q:null,at,lens:0,rate:1,play:!CALM,angle:-.978,tilt:.291,drag:null,mark:-1};
 crewChange(d,'vigilfilm','watchplay');
 const bar=$('crScrub');
 bar.oninput=()=>{
    const w=d.watch;
    w.at=clamp(Number(bar.value),b.start,b.end);w.play=false;d.dirty=true;
 };
 const orbit=$('crOrbit');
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
 switch(word){
    case 'back':case 'watchquit':
       d.watch=null;crewReadyPortrait(d);crewChange(d,'result','watch');return;
    case 'watchplay':
       if(w.at>=b.end){w.at=b.start;w.play=true;}
       else w.play=!w.play;
       break;
    case 'watchlens':w.lens=(w.lens+1)%3;break;
    case 'watchspeed':w.rate=(w.rate+1)%3;break;
    case 'watchprev':case 'watchnext':{
       const dir=word==='watchprev'?-1:1;
       const index=dir>0?b.marks.findIndex(e=>e.t>w.at+5):
          b.marks.length-1-b.marks.slice().reverse().findIndex(e=>e.t<w.at-5);
       const e=b.marks[index];
       w.at=e?e.t:dir>0?b.end:b.start;
       w.play=false;break;
    }
    case 'watchstep':case 'watchprior':
       w.at=clamp(Math.round(w.at)+(word==='watchstep'?1:-1),b.start,b.end);
       w.play=false;break;
    default:return;
 }
 d.dirty=true;
}
function crewWatchKey(d,e){
 const word={Space:'watchplay',KeyV:'watchlens',KeyS:'watchspeed',Escape:'watchquit',
    ArrowLeft:e.shiftKey?'watchprev':'watchprior',ArrowRight:e.shiftKey?'watchnext':'watchstep'}[e.code];
 if(!word)return false;
 e.preventDefault();
 if(!e.repeat||word==='watchstep'||word==='watchprior')crewWatchCommand(d,word);
 return true;
}
function crewWatchFrame(d,dt,aspect){
 const w=d.watch,b=d.q.watchTape;
 if(!w.play&&!d.dirty)return;
 if(w.play&&!w.drag)w.at=Math.min(b.end,w.at+Math.min(dt,.124)*120*CREW_WATCH_SPEED[w.rate]);
 if(w.at>=b.end)w.play=false;
 const v=d.view;
 w.q=crewWatchSeek(d.q,w.q,w.at,q=>crewBindFX(v,q));
 crewWatchCamera(v,w.q,w,aspect);
 crewWatchLabels(w,b);
 d.dirty=false;
}
