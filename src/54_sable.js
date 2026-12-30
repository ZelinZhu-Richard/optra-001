/* A Bell for Three. Keep the last ten seconds of each take, at the
   motion solver's own frequency. An echo stands where the player
   really stopped. A slow third player can always ask it to wait. */
const sableOrigin={x:-112,z:324};
const sableHere=(x,z)=>({x,y:groundAt(x,z),z});
const sableBells=[[-1,0],[0,-1],[1,0]].map(([x,z],i)=>{
 const place=d=>sableHere(-112+x*d,324+z*d);
 return {...place(i===1?7.412:6.824),u:x,v:z,spark:place(4.241),bit:1<<i};
});
const sableHem=x=>328.622-.013*(x+112)**2;
const sableDrop=255,sableReel=119,sableSpan=1200,sableSky=953;
let onSable=()=>{};
function sableInvite(q){
 return q?.boat&&q.phase==='sky'&&q.helm>=284&&q.helm<838&&journal.wick?.wake?.lamps===7;
}
function sableAccess(){
 return journal.wick?.wake?.lamps===7&&hasGift('kite')&&
    !callToFinch()&&northFree()&&!isHeronZone()&&!trip.classRun&&!trip.barrel&&
    !trip.road?.ride&&!lineRide.mask&&!P.tired&&P.tumble<=0&&!activeDelivery()&&
    !skiff.catching&&!paperBird.flight&&!paperBird.turning&&!unsent.crossing&&
    !trip.queueCut&&!trip.queueWind;
}
function sableVisit(calm=false){
 if(!sableAccess()||!borrowFlight())return false;
 const q=unsent.crossing=ferryNew(P);
 q.calm=calm;q.lit=7;q.tick=1200;q.helm=480;
 sableStart(q,true);
 return true;
}
function sableStart(q,direct=false){
 const {x,y,z,yaw,vx,vy,vz}=P;
 const span=sableDrop+Math.round(clamp((horiz(P,sableOrigin)-17)*3.42,0,232));
 const s=q.isle={time:0,take:0,traces:[],lit:0,sparks:0,score:0,near:-1,
    buffer:0,beat:0,reel:0,echo:0,finish:0,sail:0,misstep:false,
    direct,source:{x,y,z,yaw,vx,vy,vz},span,drop:direct||q.calm?0:span};
 q.phase='isle';q.ring=false;q.flash=0;unsent.recall='shore';
 lineHands();IN.mora=0;
 if(!s.drop)sableStand(s);
 onSable('start',s);
}
function sableStand(s){
 const {x,z}=sableOrigin,y=groundAt(x,z),{max,matches}=P;
 Object.assign(P,JSON.parse(FRESH.P),{x,y,z,yaw:0,px:x,py:y,pz:z,
    max,stam:max,matches,state:'ground',airT:.16,coy:.1,safe:[[x,y,z]],safeT:2,
    good:null,good2:null,goodT:0,badT:0,pin:0,wedge:0});
 Object.assign(s,{take:0,near:-1,buffer:0,beat:0,track:{frames:[],count:0},
    sparks:s.score,echo:0,reel:0,stride:0,misstep:false});
 sableRemember(s);IN.cam=0;
}
function sableTouchdown(s){
 const a=s.source,t=1-(--s.drop)/s.span,k=ss(0,1,t),r=t*(1-t)*(1-t)*s.span*STEP;
 if(!s.drop){sableStand(s);onSable('pier',s);return;}
 const {x,z}=sableOrigin;
 const dir=Math.atan2(a.x-x,a.z-z);
 const face=dir+angDiff(a.yaw,dir)*ss(.48,0,t)-dir*ss(.572,.993,t);
 // Cross the south ridge before committing to the descent. The
 // outermost approach doubles back across a 23 metre folded cliff.
 const u=sat(t/.876),h=ss(0,1,u),bend=u*(1-u)*(1-u)*s.span*STEP*.876;
 const sail=12.413*ss(3.661,34.217,horiz(a,sableOrigin))*ss(.013,.524,t)*ss(1,.622,t);
 ferryFeet({x:lerp(a.x,x,h)+a.vx*bend,z:lerp(a.z,z,h)+a.vz*bend,
    y:lerp(a.y,groundAt(x,z),k)+clamp(a.vy,-2,4)*r+sail,
    yaw:face},'glide',null,.41*Math.sin(t*TAU));
}
function sableRemember(s){
 const a=s.track,{x,y,z,yaw,vy,state,speed}=P;
 if(state==='ground'&&speed>.4)s.stride+=(3.6+speed*1.45)*STEP;
 const i=a.count++%(sableSpan+1);
 Object.assign(a.frames[i]??={},{x,y,z,yaw,vy,state,speed,stride:s.stride});
}
function sableAt(a,n){
 const first=Math.max(0,a.count-a.frames.length);
 return a.frames[(first+clamp(Math.floor(n),0,a.frames.length-1))%a.frames.length];
}
function sableNext(s){
 return sableBells.findIndex(b=>!(s.lit&b.bit));
}
function sableChime(s){
 s.finish=1;
 const v=journal.wick.wake;
 // Only a posted reply survives. Never put echo frames, an island
 // position or the local clock into a journey or a shared recording.
 v.reply=Math.max(v.reply||1,1+starCount(s.score));
 onSable('chord',s);
}
function sableStamp(s,i,calm){
 const b=sableBells[i];
 s.buffer=0;s.near=-1;s.lit|=b.bit;s.score|=s.sparks&b.bit;
 s.last=i;s.beat=0;s.pull=s.time;
 Object.assign(P,{vx:0,vy:0,vz:0,speed:0,jbuf:0});
 if(s.lit===7){
    s.join=Math.max(s.take,...s.traces.map(a=>a.frames.length-1));
    onSable('hold',s);
    if(s.take===s.join)sableChime(s);
    return;
 }
 s.traces.push(Object.assign(s.track,{i,stamp:s.time}));
 s.reel=calm?1:sableReel;
 onSable('record',s);
}
function sableRewind(s){
 const u=1-(--s.reel)/sableReel;
 if(!s.reel){sableStand(s);onSable('back',s);return;}
 if(u<.202)return;
 // The return is a paper arc. The dotted memory and the waiting
 // double below it show the actual route that will be repeated.
 const p=sableAt(s.track,Infinity),k=ss(.208,.952,u),arc=Math.sin(k*Math.PI);
 const {x,z}=sableOrigin;
 ferryFeet({x:lerp(p.x,x,k),y:lerp(p.y,groundAt(x,z),k)+arc*3.772,z:lerp(p.z,z,k),
    yaw:angDiff(p.yaw,0)*(1-k)},'glide',null,arc*.42*Math.sign(p.x-x));
}
function sableClock(s){
 s.take++;
 for(const a of s.traces){
    if(a.frames.length-1!==s.take)continue;
    s.echo|=1<<a.i;
    onSable('answer',s,a.i);
 }
}
function sablePlay(q,s,press){
 const idle=!s.take&&Math.hypot(IN.x,IN.y)<.137&&!IN.jump;
 if(idle)return;
 sableClock(s);
 IN.cam=0;IN.sprint=false;
 // Grip a bell rope when pushing into it. Stepping back or jumping
 // lets go, even when a finger is still dragging the stick.
 const rope=sableBells[s.near];
 if(rope&&!IN.jump&&(P.x-rope.x)*rope.u+(P.z-rope.z)*rope.v>-.21&&
    IN.x*rope.u-IN.y*rope.v>.17){
    IN.x=IN.y=P.vx=P.vz=0;
 }
 stepPlayer(STEP,'sable');
 sableRemember(s);
 if(P.fade>0||P.state==='swim'||P.y<7.153||P.y>24.6||P.z>sableHem(P.x)||horiz(P,sableOrigin)>10.576){
    s.misstep=true;s.reel=q.calm?1:sableReel;
    onSable('rescue',s);return;
 }
 if(s.beat)s.beat--;
 const before=s.near;
 s.near=-1;
 if(press)s.buffer=33;
 for(let i=0;i<3;i++){
    const b=sableBells[i];
    if(s.lit&b.bit)continue;
    if(!(s.sparks&b.bit)&&P.state==='air'&&P.y-b.spark.y>.56&&
       Math.hypot(P.x-b.spark.x,P.z-b.spark.z,P.y-b.spark.y-1.09)<1.064){
       s.sparks|=b.bit;s.beat=56;onSable('spark',s,i);
    }
    if(horiz(P,b)<1.742&&Math.abs(P.y-b.y)<1.976&&P.state==='ground'&&P.stun<=0){
       if(before!==i)s.reach=s.time;
       s.near=i;
       if(s.buffer)return sableStamp(s,i,q.calm);
    }
 }
 if(s.buffer)s.buffer--;
}
function sableCastOff(q,s){
 const a=onFinch(-23,28,-5),b=onFinch(-2,finch.h+.0004);
 s.sail=1;s.yaw=P.yaw;
 s.route=[[0,P.x,P.y,P.z,0,1,0],[1.729,-114,34.8,317,-11,9,2],
    [3.491,-141,43.3,337,-14.1,-.5,18],[5.16,-162,32.4,367,-15,-8,14],
    [6.64,a.x,a.y,a.z,-1,-5,12],[sableSky*STEP,b.x,b.y,b.z,3.7*finchF,-.83,3.7*finchR]];
 q.lane=q.bank=q.lift=0;q.stroke=-360;q.flaps=[];
 onSable('leave',s);
}
function sableFly(q,s){
 const t=++s.sail*STEP,p=otherLine(s.route,t);
 const yaw=Math.atan2(-p.vx,-p.vz),k=ss(.181,1.837,t)*ss(7.812,5.908,t);
 ferryBeat(q,IN.x,IN.jump,s.sail,731);
 ferryFeet({x:p.x+q.lane*k*Math.cos(yaw),y:p.y+q.lift*k,z:p.z-q.lane*k*Math.sin(yaw),
    yaw:yaw+angDiff(s.yaw,yaw)*ss(1.17,.138,t)},'glide',null,-.493*q.bank*k);
}
function sableStep(q){
 const s=q.isle,press=!!q.ring;
 let land=!!IN.drop;
 q.ring=false;q.tick++;s.time++;
 if(!land){
    if(s.drop)sableTouchdown(s);
    else if(s.reel)sableRewind(s);
    else if(s.sail){
       sableFly(q,s);land=s.sail>=sableSky;
    }else if(s.finish){
       if(s.finish===117||s.finish===308||s.finish===477)onSable('rise',s);
       s.finish++;
       if(press&&(q.calm||s.finish>509)){
          if(q.calm)land=true;
          else sableCastOff(q,s);
       }
    }else if(s.lit===7){
       sableClock(s);
       if(s.take>=s.join)sableChime(s);
    }else sablePlay(q,s,press);
 }
 lineHands();IN.mora=0;
 if(land)otherLand(q);
}
