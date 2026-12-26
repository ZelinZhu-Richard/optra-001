/* Flyleaf Halt. The bell catches a tassel behind the last carriage.
   The station is on the sand. The landing is a material point on
   the moving roof. Their first derivatives match the ground and the
   carriage at the two ends, even when the clock wraps during flight. */
const lanternStop={x:10.5,z:183.4,y:groundAt(10.5,183.4)};
const haltPost={x:lanternStop.x+2.324,z:lanternStop.z-.218};
function passHaltPost(){
 const x=P.x-haltPost.x,z=P.z-haltPost.z,h=P.y-lanternStop.y;
 if(Math.abs(x)>1.2||Math.abs(z)>1.2||h>4.5||h< -1||!lineAllowed())return;
 const limit=P.r+lerp(.55,.304,ss(.45,1.11,h)),d=Math.hypot(x,z);
 if(d>=limit)return;
 const nx=d>1e-6?x/d:-1,nz=d>1e-6?z/d:0;
 P.x=haltPost.x+limit*nx;P.z=haltPost.z+limit*nz;
 const into=Math.min(0,nx*P.vx+nz*P.vz);P.vx-=nx*into;P.vz-=nz*into;
}
const lineLiftTicks=810,lineLiftStart=-26,lineLiftSeat=7.25;
const nearLineStop=()=>Math.abs(P.y-lanternStop.y)<1.32&&horiz(P,lanternStop)<3.85;
const mayCallLine=()=>lineAllowed()&&!isHeronZone()&&!inChoir()&&!paperBird.borrowed&&
 !caravan.rider&&!caravan.call&&!thought.active&&!P.carry&&!P.on&&!P.burning&&!P.fade&&
 P.stun<=0&&P.tumble<=0&&P.match<=0&&!trip.cut&&!onSilkLine()&&!skiff.catching&&P.state==='ground';
