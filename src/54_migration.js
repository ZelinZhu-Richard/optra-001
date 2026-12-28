/* A wing can be a vehicle or a place. While the courier explores, the
   heron steers itself. The same ground step runs beneath a pair of boots. */
function helmsman(b,instant=false){
 const p=paperBird.byName.breast;
 const point=midSheet(p,.5,P.r+.0004),y=point.y-P.r;
 P.px=instant?point.x:P.x;P.py=instant?y:P.y;P.pz=instant?point.z:P.z;
 P.x=point.x;P.y=y;P.z=point.z;
 P.nx=p.nx;P.ny=p.ny;P.nz=p.nz;
 P.yaw=birdYaw(b);P.speed=0;P.vx=P.vy=P.vz=0;
 P.air.x=SKY.dx*SKY.u-b.ax*b.speed;P.air.z=SKY.dz*SKY.u-b.az*b.speed;
 P.air.y=0;
}
function seizeHelm(){
 const b=paperBird.flight;if(!b)return false;
 if(b.relay)delete b.relay;
 b.walk=false;standAtFinch('heart',birdYaw(b));
 helmsman(b,true);b.wait=.25;
 onWingEvent('helm');return true;
}
function openWingWalk(){
 const b=paperBird.flight;
 if(!b||b.age<riseSpan||b.walk)return false;
 b.walk=true;b.wait=.28;b.pursuit=false;b.holdTurn=0;
 P.yaw=IN.cam=angDiff(birdYaw(b)+(returnPost.mask===7&&!returnPost.read&&!returnPost.quiet?Math.PI:0),0);
 onWingEvent('walk');return true;
}
function leavePerch(saved=null){
 if(!isHeronZone()||!unsent.solved||paperBird.flight||P.carry)return false;
 const b=newMigration();newAirPost(b);
 if(saved){
    if(saved.age<riseSpan){
       // Recreate every takeoff frame from the saved time, even in a new wind.
       const ticks=Math.round(saved.age/STEP);
       for(let i=0;i<ticks;i++)launchStroke(b,STEP);
    }else Object.assign(b,saved);
 }
 paperBird.turning=false;paperBird.launch=null;paperBird.passengers.length=0;
 paperBird.flight=b;airborneShoal=true;
 spreadWings(b);lookForFlocks(b);
 standAtFinch('heart',birdYaw(b));helmsman(b,true);
 unsent.bank=0;unsent.side='';unsent.intent='';
 if(!saved)onWingEvent('awaken');
 return true;
}
function moorHeron(){
 if(!paperBird.flight)return false;
 paperBird.flight=null;airborneShoal=false;
 paperBird.passengers.length=0;paperBird.launch=null;
 shiftHeron({tail:1,port:1,starboard:1,neck:1});
 standAtFinch('heart');
 unsent.side='';unsent.bank=0;
 onWingEvent('moor');return true;
}
function skipWingRise(){
 const b=paperBird.flight;if(!b||b.age>=riseSpan)return false;
 while(b.age<riseSpan)launchStroke(b,STEP);
 spreadWings(b);lookForFlocks(b);helmsman(b,true);
 b.wait=.22;onWingEvent('sky');return true;
}
function migrationStep(dt){
 const b=paperBird.flight;
 paperBird.launch=null;
 b.wait=Math.max(0,b.wait-dt);
 const ascent=b.age<riseSpan;
 if(b.relay||!ascent&&!b.wait&&!IN.drop&&!IN.grab&&IN.gust&&launchWingRelay()){
    stepWingRelay(b,dt);
    IN.jump=IN.drop=IN.grab=IN.use=IN.gust=IN.slash=0;
    return;
 }
 if(b.answer){
    if(((IN.jump||IN.drop)&&b.answer>.3)||b.answer>=replyTime){
       IN.jump=IN.drop=IN.grab=IN.use=IN.gust=IN.slash=0;
       finishReply();return;
    }
    b.answer+=dt;
    soarCourse(b,dt);spreadWings(b,dt);signTail(b);
    IN.jump=IN.drop=IN.grab=IN.use=IN.gust=IN.slash=0;
    return;
 }
 if(ascent){
    if((IN.jump||IN.drop)&&b.age>.3)skipWingRise();
    else launchStroke(b,dt);
 }else{
    if(!b.wait){
       if(b.walk&&!IN.drop&&IN.grab&&canReply()){
          IN.jump=IN.drop=IN.grab=IN.use=IN.gust=IN.slash=0;
          sendReply();return;
       }else if(b.walk&&(IN.drop||IN.grab)){
          seizeHelm();
       }else if(!b.walk){
          if(IN.drop){moorHeron();return;}
          if(IN.grab)openWingWalk();
          else if(IN.jump&&b.rest<=0){
             b.burst=1;b.rest=2.47;b.beats++;onWingEvent('stroke');
             // Use the contact the player saw before the stroke flexes
             // the wing. A later intercept may still occur mid-stroke.
             const k=!returnPost.quiet&&nearestSwift(b);
             if(k)acceptSwift(b,k);
          }
       }
    }
    if(b.walk)registerRiders();
    else if(IN.use&&!IN.grab&&!IN.drop)followSwifts();
    const before=b.heading;
    soarCourse(b,dt);
    if(b.walk&&P.state==='ground')P.yaw=angDiff(P.yaw+angDiff(before,b.heading),0);
 }
 spreadWings(b,dt);
 if(!b.walk){
    helmsman(b);
    advanceAirPost(b,dt);
    if(ascent&&b.age>=riseSpan&&!b.wait)onWingEvent('sky');
 }else{
    advanceAirPost(b,dt);
    moveRiders();
    IN.use=IN.grab=IN.drop=0;
    stepPlayer(dt);
    const d=Math.hypot(P.x-b.x,P.z-b.z);
    if(P.fade||d>115||P.y<b.y-63||P.y<Math.max(9,groundAt(P.x,P.z)+6))seizeHelm();
 }
 IN.jump=IN.drop=IN.grab=IN.use=IN.gust=IN.slash=0;
}
const flyFields=['x','y','z','heading','pitch','roll','age','speed','cycle','tuck','burst','rest',
                 'distance','beats','edgeSide','walk','pursuit','answer','replay'];
