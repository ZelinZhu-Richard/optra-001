/* Carry a courier at a fixed material address. The actor still owns a
   world-space capsule. Tag partners, lock-on and melee sweeps need it
   there even in the middle of a jump. */
function crewAlbaWatch(q,t=0,bank=0){
 if(q.alba)return q.alba;
 const f=q.field;
 const w=q.alba={
    pose:crewAlbaPose(crewAlbaFrame(),t,bank),last:crewAlbaPose(crewAlbaFrame(),t-1,bank),
    t,bank,age:0,elapsed:0,turn:0,bearing:0,step:q.t,
    plane:{},mark:{},edge:{},ray:{},facing:{},shear:{},wind:{},
    field:{floor:f.floor,ground:f.ground,slide:f.slide,clip:f.clip,before:f.before,after:f.after},
    mode:'ride',onTick:null,landings:0
 };
 crewAlbaBindField(f,w);
 return w;
}
// The live duel, rewind cursor and playable echo each have their own
// deformation, ray scratch space and closures over the correct wing.
function crewAlbaBindField(f,w){
 f.clip=(a,b,r,...args)=>{
    const first=w.field.clip(a,b,r,...args);
    if(first<.00001)return first;
    return crewAlbaSweep(w.pose,w.pose,a,b,r,false,first,w.ray)?.t??first;
 };
 f.floor=(x,z,limit=Infinity)=>{
    const y=w.field.floor(x,z,limit);
    if(limit<w.pose.min||Math.abs(w.pose.x-x)>45||Math.abs(w.pose.z-z)>45)return y;
    const plane=crewAlbaUnder(w.pose,x,z,w.plane);
    return plane.edge>=-1e-6&&plane.y<=limit+.00008?Math.max(plane.y,y):y;
 };
 f.before=crewAlbaBefore;f.after=crewAlbaAfter;
 f.slide=crewAlbaSlide;f.ground=crewAlbaGround;
}
function crewAlbaClose(q){
 const w=q.alba;
 if(!w)return;
 Object.assign(q.field,w.field);
 for(const a of [...q.roster,...q.foes])a.feather=null;
 q.alba=null;
}
function crewAlbaPin(q,a,x,z){
 let r=a.feather;
 if(!r)r=a.feather={t:-1,x,z,dx:0,dy:0,dz:0};
 const w=q.alba,p=crewAlbaPoint(w.pose,x,z,0,w.mark),old=crewAlbaPoint(w.last,x,z,0,w.edge);
 r.dx=p.x-old.x;r.dy=p.y-old.y;r.dz=p.z-old.z;
 r.x=x;r.z=z;r.t=q.t;r.lift=0;
 a.x=p.x;a.y=p.y+(a.iro?.height||0);a.z=p.z;
 a.ground=true;a.deck=-1;a.vy=0;
 a.airCuts=0;a.airDodge=a.swim=a.wet=a.glide=false;
 return r;
}
function crewAlbaBoard(q,a,x,z,yaw=q.alba.pose.yaw){
 crewAlbaPin(q,a,x,z);
 a.yaw=yaw;a.ox=a.x;a.oy=a.y;a.oz=a.z;a.oyaw=yaw;
 a.vx=a.vz=a.kx=a.kz=0;
 a.travel=a.climb=null;
 if(!a.foe&&a===crewLead(q))q.controls.yaw=q.controls.dir=yaw;
}
function crewAlbaSlide(q,a,x,z){
 const w=q.alba;
 // A metre of stick travel remains a metre along a steep panel.
 // Share the direction between adjacent faces at a crease.
 if(a.feather?.t===q.t&&a.ground){
    const b=crewAlbaUnder(w.pose,x,z,w.mark),dx=x-a.x,dz=z-a.z;
    const d=Math.hypot(dx,dz);
    if(d>1e-8){
       const k=d/Math.hypot(dx,dz,b.y-a.y);
       x=a.x+dx*k;z=a.z+dz*k;
    }
    a.x=x;a.z=z;
    const c=crewAlbaUnder(w.pose,x,z,w.mark);
    if(c.edge>=-1e-6)a.y=c.y;
    return true;
 }
 return w.field.slide(q,a,x,z);
}
function crewAlbaGround(q,a,rising){
 const w=q.alba,r=a.feather,p=w.pose;
 if(r?.t===q.t&&a.ground&&!rising){
    const b=crewAlbaUnder(p,a.x,a.z,w.mark);
    if(b.edge>=-1e-6){
       // Preserve the original coordinate of a stationary foot to
       // avoid accumulating small inverse errors across many laps.
       const still=Math.abs(b.x-r.x)+Math.abs(b.z-r.z)<1e-10;
       crewAlbaPin(q,a,still?r.x:b.x,still?r.z:b.z);return;
    }
    // The actor walked past a boundary of the panel it was
    // standing on. Do not count the t=0 contact as a second landing.
    a.ground=false;r.left=q.t;
 }
 const old=r?.t===q.t&&r.ox!=null?r:w.facing;
 if(old===w.facing){old.ox=a.ox;old.oy=a.oy;old.oz=a.oz;}
 if(r?.left!==q.t&&!a.ground&&!a.swim&&Math.min(a.y,old.oy)<Math.max(p.max,w.last.max)+.11&&
    Math.max(a.y,old.oy)>Math.min(p.min,w.last.min)-.11){
    const before=w.wind;
    before.x=old.ox;before.y=old.oy;before.z=old.oz;
    const hit=crewAlbaSweep(w.last,p,before,a,0,true,1,w.ray);
    if(hit){
       const rel=-a.vy;
       // Resolve contact at time of impact. Move with the feather
       // for the remaining fraction rather than snapping straight up.
       const seat=crewAlbaPin(q,a,hit.x,hit.z);
       if(a===crewLead(q)){
          w.landings++;
          const impact=rel+seat.dy*CREW_HZ;
          if(impact>4.3)crewEvent(q,'land',a,{slot:a.slot,impact:Math.min(31,impact)});
       }
       return;
    }
 }
 // Make a last-moment switch or dash back towards the hem. The
 // returning courier can still catch the edge with a hand while
 // their feet pass beneath it. Never count this as a swept landing.
 if(w.mode==='duel'&&r&&!a.ground&&!a.swim&&crewLead(q)===a){
    const d=crewAlbaUnder(p,a.x,a.z,w.edge);
    const height=d.y-a.y;
    if(height>0&&height<a.height*.887&&d.edge>=-.158){
       const prev=crewAlbaUnder(w.last,old.ox,old.oz,w.shear);
       if(prev.edge<-.117&&d.edge>prev.edge+.014){
          const at=crewIroLimit(d.x,d.z,.397,41.51);
          crewAlbaPin(q,a,at.x,at.z);
          w.reaches++;crewEnergy(a,9);
          crewEvent(q,'feather',a,{slot:a.slot});
          return;
       }
    }
 }
 w.field.ground(q,a,rising);
 if(a.ground||a.swim)a.feather=null;
}
function crewAlbaRelocate(w,p){
 if(!p||!Number.isFinite(p.y)||!Number.isFinite(p.x)||!Number.isFinite(p.z))return;
 const b=crewAlbaUnder(w.last,p.x,p.z,w.mark);
 crewAlbaPoint(w.pose,b.x,b.z,p.y-b.y,p);
 if(Number.isFinite(p.yaw))p.yaw=angDiff(p.yaw+w.turn,0);
}
function crewAlbaCarry(q,a){
 const w=q.alba,r=a.feather;
 if(!r)return;
 if(a.foe){r.sweep=q.t;r.ox=a.x;r.oy=a.y;r.oz=a.z;}
 if(!a.ground||r.t!==q.t-1){
    // Planar momentum lasts through a jump. The pilot can steer out
    // of it by gliding. Vertical take-off is a one-time impulse.
    const since=q.t-r.t;
    if(a.ground||a.swim||a.travel||a.climb||since>213||since<0){a.feather=null;return;}
    if(since===1&&r.lift){a.vy+=r.lift;r.lift=0;}
    const f=ss(213,86,since);
    a.x+=f*r.dx;a.z+=f*r.dz;
    if(a.glide){r.dx*=.983;r.dz*=.983;}
    return;
 }
 r.ox=a.x;r.oy=a.y;r.oz=a.z;
 crewAlbaPin(q,a,r.x,r.z);
 const u=a.action,theta=w.turn,c=Math.cos(theta),s=Math.sin(theta);
 a.yaw=angDiff(a.yaw+theta,0);
 const x=a.vx,z=a.vz;
 a.vx=x*c+z*s;a.vz=z*c-x*s;
 if(a===crewLead(q)){
    const v=q.controls;
    v.yaw=angDiff(v.yaw+theta,0);v.dir=angDiff(v.dir+theta,0);
    const dx=v.dx,dz=v.dz;
    v.dx=dx*c+dz*s;v.dz=dz*c-dx*s;
    w.bearing+=theta;
 }
 if(u){
    if(Number.isFinite(u.heading))u.heading=angDiff(u.heading+theta,0);
    if(Number.isFinite(u.dx)&&Number.isFinite(u.dz)){
       const dx=u.dx,dz=u.dz;
       u.dx=dx*c+dz*s;u.dz=dz*c-dx*s;
    }
    crewAlbaRelocate(w,u.aim);crewAlbaRelocate(w,u.origin);
 }
 if(!a.foe)return;
 const v=a.plan;
 if(!v||a.iro)return;
 crewAlbaRelocate(w,v);crewAlbaRelocate(w,v.mark);
 if(Number.isFinite(v.dir))v.dir=angDiff(v.dir+theta,0);
}
function crewAlbaBefore(q){
 const w=q.alba,paper=q.field.paper;
 if(paper){paper.advance?.(q,crewLead(q));paper.weather(crewLead(q),q.climate);}
 w.age++;w.t++;w.step=q.t;
 const old=w.last;w.last=w.pose;
 w.pose=crewAlbaPose(old,w.t,w.bank);
 w.turn=angDiff(w.pose.yaw,w.last.yaw);
 for(const a of q.roster)if(a.fade||a.stay||a===crewLead(q))crewAlbaCarry(q,a);
 for(const o of q.foes)if(!o.gone&&!o.asleep)crewAlbaCarry(q,o);
 for(const e of q.effects){
    if(e.link||!Number.isFinite(e.y))continue;
    if(e.folded===undefined){
       const c=crewAlbaUnder(w.last,e.x,e.z,w.mark);
       e.folded=c.edge>=-2&&Math.abs(c.y-e.y)<3.68;
    }
    if(e.folded)crewAlbaRelocate(w,e);
 }
}
function crewAlbaAfter(q){
 const w=q.alba;
 q.field.paper?.follow?.(q,crewLead(q));
 if(w.onTick)w.onTick(q,w);
}
