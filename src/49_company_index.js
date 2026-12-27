/* The Index. One bird carries all three fights. Every clasp, tab
   and socket has a physical point on that bird. The skin, hit test,
   telegraph and lock all use the same moving hinge angles. */
const CREW_INDEX_SECTIONS=[
 {kind:'clasp',title:'The clasps',count:2,opening:269},
 {kind:'tab',title:'Four seals',count:4,opening:302},
 {kind:'heart',title:'The blank page',count:1,opening:337}
];
const CREW_INDEX_HINGE=5.31;
function crewIndexStart(q,a,f,d){
 const {path,phase,sign}=crewMeetRoad(q,a,f);
 const speed=12.73;
 const b=crewLibraryPose(path,phase,sign,speed,0,1);
 b.yaw=crewYaw(b,a);
 const w=d.index={path,phase,sign,body:b,speed,age:0,spin:0,bank:0,
    hinge:1.483,tip:0,scale:1,open:0,crown:0,iris:0,veil:0,shell:[],
    act:-1,turn:0,pose:0,wait:0,attack:null,pressure:0,broken:0,fall:0,
    nodes:[],hazards:[],deflects:0,strain:0,passed:0,breaks:0};
 d.muster=true;d.start=0;d.next=0;
 crewEvent(q,'indexArrival',b);
}
function crewIndexLocal(w,kind,n){
 if(kind==='clasp'){
    const side=n?1:-1,theta=w.hinge;
    return [side*(CREW_INDEX_HINGE+16.811*Math.cos(theta)-1.467*Math.sin(theta)),
       1.467*Math.cos(theta)+16.811*Math.sin(theta),-3.879];
 }
 if(kind==='tab'){
    const spin=w.spin+n*TAU/4,reach=18.712*w.crown;
    return [reach*Math.cos(spin),reach*Math.sin(spin),-8.73];
 }
 return [0,0,-6.341];
}
function crewIndexNode(w,kind,n=0){
 return crewLibraryPosition(w.body,...crewIndexLocal(w,kind,n));
}
function crewIndexTrack(q,f,o){
 const w=f.sky.mission.index,t=o.plate;
 const p=crewIndexNode(w,o.kind,t.n);
 o.ox=o.x;o.oy=o.y;o.oz=o.z;
 o.x=p.x;o.y=p.y;o.z=p.z;
 o.vx=(o.x-o.ox)*120;o.vy=(o.y-o.oy)*120;o.vz=(o.z-o.oz)*120;
 o.yaw=w.body.yaw;
 o.warning=0;
 if(w.attack?.origin===t.n&&!w.attack.fired){
    o.aim=w.attack.delay;o.warning=Math.max(1,o.aim-w.attack.age);
 }
 if(w.broken)o.broken=Math.max(o.broken,w.broken);
}
function crewIndexAct(q,f,d,i){
 const w=d.index;
 w.act=i;w.turn=0;w.pose=0;w.attack=null;
 w.wait=i===1?27:54;w.pressure=w.strain=w.broken=0;
 w.hazards.length=w.nodes.length=0;
 d.sent=false;d.wave=i+1;d.waveAt=q.t;
 f.sky.present=null;f.sky.target=0;f.sky.rounds.length=f.sky.zones.length=0;
 f.sky.foes.length=0;
 if(i>0){
    crewWingRepair(q,i===2?35:27,16);
    for(const h of q.heroes)crewEnergy(h,18);
 }
 crewEvent(q,'indexAct',w.body,{act:i});
}
function crewIndexArise(q,f,d){
 const w=d.index,section=CREW_INDEX_SECTIONS[w.act];
 for(let i=0;i<section.count;i++){
    const p=crewIndexNode(w,section.kind,i);
    const o=crewSkyUnit(q,section.kind,null,0,i,p);
    o.plate={n:i,act:w.act};o.yaw=w.body.yaw;
    w.nodes.push(o);
 }
 d.sent=true;
 if(!w.act)d.start=q.t;
 crewEvent(q,'indexTarget',w.body,{act:w.act});
}
function crewIndexMove(q,a,f,d){
 const w=d.index,dt=CREW_DT;
 w.age++;if(w.act>=0)w.pose++;
 const t=w.age*dt;
 const old=w.body;
 const distance=crewGap(a,old);
 if(d.muster&&(w.age>94&&distance<149||w.age>886&&distance<216)){
    d.muster=false;crewIndexAct(q,f,d,0);
 }
 const follow=w.broken?.676:1;
 const tempo=d.muster?10.416:lerp(30.716,11.564,ss(32,111,distance));
 w.speed=damp(w.speed,tempo*follow,1.654,dt);
 w.phase+=dt*w.sign*w.speed/w.path.radius;
 const b=w.body=crewLibraryPose(w.path,w.phase,w.sign,w.speed,t,1);
 const intent=crewYaw(b,a),delta=angDiff(intent,old.yaw);
 b.yaw=old.yaw+clamp(delta,-.0126,.0126);
 const lift=7.85+4.121*Math.sin(.658*t)+5.56*ss(12,141,w.pose);
 b.y=clamp(b.y+lift,64.341,141.236);
 b.pitch=damp(old.pitch,clamp(Math.atan2(b.y-a.y,Math.max(31,distance)),-.357,.493),5.47,dt);
 b.roll=.124*Math.sin(1.041*t)+clamp(delta*1.367,-.286,.286);
 const molting=w.act>0&&!d.sent&&!d.finish;
 const fold=molting?ss(0,78,w.pose)*ss(221,112,w.pose):0;
 w.open=w.act<0?0:ss(26,223,w.act?1064:w.pose);
 const flap=(.158+.207*Math.sin(t*2.314))*(w.broken?.348:1);
 w.hinge=lerp(1.493,flap,w.open)+fold*.716;
 w.tip=.16-.21*Math.sin(t*2.314-1.25)+.773*fold;
 w.crown=w.act===1?ss(34,207,w.pose):w.act===2?ss(154,0,w.pose):0;
 w.iris=w.act===2?ss(82,239,w.pose):0;
 const swirl=w.broken?.09:w.act===1?.522:.242;
 w.spin+=dt*w.sign*swirl;
 w.veil=ss(0,121,w.age);
 if(d.finish){
    const elapsed=q.t-d.finish;
    w.fall=ss(0,664,elapsed);
    w.hinge+=w.fall*1.684;w.tip+=w.fall*1.312;
    b.y-=w.fall*w.fall*46.281;b.roll+=w.fall*2.712;b.pitch-=w.fall*.894;
    w.veil*=ss(566,217,elapsed);
    if(elapsed>686){d.index=null;return;}
 }
 const shell=[];
 if(w.veil>.36){
    const mount=(x,y,z,r)=>shell.push({...crewLibraryPosition(b,x,y,z),r});
    mount(0,0,0,10.72);
    for(const side of [-1,1]){
       for(let k=0;k<4;k++){
          const wing=6.7+6.294*k;
          mount(side*(CREW_INDEX_HINGE+wing*Math.cos(w.hinge)),wing*Math.sin(w.hinge),.31,6.637-k*.45);
       }
    }
 }
 w.shell=shell;
}
function crewIndexCourse(q,a,f,c,pull,target){
 const d=f.sky.mission,w=d.index,b=w.body;
 const distance=crewGap(a,b);
 const n=target||b;
 const point=crewAeroLead(a,n,Math.max(26.3,f.speed+14.6),clamp(distance*.014,.12,1.177));
 const [steer,gas,pitch]=crewTrimCourse(q,a,f,point,c,pull);
 // As the bird passes the pilot, cross the tail of its arc and
 // rejoin it. A linked pilot gets room to see the whole spread.
 const chase=ss(53,122,distance);
 const thrust=Math.abs(c.y)>.117?c.y:Math.min(gas+.559,lerp(-.834,.92,chase));
 return [steer,thrust,pull||clamp(pitch+.016,-1,1)];
}
function crewIndexTick(q,a,f,d){
 const w=d.index;
 if(!w||d.muster)return;
 const page=CREW_INDEX_SECTIONS[w.act];
 if(!d.sent){
    if(w.pose>=page.opening)crewIndexArise(q,f,d);
    return;
 }
 const alive=w.nodes.filter(o=>o.hp>0);
 if(!alive.length){
    if(w.act!==2)crewIndexAct(q,f,d,w.act+1);
    else{
       w.attack=null;w.hazards.length=0;
       f.sky.foes.length=0;
       d.breaks=w.breaks;
       crewNightWin(q);
    }
    return;
 }
 crewIndexFight(q,f,w,a,alive);
}
