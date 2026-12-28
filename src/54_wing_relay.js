/* Wing to Wing · one courier, one moving perch. The wake follows the
   heron's translation and yaw. Roll, pitch and every crease still move
   beneath the glider. Distances, drag and collisions live at 120 Hz. */
const silkNests=[
 {name:'Knot',a:18,d:-41,h:19,ink:0xffba46},
 {name:'Loop',a:-23,d:47,h:31,ink:0x3cdddf},
 {name:'Spool',a:57,d:13,h:46,ink:0xf97669}
];
const nestReach=12.5,silkRest=1.94,silkPar=46;
let onWingRelay=()=>{};
const inWingRelay=()=>!!paperBird.flight?.relay;
const canWingRelay=b=>!!b&&!b.walk&&!b.answer&&b.age>=riseSpan;
function wakePoint(b,a,d,h,out={}){
 const c=Math.cos(b.heading),s=Math.sin(b.heading);
 out.x=b.x+c*a-s*d;out.y=b.y+h;out.z=b.z+s*a+c*d;
 return out;
}
// A vertical ray against the same fourteen articulated trapezoids as
// walking. The air just ahead of a rising wing pushes the letter up.
function wakeFloor(b,x,z,broad){
 let y=b.y-4;
 const margin=broad?9:.18;
 for(const p of paperBird.pages){
   if(p.ny<.18||x<p.x0-margin||x>p.x1+margin||z<p.z0-margin||z>p.z1+margin)continue;
   const dx=x-p.x,dz=z-p.z,dy=-(dx*p.nx+dz*p.nz)/p.ny;
   const u=dx*p.ax+dy*p.ay+dz*p.az,v=dx*p.vx+dy*p.vy+dz*p.vz;
   const t=sat(u/p.span),da=u-t*p.span,ds=Math.max(0,Math.abs(v-t*p.sweep)-lerp(p.b0,p.b1,t));
   const off=Math.hypot(da,ds);
   if(off>margin)continue;
   // Avoid extending the plane of a nearly vertical wing past its tip.
   const land=p.y+dy+(.0004+P.r)/p.ny-P.r;
   y=Math.max(y,Math.min(land,p.y1+.64)-off*(broad?1.45:0));
 }
 return y;
}
function silkNest(b,n,t,out={}){
 const q=silkNests[n];
 if(!q){
    const p=paperBird.byName.breast;
    sheetSpot(p,.5*p.span,P.r+.0004,0,out);out.y-=P.r;
    return out;
 }
 const u=t*(.71+.1*n)+n*2;
 wakePoint(b,q.a+Math.sin(u)*3.22,q.d+Math.cos(u*.8)*3.82,
     q.h+2.42*Math.sin(u*1.36),out);
 out.y=Math.max(out.y,wakeFloor(b,out.x,out.z,true)+8.4);
 return out;
}
function sightRelay(b,r){
 const k=silkNest(b,r.n,r.time,r.point);
 const dx=k.x-P.x,dz=k.z-P.z;
 r.gap=Math.hypot(dx,dz);r.rise=k.y-P.y;
 r.dist=Math.hypot(r.gap,r.rise);
 r.near=r.n<3&&r.dist<=nestReach;
}
function wingRelayPose(b,r,reset){
 const c=Math.cos(b.heading),s=Math.sin(b.heading);
 if(!reset){P.px=P.x;P.py=P.y;P.pz=P.z;}
 wakePoint(b,r.a,r.d,r.h,P);
 if(reset){P.px=P.x;P.py=P.y;P.pz=P.z;}
 P.vx=c*r.va-s*r.vd;P.vy=r.vh;P.vz=s*r.va+c*r.vd;
 P.yaw=angDiff(birdYaw(b)+r.face,0);P.dive=r.dive;
 P.speed=Math.hypot(r.va,r.vd);
 P.airT=r.time;P.flare=.51*ss(0,1.6,r.flare);
 trip.beat=r.beat;
 sightRelay(b,r);
}
function enterWingRelay(b,r){
 b.walk=true;b.pursuit=false;b.holdTurn=0;b.notice=0;
 b.relay=r;r.point={};paperBird.passengers.length=0;
 setState('glide');
 wingRelayPose(b,r,true);
 IN.cam=P.yaw;
}
function launchWingRelay(){
 const b=paperBird.flight;
 if(!canWingRelay(b))return false;
 const c=Math.cos(b.heading),s=Math.sin(b.heading);
 const x=P.x-b.x,z=P.z-b.z;
 const r={time:0,a:x*c+z*s,d:z*c-x*s,h:P.y-b.y+.25,va:1,vd:-5,vh:8,
   face:1.11,bank:0,dive:0,n:0,beats:0,centres:0,guide:true,
   beat:beatSpan,rest:silkRest,queue:0,flare:0,glow:0,home:0};
 r.trace=newWingTrace();stitchWingTrace(r);
 enterWingRelay(b,r);
 onWingRelay('launch',r);
 return true;
}
function switchRelayGuide(){
 const r=paperBird.flight?.relay;
 if(!r||r.home)return false;
 r.guide=!r.guide;onWingRelay('guide',r);
 return true;
}
function catchSilk(b,r,dist){
 const centred=dist<=6;
 if(centred)r.centres++;
 if(r.trace){
    if(centred)r.trace.eyes|=1<<r.n;
    r.trace.splits.push(Math.round(r.time/STEP));
 }
 r.n++;r.glow=1.72;r.centred=centred;
 r.flare=1.6;
 r.beat=beatSpan;r.rest=silkRest;
 P.vy=Math.max(4.33,r.vh);P.dive=0;
 onWingRelay(centred?'centre':'freed',r);
 sightRelay(b,r);
}
function finishWingRelay(b,r){
 if(r.home)return;
 r.home=STEP;
 r.beat=r.rest=r.queue=r.flare=0;
 const time=Math.round(r.time*120)/120;
 const rank=1+Number(time<=silkPar)+Number(r.centres===3);
 const old=unsent.race;
 const race=unsent.race={best:Math.min(old?.best??Infinity,time),
   rank:Math.max(old?.rank||0,rank),centres:Math.max(old?.centres||0,r.centres),
   trace:time<=(old?.best??Infinity)?copyWingTrace(r.trace):old.trace,
   echo:old?.echo!==false,pennant:old?old.pennant:true};
 r.rank=rank;r.record=race.best===time;
 trip.beat=0;setState('ground');
 onWingRelay('home',r);
}
function runRelayLanding(b,r,dt){
 r.home+=dt;
 const e=Math.max(0,1-ss(.01,.78,r.home));
 const p=paperBird.byName.breast;
 const dx=r.a*e,dz=r.d*e;
 P.px=P.x;P.py=P.y;P.pz=P.z;
 sheetSpot(p,p.span*.5+dx,P.r+.0004,dz,P);P.y-=P.r;
 P.nx=p.nx;P.ny=p.ny;P.nz=p.nz;
 P.vx=P.vy=P.vz=P.speed=0;
 P.yaw=angDiff(birdYaw(b)+r.face*e,0);
 if(r.home>4.56||r.home>.44&&(IN.jump||IN.grab||IN.use))seizeHelm();
}
function stepWingRelay(b,dt){
 const r=b.relay;
 if(IN.drop){seizeHelm();return;}
 if(IN.use)switchRelayGuide();
 // The cloth keeps moving between seeing the glint and the next tick.
 // Accept a catch on either side of that tick, including the inner eye.
 const seen=r.dist;
 soarCourse(b,dt);spreadWings(b,dt);advanceAirPost(b,dt);
 if(r.home){runRelayLanding(b,r,dt);return;}
 r.time=(Math.round(r.time/STEP)+1)/120;
 for(const k of ['beat','rest','flare','glow','queue'])r[k]=Math.max(0,r[k]-dt);
 if(IN.jump||IN.grab)r.queue=.26;
 // Carry the last point to this frame before steering. The relative
 // velocity is rotated exactly once even in a bank at the map boundary.
 const c=Math.cos(b.heading),s=Math.sin(b.heading);
 const ox=P.x,oy=P.y,oz=P.z;
 wingRelayPose(b,r,false);
 const manual=Math.hypot(IN.x,IN.y)>.14,guide=r.guide&&!manual;
 const q=r.point,dx=q.x-P.x,dz=q.z-P.z;
 const home=r.n===3;
 const target=angDiff(Math.atan2(-dx,-dz),birdYaw(b));
 const face=r.gap>4.4?target:r.face;
 const turn=angDiff(face,r.face);
 r.face=angDiff(r.face+turn*(1-Math.exp(-dt*3.9)),0);
 r.bank=damp(r.bank,clamp(-turn*.5,-.82,.82),4.28,dt);
 const yaw=P.yaw=angDiff(birdYaw(b)+r.face,0);
 let wx=0,wz=0;
 if(manual){
   const a=Math.min(1,1/Math.hypot(IN.x,IN.y)),cs=Math.cos(IN.cam),sn=Math.sin(IN.cam);
   wx=(IN.x*cs-IN.y*sn)*a;wz=(-IN.x*sn-IN.y*cs)*a;
 }else if(guide){
   const steer=1/Math.max(r.gap,home?7.4:9);
   wx=dx*steer;wz=dz*steer;
 }else{wx=-Math.sin(yaw)*.11;wz=-Math.cos(yaw)*.11;}
 if(!r.rest&&r.queue){
   r.queue=0;r.beats++;
   if(r.n<3&&Math.min(seen,r.dist)<=nestReach)catchSilk(b,r,Math.min(seen,r.dist));
   else{
      r.beat=beatSpan;r.rest=silkRest;
      P.vy=Math.max(4.33,P.vy);P.dive=0;
      onWingRelay('beat',r);
   }
 }
 trip.beat=r.beat;
 const k=ss(34,82,Math.hypot(r.a,r.d));
 const air=P.air;
 air.x=SKY.dx*SKY.u*k*.18;air.z=SKY.dz*SKY.u*k*.18;
 air.y=air.lift=0;
 beatLift(air,true);
 const dive=IN.sprint||guide&&((home&&r.rise<-4)||r.rise<-10);
 const flare=ss(0,1.6,r.flare)*ss(7,23,r.gap)*.72;
 glideVelocity(P,air,dt,wx,wz,1,flare,dive,0);
 // Beyond the outermost feathers the wake curls back in on itself.
 const rad=Math.hypot(r.a,r.d),pull=ss(76,99,rad)*48/Math.max(1,rad);
 r.va=c*P.vx+s*P.vz-dt*pull*r.a;
 r.vd=c*P.vz-s*P.vx-dt*pull*r.d;
 r.vh=P.vy;r.dive=P.dive;
 r.a+=dt*r.va;r.d+=dt*r.vd;r.h+=dt*r.vh;
 const x=b.x+c*r.a-s*r.d,z=b.z+s*r.a+c*r.d;
 const floor=wakeFloor(b,x,z,true)-b.y;
 const cushion=home?ss(4,13,r.gap)*5.7:6.4;
 if(r.h<floor+cushion)r.vh=damp(r.vh,Math.max((floor+cushion-r.h)*2.06,r.vh),4.9,dt);
 if(r.h<floor){r.h=floor;r.vh=Math.max(0,r.vh);}
 if(r.h>76)r.vh=Math.min(r.vh,Math.max(-11,(76-r.h)*1.3));
 wingRelayPose(b,r,false);
 P.px=ox;P.py=oy;P.pz=oz;
 stitchWingTrace(r);
 if(home&&r.gap<7.6&&r.vh<2.4){
    const hit=sheetContact(P.x,P.y+P.r,P.z,P.r,.12);
    if(hit?.p===paperBird.byName.breast){
       // Convert to material coordinates for the entire landing shot.
       r.a=hit.u-hit.p.span*.5;r.d=hit.v;
       sheetSpot(hit.p,hit.u,P.r+.0004,hit.v,P);P.y-=P.r;
       P.nx=hit.p.nx;P.ny=hit.p.ny;P.nz=hit.p.nz;
       P.vx=P.vy=P.vz=P.speed=0;
       finishWingRelay(b,r);
    }
 }
}
function readWingRace(q){
 if(!q||!Number.isFinite(q.best)||q.best<8||q.best>1e9||
    !Number.isInteger(q.rank)||q.rank<1||q.rank>3)return null;
 return {best:q.best,rank:q.rank,trace:readWingTrace(q.trace,q.best,3),echo:q.echo!==false,
    centres:Number.isInteger(q.centres)?clamp(q.centres,0,3):0,pennant:q.pennant!==false};
}
const wakeFields=['time','a','d','h','va','vd','vh','face','bank','dive','n','beats',
   'centres','guide','beat','rest','queue','flare','glow'];
