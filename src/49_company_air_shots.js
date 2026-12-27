/* Swept sphere against a second moving centre. The same fraction
   compares a bird crossing the shot with the nearer rooftop or spire. */
function crewAirSweep(b,o,r){
 const x=b.ox-o.ox,y=b.oy-o.oy,z=b.oz-o.oz;
 const dx=b.x-o.x-x,dy=b.y-o.y-y,dz=b.z-o.z-z;
 const len=dx*dx+dy*dy+dz*dz,near=x*x+y*y+z*z-r*r;
 if(near<=0)return 0;
 if(len<.00000001)return Infinity;
 const dot=x*dx+y*dy+z*dz,t=dot*dot-len*near;
 if(dot>=0||t<0)return Infinity;
 const u=(-dot-Math.sqrt(t))/len;
 return u<=1?u:Infinity;
}
function crewAirBolt(s,from,target,opt){
 const to=opt.predict===false?target:crewAeroLead(from,target,opt.speed,opt.horizon);
 const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z;
 const d=opt.speed/(Math.hypot(x,y,z)||1);
 const b={x:from.x,y:from.y,z:from.z,ox:from.x,oy:from.y,oz:from.z,
    vx:x*d+(opt.sx||0),vy:y*d+(opt.sy||0),vz:z*d+(opt.sz||0),
    id:s.next++,kind:opt.kind||'bolt',role:opt.role??0,arm:opt.arm||0,
    power:opt.power,age:0,warm:opt.warm||0,turn:opt.turn||0,trail:[],life:opt.life||237,
    speed:opt.speed,r:opt.r||.54,target:target.id||0,source:opt.source||0,
    passive:!!opt.passive,skill:!!opt.skill,hard:!!opt.hard,splash:opt.splash||0,
    pierce:opt.pierce||1,hit:[],enemy:!!opt.enemy,back:false,dead:false};
 s.rounds.push(b);
 if(!b.enemy)s.stats.shots++;
 return b;
}
function crewAirBank(b,target){
 const next=crewAeroLead(b,target,b.speed,b.enemy?.46:1.24);
 const dx=next.x-b.x,dy=next.y-b.y,dz=next.z-b.z;
 const rate=b.speed/(Math.hypot(dx,dy,dz)||1);
 const gain=1-Math.exp(-b.turn*CREW_DT);
 b.vx=lerp(b.vx,dx*rate,gain);
 b.vy=lerp(b.vy,dy*rate,gain);
 b.vz=lerp(b.vz,dz*rate,gain);
 const adjust=b.speed/Math.max(.03,Math.hypot(b.vx,b.vy,b.vz));
 b.vx*=adjust;b.vy*=adjust;b.vz*=adjust;
}
function crewAirReflect(q,f,a,b,o){
 const to=o?.hp?o:crewWindTarget(q,a,f);
 if(!to)return;
 const s=f.sky;
 crewAirBolt(s,b,to,{speed:149,r:1.574,turn:7.346,role:crewRole(a),kind:'reflected',skill:true,
    power:b.power*6.77+73,hard:true,splash:15});
}
function crewTwinTurn(b,a){
 b.back=true;b.target=0;b.turn=11;b.power*=.82;b.hit.length=0;b.pierce=3;
 const d=b.speed/(crewAirDistance(a,b)||1);
 b.vx=(a.x-b.x)*d;b.vy=(a.y-b.y)*d;b.vz=(a.z-b.z)*d;
}
function crewAirRound(q,f,a,b){
 b.age++;if(b.age>b.life)return true;
 if(b.age%3===0){
    if(b.trail.length===10)b.trail.shift();
    b.trail.push({x:b.x,y:b.y,z:b.z});
 }
 const s=f.sky;
 const target=b.back||b.enemy?a:crewSkyLook(f,b.target);
 if(b.turn&&target&&b.age>b.warm&&(!b.enemy||b.age<164))crewAirBank(b,target);
 b.ox=b.x;b.oy=b.y;b.oz=b.z;
 b.x+=b.vx*CREW_DT;b.y+=b.vy*CREW_DT;b.z+=b.vz*CREW_DT;
 const start={x:b.ox,y:b.oy,z:b.oz};
 let wall=1;
 if(b.y<141||b.oy<141)wall=q.field.clip(start,b,Math.min(.337,b.r*.46));
 if(s.mission?.ship)wall=Math.min(wall,crewBookCover(s.mission.ship,start,b,Math.min(.271,b.r*.449)));
 if(b.enemy){
    const o=crewSkyLook(f,b.source);
    const hit=crewAirSweep(b,a,(f.guard||s.watch?7.13:3.07)+b.r);
    const d=crewAirDistance(a,b);
    if(s.echo&&d<11){
       crewEvent(q,'airMirror',b,{slot:2});return true;
    }
    if(hit<=wall){
       const state=crewHullHit(q,a,f,o,b.power);
       if(state===2)crewAirReflect(q,f,a,b,o);
       return true;
    }
    if(f.roll&&d<6.8&&!s.blink){crewSkyEscape(q,a,f,o);return true;}
 }else{
    if(b.back&&crewAirSweep(b,a,1.862)<=wall)return true;
    let contact=null,first=Infinity;
    for(const o of s.foes){
       if(!o.hp||o.away||o.gone||b.hit.includes(o.id))continue;
       const wave=b.kind==='bell'?Math.min(b.age*.041,4.62):0;
       const u=crewAirSweep(b,o,b.r+o.r+wave);
       if(u<=wall&&u<first){first=u;contact=o;}
    }
    if(contact){
       crewAirContact(q,f,b,contact);
       b.hit.push(contact.id);
       b.target=0;
       if(--b.pierce<=0){
          if(b.kind==='twins'&&!b.back)crewTwinTurn(b,a);
          else return true;
       }
    }
    if(b.kind==='twins'&&!b.back&&b.age>=128)crewTwinTurn(b,a);
 }
 if(wall<.9999||b.y<0){
    crewEvent(q,'skySplash',b,{slot:b.role%4,kind:b.kind});return true;
 }
 return false;
}
function crewAirProjectiles(q,f,a){
 const shots=f.sky.rounds;
 const n=shots.length;
 for(let i=0;i<n;i++)shots[i].dead=crewAirRound(q,f,a,shots[i]);
 let j=0;
 for(const shot of shots)if(!shot.dead)shots[j++]=shot;
 shots.length=j;
}

