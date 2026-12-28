/* Glass Quay. A cut in the window and a cut suspended over the sea
   coincide only from one particular spot on the deck. Measure the
   residual on the far pane by tracing the near corners from the eye. */
const quayPlates=[
 ['The morning star',3.433,.32,.891],
 ['The homeward gull',-.367,4.371,.729],
 ['The bottle-green sail',-4.06,-2.361,.594]
].map(([name,x,z,range],i)=>({name,x,z,range,i}));
const quayFront=.441,quayFar=-23.816,quayHeight=3.793;
const quayJoints=[[-4.37,0],[4.37,0],[0,4.37],[0,-4.37]];
const quayDeck=()=>highStops[2];
const inQuayGlass=()=>trip.high?.game?.kind===2;
function quayGame(){
 return {kind:2,tick:0,plate:0,glued:0,stamp:0,help:0,hints:0,bright:0,ready:false};
}
function quayCut(q,x,y,t){
 return {x:lerp(q.x,x,t),y:(y+quayHeight)*t,z:lerp(q.z,quayFar,t)};
}
function quayEye(p=P){
 const w=quayDeck();
 return {x:p.x-w.x,y:p.y-w.y,z:p.z-w.z};
}
function quayProject(eye,cut){
 const d=Math.max(.001,eye.z-cut.z),scale=(eye.z-quayFar)/d;
 return {x:eye.x+(cut.x-eye.x)*scale,y:eye.y+(cut.y-eye.y)*scale-quayHeight};
}
function quayGap(q,eye=quayEye()){
 let error=0;
 for(const [x,y] of quayJoints){
    const r=quayProject(eye,quayCut(q,x,y,quayFront));
    error=Math.max(error,Math.hypot(r.x-x,r.y-y));
 }
 return error;
}
const quayWhite=.302;
function quayState(g,eye=quayEye()){
 const q=quayPlates[g.plate],error=quayGap(q,eye);
 const dx=q.x-eye.x,dz=q.z-eye.z;
 const side=Math.abs(dx)>.579*Math.abs(dz);
 return {q,error,ready:error<=q.range,exact:error<=quayWhite,dx,dz,
    hint:side?dx>0?'Step right':'Step left':dz>0?'Step back':'Step forward'};
}
function quayStep(h,g,w){
 const use=!!IN.grab;
 IN.grab=0;
 if(g.help)g.help--;
 if(g.glued){
    if(!--g.glued){
       if(g.plate===2){
          const log=highLog();
          log.window=Math.min(log.window||g.tick,g.tick);
          highSeal(h,w,g.hints===0&&g.bright===7);
          return;
       }
       g.plate++;g.ready=false;g.help=g.stamp=0;
       onHigh('slide',w,g);
    }
    return;
 }
 const r=quayState(g);
 if(r.ready&&!g.ready)onHigh('aligned',w,g);
 g.ready=r.ready;g.stamp++;
 if(!use)return;
 if(!g.ready){
    g.help=369;g.hints=Math.min(g.hints+1,99999);
    onHigh('guide',w,g);return;
 }
 if(r.exact)g.bright|=1<<g.plate;
 g.glued=g.plate===2?325:147;
 g.help=0;g.stamp=0;
 onHigh('glass',w,g);
}
// The looking glass faces north. The actual feet do the walking. Ease
// the last step and keep the nearest pane beyond the end of the lens.
function quayWalk(){
 const {x,y,cam,sprint}=IN,g=trip.high.game;
 const a=quayEye(),err=quayGap(quayPlates[g.plate],a);
 const pace=g.glued?0:lerp(.293,.768,ss(.369,2.132,err));
 IN.x=x*pace;IN.y=y*pace;
 if(IN.x*a.x>0)IN.x*=ss(7.21,6.31,Math.abs(a.x));
 if(IN.y*a.z<0)IN.y*=a.z<0?ss(-4.815,-4.019,a.z):ss(7.21,6.31,a.z);
 IN.cam=0;IN.sprint=false;
 IN.jump=IN.use=IN.grab=IN.roll=IN.wing=IN.fan=IN.cast=IN.slash=0;
 stepPlayer(STEP);
 Object.assign(IN,{x,y,cam,sprint});
}