function saveWingRelay(r){
 if(!r||r.home)return null;
 const data=Object.fromEntries(wakeFields.map(k=>[k,r[k]]));
 data.trace=copyWingTrace(r.trace);return data;
}
function readWingRelay(s){
 if(!s||typeof s.guide!=='boolean'||!wakeFields.every(k=>k==='guide'||Number.isFinite(s[k])))return null;
 const r=Object.fromEntries(wakeFields.map(k=>[k,s[k]]));
 if(![r.n,r.beats,r.centres].every(Number.isInteger)||r.time<0||r.time>1e9||r.n<0||r.n>3||
    r.beats<r.n||r.centres<0||r.centres>r.n||r.beats>Math.floor(r.time/silkRest)+1||
    Math.hypot(r.a,r.d)>110||r.h< -6||r.h>82||Math.hypot(r.va,r.vd)>35||Math.abs(r.vh)>64||
    Math.abs(r.bank)>1||Math.abs(r.face)>Math.PI+.001||r.dive<0||r.dive>1||
    r.beat<0||r.beat>beatSpan||r.rest<0||r.rest>silkRest||r.queue<0||r.queue>.26||
    r.flare<0||r.flare>1.6||r.glow<0||r.glow>1.72)return null;
 r.trace=readWingTrace(s.trace,r.time,r.n);
 r.centred=!!(r.trace&&r.n&&(r.trace.eyes&(1<<(r.n-1))));
 r.home=0;
 return r;
}
