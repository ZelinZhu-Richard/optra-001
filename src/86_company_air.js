/* The air desk on the far shore uses a temporary copy for its moving
   illustration. Opening the sheet in the field instead holds the exact
   pose, tide, weather and party. No takeoff ever relocates a live game. */
function crewAirDesk(d,hot=false,crossing=false){
 if(hot&&d.part==='play'&&d.q?.plane){
    d.suspended=true;
    crewStore(d);
 }else if(!['hub','rest'].includes(d.part))return;
 const live=d.q?.port||d.q?.carbon;
 if(!live&&d.part!=='hub')return;
 crewSilence(d);
 if(!live){
    const b=crewReadRecord(d.book);
    if(!b.port.visited)b.port.lead=b.front;
    b.port.visited=true;b.port.clock=8937;
    const q=crewPortBegin(b,0);
    q.port.dialog=null;
    crewTakeStage(d,q.field);
    d.airShow=q;
    crewReadyPortrait({q,view:d.view});
    crewFlightBegin(q);
    const f=q.plane;
    Object.assign(f,{age:593,traveled:125,speed:24.3,thrust:.61,open:1});
    d.airZero=d.age;
 }
 const race=d.q?.plane?.race,job=d.q?.plane?.sky.mission;
 d.airDye=null;d.airLens=0;d.airManual=null;d.airChosen=d.airShow?crewRole(crewLead(d.airShow)):null;
 d.airHot=hot;
 const active=d.q?.plane?.runway;
 d.airPlan=crossing||active?CREW_SOUND_PLAN:job?CREW_NIGHT_INDEX+job.id:race?race.id:-1;
 d.airGuide=race&&!race.done||job&&!job.finish||active?!!d.q.plane.lock:true;
 crewChange(d,'airmail','depart');
}
function crewAirClose(d){
 if(d.airDye!=null){
    d.airDye=null;d.view.samplePaint=null;d.dirty=true;
    crewChange(d,'airmail','hangar');return;
 }
 if(d.airManual!=null){crewInspectPilot(d,d.airChosen);d.airManual=null;crewChange(d,'airmail','flightguide');return;}
 if(d.airShow){
    d.airShow=null;
    crewTakeStage(d,d.field);
    d.view.eye=crewLens(crewLead(d.cover));
    crewChange(d,'hub','airmail');
 }else if(d.airHot)crewUnpause(d);
 else crewChange(d,'rest','airmail');
}
function crewAirChoose(d){
    const role=d.airChosen;
    if(role!=null){
       const i=role%4,book=d.book,mask=1<<i;
       if(book.port.visited)book.port.lead=i;
       else book.front=i;
       book.hand=role>=4?book.hand|mask:book.hand&~mask;
    }
    d.airShow=null;
}
function crewAirDepart(d,restart=false){
 if(d.part!=='airmail')return;
 if(d.airShow){
    crewAirChoose(d);
    crewEnterPort(d,-1,false,true);
 }else crewUnpause(d);
 const q=d.q;
 if(!q?.port&&!q?.carbon)return;
 if(!q.plane){
    q.controls.yaw=d.view.eye.yaw;
    crewFlightBegin(q);
 }
 if(q.plane){
    const r=q.plane.race,air=q.plane.sky.mission;
    const job=d.airPlan-CREW_NIGHT_INDEX;
    if(d.airPlan===CREW_SOUND_PLAN){
       if(q.plane.runway)q.plane.lock=+d.airGuide;
       else crewSoundChart(q,d.airGuide);
    }else if(CREW_NIGHT_JOBS[job]){
       if(!air||air.finish||air.id!==job||restart)crewNightBegin(q,job,d.airGuide);
       else q.plane.lock=+d.airGuide;
    }else if(!r||r.done||r.id!==d.airPlan||restart)crewRoadSelect(q,d.airPlan,d.airGuide);
    else q.plane.lock=+d.airGuide;
 }
 d.view.eye.start=true;d.dirty=true;
}
function crewLarkCover(d,aspect){
 const v=d.view,q=d.airShow,f=q.plane,a=crewLead(q);
 const t=CALM?2:d.age-d.airZero;
 const h=.129*t+.181;
 q.clock=8937+t*120;q.t=523+Math.floor(t*120);
 const at=(tm,o)=>{
    const r=.129*tm+.181;
    o.x=104+102*Math.cos(r);o.z=144-102*Math.sin(r);
    o.y=73+5*Math.sin(tm*.756)+1.084*Math.cos(tm*3.671);
    o.yaw=r;o.pitch=.092*Math.cos(tm*.756)-.033*Math.sin(tm*3.671);
    o.bank=.226*Math.cos(tm*.617)+.102;
 };
 at(t,a);f.yaw=h;f.pitch=a.pitch;f.bank=a.bank;f.airflow=41*t;
 f.trails.length=0;
 for(let i=33;i>=0;i--){
    const p={t:q.t-i*3,side:1,roll:0};
    at(t-i*.025,p);f.trails.push(p);
 }
 crewTideTick(q);
 crewShowActors(v,q);
 const small=d.vertical,port=ss(.851,.421,aspect);
 const article=$('crPage').querySelector('.crAirLetter');
 const edge=article&&!small?article.getBoundingClientRect().right/Math.max(1,innerWidth):.419;
 const target=crewV(a.x,a.y+.11,a.z);
 const profile=crewV(4.693,.986+Math.sin(t*.515)*.548,-6.748);
 const bank=crewV(1.741,6.361,-4.632);
 const rear=crewV(-3.64,2.441,6.891);
 const offset=(d.airDye==null?profile:[profile,bank,rear][d.airLens])
   .applyAxisAngle(crewUp,h+.227*Math.sin(.387*t));
 const fov=39.672+3*port;
 const fit=crewLarkWindow(v.lark,target,offset,aspect,fov,small,edge);
 const last=v.airFit,dt=last?clamp(d.age-last.age,0,.314):1;
 const distance=d.dirty||!last?fit.distance:Math.max(fit.distance,damp(last.distance,fit.distance,2.37,dt));
 v.airFit={age:d.age,distance};
 const eye=target.clone().addScaledVector(fit.dir,distance);
 crewViewSet(v,target,eye,aspect,fov,fit.dx,fit.dy);
 crewFX(v,q);
 crewExpose(v,q,{blur:.173,bloom:.244});
}

// Only the illustration has a seating chart. Reading a page in a
// paused pursuit never spends a switch or changes the stored party.
function crewInspectPilot(d,role){
 const q=d.airShow;
 if(!q||!q.roster[role])return;
 const a=crewLead(q),slot=role%4,b=q.roster[role];
 if(a===b)return;
 if(q.heroes[slot]!==b)crewFlipHand(q,slot);
 a.fade=0;b.fade=1;b.ground=false;
 for(const key of ['x','y','z','vx','vy','vz','yaw'])b[key]=a[key];
 q.front=slot;crewRemember(b);
}
