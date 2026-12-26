/* Ravel's last lesson. The wing rolls about its suspension point while
   the courier body continues through the normal terrain solver. The
   impulse is horizontal and independent of the lift calculation. */
const turnTicks=74,turnWait=208,turnCost=6;
function knowsRoll(){
 return canUseGifts()&&!!journal.ray?.wins&&!passage&&!airborneShoal&&!isHeronZone();
}
function canBarrel(){
 return P.state==='glide'&&knowsRoll()&&!onSilkLine()&&!P.carry&&!P.fade&&P.burning<=0&&P.stun<=0;
}
const rollReady=()=>!trip.barrel&&P.stam>=turnCost+2&&!P.tired;
const rollPose=()=>{
 const b=trip.barrel;
 return b&&b.tick<turnTicks&&P.state==='glide'?b.tick/turnTicks:0;
};
const rollSwell=()=>Math.sin(Math.PI*rollPose());
function readBarrel(v){
 if(!Number.isInteger(v?.tick)||v.tick<0||v.tick>=turnWait||!Number.isFinite(v.yaw)||Math.abs(v.yaw)>Math.PI+1e-7||
    (v.side!==1&&v.side!==-1))return null;
 return {tick:v.tick,yaw:v.yaw,side:v.side};
}
function barrelHands(){
 const pressed=IN.roll;IN.roll=0;
 const b=trip.barrel;
 if(b){
    if(b.tick<turnTicks&&!canBarrel())b.tick=turnTicks;
    if(++b.tick>=turnWait)trip.barrel=null;
 }
 if(!pressed||!canBarrel()||!rollReady()||IN.drop||IN.jump||P.jbuf>0)return;
 const s=Math.sin(IN.cam),c=Math.cos(IN.cam),{x,y}=IN;
 const aim=Math.hypot(x,y)>.15;
 const yaw=aim?Math.atan2(s*y-c*x,c*y+s*x):Math.atan2(s,c);
 const side=x<-.07?-1:1;
 trip.barrel={tick:0,yaw,side};
 spend(turnCost);
 onGift('barrel');
}
function barrelPush(p,b,dt){
 if(!b||b.tick>=turnTicks)return;
 // A half-sine acceleration envelope, sampled at the middle of each tick.
 // Preserve faster dives and the momentum of a well-timed kite release.
 const a=Math.PI*(b.tick+.5)/turnTicks;
 const u=-Math.sin(b.yaw),v=-Math.cos(b.yaw);
 const room=Math.max(0,27.6-(u*p.vx+v*p.vz));
 const add=Math.min(room,dt*40.8*Math.sin(a));
 p.vx+=add*u;p.vz+=add*v;
}
