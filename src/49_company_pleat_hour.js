/* The Gilt House records a walk in the coordinates of the paper.
   The coordinate u is zero at the outermost hinge, positive on the
   stone pier, negative along the paper. No world positions are baked
   into the recording. Its owner can walk on a different fold. */
const CREW_HOUR_TAPE=8*CREW_HZ;
function crewHourLocal(b,a){
 const {r,s}=crewPleatLocal(b,a);
 const along=r-b.r+CREW_PLEAT.quay;
 return {u:along<0?along/Math.cos(b.theta):along,s,h:a.y-crewPleatFoot(b,r)};
}
function crewHourPlace(b,p){
 const r=b.r-CREW_PLEAT.quay+p.u*(p.u<0?Math.cos(b.theta):1);
 return crewPleatPoint(b,r,p.s,crewPleatFoot(b,r)-CREW_PLEAT.y+(p.h||0));
}
function crewHourMark(b,a){
 const {u,s,h}=crewHourLocal(b,a);
 return {u,s,h,yaw:a.yaw,vx:a.vx,vy:a.vy,vz:a.vz,stride:a.stride,
    flight:a.flight,ground:a.ground,glide:a.glide,sail:a.sail};
}
function crewHourRecall(b,p){
 return {...p,...crewHourPlace(b,p)};
}
function crewHourOpen(q,m,b){
 const u=m.round?-6.373:9.117;
 m.start={u,s:0};
 m.marks=[{u,s:-4.097},{u,s:4.097}];
 if(m.round)m.marks.push({u:1.289,s:0});
 m.friends=[];
 crewHourReset(q,m,b);
}
function crewHourReset(q,m,b){
 crewPleatMode(q,m,'play');
 m.walk=[];m.frame=0;m.ready=false;m.stand=-1;m.press=0;
 m.returning=null;m.cursor=0;
 const a=crewHourPlace(b,m.start);
 crewPleatPlace(q,b,crewPleatLocal(b,a).r);
 q.pleat.vault=null;
 for(const e of m.friends){e.spot=-1;e.here=crewHourRecall(b,e.tape[0]);}
}
function crewPleatHour(q,m,b){
 crewPleatForm(q,b,0);
 m.corrections=0;m.round=0;m.turns=0;
 m.yaw=Math.atan2(-b.dx,-b.dz);
 crewHourOpen(q,m,b);
}
function crewHourStanding(b,m,p){
 if(!p.ground||p.swim||p.climb||p.travel)return -1;
 const point=crewHourLocal(b,p);
 if(Math.abs(point.h)>.153)return -1;
 return m.marks.findIndex(k=>Math.hypot(k.u-point.u,k.s-point.s)<1.594);
}
function crewHourOccupied(m,i){
 return m.friends.some(e=>e.mark===i);
}
function crewPleatHandKey(q,m){
 if(!m.ready)return;
 if(m.stand!==-1&&!crewHourOccupied(m,m.stand)){
    if(m.friends.length<m.marks.length-1)return {key:'bind',label:'Leave a shadow'};
    return;
 }
 return {key:'again',label:'Rewind my walk'};
}
function crewPleatHandUse(q,m,key){
 const b=q.field.pleat.wards[m.i];
 if(key==='bind'&&m.walk.length)crewHourBind(q,m,b);
 else if(key==='again')crewHourTurn(q,m,b,'again');
}
function crewHourBind(q,m,b){
 const tape=m.walk,mark=m.stand;
 if(!tape.length||mark<0||crewHourOccupied(m,mark))return;
 const done=crewHourStanding(b,m,crewHourRecall(b,tape[tape.length-1]));
 if(done!==mark)return;
 m.friends.push({mark,tape,spot:-1,here:null});
 crewHourTurn(q,m,b,'copy');
}
function crewHourTurn(q,m,b,how){
 crewPleatMode(q,m,'rewind');
 if(how==='again')m.corrections++;
 if(how==='copy')m.turns++;
 m.returning=how;
 m.backTime=how==='copy'&&m.round?CREW_PLEAT.duration:103;
 m.old=m.frame;
 const a=crewLead(q);
 if(how==='copy'&&m.round)crewPleatSnap(q,b);
 crewEvent(q,'rewindSteps',a,{i:m.round,count:m.friends.length,how});
 crewClear(q);
}
function crewHourFrame(b,m,frame){
 m.cursor=frame;
 for(const e of m.friends){
    const index=Math.min(frame,e.tape.length-1);
    e.here=crewHourRecall(b,e.tape[index]);
    if(frame>=e.tape.length){
       e.here.vx=e.here.vy=e.here.vz=0;
    }
    e.spot=crewHourStanding(b,m,e.here);
 }
}
function crewHourReverse(q,m,skip){
 const age=q.t-m.since;
 const b=q.field.pleat.wards[m.i],a=crewLead(q);
 const instant=skip&&age>15||q.book.cinema===false;
 if(instant||age>=m.backTime){
    if(b.move)crewPleatForm(q,b,b.goal);
    if(m.returning==='next'){
       m.round=1;
       crewHourOpen(q,m,b);
    }else crewHourReset(q,m,b);
    return;
 }
 const k=ss(0,m.backTime,age);
 const frame=Math.round((1-k)*m.old);
 const sample=m.walk[Math.min(m.walk.length-1,frame)];
 if(sample){
    const {u,s,h,...pose}=crewHourRecall(b,sample);
    Object.assign(a,pose);
    a.deck=-1;
    crewRemember(a);
 }
 crewHourFrame(b,m,frame);
}
function crewPleatHourTick(q,m,b,a){
 const started=q.controls.amount>.113||!a.ground;
 if(!m.ready&&!started)return;
 if(!m.ready){
    m.ready=true;
    crewEvent(q,'windWatch',a,{i:m.round});
 }
 const loc=crewHourLocal(b,a);
 if(a.swim||a.climb||Math.abs(loc.s)>6.137||Math.abs(loc.u-m.start.u)>11.343){
    crewHourTurn(q,m,b,'again');return;
 }
 if(m.frame&&!(m.frame%120)&&m.frame<CREW_HOUR_TAPE)
    crewEvent(q,'watchBeat',a,{i:m.frame/120});
 m.walk.push(crewHourMark(b,a));
 crewHourFrame(b,m,m.frame++);
 const stand=crewHourStanding(b,m,a);
 if(stand!==m.stand){m.stand=stand;m.press=0;}
 const free=stand>=0&&!crewHourOccupied(m,stand);
 const together=m.friends.length===m.marks.length-1;
 const synced=!together||m.friends.every(e=>e.spot===e.mark);
 m.press=free&&synced?m.press+1:0;
 if(m.press===1)crewEvent(q,'hourMark',a,{i:stand,together});
 if(m.press>=66){
    if(!together){crewHourBind(q,m,b);return;}
    if(!m.round){crewHourTurn(q,m,b,'next');return;}
    crewPleatWin(q,m,!m.corrections&&q.t-m.at<3600);return;
 }
 if(m.frame>=CREW_HOUR_TAPE&&!free)crewHourTurn(q,m,b,'again');
 else if(m.frame>=CREW_HOUR_TAPE+70)crewHourTurn(q,m,b,'again');
}