function migrationRecord(){
 const b=paperBird.flight;
 if(!b)return null;
 const f=Object.fromEntries(flyFields.map(k=>[k,b[k]]));
 if(b.relay?.home)f.walk=false;
 else if(b.relay)f.relay=saveWingRelay(b.relay);
 return f;
}
function readMigration(f){
 if(!f||!Number.isFinite(f.age)||f.age<0||f.age>1e9)return null;
 if(f.age<riseSpan)return {age:f.age};
 if(![f.x,f.y,f.z,f.heading,f.speed,f.cycle].every(Number.isFinite)||Math.hypot(f.x,f.z)>airRim+.1||
      f.y<skyFloor(f.x,f.z)-.01||f.y>334.01||f.speed<20||f.speed>55)return null;
 const relay=f.walk===true&&!f.answer&&readWingRelay(f.relay);
 return {...(relay?{relay}:{}),age:f.age,x:f.x,y:f.y,z:f.z,heading:angDiff(f.heading,0),
   speed:f.speed,cycle:usableNumber(f.cycle,0,5e9),tuck:usableNumber(f.tuck,0,1),
   pitch:usableNumber(f.pitch,-.61,.64),roll:usableNumber(f.roll,-.68,.68),
   burst:usableNumber(f.burst,0,1),rest:usableNumber(f.rest,0,2.47),
   edgeSide:f.edgeSide===1?1:-1,distance:usableNumber(f.distance,0,1e11),
   beats:Math.floor(usableNumber(f.beats,0,1e9)),walk:f.walk===true,
   pursuit:f.walk!==true&&f.pursuit===true,answer:usableNumber(f.answer,0,replyTime),replay:f.replay===true};
}
function skyAnchor(){
 if(!paperBird.flight)return null;
 return {x:finch.x,y:finch.h,z:finch.z,yaw:finchYaw,max:P.max,stam:P.max,matches:P.matches,
    safe:[[finch.x,finch.h,finch.z]],state:'ground',vx:0,vy:0,vz:0,wet:0,dive:0};
}

/* Free flight borrows the real heron. The quest's seals, return letter
   and courier position are restored only when the adventure is opened. */
function flyWingbeat(){
 resetRun();freshJournal();
 trip.kind='wingbeat';
 for(let i=0;i<12;i++)oneStep();
 paperBird.borrowed=true;
 shiftHeron({tail:1,port:1,starboard:1,neck:1});
 standAtFinch('heart');
 Object.assign(unsent,{mask:7,solved:true});
 if(!leavePerch()||!skipWingRise())return false;
 paperBird.flight.wait=0;
 return true;
}
