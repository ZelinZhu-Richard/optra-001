/* Sunstep belongs to the original courier on dry ground. Z on an open
   letter still belongs to Ravel and Q always belongs to Bellstep. Step
   tangentially over each triangle, then let the normal body and ledge
   solver decide how far the boots can travel. */
const sunTicks=48,sunWait=296,sunPrice=12;
const knowsSun=()=>!!journal.noon?.wins&&canUseGifts()&&canFace()&&!trip.noon;
const sunFoot=()=>knowsSun()&&!caravan.call&&!caravan.rider&&!caravan.duty&&!onSilkLine()&&!trip.firefly&&
 !wildEngaged()&&!trip.wing&&!trip.cut&&!isSailing()&&P.state==='ground'&&P.ny>.537&&noonSafe()&&P.tumble<=0&&
 waterAt(P.x,P.z)-P.y<.074;
const sunReady=()=>!trip.sun&&!P.tired&&P.stam>sunPrice+2;
const sunWhite=t=>t>=18&&t<=36;
const sunRush=(e=trip.sun)=>!!e&&!e.vault&&e.tick<sunTicks;
function sunHands(){
 const e=trip.sun;
 if(e){
    if(++e.tick>=sunWait){trip.sun=null;return;}
    if(sunRush(e)&&!sunFoot())e.tick=sunTicks;
    if(e.tick===18&&!e.vault)onGift('sunbeat');
    return;
 }
 if(!IN.roll||!sunFoot()||!sunReady()||IN.drop||IN.use||IN.grab||IN.cast||IN.slash||IN.wing)return;
 IN.roll=0;
 const y=Math.hypot(IN.x,IN.y)>.18?IN.cam+Math.atan2(-IN.x,IN.y):P.yaw;
 trip.sun={x:P.x,y:P.y,z:P.z,yaw:Math.atan2(Math.sin(y),Math.cos(y)),tick:0,vault:0,trace:[[P.x,P.y,P.z]]};
 spend(sunPrice);onGift('sun');
}
function sunDrive(dt){
 const e=trip.sun;
 if(!sunRush(e))return;
 if(!sunFoot()){e.tick=sunTicks;return;}
 // A small steering authority, independent of display frame rate.
 const l=Math.hypot(IN.x,IN.y);
 if(l>.24){
    const yaw=IN.cam+Math.atan2(-IN.x,IN.y);
    const a=e.yaw+clamp(angDiff(yaw,e.yaw),-2.36*dt,2.36*dt);
    e.yaw=Math.atan2(Math.sin(a),Math.cos(a));
 }
 const dx=-Math.sin(e.yaw),dz=-Math.cos(e.yaw);
 const pitch=-(P.nx*dx+P.nz*dz)/P.ny;
 const k=ss(0,10,e.tick)*ss(sunTicks,34,e.tick);
 const s=(16.41+6.524*k)/Math.sqrt(1+pitch*pitch);
 P.vx=lerp(P.vx,s*dx,k);P.vz=lerp(P.vz,s*dz,k);
 P.vy=-(P.vx*P.nx+P.vz*P.nz)/P.ny-.6;
 P.yaw+=angDiff(e.yaw,P.yaw)*(1-Math.exp(-dt*29));
 if(!(e.tick%4)&&e.tick)e.trace.push([P.x,P.y,P.z]);
}
function sunLaunch(jump){
 const e=trip.sun;
 if(!sunRush(e)||!sunFoot())return jump;
 const white=sunWhite(e.tick);
 e.vault=e.tick+1;
 const speed=white?15.29:10.49;
 P.vx=-speed*Math.sin(e.yaw);P.vz=-speed*Math.cos(e.yaw);
 onGift(white?'sunrise':'sunspring');
 // If the two gifts overlap, retain the stronger vertical impulse.
 return Math.max(jump,white?13.96:9.74);
}
function readSun(e){
 if(!e||!Number.isInteger(e.tick)||e.tick<0||e.tick>=sunWait||
    !Number.isInteger(e.vault)||e.vault<0||e.vault>Math.min(e.tick+1,sunTicks)||
    !Number.isFinite(e.yaw)||Math.abs(e.yaw)>Math.PI||
    ![e.x,e.y,e.z].every(Number.isFinite)||!validOutpost([e.x,e.y,e.z]))return null;
 return {x:e.x,y:e.y,z:e.z,yaw:e.yaw,tick:e.tick,vault:e.vault};
}
function sunLeaf(){
 const e=readSun(trip.sun);
 if(!e||!knowsSun())return {};
 const feet={};
 if(noonSafe()&&(P.state==='ground'||e.vault&&P.state==='air')){
    for(const name of ['nx','ny','nz','coy','jbuf','airT','rest','speed'])feet[name]=P[name];
    feet.jumped=!!P.jumped;
 }
 return {sun:{...e,feet}};
}
function sunCopy(s,p){
 const e=readSun(s);
 if(!e)return {};
 const f=s?.feet;
 const allowed=p.free&&['air','ground'].includes(p.state)&&horiz(p,e)<63&&
   [p.x,p.y,p.z,p.vx,p.vy,p.vz].every(Number.isFinite)&&Math.hypot(p.vx,p.vy,p.vz)<39;
 const within=(k,a,b)=>Number.isFinite(f?.[k])&&f[k]>=a&&f[k]<=b;
 if(allowed&&within('nx',-1,1)&&within('ny',-1,1)&&within('nz',-1,1)&&within('coy',-1e6,.25)&&
    within('jbuf',-1e6,.14)&&within('airT',0,1e6)&&within('rest',0,1e6)&&within('speed',0,32)){
    const feet={};
    for(const name of ['nx','ny','nz','coy','jbuf','airT','rest','speed'])feet[name]=f[name];
    feet.jumped=!!f.jumped;
    return {sun:{...e,feet}};
 }
 if(sunRush(e))e.tick=sunTicks;
 return {sun:e};
}
function restoreSun(s){
 if(!knowsSun())return;
 const a=s.P,v=sunCopy(s.flight?.sun,a).sun;
 if(!v)return;
 const e=trip.sun={...readSun(v),trace:[]};
 if(!v.feet)return;
 const walk=a.state==='ground'&&horiz(a,e)<(sunRush(e)?12:62)&&v.feet.ny>.537;
 const leap=a.state==='air'&&e.vault;
 if((walk||leap)&&allowedSpot(STAT.done)([a.x,a.y,a.z])&&!enclosedByHome(a.x,a.y,a.z)&&
    !nearSurface(a.x,a.y+1.2,a.z,.28)&&a.y>=groundAt(a.x,a.z)-.19){
    Object.assign(P,{x:a.x,y:a.y,z:a.z,yaw:a.yaw,vx:a.vx,vy:a.vy,vz:a.vz,state:a.state,...v.feet});
    STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
 }else if(sunRush(e))e.tick=sunTicks;
}
