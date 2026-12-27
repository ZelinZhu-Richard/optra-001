/* The final three seconds. This ring is independent from the hostile
   recording. It must remember the boss and projectiles as well as
   the active courier. Only this combat holds a reel. No scene graphs,
   event logs, saved books or mutable actors are retained by a frame. */
const CREW_REVIEW_KEYS=['id','height','hp','age','stride','flash','stun','open','second','fallen','phase','after','angry','tint','direction'];
function crewArchiveFootage(q,t){
 const w=q.archive,m=w.pose,r=w.film,a=crewLead(q),o=w.guard;
 if(!r||!o)return;
 if(t>r.last+1)r.first=t;
 r.first=Math.max(t-360,Math.min(r.first,t));r.last=t;
 const i=t%361;
 const frame=r.frames[i]||(r.frames[i]={h:{},o:{},shots:[],echo:[],p:{}});
 frame.t=t;
 frame.free=crewDodgeAvailable(a)&&!a.travel&&!a.climb&&!q.stag?.on;
 frame.stamina=q.vigor;
 crewArchiveWriteHero(m,a,frame.h);
 const b=crewArchiveLocal(m,o,frame.o);
 for(const k of CREW_REVIEW_KEYS)b[k]=o[k];
 b.yaw=o.yaw-m.yaw;
 b.vx=m.c*o.vx-m.s*o.vz;b.vz=m.s*o.vx+m.c*o.vz;
 const u=o.plan;
 frame.planned=!!u;
 if(u){
    const p=frame.p;
    crewArchiveLocal(m,u,p);
    p.key=u.key;p.dir=u.dir-m.yaw;p.age=u.age;p.wind=u.wind;p.hold=u.hold;
    p.locked=u.locked;p.spent=u.spent;p.sign=u.sign;p.played=u.played;
    p.mark=crewArchiveLocal(m,u.mark,p.mark);
    if(u.prints){
       const positions=p.prints||(p.prints=[]);
       for(let j=0;j<u.prints.length;j++){
          positions[j]=crewArchiveLocal(m,u.prints[j],positions[j]);
       }
       positions.length=u.prints.length;
    }else p.prints=null;
 }
 let count=0;
 for(const b of q.shots){
    if(!b.foe||b.owner!==o.id)continue;
    const s=frame.shots[count]=crewArchiveLocal(m,b,frame.shots[count]);
    s.yaw=b.yaw-m.yaw;s.r=b.r;s.speed=b.speed;
    count++;
 }
 frame.shots.length=count;
 count=0;
 const e=w.echo;
 if(e&&!e.mine)for(const strike of e.strikes){
    const left=strike.frame-(t-e.at);
    if(left< -28||left>83)continue;
    const s=frame.echo[count]||(frame.echo[count]={});
    s.x=strike.x;s.z=strike.z;s.r=strike.r;s.left=left;count++;
 }
 frame.echo.length=count;
 return frame;
}

// Search legal input frames, then score a fan of possible exits. A
// gold interval is earned by the same stamina, recovery and action
// tests as an actual sidestep. Never suggest spending unavailable ink.
function crewArchiveLastHit(q,a,source,damage){
 const w=q.archive,r=w.film;
 if(!r||w.mode!=='duel')return;
 const hit=crewArchiveFootage(q,q.t);
 const key=source.kind==='shot'?'chimes':source.kind;
 const lesson=w.review={key,damage,role:hit.h.role,first:r.first,last:r.last,
    choices:[],best:null,empty:false,blocked:false};
 for(let dt=1;dt<=Math.min(32,r.last-r.first);dt++){
    const f=r.frames[(r.last-dt)%361];
    if(f.h.role!==hit.h.role)break;
    if(!f.free){lesson.blocked=true;continue;}
    if(f.stamina<22){lesson.empty=true;continue;}
    lesson.choices.push(dt);
 }
 if(!lesson.choices.length)return;
 const choices=lesson.choices,prefer=q.rules.window;
 const dt=choices.find(n=>n>=prefer-2&&n<=prefer)||
    choices.filter(n=>n<=prefer).at(-1)||choices[0];
 const prior=r.frames[(r.last-dt)%361];
 const start=prior.h;
 const end=crewArchiveExit(hit,start,a.r,dt);
 if(end)lesson.best={dt,x:start.x,z:start.z,tx:end.x,tz:end.z,perfect:dt<=prefer};
}
function crewArchiveExit(hit,start,r,dt){
 const o=hit.o;
 const p=hit.planned?{...CREW_PLANS[hit.p.key],...hit.p}:null;
 const distance=CREW_STANCE.dodge.travel;
 let best=null,score=-Infinity;
 for(let i=0;i<48;i++){
    const dir=TAU*i/48,x=Math.sin(dir),z=Math.cos(dir);
    const h={x:start.x+x*distance,z:start.z+z*distance,y:start.y,r};
    const radius=Math.hypot(h.x,h.z);
    if(radius>CREW_ARCHIVE.rim-r-.565)continue;
    let cost=radius*.093;
    for(let j=0;j<=44;j+=4){
       const t=Math.min(1,(j+dt)/39);
       const d=distance*(1-(1-t)**2.65);
       const a={x:start.x+x*d,z:start.z+z*d,y:start.y,r};
       const wt=j+dt>32?1:.223;
       const gap=crewGap(a,o);
       if(gap<r+1.12)cost+=.994;
       if(p&&p.age-p.wind+j<p.hit&&crewGate(p,a,p.age-p.wind+j,r+.273))cost+=wt;
       for(const s of hit.shots){
          const u=j*s.speed/120;
          if(Math.hypot(a.x-s.x+Math.sin(s.yaw)*u,a.z-s.z+Math.cos(s.yaw)*u)<r+s.r+.31)cost+=wt;
       }
       for(const s of hit.echo)if(Math.abs(s.left-j)<6&&crewGap(a,s)<s.r+r+.177)cost+=wt;
    }
    if(-cost>score){score=-cost;best=h;}
 }
 return best;
}
