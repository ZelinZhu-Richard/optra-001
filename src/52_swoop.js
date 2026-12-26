/* The swallow's trick. Falling under an open, deliberately diving wing
   winds the two paper tips. Let go close to land to use that stored drop.
   The island simulation owns the release. No render-frame cloth, camera
   state or wall clock enters a jump or a record. */
const swoopTicks=132,swoopLow=2.42,swoopTop=6.4,swoopDrop=2.26;
let onSwoop=()=>{};
function readSwoopBook(b){
 const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(999999,n):0;
 const total=count(b?.total);
 return {total,best:Math.min(total,count(b?.best)),gold:Math.min(total,count(b?.gold))};
}
function readSwoop(q,b){
 if(!q||!Number.isSafeInteger(q.tick)||q.tick<0||q.tick>swoopTicks||
    !Number.isSafeInteger(q.chain)||q.chain<0||q.chain>(b?.best||0)||
    !Number.isFinite(q.fall)||q.fall<0||q.fall>12||
    !Number.isFinite(q.power)||q.power<0||q.power>1)return null;
 const active=q.tick<swoopTicks;
 if(active&&(!q.chain||q.fall))return null;
 return {tick:q.tick,chain:q.chain,fall:q.fall,power:q.power,low:q.low===true,
    armed:false,depth:99};
}
function canSwoop(){
 return P.state==='glide'&&(canUseGifts()||trip.kind==='postcard'&&trip.swallow)&&!passage&&!airborneShoal&&!isHeronZone()&&
    !P.carry&&P.stun<=0&&P.burning<=0&&!P.fade&&!P.tired;
}
function swoopHeight(){
 const ground=groundAt(P.x,P.z),h=P.y-ground;
 if(h<-.04||h>12||waterAt(P.x,P.z)>ground+.02)return Infinity;
 // The centre of the wing can clear a lip before its trailing edge.
 // A bank still under the paper counts, but never water or a sheer drop.
 if(slopeAt(P.x,P.z)<.65){
    const v=Math.hypot(P.vx,P.vz);
    if(v<.42)return Infinity;
    const x=P.x-.89*P.vx/v,z=P.z-.89*P.vz/v,y=groundAt(x,z);
    if(slopeAt(x,z)<.65||Math.abs(y-ground)>1.17||waterAt(x,z)>y+.02)return Infinity;
 }
 return Math.max(0,h);
}
function swoopReady(q,h,air){
 return q.fall>=swoopDrop&&P.dive>=.57&&P.vy<-1.63&&P.stam>=7&&
    Math.hypot(P.vx-air.x,P.vz-air.z)>=5.11&&h<=swoopTop;
}
// The light on the tips must describe where this step ended. At a
// terrace edge, even one stale step could announce an impossible catch.
function aimSwoop(air){
 const q=trip.swoop;
 q.depth=q.fall>.52?swoopHeight():Infinity;
 q.armed=swoopReady(q,q.depth,air);
}
function swoopHands(dt,air){
 if(!canSwoop()){trip.swoop=null;return;}
 let q=trip.swoop;
 const blocked=P.feathered||hasEmbers()||trip.thermal>.18||rollPose()>0||
    trip.tailwind>.06||trip.beat>0||trip.reflection>0||P.jbuf>0||IN.drop;
 if(blocked){
    if(q){q.armed=false;q.tick=swoopTicks;q.fall=0;q.depth=Infinity;}
    return;
 }
 if(IN.sprint){
    q=trip.swoop??={tick:swoopTicks,chain:0,fall:0,power:0,low:false,armed:false,depth:Infinity};
    // A second dive cuts the arc short. Only actual descent winds the
    // tips again. The boost latch cannot turn into a dive when heat ends.
    q.tick=swoopTicks;
    if(P.dive>.38)q.fall=clamp(q.fall-P.vy*dt,0,12);
    return;
 }
 if(!q||!q.fall)return;
 const h=swoopHeight(),go=swoopReady(q,h,air),drop=q.fall;
 q.armed=false;q.fall=0;q.depth=Infinity;
 if(!go)return;
 const speed=Math.hypot(P.vx-air.x,P.vz-air.z);
 const clean=1-ss(swoopLow,swoopTop,h),energy=ss(swoopDrop,10.23,drop);
 q.tick=0;q.low=h<=swoopLow;
 q.power=sat(.45*clean+.32*energy+.23*ss(6.21,15.3,speed));
 q.chain=Math.min(999999,q.chain+1);
 const log=journal.swoops,old=log.best;
 log.total=Math.min(999999,log.total+1);
 if(q.low)log.gold=Math.min(999999,log.gold+1);
 log.best=Math.max(log.best,q.chain);
 spend(q.low?1.87:3.12);
 P.dive=0;
 const boost=1.73+2.56*q.power;
 P.vx+=(P.vx-air.x)/speed*boost;P.vz+=(P.vz-air.z)/speed*boost;
 const ground=P.y-h;
 trip.brush={x:P.x,y:ground,z:P.z,t:clock,low:q.low,power:q.power,yaw:P.yaw};
 onSwoop(q,old,h);
}
function swoopArc(p,q){
 if(!q||q.tick>=swoopTicks)return;
 // Begin lifting on the release tick, including on a last-second catch.
 // Keep stronger rising air intact. Normal drag and collisions still apply.
 const t=q.tick++/swoopTicks;
 const speed=8.63+7.61*q.power+(q.low?1.63:0);
 const lift=speed*(.37+.63*ss(0,.2,t))*(1-ss(.23,1,t));
 p.vy=Math.max(p.vy,lift);
}
function swoopPose(){
 const q=trip.swoop;
 return !q||q.tick>=swoopTicks?0:ss(0,24,q.tick)*(1-ss(43,swoopTicks,q.tick));
}
