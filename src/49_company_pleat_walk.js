/* Map a point on an articulated street to its next position. A foot
   is pinned by its coordinate along the unfolded sheet. A character
   on a balcony or climbing a moving wall keeps the same local grip. */
function crewPleatFoot(b,r,fold=b.open){
 const p=CREW_PLEAT,angle=fold*p.pitch,len=p.span*Math.cos(angle);
 const v=clamp((r-p.hub)/len,0,4);
 const u=v%2;
 return p.y+Math.min(u,2-u)*p.span*Math.sin(angle);
}
function crewPleatCarry(q,a,b){
 if(a.hp<=0||!b.shifting)return;
 const f=q.field,p=CREW_PLEAT;
 const d=f.solids[a.climb?a.climb.side:a.deck];
 const dx=b.r-b.prev;
 const {r,s}=crewPleatLocal(b,a);
 if(r<p.hub-1||Math.abs(s)>p.quay+3||r>Math.max(b.r,b.prev)+p.quay+2)return;
 if(d?.ward===b.i&&(a.climb||a.ground&&!a.swim)){
    if(d.hinge==null){
       a.x+=b.dx*dx;a.z+=b.dz*dx;
    }else{
       const mag=Math.cos(b.theta)/Math.cos(b.was*p.pitch);
       const next=p.hub+(r-p.hub)*mag;
       a.x+=b.dx*(next-r);a.z+=b.dz*(next-r);
       a.y+=crewPleatFoot(b,next)-crewPleatFoot(b,r,b.was);
    }
    return;
 }
 // A rising fold can catch a glider from below. When a street falls
 // on a swimmer, keep the head below the moving underside.
 if(Math.abs(s)<p.half+.01&&r>=p.hub&&r<b.r-p.quay){
    const top=crewPleatFoot(b,r),old=crewPleatFoot(b,r,b.was);
    if(old<=a.y+.02&&a.y<top){
       a.y=top;
       if(a.vy<0)a.vy=0;
    }
    const under=top-.431/Math.cos(b.theta);
    if(a.y+a.height>under&&a.y+a.height<=old-.431/Math.cos(b.was*p.pitch)+.02){
       a.y=under-a.height;a.vy=Math.min(a.vy,0);
    }
 }
 // A district moves faster than a swimmer. Sweep the leading edges
 // in the rest frame of each wall, even across a bevel.
 for(const {skin:v} of b.blocks){
    if(v.y<a.y+.06||Math.abs(v.x-a.x)>v.w+a.r+.011||Math.abs(v.z-a.z)>v.h+a.r+.011)continue;
    const x=a.x-v.x,z=a.z-v.z;
    let dist=-Infinity,normal=null;
    for(const e of v.edges){
       const d=x*e.nx+z*e.nz-e.d;
       if(d>dist){dist=d;normal=e;}
    }
    if(dist>=a.r||dist< -1||!normal)continue;
    const approach=(normal.nx*b.dx+normal.nz*b.dz)*dx;
    if(approach>0){
       a.x+=normal.nx*(a.r-dist+.0001);
       a.z+=normal.nz*(a.r-dist+.0001);
    }
 }
}
function crewPleatShift(q){
 for(const b of q.field.pleat.wards){
    if(!crewPleatHingeStep(q.field,b))continue;
    if(b.i===1&&q.pleat.active?.i===1&&q.pleat.active.mode==='play'){
       crewWharfMove(q,b);continue;
    }
    for(const a of q.roster)if(a.fade)crewPleatCarry(q,a,b);
    for(const o of q.foes)if(!o.asleep&&!o.gone){
       crewPleatCarry(q,o,b);
       if(o.post===b.i){
          o.from.x+=b.dx*(b.r-b.prev);o.from.z+=b.dz*(b.r-b.prev);
       }
    }
 }
}
function crewPleatSide(q,a=crewLead(q)){
 const f=q.field,s=f.solids[a.deck];
 if(a.ground&&s?.ward!=null)return f.pleat.wards[s.ward];
 const p=CREW_PLEAT,r=crewGap(a,p),c=q.controls;
 const x=r>=14?a.x-p.x:c.amount>.2?c.dx:-Math.sin(c.yaw);
 const z=r>=14?a.z-p.z:c.amount>.2?c.dz:-Math.cos(c.yaw);
 return f.pleat.wards[Math.abs(x)>Math.abs(z)?x<0?3:1:z<0?0:2];
}
function crewPleatSnap(q,b){
 if(!b||!crewPleatPull(b))return false;
 const l=q.pleat;
 l.turn={at:q.t,i:b.i,rise:b.goal};
 l.save=true;
 const bit=1<<b.i;q.book.pleat.shape=b.goal?q.book.pleat.shape|bit:q.book.pleat.shape&~bit;
 crewEvent(q,'hinge',crewLead(q),{side:b.i,rise:b.goal});
 return true;
}
function crewPleatSpring(q,a){
 if(a!==crewLead(q)||!a.ground||a.swim)return false;
 const deck=q.field.solids[a.deck];
 if(deck?.hinge==null)return false;
 const b=q.field.pleat.wards[deck.ward],m=b.move;
 if(!m)return false;
 const s=q.pleat,c=q.controls;
 const phase=m.age/CREW_PLEAT.duration;
 const gold=Math.abs(phase-.5)<.17;
 const face=c.amount>.13?c.dir:c.yaw;
 const dir=Math.sin(face)*b.dx+Math.cos(face)*b.dz>.08?-1:1;
 const x=b.dx*dir,z=b.dz*dir,yaw=Math.atan2(-x,-z);
 const speed=gold?24.1:19.61;
 s.vault={i:b.i,at:q.t,age:0,gold,x,z,speed,dir,from:{x:a.x,y:a.y,z:a.z},trail:[]};
 a.yaw=yaw;a.vy=gold?30.671:27.778;a.vx=speed*x;a.vz=speed*z;
 a.kx=a.kz=0;a.safety=Math.max(a.safety,29);
 a.leap=0;a.ground=a.swim=a.glide=false;a.deck=-1;
 if(a.action?.key==='dodge')a.action=null;
 q.vigor=100;
 crewEvent(q,'paperLeap',a,{side:b.i,slot:a.slot,gold});
 return true;
}
function crewPleatFly(q,a){
 const l=q.pleat,m=l.vault;
 if(!m)return;
 if(a.action||a.stun||a.climb||a.travel||a.ground||a.glide||a.hp<=0||m.age>=258){
    l.vault=null;return;
 }
 const u=++m.age,c=q.controls;
 const launch=ss(224,117,u);
 const wish=c.amount>.105,blend=wish?ss(3,56,u):0;
 const speed=lerp(8.63,m.speed,launch);
 const x=lerp(m.x,c.dx,blend),z=lerp(m.z,c.dz,blend);
 a.vx=lerp(a.vx,x*speed,.366);
 a.vz=lerp(a.vz,z*speed,.366);
 if(u%3===1){
    m.trail.push({x:a.x,y:a.y,z:a.z});
    if(m.trail.length>17)m.trail.shift();
 }
}
