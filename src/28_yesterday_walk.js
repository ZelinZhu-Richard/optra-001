/* Every pair of boots, old or new, gets the same input reducer, moving
   ground contact and jump integrator. No solid page contains a recording
   of where the courier stood. A new player can change a copy's future. */
const YDAY_SPEED=7.41,YDAY_JUMP=7.153,YDAY_G=22.343;
function yesterdayWord(x=0,z=0,jump=false){
 const axis=t=>Math.round(clamp(t,-1,1)*31)&63;
 return axis(x)|(axis(z)<<6)|(jump?4096:0);
}
function yesterdayLegal(w){
 return Number.isInteger(w)&&w>=0&&w<8192&&(w&63)!==32&&(w>>6&63)!==32;
}
function yesterdayActor(q,role,i,side=0){
 const d=q.page.start,u=d.u+side;
 const p=yesterdayWorld(q.floors[d.i],u,d.v);
 return {...p,i,role,side,foot:d.i,u,v:d.v,px:0,py:0,pz:0,vx:0,vy:0,vz:0,
    yaw:0,pace:0,stride:0,grace:0,queue:0,touch:0,air:0,fell:0,turn:0,skipped:0,
    lastX:p.x,lastY:p.y,lastZ:p.z,jumps:0};
}
function yesterdayWalk(q,a,word){
 const dt=1/YDAY_HZ;
 a.lastX=a.x;a.lastY=a.y;a.lastZ=a.z;
 if(a.fell){
    a.fell++;
    if(a.fell>=89){
       const {role,i,side,skipped}=a;
       Object.assign(a,yesterdayActor(q,role,i,side),{skipped:skipped+1});
    }
    return;
 }
 yesterdayCarry(q,a);
 const dx=(word<<26)>>26,dz=(word<<20)>>26;
 const mag=Math.hypot(dx,dz);
 const k=YDAY_SPEED/Math.max(mag,31);
 const grounded=a.foot>=0,rate=grounded?22:8.3;
 a.touch=Math.max(0,a.touch-1);
 if(grounded)a.grace=13;else if(a.grace)a.grace--;
 if(word&4096)a.queue=16;else if(a.queue)a.queue--;
 if(mag>1){
    const turn=angDiff(Math.atan2(-dx,-dz),a.yaw);
    a.yaw+=clamp(turn,-.235,.235);
    a.turn=damp(a.turn,clamp(turn,-1,1),21,dt);
 }else a.turn=damp(a.turn,0,15,dt);
 a.vx=damp(a.vx,dx*k,rate,dt);a.vz=damp(a.vz,dz*k,rate,dt);
 const takeoff=a.queue&&a.grace;
 if(takeoff){
    a.foot=-1;a.queue=a.grace=0;
    a.vy=YDAY_JUMP+clamp(a.py,-1.26,2.53);
    a.vx+=clamp(a.px,-7.6,7.6);a.vz+=clamp(a.pz,-7.6,7.6);
    a.jumps++;a.air=0;
 }
 const prev=a.y,was=a.foot,own=was>=0?q.floors[was]:null;
 a.x+=a.vx*dt;a.z+=a.vz*dt;
 a.vy-=YDAY_G*dt;a.y+=a.vy*dt;
 const allowance=was>=0?.152:.126;
 const floor=yesterdayUnder(q,a,prev+allowance,-15,{});
 const snap=was>=0?.168:.012;
 if(a.vy<=0&&floor.i>=0&&a.y<=floor.y+snap){
    if(was<0&&a.air>10)a.touch=16;
    a.foot=floor.i;a.u=floor.u;a.v=floor.v;
    a.y=floor.y;a.vy=0;a.air=0;
 }else{
    if(own){
       a.vx+=clamp(a.px,-6,6);a.vz+=clamp(a.pz,-6,6);
       a.vy+=clamp(a.py,-2,2);
    }
    a.foot=-1;a.air++;
 }
 a.pace=Math.hypot(a.vx,a.vz);
 if(a.foot>=0)a.stride+=dt*a.pace*2.46;
 if(a.y< -5.41||Math.abs(a.x)>21||Math.abs(a.z)>22){
    a.fell=1;a.foot=-1;a.queue=a.grace=0;
 }
}
function yesterdayTouch(q,a,p,radius){
 return !a.fell&&a.foot===p.i&&Math.hypot(a.u-p.u,a.v-p.v)<radius;
}
function yesterdayStep(q,live,duet=0){
 if(q.done||q.tick>=YDAY_END)return false;
 const previous=q.keys;
 yesterdayGears(q);
 for(const a of q.actors){
    const w=a.role==='now'?live:a.role==='friend'?duet:(q.copies[a.i].words[q.tick]||0);
    yesterdayWalk(q,a,w);
    if(a.fell===1)q.falls++;
    if(yesterdayTouch(q,a,q.page.stamp,1.21)&&q.stamp<0){
       q.stamp=q.tick+1;q.finder=a.i;
    }
 }
 q.tick++;q.live[q.tick-1]=live;
 if(q.duo)q.guest[q.tick-1]=duet;
 q.keys=yesterdayContacts(q);q.heard|=q.keys;
 q.changed=previous^q.keys;
 if(yesterdayTouch(q,q.hero,q.page.end,1.35)||q.duo&&yesterdayTouch(q,q.friend,q.page.end,1.35)){
    q.done=q.tick;
 }
 return true;
}
function yesterdayScene(id=0,copies=[],duo=false){
 const page=yesterdayPages[id];
 const q={page,duo,copies,tick:0,stamp:-1,finder:-1,done:0,falls:0,keys:0,changed:0,heard:0,
    live:new Uint16Array(YDAY_END),guest:duo?new Uint16Array(YDAY_END):null,
    floors:page.parts.map(p=>yesterdayFloor(p)),actors:[]};
 for(let i=0;i<copies.length;i++)q.actors.push(yesterdayActor(q,'copy',i,copies[i].side));
 q.actors.push(q.hero=yesterdayActor(q,'now',copies.length,duo?-.89:0));
 if(duo)q.actors.push(q.friend=yesterdayActor(q,'friend',copies.length+1,.89));
 return q;
}
