/* Silk runs. Three families of carp kites hang above the coast. The brass
   eye is a moving endpoint of a unilateral rope constraint. Both the line
   drawn on screen and its physical endpoint use this clock and no frame time. */
const silkRuns=[
 {name:'Saffron',ink:'#ba501a',rim:'#ffc354',start:[2,171],where:'Flyleaf Beach',
  path:[[17,37,148],[48,49,119],[84,48,104]]},
 {name:'Jade',ink:'#146954',rim:'#78e9ad',start:[-47,97],where:'Blotter Fen',
  path:[[-70,40,88],[-108,50,67],[-146,62,46]]},
 {name:'Indigo',ink:'#48428e',rim:'#c4bbff',start:[97,-137],where:'Sitting Crane',
  path:[[80,48.5,-125],[55,84,-103],[29,116,-82]]}
];
const skyfish=silkRuns.flatMap((run,r)=>run.path.map(([x,y,z],i)=>{
 const a=run.path[Math.max(0,i-1)],b=run.path[Math.min(2,i+1)];
 return {x,y,z,r,i,key:r*3+i,heading:Math.atan2(a[0]-b[0],a[2]-b[2])};
}));
const silkHeight=1.14,silkRange=46,silkReach=60,silkMin=7.4;
const lineRide={};
let onSilk=()=>{};
function clearSilk(){
 Object.assign(lineRide,{id:-1,age:0,radius:0,tension:0,rate:0,queue:0,group:-1,
  mask:0,lit:false,last:-1,lock:0,carry:0,flash:0,perfect:0,since:0});
 IN.cast=0;
}
const onSilkLine=()=>lineRide.id>=0;
const canUseSilk=()=>!trip.stair&&!trip.north&&!trip.star&&!trip.sling&&!caravan.rider&&!caravan.call&&trip.trial<0&&!passage&&!airborneShoal&&!paperBird.borrowed&&
 (isAdventure()||trip.kind==='postcard'&&trip.silk);
function eyeAt(f,time=clock,v={}){
 const a=time*.76+f.key*2.33,b=time*1.04+f.key*4.91;
 v.x=f.x+Math.sin(a)*1.42+Math.sin(b)*.45;
 v.y=f.y+Math.cos(b)*.86+Math.sin(2*a)*.37;
 v.z=f.z+Math.cos(a)*1.35-Math.sin(b)*.68;
 return v;
}
const silkDist=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y-silkHeight,q.z-p.z);
const silkClear=(p,q)=>clearLine(p.x,p.y+silkHeight,p.z,q.x,q.y,q.z);
const silkScratch={},silkEye={};
function silkTarget(yaw=IN.cam){
 if(!canUseSilk()||P.stam<8||P.tired||P.burning>0||P.fade>0||P.stun>0||
    P.match>0||P.carry||P.tumble>0||P.on||trip.cut||skiff.catching||
    !['ground','air','glide','climb'].includes(P.state))return null;
 const q=lineRide,linked=onSilkLine();
 if(linked&&!q.lit)return null;
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 let best=null,score=-Infinity;
 for(const f of skyfish){
   if(f.key===q.id||f.key===q.last&&q.lock>0)continue;
   const next=q.group===f.r&&q.mask&&!(q.mask&1<<f.i);
   if(linked&&!next)continue;
   const reach=next?silkReach:silkRange;
   if(Math.abs(f.x-P.x)>reach+2||Math.abs(f.z-P.z)>reach+2)continue;
   const v=eyeAt(f,clock,silkScratch);
   const dx=v.x-P.x,dy=v.y-P.y-silkHeight,dz=v.z-P.z;
   const d=Math.hypot(dx,dy,dz);
   if(d>reach||dy<(next?-17:2.5)||d<silkMin)continue;
   const facing=(dx*fx+dz*fz)/Math.max(8,Math.hypot(dx,dz));
   if(!next&&facing<-.14&&Math.hypot(dx,dz)>8.5)continue;
   const merit=(next?100:0)+facing*20-d;
   if(merit<=score||!silkClear(P,v))continue;
   best=f;score=merit;
 }
 return best;
}
function castSilk(f){
 const q=lineRide,e=eyeAt(f,clock,silkEye),length=silkDist(P,e);
 if(q.group!==f.r){q.group=f.r;q.mask=0;q.since=0;}
 q.last=q.id;q.id=f.key;q.age=q.rate=q.tension=q.carry=q.queue=q.lock=0;
 q.radius=length;q.lit=false;
 const boots=P.state==='ground'||P.state==='climb';
 setState('air');
 if(boots){
   P.vy=Math.max(8.2,P.vy);
   P.nx=P.nz=0;P.ny=1;
 }
 P.jumped=1;P.cool=.24;P.jbuf=P.coy=P.dive=0;P.on=null;
 trip.tailwind=trip.thermal=0;
 spend(5.25);
 onSilk('cast',f);
}
function sweetArc(p=P,q=lineRide){
 return q.id>=0&&q.lit&&p.vy>1.1&&Math.hypot(p.vx,p.vz)>12;
}
function unhookSilk(glide=false){
 const q=lineRide;
 if(q.id<0)return;
 const f=skyfish[q.id],perfect=sweetArc();
 q.last=q.id;q.lock=.6;q.id=-1;q.queue=q.rate=q.tension=0;
 if(P.state==='air'){
    P.cool=.12;P.airT=.19;P.jumped=1;P.jbuf=0;
    q.carry=perfect?2.25:1.42;
    if(glide&&P.stam>2&&!P.tired&&P.burning<=0){
       setState('glide');P.vy=Math.max(P.vy,-9);
       if(perfect)q.perfect=1.14;
    }
 }
 onSilk(glide&&perfect?'arc':'release',f);
}
/* The reel motors remove slack. Only outward velocity is clipped at
   full extension. A fast inbound body is free to coast inside the sphere.
   The velocity correction includes the displacement of the eye this tick. */
