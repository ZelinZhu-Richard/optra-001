/* The wax cuffs are destructible pieces of the walker. Their hit
   capsules follow the same stamps you can see. They share contact,
   damage, colour and shot handling with the other targets in town. */
function crewArchiveLockPosition(o,foot){
 o.x=foot.x;o.y=foot.y+.138;o.z=foot.z;o.yaw=foot.yaw;
}
function crewArchiveLocks(q){
 const w=q.archive;
 for(let i=0;i<4;i++){
    if(crewBit(w.seal,i))continue;
    const leg=CREW_ARCHIVE_PENS[i],p=w.legs[leg].foot;
    const o=crewFoe(q,'dummy',p.x,p.z,{hp:[312,518,791][q.level],aware:true,wait:0});
    Object.assign(o,{statue:false,r:1.923,height:3.967,weight:180,ground:false,deck:-1,
       name:['Dawn clasp','Noon clasp','Dusk clasp','Midnight clasp'][i],
       archiveSeal:i+1,leg,aware:true,anchored:true,ink:0,plant:w.legs[leg].plant});
    crewArchiveLockPosition(o,p);crewRemember(o);w.locks.push(o);
 }
}
function crewArchiveLockStep(q,o){
 const l=q.archive.legs[o.leg];
 crewArchiveLockPosition(o,l.foot);
 o.vx=(o.x-o.ox)*120;o.vy=(o.y-o.oy)*120;o.vz=(o.z-o.oz)*120;
 o.ink=Math.max(0,o.ink-1);o.kx=o.kz=0;o.pull=null;
 // Ink starts exactly on touchdown. A loose clasp cannot strike.
 if(!o.plant&&l.plant&&!q.archive.line&&q.t>=q.archive.safe){
    q.archive.swells.push({o,x:o.x,z:o.z,y:q.field.sea,age:0,spent:false});
 }
 o.plant=l.plant;
}
function crewArchivePredict(q,o,p,speed){
 let d=crewGap(o,p),out=o;
 // A stamp accelerates from rest, travels a curve, then stops. Lead
 // by the actual step at arrival rather than extrapolating its speed.
 for(let k=0;k<3;k++){
    const t=q.archive.t+Math.min(142,120*d/speed)*q.archive.rate;
    const m=crewArchivePose(t,q.field.sea);
    out=crewArchiveStride(m,t,o.leg,q.field.sea).foot;
    d=Math.hypot(out.x-p.x,out.z-p.z,out.y+2.16-p.y);
 }
 return {x:out.x,y:out.y+2.16,z:out.z};
}
function crewArchiveSwells(q){
 const w=q.archive,a=crewLead(q),pool=w.swells;
 for(let i=pool.length-1;i>=0;i--){
    const u=pool[i];
    if(!u.o.hp||u.age>=58||w.mode!=='hunt'){pool.splice(i,1);continue;}
    u.y=q.field.sea;
    u.r=2.247+.158*u.age;u.age++;
    if(u.spent||a.y>u.y+1.329||w.line)continue;
    const radius=crewGap(a,u);
    if(radius>u.r+.481+a.r||u.age>2&&radius<u.r-.654-a.r)continue;
    u.spent=true;
    const s=q.stag;
    if(s?.on&&s.dash>=22&&s.reward!==s.wait+q.t){
       s.reward=s.wait+q.t;
       q.stats.perfect++;q.vigor=Math.min(100,q.vigor+29);
       s.wait=25;s.fire=0;a.safety=Math.max(a.safety,42);s.reward=q.t+s.wait;
       crewEnergy(a,22);crewPower(q,14);
       crewEvent(q,'perfect',a,{slot:a.slot,foe:u.o.id,blocked:'wax',timing:44-s.dash});
       crewFreeze(q,3,33,.493);
       crewDeal(q,a,u.o,{key:'gallop',power:171,element:1,kind:'chime',guard:50,strong:true});
    }else crewHurt(q,a,u.o,{kind:'wax',power:154,push:11,stun:14,dir:crewYaw(u,a),saddle:true});
 }
}
function crewArchiveSealBreak(q,o){
 const w=q.archive,p=q.port.log.archive;
 const bit=1<<(o.archiveSeal-1);
 if(w.seal&bit)return;
 w.seal|=bit;p.seal|=bit;
 w.earned++;w.broken=q.t;o.gone=true;
 q.port.save=true;q.vigor=100;
 crewPower(q,5);crewHealParty(q,83);
 crewEvent(q,'ring',o,{slot:o.archiveSeal-1,kind:'gong',r:5.43});
 crewEvent(q,'clasp',o,{slot:o.archiveSeal-1,seals:crewCountBits(w.seal)});
 if(w.seal===15){
    w.mode='open';w.unlocked=q.t;
    w.swells.length=0;q.focus=q.soft=0;
    q.port.threat=0;
    crewFreeze(q,4,73,.481);
 }
}
function crewArchiveNearest(q,h=crewLead(q)){
 let nearest=null,dist=Infinity;
 for(const o of q.archive.locks){
    if(o.gone||!o.hp)continue;
    const d=crewGap(h,o);
    if(d<dist){nearest=o;dist=d;}
 }
 return nearest;
}
function crewArchiveTick(q){
 const w=q.archive;if(!w||w.mode==='idle')return;
 const h=crewLead(q);
 if(w.line){
    if(w.mode==='duel'){
       if(w.echo)w.echo.at++;
       w.nextEcho++;
       if(w.guard)w.guard.wait=Math.max(w.guard.wait,148);
    }
    return;
 }
 w.age++;
 if(q.outcome)return;
 if(w.mode==='duel'||w.mode==='last'){crewArchiveDuel(q,w);return;}
 if(w.mode==='hunt'){
    for(const o of w.locks)if(!o.hp&&!o.gone)crewArchiveSealBreak(q,o);
    crewArchiveSwells(q);
 }
 if((w.mode==='hunt'||w.mode==='open')&&w.age>42&&
    (crewGap(h,w.pose)>135||h.z<209||h.ground&&!h.wet&&!crewArchiveHere(q)&&h.z<250)){
    crewArchiveLeave(q);return;
 }
 if(w.mode==='open'&&crewArchiveHere(q)&&!q.port.log.archive.wake){
    q.port.log.archive.wake=true;q.port.save=true;
 }
}
function crewArchiveVisit(q){
 const c=q.port,w=q.archive,h=crewLead(q);
 if(!w||c.dialog||c.reward||!h.hp||h.travel||h.climb||q.outcome)return false;
 if(w.line)return true;
 const top=crewArchiveHere(q),pos=crewArchiveLocal(w.pose,h);
 const gap=crewGap(h,w.pose);
 const use=(kind,label,action)=>{
    c.focus={kind,label};
    if(!h.stun&&!h.action&&crewConsume(q,CREW_KEY.use)){
       c.focus=null;action();
    }
    return true;
 };
 if(w.mode==='idle'){
    if(c.threat)return false;
    const desk=crewGap(h,CREW_ARCHIVE_DESK)<CREW_ARCHIVE_DESK.r&&Math.abs(h.y-32)<1.162;
    if((h.ground||h.swim)&&(desk||top||gap<32&&h.y<w.pose.y-6.65)){
       return use('archive','The Walking Archive',()=>crewPortTalk(q,'archive'));
    }
    return false;
 }
 if(w.mode==='hunt'&&h.swim&&!q.stag?.on){
    return use('whistle','Call Aster',()=>crewArchiveRide(q));
 }
 if(w.mode==='home'){
    if(top&&Math.hypot(pos.x,pos.z)<4.314)return use('home','Visit Mara',()=>crewPortTalk(q,'birthday'));
    if(!top&&h.y<w.pose.y-2.41)return use('return','Back to First Ferry',()=>crewArchiveLine(q,'return'));
 }
 if(w.mode==='open'){
    if(top){
       if(Math.hypot(pos.x,pos.z)<4.314)return use('archiveDoor','Wind the clock',()=>crewPortTalk(q,'clock',crewRole(h)));
    }else if(gap<43.068&&h.y<w.pose.y+4.91){
       return use('board','Board Octavo',()=>crewArchiveLine(q,'board'));
    }
 }
 return false;
}
