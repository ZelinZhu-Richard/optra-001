/* Three sealed commissions. The flight school uses a marked current.
   The 250 metre match goes through the actual island, with today's wind,
   into the same lamp bowl that burns at the end of the adventure. */
function prepareFold(t){
 const [x,z,yaw,d,h]=t.entry,loop=t.fold==='loop';
 const a=facingFrame(x,h??groundAt(x,z),z,yaw,loop);
 const b=facingFrame(...t.exit,true);
 const start=facingWorld(a,0,0,d);
 const pages=journal.pages=readFacingPages();
 pages.home=a;pages.far=b;
 const y=loop?a.y+3.76:groundAt(start.x,start.z)+.006;
 Object.assign(P,{x:start.x,y,z:start.z,yaw,vx:0,vy:loop?-1.48:0,vz:loop?-10.5:0,
     state:loop?'glide':'ground',airT:loop?.76:0,stam:P.max});
 IN.cam=yaw;IN.pitch=t.fold==='spark'?.379:loop?-.165:-.096;
 trip.slip={flash:0,wrong:'',crossed:-10,finish:0};
}
function foldWind(air){
 const fold=facingTrial();
 if(!fold||fold==='spark')return false;
 if(fold==='loop'){
   air.x=[0,2.74,-3.41][trip.gate]||0;
   air.z=-2;air.lift=.1;
 }else{
   air.x=2.37*Math.sin(-2.12);air.z=2.37*Math.cos(-2.12);
   air.lift=.015;
 }
 air.hot=0;return true;
}
function runFold(t,g){
 const q=journal.pages,slip=trip.slip;
 const miss=(line)=>{
    slip.wrong=line;
    return finishTrial(false);
 };
 if(slip.finish>0){
    if(clock>=slip.finish)finishTrial(true);
    return;
 }
 if(P.fade>0||P.burning>0||P.state==='swim'||clock>55)return miss('Take the run again from the wax seal.');
 function ring(){
    trip.gate++;slip.flash=clock;onGate(trip.gate);
    if(trip.gate>=t.gates.length)slip.finish=clock+(t.fold==='spark'?1.48:.52);
 }
 if(t.fold==='spark'){
    if(q.walk||q.fly)return miss('Keep both feet on the beach. Only the match needs to cross.');
    if(q.sparks&&LAMPWICK.burning>.5)return ring();
    if(!P.matches&&P.match<=0&&!THINGS.some(t=>t.kind==='match'&&t.burning>.1&&!t.gone)){
       return miss('Aim the dotted arc into the inside of the bowl. The match needs time to heat it.');
    }
    return;
 }
 if(t.fold==='loop'){
    if(P.state!=='glide')return miss('Stay under an open glider for all three passes.');
    if(q.fly>trip.gate)return ring();
    if(P.z<q.home.z-1.87||P.y<q.home.y-.6||P.z>q.far.z+3||Math.abs(P.x-q.home.x)>10.5){
       return miss(trip.gate===0?'Hold forward. Diving costs too much height.':
         'Steer '+(trip.gate===1?'left':'right')+' as soon as you cross. Straighten out for the last few metres.');
    }
    return;
 }
 if(!q.walk&&!q.fly)return;
 if(P.state!=='glide'||q.walk+q.fly>1)return miss('Walk through the red page. Your letter opens on its own.');
 const v=facingLocal(q.far,P.x,P.y+.76,P.z),mark=facingLocal(q.far,...g);
 if(v.d>=mark.d){
    if(Math.hypot(v.u-mark.u,v.h-mark.h)>t.radius)return miss('Line up the courier with the gold seal. Keep flying without diving.');
    ring();return;
 }
 if(P.y<g[1]-t.radius-1)return miss('Leave the dive button alone. The warm air holds the letter level.');
}
