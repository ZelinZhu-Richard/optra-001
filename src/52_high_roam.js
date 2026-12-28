/* The fourth delivery leaves a little gold pin in the letter.
   This is still Tuck above Quire. Letting go hands the current
   position and velocity back to his glider in the same tick. */
const freeMora=()=>trip.high?.roam;
const moraMounted=()=>freeMora()||nightFlying();
const moraEarned=()=>supperOpen()&&highLog()?.supper?.post===15;
// Dive into a beat, then pull up into the slipstream. The pearl on the
// latest stroke also controls the twin ribbons at the wing tips.
const moraPlunge=r=>!!nacreLog()?.wins&&!r.leg&&r.tick>=137&&r.low<.72&&P.vy< -7.38;
const moraPearl=r=>r.pearl?ss(0,43,r.tick-r.beat)*ss(238,109,r.tick-r.beat):0;
const moraPorts=()=>[...highStops,supper,noonDial];
// The astrolabe hangs across the centre of its dial. Set down on
// the approach from the red flags, facing the front of the clock.
const moraBerth=w=>w===noonDial?atLand(w.x-3.736,w.z+.808):w;
const moraSky=186,moraBorder=221;
function canCallMora(){
 const h=trip.high;
 return moraEarned()&&!islandCompany&&!moraMounted()&&!h?.game&&!highRead()&&!h?.film&&solarGround()&&
    solarSafe()&&!P.tired&&P.stam>=4&&!P.tumble&&!trip.road?.held&&!trip.road?.queued&&!trip.swoop&&
    !trip.classRun&&!trip.noon&&!inSupper()&&!P.fade&&P.y<moraSky+3&&P.y>=waterAt(P.x,P.z)-.02&&Math.hypot(P.x,P.z)<moraBorder-1;
}
function moraLaunch(){
 if(!canCallMora())return false;
 const floor=P.state==='ground';
 if(rayHit(P.x,P.y+1.3,P.z,0,1,0,10)<10||
    nearSurface(P.x,P.y+1.881,P.z,.842)||enclosedByHome(P.x,P.y,P.z)){
    onHigh('shelter',supper);return false;
 }
 const r={tick:0,beat:-1,turn:0,port:-1,leg:0,tilt:0,warn:0,low:0};
 solarClear();
 const origin=moraPorts().find(w=>w.id===trip.focus);
 if(origin&&distanceTo(P,origin)<=11)trip.focus=moraPort().id;
 trip.high={...highNew(),roam:r};
 if(floor)P.yaw=IN.cam;
 else P.vy=clamp(P.vy,-6,13);
 if(floor)P.vy=2.749;
 P.state='air';P.on=null;P.airT=.23;P.jumped=true;
 P.coy=P.jbuf=P.flare=P.dive=P.bank=P.tumble=0;
 IN.jump=IN.drop=IN.grab=IN.use=IN.cast=IN.roll=IN.wing=0;
 onHigh('come',supper,r);
 return true;
}
function moraLetGo(r,w){
 if(r.nacre)solarCancel();
 const glide=!w&&P.stam>0&&!P.tired;
 highClear();
 IN.jump=IN.grab=IN.drop=0;
 P.jbuf=P.coy=P.dive=P.bank=P.flare=0;
 P.airT=.321;P.jumped=true;
 if(glide){setState('glide');P.vy=Math.max(P.vy,2.14);}
 if(w){
    P.vx=P.vz=0;P.vy=-1.46;
    trip.focus=w.id;
 }
 onHigh(w?'perch':'let-fly',w||supper,r);
}
function moraPort(){
 const pin=moraMarked();
 if(pin)return pin;
 const list=moraPorts();
 const pick=list.findIndex(w=>w.id===trip.focus);
 if(pick>=0&&(freeMora()||distanceTo(P,list[pick])>11))return list[pick];
 return distanceTo(P,highPost)<37?noonDial:highPost;
}
function moraGuideTo(r,w){
 const watch=w&&w===moraMarked();
 const index=watch?moraPencil:moraPorts().indexOf(w);
 if(index<0)return;
 // Only a flight with open sky may climb on the guide. A deck
 // overhead is a real ceiling. Bank out from under it first.
 if(rayHit(P.x,P.y+1.183,P.z,0,1,0,198-P.y)<197-P.y){
    r.warn=218;onHigh('shelter',supper,r);
    return;
 }
 delete r.pearl;
 r.port=index;r.leg=1;r.warn=0;
 if(watch)r.watch={x:w.x,z:w.z};
 else{trip.focus=w.id;delete r.watch;}
 onHigh(watch?'watch':'offer',w,r);
}
function moraSteer(r){
 if(r.nacre)solarCancel();
 r.leg=0;r.port=-1;r.warn=0;delete r.watch;delete r.nacre;
}
function moraHelm(r,x,y){
 const v=clamp(x,-1,1),h=clamp(y,-1,1);
 const a=moraBorder-Math.hypot(P.x,P.z);
 const edge=ss(36,5,a);
 const auto=angDiff(Math.atan2(P.x,P.z),P.yaw);
 const turn=lerp(-v,clamp(2*auto,-1,1),edge);
 r.turn=damp(r.turn,-turn*11.93,4.73,STEP);
 P.yaw-=r.turn*STEP*.169;
 const up=nightLift(r),burst=r.beat<0?0:ss(186,47,r.tick-r.beat);
 const begin=ss(24,183,r.tick);
 const dive=ss(-.06,-1,h);
 const speed=15.617+burst*8.713+5.37*up+12.06*dive+5.612*(IN.sprint?1:0);
 const pearl=moraPearl(r);
 const pace=begin*(speed+pearl*14.481)*(1-.28*edge);
 const dx=-Math.sin(P.yaw),dz=-Math.cos(P.yaw);
 const wind=airAt(P.x,P.y+.91,P.z,P.air);
 const wx=clamp(wind.x,-21,21)*.213*begin,wz=clamp(wind.z,-21,21)*.213*begin;
 const climb=(h*(h>0?16.854:21.314)-.671+up*7.101)*begin;
 const lift=lerp(15.11,climb+pearl*9.724,begin)+clamp(wind.y,-7,16)*.513*begin;
 return {vx:dx*pace+wx,vz:dz*pace+wz,vy:lift};
}

