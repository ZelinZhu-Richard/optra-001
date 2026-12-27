/* World anchors for a two-beat trot. Turn-in-place uses the same
   distance error as travel. Moving the camera cannot move a hoof.
   A released foot lands where its shoulder is going, then stays put
   until the next beat. Angles and distances refer to the stag's root. */
function crewHartPrint(q,a,i,k=1){
 const front=i<2,d=i%2?1:-1;
 const p=crewPoint(a,d*(front?.438:.464)*k,0,(front?1.116:-1.037)*k+.059*d*k);
 const floor=crewFloor(q,p.x,p.z,a.y+.863*k);
 p.y=clamp(Math.max(floor,crewWaterline(q,p.x,p.z)),a.y-.784*k,a.y+.638*k);
 return p;
}
function crewHartGround(q,a,k=1){
 const legs=[];
 for(let i=0;i<4;i++){
    const p=crewHartPrint(q,a,i,k);
    legs.push({...p,lx:p.x,ly:p.y,lz:p.z,dx:0,dz:0,sx:p.x,sy:p.y,sz:p.z,lift:0,phase:0});
 }
 return a.track={legs,age:0,span:0,pair:0,k,rest:0,x:a.x,y:a.y,z:a.z,yaw:a.yaw,
    fast:false,phase:0,blend:0,wx:0,wz:0,vx:0,vz:0,beats:0,roll:0,tilt:0,heave:0,pace:0,air:!a.ground};
}
// The hind feet drive first. The two forefeet catch the weight a
// third of a cycle later. At speed the interval between the leading
// forefoot and trailing hind foot becomes a moment of suspension.
// Shorten contact time with speed so the hoof stays over the same spot
// on the ground, even when the rider strikes a match mid-gallop.
function crewHartGallop(q,a,m,target,speed){
 const k=m.k;
 if(!m.fast){
    m.phase=m.pair?.27:.79;
    m.lead=(a.bank||0)<0?-1:1;
    m.span=0;
    for(const b of m.legs)b.plant=false;
 }
 m.fast=true;
 m.blend=lerp(m.blend,1,.153);
 const stride=lerp(49,36,ss(.082,.34,speed));
 m.phase=(m.phase+1/stride)%1;
 const hold=clamp(1.83/Math.max(.01,stride*speed),.126,.331);
 for(let i=0;i<4;i++){
    const b=m.legs[i],p=target[i],front=i<2;
    const lead=(i%2?1:-1)===m.lead;
    const phase=(m.phase+1-(front?.364:0)-(lead?.113:0))%1;
    const stance=phase<hold,land=stance&&!b.plant;
    if(!stance||land){
       const u=stance?1:(phase-hold)/(1-hold);
       const lift=stance?0:Math.sin(u*Math.PI);
       const d=Math.hypot(b.dx,b.dz),len=Math.min(.967,d*stride*.5*hold/k);
       const reach=k*(len*(2*ss(.12,.884,u)-1)-.157*Math.sin(u*2*Math.PI))/Math.max(.0001,d);
       const x=p.x+b.dx*reach,z=p.z+b.dz*reach;
       const floor=crewFloor(q,x,z,a.y+.863*k);
       const ground=clamp(Math.max(floor,crewWaterline(q,x,z)),a.y-.784*k,a.y+.638*k);
       const y=ground+k*lift*(front?.799:.639)*(1.134-u*.33);
       const weight=land?1:lerp(.25,1,m.blend);
       b.x=lerp(b.x,x,weight);b.z=lerp(b.z,z,weight);b.y=lerp(b.y,y,weight);
       b.lift=lerp(b.lift,lift,weight);b.phase=stance?0:u;
    }
    b.plant=stance;
    if(land&&lead&&m.blend>.33){
       m.beats++;m.pair=front?1:0;
       if(q.hart||a.guide)crewEvent(q,'hoof',a,{pace:m.pace,side:front?1:-1,guide:!!a.guide});
    }
 }
}
function crewHartReach(m,p,b){
 const x=b.x-p.x,z=b.z-p.z,r=1.084*m.k,h=Math.hypot(x,z);
 if(h>r){b.x=p.x+x*r/h;b.z=p.z+z*r/h;}
 b.y=clamp(b.y,m.y-.742*m.k,m.y+1.428*m.k);
}
function crewHartMotion(q,a,k=1){
 const m=a.track;
 if(!m||Math.hypot(a.x-m.x,a.z-m.z)>1.6*k||m.k!==k||m.air&&a.ground)
    return crewHartGround(q,a,k);
 const x=a.x-m.x,z=a.z-m.z,yaw=angDiff(a.yaw,m.yaw);
 const speed=Math.hypot(x,z)/k;
 m.air=!a.ground;m.x=a.x;m.y=a.y;m.z=a.z;m.yaw=a.yaw;
 m.wx=lerp(m.wx,clamp((x-m.vx)*7/k,-.63,.63),.13);
 m.wz=lerp(m.wz,clamp((z-m.vz)*7/k,-.63,.63),.13);
 m.vx=lerp(m.vx,x,.141);m.vz=lerp(m.vz,z,.141);
 m.pace=lerp(m.pace,sat((speed+Math.abs(yaw))/.039),.112);
 m.rest=speed+Math.abs(yaw)<.001?m.rest+1:0;
 const target=[],error=[0,0];
 for(let i=0;i<4;i++){
    const p=crewHartPrint(q,a,i,k),b=m.legs[i];
    b.dx=lerp(b.dx,p.x-b.lx,.16);b.dz=lerp(b.dz,p.z-b.lz,.16);
    b.lx=p.x;b.ly=p.y;b.lz=p.z;target.push(p);
    const pair=i===0||i===3?0:1;
    error[pair]=Math.max(error[pair],Math.hypot(p.x-b.x,p.z-b.z)/k);
 }
 if(m.air){
    for(let i=0;i<4;i++)Object.assign(m.legs[i],target[i],{lift:0,phase:0});
    m.span=0;m.fast=false;m.blend=0;return m;
 }
 const quick=speed>(m.fast?.061:.079);
 if(quick)crewHartGallop(q,a,m,target,speed);
 else{
    if(m.fast){
       for(const b of m.legs){b.lift=0;b.phase=0;}
    }
    m.fast=false;m.blend*=.838;
 }
 if(!quick&&!m.span){
    const limit=m.rest>6?.063:lerp(.186,.354,m.pace);
    if(error[1-m.pair]>error[m.pair]+.41||error[m.pair]<=limit&&error[1-m.pair]>limit)m.pair=1-m.pair;
    if(error[m.pair]>limit){
       m.span=Math.round(lerp(28,14,sat((speed+Math.abs(yaw))/.092)));m.age=0;
       for(let i=0;i<4;i++){
          const b=m.legs[i];b.sx=b.x;b.sy=b.y;b.sz=b.z;
       }
    }
 }
 if(m.span){
    const u=Math.min(1,++m.age/m.span),smooth=ss(0,1,u),step=Math.sin(u*Math.PI);
    for(let i=0;i<4;i++){
       if((i===0||i===3?0:1)!==m.pair)continue;
       const b=m.legs[i],p=target[i];
       const predict=m.span*(1.53-u)*(m.rest>4?.1:1);
       const gain=Math.min(predict,.81*k/Math.max(.0001,Math.hypot(b.dx,b.dz)));
       const tx=p.x+b.dx*gain,tz=p.z+b.dz*gain;
       const y=crewFloor(q,tx,tz,a.y+.863*k);
       const ty=clamp(Math.max(y,crewWaterline(q,tx,tz)),a.y-.784*k,a.y+.638*k);
       b.x=lerp(b.sx,tx,smooth);b.z=lerp(b.sz,tz,smooth);
       const high=.146+.264*m.pace+.31*sat(Math.abs(ty-b.sy)/k);
       b.y=lerp(b.sy,ty,smooth)+step*high*k;
       b.lift=u===1?0:step;b.phase=u===1?0:u;
    }
    if(u===1){
       m.beats++;m.span=0;m.pair=1-m.pair;
       if(a.ground&&m.pace>.37&&(q.hart||a.guide))crewEvent(q,'hoof',a,{pace:m.pace,side:m.pair?1:-1,guide:!!a.guide});
    }
 }
 for(let i=0;i<4;i++)crewHartReach(m,target[i],m.legs[i]);
 const [fl,fr,hl,hr]=target;
 const grade=(fl.y+fr.y-hl.y-hr.y)/k,cross=(fr.y+hr.y-fl.y-hl.y)/k;
 m.tilt=lerp(m.tilt,clamp(grade*.205,-.337,.337),.17);
 m.roll=lerp(m.roll,clamp(cross*.364,-.26,.26),.166);
 m.heave=lerp(m.heave,clamp(((fl.y+fr.y+hl.y+hr.y)*.25-a.y)/k,-.36,.426),.166);
 return m;
}