function silkVelocity(p,q,e,dt,wx,wz,air,reel){
 const floor=reel?silkMin:Math.min(12.6,q.radius);
 const gap=Math.max(0,q.radius-floor);
 const rate=Math.min((reel?29:23)*ss(0,.18,q.age+.052),Math.sqrt(80*gap));
 q.rate=Math.min(gap/dt,rate);q.radius-=q.rate*dt;
 const power=1-ss(20,32,Math.hypot(p.vx,p.vz));
 const force=7.8+power*6.6;
 p.vx+=(force*wx+.135*(air.x-p.vx))*dt;
 p.vz+=(force*wz+.135*(air.z-p.vz))*dt;
 p.vy+=(-G+.21*air.y-.055*p.vy)*dt;
 const dx=p.x+p.vx*dt-e.x,dy=p.y+silkHeight+p.vy*dt-e.y,dz=p.z+p.vz*dt-e.z;
 const d=Math.hypot(dx,dy,dz);
 q.tension=0;
 if(d>q.radius){
    const v=Math.min((d-q.radius)/dt,65);
    p.vx-=dx/d*v;p.vy-=dy/d*v;p.vz-=dz/d*v;
    q.tension=v/dt;
 }
 const speed=Math.hypot(p.vx,p.vy,p.vz);
 if(speed>38){
    const k=38/speed;p.vx*=k;p.vy*=k;p.vz*=k;
    // A speed cap alone can lengthen a winding line. Intersect the
    // sphere of admissible displacements with the cable sphere, retaining
    // as much tangential speed in the direction of travel as possible.
    const a=e.x-p.x,b=e.y-p.y-silkHeight,c=e.z-p.z,l=Math.hypot(a,b,c);
    if(l<.01)return;
    const radial=(p.vx*a+p.vy*b+p.vz*c)/l;
    const need=Math.min(38,(l*l+38*38*dt*dt-q.radius*q.radius)/(2*l*dt));
    if(radial<need){
       const scale=Math.sqrt(Math.max(0,(38*38-need*need)/Math.max(1e-8,38*38-radial*radial)));
       const gain=(need-radial*scale)/l;
       p.vx=p.vx*scale+a*gain;p.vy=p.vy*scale+b*gain;p.vz=p.vz*scale+c*gain;
    }
 }
}
function rideSilk(dt,wx,wz,air){
 const q=lineRide,f=skyfish[q.id],e=eyeAt(f,clock,silkEye);
 q.age+=dt;
 silkVelocity(P,q,e,dt,wx,wz,air,IN.sprint);
 spend(dt*(IN.sprint&&q.rate>0?7.2:2.86));
 if(P.tired)unhookSilk();
}
function markEye(f){
 const q=lineRide;
 q.lit=true;q.flash=.61;
 q.mask|=1<<f.i;
 if(q.mask===7){
   const gained=!(journal.silk&1<<f.r);
   if(isAdventure())journal.silk|=1<<f.r;
   onSilk(gained?'mend':'school',f);
 }else onSilk('chime',f);
}
function checkSilk(){
 const q=lineRide,f=skyfish[q.id];
 if(!f)return;
 const e=eyeAt(f,clock,silkEye),d=silkDist(P,e);
 if(P.state!=='air'||P.fade>0||P.burning>0||d>q.radius+.94||!silkClear(P,e)){
    unhookSilk();return;
 }
 if(!q.lit&&q.age>.19&&d<=14.25)markEye(f);
}
/* The fourth cast only comes from the last Saffron eye. Keep the
   ordinary kite decision first. The hook can reach the letter itself
   but cannot drag the parcel, the string or the glider through a wall. */
