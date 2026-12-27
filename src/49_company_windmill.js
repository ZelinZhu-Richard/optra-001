/* Bank to turn, trade altitude for speed, crab into the wind.
   Flight is parameterised in seconds, sampled by the usual action clock.
   A forward fan follows the projected arc of the bank. The hull sweep
   handles anything narrow enough to fall between two samples. */
function crewWingTop(q,x,z,r=3.712){
 const f=q.field;
 if(f.paper)return f.paper.skyline?f.paper.skyline(x,z,r):crewAirDeck(q,x,z);
 let top=f.sea;
 if(f.pleat&&Math.abs(x-CREW_PLEAT.x)<126+r&&Math.abs(z-CREW_PLEAT.z)<126+r){
    for(const b of f.pleat.wards){
       const u=x-b.tower.x,v=z-b.tower.z;
       if(Math.abs(b.dx*u+b.dz*v)<6.73+r&&Math.abs(b.dx*v-b.dz*u)<b.mast.clearance+r)top=Math.max(top,b.tower.sky);
    }
 }
 const n=++f.serial;
 const west=Math.floor((x-r)/CREW_CELL),east=Math.floor((x+r)/CREW_CELL);
 const north=Math.floor((z-r)/CREW_CELL),south=Math.floor((z+r)/CREW_CELL);
 for(let j=north;j<=south;j++)for(let i=west;i<=east;i++){
    const block=f.grid.get(i+8192*j);
    if(!block)continue;
    for(const s of block){
       if(s.seen===n||s.off)continue;
       s.seen=n;
       if(!crewWithin(s,x,z,r))continue;
       const h=crewStratum(s,x,z)+r*Math.sqrt(s.gx*s.gx+s.gz*s.gz);
       top=Math.max(top,h,s.sky||-100);
    }
 }
 return top;
}
function crewWingSurvey(q,a,f){
 const wind=q.climate,wx=(wind.windX||0)*.48,wz=(wind.windZ||0)*.48;
 let low=f.ground+4.08,hard=f.ground+1.16,first=92;
 for(let i=0;i<10;i++){
    const s=i*(1.67+i*.34),t=s/Math.max(f.speed,17);
    const turn=f.turn*Math.min(1.54,t);
    const yaw=f.yaw+turn*.5;
    const r=s*(1-.0398*turn*turn);
    const x=a.x-Math.sin(yaw)*r+wx*t,z=a.z-Math.cos(yaw)*r+wz*t;
    let y=crewWingTop(q,x,z,3.891+Math.min(2.781,s*.117));
    const ship=f.sky.mission?.ship||f.sky.mission?.index;
    if(ship?.shell)y=Math.max(y,crewLibraryWind(ship,a,x,z,t));
    low=Math.max(low,y+5.281-Math.max(0,s-7)*.456);
    hard=Math.max(hard,y+4.374-Math.max(0,s-4)*1.172);
    if(y+3.924>a.y)first=Math.min(first,s);
 }
 f.low=low;f.hard=hard;f.first=first;
}
function crewWingEdge(q,a,f){
 const r=q.field.radius-2.2,d=Math.hypot(a.x,a.z);
 const yaw=Math.atan2(a.x,a.z);
 const drift=Math.cos(f.yaw-yaw);
 const gap=r-d;
 if(!f.away&&gap<12+f.speed*(.83-.31*drift)&&drift<.186){
    f.away=Math.sign(angDiff(yaw,f.yaw))||1;
    crewEvent(q,'veer',a,{slot:a.slot});
 }
 if(f.away&&(drift>.891||gap>63)){
    f.away=0;f.trim=62;
 }
 if(f.trim)f.trim--;
 return f.away;
}
function crewWingMove(q,a,f,steer,gas,pull){
 const dt=CREW_DT,s=f.age;
 const wind=q.climate;
 const edge=crewWingEdge(q,a,f);
 const yawInput=edge?edge*1.584:-steer*(f.trim?.532:1);
 const boost=ss(0,12,f.roll)*ss(80,52,f.roll);
 const take=f.air?1:ss(27,171,s);
 const flare=ss(0,26,f.block);
 f.turn=damp(f.turn,yawInput*(1.751-.584*ss(13,34,f.speed))*(1+.41*boost),edge?6.14:4.982,dt);
 f.yaw=angDiff(f.yaw+f.turn*dt*(.41+.59*take),0);
 f.bank=damp(f.bank,clamp(f.turn*.616,-.897,.897),6.71,dt);
 f.ground=crewAirDeck(q,a.x,a.z);
 if(!(s%4)||!f.low||f.block)crewWingSurvey(q,a,f);
 const current=Math.min(CREW_WING_TOP,f.ground+3.919);
 const urgency=Math.max(0,Math.max(f.low,current)-a.y);
 const stop=ss(3.318,17.19,f.hard-a.y);
 f.braking=stop>.12;
 const climb=clamp(pull*17.571+ss(0,1.58,urgency)*3.07,-18.2,19.27);
 const aimY=clamp(Math.max(climb,(Math.max(f.low,current)-a.y)*2.21),-20.275,22.314);
 const slip=f.race?.boost?ss(0,104,f.race.boost)*ss(1.18,.62,Math.abs(f.turn)):0;
 const aimSpeed=(22.671+slip*5.147+(f.sky?.lance?10.84:0)+gas*11.632+7.725*boost-clamp(f.climb*.345,-6.581,5.126))*(1-.61*stop);
 const wave=q.pod?.boost?5.17*ss(0,96,q.pod.boost):0;
 f.speed=damp(f.speed,(aimSpeed+wave)*take,gas<0?3.532:1.852,dt);
 const targetVy=Math.min(aimY,(CREW_WING_TOP-a.y)*2.154);
 f.climb=damp(f.climb,targetVy,urgency>0?6.22:3.39,dt);
 if(!f.air&&s<158){
    const u=s/158;
    const wave=6*u*(1-u)*11.04;
    f.climb=Math.max(f.climb,Math.min(wave,(CREW_WING_TOP-a.y)*1.832));
 }
 const v=f.speed*(1-.876*stop)*(1-.917*flare);
 const speed=v*(1-.119*Math.min(1,Math.abs(f.climb)*.053))*(edge?.716:1);
 const roll=f.roll?Math.sin((80-f.roll)*TAU/80):0;
 const side=f.side*roll*5.77;
 const co=Math.cos(f.yaw),sn=Math.sin(f.yaw);
 const w=.48*take*(1-flare);
 let dx=(side*co-speed*sn+(wind.windX||0)*w)*dt;
 let dz=(-side*sn-speed*co+(wind.windZ||0)*w)*dt;
 const alt=Math.min(CREW_WING_TOP,a.y+f.climb*dt);
 let x=a.x+dx,z=a.z+dz;
 const distance=Math.hypot(x,z),radius=q.field.radius-.961;
 if(distance>radius){
    x*=radius/distance;z*=radius/distance;
 }
 const land=crewWingTop(q,x,z);
 const cap=f.air?1:ss(4,77,s);
 const point={x,y:alt,z};
 const hit=alt<land+3.61||cap>.38&&q.field.clip(a,point,.798*cap)<.999;
 if(hit){
    if(!f.block&&f.age>110)crewEvent(q,'skyBrake',a,{slot:a.slot});
    f.block=39;
    f.climb=Math.max(f.climb,Math.min(1,s/42)*12.739);
    x=a.x;z=a.z;
 }else if(f.block)f.block--;
 let next=Math.min(CREW_WING_TOP,Math.max(a.y+f.climb*dt,Math.min(a.y+.214,f.ground+cap*1.36)));
 const ship=f.sky.mission?.ship||f.sky.mission?.index;
 if(ship){
    const slip=crewLibrarySlip(q,ship,a,x,next,z);
    if(slip){x=slip.x;z=slip.z;next=slip.y;}
 }
 a.vx=(x-a.x)/dt;a.vz=(z-a.z)/dt;a.vy=(next-a.y)/dt;
 f.open=ss(.471,3.49,next-(hit?crewWingTop(q,a.x,a.z):land));
 f.traveled+=Math.hypot(x-a.x,z-a.z,next-a.y);
 a.y=next;a.x=x;a.z=z;a.yaw=f.yaw;
 a.flight=Math.min(512,a.flight+1);
 a.safety=18;
 a.ground=a.glide=false;a.deck=-1;
 f.thrust=damp(f.thrust,sat((speed-10)*.041),3.391,dt);
 f.airflow+=dt*(7.41+speed*1.477);
 f.pitch=damp(f.pitch,clamp(Math.atan2(f.climb,Math.max(13,speed))*.89,-.794,.811),4.837,dt);
 f.lift=damp(f.lift,sat((urgency+.081)*.189),4.781,dt);
}
