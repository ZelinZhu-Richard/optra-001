function crewWatchFrameView(v,q,w,aspect){
 const a=crewLead(q),t=q.real*CREW_DT;
 const narrow=ss(1.042,.417,aspect);
 const lock=crewFind(q,q.focus);
 let x=0,z=0,sum=0,size=0;
 for(const o of q.foes){
    if(o.gone||o.asleep||o.hp<=0&&o.fallen>138)continue;
    const dist=crewGap(a,o),f=(o===lock?1.75:1)*ss(15,4,dist)*(o.hp?1:ss(138,0,o.fallen));
    x+=(o.x-a.x)*f;z+=(o.z-a.z)*f;sum+=f;size+=o.height*f;
 }
 const magnify=w.lens===2,top=w.lens===1;
 const focus=crewV(a.x,a.y+1.27,a.z),avg=.347/Math.max(.531,sum);
 if(top)focus.set(a.x*(.41+.52*narrow),0,a.z*(.41+.52*narrow));
 else{
    // Bound the offset by the *horizontal* angle of view. A distant
    // archer should never pull the active fighter off a phone screen.
    const limit=(magnify?1.44:2.73)*clamp(aspect,.18,1);
    const k=Math.min(avg,limit/Math.max(.001,Math.hypot(x,z)));
    focus.add(crewV(x*k,clamp((size-a.height*sum)*avg*.56,-.35,.47),z*k));
 }
 const height=top?1.485:clamp(w.tilt-(magnify?.193:0),.021,1.361);
 const radius=(top?32+16*narrow:(magnify?4.381:8.25)+narrow*2.753)/(w.zoom||1);
 const sweep=CALM?0:(top?.017:magnify?.06:.18)*t+(w.sway||0);
 const theta=w.angle+sweep;
 const eye=crewPolar(focus,theta,radius*Math.cos(height),radius*Math.sin(height));
 eye.y=Math.max(eye.y,1.126);
 v.eye.cut=0;v.eye.yaw=crewYaw(eye,focus);v.eye.converge=eye.distanceTo(focus);
 const story=w.moment!=null&&!w.print;
 const dx=!story?0:aspect>1?(w.moment===0?.062:w.moment===1?.102:.186):0;
 const dy=!story?-.063:aspect>1?0:-.207;
 crewViewSet(v,focus,eye,aspect,(top?58:magnify?43:47)+narrow*9,dx,dy);
 return a;
}
function crewWatchCamera(v,q,w,aspect){
 if(q.alba){
    const old=liveT;
    try{
       liveT=q.alba.t*CREW_DT;
       crewShowActors(v,q);
       crewSkyCamera(v,q,w.shutter?{...w.shutter,print:true}:w,aspect);
       crewCarbonView(v,q,0);
    }finally{liveT=old;}
    return;
 }
 crewWatchFrameView(v,q,w,aspect);
 crewShowActors(v,q);
 crewSightline(v,q);
 crewFX(v,q);
 crewExpose(v,q,{blur:w.lens===1||CALM||!w.play||w.drag?0:w.lens===2?.34:.12,bloom:.189});
}
