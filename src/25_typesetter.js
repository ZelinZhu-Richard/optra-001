/* The Typesetter. Six engaged pawls, like the six dies on the front
   of the page. During an encounter the little stabilisers hold Minnow
   in a cylindrical orbit so the pilot can look at the press and steer
   sideways or vertically at the same time. Angles are in radians.
   One timing model drives the red ink, the arms and the actual hit. */
const BATH_HAIL={x:4,y:-95,z:-19};
const pressPeriod=[466,405,342];
const pressWindup=[198,178,156];
const SETTER_ARMS=8;
const SETTER_LIVES=5;
const typeNames=['Chop','Rule','Postmark','Backwash'];
const lockRow=i=>i===0?0:i<=2?1:2;
const socketOrder=[3,0,5,6,2,4];
const pressRadius=7.37;
const pressUp=NAUTILUS_HOME.y;
const bodyRise=(t,phase)=>.62*Math.sin(t*.00732+phase);
const pressActive=b=>b.t>=b.freeze;
function printPin(b,index=b.pin,out={}){
 const center=NAUTILUS_HOME,angle=b.face;
 const i=socketOrder[index]??0;
 const wheel=TAU*i/6+b.spin;
 const x=Math.cos(wheel)*pressRadius;
 const y=Math.sin(wheel)*pressRadius;
 const z=5.36+Math.sin(wheel*3.613+b.t*.014)*.264;
 out.x=center.x+x*Math.cos(angle)+z*Math.sin(angle);
 out.y=center.y+bodyRise(b.t,b.phase)+y;
 out.z=center.z-x*Math.sin(angle)+z*Math.cos(angle);
 return out;
}
function readyTypesetter(q){
 return q.awake&&q.flags===7&&!q.tow&&!q.run&&!q.shell&&distanceTo(q.p,BATH_HAIL)<=15.1;
}
function firstStamp(q){
 const phase=(q.seed*17%37)*.123;
 return {t:0,phase,pin:0,face:0,spin:.236*Math.sin(phase),angle:0,r:21,h:1.7,dr:0,dy:0,da:0,
    lives:SETTER_LIVES,hurt:0,parries:0,dodges:0,stamp:null,next:121,attacks:0,bump:0,
    shine:0,freeze:55,rope:null,held:0,edge:0,damage:0,throttle:0,assist:q.guided};
}
function enterTypesetter(d){
 const {q}=d;
 if(!readyTypesetter(q))return false;
 const b=q.shell=firstStamp(q);
 q.p=minnowBody({x:NAUTILUS_HOME.x,y:pressUp+b.h,z:NAUTILUS_HOME.z+b.r});
 q.last=q.tick-260;q.pulse=null;
 muteEcho(d.sound);pointBelow(d,'shell');
 deepSignal(d,'press',{again:q.clear});return true;
}
function departTypesetter(d,how='release'){
 const {q}=d,b=q.shell;
 if(!b)return;
 const clear=how==='freed',first=!q.clear;
 q.shell=null;
 if(clear){
    q.clear=true;q.wins++;
    if(!b.damage)q.unmarked=true;
    if(!q.record||b.t<q.record)q.record=b.t;
 }
 q.p=minnowBody(BATH_HAIL);
 q.pulse=null;q.last=q.tick-260;muteEcho(d.sound);
 pointBelow(d,clear?aheadBelow(q):'shell');
 deepSignal(d,how,{first,elapsed:b.t,damage:b.damage,pin:b.pin,parries:b.parries,dodges:b.dodges});
}
function letGoInk(d){
 const b=d.q.shell;
 if(b?.rope){
    b.rope=null;deepSignal(d,'loose');
 }
}
function pressLatch(d,auto=false){
 const {q}=d,b=q.shell;
 if(!b||!pressActive(b))return;
 if(b.rope){
    if(!auto)letGoInk(d);
    return;
 }
 if(!b.shine){
    if(!auto){
       b.held=b.t+87;
       deepSignal(d,'needSound');
    }
    return;
 }
 const length=distanceTo(printPin(b),q.p);
 if(length>23.7){
    if(!auto)deepSignal(d,'closer');
    return;
 }
 b.held=0;b.rope={at:b.t,length:clamp(length+.32,7.6,18.62),strain:0,load:0};
 deepSignal(d,'grip',{index:b.pin});
}
function joltPress(d,b){
 const {q}=d;
 b.rope=null;b.held=0;b.pin++;b.shine=0;
 if(b.pin===6){departTypesetter(d,'freed');return;}
 const shift=lockRow(b.pin)>lockRow(b.pin-1);
 if(shift)b.lives=Math.min(SETTER_LIVES,b.lives+1);
 b.freeze=b.t+(shift?309:143);
 b.next=b.freeze+(shift?34:86);b.stamp=null;b.bump=b.t;
 q.last=q.tick-276;muteEcho(d.sound);q.pulse=null;
 deepSignal(d,'unlock',{index:b.pin,shift});
}
function pressInstrument(d,b){
 const {p}=d.q,target=printPin(b,b.pin,d.study||(d.study={}));
 const k=distanceTo(target,p);
 if(!b.rope){
    if(d.sound.frame>=0&&pressActive(b)&&newSignal(d,target,32,.0064)){
       if(!b.shine)deepSignal(d,'opened',{index:b.pin});
       b.shine=b.t+416;
    }
    if(b.shine&&b.t>b.shine)b.shine=0;
    if(b.held>=b.t)pressLatch(d,true);
    if(!b.rope)return;
 }
 const line=b.rope;
 // The driven reel takes up the slack. Only forces directed out from the
 // jammed tooth count towards freeing it. A burst adds a short impulse.
 const resistance=lockRow(b.pin);
 line.length=Math.max(6.092,line.length-.028);
 const stretch=Math.max(0,k-line.length);
 const rate=clamp((p.vx*(p.x-target.x)+p.vy*(p.y-target.y)+p.vz*(p.z-target.z))/Math.max(.01,k),-16,22);
 const thrust=Math.max(0,-b.throttle);
 const traction=sat(stretch/3.47)*sat(.038*rate+thrust+Math.abs(b.da)*.39+Math.abs(b.dy)*.026+(p.dash?.93:0));
 line.load=damp(line.load,traction,11.1,DIVE_DT);
 b.dr-=Math.min(6.5,stretch*1.12)*DIVE_DT;
 line.strain=sat(line.strain+(line.load*(p.dash?1.54:1)-.036)/((b.assist?235:362)+(b.assist?41:72)*resistance));
 if(line.strain>=1)joltPress(d,b);
}
function orbitMinnow(d,h,b){
 const {p}=d.q;
 const steer=clamp(h.turn||0,-1,1),rise=clamp(h.rise||0,-1,1),drive=b.throttle=clamp(h.drive||0,-1,1);
 if(h.dash)wakeJet(d);
 if(p.rest)p.rest--;
 if(p.dash)p.dash--;
 p.shake=Math.max(0,p.shake-.024);
 const jet=p.dash?ss(0,32,p.dash):0;
 const speed=1+jet*.86;
 const sway=(.073+.02*lockRow(b.pin))*Math.sin(b.phase+b.t*.00381);
 b.da=damp(b.da,steer*14.76*speed/b.r+sway,10.7,DIVE_DT);
 b.dr=damp(b.dr,-drive*10.29*speed-(jet&&!steer&&!rise&&!drive?13*jet:0),9.1,DIVE_DT);
 b.dy=damp(b.dy,rise*11.692*speed+.196*Math.sin(b.t*.024),11.3,DIVE_DT);
 b.angle=angDiff(b.angle+b.da*DIVE_DT,0);
 b.r=clamp(b.r+b.dr*DIVE_DT,14.36,25.871);
 b.h=clamp(b.h+b.dy*DIVE_DT,-9.91,11.282);
 b.face=angDiff(b.face+angDiff(b.angle,b.face)*.031,0);
 const speedRing=[.203,-.277,.357][lockRow(b.pin)];
 b.spin=(b.spin+DIVE_DT*(speedRing*(b.rope?.16:1)+(b.t<b.freeze?1.65:0)))%TAU;
 const x=NAUTILUS_HOME.x+Math.sin(b.angle)*b.r,y=pressUp+b.h,z=NAUTILUS_HOME.z+Math.cos(b.angle)*b.r;
 p.vx=(x-p.x)*120;p.vy=(y-p.y)*120;p.vz=(z-p.z)*120;
 p.x=x;p.y=y;p.z=z;p.depth=y;
 p.turn=damp(p.turn,steer*2,7.4,DIVE_DT);
 p.yaw=angDiff(-b.angle+.154*steer,0);
 p.pitch=damp(p.pitch,-b.h*.024+b.dy*.023,5.2,DIVE_DT);
 p.bank=damp(p.bank,steer*-.36,8.4,DIVE_DT);
 const rate=Math.hypot(p.vx,p.vy,p.vz);
 p.jets=damp(p.jets,sat(.15+rate*.047)+jet,6.2,DIVE_DT);
 p.prop=(p.prop+DIVE_DT*(1.6+24*p.jets))%TAU;
 p.glide=rate;
 d.q.depth=Math.max(d.q.depth,-y);d.q.metres+=rate*DIVE_DT;
}
function beginImprint(d,b){
 const stage=lockRow(b.pin);
 const cycle=[0,1,2,3,0,2,1,3];
 let kind=cycle[b.attacks%cycle.length];
 if(b.attacks>3&&d.q.seed%2===1&&kind<2)kind=1-kind;
 const lead=pressWindup[stage]+(b.assist?32:0);
 const arm=(b.attacks*5+3)%SETTER_ARMS;
 b.attacks++;b.next=b.t+pressPeriod[stage]+(b.assist?49:0);
 b.stamp={kind,arm,at:b.t,hit:b.t+lead,a:b.angle,y:b.h,r:b.r,checked:false,deflected:false};
 deepSignal(d,'tell',{kind});
}
function dangerousInk(b,mark=b.stamp){
 if(!mark)return false;
 const off=Math.abs(angDiff(b.angle,mark.a));
 const dy=Math.abs(b.h-mark.y),dr=Math.abs(b.r-mark.r);
 if(mark.kind===0)return off<.32;
 if(mark.kind===1)return dy<4.72;
 if(mark.kind===2)return (off*mark.r)**2+dy*dy+dr*dr<7.68**2;
 return true;
}
function defendStamp(d,b){
 const q=d.q,mark=b.stamp;
 if(!mark)return;
 if(mark.checked){
    if(b.t>mark.hit+108)b.stamp=null;
    return;
 }
 const n=mark.hit-b.t;
 if(n>0)return;
 mark.checked=true;
 if(!dangerousInk(b)){
    b.dodges++;deepSignal(d,'missedInk');return;
 }
 // A counter-ping sends a pressure peak past the stamp. A short,
 // separate window for thrust rewards steering under the incoming arm.
 const age=q.tick-q.last;
 if(age<=(b.assist?67:47)&&q.pulse){
    mark.deflected=true;b.parries++;
    if(b.rope)b.rope.strain=sat(b.rope.strain+.188);
    deepSignal(d,'returnInk');return;
 }
 if(q.p.dash>6){
    b.dodges++;deepSignal(d,'sluice');return;
 }
 b.damage++;b.lives--;b.hurt=b.t+96;
 q.p.shake=.973;
 if(b.rope)b.rope.strain=Math.max(.0,b.rope.strain-.146);
 deepSignal(d,'blot',{lives:b.lives});
 if(b.lives<=0)departTypesetter(d,'spilled');
}
function typeStep(d,h){
 const {q}=d,b=q.shell;
 b.t++;
 orbitMinnow(d,h,b);
 if(h.ping)soundHorn(d);
 if(h.hook)pressLatch(d);
 ferryEcho(d);
 if(pressActive(b)&&b.t>=b.next)beginImprint(d,b);
 defendStamp(d,b);
 if(q.shell)pressInstrument(d,b);
}
function batheLight(d){
 const {q}=d;
 if(!q.clear||q.lantern||q.shell||q.run||q.tow||distanceTo(q.p,overQuire)>17)return false;
 if(q.houses!==63){deepSignal(d,'stillMissing');return true;}
 q.lantern=true;pointBelow(d,'none');deepSignal(d,'kindle');return true;
}
