/* The moths travel a closed wind lane. Measure the terrain once,
   then propagate high points around the lane in both directions.
   The limit on descent is the same at the seam as in mid-curve. */
const CREW_CLOUD_ENEMIES={
 clasp:{name:'Clasp',hp:2633,r:5.203,shell:494},
 tab:{name:'Seal',hp:1863,r:4.871,shell:246},
 heart:{name:'Heart',hp:10349,r:7.345,shell:951},
 clip:{name:'Book thief',hp:615,r:4.647,speed:14.55,rest:476,aim:143,force:0,shot:'spool',shell:129},
 pin:{name:'Pinwing',hp:421,r:3.28,speed:16.9,rest:319,aim:97,force:13,shot:'pin'},
 mill:{name:'Mill moth',hp:612,r:4.17,speed:13.8,rest:378,aim:121,force:17,shot:'fan'},
 lamp:{name:'Lamplighter',hp:773,r:4.98,speed:11.6,rest:391,aim:126,force:22,shot:'flare',shell:169},
 tailor:{name:'The Binder',hp:1331,r:5.67,speed:18.491,rest:343,aim:112,force:25,shot:'needle',shell:324}
};
function crewWindLane(q,anchor,yaw,phase,wave,side=0){
 const radius=61+wave*6.863+side*8.513;
 const center=crewPoint({...anchor,yaw},0,0,92);
 const edge=Math.min(q.field.radius,357)-radius-24;
 const k=edge/Math.max(edge,Math.hypot(center.x,center.z));
 center.x*=k;center.z*=k;
 const y=clamp(anchor.y+16,59,127)+side*5.423;
 const levels=[];
 for(let i=0;i<96;i++){
    const t=i*TAU/96;
    const x=center.x+radius*Math.cos(t),z=center.z+radius*Math.sin(t);
    const ground=crewWingTop(q,x,z,10.758);
    levels.push(Math.max(y+9.342*Math.sin(t*2+phase),ground+17.385));
 }
 const rate=radius*TAU/96*.478;
 for(let i=1;i<192;i++)levels[i%96]=Math.max(levels[i%96],levels[(i+95)%96]-rate);
 for(let i=190;i>=0;i--)levels[i%96]=Math.max(levels[i%96],levels[(i+1)%96]-rate);
 return {x:center.x,z:center.z,radius,levels,phase};
}
function crewLanePoint(lane,t){
 const h=lane.levels,u=((t/TAU)%1+1)%1*h.length;
 const k=Math.floor(u)%h.length,d=u-Math.floor(u);
 return {x:lane.x+lane.radius*Math.cos(t),z:lane.z+lane.radius*Math.sin(t),y:lerp(h[k],h[(k+1)%h.length],d)};
}
function crewSkyUnit(q,kind,lane,phase,i=0,start=null){
 const f=q.plane,s=f.sky,spec=CREW_CLOUD_ENEMIES[kind];
 const pos=start||crewLanePoint(lane,phase);
 const hp=Math.floor(spec.hp*[.77,1,1.272][q.level]);
 const o={...pos,ox:pos.x,oy:pos.y,oz:pos.z,vx:0,vy:0,vz:0,yaw:-phase+Math.PI,pitch:0,bank:0,
    born:q.t,age:0,kind,id:s.next++,r:spec.r,hp,max:hp,shell:spec.shell||0,shield:spec.shell||0,
    down:0,flash:0,wet:0,coat:-1,broken:0,etch:0,stun:0,warning:0,wait:124+94*i,
    aim:spec.aim,motion:phase,lane,sign:i%2&&kind!=='pin'?-1:1,action:0,away:0};
 s.foes.push(o);return o;
}
function crewSkyWing(q,o){
 const spec=CREW_CLOUD_ENEMIES[o.kind];
 o.ox=o.x;o.oy=o.y;o.oz=o.z;
 const f=q.plane,s=f.sky;
 if(o.convoy){crewConvoyWing(q,f,o);return;}
 const speed=spec.speed*o.sign*(o.etch?.377:o.stun?.126:o.broken?.812:1);
 o.motion+=speed*CREW_DT/o.lane.radius;
 const p=crewLanePoint(o.lane,o.motion);
 const forced=s.zones.find(u=>u.kind==='funnel'&&u.id!==o.id&&crewAirDistance(u,o)<u.r);
 if(forced){
    p.x=lerp(p.x,forced.x,.61);p.z=lerp(p.z,forced.z,.61);
    p.y=Math.max(lerp(p.y,forced.y,.61),crewWingTop(q,p.x,p.z,6.66)+10);
 }
 const ease=v=>clamp(v,-.371,.371);
 const x=o.x+ease(p.x-o.x),z=o.z+ease(p.z-o.z);
 const offset=2.459*Math.sin(o.age*.0181+o.id);
 const y=o.y+ease(p.y+offset-o.y);
 if(forced||o.drift){
    if(forced)o.drift=182;else o.drift--;
    if(crewWingTop(q,x,z,7.152)+6.541<y){o.x=x;o.z=z;o.y=y;}
    else o.y+=.263;
 }else{o.x=x;o.z=z;o.y=y;}
 o.vx=(o.x-o.ox)*120;o.vy=(o.y-o.oy)*120;o.vz=(o.z-o.oz)*120;
 const dir=Math.atan2(-o.vx,-o.vz);
 const turn=Math.hypot(o.vx,o.vz)<.116?0:angDiff(dir,o.yaw);
 o.yaw+=turn*(o.age<8?.83:.073);
 o.pitch=damp(o.pitch,Math.atan2(o.vy,Math.max(9,Math.hypot(o.vx,o.vz))),3.56,CREW_DT);
 o.bank=damp(o.bank,clamp(turn*4,-.714,.714)-o.sign*.264,4.173,CREW_DT);
}
function crewSkyFire(q,o,a){
 const f=q.plane,s=f.sky,spec=CREW_CLOUD_ENEMIES[o.kind],n=spec.shot;
 const heavy=n==='flare',fan=n==='fan',double=n==='needle';
 const speed=(heavy?39:double?64:53)*(.457+.543*q.rules.speed);
 const opt={enemy:true,kind:n,speed,power:spec.force,turn:heavy?3.381:double?2.215:1.617,
    horizon:.941,life:461,r:heavy?1.629:.929,source:o.id};
 const dir=crewYaw(o,a);
 if(fan){
    for(const d of [-1,0,1]){
       const skew=d*11.831;
       crewAirBolt(s,o,a,{...opt,sx:Math.cos(dir)*skew,sz:-Math.sin(dir)*skew,turn:d?.16:1.91});
    }
 }else if(double){
    const from=crewPoint(o,5*(o.action%2?1:-1),0,2);
    crewAirBolt(s,from,a,{...opt,sy:o.action%2?7:-7});
 }else crewAirBolt(s,o,a,opt);
 crewEvent(q,'airFire',o,{kind:n,unit:o.id});
}
function crewSkyAim(q,o,a){
 const spec=CREW_CLOUD_ENEMIES[o.kind];
 if(o.stun||o.away){o.warning=0;o.wait=Math.max(o.wait,78);return;}
 if(o.wait){o.wait--;return;}
 const s=q.plane.sky;
 const d=crewAirDistance(o,a);
 if(!o.warning){
    if(s.hold>q.t||d>133||d<16||q.field.clip(o,a,.421)<.998)return;
    o.warning=Math.round(spec.aim/q.rules.speed);
    o.aim=o.warning;
    s.hold=q.t+[128,93,75][q.level];
    crewEvent(q,'airWarning',o,{unit:o.id,kind:o.kind});
    return;
 }
 if(!--o.warning){
    // The pilot can fly under a winding cannon before it goes off.
    // Wave it past instead of creating a shot inside the catch radius.
    if(d<23.5){o.wait=92;return;}
    if(d<180)crewSkyFire(q,o,a);
    o.action++;
    o.wait=Math.round(spec.rest/q.rules.speed);
    if(spec.shot==='needle'&&o.action%3)o.wait=9;
 }
}
function crewSkyPatrol(q,f,a){
 const s=f.sky;
 for(const o of s.foes){
    o.age++;
    for(const key of ['flash','wet','broken','etch','stun'])if(o[key]>0)o[key]--;
    if(!o.wet)o.coat=-1;
    if(!o.hp){
       if(q.t-o.down>151)o.gone=true;
       continue;
    }
    if(o.plate){crewIndexTrack(q,f,o);continue;}
    crewSkyWing(q,o);
    if(o.spool)crewStampThief(q,f,o);
    else crewSkyAim(q,o,a);
 }
 if(s.foes.some(o=>o.gone))s.foes=s.foes.filter(o=>!o.gone);
}
const CREW_SKY_PATROL=[['pin','pin'],['pin','mill','pin'],['lamp','mill','pin'],['pin','tailor','lamp']];
function crewAirSquad(q,f,a,d,flight){
 const wave=d.wave;
 const base=f.yaw+.314*Math.sin(wave*2.87);
 const lane=crewWindLane(q,a,base,0,wave);
 const side=Math.atan2(a.z-lane.z,a.x-lane.x);
 const next=side-1.344;
 for(let i=0;i<flight.length;i++){
    const phase=next-i*.812;
    const path=i?crewWindLane(q,a,base,i,wave,i%2?1:-1):lane;
    crewSkyUnit(q,flight[i],path,phase,i);
 }
 d.wave++;d.waveAt=q.t;d.sent=true;
 crewEvent(q,'skyWave',a,{index:wave,count:flight.length});
}
function crewNightBegin(q,id=0,guide=true){
 const f=q.plane;
 if(!f||q.pod||!Number.isInteger(id)||!CREW_NIGHT_JOBS[id])return false;
 crewRoadSelect(q,-1);
 f.sky=crewCloudDeck(q);
 const s=f.sky;
 f.lock=Number(guide);
 const start=q.t+(f.age<188?197-f.age:46);
 s.mission={id,at:q.t,wave:0,sent:false,start,next:start,finish:0};
 crewEvent(q,'nightMail',crewLead(q),{job:id,guide});
 if(id===1)crewLibraryStart(q,crewLead(q),f,s.mission);
 if(id===2)crewIndexStart(q,crewLead(q),f,s.mission);
 return true;
}
function crewNightTick(q,f,a){
 const s=f.sky,d=s.mission;
 if(!d||d.finish)return;
 q.threat=Math.max(q.threat,97);
 if(d.id===2){crewIndexTick(q,a,f,d);return;}
 if(d.id===1){crewEscortTick(q,f,a,d);return;}
 if(!d.sent&&d.next<=q.t)crewAirSquad(q,f,a,d,CREW_SKY_PATROL[d.wave]);
 if(d.sent&&!s.foes.some(o=>o.hp&&!o.away)){
    d.sent=false;d.next=q.t+211;s.target=0;
    s.rounds=s.rounds.filter(b=>!b.enemy);
    if(d.wave>=CREW_SKY_PATROL.length){
       crewNightWin(q);
    }else crewWingRepair(q,13);
 }
}
