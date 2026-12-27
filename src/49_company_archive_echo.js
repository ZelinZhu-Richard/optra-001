/* The missing twelve seconds. Keep a circular recording in the
   Archive's frame, including weapon, facing, aim and committed action.
   A second ring can record during playback. No world snapshots, scene
   graph references or real-time clock are needed for a reprise. */
const CREW_MINUTE=1440;
function crewArchiveTape(){
 return {track:new Array(CREW_MINUTE),strokes:[],first:Infinity,last:-1};
}
function crewArchiveRecord(q,w,h){
 const r=w.recorder,m=w.pose,t=q.t;
 if(!r)return;
 // A rescue line suspends the duel. Start a fresh phrase after a
 // discontinuity so a recycled cell cannot replay an older lap.
 if(r.last>=0&&t>r.last+1){r.strokes.length=0;r.first=t;}
 const i=t%CREW_MINUTE,b=r.track[i]||(r.track[i]={});
 crewArchiveWriteHero(m,h,b);
 r.first=Math.max(t-CREW_MINUTE+1,Math.min(t,r.first));r.last=t;
 while(r.strokes.length&&r.strokes[0].at<r.first)r.strokes.shift();
}
function crewArchiveWriteHero(m,h,b){
 crewArchiveLocal(m,h,b);
 b.role=crewRole(h);b.arm=h.arm;b.yaw=h.yaw-m.yaw;
 b.vx=m.c*h.vx-m.s*h.vz;b.vy=h.vy;b.vz=m.s*h.vx+m.c*h.vz;
 b.flight=h.flight;b.ground=h.ground;b.glide=h.glide;b.stride=h.stride;
 b.pips=h.pips;b.flash=h.flash;b.follow=h.follow;
 const u=h.action;
 b.key=u?.key||'';
 if(u){
    b.age=u.age;b.heading=u.heading-m.yaw;b.eight=!!u.eight;b.prior=u.prior;
    b.spent=u.spent;b.readyBow=u.readyBow;b.perfect=u.perfect;
    b.aim=u.aim?crewArchiveLocal(m,u.aim,b.aim||{}):null;
 }else b.prior=null;
 return b;
}
function crewArchiveImpress(q,o,a,h,n){
 const w=q.archive,r=w.recorder;
 if(!r||h.fromEcho||h.passive||h.reaction||w.mode!=='duel')return;
 const p=crewArchiveLocal(w.pose,h.contact||o);
 const last=r.strokes[r.strokes.length-1];
 // A flurry, shotgun blast or tandem finish earns a single readable
 // impact. Its first contact pins the mark, all other hits add weight.
 if(last&&q.t-last.at<69){
    last.power=Math.min(858,last.power+n);
    return;
 }
 r.strokes.push({x:p.x,z:p.z,at:q.t,slot:a.slot,role:crewRole(a),power:Math.min(n,858),key:h.key});
}
function crewArchivePlay(q,w){
 const r=w.recorder;
 if(!r||r.last<r.first)return;
 const lead=w.guard.angry>0?168:96;
 w.echo={tape:r,born:q.t,at:q.t+lead,age:-lead,duration:r.last-r.first+1,mine:false,
    strikes:r.strokes.map(s=>({...s,frame:s.at-r.first,r:2.149+Math.min(1.716,s.power/434),hit:false}))};
 w.nextEcho=w.echo.at+Math.max(w.echo.duration,CREW_MINUTE)+[792,519,271][q.level];
 w.recorder=w.spare||crewArchiveTape();w.spare=null;
 w.recorder.first=Infinity;w.recorder.last=-1;w.recorder.strokes.length=0;
 crewEvent(q,'reprise',w.guard,{count:r.strokes.length});
}
function crewArchiveActor(q,w,echo=w.echo,age=echo?.age){
 if(!echo||age<0||age>=echo.duration)return null;
 const t=echo.tape.first+Math.floor(age),r=echo.tape.track[t%CREW_MINUTE];
 if(!r)return null;
 return crewArchiveReadHero(w.pose,r);
}
function crewArchiveReadHero(m,r){
 const a=crewArchiveWorld(m,r.x,r.y,r.z),info=CREW_ROSTER[r.role];
 const u=r.key?{key:r.key,age:r.age,heading:m.yaw+r.heading,eight:r.eight,prior:r.prior,
    readyBow:r.readyBow,spent:r.spent,perfect:r.perfect,aim:r.aim?crewArchiveWorld(m,r.aim.x,r.aim.y,r.aim.z):null}:null;
 return Object.assign(a,{slot:r.role%4,role:r.role,arm:r.arm,action:u,yaw:m.yaw+r.yaw,
    vx:m.c*r.vx+m.s*r.vz,vy:r.vy,vz:m.c*r.vz-m.s*r.vx,
    height:info.height,r:info.radius,hp:info.hp,max:info.hp,fade:1,follow:r.follow,
    ground:r.ground,flight:r.flight,glide:r.glide,stride:r.stride,pips:r.pips,flash:0,stun:0,fallen:0,reprise:0});
}
function crewArchiveWindow(q,w=q.archive){
 const e=w?.echo;
 if(!e||e.mine)return null;
 const age=q.t-e.at,window=[52,37,27][q.level];
 return e.strikes.find(k=>!k.hit&&k.frame>=age&&k.frame-age<=window)||null;
}
function crewArchiveCatch(q,w,how){
 const e=w.echo;
 if(!e||e.mine)return;
 e.mine=true;e.caught=q.t;w.saved++;
 const a=crewLead(q);
 crewShield(q,a,183,482);crewPower(q,21);
 a.safety=Math.max(a.safety,41);
 crewFreeze(q,4,54,.4);
 crewEvent(q,'reclaimed',a,{slot:a.slot,how});
}
function crewArchiveEcho(q,w){
 const e=w.echo,h=crewLead(q),o=w.guard;
 e.age=q.t-e.at;
 if(e.age>=e.duration+37){
    w.spare=e.tape;w.echo=null;return;
 }
 if(e.age<0||!o.hp)return;
 for(const s of e.strikes){
    if(e.age<s.frame||s.hit)continue;
    s.hit=true;
    const p=crewArchiveWorld(w.pose,s.x,0,s.z);
    const damage=Math.round(71+Math.min(109,s.power*.249));
    if(!e.mine){
       const dodge=h.action?.key==='dodge'&&h.action.age<=q.rules.window?h.action.origin:null;
       const touch=v=>v&&v.y-p.y<=1.83&&crewGap(v,p)<=s.r+h.r;
       if(touch(h)||touch(dodge)){
          const before=q.stats.perfect+q.stats.parries;
          crewHurt(q,h,o,{kind:'reprise',power:damage,push:6.544,stun:19,dir:crewYaw(p,h)});
          if(q.stats.perfect+q.stats.parries>before)crewArchiveCatch(q,w,'counter');
       }
    }
    if(e.mine&&o.hp){
       const actor=q.roster[s.role];
       const power=Math.round(88+Math.min(192,s.power*.494));
       crewDeal(q,actor,o,{key:'reprise',kind:'echo',fromEcho:true,passive:true,power,guard:22,element:1});
    }
    crewEvent(q,'ring',p,{kind:'gong',slot:e.mine?s.slot:0,r:s.r});
 }
}
