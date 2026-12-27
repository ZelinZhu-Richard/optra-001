/* Hold jump into a wall to climb. The normal is read from the last
   actual contact. A sloping roof is followed at the point underneath
   the hands, rather than using the height at the building's centre. */
function crewCanClimb(q,a){
 if(q.field.grip)return q.field.grip(q,a);
 const s=q.field.solids?.[a.fence];
 if(!s||s.off||s.pass||a.barrier<q.t-4||a.spent>q.t||a.stun||q.vigor<6)return false;
 if(a.y+.13>crewStratum(s,a.x,a.z)||s.kind==='lift')return false;
 const c=q.controls;
 if(c.dx*a.wallX+c.dz*a.wallZ>-.27)return false;
 return true;
}
function crewGripWall(q,a){
 const c=q.controls;
 if(!(c.held&CREW_KEY.jump)){a.noGrip=false;return;}
 if(a.noGrip||!crewCanClimb(q,a))return;
 a.climb={side:a.fence,age:0,nx:a.wallX,nz:a.wallZ};
 a.ground=false;a.swim=false;a.glide=false;a.sail=0;a.deck=-1;
 a.leap=0;a.airDodge=false;a.aim=false;a.kx=a.kz=0;
 q.focus=0;
 crewConsume(q,CREW_KEY.jump);
 crewEvent(q,'grip',a,{slot:a.slot});
}
function crewDropWall(q,a,kick=false){
 const g=a.climb;
 if(!g)return;
 a.climb=null;a.spent=q.t+(kick?28:14);
 a.vx=g.nx*(kick?5.146:.299);a.vz=g.nz*(kick?5.146:.299);
 a.vy=kick?7.9:Math.min(a.vy,1.38);
 a.leap=0;a.ground=false;
 if(kick){a.yaw=Math.atan2(-g.nx,-g.nz);crewEvent(q,'jump',a,{slot:a.slot});}
}
function crewWallInput(q,a){
 const c=q.controls,k=CREW_KEY;
 if(a.climb){
    if(!(c.held&k.jump)||q.vigor<=0||a.stun){
       if(q.vigor<=0)a.noGrip=true;
       crewDropWall(q,a);return false;
    }
    if(crewConsume(q,k.evade)){
       crewDropWall(q,a,true);return true;
    }
    crewConsume(q,k.jump);return true;
 }
 if(!a.travel&&!crewBusy(a)&&!a.action)crewGripWall(q,a);
 return !!a.climb;
}
function crewWallPose(q,a){
 if(q.field.climb)return q.field.climb(q,a);
 const f=q.field,g=a.climb,c=q.controls;
 let s=f.solids[g.side];
 const dot=c.dx*g.nx+c.dz*g.nz;
 if(s.off||dot>.385){crewDropWall(q,a,dot>.385);return;}
 const from=crewStratum(s,a.x-a.r*g.nx,a.z-a.r*g.nz);
 const ascend=clamp(.42-.58*dot,0,1),side=(c.dx*g.nz-c.dz*g.nx)*3.172;
 const speed=(4.726+(a.slot===2?.731:0)-q.climate.rain*1.004)*ascend;
 const step=speed*CREW_DT;
 g.age++;
 q.rest=48;q.vigor=Math.max(0,q.vigor-.041-.036*ascend);
 a.yaw=Math.atan2(g.nx,g.nz);
 a.ground=false;a.vy=speed;a.vx=a.vz=0;a.swim=false;
 a.stride+=step*5.27;
 const head=a.y+a.height;
 // A tile or balcony can project out from the wall. Reach past its
 // fascia if it is close enough to catch. A full bridge stays solid.
 for(const lip of f.grid.get(crewCell(a.x,a.z))||CREW_EMPTY){
    if(lip===s||lip.pass||lip.off||!crewWithin(lip,a.x,a.z,a.r*.347))continue;
    const base=crewBase(lip,a.x,a.z);
    if(base<head-.082||base>head+step+.074)continue;
    let reach=0;
    while(reach<1.89&&crewWithin(lip,a.x+g.nx*reach,a.z+g.nz*reach,a.r+.002))reach+=.074;
    if(reach>=1.89){
       a.noGrip=true;
       crewDeny(q,a.slot,'Under a bridge  ·  Move sideways and try again');
       crewDropWall(q,a);return;
    }
    crewDisplace(q,a,g.nx*reach,g.nz*reach);
    if(crewWithin(lip,a.x,a.z,a.r-.006)){a.noGrip=true;crewDropWall(q,a);return;}
    g.side=lip.id;s=lip;
 }
 a.y+=step;
 if(a.y+.059>=from&&s.id===g.side&&a.y+.059>=crewStratum(s,a.x,a.z)){
    a.y=Math.max(a.y,crewStratum(s,a.x-a.r*g.nx,a.z-a.r*g.nz))+.087;
    a.climb=null;a.spent=q.t+5;a.vy=3.82;
    a.vx=-g.nx*5.61;a.vz=-g.nz*5.61;a.leap=9;
    crewDisplace(q,a,-g.nx*.161,-g.nz*.161);
    crewEvent(q,'vault',a,{slot:a.slot});return;
 }
 crewDisplace(q,a,side*g.nz*CREW_DT-g.nx*.038,-side*g.nx*CREW_DT-g.nz*.038);
 if(a.barrier===q.t){
    const next=f.solids[a.fence];
    if(next&&next.id!==s.id&&crewStratum(next,a.x,a.z)>from)g.side=next.id;
    g.nx=a.wallX;g.nz=a.wallZ;
 }else if(!crewWithin(s,a.x,a.z,a.r+.113))crewDropWall(q,a);
}
