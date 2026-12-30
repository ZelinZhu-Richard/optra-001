/* The Night Boat. A second route to the Pale Finch pier. The deck,
   Tuck's feet and the skin all use one articulated keel. Distances
   are metres along the sleeping fish, measured from its tail. */
const ferrySize=2.48,ferryStep=1.064*ferrySize,ferryLength=16*ferryStep;
const ferryAxis=Math.atan2(-126.29,150.355),ferryStart=462,ferrySpan=1230;
const ferryGaps=[4,8,12].map(i=>i*ferryStep),ferryHalf=1.368;
const ferryReach=[-1.18,1.18,-1.18];
let onFerry=()=>{};
const ferryWidth=i=>.133+1.13*(1-ss(1.21,18,i))+.096*Math.sin(i*.874);
function ferryReady(){
 return !!(journal.wick?.wake?.show&&hasGift('kite')&&nearestGuardian()===0&&
    !callToFinch()&&northFree()&&!trip.classRun&&!trip.barrel&&!trip.road?.ride&&
    !lineRide.mask&&!P.tired&&P.tumble<=0&&!skiff.catching&&!paperBird.flight&&
    !paperBird.turning&&!unsent.crossing&&!trip.queueCut&&!trip.queueWind&&
    trip.focus!=='road'&&trip.focus!=='mark'&&!pickupTarget());
}
function ferryNew(p){
 return {boat:true,tick:0,phase:'arrival',origin:{x:p.x,y:p.y,z:p.z,yaw:p.yaw},
    s:0,lane:0,along:0,across:0,jump:0,grace:0,air:false,h:0,vy:0,reel:0,
    misses:[0,0,0],from:0,gap:-1,kindled:[0,0,0],flash:0,notice:'',lit:0,gold:0,stroke:-360,
    helm:0,bank:0,lift:0,flaps:[],knots:null,bones:[],bow:0};
}
function ferryShape(q){
 const t=q.tick*STEP,v=q.helm*STEP;
 const a=ferryAxis,k=ss(.48,2.183,v),slide=ss(2.68,5.17,v);
 const swim=72+88*(1-Math.exp(-.154*t));
 const run=v?lerp(q.depart,176,ss(0,2.663,v))+v*2.27+14.22*ss(2.511,4.873,v):swim;
 // A waiting boat heaves in place off Sable. At the bell she
 // breaches beside the courier, then dives clear of the island.
 const lift=ss(.427,2.371,v)*ss(4.733,2.776,v),turn=.786*ss(2.211,4.112,v)-.283*k;
 const offset=8.573*k+50.69*slide;
 let x=14.29+run*Math.sin(a)+offset*Math.cos(a);
 let z=175.645+run*Math.cos(a)-offset*Math.sin(a);
 let y=1.17+.745*Math.sin(t*1.84)+32.71*lift-37*ss(3.969,5.426,v);
 q.bow=run;
 for(let i=0;i<=18;i++){
    const f=i/18,u=ss(0,5,i),wave=f*6.71;
    const yaw=a+turn+(.078+.212*u)*Math.sin(t*.951-wave);
    const pitch=.043*Math.sin(t*1.11)+.157*Math.cos(t*1.732-f*8.17)+
       .974*ss(.24,1.24,v)*ss(2.882,1.941,v)-.673*ss(2.831,4.27,v);
    const roll=.132*Math.sin(t*1.632-wave);
    const deck=y+2.028+2.831*ferryWidth(i);
    const b=q.bones[i]??={};
    Object.assign(b,{x,y,z,yaw,pitch,roll,deck});
    x-=ferryStep*Math.sin(yaw)*Math.cos(pitch);
    y-=ferryStep*Math.sin(pitch);
    z-=ferryStep*Math.cos(yaw)*Math.cos(pitch);
 }
}
// At fractional ribs interpolate both ends of the plank. The launch
// and landing tests therefore see the same moving edges as the art.
function ferrySpot(q,s,d=0){
 const u=16-s/ferryStep,i=clamp(Math.floor(u),0,17),f=u-i;
 const a=q.bones[i],b=q.bones[i+1];
 const yaw=lerp(a.yaw,b.yaw,f);
 return {x:lerp(a.x-d*Math.cos(a.yaw),b.x-d*Math.cos(b.yaw),f),
         z:lerp(a.z+d*Math.sin(a.yaw),b.z+d*Math.sin(b.yaw),f),
         y:lerp(a.deck,b.deck,f),yaw};
}
function ferryJoin(calm=false){
 if(!ferryReady()||!IN.gust||IN.jump||IN.grab||IN.slash||IN.use||IN.drop||
    IN.roll||IN.cast||IN.mora||IN.wing||IN.fan)return false;
 const q=ferryNew(P),{x,y,z,yaw,max,stam,matches,wet}=P;
 unsent.returnTo={x,y,z,yaw,max,stam,matches,wet,vx:0,vy:0,vz:0,dive:0,state:'ground',safe:P.safe.slice(-3)};
 paperBird.borrowed=true;unsent.aboard=true;unsent.recall='shore';unsent.crossing=q;
 trip.tailwind=trip.thermal=trip.beat=trip.reflection=trip.roost=0;
 trip.beaten=false;trip.swoop=trip.sun=null;
 lineHands();IN.mora=0;
 q.calm=calm;
 if(calm)q.tick=ferryStart;
 ferryShape(q);
 if(calm)ferryArrival(q);
 onFerry('start',q);
 return true;
}
function ferryFeet(p,state,speed,bank=0,vy=null){
 P.px=P.x;P.py=P.y;P.pz=P.z;
 const vx=(p.x-P.x)/STEP,vz=(p.z-P.z)/STEP;
 Object.assign(P,p,{vx,vy:vy??(p.y-P.y)/STEP,vz,state,bank,dive:0,flare:0,
    nx:0,ny:1,nz:0,speed:speed??Math.hypot(vx,vz)});
 airAt(P.x,P.y+1.4,P.z,P.air);
}
function ferryArrival(q){
 const t=q.tick/ferryStart,a=q.origin,b=ferrySpot(q,0),u=ss(0,1,t);
 const arc=ss(0,.422,t)*ss(1,.422,t);
 const sway=7.15*Math.sin(Math.PI*u);
 const face=b.yaw+Math.PI;
 const p={x:lerp(a.x,b.x,u)-sway*Math.cos(ferryAxis),z:lerp(a.z,b.z,u)+sway*Math.sin(ferryAxis),
    y:lerp(a.y,b.y,u)+arc*13.78,yaw:face+angDiff(a.yaw,face)*ss(.25,0,t)-.374*Math.sin(t*TAU)};
 if(q.tick===ferryStart){
    q.phase='deck';q.h=b.y;
    ferryFeet(p,'ground',0,0,0);onFerry('board',q);
 }else ferryFeet(p,'glide',null,.423*Math.sin(t*TAU));
}
const ferryGap=s=>ferryGaps.findIndex(edge=>Math.abs(s-edge)<ferryHalf);
const ferryNear=q=>q.s>=ferryLength-3.14&&!q.air&&!q.reel;
function ferryNotice(q,name,n){
 q.notice=name;q.flash=n;onFerry(name,q);
}
function ferryRing(q){
 q.ring=false;q.phase='sky';q.depart=q.bow;
 const v=journal.wick.wake;
 if(q.lit)v.lamps=(v.lamps||0)|q.lit;
 if(q.gold)v.stars=(v.stars||0)|q.gold;
 const t=q.helm=0,a=onFinch(-23,28,-5),b=onFinch(-2,finch.h+.0004);
 q.knots=[[t,P.x,P.y,P.z,-3,11,5],
   [1.94,-103,32,317,-9,7,13],[3.53,-116,36,338,-8.2,-5.2,11.3],
   [6.165,-161,25.2,365,-18,4,10],[8.132,a.x,a.y,a.z,-1,-4,11],
   [ferrySpan*STEP,b.x,b.y,b.z,3.7*finchF,-.83,3.7*finchR]];
 q.angle=P.yaw;q.lane=0;q.flash=0;q.stroke=-360;
 onFerry('bell',q);
}
function ferryBeat(q,stick,jump,frame,last){
 q.bank=damp(q.bank,stick,5.9,STEP);
 q.lane=damp(q.lane,7.46*q.bank,2.475,STEP);
 if(jump&&q.tick-q.stroke>82&&frame<last){
    q.stroke=q.tick;q.flaps.push(frame);onFerry('flap',q);
 }
 q.lift=0;
 while(q.flaps.length&&frame-q.flaps[0]>241)q.flaps.shift();
 for(const n of q.flaps){
    const age=(frame-n)*STEP;
    q.lift+=6.436*ss(.021,.731,age)*ss(2,.786,age);
 }
}
function ferryFlight(q,stick,jump){
 const t=q.helm*STEP,k=ss(.22,1.84,t)*ss(9.81,7.476,t);
 const p=otherLine(q.knots,t),face=Math.atan2(-p.vx,-p.vz);
 ferryBeat(q,stick,jump,q.helm,902);
 const yaw=face+angDiff(q.angle,face)*ss(1.03,0,t);
 ferryFeet({x:p.x+q.lane*k*Math.cos(face),y:p.y+q.lift*k,z:p.z-q.lane*k*Math.sin(face),yaw},'glide',null,-.493*q.bank*k);
}