function saffronPost(){
 const q=lineRide;
 if(q.group!==0||q.mask!==7||q.last!==2||q.id!==-1||P.state!=='glide'||
    !isAdventure()||!canUseSilk()||P.airT>8.65||P.on||P.carry||P.fade||P.tired||
    P.match>0||P.tumble>0||P.stun>0||P.burning||trip.cut||skiff.catching||
    trip.high?.game||trip.noon||trip.sun||STAT.found.includes('parcel'))return null;
 const post=LETTERS.find(l=>l.id==='parcel');
 return post?.held&&ROPES[0]&&!ROPES[0].cut?post:null;
}
function saffronHook(yaw=IN.cam){
 const l=saffronPost();
 if(!l||lineRide.lock>0||P.stam<8)return null;
 const x=l.x-P.x,z=l.z-P.z,y=l.y-P.y-silkHeight,d=Math.hypot(x,y,z);
 if(d>silkRange||d<1.9||(-x*Math.sin(yaw)-z*Math.cos(yaw))<.136*Math.hypot(x,z))return null;
 return silkClear(P,l)?l:null;
}
function saffronSnag(){
 if(IN.jump||IN.drop||IN.grab||IN.use)return false;
 const l=saffronHook();
 if(!l)return false;
 lineRide.queue=0;
 collectLetter(l);
 onSilk('snag',l);
 return true;
}
function silkHands(dt){
 const q=lineRide,pressed=IN.cast;
 IN.cast=0;
 if(!canUseSilk()){
    if(q.id>=0||q.group>=0)clearSilk();
    return;
 }
 for(const k of ['carry','perfect','lock','flash','queue'])q[k]=Math.max(0,q[k]-dt);
 if(q.group>=0)q.since+=dt;
 if(P.state==='ground'||P.state==='swim'||P.state==='climb'||P.fade>0){
   if(q.group>=0)clearSilk();
 }
 if(onSilkLine()){
    IN.use=IN.grab=0;
    if(IN.jump||IN.drop){
      unhookSilk(IN.jump&&!IN.drop);
      IN.jump=IN.drop=0;
      return;
    }
 }
 if(pressed)q.queue=.32;
 if(q.queue>0){
    const f=silkTarget();
    if(f){
       castSilk(f);IN.jump=IN.drop=IN.use=IN.grab=0;
    }else if(pressed&&saffronSnag())return;
    else if(q.queue<=dt)onSilk('miss');
 }
}
/* Keep the actual velocity through the first fold. A strong sideways
   input can still steer it. Opening late costs both height and speed. */
function glideVelocity(p,air,dt,wx,wz,wl,flare,sprint,carry){
 p.dive=damp(p.dive,sprint&&!p.feathered?1:0,6,dt);
 const soak=p.wet,fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw);
 const sp=(8.6+p.dive*6.5+17.62*flare)*(1-.22*soak);
 const hold=carry>0?.31+.69*(1-ss(0,1.37,carry)):1;
 p.vx=damp(p.vx,wx*sp+fx*(1-wl)*1.6+air.x*.96,1.9*hold,dt);
 p.vz=damp(p.vz,wz*sp+fz*(1-wl)*1.6+air.z*.96,1.9*hold,dt);
 p.vy=damp(p.vy,air.y*(1-p.dive*.6)-(1.55+2*soak+p.dive*6.5),air.y>4?3.4:2.6*hold,dt);
}

