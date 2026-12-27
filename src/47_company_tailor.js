// A different bearing on each take-off makes the line matter again.
// The landing spot is fixed before the first wingbeat.
function crewTailorFly(q,o,entrance=false){
 const t=q.thread,count=o.spool.left,n=6-count;
 const radius=entrance?0:n%2?8.68:10.29;
 const theta=n*2.467+.478;
 const span=entrance?338:n===3?302:227;
 o.sail={at:q.t,span,x:o.x,y:o.y,z:o.z,
   endX:Math.cos(theta)*radius,endZ:entrance?-2.761:Math.sin(theta)*radius,
   bend:n%2?-1:1,entrance,bank:0,pitch:0,from:o.yaw};
 o.plan=o.pull=null;o.stun=o.root=o.open=o.angry=o.age=0;
 o.y=crewTailorArc(o.sail,0).y;
 o.safety=span+1;o.phase='change';o.ground=false;
 o.kx=o.kz=o.vx=o.vy=o.vz=0;
 o.wait=span+15;
 if(!entrance)crewEvent(q,'soar',o,{foe:o.id,left:count});
 if(!entrance&&(q.level||n===2||n===4)){
    const waves=t.waves??=[];
    const point={x:o.sail.endX,z:o.sail.endZ,y:0};
    if(q.level===2||q.level===1&&n>=3)waves.push({...point,at:q.t+span-120,tracking:true,
       hitAt:q.t+span-31,span:17,reach:q.level===2?3.63:2.91,hit:0,kind:'pin'});
    waves.push({...point,at:q.t+span-92,hitAt:q.t+span+7,span:168,reach:33,hit:0,kind:'wave'});
    if(q.level===2&&n>=3)waves.push({...point,at:q.t+span+191,hitAt:q.t+span+274,span:151,reach:33,
       hit:0,kind:'wave',back:true});
 }
 t.pass=Math.min(t.pass,span+81);
 t.spark.fill(0);t.steps.fill(-121);t.unpick=0;
}
function crewTailorArc(f,u){
 const chord=ss(0,1,u),dome=4*u*(1-u);
 const dx=f.endX-f.x,dz=f.endZ-f.z,len=Math.max(1,Math.hypot(dx,dz));
 const hook=f.bend*Math.min(13.29,len*.494+5.362)*dome;
 return {x:f.x+chord*dx+hook*dz/len,z:f.z+chord*dz-hook*dx/len,
   y:f.entrance?(1-chord)*13.81+4.021*dome:f.y*(1-chord)+dome*10.473};
}
function crewTailorFlight(q,o){
 const f=o.sail,t=sat((q.t-f.at)/f.span);
 const p=crewTailorArc(f,t),a=crewThreadMark(q,o);
 const ahead=crewTailorArc(f,t+.001),yaw=crewYaw(p,ahead);
 o.x=p.x;o.y=p.y;o.z=p.z;o.ground=false;
 f.bank=f.bend*Math.sin(Math.PI*t)*.59;
 f.pitch=.284*Math.sin((t-.37)*TAU);
 o.yaw=f.from+angDiff(yaw,f.from)*ss(0,.287,t);
 crewFace(o,crewYaw(o,a),ss(.611,.974,t));
 if(t<1)return;
 o.sail=null;o.age=0;o.safety=0;o.phase='rest';o.wait=34;
 crewGround(q,o);crewEvent(q,'alight',o,{foe:o.id});
 q.jolt=.654;
}
function crewTailorSever(q,o){
 const p=o.plan,t=q.thread;
 if(p.form!=='beak'||p.age<p.wind||p.bitten||t.cross||t.unpick||!t.silk.length)return;
 for(let i=3;i<t.silk.length-3;i++){
    const u=t.silk[i],v=t.silk[i-1];
    const slices=Math.max(1,Math.ceil(crewGap(u,v)/p.width));
    for(let j=1;j<=slices;j++){
       const a=j/slices;
       if(lerp(v.y,u.y,a)>1.673)continue;
       const x=lerp(v.x,u.x,a),z=lerp(v.z,u.z,a);
       if(!crewGate(p,{x,z},p.age-p.wind,.116))continue;
       p.bitten=true;
       const at={x,y:u.y,z};
       for(const h of [crewThreadPlayer(q,0),crewThreadPlayer(q,1)]){
          if(!h.hp||!crewProtected(h))continue;
          crewEvent(q,'catchShears',at,{slot:h.slot});
          crewThreadLight(q,h,o,{},1);
          crewPower(q,12);
          return;
       }
       t.unpick=387;t.frays++;t.spark.fill(0);t.steps.fill(-121);
       t.fray={x,y:u.y,z,cut:i,at:q.t};
       crewEvent(q,'frayThread',at,{foe:o.id});
       return;
    }
 }
}

