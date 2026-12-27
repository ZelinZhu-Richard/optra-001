/* The route from the quay stays in Bellwater. Predict an outside
   intercept on the moving course, then take the current from there.
   All three passages have a continuous world-space start and end. */
function crewArchiveWakeRide(q,a){
 const w=q.archive;
 return !!(w&&w.mode!=='idle'&&crewGap(a,w.pose)<63.4);
}
function crewArchiveMeet(w,h){
 // One guide point every two degrees around the predicted hull. The
 // shallowest clear approach stays outside the footprint of all feet.
 let end,span=283;
 for(let pass=0;pass<4;pass++){
    const m=crewArchiveCourse(w.t+span*w.rate);
    let best=Infinity;
    for(let i=0;i<180;i++){
       const a=i*TAU/180;
       const p={x:m.x+33.255*Math.sin(a),z:m.z+33.255*Math.cos(a)};
       if(p.z<257.4||Math.hypot(p.x,p.z)>349.82)continue;
       const cost=crewGap(h,p)+.161*Math.abs(p.x-h.x)+.177*Math.abs(p.z-270);
       if(cost<best){best=cost;end=p;}
    }
    if(pass<3)span=Math.round(clamp(125+crewGap(h,end)*3.061,184,443));
 }
 return {...end,span};
}
function crewArchiveLine(q,kind){
 const w=q.archive,h=crewLead(q);
 if(w.line||h.stun||!h.hp||q.outcome)return false;
 const p=crewArchiveLocal(w.pose,h),dist=crewGap(w.pose,h);
 const onDeck=dist<14.267&&p.y>-.46;
 const connect=kind==='return'&&!onDeck&&dist<46.724&&p.y<-.69;
 if(connect)kind='board';
 const launch=kind==='launch',home=kind==='return';
 if(!launch&&q.stag?.on)crewDismount(q,h,'line');
 const hoist=crewArchiveHoist(w,h);
 const dive=launch&&onDeck;
 const t=home?CREW_ARCHIVE_DESK:launch&&!dive?crewArchiveMeet(w,h):dive?
    {x:h.x,z:h.z,end:hoist.side*29.678,lateral:clamp(p.x,-4.412,4.412)}:w.pose;
 const span=dive?207:launch?t.span:home?clamp(171+Math.round(crewGap(h,t)*2.691),219,457):hoist.span;
 const lane=Math.sin(hoist.out);
 const landing={x:lane*7.922,z:hoist.side*Math.sqrt(1-lane*lane)*8.43};
 w.line={age:0,kind,span,t,landing,from:{x:h.x,y:h.y,z:h.z,yaw:h.yaw},trail:[],
    onDeck,connect,start:p,hoist,dive};
 h.action=h.travel=h.rideWind=h.climb=null;
 if(q.stag){q.stag.dash=0;q.stag.run=0;q.stag.drop=null;}
 q.focus=q.soft=0;h.stun=0;h.chain=0;
 h.aim=h.ground=h.wet=h.swim=h.glide=false;h.deck=-1;h.kx=h.kz=h.vx=h.vy=h.vz=0;
 h.safety=Math.max(h.safety,span+56);q.vigor=100;q.rest=7;
 crewClear(q);crewEvent(q,'catch',h,{slot:h.slot});
 return true;
}
function crewArchivePass(q,a){
 const w=q.archive,line=w.line,{kind,span,t,from:f,landing:g,trail}=line;
 const home=kind==='return',launch=kind==='launch';
 const k=sat(++line.age/span),u=ss(0,1,k),sea=q.field.sea;
 const B=home?t:launch?{x:t.x,y:sea,z:t.z}:crewArchiveWorld(w.pose,g.x,0,g.z);
 const y=f.y,z=f.z,arc=4*k*(1-k);
 if(line.dive){
    crewArchiveDive(w,line,a,k,sea);
    B.x=a.x;B.z=a.z;
 }else if(launch){
    // Start straight out over the parapet before turning toward the
    // incoming stamp. Save most of the descent for the last third.
    a.x=lerp(f.x,B.x,ss(.083,1,k));
    a.z=lerp(z,B.z,ss(.327,1,k))+arc*(z<251?2.942:1.173);
    a.y=lerp(y,B.y,ss(.31,1,k))+arc*(y>sea+16?6.414:3.974);
 }else if(home)crewArchiveHome(w,line,a,k);
 else crewArchiveLift(q,line,a,B);
 const turn=home?Math.PI:crewYaw(a,w.pose);
 const heading=crewGap(f,B)>.413?crewYaw(f,B):f.yaw;
 a.yaw=f.yaw+ss(0,.19,k)*angDiff(heading,f.yaw)+ss(.601,1,k)*angDiff(turn,heading);
 a.vx=(a.x-a.ox)*120;a.vy=(a.y-a.oy)*120;a.vz=(a.z-a.oz)*120;
 a.stride+=.078;a.flight=1;
 if(!launch)a.glide=true;
 if(line.age%3===0){
    trail.push({x:a.x,y:a.y,z:a.z,yaw:a.yaw});
    if(trail.length>33)trail.shift();
 }
 if(k<1)return;
 w.line=null;a.glide=false;
 a.vx=a.vy=a.vz=a.flight=a.airCuts=a.leap=0;
 a.x=B.x;a.z=B.z;a.y=B.y;
 a.yaw=q.controls.yaw=turn;
 a.wet=launch;a.ground=true;
 if(launch){
    q.stag.leaps=q.stag.rank;q.stag.rest=0;
    w.start=q.t;w.safe=q.t+144;
    if(w.race){w.runAt=q.real;crewEvent(q,'raceOn',a);}
    if(w.rapid&&w.mode==='open')crewArchiveLine(q,'board');
    crewEvent(q,'alight',a,{slot:a.slot,wet:true,rank:q.stag.rank});
 }else{
    if(!home)a.deck=w.roof.id;
    crewGround(q,a);
    if(home)crewArchiveLeave(q);
    else if(line.connect)crewArchiveLine(q,'return');
    crewEvent(q,'arrive',a,{slot:a.slot});
 }
 w.landed=q.t;crewClear(q);
}
function crewArchiveLeave(q){
 const w=q.archive,h=crewLead(q);
 if(!w)return;
 for(const o of w.locks)o.gone=true;
 w.locks.length=0;w.swells.length=0;
 w.mode='idle';w.start=0;w.guard=null;w.line=null;
 w.race=w.rapid=false;w.runAt=null;w.spare=w.recorder=w.echo=w.memory=null;
 w.seal=q.port.log.archive.seal;
 if(q.stag?.borrowed){
    if(q.stag.on)crewDismount(q,h,'shore');
    q.stag=null;
 }
 q.focus=q.soft=0;w.rate=1;
 q.port.save=true;
}
function crewArchiveRide(q){
 let s=q.stag;
 const a=crewLead(q);
 if(!s)s=crewSaddle(q,false,true);
 if(!s||s.on)return !!s;
 if(!a.hp||a.stun||a.action||a.travel||a.climb||!(a.ground||a.swim))return false;
 s.rest=0;s.drop=null;q.vigor=100;
 return crewMount(q,a,true);
}
function crewArchiveAtDesk(q){
 const h=crewLead(q),p=CREW_ARCHIVE_DESK;
 if(!q.port||q.port.threat||q.port.reward||q.outcome||q.archive.mode!=='idle')return false;
 Object.assign(h,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,flight:0,wet:false,swim:false,ground:true,stun:0,
    travel:null,climb:null,action:null,glide:false,vx:0,vy:0,vz:0,kx:0,kz:0,rideWind:null});
 crewRemember(h);crewGround(q,h);
 q.controls.yaw=h.yaw;q.port.log.home=0;
 if(q.stag?.on)crewStagAfter(q);
 return true;
}
function crewArchiveStart(q,race=false){
 const h=crewLead(q),w=q.archive,c=q.port;
 if(!w||w.mode!=='idle'||c.threat||c.reward||q.outcome||h.stun||h.action||!h.hp)return false;
 const p=c.log.archive;
 const onDeck=crewArchiveHere(q);
 const close=crewGap(h,w.pose)<52.5&&h.y<w.pose.y-4;
 if(race&&!p.clears)return false;
 if(q.ember)return crewKeeperRetire(q)&&crewArchiveStart(q,race);
 const open=!race&&p.seal===15;
 if(!(open&&onDeck)&&!crewArchiveRide(q))return false;
 w.mode=open?'open':'hunt';
 w.race=race;w.runAt=null;w.rapid=open;
 w.earned=0;w.seal=race?0:p.seal;w.age=0;w.safe=q.t+144;
 w.fall=0;w.start=q.t;w.catches=0;
 w.entry={at:q.t,hurt:q.stats.taken,falls:q.stats.falls};
 p.seen=true;
 q.vigor=100;q.rest=0;
 c.dialog=c.focus=null;c.save=true;
 crewClear(q);
 if(open){
    if(!onDeck)crewArchiveLine(q,close?'board':'launch');
    return true;
 }
 crewArchiveLocks(q);
 if(!close||race)crewArchiveLine(q,'launch');
 return true;
}
function crewArchiveRetry(q){
 const w=q?.archive;
 if(!w||q.outcome!=='lost'||q.port.dialog?.kind!=='rescue')return '';
 if(w.race&&(w.mode==='hunt'||w.mode==='open'||w.mode==='duel'))return 'race';
 return w.mode==='duel'?'duel':w.mode==='hunt'||w.mode==='open'?'hunt':'';
}
function crewArchiveReplay(q,kind){
 const w=q.archive,p=q.port.log.archive;
 if(!crewArchiveAtDesk(q))return false;
 if(kind==='race'||kind==='hunt')return crewArchiveStart(q,kind==='race');
 if(kind!=='duel'||p.seal!==15)return false;
 // The bell restores the crew. A saved seal opens the floor. Restart
 // the duel in the moving frame, without resurrecting an old enemy.
 crewArchiveStand(q,crewLead(q),0,5.916,0);
 w.mode='open';w.seal=15;w.earned=0;w.age=0;
 return crewArchiveWind(q);
}
