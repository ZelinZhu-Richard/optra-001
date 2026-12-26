/* A reflection in still or moving water makes a second letter.
   The closer the paper is to the surface, the larger the rebound.
   The skill never fires automatically. The normal skiff still catches
   a courier who simply lets the glider settle. */
const mirrorLift=1.065,mirrorRest=2.43;
let onMirror=()=>{};
const knowsSkip=()=>!passage&&tideOpen()&&ringing('glass');
function mirrorHeight(){
 if(!knowsSkip()||P.state!=='glide'||P.stun>0||P.fade>0||P.burning>0||trip.mirrorWait>0||
    P.vy>2.42||P.stam<=10||P.carry||P.on)return Infinity;
 const level=waterAt(P.x,P.z);
 const h=P.y-(level===0?seaLevel(P.x,P.z):level);
 if(h>6.28||h<-.37||level-groundAt(P.x,P.z)<.48)return Infinity;
 return Math.max(0,h);
}
const canSkip=()=>mirrorHeight()<Infinity;
function clearMirror(){
 trip.mirrorWait=trip.reflection=0;trip.skimming=false;trip.wake=null;
}
function mirrorStep(dt){
 if(trip.mirrorWait>0)trip.mirrorWait=Math.max(0,trip.mirrorWait-dt);
 if(trip.reflection>0)trip.reflection=P.state==='glide'?Math.max(0,trip.reflection-dt):0;
 if(trip.wake&&(clock-trip.wake.t>2.45||clock<trip.wake.t))trip.wake=null;
 if(!IN.use||IN.jump||IN.drop)return;
 const h=mirrorHeight();if(!Number.isFinite(h))return;
 const perfect=h<=1.86,level=waterAt(P.x,P.z);
 const x=P.x,y=level===0?seaLevel(x,P.z):level,z=P.z;
 trip.wake={x,y,z,t:clock,perfect};
 trip.reflection=mirrorLift;trip.mirrorWait=mirrorRest;trip.skimming=perfect;
 const boost=perfect?11.146:7.319;
 P.vy=perfect?15.33:11.83;
 P.vx-=Math.sin(IN.cam)*boost;P.vz-=Math.cos(IN.cam)*boost;
 P.wet=Math.max(0,P.wet-(perfect?.48:.16));
 P.dive=0;IN.use=0;
 spend(perfect?3:9);
 puff(x,y+.095,z,perfect?26:14,'drop');
 sfx('breach');onMirror(trip.wake);
}
function catchReflection(air){
 if(trip.reflection<=0||!knowsSkip())return;
 const k=ss(.05,mirrorLift*.75,trip.reflection),strength=trip.skimming?19.43:12.87;
 const support=Math.max(0,k*strength-air.y);
 air.y+=support;air.lift+=support;
 const across=(trip.skimming?8.25:5.18)*k;
 air.x-=Math.sin(IN.cam)*across;air.z-=Math.cos(IN.cam)*across;
}