// Gusts belong to the storm, so breaking a guard does not cancel a
// wave already travelling over the roof. One contact per end.
function crewTailorStorm(q){
 const t=q.thread,o=t.bird;
 for(let k=t.waves.length-1;k>=0;k--){
    const w=t.waves[k];
    const age=q.t-w.hitAt;
    if(age>w.span||!o||!o.hp){t.waves.splice(k,1);continue;}
    if(q.t<w.at)continue;
    if(w.kind==='pin'&&w.tracking){
       if(!w.pins)w.pins=[{},{}];
       crewNeedlePoints(q,w);
       if(age>=-61)w.tracking=false;
    }
    if(age<0)continue;
    if(!age)crewEvent(q,w.kind==='pin'?'needleRain':'wakeRing',w,{foe:o.id,back:!!w.back});
    for(let i=0;i<2;i++){
       const a=crewThreadPlayer(q,i);
       if(!a.hp||w.hit>>i&1)continue;
       if(w.kind==='pin'){
          if(!w.pins.some(p=>crewGap(p,a)<w.reach+a.r))continue;
       }else{
          const last=crewGap(w,{x:a.ox,z:a.oz})-crewStormRadius(w,age-1);
          const now=crewGap(w,a)-crewStormRadius(w,age);
          if(Math.min(last,now)>a.r+.521||Math.max(last,now)<-(a.r+.521))continue;
          if(a.y-crewFloor(q,a.x,a.z)>.487){
             w.hit|=1<<i;crewEvent(q,'clear',a,{foe:o.id,slot:a.slot,kind:'wakeRing'});
             crewEnergy(a,5);
             continue;
          }
       }
       w.hit|=1<<i;
       const power=w.kind==='pin'?221:203;
       crewHurt(q,a,o,{power,dir:w.back?crewYaw(a,w):crewYaw(w,a),push:7.81,lift:4.97,kind:w.kind==='pin'?'pins':'wave'});
    }
 }
}
// Use the same two moving radii for the floor painting, swept contact
// and warning. Time to contact is signed and ignores future steering.
function crewStormRadius(w,age){
 const u=sat(age/w.span);
 return w.reach*(w.back?1-u:u);
}
function crewStormETA(q,w,a){
 const i=crewThreadSeat(q,a.slot);
 if(!a.hp||w.hit>>i&1||q.t<w.at||w.kind==='pin')return Infinity;
 const r=crewGap(a,w),margin=.521+a.r;
 const at=w.back?w.reach-r-margin:r-margin;
 return w.hitAt+Math.max(0,at)*w.span/w.reach-q.t;
}
function crewThreadWarnStorm(q,a){
 for(const w of q.thread.waves||[]){
    if(w.at>q.t||w.hit>>1&1)continue;
    if(w.kind==='pin'){
       if(w.tracking||w.hitAt-q.t>12||w.hitAt<q.t)continue;
       if(!w.pins.some(p=>crewGap(p,a)<w.reach+a.r+.63))continue;
       return {left:w.hitAt-q.t,dx:0,dz:5,low:false};
    }
    const left=crewStormETA(q,w,a);
    if(left<=32&&left>3)return {left,dx:a.x-w.x,dz:a.z-w.z,low:true};
 }
 return null;
}