// Every letter has an open column above its stamp. Climb above the
// belfries, cross on the wind, then fold the wings on the way down.
// Steering or a second press always returns the reins.
function moraRoute(r){
 if(moraWatching(r))return moraSurvey(r);
 const goal=moraPorts()[r.port];
 const at=moraBerth(goal);
 const dx=at.x-P.x,dz=at.z-P.z,d=Math.hypot(dx,dz),h=P.y-at.y;
 // During the descent turn toward the next sight on the ground.
 const face=goal===noonDial?goal:goal===supper?supperDoor:highDesk(goal);
 const inward=Math.atan2(at.x-face.x,at.z-face.z);
 const arc=angDiff(d>2?Math.atan2(-dx,-dz):inward,P.yaw);
 const turn=r.leg===3?clamp(arc*2.136,-1.251,1.251):d>2?clamp(arc*3.651,-1.832,1.832):0;
 r.turn=damp(r.turn,-turn/.169,6,STEP);
 P.yaw-=r.turn*STEP*.169;
 if(r.leg===1&&P.y>=moraSky-4.68&&P.vy>-.5)r.leg=2;
 if(r.leg===2&&d<1.12&&P.speed<2.1)r.leg=3;
 if(r.leg===3&&h<.414&&h>-.2&&d<1.16){moraLetGo(r,goal);return;}
 const speed=r.leg===1?0:Math.min(31.83,d*1.827);
 const ux=dx/Math.max(.01,d),uz=dz/Math.max(.01,d);
 const vy=r.leg===3?-clamp(h*1.137,1.71,22.63):clamp((moraSky-P.y)*1.74,-6,24.44);
 return {vx:ux*speed,vz:uz*speed,vy};
}
function moraClipped(x,y,z){
 return nearSurface(x,y+P.r,z,P.r*.75)||nearSurface(x,y+1.193,z,.258)||
    y<groundAt(x,z)-.03||y<waterAt(x,z)-.02;
}
function moraGlide(r,target){
 let {vx,vy,vz}=target;
 let height=vy;
 const d=Math.hypot(vx,vz),near=r.leg===3;
 const floor=(x,z,high)=>Math.max(quireFloor(x,z,high),waterAt(x,z));
 const ground=floor(P.x,P.z,P.y+.775);
 r.low=ss(11,3,P.y-ground);
 if(!r.leg){
    // The tips read the ridge ahead. The body remains subject to the
    // ordinary collision solver, including ceilings and the sky decks.
    for(const ahead of [0,.157,.312,.524,.758,1.084]){
       const x=P.x+vx*ahead,z=P.z+vz*ahead;
       const clearance=5.914+Math.min(3,d*.097)-3.72*ss(-4,-19,vy);
       const drop=floor(x,z,P.y+ahead*26+1.61)+clearance-P.y;
       height=Math.max(height,clamp(drop/(.238+ahead*.61),-24.02,24.55));
    }
    // Flare before a wall. Preserve tangential motion, including
    // the ability to steer out from under a floating island.
    const reach=5.24+d*.109;
    if(nearSurface(P.x,P.y+1.054,P.z,reach)){
       const {nx,ny,nz,d:gap}=NEAR;
       const toward=Math.min(0,vx*nx+height*ny+vz*nz);
       const ease=ss(reach,1.41,gap);
       const nudge=ease*(8.42-toward);
       vx+=nx*nudge;vz+=nz*nudge;height+=ny*nudge;
       if(Math.abs(ny)<.5)height=Math.max(height,ease*14.9);
    }
 }
 const follow=near?9.3:r.leg?6.26:4.867;
 P.vx=damp(P.vx,vx,follow,STEP);P.vz=damp(P.vz,vz,follow,STEP);
 P.vy=damp(P.vy,Math.min(height,(moraSky+2-P.y)*1.61),near?9.999:5.713,STEP);
 const x=P.x,y=P.y,z=P.z;
 P.x+=P.vx*STEP;P.y+=P.vy*STEP;P.z+=P.vz*STEP;
 const radius=Math.hypot(P.x,P.z);
 if(radius>moraBorder){
    const along=(P.x*P.vx+P.z*P.vz)/radius;
    P.vx-=along*P.x/radius;P.vz-=along*P.z/radius;
    P.x*=moraBorder/radius;P.z*=moraBorder/radius;
 }
 const moveX=P.x,moveY=P.y,moveZ=P.z;
 bodyPush();
 // Two adjoining folds can hold a wing in the angle between them.
 // Use the actual displacement of the slide solver as the normal.
 // Reflect only the blocked part, so a grazing pass stays a glide.
 if(!r.leg){
    const dx=P.x-moveX,dy=P.y-moveY,dz=P.z-moveZ;
    const slide=Math.hypot(dx,dy,dz);
    if(slide>.0003){
       const into=Math.min(0,(dx*P.vx+dy*P.vy+dz*P.vz)/slide);
       const bounce=(Math.min(9.34,slide*138)-into)/slide;
       P.vx+=bounce*dx;P.vy+=bounce*dy;P.vz+=bounce*dz;
    }
 }
 // The walls under Vellum Falls can slide the seat across the lip.
 // Check the position produced by collision response as well as lift.
 if(P.y<waterAt(P.x,P.z)){
    P.x=x;P.z=z;
    // Under an overhang the bank must also shed horizontal speed.
    // Bounce toward the dry side so the ceiling cannot trap the rider.
    P.vx*=-.86;P.vz*=-.86;
    if(rayHit(x,y+1.17,z,0,1,0,4)<4)P.vy=-7.35;
    else P.vy=Math.max(9.3,P.vy);
    P.y=y+P.vy*STEP;
    bodyPush();
 }
 const stuck=moraClipped(P.x,P.y,P.z);
 if(stuck&&!r.leg&&P.y>y&&!moraClipped(P.x,y,P.z)){
    // At the Dog-Ear the head can reach a one-way deck from below.
    // Keep the valid horizontal part of the step, then dip the head.
    // Reversing all three axes here can pin the saddle under the lip.
    P.y=y;P.vy=-Math.max(5.67,Math.min(14,(moveY-y)*85));
 }else if(stuck){
    // Back off from the contact. Zeroing the velocity can leave the
    // rider pressing the same seam every frame under a low ceiling.
    P.vx=clamp((x-P.x)*78,-16,16);
    P.vz=clamp((z-P.z)*78,-16,16);
    P.vy=clamp((y-P.y)*78,-12,12);
    P.x=x;P.y=y;P.z=z;
 }
 if(r.leg&&(stuck||FEET.wall||r.leg===1&&P.vy===0&&y>=P.y||r.leg===3&&P.y-y>0&&P.y>moraBerth(moraPorts()[r.port]).y+1)){
    moraSteer(r);r.warn=211;
    onHigh('shelter',supper,r);
 }
 P.speed=Math.hypot(P.vx,P.vz);
 P.airT+=STEP;
 r.tilt=damp(r.tilt,Math.atan2(P.vy,Math.max(11.11,P.speed)),4.3,STEP);
}
function moraRoam(h){
 const r=h.roam;
 const steer=Math.hypot(IN.x,IN.y)>.27,go=!!IN.grab,lift=!!IN.jump,leave=!!IN.drop;
 const draw=!!(IN.sunbow||IN.sunTap);
 IN.jump=IN.grab=IN.drop=IN.use=IN.cast=IN.roll=IN.fan=IN.slash=IN.wing=IN.gust=IN.sunTap=0;
 if(P.fade||!supperOpen()||P.state!=='air'){highClear();return;}
 if(leave){moraLetGo(r);return;}
 if(r.warn>0)r.warn--;
 r.tick++;
 if(r.pearl&&r.tick-r.beat>=238)delete r.pearl;
 if(r.nacre&&nacreOpen()&&moraOnCourse(r)){
    nacreStep(r,r.nacre,go,lift,draw);
    return;
 }
 if(r.leg&&(go||steer||lift))moraSteer(r);
 else if(r.leg&&!moraOnCourse(r)){
    // Map and journal choices also apply to a crossing in progress.
    const goal=moraMarked()||moraPorts().find(w=>w.id===trip.focus);
    moraSteer(r);
    if(goal)moraGuideTo(r,goal);
 }else if(!r.leg&&go&&!moraOutOfReach())moraGuideTo(r,moraPort());
 if(lift&&(r.beat<0||r.tick-r.beat>=131)){
    r.beat=r.tick;
    if(moraPlunge(r)){r.pearl=true;onHigh('pearl',nacreSite,r);}
    else{delete r.pearl;onHigh('upstroke',supper,r);}
 }
 const v=r.leg?moraRoute(r):moraHelm(r,IN.x,IN.y);
 if(v)moraGlide(r,v);
}
