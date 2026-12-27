/* The six sheets are sewn along z. The width of each strip is a
   material coordinate. Integrating the bend along it keeps even the
   tip the same distance from the spine *along the sheet*. */
const FOLIO_WIDTH=5.4,FOLIO_DEPTH=6.78,FOLIO_X=40,FOLIO_Z=8;
const FOLIO_LEAVES=6;
const folioModulo=i=>(i%FOLIO_LEAVES+FOLIO_LEAVES)%FOLIO_LEAVES;
function folioBend(out,dir,progress,lift=.012){
 const a=Math.PI*sat(progress),bow=Math.sin(a),step=FOLIO_WIDTH/FOLIO_X;
 for(let j=0;j<=FOLIO_Z;j++){
    const f=j/FOLIO_Z-.5,z=f*FOLIO_DEPTH;
    let x=0,y=-.092+lift;
    for(let i=0;i<=FOLIO_X;i++){
       const k=((FOLIO_X+1)*j+i)*3;
       if(i){
          const u=(i-.5)/FOLIO_X;
          const crease=.543*Math.exp(-20.5*u)-.038*Math.sin(u*Math.PI);
          const turn=a+bow*(.643-1.176*u+f*(.137+.371*u)+.088*Math.sin(5.21*u+a));
          const angle=turn+Math.cos(a)*crease;
          x+=dir*Math.cos(angle)*step;y+=Math.sin(angle)*step;
       }
       out[k]=x;out[k+1]=y;out[k+2]=z;
    }
 }
 return out;
}
function folioState(page=0){
 return {page,target:page,anim:null,turn:0,open:0,still:0,dt:0,time:0,
    lean:0,pitch:0,zoom:0,yaw:0,tilt:0,magnify:0,look:false,hand:null};
}
function folioAsk(s,page,dir=0){
 if(!Number.isInteger(page)||page<0||page>=FOLIO_LEAVES||s.target===page)return false;
 const diff=page-(s.anim?.to??s.page);
 s.look=false;s.target=page;s.hand=null;
 s.lean=s.pitch=s.zoom=0;
 s.turn=Math.sign(dir||diff);
 s.still=0;
 return true;
}
function folioStep(s,elapsed,calm=false){
 const dt=clamp(elapsed,0,.12);
 if(!s.frozen)s.time+=dt;
 s.dt=dt;s.still+=dt;
 // A choice made during a leaf turn requests its successor. No
 // half-turned surfaces survive a change of direction or a long frame.
 if(!s.anim&&s.target!==s.page){
    s.anim={from:s.page,to:s.target,sign:s.turn||Math.sign(s.target-s.page),t:0,just:true};
 }
 const a=s.anim;
 const pull=1-Math.exp(-dt*(s.hand?27:11.9));
 s.yaw=lerp(s.yaw,s.lean,pull);
 s.tilt=lerp(s.tilt,s.pitch,pull);
 s.magnify=lerp(s.magnify,s.zoom,pull);
 if(calm||s.frozen&&Math.max(Math.abs(s.yaw-s.lean),Math.abs(s.tilt-s.pitch),Math.abs(s.magnify-s.zoom))<.00001){
    s.yaw=s.lean;s.tilt=s.pitch;s.magnify=s.zoom;
 }
 s.open=calm?1:sat(s.open+dt/1.145);
 const init=ss(0,.824,s.open)+.056*Math.sin(Math.PI*ss(.573,1,s.open));
 if(!a)return {high:init,curl:0,turn:null,land:false};
 const start=a.just;
 a.just=false;a.t=calm?1:sat(a.t+dt/1.268);
 const curl=ss(.195,.749,a.t),land=a.t>=.495&&s.page!==a.to;
 const high=land||s.page===a.to?ss(.701,.981,a.t):1-ss(0,.222,a.t);
 if(land)s.page=a.to;
 if(a.t===1)s.anim=null;
 return {high:high*init,curl,turn:a,land,start};
}
function folioInspect(s,show){
 s.look=!!show;s.hand=null;s.still=0;
 s.zoom=show?.052:0;
 if(!show)s.lean=s.pitch=0;
}
function folioLook(s,dx,dy,dz=0){
 if(s.anim||s.target!==s.page)return;
 s.lean+=dx;s.pitch=clamp(s.pitch+dy,-.329,.741);
 s.zoom=sat(s.zoom+dz);s.still=0;
 if(Math.abs(s.lean)>6*TAU){
    const skip=Math.round(s.lean/TAU)*TAU;
    s.lean-=skip;s.yaw-=skip;
 }
}