/* Two short estimates at the eye. The moving socket advances normally.
   Weather and distant fires stay frozen. No further inputs, no steering,
   and stop at the first solid. Reuse the two real velocity solvers. */
function silkForecast(hold,open){
 const kite=skyfish[lineRide.id];
 if(!kite)return [0,0];
 const q={...lineRide},air={},v={};
 const cast=sweetArc()?2.25:1.42;
 function trace(path,tied){
    const p={...P};
    if(!tied)p.vy=Math.max(-9,p.vy);
    let n=0;
    function plot(){
       path[n++]=p.x;path[n++]=p.y+.86;path[n++]=p.z;
    }
    plot();
    let t=clock;
    for(let i=0;i<150;i++){
       t+=STEP;airAt(p.x,p.y+1.4,p.z,air);
       if(tied){
          q.age+=STEP;
          silkVelocity(p,q,eyeAt(kite,t,v),STEP,0,0,air,false);
       }else glideVelocity(p,air,STEP,0,0,0,0,false,cast-i*STEP);
       p.x+=p.vx*STEP;p.y+=p.vy*STEP;p.z+=p.vz*STEP;
       if(i%5===4){
          if(p.y<groundAt(p.x,p.z)||nearSurface(p.x,p.y+.5,p.z,.42))break;
          plot();
       }
    }
    return n;
 }
 return [trace(hold,true),trace(open,false)];
}

const silkMask=n=>Number.isInteger(n)&&n>=0&&n<=7?n:0;
function silkRecord(q){
 if(!q||!Number.isInteger(q.group)||!silkRuns[q.group]||
    !Number.isInteger(q.id)||q.id!==-1&&skyfish[q.id]?.r!==q.group||
    !Number.isFinite(q.radius)||q.radius<silkMin-.001||q.radius>silkReach+.02)return null;
 const last=Number.isInteger(q.last)&&skyfish[q.last]?.r===q.group?q.last:-1;
 const bounded=(v,max)=>Number.isFinite(v)?clamp(v,0,max):0;
 const mask=silkMask(q.mask);
 return {group:q.group,id:q.id,radius:q.radius,last,mask,
   age:bounded(q.age,120),lock:bounded(q.lock,.6),since:bounded(q.since,1e5),
   carry:bounded(q.carry,2.25),flash:bounded(q.flash,.61),perfect:bounded(q.perfect,1.14),
   lit:q.id>=0&&q.lit===true&&!!(mask&1<<skyfish[q.id].i)};
}
/* No imported object references. Rebuild the world-space socket and
   check line of sight again before resuming a swing in new weather. */
function resumeSilk(s){
 const q=s.flight?.silk,a=s.P;
 if(!q||!a.free||a.stam<1||!allowedSpot(STAT.done)([a.x,a.y,a.z])||
    ![a.vx,a.vy,a.vz].every(Number.isFinite)||Math.hypot(a.vx,a.vy,a.vz)>40||
    a.y-Math.max(groundAt(a.x,a.z),waterAt(a.x,a.z))<.32||
    enclosedByHome(a.x,a.y,a.z)||nearSurface(a.x,a.y+.9,a.z,.6))return;
 if(q.id>=0){
   const e=eyeAt(skyfish[q.id]);
   if(a.state!=='air'||silkDist(a,e)>q.radius+.18||!silkClear(a,e))return;
 }else if(a.state!=='glide'&&!(a.state==='air'&&q.carry>0))return;
 if(a.state==='air'){
   Object.assign(P,{x:a.x,y:a.y,z:a.z,state:'air',vx:a.vx,vy:a.vy,vz:a.vz,
     speed:Math.hypot(a.vx,a.vz),airT:q.id>=0?q.age:.19,jumped:1,cool:Math.max(0,.24-q.age)});
   STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
 }else if(P.state!=='glide')return;
 Object.assign(lineRide,q);
}