// A miss winds the red swallow's thread back to the last solid deck.
// Repeated misses on one reach earn a lift at that takeoff line.
function ferryCatch(q,i){
 q.misses[i]++;
 q.reel=96;q.from=q.s;q.sink=q.h;q.gap=i;
 q.along=q.across=q.vy=q.jump=q.grace=0;
 ferryNotice(q,'catch',96);
}
function ferryPull(q){
 const u=1-(--q.reel)/96;
 q.s=lerp(q.from,ferryGaps[q.gap]-6.938,ss(.101,.936,u));
 q.lane=damp(q.lane,0,6.84,STEP);
 const p=ferrySpot(q,q.s,q.lane);
 q.h=lerp(q.sink,p.y,ss(0,.851,u))+4.78*Math.sin(Math.PI*u);
 if(!q.reel){q.air=false;q.gap=-1;q.h=p.y;}
 ferryFeet({...p,y:q.h,yaw:p.yaw+Math.PI},q.reel?'glide':'ground',0,.271*Math.sin(u*TAU));
}
function ferryLight(q){
 for(let i=0;i<3;i++){
    const ds=q.s-ferryGaps[i],bit=1<<i;
    if((q.gold&bit)||Math.abs(ds)>1.856)continue;
    const delta=q.lane-ferryReach[i];
    const diff=q.h+1.115-(ferrySpot(q,ferryGaps[i]).y+3.201);
    const d=Math.hypot(ds,delta,diff*.811);
    const gold=Math.hypot(ds,delta,.576*diff)<=1.055;
    if(!gold&&((q.lit&bit)||d>2.073))continue;
    q.lit|=bit;
    if(gold)q.gold|=bit;
    q.last=i;q.kindled[i]=q.tick;ferryNotice(q,gold?'star':'lamp',64);
 }
}
function ferryRun(q){
 if(q.reel){ferryPull(q);return;}
 if(q.ring&&!IN.jump&&ferryNear(q)){ferryRing(q);return;}
 q.ring=false;
 const f=IN.y,d=IN.x;
 q.along=damp(q.along,7.87*f,q.air?8.7:15.9,STEP);
 q.across=damp(q.across,d*5.951,q.air?9.76:17.431,STEP);
 // A forward leap carries over even with a short thumbstick throw.
 if(q.air&&q.launch>0)q.along=Math.max(q.along,7.739*ss(0,.223,f));
 const s=q.s,side=q.lane;
 q.s=clamp(s+STEP*q.along,-2.11,ferryLength+.173);
 q.lane=clamp(side+STEP*q.across,-2.526,2.526);
 const gap=ferryGap(q.s),p=ferrySpot(q,q.s,q.lane);
 if(q.jump)q.jump--;
 if(IN.jump)q.jump=23;
 if(q.grace)q.grace--;
 const aid=f>0&&q.along>1.2&&ferryGaps.some((a,i)=>q.misses[i]>=2&&s<a-2.824&&q.s>=a-2.824);
 if(!q.air){
    q.leaping=false;q.grace=16;
    const vy=(ferrySpot(q,s,side).y-q.h)/STEP;
    q.vy=clamp(vy,-2.1,2.1);
    if(gap>=0){q.air=true;q.gap=gap;q.launch=q.along;}
    else q.h=p.y;
 }
 if(q.grace&&(q.jump||aid)){
    q.grace=q.jump=0;q.air=true;q.leaping=true;
    q.launch=q.along;
    q.vy=11.592+clamp(q.vy,-2.1,2.1)*.371;
    ferryNotice(q,aid?'help':'jump',25);
 }
 if(q.air){
    q.vy-=25.146*STEP;
    q.h+=q.vy*STEP;
    if(gap>=0)q.gap=gap;
    if(q.leaping)ferryLight(q);
    if(gap<0&&q.vy<0&&q.h<=p.y+.013&&q.h>=p.y-.734){
       q.air=false;q.h=p.y;q.vy=0;q.gap=-1;
       onFerry('feet',q);
    }else if(q.h<p.y-1.57){
       if(q.gap<0){
          q.h=p.y;q.air=false;q.vy=0;
       }else ferryCatch(q,q.gap);
    }
 }
 const speed=Math.hypot(q.s-s,q.lane-side)/STEP;
 const aim=p.yaw+Math.PI+(speed>.41?Math.atan2(-q.across,q.along):0);
 const yaw=P.yaw+angDiff(aim,P.yaw)*.144;
 ferryFeet({...p,y:q.h,yaw},q.air?'air':'ground',speed,0,q.air?q.vy:0);
}
function ferryTick(q){
 if(q.isle)return sableStep(q);
 if(q.phase==='sky'){
    if(q.ring&&sableInvite(q)&&!IN.drop&&!IN.jump)return sableStart(q);
    q.ring=false;
 }
 const jump=IN.jump,quit=IN.drop;
 q.tick++;
 if(q.phase==='sky')q.helm++;
 if(q.flash)q.flash--;
 if(!quit){
    ferryShape(q);
    if(q.phase==='arrival')ferryArrival(q);
    else if(q.phase==='deck')ferryRun(q);
    else ferryFlight(q,IN.x,jump);
 }
 lineHands();IN.mora=0;
 if(quit||q.helm===ferrySpan||q.calm&&q.phase==='sky')otherLand(q);
}
