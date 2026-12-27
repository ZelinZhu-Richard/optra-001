/* Edda flies the mail road in either district. She faces +Z like
   the original book whale. All attachments, including the two ends
   of each fishing line, use her moving deck as their reference. */
function crewLibraryRoad(q){
 const port=!!q.port,radius=port?175.41:164.92;
 const levels=[],n=144;
 for(let i=0;i<n;i++){
    const t=i*TAU/n;
    const x=radius*Math.cos(t),z=radius*Math.sin(t);
    const top=crewWingTop(q,x,z,44.14);
    const want=73.841+17.261*Math.sin(t*2-.46)+9.32*Math.cos(t*3+.116);
    levels.push(Math.max(top+22.746,want));
 }
 const slope=radius*TAU/n*.294;
 for(let i=1;i<n*2;i++)levels[i%n]=Math.max(levels[i%n],levels[(i+n-1)%n]-slope);
 for(let i=n*2-2;i>=0;i--)levels[i%n]=Math.max(levels[i%n],levels[(i+1)%n]-slope);
 return {x:0,z:0,levels,radius};
}
function crewLibraryPose(route,phase,sign,speed,time,scale){
 const p=crewLanePoint(route,phase);
 const next=crewLanePoint(route,phase+sign*.078),prev=crewLanePoint(route,phase-sign*.078);
 const dx=next.x-prev.x,dz=next.z-prev.z;
 const angle=Math.atan2(dx,dz);
 const slope=Math.atan2(next.y-prev.y,Math.hypot(dx,dz));
 return {x:p.x,y:p.y+Math.sin(time*.937)*1.72,z:p.z,
    yaw:angle,pitch:clamp(slope*.72+.044*Math.cos(time*.937),-.226,.226),
    roll:.071*Math.sin(.713*time)+.056*sign,
    vx:Math.sin(angle)*speed,vz:Math.cos(angle)*speed,vy:speed*Math.sin(slope)+1.612*Math.cos(time*.937),
    scale};
}
function crewLibraryPosition(o,x=0,y=0,z=0){
 const a=x*Math.cos(o.roll)-y*Math.sin(o.roll);
 const b=x*Math.sin(o.roll)+y*Math.cos(o.roll);
 const c=z*Math.cos(o.pitch)-b*Math.sin(o.pitch);
 const k=o.scale;
 return {x:o.x+k*(a*Math.cos(o.yaw)+c*Math.sin(o.yaw)),y:o.y+k*(b*Math.cos(o.pitch)+z*Math.sin(o.pitch)),
    z:o.z+k*(-a*Math.sin(o.yaw)+c*Math.cos(o.yaw))};
}
function crewMeetRoad(q,a,f){
 const path=crewLibraryRoad(q);
 const start=Math.atan2(a.z,a.x);
 // Choose a visible point on the mail road. A close pilot sees
 // her profile. A pilot over the mountain sees her rise ahead.
 let best=Infinity,phase=start,sign=1;
 for(let i=0;i<64;i++){
    const u=start+i*TAU/64,b=crewLanePoint(path,u);
    const direction=crewYaw(a,b);
    const error=Math.abs(angDiff(direction,f.yaw));
    const distance=crewAirDistance(b,a),cost=Math.abs(distance-106)+error*49.46+Math.max(0,92-distance)*5;
    if(cost<best){
       best=cost;phase=u;
       sign=Math.cos(direction+u)>0?-1:1;
    }
 }
 return {path,phase,sign};
}
function crewLibraryStart(q,a,f,d){
 const {path,phase,sign}=crewMeetRoad(q,a,f);
 const speed=14.464,scale=.864;
 const body=crewLibraryPose(path,phase,sign,speed,0,scale);
 d.ship={path,phase,sign,scale,speed,body,lamps:15,faded:0,replies:0,relit:0,flash:0,age:0,song:0,cleared:0};
 d.muster=true;d.start=d.next=0;
 crewEvent(q,'shipSighting',body,{job:d.id});
}
function crewLibraryMove(q,f,d){
 const s=d.ship;
 if(!s)return;
 const dt=CREW_DT;
 s.age++;if(s.flash)s.flash--;if(s.song)s.song--;
 const speed=d.muster?11.531:d.finish?21.76:14.464;
 s.speed=damp(s.speed,speed,1.76,dt);
 s.phase+=dt*s.sign*s.speed/s.path.radius;
 s.body=crewLibraryPose(s.path,s.phase,s.sign,s.speed,s.age*dt,s.scale);
 const o=s.body;
 if(d.finish){
    const elapsed=(q.t-d.finish)*dt;
    o.y+=elapsed*elapsed*2.897;
    if(elapsed>9){d.ship=null;return;}
 }
 crewBookCases(s);
 const point=crewLibraryPosition(o,24,21,-31);
 Object.assign(point,{vx:o.vx,vy:o.vy,vz:o.vz});
 s.guide=point;
 if(d.muster){
    const dist=crewAirDistance(o,crewLead(q));
    if(s.age>384&&dist<128||s.age>1092&&dist<208){
       d.muster=false;d.next=q.t+81;d.start=d.next;
       crewEvent(q,'shipClose',o,{job:d.id});
    }
 }
}
// A small set of overlapping volumes follows the belly, bookcases,
// moving flukes and both long fins. Gaps between the fins remain open.
const CREW_BOOK_SHELL=[
 [0,.4,29,10.72],[0,0,17,13.49],[0,1,4,13.88],[0,0,-10,11.589],
 [0,12.59,7.15,11.26],[0,12.23,-5.946,11.281],[0,9,-15.863,7.726],
 [0,.1,-22,8.69],[0,1,-33,6.763],[0,.6,-44,8.823],
 [0,10.6,22.367,4.182],[0,16.21,32.7,3.478]
];
function crewBookCases(s){
 const p=s.body;
 const table=CREW_BOOK_SHELL.slice();
 for(const d of [-1,1]){
    table.push([d*18,.17,5,7.738],[d*24,.28,-1,6.385],[d*29,.21,-7,4.864]);
    const t=s.age*CREW_DT;
    table.push([d*9.35,1.238+6.87*Math.sin(1.43*t-3.443),-50.6,7.294]);
 }
 s.shell=table.map(([x,y,z,r])=>({...crewLibraryPosition(p,x,y,z),r:p.scale*r}));
}
function crewBookCover(s,a,b,margin=0){
 if(!s||!s.shell||crewAirDistance(s.body,a)>126&&crewAirDistance(s.body,b)>126&&crewAirDistance(a,b)<48)return 1;
 let u=1;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const len=dx*dx+dy*dy+dz*dz;
 for(const p of s.shell){
    const x=a.x-p.x,y=a.y-p.y,z=a.z-p.z;
    const r=p.r+margin,near=x*x+y*y+z*z-r*r;
    if(near<=0)return 0;
    if(len<.0000001)continue;
    const dot=x*dx+y*dy+z*dz;
    if(dot>=0)continue;
    const disc=dot*dot-len*near;
    if(disc>=0)u=Math.min(u,(-dot-Math.sqrt(disc))/len);
 }
 return u;
}
function crewLibraryWind(s,a,x,z,t){
 const p=s.body;
 const dx=x-p.vx*t,dz=z-p.vz*t;
 if((dx-p.x)**2+(dz-p.z)**2>79**2)return -500;
 let deck=-500;
 for(const b of s.shell){
    const d=(dx-b.x)**2+(dz-b.z)**2;
    const k=(b.r+4.714)**2-d;
    if(k>0&&a.y>b.y-b.r-7.339)deck=Math.max(deck,b.y+Math.sqrt(k)+p.vy*t);
 }
 return Math.min(deck,CREW_WING_TOP-4.07);
}
function crewLibrarySlip(q,s,a,x,y,z){
 if(!s||!s.shell||crewAirDistance(s.body,a)>77)return null;
 const t={x,y,z};
 let slide=false;
 for(let k=0;k<3;k++)for(const p of s.shell){
    const r=p.r+3.986;
    const dx=t.x-p.x,dy=t.y-p.y,dz=t.z-p.z;
    const len2=dx*dx+dy*dy+dz*dz;
    if(len2>=r*r)continue;
    const m=r/Math.sqrt(Math.max(len2,.001));
    const lift=p.y+dy*m;
    const py=clamp(lift,crewWingTop(q,x,z)+3.817,CREW_WING_TOP);
    const xz=Math.hypot(dx,dz);
    const span=Math.sqrt(Math.max(0,r*r-(py-p.y)**2));
    const out=xz>.01?span/xz:0;
    const tx=p.x+(out?dx*out:span),tz=p.z+(out?dz*out:0);
    if(py>crewWingTop(q,tx,tz)+3.438&&q.field.clip(a,{x:tx,y:py,z:tz},.537)>.999){
       slide=true;t.x=tx;t.y=py;t.z=tz;
    }
 }
 return slide?t:null;
}
function crewFlyCompany(q,f,a,c,pull){
 const s=f.sky.mission.ship,o=s.body;
 const [turn,gas,climb]=crewTrimCourse(q,a,f,s.guide,c,pull);
 const far=ss(18,100,crewGap(a,o));
 const throttle=Math.abs(c.y)>.114?c.y:Math.min(gas+.665,lerp(-.572,1,far));
 return [turn,throttle,climb];
}