/* A 1.25-second look ahead in the moving pilot's frame. Project
   to the catch radius, so a crossing fan blade that will miss by
   several metres does not tell the player to waste a parry. */
function crewAirDanger(f,a){
 let first=f.sky.mission?.index?crewIndexDanger(f,a):null;
 for(const b of f.sky.rounds){
    if(!b.enemy||b.dead)continue;
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
    const vx=b.vx-a.vx,vy=b.vy-a.vy,vz=b.vz-a.vz;
    const dot=x*vx+y*vy+z*vz;
    if(dot>0)continue;
    const sq=vx*vx+vy*vy+vz*vz;
    if(sq<.00001)continue;
    const r=7.13+b.r;
    const disc=dot*dot-sq*(x*x+y*y+z*z-r*r);
    if(disc<0)continue;
    const eta=Math.max(0,(-dot-Math.sqrt(disc))/sq);
    if(eta>1.25||first&&first.eta<=eta)continue;
    const side=x*Math.cos(f.yaw)-z*Math.sin(f.yaw);
    const front=-x*Math.sin(f.yaw)-z*Math.cos(f.yaw);
    // A second volley can arrive one tick after recovery. Compare
    // protection with hull arrival, not the earlier shield crossing.
    const reach=3.07+b.r;
    const hull=disc-sq*(r*r-reach*reach);
    const contact=Math.max(0,(-dot-Math.sqrt(Math.max(0,hull)))/sq);
    first={shot:b,eta,contact,right:side,front,bearing:Math.atan2(side,front)};
 }
 return first;
}
function crewDefenseCue(f,a){
 const danger=crewAirDanger(f,a);
 if(!danger)return null;
 const s=f.sky,wait=Math.max(s.watch,s.echo,s.lance,f.guard,f.roll,s.recover,s.blink);
 if(wait&&wait>danger.contact*120+8)return null;
 const parry=!f.reflect||f.reflect<=danger.eta*120;
 const can=parry||!f.dodge||f.dodge<=danger.eta*120;
 return {...danger,parry,can,ready:can&&danger.eta<=(parry?.245:.48)};
}
