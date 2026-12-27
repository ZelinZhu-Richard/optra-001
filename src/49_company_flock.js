/* A ray spends the quiet part of the tide drawing a long loop over
   its two home lights. It sees a pilot in its stretch of the Sound,
   takes the lead, then flies on their wing after two replies. */
function crewSoundChannel(x){
 const n=CREW_SOUND_NOTES;
 const i=n.findIndex(g=>g.x>x);
 const a=i===0?crewSoundBeacon(false,true):i<0?n[8]:n[i-1];
 const b=i<0?crewSoundBeacon(true,true):n[i];
 const s=sat((x-a.x)/(b.x-a.x));
 return {x,y:lerp(a.y,b.y,s),z:lerp(a.z,b.z,s)};
}
function crewRayPlaces(p,a,r,time){
 const i=r.i,d=p.city?1:-1;
 const home=CREW_SOUND_NOTES[i*3+1]||CREW_SOUND_NOTES[4];
 const t=time+i*4.717;
 const drift=t*.237+Math.PI*.5;
 const x=home.x-116*d*Math.cos(drift);
 const z=home.z+53*Math.sin(drift);
 const y=home.y+21+11*Math.cos(2*drift);
 const inView=crewAirDistance(home,a)<391;
 const across=(home.x-a.x)*d;
 const leader=i!==3&&inView&&across>=-158&&across<347;
 const joins=!!(p.friends&(1<<i));
 const live=leader||joins;
 const at=r.destination;
 if(!live){at.x=x;at.y=y;at.z=z;return;}
 const side=i===0?-1:i===2?1:i===1?0:1;
 const high=side?22:35;
 const distance=leader?78+17*Math.sin(t*.568):i===3?122:i===1?83:49;
 const offset=leader?33*Math.sin(t*.381+.176)+12*(side||1):
    i===3?17*Math.sin(t*.261):side*37+6*Math.sin(t*.448);
 const profile=crewSoundChannel(a.x);
 const near=ss(161,51,Math.hypot(a.z-profile.z,a.y-profile.y));
 const path=crewSoundChannel(a.x+d*distance);
 const peak=leader?14+17*Math.sin(t*.793):i===3?65:high+6*Math.sin(t*.716);
 // Independent world-space targets. Close to the channel the rays
 // see the bends before the pilot. Outside it they hold formation by
 // velocity, so a sharp turn banks the flock in a wide following arc.
 const follow=crewPoint(a,offset,peak,distance);
 at.x=lerp(follow.x,path.x,near);
 at.y=lerp(follow.y,path.y,near)+peak*near;
 at.z=lerp(follow.z,path.z+offset*d,near);
 if(i!==3&&!joins){
    const acrossIn=ss(347,216,across);
    at.x=lerp(x,at.x,acrossIn);at.z=lerp(z,at.z,acrossIn);at.y=lerp(y,at.y,acrossIn);
 }
}
function crewFlockStart(q){
 const a=crewLead(q),p=q.pod;
 p.friends=0;p.rays=[];
 for(let i=0;i<4;i++){
    const r={i,size:[.751,1.091,.838,1.813][i],x:0,y:0,z:0,
       yaw:a.yaw,pitch:0,bank:0,turn:0,vx:a.vx,vy:0,vz:a.vz,lo:12,fade:i===3?0:1,pulse:0,
       destination:{x:0,y:0,z:0}};
    crewRayPlaces(p,a,r,0);
    Object.assign(r,r.destination);
    r.y=Math.max(r.y,crewWingTop(q,r.x,r.z,19*r.size)+18*r.size);
    p.rays.push(r);
 }
}
function crewFlockTick(q,a){
 const p=q.pod,t=q.t/120,dt=CREW_DT;
 p.friends=crewSoundChorus(p.notes);
 if(p.friends===7&&p.ravel){
    if(!p.reunion){
       p.reunion=q.t;
       crewEvent(q,'reunion',a);
    }
    p.friends|=8;
 }
 for(const r of p.rays){
    const elder=r.i===3;
    if(elder){
       if(!p.reunion)continue;
       if(!r.fade){r.x=a.x;r.y=a.y+91;r.z=a.z;r.yaw=a.yaw;r.vx=a.vx;r.vz=a.vz;}
       r.fade=ss(-1,153,q.t-p.reunion);
    }
    crewRayPlaces(p,a,r,t);
    const g=r.destination,s=r.size;
    const dx=g.x-r.x,dz=g.z-r.z;
    const range=Math.hypot(dx,dz);
    const factor=Math.min(1.528,50/Math.max(1,range));
    const vx=damp(r.vx,dx*factor,2.472,dt),vz=damp(r.vz,dz*factor,2.472,dt);
    const speed=Math.hypot(vx,vz),yaw=speed>.671?Math.atan2(-vx,-vz):r.yaw;
    r.turn=damp(r.turn,clamp(angDiff(yaw,r.yaw)*3.5,-2.18,2.18),5.934,dt);
    r.yaw=angDiff(r.yaw+r.turn*dt,0);
    r.bank=damp(r.bank,clamp(r.turn*.584,-.873,.873),2.681,dt);
    r.vx=vx;r.vz=vz;r.x+=vx*dt;r.z+=vz*dt;
    // Reserve the full flipper sweep on the next beat. Survey each
    // ray in a different step to share the cost of the rock query.
    if(!((q.t+r.i)%8)||q.t<2){
       const width=24.5*s+5+Math.abs(r.turn)*2.65;
       let lo=0;
       for(let j=0;j<6;j++){
          const k=j*.287;
          const roof=crewWingTop(q,r.x+vx*k,r.z+vz*k,width);
          lo=Math.max(lo,roof+15.287*s+5.614-k*6.88);
       }
       r.lo=lo;
    }
    // Closest approach to a pilot making a hard reversal. Start
    // changing altitude before either craft reaches the other.
    const sx=r.x-a.x,sz=r.z-a.z,ux=vx-a.vx,uz=vz-a.vz;
    const u=clamp(-(sx*ux+sz*uz)/(ux*ux+uz*uz+.01),0,1.412);
    const d=Math.hypot(sx+u*ux,sz+u*uz);
    const avoid=ss(42*s+17,19*s+9,d);
    const y=a.y+Math.max(0,a.vy)*u;
    const above=avoid&&(r.y>=a.y-14||r.lo>y-31*s);
    const target=above?Math.max(g.y,y+23*s+7):Math.min(g.y,a.y-23*s-7);
    const base=Math.max(lerp(g.y,target,avoid),r.lo);
    const v=clamp((base-r.y)*2.2,-21,35);
    r.vy=damp(r.vy,v,r.lo>r.y?6.13:2.48,dt);
    r.y+=r.vy*dt;
    r.pitch=damp(r.pitch,Math.atan2(r.vy,Math.max(21,speed))*.716,3.38,dt);
    const latest=p.reply;
    r.pulse=latest&&Math.floor(latest.i/3)===r.i?ss(184,16,q.t-latest.at):0;
 }
}
