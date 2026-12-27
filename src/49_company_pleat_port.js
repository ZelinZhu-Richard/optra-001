/* Detour in Starling Sound. The pilot, terrain grid, local clock,
   sea and actors stay in this field from approach to departure. */
const CREW_PLEAT_GATE={x:CREW_PLEAT.x,z:CREW_PLEAT.z,y:32,r:16.93};
function crewPleatRoute(q,on=!q.pod?.town){
 const p=q.pod,f=q.plane;
 if(!p||p.print||p.docked||!f||q.transfer)return false;
 p.town=!!on;
 if(on)f.lock=1;
 p.view=0;
 crewSoundAim(q);crewEvent(q,'pleatRoute',crewLead(q),{on:!!on});
 return true;
}
function crewPleatExpress(home,ravel=false){
 if(!home?.port||!home.plane)return;
 home.transfer={ocean:true,city:true};
 const q=crewSoundStart(home,ravel);
 home.transfer=null;
 const a=crewLead(q),p=CREW_PLEAT,f=q.plane;
 q.pod.express=true;
 const yaw=Math.atan2(-61,115);
 Object.assign(a,{x:p.x-61,z:p.z+115,y:64,yaw,vx:-Math.sin(yaw)*27.7,vy:-4,vz:-Math.cos(yaw)*27.7});
 Object.assign(f,{yaw,age:493,speed:27.7,open:1,thrust:.69,base:a.y,startX:a.x,startZ:a.z,ground:crewWingTop(q,a.x,a.z),
    bank:0,turn:0,roll:0,airflow:34,climb:-4,pitch:-.121});
 crewRemember(a);q.controls.yaw=q.controls.dir=yaw;
 q.fogArrival=null;
 crewSoundAir(q);crewFlockStart(q);
 crewPleatRoute(q);
 return q;
}
function crewPleatArrive(q){
 const a=crewLead(q),p=q.pod,f=q.plane,book=q.book.pleat;
 if(!p?.landing||!f||!book)return false;
 p.landing=p.town=false;p.view=0;
 q.pleat={voyage:p,inbound:f,vault:null,save:true,threat:false,away:0,
    light:{...q.climate},arrival:{at:q.t,age:0,span:Math.max(387,Math.round((a.y-CREW_PLEAT.y)*6.18)),yaw:f.yaw,
       start:{x:a.x,y:a.y,z:a.z},old:!!book.visited},
    arrived:0,turn:null,active:null,icon:0,started:q.t,visited:book.visited};
 q.pod=null;
 crewFlightOut(q,'pleat');
 q.field.arts=true;q.field.before=crewPleatBefore;q.field.after=crewPleatAfter;
 q.airOrders=false;q.playlist={type:'pleat',title:'Pleat',waves:[]};
 q.pleatSwitch='arrive';
 for(const actor of q.roster)actor.energy=Math.max(actor.energy,65);
 q.team=Math.max(q.team,68);
 book.visited=true;
 crewClear(q);
 crewEvent(q,'townApproach',a,{slot:a.slot});
 return true;
}
function crewPleatApproach(l,t){
 const p=CREW_PLEAT,s=l.start,w=1-t,yaw=l.yaw;
 const x=s.x-p.x,z=s.z-p.z;
 // The first tangent continues the flight. The last meets the
 // compass facing the Kite Mill. All four cardinal runs from
 // here clear the edges of their streets.
 const swing=10.473;
 const u=x-swing*Math.sin(yaw),v=z-swing*Math.cos(yaw);
 const m=Math.min(6.39,1.24+(s.y-p.y)*.105);
 const h=s.y+(p.y-s.y)*ss(0,1,t)+m*4*t*w*w;
 return {x:p.x+w*w*w*x+3*t*w*w*u+3*t*t*w*6.121,
    z:p.z+w*w*w*z+3*t*w*w*v+3*t*t*w*11.978+t*t*t*1.413,y:h};
}
function crewPleatLower(q,s){
 const v=s.arrival,a=crewLead(q);
 const k=CREW_KEY;
 v.age++;
 const skip=v.age>19&&(q.controls.tap&(k.use|k.jump)||q.queue.some(o=>o.key===k.use||o.key===k.jump));
 if(skip||q.book.cinema===false)v.age=v.span;
 crewClear(q);
 const t=sat(v.age/v.span),at=crewPleatApproach(v,t);
 a.vx=(at.x-a.x)*CREW_HZ;a.vy=(at.y-a.y)*CREW_HZ;a.vz=(at.z-a.z)*CREW_HZ;
 const angle=Math.atan2(-a.vx,-a.vz);
 Object.assign(a,at);
 a.flight=99;a.glide=true;a.sail=Math.min(31,(v.span-v.age)*.77,v.age+3);a.safety=31;
 const heading=angle+angDiff(0,angle)*ss(.71,1,t);
 crewFace(a,heading,.059);
 q.controls.yaw=a.yaw;
 if(t===1){
    s.arrival=null;s.arrived=q.t;q.planeReady=q.t;
    q.controls.yaw=q.controls.dir=a.yaw=0;
    a.vx=a.vy=a.vz=a.flight=a.sail=0;
    a.glide=false;a.ground=true;
    crewGround(q,a);crewRemember(a);
    crewEvent(q,'townArrive',a,{slot:a.slot});
 }
}
function crewPleatLaunch(q){
 const s=q.pleat;
 if(!s||s.arrival)return false;
 const reason=s.active||s.threat?'Finish the challenge or leave it on the map':
    q.field.pleat.wards.some(b=>b.move)?'Let the street settle':'';
 if(reason){crewDeny(q,crewLead(q).slot,reason);return false;}
 if(!crewFlightBegin(q))return false;
 q.pod=s.voyage;q.pod.save=true;
 q.pleat=null;q.pleatSwitch='depart';q.playlist=null;
 q.field.arts=false;q.field.before=crewSoundAir;q.field.after=null;
 q.focus=q.soft=0;q.foes.length=0;
 q.plane.lock=1;q.pod.call=q.pod.reply=null;
 q.pod.rest=0;q.pod.spent=q.pod.sung=-1;
 crewSoundAim(q);crewFlockStart(q);
 crewEvent(q,'townLeave',crewLead(q),{city:q.pod.city});
 return true;
}
function crewPleatRescue(q,reason='water'){
 const s=q.pleat;
 const a=crewLead(q);
 Object.assign(a,crewPleatPoint(q.field.pleat.wards[2],1.413),
    {yaw:0,vx:0,vy:0,vz:0,kx:0,kz:0,action:null,aim:false,swim:false,glide:false,ground:true,
       climb:null,travel:null,wet:false,sail:0,flight:0,stun:0,entry:0,fade:1,safety:159});
 s.vault=null;s.away=0;q.focus=q.soft=0;q.vigor=100;
 q.controls.yaw=q.controls.dir=0;
 crewRemember(a);crewGround(q,a);crewClear(q);
 crewEvent(q,'townHome',a,{reason});
}
function crewPleatBefore(q){
 const s=q.pleat,a=crewLead(q);
 const t=(q.t-s.started)*CREW_DT,c=q.climate;
 c.windX=1.457*Math.cos(t*.29);c.windZ=1.316*Math.sin(t*.411);
 c.night=.448+.446*Math.sin(.043*t-.575);c.rain=0;c.sun=.463;
 if(t<6.31){
    const u=ss(0,6.31,t);
    for(const k of ['night','sun','rain','windX','windZ'])c[k]=lerp(s.light[k],c[k],u);
 }
 if(s.active?.i===4){
    const m=s.active;
    const dark=m.mode==='call'?ss(0,279,q.t-m.since):1;
    const light=m.mode==='out'?ss(183,1043,q.t-m.since):m.mode==='won'?1:0;
    c.night=lerp(c.night,.896-.654*light,dark);
    c.sun=lerp(c.sun,.219+.551*light,dark);
 }else if(s.dawn){
    const u=ss(687,0,q.t-s.dawn);
    c.night=lerp(c.night,.242,u);
    c.sun=lerp(c.sun,.77,u);
 }
 crewPleatShift(q);
 if(s.arrival||s.active&&s.active.mode!=='play')return;
 if(crewConsume(q,CREW_KEY.use))crewPleatUse(q,s);
 if(s.active?.mode==='play'&&(s.active.i===2||s.active.i===3)){
    // These two overhead boards keep their stick axes fixed to
    // the district even if the player drags on the screen.
    const c=q.controls,yaw=s.active.yaw;
    c.yaw=yaw;
    const b=q.field.pleat.wards[s.active.i],n=1/Math.max(1,Math.hypot(c.x,c.y));
    c.dx=(b.dx*c.y-b.dz*c.x)*n;c.dz=(b.dz*c.y+b.dx*c.x)*n;
    c.dir=c.amount>.12?Math.atan2(-c.dx,-c.dz):yaw;
    c.held&=CREW_KEY.jump;
    for(let j=q.queue.length-1;j>=0;j--)if(q.queue[j].key!==CREW_KEY.jump)q.queue.splice(j,1);
 }
 if(s.vault&&(a.action||a.stun||a.climb||a.travel||a.ground||a.glide||a.hp<=0))s.vault=null;
}
function crewPleatAfter(q){
 const s=q.pleat,a=crewLead(q);
 if(s.active){crewPleatTaskTick(q,s,a);return;}
 crewPleatDive(q,s,a);
 const distance=crewGap(a,CREW_PLEAT);
 if(distance>136||a.y< -3)crewPleatRescue(q);
}
