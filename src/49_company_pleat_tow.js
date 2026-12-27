/* A letter kite hauls the glider through one continuous sweep.
   Distances are measured along the line in metres, so a ribbon's
   timing is independent of the number or spacing of control points.
   The rider can pull either end of the bridle nine metres sideways. */
const CREW_PLEAT_SKY=[
 // east, height above the street, south
 [0,14,-29],[0,16,-37],[0,30,-50],[2,49,-65],[11,53,-84],[30,52,-99],
 [53,44,-102],[74,32,-90],[80,19,-70],[76,11,-52],[62,10,-37],[46,23,-19],
 [39,28,0],[47,22,20],[70,9,43],[77,10,63],[67,19,82],
 [45,26,93],[19,32,86],[0,35,69],[-26,27,56],[-45,18,61],[-65,9,71],
 [-88,7,61],[-96,24,36],[-90,39,9],[-75,42,-16],[-56,32,-34],
 [-33,23,-37],[-19,22,-21],[-17,26,1],[-8,27,18],[10,31,21],
 [20,30,5],[14,27,-15],[2,24,-33],[0,23,-42],[0,15,-48],[0,5.63,-53],[0,0,-57],[0,-1,-58]
];
const CREW_PLEAT_TOW_SIDES=[0,1,-1,-1,1,0,-1,1,0];
function crewPleatStringPoint(u){
 const path=CREW_PLEAT_SKY,n=clamp(Math.floor(u),1,path.length-3),s=u-n;
 const k=s*s,l=k*s,v=(k*2-l-s)*.5,w=(l-k)*.5;
 const p=CREW_PLEAT;
 const f=i=>path[n-1][i]*v+path[n][i]*(1-2.5*k+1.5*l)+path[n+1][i]*(.5*s+2*k-1.5*l)+path[n+2][i]*w;
 return {x:p.x+f(0),y:p.y+f(1),z:p.z+f(2)};
}
function crewPleatStringPath(){
 const path=[];
 let span=0,prev=null;
 const count=(CREW_PLEAT_SKY.length-3)*22;
 for(let i=0;i<=count;i++){
    const p=crewPleatStringPoint(1+i/22);
    if(prev)span+=crewAirDistance(p,prev);
    path.push({...p,d:span});prev=p;
 }
 return {span,path};
}
function crewPleatRidePoint(m,d,offset=0){
 const line=m.path;
 let lo=0,hi=line.length-1;
 while(lo<hi-1){
    const j=(lo+hi)>>1;
    if(line[j].d<d)lo=j;else hi=j;
 }
 const t=sat((d-line[lo].d)/(line[hi].d-line[lo].d));
 const u=1+(lo+t)/22,p=crewPleatStringPoint(u);
 const b=crewPleatStringPoint(u-.029),c=crewPleatStringPoint(u+.029);
 const h=Math.hypot(c.z-b.z,c.x-b.x)||1;
 const dx=(c.x-b.x)/h,dz=(c.z-b.z)/h,yaw=Math.atan2(-dx,-dz);
 return {x:p.x-dz*offset,y:p.y,z:p.z+dx*offset,dx,dz,yaw,pitch:Math.atan2(c.y-b.y,h)};
}
function crewPleatTow(q,m,b){
 crewPleatForm(q,b,0);
 crewPleatPlace(q,b,23.57);
 crewPleatMode(q,m,'tow');
 m.launch=crewPleatStringPoint(1);
 m.attached=false;
}
function crewPleatLineTick(q,m,pull){
 if(!pull||q.t-m.since<12)return;
 crewPleatMode(q,m,'play');
 m.at=q.t;
 crewPleatSnap(q,q.field.pleat.wards[0]);
}
function crewPleatTowTick(q,m,b,a){
 const age=q.t-m.at;
 if(q.pleat.vault){
    m.bright=q.pleat.vault.gold;
    m.attached=true;
 }
 const at=crewPleatLocal(b,a);
 if(m.attached&&at.r>=37&&at.r<43&&Math.hypot(a.y-m.launch.y,at.s)<=6.161){
    const road=crewPleatStringPath();
    const gates=CREW_PLEAT_TOW_SIDES.map((side,i)=>({side,d:road.span*(.116+.096*i),pass:null}));
    Object.assign(m,road,{gates,progress:0,speed:27,bank:0,slip:0,hits:0,heart:0,score:0,trail:[],next:0,tip:null,
       origin:{x:a.x,y:a.y,z:a.z},last:a.yaw});
    q.pleat.vault=null;
    crewPleatMode(q,m,'ribbon');
    for(const g of gates)g.at=crewPleatRidePoint(m,g.d,g.side*7.481);
    a.action=a.travel=a.climb=null;a.glide=true;a.ground=false;a.deck=-1;
    crewEvent(q,'kiteHook',a,{gold:!!m.bright});
    return;
 }
 if(age>642||at.r>=43||Math.abs(at.s)>11||a.swim||!b.move&&a.ground)
    crewPleatMiss(q,m.attached?'Aim straight through the first loop':'Jump before the street settles');
}
function crewPleatRibbonTick(q,m){
 const a=crewLead(q),age=q.t-m.since,dt=CREW_DT;
 crewRemember(a);
 const prev=m.progress,taper=ss(m.span-24,m.span-77,prev);
 const wind=ss(0,118,age)*taper;
 const urge=clamp(q.controls.x,-1,1);
 m.slip=damp(m.slip,urge*7.481,5.928,dt);
 m.bank=damp(m.bank,(urge*7.481-m.slip)*.098,10.877,dt);
 const speed=lerp(8.361+14.039*ss(1,23.9,m.span-prev),33.624+2.173*Math.cos(age*.00831)+(m.boost?2.35:0),wind);
 m.speed=damp(m.speed,speed,7.23,dt);
 if(m.boost)m.boost--;
 m.progress=Math.min(m.span,prev+m.speed*dt);
 const d=m.progress,sway=m.slip*taper;
 const target=crewPleatRidePoint(m,d,sway);
 const catchUp=ss(66,0,age);
 a.x=target.x+(m.origin.x-m.launch.x)*catchUp;
 a.y=target.y+(m.origin.y-m.launch.y)*catchUp;
 a.z=target.z+(m.origin.z-m.launch.z)*catchUp;
 a.vx=(a.x-a.ox)/dt;a.vy=(a.y-a.oy)/dt;a.vz=(a.z-a.oz)/dt;
 a.airDodge=false;a.flight=170;a.fade=1;a.sail=Math.min(37,age+5,(m.span-d)*4);
 a.yaw=target.yaw;a.stride+=dt;
 a.ground=false;a.glide=true;
 const turn=angDiff(target.yaw,m.last);
 m.roll=damp(m.roll||0,clamp(18.5*turn-m.bank,-.73,.73),6.44,dt);
 m.last=target.yaw;
 m.tip=crewPleatRidePoint(m,d+11.7,sway*.39);
 m.tip.y+=catchUp*(m.origin.y-m.launch.y)-Math.min(3.71,Math.max(0,m.tip.pitch)*4.481);
 if(!(age%3)){
    m.trail.push({x:a.x,y:a.y,z:a.z,yaw:a.yaw,roll:m.roll});
    if(m.trail.length>24)m.trail.shift();
 }
 const g=m.gates[m.next];
 if(g&&d>=g.d){
    const diff=Math.abs(sway-g.side*7.481);
    g.pass=diff<4.23;g.gold=diff<1.886;
    g.atTick=q.t;m.next++;
    if(g.pass){m.hits++;m.boost=111;}
    if(g.gold)m.heart++;
    crewEvent(q,'kiteMark',a,{i:m.next,pass:g.pass,gold:g.gold});
 }
 if(d>=m.span){
    if(m.hits>=6)crewPleatWin(q,m,m.hits===9&&m.bright&&m.heart>=6);
    else crewPleatMiss(q,m.hits+' of 9 ribbons. We need six.');
 }
}
