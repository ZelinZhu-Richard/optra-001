/* The director spaces attack commitments, never the attacks already
   in flight. Other opponents still flank, block, aim and take hits. */
function crewCanThreaten(q,o){
 if(o.boss)return true;
 let pending=0;
 const allowed=q.level===0?1:q.level===1?2:3;
 for(const a of q.foes){
    if(!a.plan||!a.hp||a===o||a.asleep)continue;
    if(a.plan.age<a.plan.wind+a.plan.hit){
       pending++;
       if(a.plan.age<=(q.level===2?18:32))return false;
       if(a.boss&&a.plan.form==='spokes'&&q.level<2)return false;
    }
 }
 return pending<allowed;
}
function crewNextPlan(q,o){
 if(q.hart?.id===o.id)return crewHartOrder(q.hart);
 const spec=CREW_FOES[o.kind],list=o.second&&spec.second||spec.pattern;
 if(!list.length)return '';
 const key=list[o.cycle%list.length];
 if(key==='repair'&&!q.foes.some(b=>b!==o&&b.hp>0&&b.hp<b.max&&!b.asleep&&crewGap(o,b)<10.85))return 'darts';
 return key;
}
function crewWalkFoe(q,a,dir,speed){
 if(a.root||a.anchored||a.stun>0){a.vx=a.vz=0;return;}
 if(a.steer&&speed>0){a.steer--;dir+=a.direction*1.32;}
 a.vx=lerp(a.vx,-Math.sin(dir)*speed,.094);
 a.vz=lerp(a.vz,-Math.cos(dir)*speed,.094);
}
function crewRetire(q,a){
 const gap=crewGap(a,a.from);
 if(gap<.51){a.home=0;a.aware=false;a.vx=a.vz=0;a.wait=50;return;}
 a.home++;
 if(a.home>756||a.trapped>97){
    a.x=a.from.x;a.z=a.from.z;a.y=a.from.y+a.flying;
    a.ground=true;a.vx=a.vy=a.vz=a.kx=a.kz=0;a.trapped=0;return;
 }
 const direct=crewYaw(a,a.from);
 const yaw=q.field.routes?crewLane(q,a,a.from,direct):direct;
 crewFace(a,yaw,.12);
 crewWalkFoe(q,a,yaw,5.5);
}
function crewFoeOrders(q,a){
 if(a.archiveGuard)a.agro=200;
 const h=q.thread?crewThreadMark(q,a):crewLead(q),d=crewGap(h,a);
 // Leave room at the beach for a new party to ring the bell.
 // A hit still sounds the alarm, even from the far side of the flags.
 const watch=q.carbon&&a.nest===0?12.21:a.boss?25:a.elite?21.32:17.74;
 const spec=CREW_FOES[a.kind];
 if(a.statue||a.anchored)return;
 if(a.home)return crewRetire(q,a);
 if(!a.aware){
    if(q.plane||!a.agro&&(d>watch||Math.abs(h.y-a.y)>10||a.ignore&&d>3.13||!crewSight(q,a,h))){
       if(a.patrol)crewPatrol(q,a);else a.vx=a.vz=0;
       return;
    }
    a.aware=true;a.ignore=a.search=0;
    crewEvent(q,'alert',a,{foe:a.id});
    // A squad hears the alarm even if the courier is behind a pier.
    if(a.nest>=0)for(const b of q.foes){
       if(b.nest===a.nest&&b.hp>0)b.agro=720;
    }
 }
 if(q.plane||!a.agro&&q.field.key!=='court'&&(d>44||crewGap(a,a.from)>52||Math.abs(h.y-a.y)>26)){
    // Re-arm only after a genuine retreat. A search behind a wall keeps
    // damage. The post's difficulty multiplier already lives in poise.
    a.home=1;a.hp=a.max;a.shield=a.initialShield;
    a.fracture=a.restore=a.sealed=a.cracked=a.etched=a.resolve=0;
    a.tint=0;a.coat=-1;a.root=0;a.pull=a.route=null;
    a.inscribed=a.glyph=a.search=a.cycle=0;
    a.second=a.resetWrit=false;a.writ=null;a.writWait=0;
    return;
 }
 if(q.field.routes&&!a.archiveGuard&&crewSearch(q,a,h,spec.range?12:5.08,d<8.491))return;
 if(d<32)q.threat=Math.max(q.threat,60);
 const key=crewNextPlan(q,a);
 if(!key)return;
 const m=CREW_PLANS[key],yaw=crewYaw(a,h);
 const long=!!spec.range&&(m.form==='arrows'||m.form==='print'||m.form==='pool'||m.form==='support');
 const edge=(m.range||m.reach)-(m.form==='fan'?.51:.27);
 const range=key==='repair'?16:long?Math.min(edge,16):edge;
 const close=d<range&&Math.abs(a.y-h.y)<(long?12:5.1)&&crewSight(q,a,h);
 const attack=!a.wait&&close&&crewCanThreaten(q,a);
 if(attack){
    a.cycle++;a.vx=a.vz=0;
    crewPlan(q,a,key);return;
 }
 const pace=spec.pace*(a.second?1.28:1)*(a.elite?1.08:1);
 let speed=pace,dir=yaw;
 if(long&&d<spec.range*.63&&!a.blocked){
    dir+=Math.PI+a.direction*.42;speed*=.71;
 }else if(close&&d<Math.max(long?spec.range*1.24:Math.min(4.6,range*.795),a.r+h.r+.51)){
    dir+=a.direction*Math.PI*.51;
    speed*=a.boss?.28:.49;
 }else{
    if(d>4.3&&d<12)dir+=a.direction*(a.id%4)*.113;
    if(!close&&d<crewFoeSpacing(a))speed*=.5;
 }
 if(q.field.routes&&!a.archiveGuard&&!close&&speed>0)dir=crewLane(q,a,h,dir);
 const turn=a.guard==='front'?.021:a.boss?.039:.074;
 const facing=a.route?.at<a.route?.steps.length&&!close?dir:yaw;
 crewFace(a,a.yaw+clamp(angDiff(facing,a.yaw),-turn,turn));
 crewWalkFoe(q,a,dir,speed);
}
const crewFoeSpacing=a=>a.r+.32;
function crewTwinPhase(q,a){
 a.summons=q.clock;a.second=true;a.angry=160;a.cycle=0;a.phase='change';a.age=0;
 a.shield+=Math.round(a.max*.076);
 a.plan=null;a.vx=a.vz=0;a.root=a.stun=a.open=0;a.fracture=0;
 a.safety=80;
 if(a.archiveGuard)q.archive.nextEcho=q.t;
 crewEvent(q,'change',a,{foe:a.id,kind:a.kind});
 crewFreeze(q,8,44,.68);
}
function crewWalkPlan(q,a){
 const p=a.plan;
 p.age++;a.age++;
 if(p.age<=p.wind)crewAimFoe(q,a,p);
 if(p.age<p.wind)return;
 const rel=p.age-p.wind;
 if(p.prints&&rel%p.skip===0&&rel<p.skip*3||p.double&&rel===Math.ceil(p.hit*.5)){
    p.spent=false;p.cleared=false;
    if(q.thread)p.both=0;
 }
 if(!rel){
    a.phase='attack';a.age=0;
    crewEvent(q,'releaseFoe',a,{foe:a.id,kind:p.key});
 }
 if(rel>=p.hit){
    a.phase='rest';a.age=0;a.after=p.key;
    a.wait=a.second&&['broad','hammer'].includes(p.key)?24:p.rest;
    a.direction*=-1;a.plan=null;a.vx=a.vz=0;return;
 }
 if(p.dash){
    const u=ss(0,p.hit-1,rel),old=ss(0,p.hit-1,rel-1);
    crewDisplace(q,a,-Math.sin(p.dir)*p.dash*(u-old),-Math.cos(p.dir)*p.dash*(u-old));
    if(p.jump&&rel===1){a.vy=6.4;a.ground=false;}
 }
}
function crewFoeStep(q,a){
 if(a.asleep||a.gone)return;
 crewRemember(a);
 if(q.hart?.ready&&a.id===q.hart.id)return crewHartStill(q,a);
 if(a.hp<=0){
    if(a.fallen>216)a.gone=true;
    return;
 }
 for(const k of ['agro','ignore','tint','sealed','cracked','etched','open','resolve','restore','angry','wait','root','blocked'])if(a[k])a[k]--;
 if(!a.tint)a.coat=-1;
 if(!a.restore)a.fracture=Math.max(0,a.fracture-.141);
 if(a.iro)return crewIroStep(q,a);
 if(a.archiveSeal)return crewArchiveLockStep(q,a);
 if(a.kind==='tailor'&&a.sail)return crewTailorFlight(q,a);
 if(a.pull){
    const p=a.pull,u=ss(0,p.span,++p.age);
    const t=crewYaw(a,p),d=(u-p.travel)*p.distance;
    crewDisplace(q,a,-Math.sin(t)*d,-Math.cos(t)*d);p.travel=u;
    if(p.age>=p.span)a.pull=null;
 }
 if(a.boss&&!a.spool&&!a.second&&a.hp<a.max*.543&&!a.stun&&a.phase!=='attack')crewTwinPhase(q,a);
 if(a.angry){
    a.age++;a.vx=a.vz=0;
    if(a.angry===1){a.phase='rest';a.wait=9;a.age=0;}
 }else if(a.stun||a.open){
    a.age++;a.vx=a.vz=0;
 }else if(a.plan)crewWalkPlan(q,a);
 else{
    if(a.phase!=='rest'){a.phase='rest';a.age=0;a.wait=Math.max(24,a.wait);}
    a.age++;
    crewFoeOrders(q,a);
 }
 crewMomentum(q,a);
 const dist=Math.hypot(a.x-a.ox,a.z-a.oz);
 if(!a.plan&&Math.hypot(a.vx,a.vz)>1.47&&dist<.004){
    a.trapped++;
    if(a.trapped%17===0){a.steer=35;a.blocked=78;}
 }else a.trapped=Math.max(0,a.trapped-1);
 if(a.ground)a.stride+=dist*1.87;
 // Foes remember their pose after deck carry. Restore the world-space
 // start of the sweep, once stride and stuck detection are finished.
 if(a.archiveGuard&&a.rideWind?.t===q.t){
    a.ox-=a.rideWind.x;a.oy-=a.rideWind.y;a.oz-=a.rideWind.z;
 }
 if(a.kind==='aster')crewHartMotion(q,a);
}
function crewFoeFire(q,a){
 if(a.iro)return crewIroFire(q,a);
 const p=a.plan;
 if(!p||a.phase!=='attack'||p.spent||!a.hp||a.asleep||q.outcome)return;
 const b=q.thread?crewThreadMark(q,a):crewLead(q);
 if(p.form==='arrows'){
    const mark={id:b.id,x:p.mark.x,y:p.aimY,z:p.mark.z,onClock:a.archiveGuard};
    for(let i=0;i<p.shots;i++){
       const angle=(i-(p.shots-1)*.5)*(p.angle||0);
       crewShot(q,a,mark,{kind:'shot',power:p.power,chain:p.shots>3},
          {speed:p.speed,r:p.width,steer:p.steer,offset:angle,life:Math.ceil(p.reach*120/p.speed)});
    }
    p.spent=true;return;
 }
 if(p.form==='support'){
    for(const o of q.foes)if(o.hp>0&&o!==a&&!o.asleep&&crewGap(a,o)<p.reach&&(!q.field.clip||crewSight(q,a,o))){
       o.hp=Math.min(o.max,o.hp+Math.round(Math.min(281,o.max*.21)));
       o.shield=Math.max(o.shield,85);
       crewEvent(q,'repair',o,{foe:o.id});
    }
    p.spent=true;return;
 }
 if(!q.thread)return crewFoeContact(q,a,p,b);
 for(let i=0;i<2;i++){
    const h=crewThreadPlayer(q,i);
    if((p.both>>i&1)||!h.hp)continue;
    if(crewFoeContact(q,a,p,h))p.both=(p.both||0)|(1<<i);
 }
 p.spent=p.both===3;
}
function crewFoeContact(q,a,p,b){
 const u=b.action,slip=u?.key==='dodge'&&u.age<=q.rules.window;
 // A clean step out of a red arc earns the same reward as moving
 // through it. Only count it when the vacated spot was actually hit.
 const touch=crewGate(p,b)?b:slip&&crewGate(p,u.origin)?u.origin:null;
 if(!touch)return;
 const floor=crewFloor(q,touch.x,touch.z,touch.y+.256);
 if(p.low&&!p.cleared&&touch===b&&b.y-floor>.47&&!b.ground){
    p.cleared=true;
    if(q.hart)q.hart.clear++;
    crewEvent(q,'clear',b,{foe:a.id,kind:p.key,slot:b.slot});
 }
 if(q.field.routes&&p.form!=='pool'&&touch.y>a.y+(p.low?.54:a.height+.913)+crewGap(touch,a)*.502)return;
 if(touch.y-floor>(p.low?.47:p.form==='pool'?4.1:a.height+.76)||touch.y<a.y-4.52&&p.form!=='pool')return;
 if(p.form!=='pool'&&!crewSight(q,a,touch))return;
 if(q.field.clip&&p.form==='pool'){
    if(touch.y<p.mark.y-1.8||touch.y>p.mark.y+4.1)return;
    if(!crewSight(q,{...p.mark,height:1.18},touch))return;
 }
 p.spent=true;
 crewHurt(q,b,a,{kind:p.key,power:p.power,push:p.push||8.4,dir:crewYaw(a,b),lift:p.lift||0});
 return true;
}