const atLineStop=()=>nearLineStop()&&mayCallLine();
function lineHands(){
 IN.fan=IN.jump=IN.use=IN.grab=IN.drop=IN.cast=IN.gust=IN.slash=IN.roll=IN.wing=0;
 trip.queueCut=trip.queueWind=P.jbuf=0;
}
function lineLiftPosition(a,t,to,out={}){
 const bend=ss(.08,.86,t),reach=ss(.41,1,t);
 const curl=Math.sin(Math.PI*bend);
 // Swing out past the eaves before crossing. The last bank sheds
 // speed as the tassel swings back in the direction of travel.
 out.x=lerp(a.x,to.x,ss(.12,.925,t))+curl*6;
 out.z=lerp(a.z,to.z,reach)-6*curl;
 out.y=lerp(a.y,to.y,ss(.069,.74,t))+10.5*Math.sin(Math.PI*ss(.36,1,t));
 if(t<.412){
    // Take one step out from under the bell before the rope goes
    // taut. A courier on the far side clears the arm on that side.
    const across=a.z-haltPost.z,side=across>=0?1:-1;
    const leave=ss(0,.097,t)*(1-ss(.242,.412,t));
    const edge=ss(-1.25,.024,a.x-lanternStop.x);
    const bendSide=side*Math.max(0,1.867-Math.abs(across))*edge;
    const avoid=side>0&&a.x>lanternStop.x-1.25?edge:0;
    out.z+=leave*(bendSide+6*curl*avoid);
    if(t<.155)out.y+=(groundAt(out.x,out.z)-groundAt(a.x,a.z))*(1-ss(.092,.155,t));
 }
 out.yaw=a.yaw+angDiff(1.21,a.yaw)*ss(0,.46,t)+angDiff(to.yaw,1.21)*ss(.5,.95,t);
 return out;
}
function callLine(map=false,instant=false){
 if(!mayCallLine()||!map&&!nearLineStop())return false;
 if(map&&!nearLineStop()){
    STAT.breakLine=true;STAT.trackT=0;
    Object.assign(P,lanternStop,{yaw:.48});
 }
 forgetThought();clearSilk();trip.chord=trip.barrel=trip.swoop=null;
 trip.thermal=0;
 lineHands();
 P.safe=[[P.x,P.y,P.z]];P.good=P.good2=null;
 Object.assign(P,{vx:0,vy:0,vz:0,airT:.17,speed:0,badT:0,coy:.1,jumped:0,rest:0,tired:false,stam:P.max});
 const r=caravan;
 r.offset=lineLiftStart+74-(clock%lanternPeriod)*lanternSpeed;
 r.call={x:P.x,y:P.y,z:P.z,yaw:P.yaw,tick:0};
 r.skip=0;r.grace=0;r.awake=true;
 lineDeck(r.now,lineDistance());lineDeck(r.last,lineDistance()-lanternSpeed*STEP);
 onLantern('bell',r.call);
 if(instant)lineLift(0,true);
 return true;
}
function lineLift(dt,skip=false){
 const r=caravan,a=r.call;
 if(!a)return false;
 if(a.tick>=72&&(IN.jump||IN.grab||IN.drop))skip=true;
 lineHands();
 const tick=a.tick+Math.round(dt/STEP);
 if(skip){
    r.offset+=Math.max(0,lineLiftTicks-tick)*STEP*lanternSpeed;
    STAT.breakLine=true;STAT.trackT=0;
 }
 a.tick=skip?lineLiftTicks:tick;
 const t=a.tick/lineLiftTicks;
 lineDeck(r.now,lineDistance());
 const to=lineSpot(r.now,lineLiftSeat,0,0,r.foot);
 const x=P.px=P.x,y=P.py=P.y,z=P.pz=P.z;
 lineLiftPosition(a,t,to,P);
 if(a.tick>=lineLiftTicks){
    lineDeck(r.last,lineDistance()-lanternSpeed*STEP);
    P.yaw=IN.cam=lineHeading(r.now,to.u);
    IN.pitch=-.15;
    P.vx=P.vy=P.vz=P.speed=0;
    P.airT=.2;P.jumped=0;P.coy=.1;
    setState('ground');r.call=null;
    plantOnLine(to,true);
    onLantern('aboard',to);
 }else{
    if(t>.074&&P.state==='ground')setState('air');
    if(t>.19&&t<.82&&P.state!=='glide')setState('glide');
    if(t>=.82&&P.state==='glide')setState('air');
    if(dt>0){
       P.vx=(P.x-x)/dt;P.vy=(P.y-y)/dt;P.vz=(P.z-z)/dt;P.airT+=dt;
    }
    P.speed=Math.hypot(P.vx,P.vz);
    P.bank=P.flare=0;
    if(a.tick===64)onLantern('lift',a);
 }
 airAt(P.x,P.y+.8,P.z,P.air);
 if(dt>0)logStep(dt,x,y,z,true);
 return true;
}

/* Slide a ticket over to the last carriage. The clock, the route and
   the player's permanent record continue. Only the berth changes. */
function mayReturnLine(){
 const r=caravan;
 return !!(r.rider&&r.rider.u>=17.1&&!r.duty&&!r.call&&lineAllowed()&&P.state==='ground'&&
    !P.carry&&!P.on&&!P.burning&&!P.fade&&P.stun<=0&&P.tumble<=0&&P.match<=0&&
    !trip.cut&&!trip.wing&&!thought.active&&!onSilkLine());
}
function returnToOrra(){
 if(!mayReturnLine())return false;
 const r=caravan;
 const f=lineSpot(r.now,lineLiftSeat,0,0,r.foot);
 forgetThought();lineHands();
 STAT.breakLine=true;STAT.trackT=0;
 P.x=P.px=f.x;P.z=P.pz=f.z;P.py=f.y;
 P.vx=P.vy=P.vz=P.speed=0;
 P.airT=.2;P.jumped=0;P.coy=.1;P.good=P.good2=null;P.goodT=0;
 plantOnLine(f,false);
 P.yaw=IN.cam=r.cam=lineHeading(r.now,f.u);
 IN.pitch=-.15;
 lineVelocity(r,f.u,f.v);
 airAt(P.x,P.y+.8,P.z,P.air);
 onLantern('aboard',f);return true;
}
