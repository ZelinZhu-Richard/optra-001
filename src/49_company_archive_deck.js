/* One rigid frame drives the model, convex collision and combat on its
   roof. Recompute edges from the original local points, never last
   tick's polygon. That keeps the heel of a stationary rider on the same
   painted tile through any number of turns. */
function crewArchivePlate(f,w,r=CREW_ARCHIVE.rim,x=0,y=0,z=0){
 const s=crewDisk(f,w.pose.x,w.pose.y,w.pose.z,r,{sides:24,kind:'archive',town:0,moving:true,deep:1.94});
 s.archive=true;s.mount={x,y,z};s.pattern=s.poly.map(([u,v])=>[u+x,v+z]);
 w.decks.push(s);
 crewArchiveStamp(f,w,s);
 return s;
}
function crewArchiveStamp(f,w,s){
 const m=w.pose,k=s.mount,g=crewArchiveWorld(m,k.x,k.y,k.z);
 crewIndexLayer(f,s,false);
 s.dx=g.x-s.x;s.dy=g.y-s.y;s.dz=g.z-s.z;
 s.x=g.x;s.y=g.y;s.z=g.z;s.yaw=-m.yaw;
 s.gx=-m.ux/m.uy;s.gz=-m.uz/m.uy;
 s.w=s.h=0;
 const n=s.poly.length;
 for(let i=0;i<n;i++){
    const [r,b]=s.pattern[i],x=r-k.x,z=b-k.z;
    const u=s.poly[i];
    u[0]=m.rx*x+m.bx*z;u[1]=m.rz*x+m.bz*z;
    s.w=Math.max(s.w,Math.abs(u[0]));s.h=Math.max(s.h,Math.abs(u[1]));
 }
 for(let i=0;i<n;i++){
    const a=s.poly[i],b=s.poly[(i+1)%n],e=s.edges[i];
    e.ex=b[0]-a[0];e.ez=b[1]-a[1];
    const inv=1/Math.hypot(e.ex,e.ez);
    e.ax=a[0];e.az=a[1];e.inv2=inv*inv;
    e.nx=e.ez*inv;e.nz=-e.ex*inv;e.d=e.nx*e.ax+e.nz*e.az;
 }
 crewIndexLayer(f,s,true);
}
function crewArchiveMove(w,p){
 if(!p||!Number.isFinite(p.y))return;
 const local=crewArchiveLocal(w.last,p);
 crewArchiveWorld(w.pose,local.x,local.y,local.z,p);
 if(Number.isFinite(p.yaw))p.yaw=angDiff(p.yaw+w.turn,0);
}
function crewArchiveCarry(q,a,s){
 const w=q.archive;
 const x=a.x,y=a.y,z=a.z;
 crewArchiveMove(w,a);
 a.y=crewStratum(s,a.x,a.z);
 // Store planar momentum for a jump. It belongs to the body, not
 // to the next target chosen by the camera.
 const ride=a.rideWind||(a.rideWind={});
 ride.t=q.t;ride.x=a.x-x;ride.y=a.y-y;ride.z=a.z-z;
 const u=a.action;
 if(u){
    if(Number.isFinite(u.heading))u.heading=angDiff(u.heading+w.turn,0);
    crewArchiveMove(w,u.origin);crewArchiveMove(w,u.aim);
    // An attack's root motion is expressed in the same basis as its
    // heading. Rebase the pending distance when the roof turns.
    if(w.turn&&Number.isFinite(u.dx)&&Number.isFinite(u.dz)){
       const c=Math.cos(w.turn),s=Math.sin(w.turn),x=u.dx,z=u.dz;
       u.dx=c*x+s*z;u.dz=c*z-s*x;
    }
 }
 if(!a.foe){
    if(a===crewLead(q)){
       q.controls.yaw=angDiff(q.controls.yaw+w.turn,0);
       w.bearing+=w.turn;
    }
    return;
 }
 if(a.archiveGuard)crewArchiveMove(w,a.from);
 const p=a.plan;
 if(!p)return;
 crewArchiveMove(w,p);
 p.dir=angDiff(p.dir+w.turn,0);
 const old=p.mark.y;
 crewArchiveMove(w,p.mark);
 if(Number.isFinite(p.aimY))p.aimY+=p.mark.y-old;
 if(p.prints)for(const mark of p.prints)crewArchiveMove(w,mark);
}
function crewArchiveAir(q,a){
 const w=a.rideWind;
 if(!w)return;
 if(a.ground||a.swim||a.climb||a.travel||a.stun||q.t-w.t>218){a.rideWind=null;return;}
 const fade=ss(202,92,q.t-w.t);
 if(fade)crewDisplace(q,a,w.x*fade,w.z*fade);
}
function crewArchiveFields(q,w){
 for(const e of q.effects){
    if(e.link||!Number.isFinite(e.y))continue;
    if(!e.archiveChecked){
       e.archiveChecked=true;
       const p=crewArchiveLocal(w.last,e);
       e.onRoof=Math.abs(p.y)<1.92&&Math.hypot(p.x,p.z)<CREW_ARCHIVE.rim+1;
    }
    if(e.onRoof)crewArchiveMove(w,e);
 }
}
function crewArchiveBegin(q){
 const t=(q.clock+CREW_ARCHIVE.lap-2683+728)%CREW_ARCHIVE.lap;
 const pose=crewArchivePose(t,q.field.sea);
 const w=q.archive={pose,last:{...pose},t,clock:q.clock,decks:[],legs:[],turn:0,bearing:0,dip:0,weight:1,rate:1};
 Object.assign(w,{mode:'idle',locks:[],swells:[],seal:q.port.log.archive.seal,press:0,wait:0,age:0});
 w.roof=crewArchivePlate(q.field,w);
 for(let i=0;i<8;i++)w.legs.push(crewArchiveStride(pose,t,i,q.field.sea));
 return w;
}
function crewArchiveSail(q){
 const w=q.archive,f=q.field;
 if(!w||w.clock===q.clock)return;
 const delta=q.clock-w.clock;
 w.clock=q.clock;
 w.t=(w.t+delta*w.rate+CREW_ARCHIVE.lap)%CREW_ARCHIVE.lap;
 const tmp=w.last;w.last=w.pose;
 w.pose=crewArchivePose(w.t,f.sea,w.dip,w.weight,tmp);
 w.turn=angDiff(w.pose.yaw,w.last.yaw);
 for(const s of w.decks)crewArchiveStamp(f,w,s);
 for(let i=0;i<8;i++)crewArchiveStride(w.pose,w.t,i,f.sea,w.legs[i]);
 if(q.effects.length)crewArchiveFields(q,w);
 if(q.stag)crewStagCarry(q);
}

/* Fire-control solution in the air, not a curved bolt attached to a
   turning deck. In each pass, predict the position of the marked tile
   at arrival and subtract the projectile's inherited translation. The
   first substep is fired on the current frame, before the roof moves. */
function crewArchiveIntercept(q,target,p,speed,drift,assist=0){
 const w=q.archive;
 if(target.deck!==w.roof.id&&!target.onClock)return null;
 const local=crewArchiveLocal(w.pose,{
    x:target.x+(target.vx||0)*assist,
    y:target.y+(target.height||0)*.51,
    z:target.z+(target.vz||0)*assist
 });
 let ticks=120*crewGap(p,target)/speed;
 const out={},frame={};
 for(let i=0;i<4;i++){
    const time=clamp(ticks-1,0,279);
    const m=crewArchivePose(w.t+time*w.rate,crewSeaAt(q.clock+time),w.dip,w.weight,frame);
    crewArchiveWorld(m,local.x,local.y,local.z,out);
    out.x-=drift.x*ticks;out.z-=drift.z*ticks;
    ticks=120*Math.hypot(out.x-p.x,out.y-p.y,out.z-p.z)/speed;
 }
 return out;
}
