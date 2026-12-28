/* A light arrow is ballistic in wind. The tip is tied to a paper vane.
   As the clasp swings or a parry slows the clock the vane can bend the
   flight, up to a finite acceleration. Test the swept segment in the
   target's moving frame. A bolt still has to reach its mark. */
const noonKinds={
    tap:{damage:1,speed:73,bend:86,r:.97},
    full:{damage:3,speed:91,bend:134,r:1.04},
    white:{damage:5,speed:112,bend:196,r:1.12},
    return:{damage:5,speed:103,bend:315,r:1.41},
    rain:{damage:1,speed:88,bend:741,r:1.24}
};
const noonMax=12;
const noonDraw=(n,k=n.bow)=>k<.381?'tap':k>=noonRule(n).white[0]&&k<=noonRule(n).white[1]?'white':'full';
const noonCrown=n=>n.charge>=noonMax;
function noonCharge(n,x){
 const was=noonCrown(n);n.charge=Math.min(noonMax,n.charge+x);
 if(!was&&noonCrown(n))onNoon('crown',n);
}
function noonArrow(n,kind,now=noonTarget(n),slot=0){
 const def=noonKinds[kind],p=noonHand(n),shower=kind==='rain',answer=kind==='return';
 if(shower){
    const a=TAU*slot/9;
    p.x+=Math.sin(a)*4.91;p.y+=1.26+Math.cos(a)*3.54+5.2;
 }else if(answer)p.y+=.57;
 // A diving paw can briefly carry the dial faster than a tap flies.
 // Repeatedly dividing a new range by speed alternates between two
 // solutions. Bracket the first crossing of the expanding flight sphere.
 const ahead=u=>{
    const lag=Math.min(u,n.slow)*.78+Math.min(Math.max(0,u-n.slow),Math.max(0,n.reel-n.slow))*.57;
    return noonTarget(n,u-lag);
 };
 let low=.091,span=.121;
 while(span<1.24&&distanceTo(p,ahead(span))>span*def.speed){low=span;span=Math.min(1.24,span+.048);}
 for(let k=0;k<8;k++){
    const u=(low+span)*.5;
    if(distanceTo(p,ahead(u))>u*def.speed)low=u;
    else span=u;
 }
 const goal=ahead(span);
 const w=SKY.u*.46,ax=SKY.dx*w,az=SKY.dz*w,ay=shower?-136:answer?-64:-22.4;
 const b={...p,kind,age:0,span,ax,ay,az,trail:[],high:P.state==='glide'||P.y-noonCoast(P.x,P.z)>1.28,
    vx:(goal.x-p.x)/span-ax*span*.5,vy:(goal.y-p.y)/span-ay*span*.5,vz:(goal.z-p.z)/span-az*span*.5,
    tx:now.x,ty:now.y,tz:now.z};
 n.flying.push(b);
 if(!shower&&!answer){
    n.stats.shots++;n.kick=.234;
    n.wait=kind==='tap'?.296:kind==='white'?.228:.259;
    onNoon('shoot',n,b);
 }
 return b;
}
function noonFlight(b,t,dt){
 b.trail.push([b.x,b.y,b.z]);if(b.trail.length>18)b.trail.shift();
 const d=noonKinds[b.kind],l=Math.max(.047,b.span-b.age);
 // Constant acceleration to intercept the target at its predicted
 // velocity. Clamp the correction so a distant tap can still go wide.
 const error=(p,s,x,y,a)=>2*(x-p+((x-y)/dt-s)*l)/(l*l)-a;
 const dx=error(b.x,b.vx,t.x,b.tx,b.ax),dy=error(b.y,b.vy,t.y,b.ty,b.ay),dz=error(b.z,b.vz,t.z,b.tz,b.az);
 const k=Math.min(1,d.bend/(Math.hypot(dx,dy,dz)||1))*ss(.69,.15,l);
 const ax=b.ax+dx*k,ay=b.ay+dy*k,az=b.az+dz*k;
 const rx=b.x-b.tx,ry=b.y-b.ty,rz=b.z-b.tz;
 b.x+=dt*(b.vx+.5*dt*ax);b.y+=dt*(b.vy+.5*dt*ay);b.z+=dt*(b.vz+.5*dt*az);
 b.vx+=ax*dt;b.vy+=ay*dt;b.vz+=az*dt;b.age+=dt;
 b.tx=t.x;b.ty=t.y;b.tz=t.z;
 const ux=b.x-t.x-rx,uy=b.y-t.y-ry,uz=b.z-t.z-rz;
 const u=sat(-(rx*ux+ry*uy+rz*uz)/(ux*ux+uy*uy+uz*uz||1));
 return Math.hypot(rx+ux*u,ry+uy*u,rz+uz*u)<=d.r;
}
function noonHit(n,b,t){
 const kind=b.kind,white=kind==='white',answer=kind==='return',rain=kind==='rain';
 let damage=noonKinds[kind].damage;
 if(!rain&&!answer){
    n.stats.hits++;
    if(white){n.stats.white++;n.streak++;n.stats.best=Math.max(n.stats.best,n.streak);}
    else n.streak=0;
    if(b.high){n.stats.high++;damage++;}
    noonCharge(n,(white?2:kind==='tap'?.5:1)+(b.high?.5:0));
 }
 n.shock=Math.max(n.shock,answer?.269:white?.184:rain?.064:.093);
 n.glow=Math.max(n.glow,white||answer?.436:.26);
 if(n.chimes){
    const tick=Math.round(n.seconds/STEP);
    for(let i=0;i<Math.min(n.life,damage);i++)n.chimes.push(tick);
 }
 n.life=Math.max(0,n.life-damage);
 n.flecks.push({...t,age:0,kind,damage});
 onNoon('hit',n,b);
 if(!n.life){
    n.knots=1+n.act;
    noonChange(n,n.act===2?'won':'turn');
 }
}
function noonBolts(n,dt,t){
 for(let i=n.flying.length-1;i>=0;i--){
    const b=n.flying[i];
    if(noonFlight(b,t,dt)){
       n.flying.splice(i,1);noonHit(n,b,t);
       if(!noonActive(n))return;
    }else if(b.age>b.span+.13||b.y<noonCoast(b.x,b.z)-.2){
       if(b.kind!=='rain'&&b.kind!=='return')n.streak=0;
       n.flying.splice(i,1);
    }
 }
}
function noonFlurry(n){
 if(!noonCrown(n)){
    n.warning=1.15;
    return;
 }
 n.charge=0;n.shower=1.282;n.stock=9;n.reel=1.1;
 n.stats.storms++;n.grace=1.53;n.pulse=.719;
 if(P.stam>3&&!P.tired&&P.y<noonDial.y+18){
    setState('glide');P.vy=Math.max(P.vy,11.37);P.airT=.16;P.dive=0;
    P.jbuf=IN.jump=0;
 }
 onNoon('burst',n);
}
function noonEvade(n){
 if(n.step>0)return;
 const x=IN.x,y=IN.y,k=Math.hypot(x,y),c=Math.cos(IN.cam),s=Math.sin(IN.cam);
 // With a neutral stick, slip toward the centre of the beach.
 const side=(P.x-noonDial.x)*c-(P.z-noonDial.z)*s>0?-1:1;
 const mx=k>.2?x/k:side,my=k>.2?y/k:0;
 n.dash={t:0,x:P.x,y:P.y,z:P.z,dx:mx*c-my*s,dz:-my*c-mx*s,returned:false};
 n.step=.986;n.wait=Math.max(n.wait,.176);n.bow=0;
 onNoon('step',n);
}
function noonPress(n,dt){
 // Lock the movement axes at simulation frequency. A sidestep must not
 // change angle with frame rate or on the first tick after a reload.
 IN.cam=noonDirection(n);
 const tap=IN.slash,parry=IN.wing,burst=IN.gust;
 IN.slash=IN.wing=IN.gust=IN.fan=IN.cast=IN.use=0;
 if(P.state!=='glide')IN.grab=0;
 if(!noonActive(n)){
    if(tap||parry||burst)skipNoon();
    n.bow=0;
    return;
 }
 if(!noonSafe()||P.state==='climb'||P.state==='swim'){n.bow=0;return;}
 if(parry)noonEvade(n);
 if(burst&&!n.shower)noonFlurry(n);
 if(n.wait>0)return;
 if(tap||IN.nock){
    const last=n.bow;n.bow+=dt;
    if(last<noonRule(n).white[0]&&n.bow>=noonRule(n).white[0])onNoon('draw',n);
 }
 if(n.bow>0&&(!IN.nock||n.bow>=1.039)){
    noonArrow(n,noonDraw(n));n.bow=0;
 }
}
function noonDrive(d,dt){
 if(d.t>=.327||P.state==='climb'||P.fade>0)return;
 // Integrate a cosine ease over the tick. The ordinary body solver
 // still clips this displacement against walls, rocks, trees and props.
 const delta=2.138*(Math.cos(Math.PI*d.t/.327)-Math.cos(Math.PI*sat((d.t+dt)/.327)));
 P.x+=d.dx*delta;P.z+=d.dz*delta;
 if(P.state==='ground'&&P.ny>.6)P.y-=delta*(P.nx*d.dx+P.nz*d.dz)/P.ny;
}
function noonFacing(n,dt){
 if(P.state!=='ground'&&P.state!=='air')return;
 const a=noonDirection(n);
 P.yaw+=angDiff(a,P.yaw)*(1-Math.exp(-dt*37));
}


/* The lion draws air radially toward the dial. Holding a direction
   crosses the current. With the stick neutral a long shot should let
   the player hover over the beach even on a storm day. Leave vertical
   wind, dive and the Rookery wing bones to the ordinary glider. */
function noonVortex(a,wl){
 const dx=noonDial.x-P.x,dz=noonDial.z-P.z,r=Math.hypot(dx,dz);
 const suction=ss(4,19,r)*.49+.38,still=ss(.95,.08,wl);
 const pull=Math.min(.32,6.12/Math.max(1,r));
 const k=still*.78+.112;
 a.x=lerp(a.x,dx*pull+dz*.024+Math.sin(P.yaw)*(1-wl)*1.6,k)+dx*.062*suction;
 a.z=lerp(a.z,dz*pull-dx*.024+Math.cos(P.yaw)*(1-wl)*1.6,k)+dz*.062*suction;
}
