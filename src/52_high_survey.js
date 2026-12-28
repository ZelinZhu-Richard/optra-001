/* A pencilled cross is a place to look, never an extra landing.
   Mora climbs clear of the roof, approaches on a tangent and circles
   the pin. Both the bank and the descent are velocity targets. */
const moraPencil=6,moraRadius=22;
const moraValidPoint=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.hypot(p.x,p.z)<=moraBorder;
const moraMarked=()=>nacreOpen()?nacreSite:trip.focus==='mark'&&moraValidPoint(trip.pin)?trip.pin:null;
const moraOutOfReach=()=>trip.focus==='mark'&&trip.pin&&!moraValidPoint(trip.pin);
const moraWatching=r=>r?.port===moraPencil;
function moraCircle(q){
 // Tuck can still drop onto an outer beach. Offset the centre of the
 // turn so a full lap always fits inside the flight boundary.
 const reach=moraBorder-moraRadius-3;
 const f=reach/Math.max(reach,Math.hypot(q.x,q.z));
 return {x:q.x*f,z:q.z*f};
}
function moraSight(r){
 if(!moraWatching(r))return moraPorts()[r.port];
 if(nacreOpen()&&moraOnCourse(r))return nacreSite;
 const {x,z}=r.watch;
 return {...inkMark(x,z,false),id:'mark'};
}
// Compute the skyline only for an active circuit. Nothing read from
// a map or a save can supply a height, a heading or a collision group.
const moraSkyline=new WeakMap();
function moraViewHeight(q){
 if(moraSkyline.has(q))return moraSkyline.get(q);
 const a=moraCircle(q);
 const floor=(x,z)=>Math.max(quireFloor(x,z),waterAt(x,z));
 let h=Math.max(floor(q.x,q.z),floor(a.x,a.z));
 for(const radius of [10,moraRadius,moraRadius+6]){
    for(let i=0;i<32;i++){
       const az=TAU*i/32;
       h=Math.max(h,floor(a.x+radius*Math.cos(az),a.z+radius*Math.sin(az)));
    }
 }
 if(horiz(a,LAMP)<moraRadius+13)h=Math.max(h,LAMP.top);
 for(const w of [...highStops,supper]){
    if(horiz(a,w)<moraRadius+w.r+8)h=Math.max(h,w.y+13);
 }
 const y=Math.min(moraSky-1.25,h+24.67);
 moraSkyline.set(q,y);
 return y;
}
function moraSurvey(r){
 const a=moraCircle(r.watch);
 const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz);
 const nx=d>.001?dx/d:-Math.sin(P.yaw),nz=d>.001?dz/d:-Math.cos(P.yaw);
 if(r.leg===1&&P.y>=moraSky-4.68&&P.vy>-.5)r.leg=2;
 if(r.leg===2&&d<34){r.leg=4;onHigh('circle',moraSight(r),r);}
 const blend=ss(58,28,d);
 const across=r.leg===1?0:clamp((d-moraRadius)*1.927+.777,-15.28,31.833);
 const along=r.leg===1?0:blend*10.531;
 const vx=across*nx+along*nz,vz=across*nz-along*nx;
 const face=r.leg===1?Math.atan2(-nx,-nz):Math.atan2(-vx,-vz);
 const rate=clamp(angDiff(face,P.yaw)*5.627,-1.85,1.85);
 r.turn=damp(r.turn,-rate/.169,6,STEP);
 P.yaw-=r.turn*.169*STEP;
 const y=r.leg===4?nacreOpen()?nacreSite.y:moraViewHeight(r.watch):moraSky;
 if(r.leg===4&&nacreOpen()&&!r.nacre&&Math.abs(d-moraRadius)<1&&Math.abs(y-P.y)<1.24){
    nacreStart(r);
 }
 return {vx,vz,vy:clamp((y-P.y)*1.384,-16.633,24.44)};
}

function moraOnCourse(r){
 if(r.nacre&&!nacreOpen())return false;
 if(!moraWatching(r))return trip.focus===moraPorts()[r.port].id;
 const p=moraMarked();
 return !!p&&p.x===r.watch.x&&p.z===r.watch.z;
}
