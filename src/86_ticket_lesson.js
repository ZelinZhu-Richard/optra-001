/* Orra's second ticket. Build two independent continuations of the
   same attack. The original remains the active take until the viewer
   explicitly chooses to keep the other one. */
function ticketBeginLesson(d,e){
 // Keep the player's take at impact if they close the tab during a
 // comparison. A proposed correction is never saved on their behalf.
 ticketKeep(d);
 d.state='coach';d.resume=false;d.intro=false;
 ticketSilence(d);ticketClear(d);
 const s=ticketScope(false,()=>ticketLesson(d.q,e));
 if(!s){d.state='ride';return;}
 Object.assign(s,{from:Math.max(TICKET_START,s.hit-360),clock:0,part:'rewind',bad:d.q,
    alt:null,after:false,source:ticketAnchor(d.q),fade:0});
 d.lesson=s;d.playing=true;d.handoff=null;
}
function ticketWalkTrace(q,s,end){
 const figures=[];
 if(!ticketSeek(q,s.base))return figures;
 do{
    const a=caravan.duty;
    figures.push(a?{u:a.u,v:a.v,h:a.height,x:P.x,y:P.y,z:P.z,yaw:P.yaw,fan:a.fan,shine:a.shine,
       motion:P.state,sp:P.speed,vy:P.vy,stride:q.stride,stun:P.stun,phase:a.phase}:null);
 }while(q.tick<end&&ticketTick(q));
 return figures;
}
function ticketStudy(d,s){
 const q=s.bad,here=ticketAnchor(q);
 try{
    const alt={...q,words:q.words.slice(),anchors:q.anchors.slice(),events:q.events.slice()};
    if(!ticketSplice(alt,s)){s.best=null;return;}
    s.solved=alt.tick;s.alt=alt;
    // Keep a short tail for the returning spark. Do not apply any
    // part of this tail to a player's attempt on the roof.
    const to=Math.max(s.hit,s.solved)+30;
    while(alt.tick<to&&ticketTick(alt,0)){}
    s.goodTrace=ticketWalkTrace(alt,s,to);
    ticketBack(q,here);
    s.badTrace=ticketWalkTrace(q,s,s.hit);
 }finally{ticketBack(q,here);}
}
function ticketSwapLesson(d,after){
 const s=d.lesson;if(!s||!s.alt)return;
 const t=d.q.tick;
 s.after=after;
 d.q=after?s.alt:s.bad;
 // The two heads can have identical tick numbers and different poses.
 // Force the correct checkpoint even when the requested time is current.
 const a=d.q.anchors[Math.floor(Math.min(t,d.q.end)/TICKET_STEP)];
 ticketScope(false,()=>ticketBack(d.q,a));
 ticketPlace(d,Math.min(t,d.q.end));d.drawn=-1;
}
function ticketFinishStudy(d,s){
 const q=s.bad;
 ticketScope(false,()=>{
    if(s.best)ticketStudy(d,s);
 });
 s.ready=true;
 if(CALM){
    ticketPlace(d,s.hit);
    if(s.best)ticketSwapLesson(d,true);
    d.playing=false;s.part='end';
 }else if(s.part==='wait'&&d.playing)s.part='play';
 d.dirty=true;
}
function ticketLessonFrame(d,dt){
 const s=d.lesson;
 if(!s)return;
 if(!s.ready&&ticketScope(false,()=>ticketConsider(s,d.q,485)))ticketFinishStudy(d,s);
 if(d.playing){
    s.clock+=dt;
    if(s.part==='rewind'){
       const a=ss(.17,.83,s.clock);
       if(!CALM)ticketPlace(d,lerp(s.hit,s.from,a));
       if(s.clock>=.83){
          s.part=s.ready?'play':'wait';s.playhead=s.from;
       }
    }else if(s.part==='wait'){
       if(s.ready)s.part='play';
    }else if(s.part==='play'){
       const focus=s.press||s.hit-48;
       const speed=lerp(1.59,.35,ss(focus-150,focus-40,s.playhead));
       s.playhead+=dt*120*speed;
       const end=s.after?s.alt.end:s.hit;
       ticketPlace(d,Math.min(end,s.playhead));
       if(d.q.tick>=end){d.playing=false;s.part='end';}
    }
 }
 if(d.dirty)ticketPaint(d);
 ticketUI(d);
}
function ticketStudyAgain(d,after=false){
 const s=d.lesson;
 if(!s?.ready||!s.best&&after)return;
 if(s.after!==after)ticketSwapLesson(d,after);
 s.part='play';s.playhead=Math.max(s.from,s.base-55);d.playing=true;
 ticketPlace(d,s.playhead);ticketUI(d);
}
function ticketCloseLesson(d,use){
 const s=d.lesson;if(!s)return;
 if(use&&!s.best)return;
 if(s.after)ticketSwapLesson(d,false);
 ticketScope(false,()=>ticketBack(s.bad,s.source));
 d.q=s.bad;
 if(use){
    ticketRemember(d);
    ticketScope(false,()=>ticketSplice(d.q,s));
    d.changed=true;
 }
 d.state='watch';d.lesson=null;d.playing=false;d.drawn=-1;d.dirty=true;
 ticketClear(d);ticketGhost(null);
}
function ticketAccept(d,use){
 if(!d||d.busy||d.state!=='coach'||use&&!d.lesson?.best)return;
 ticketCloseLesson(d,use);
 ticketGo(d,0,true);
 ticketKeep(d);
}
