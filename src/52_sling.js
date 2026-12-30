/* The red thread. One cast from the cold grate to the first post.
   The opening owns the invitation. The island owns the entire swing,
   including its time, weather, footprint and any decision to let go. */
const slingSpan=384,slingStrike=249,slingEarly=151,slingSilver=212,slingLate=259;
let onSling=()=>{};
function slingBeach(x,z){
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z-187)<1.626;
}
function slingReady(){
 return !!(journal.wick?.fall&&!journal.duels.kite&&canUseGifts()&&
    STAT.t<40&&!STAT.struck&&!STAT.glide&&!STAT.done&&!STAT.found.length&&!STAT.falls&&
    P.state==='ground'&&!P.on&&!P.carry&&!P.tired&&!P.fade&&!P.burning&&!P.match&&P.tumble<=0&&
    P.stun<=0&&P.stam>8&&slingBeach(P.x,P.z)&&readyGrate()?.site===GRATE&&
    !islandFlight()&&!trip.noon&&!trip.high?.game&&!trip.road?.held&&!trip.firefly&&
    !trip.cut&&!trip.wing&&!passage&&!islandCompany&&!wildEngaged()&&!moraMounted()&&
    !onSilkLine()&&!lineRide.mask&&!caravan.call&&!caravan.rider&&!paperBird.borrowed&&
    !airborneShoal&&!thought.active&&['lamp','none','court0'].includes(trip.focus));
}
function slingStart(dive=false){
 if(!slingReady()||dive===true&&Math.hypot(P.x,P.z-187)>1e-6)return false;
 const q=trip.sling={x:P.x,y:P.y,z:P.z,tick:0,roll:0};
 if(dive===true){
    q.dive=1;
    slingBody(q);
 }
 lineHands();
 IN.mora=0;
 onSling('draw',q);
 return true;
}
function slingGrade(q){
 return !q.roll?0:q.roll>=slingSilver&&q.roll<=slingStrike+3?2:1;
}
function slingWindow(n){
 if(n<slingEarly||n>slingLate)return 0;
 return n>=slingSilver&&n<=slingStrike+3?2:1;
}
function slingSomersault(q,n=q.tick){
 if(!q.roll)return 0;
 // An early roll has a longer rise. Even the earliest one crests
 // as the barb crosses the courier's path.
 const top=Math.max(slingStrike,q.roll+28);
 return .5*(ss(q.roll,top,n)+ss(top,top+57,n));
}
const slingLift=1.839;
function slingPlace(q,n=q.tick){
 const post=guardiansHome[0];
 const x=post.x-1.684,z=post.z+1.684;
 const aim=ss(13,365,n);
 const u=ss(17,369,n),arc=Math.sin(Math.PI*u);
 const grade=slingGrade(q),hit=grade?0:ss(slingStrike+10,287,n)*ss(348,295,n);
 const dodge=Math.sin(Math.PI*slingSomersault(q,n))*ss(369,344,n);
 const reach=1.633*arc-.847*hit+dodge*.37;
 let px=lerp(q.x,x,aim)+reach,pz=lerp(q.z,z,aim)+reach;
 let y=lerp(q.y,groundAt(x,z),u)+arc*5.424+(grade===2?2.173:1.843)*dodge-1.281*hit;
 if(q.dive===1&&n<204){
    // Arrive at the speed of the incoming glider. The red thread
    // pulls us round the post, then hands back the original roll.
    const v=n/204,arc=Math.sin(Math.PI*v)**2;
    px+=1.463*arc;
    pz-=15.75*n*STEP*(1-v)**2*(1+2.322*v);
    y+=slingLift*(1-ss(0,204,n))-2.629*n*STEP*(1-v)**2+5.208*arc;
 }
 return {x:px,y:Math.max(groundAt(px,pz),y),z:pz,yaw:Math.atan2(px-post.x,pz-post.z)};
}
function slingBody(q){
 const a=slingPlace(q,q.tick-1),b=slingPlace(q);
 Object.assign(P,{px:a.x,py:a.y,pz:a.z,x:b.x,y:b.y,z:b.z,yaw:b.yaw,
    vx:(b.x-a.x)/STEP,vy:(b.y-a.y)/STEP,vz:(b.z-a.z)/STEP,state:'air',
    dive:0,bank:0,flare:0,airT:q.tick*STEP,cool:.14,coy:0,push:0,jumped:1,jbuf:0});
 P.speed=Math.hypot(P.vx,P.vz);
}
function slingRelease(){
 trip.sling=null;
 if(P.y-groundAt(P.x,P.z)>1.16){setState('glide');P.vy=Math.max(-9,P.vy);}
 else if(P.state!=='ground')P.vy=clamp(P.vy,-3,3);
}
function slingBeat(q,roll,emit){
 const n=++q.tick;
 if(n===slingEarly)emit('cue',q);
 if(n===slingSilver&&!q.roll)emit('silver',q);
 if(roll&&!q.roll&&slingWindow(n)){q.roll=n;emit('roll',q);}
 if(n===slingLate+1)emit(q.roll?'through':'shield',q);
 if(n===slingSpan-19)emit('wing',q);
 return n;
}
function slingStep(q){
 const roll=IN.jump,release=IN.drop;
 lineHands();IN.mora=0;
 if(release){
    slingRelease();onSling('release',q);return;
 }
 const n=slingBeat(q,roll,onSling);
 slingBody(q);
 if(n===slingSpan){
    trip.sling=null;
    setState('ground');P.airT=P.cool=P.speed=P.vx=P.vy=P.vz=P.jumped=0;
    P.safeT=0;
 }
}
function slingCopy(r,p,book){
 if(!r||!book.wick?.fall||book.duels?.kite||!p.free||p.state!=='air'||p.stam<=0||
    !slingBeach(r.x,r.z)||!Number.isFinite(r.y)||Math.abs(groundAt(r.x,r.z)-r.y)>.132||
    !Number.isInteger(r.tick)||r.tick<(r.dive===1?0:1)||r.tick>=slingSpan||!Number.isInteger(r.roll)||
    r.roll!==0&&(!slingWindow(r.roll)||r.roll>r.tick))return {};
 if(r.dive!==undefined&&(r.dive!==1||Math.hypot(r.x,r.z-187)>1e-6||Math.abs(r.y-groundAt(0,187))>1e-6))return {};
 const {x,y,z,tick,roll}=r,q={x,y,z,tick,roll};
 if(r.dive===1)q.dive=1;
 return distanceTo(p,slingPlace(q))<=1e-5?{sling:q}:{};
}
function slingRestore(s){
 if(!canUseGifts()||trip.star||trip.noon||P.on||P.carry||s.flight.silk||airborneShoal||
    passage||caravan.call||caravan.rider||trip.firefly||moraMounted()||trip.cut||STAT.done)return;
 const {sling}=slingCopy(s.flight.sling,s.P,journal);
 if(!sling)return;
 clearSilk();trip.sling=sling;
 slingBody(sling);airAt(P.x,P.y+1.4,P.z,P.air);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
}
