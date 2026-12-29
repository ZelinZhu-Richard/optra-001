/* The Sun Road. A shot leaves a tubular current in the space its
   arrow has crossed. The letter has to reach it in ordinary flight.
   No moving platform, rail position or change of player coordinates. */
const sunRoses=[
 ['The harbour light',43,25,133],
 ['The red mill',76,41,98],
 ['The bell orchard',106,52,58],
 ['The old press',86,69,14],
 ['Rain on the lake',74,88,-33],
 ['A window in the snow',48,115,-72],
 ['The last petal',16,146,-58]
].map(([title,x,y,z],i)=>({title,x,y,z,i,id:'sun-rose-'+i,type:'sunrose',icon:'✳',ink:'#a35121'}));
const solarAll=(1<<sunRoses.length)-1,solarPrice=4,solarRange=85,solarLast=6.15;
let onRoad=()=>{};
const solarPractice=()=>trip.kind==='sunroad';
const knowsRoad=()=>trip.trial<0&&(solarPractice()||isAdventure()&&!!journal.noon?.wins);
const solarGround=()=>knowsRoad()&&(solarPractice()||canFace())&&!passage&&!airborneShoal&&!trip.noon&&!isSailing()&&!onLibrary()&&!inChoir()&&!wildEngaged()&&
 !caravan.rider&&!caravan.call&&!caravan.duty&&!trip.firefly&&!thought.active&&Math.hypot(P.x,P.z)<231;
const solarSafe=()=>noonSafe()&&!trip.stair&&!trip.north&&!trip.star&&!trip.sling&&!trip.wing&&!trip.cut&&!onSilkLine()&&!trip.barrel&&
 ['ground','air','glide'].includes(P.state);
const solarFull=()=>!!journal.road&&journal.road.mask===solarAll;
const solarWhite=t=>t>=.53&&t<=.94;
const solarPop=m=>sunRoses.reduce((v,p)=>v+((m>>p.i)&1),0);
// A loose print at the title. Like the practice duel it never owns the
// adventure slot. Every try starts at the actual dial in today's wind.
function visitRoad(){
 resetRun();freshJournal();trip.kind='sunroad';trip.focus=sunRoses[0].id;
 placeNoon();noonRelease();clearHandPress();
 const q=solarPlace(0);
 P.yaw=IN.cam=Math.atan2(P.x-q.x,P.z-q.z);
 IN.pitch=.177;
 return true;
}
function solarNew(){
 return {id:0,bow:0,held:false,wait:0,kick:0,white:false,arrows:[],aim:null,queued:null,ride:0,
    berth:0,alight:0,petal:0,boost:0,fanned:false,carry:0,join:0,flow:0,flight:0,link:0,order:0,ticks:0,bright:0,feathers:0,finish:0,record:false,completed:false,prize:0,latest:-1};
}
function solarBook(b){
 const whole=(k,max)=>Number.isSafeInteger(k)&&k>=0&&k<=max?k:0;
 const mask=whole(b?.mask,solarAll);
 const best=Math.min(solarPop(mask),whole(b?.best,7));
 const time=best===7&&Number.isSafeInteger(b?.time)&&b.time>=520?whole(b.time,86400*120):0;
 return {mask,best,arrows:whole(b?.arrows,999999),beats:whole(b?.beats,999999),shown:b?.shown!==false,time,
    bright:!!time&&b?.bright===true,feathers:!!time&&b?.feathers===true,
    ...(mask===solarAll&&b?.high?{high:highBook(b.high)}:{})};
}
function solarClear(){
 const r=trip.road;
 if(r?.fanned)trip.beat=0;
 trip.road=null;IN.sunbow=IN.sunTap=0;
}
function solarCancel(){
 if(nightFlying()?.held)Object.assign(trip.high.ride,nightString());
 if(nacreFight()?.held)Object.assign(nacreFight(),nightString());
 if(trip.road)Object.assign(trip.road,{bow:0,held:false,aim:null,white:false});
 IN.sunbow=IN.sunTap=0;
}
function solarPlace(i,t=clock){
 if(highStop(i))return highDock(highStop(i));
 const p=sunRoses[i],a=t*(.427+i*.019)+i*1.243;
 return {x:p.x+2.062*Math.sin(a),y:p.y+1.426*Math.sin(1.58*a+.3),z:p.z+1.79*Math.cos(a)};
}
function solarNext(mask=journal.road?.mask||0){
 return sunRoses.find(p=>!(mask&1<<p.i))||null;
}
function solarOrigin(){
 return {x:P.x,y:P.y+(P.state==='glide'?1.542:1.224),z:P.z};
}
// Follow the bend of a marked shot, then look into the turn before
// reaching the flower. Unmarked arrows never take over the camera.
function solarBearing(r=trip.road){
 const b=solarCurrent(r);
 if(!b||b.target<0||b.blocked||b.taken&&!r.petal)return null;
 const p=solarOrigin(),a=solarPlace(b.target),next=b.target+1;
 if(r.petal){
    const q=solarPlace(next),d=horiz(p,q);
    return {yaw:Math.atan2(p.x-q.x,p.z-q.z),pitch:clamp(Math.atan2(q.y-p.y,d)-.274,-.29,.51)};
 }
 let x=a.x-p.x,y=a.y-p.y,z=a.z-p.z;
 if(highStop(b.target)){
    const h=Math.hypot(x,z),approach=ss(33,5,h);
    return {yaw:h<5.6?Math.atan2(-b.vx,-b.vz):Math.atan2(-x,-z),
       pitch:lerp(clamp(Math.atan2(y,h)-.31,-.26,.26),-.603,approach)};
 }
 if(next<sunRoses.length){
    const q=solarPlace(next),k=ss(32,5,distanceTo(p,a))*.365;
    x+=k*(q.x-a.x);y+=k*(q.y-a.y);z+=k*(q.z-a.z);
 }
 return {yaw:Math.atan2(-x,-z),pitch:clamp(Math.atan2(y,Math.hypot(x,z))-.283,-.29,.51)};
}
function solarLook(c,dt,still){
 if(still||c.idle<.41)return;
 const r=trip.road;
 if(r?.alight){
    const w=highStop(r.berth);
    if(w)c.pitch=damp(c.pitch,lerp(-.169,-.736,ss(1,12,P.y-w.y)),4.134,dt);
    return;
 }
 if(!r?.ride)return;
 const aim=solarBearing();
 if(!aim)return;
 const k=ss(.41,.73,c.idle),limit=dt*2.17*k;
 c.yaw+=clamp(angDiff(aim.yaw,c.yaw)*(1-Math.exp(-dt*4.54*k)),-limit,limit);
 c.pitch=damp(c.pitch,aim.pitch,k*3.85,dt);
}
function solarTarget(p,cam=IN.cam,pitch=IN.pitch){
 if(journal.road?.shown===false)return -1;
 const s=-Math.sin(cam),c=-Math.cos(cam),mask=journal.road?.mask||0;
 const riding=solarCurrent();
 const linked=riding&&riding.target>=0&&!riding.blocked;
 // The current flower lines up its neighbour as soon as the letter
 // catches. Look away from the course to paint a free current.
 if(linked&&riding.target+1<sunRoses.length){
    const i=riding.target+1,q=solarPlace(i);
    const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||.1;
    if((dx*s+dz*c)/l>(trip.road?.petal?-.58:-.17)&&pitch>-.95&&distanceTo(p,q)<119)return i;
 }
 const dock=highTarget(p,cam,pitch);
 if(dock>=0&&(!linked||riding.taken||riding.target>=6))return dock;
 let best=-1,score=0;
 for(const q of sunRoses){
    if(linked&&q.i===riding.target)continue;
    const a=solarPlace(q.i),d=distanceTo(p,a);
    if(d<8||d>solarRange)continue;
    const x=a.x-p.x,z=a.z-p.z,l=Math.hypot(x,z)||.1;
    const yaw=(s*x+c*z)/l,angle=Math.atan2(a.y-p.y,l);
    const delta=angle-pitch;
    if(yaw<.69||delta<-.78||delta>1.37)continue;
    const open=trip.road?.arrows.some(b=>b.target===q.i&&b.hit);
    const value=yaw-.00304*d-.18*Math.abs(delta-.31)+
       (q.id===trip.focus ? .26 : 0)+(!(mask&1<<q.i) ? .137 : 0)-(open ? .17 : 0);
    if(value>score){best=q.i;score=value;}
 }
 return best;
}
// The bow samples the air at the nock. Freeze its acceleration for
// this shot so the preview, the collision segments and the old wake
// can all evaluate the same quadratic, even during a gust.
function solarShot(draw,cam=IN.cam,pitch=IN.pitch,lock,lead){
 const p=solarOrigin(),air=airAt(p.x,p.y,p.z,{});
 const charge=ss(.04,.57,draw),perfect=solarWhite(draw);
 const speed=54+charge*29+(perfect?12:0);
 const ax=air.x*1.38,az=air.z*1.38,ay=clamp(-16.21+air.y*1.57,-21,6);
 const target=lock??solarTarget(p,cam,pitch);
 let vx,vy,vz,span;
 if(target>=0||lead){
    // Intercept a moving seed, including drift and the drop of the tip.
    let d=distanceTo(p,lead?lead(0):solarPlace(target))/speed;
    for(let k=0;k<7;k++){
       const q=lead?lead(d):solarPlace(target,clock+d),h=.5*d*d;
       vx=(q.x-p.x-h*ax)/d;vy=(q.y-p.y-h*ay)/d;vz=(q.z-p.z-h*az)/d;
       if(k<6)d*=Math.hypot(vx,vy,vz)/speed;
    }
    span=lead?d:d+.039;
 }else{
    const slope=clamp(.329+pitch*.861,-.762,1.14);
    vx=-Math.sin(cam)*Math.cos(slope)*speed;vz=-Math.cos(cam)*Math.cos(slope)*speed;
    vy=Math.sin(slope)*speed;
    span=(47+charge*22+(perfect?11:0))/speed;
 }
 return {...p,vx,vy,vz,ax,ay,az,target,span,perfect,age:0,tip:0,hit:false,blocked:false,used:false,
    beat:false,inside:false,taken:false,id:0};
}
function solarArc(b,t,out={}){
 const k=t*t*.5;
 out.x=b.x+t*b.vx+k*b.ax;out.y=b.y+t*b.vy+k*b.ay;out.z=b.z+t*b.vz+k*b.az;
 return out;
}
function solarTangent(b,t){
 const x=b.vx+t*b.ax,y=b.vy+t*b.ay,z=b.vz+t*b.az;
 const l=Math.hypot(x,y,z)||1;
 return {x:x/l,y:y/l,z:z/l};
}
// Project onto the curved part of the arrow's path that already exists.
// Clamping each step handles the tail and either clipped end.
function solarNear(b,p,stop=b.tip){
 const ix=p.x-b.x,iy=p.y-b.y,iz=p.z-b.z;
 const v2=b.vx*b.vx+b.vy*b.vy+b.vz*b.vz;
 let t=clamp((b.vx*ix+b.vy*iy+b.vz*iz)/v2,0,stop);
 const a={};
 for(let j=0;j<4;j++){
    solarArc(b,t,a);
    const dx=a.x-p.x,dy=a.y-p.y,dz=a.z-p.z;
    const x=b.vx+b.ax*t,y=b.vy+b.ay*t,z=b.vz+b.az*t;
    const dd=x*x+y*y+z*z+dx*b.ax+dy*b.ay+dz*b.az;
    const next=clamp(t-(dx*x+dy*y+dz*z)/Math.max(dd,v2*.2),0,stop);
    if(Math.abs(t-next)<1e-7){t=next;break;}
    t=next;
 }
 solarArc(b,t,a);
 a.t=t;a.d=distanceTo(p,a);
 return a;
}
function solarBlock(b,t,u){
 const a=solarArc(b,t),p=solarArc(b,u);
 const l=distanceTo(a,p);
 if(l<1e-7)return u;
 const along=rayHit(a.x,a.y,a.z,(p.x-a.x)/l,(p.y-a.y)/l,(p.z-a.z)/l,l);
 return along<l?lerp(t,u,along/l):u;
}
function solarFly(b,dt){
 b.age+=dt;
 if(b.tip>=b.span)return;
 const last=b.tip,end=Math.min(b.span,last+dt);
 b.tip=solarBlock(b,last,end);
 if(b.tip<end){
    b.blocked=true;b.span=b.tip;onRoad('wall',b);return;
 }
 // Continue to the centre of the flower. Never let an arrow open a
 // seed behind a wall merely because the leading petal was in reach.
 if(b.target>=0&&b.tip>=b.span-.039){
    const p=solarArc(b,b.tip),a=solarPlace(b.target);
    if(distanceTo(p,a)<1.13){
       b.span=b.tip;b.hit=true;onRoad('bloom',b);
    }
 }
}

function solarShoot(r,queued=null){
 if(P.tired||P.stam<solarPrice+4){onRoad('tired');return;}
 const b=solarShot(queued?.draw??r.bow,IN.cam,IN.pitch,queued?.target);
 const guide=solarCurrent(r);
 // An early release stores the shot in the string. The arrow leaves
 // Tuck's hand at the actual crossing. It never starts ahead of him.
 if(!queued&&guide&&!guide.blocked&&guide.target>=0&&guide.target<6&&!guide.taken&&b.target>=0&&b.target!==guide.target){
    r.queued={via:guide.id,target:b.target,draw:r.bow};
    onRoad('ready',r.queued);
    return;
 }
 if(b.target>=0&&distanceTo(b,solarPlace(b.target))>solarRange)return;
 b.id=++r.id;
 if(r.arrows.length>=4)r.arrows.shift();
 r.arrows.push(b);
 if(solarPractice())swiftRelease(r,b);
 r.kick=.276;r.wait=.379;
 const book=journal.road??=solarBook();
 book.arrows=Math.min(999999,book.arrows+1);
 spend(solarPrice);
 onRoad('fire',b);
}
function solarStep(dt){
 if(!solarGround()){solarClear();return;}
 const down=!!IN.sunbow,tap=!!IN.sunTap;
 IN.sunTap=0;
 const r=trip.road??=solarNew();
 const safe=solarSafe(),game=trip.high?.game;
 r.wait=Math.max(0,r.wait-dt);r.kick=Math.max(0,r.kick-dt);
 r.prize=Math.max(0,r.prize-dt);r.carry=Math.max(0,r.carry-dt);
 r.boost=Math.max(0,r.boost-dt);
 if(r.order&&r.order<7)r.ticks++;
 if(!safe||P.state!=='glide'){
    r.alight=r.berth=r.petal=0;
    r.ride=r.flow=r.join=r.carry=0;
    if(P.state==='ground'||P.state==='swim'||P.fade>0||P.state==='climb'){
       r.link=r.flight=r.ticks=r.bright=r.feathers=r.order=0;
    }
 }
 if(r.fanned&&(!safe||P.state!=='glide'||trip.beat<=0)){
    r.fanned=false;
    if(!knowsBeat())trip.beat=0;
 }
 if(r.queued&&(!safe||r.queued.via!==r.ride||P.state!=='glide'||IN.drop||IN.jump))r.queued=null;
 const heldBack=game&&(game.kind===0?!moraCanBow(game)||game.cool:game.kind!==1||game.delay||game.cool);
 if(!safe||r.alight||r.wait>0||r.queued||IN.use||IN.wing||IN.cast||heldBack){
    r.held=r.white=false;r.aim=null;r.bow=0;
 }else{
    if(down||tap){
       r.bow=Math.min(3,r.bow+dt);r.held=true;
       const w=solarWhite(r.bow);
       if(w&&!r.white)onRoad('white',r);
       r.white=w;
       r.aim=game?.kind===0?moraShot(game,r.bow):game?.kind===1?dawnShot(game,r.bow):solarShot(r.bow);
    }
    if(r.held&&!down){
       if(game?.kind===0)moraFire(game,r);
       else if(game?.kind===1)dawnFire(game,r);else solarShoot(r);
       r.bow=0;r.held=r.white=false;r.aim=null;
    }
 }
 if(P.state==='ground'&&r.aim&&Math.abs(IN.x)+Math.abs(IN.y)<.15){
    const a=r.aim;
    P.yaw+=angDiff(Math.atan2(-a.vx,-a.vz),P.yaw)*(1-Math.exp(-dt*13));
 }
 for(let j=r.arrows.length-1;j>=0;j--){
    const b=r.arrows[j];
    if(!r.petal||r.ride!==b.id||b.age<solarLast-1.19)solarFly(b,dt);
    if(b.age>solarLast)r.arrows.splice(j,1);
 }
 if(!r.arrows.length&&!r.bow&&!r.kick&&!r.prize&&!r.carry&&!r.fanned&&!r.flight)trip.road=null;
}
const solarCurrent=(r=trip.road)=>r?.ride&&r.arrows.find(b=>b.id===r.ride);
function solarFeather(){
 const b=solarCurrent();
 return b&&!b.beat&&trip.road.flow>.15&&trip.beat<=0;
}
function solarBeat(){
 const b=solarCurrent(),r=trip.road;
 if(!b||!solarFeather())return false;
 b.beat=true;r.fanned=true;r.boost=beatSpan;
 const book=journal.road;
 if(book)book.beats=Math.min(999999,book.beats+1);
 onRoad('beat',b);return true;
}
function solarExit(r,spent=true){
 const b=solarCurrent(r);
 if(!b)return;
 b.used=spent;
 r.ride=r.petal=0;r.carry=Math.max(.317,r.carry);r.join=0;
 onRoad('exit',b);
}
// A blooming flower holds its own column of warm air. Quick shots
// keep all their momentum. Take your hands off the stick and you can
// rest over the open folds, turn the camera and start the next draw.
// The clock, wind and the world keep moving throughout the stop.
function solarRest(r,dt,wl){
 const b=solarCurrent(r);
 if(!b||b!==r.arrows.at(-1)||wl>.75||IN.sprint||journal.road?.shown===false){
    solarExit(r);r.petal=0;return false;
 }
 const p=solarPlace(b.target),d=distanceTo(P,p);
 if(d>8.37){solarExit(r);return false;}
 r.petal=Math.min(r.petal+1,241);
 const yaw=Math.atan2(P.x-sunRoses[b.target+1].x,P.z-sunRoses[b.target+1].z);
 if(!r.held)P.yaw+=angDiff(yaw,P.yaw)*(1-Math.exp(-dt*3.61));
 const brake=1-Math.exp(-dt*11.729);
 const spring=(delta,v)=>v+brake*(clamp(3.531*delta,-9.1,9.1)-v);
 P.vx=spring(p.x-P.x,P.vx);
 P.vz=spring(p.z-P.z,P.vz);
 P.vy=spring(p.y+1.093-P.y,P.vy);
 P.stam=Math.min(P.max,P.stam+4.59*dt);
 r.carry=.638;
 return true;
}
function solarRide(dt,wx,wz,wl){
 const r=trip.road;
 if(!r||!solarSafe()||onSilkLine()||!solarGround()||IN.drop||P.jbuf>0)return;
 if(r.alight&&highAir(r,dt,wx,wz,wl))return;
 if(r.petal&&solarRest(r,dt,wl))return;
 const p=solarOrigin();
 let a,b;
 for(let i=r.arrows.length-1;i>=0;i--){
    const candidate=r.arrows[i];
    if(candidate.used||candidate.tip<.032||candidate.age>solarLast-.31)continue;
    const keep=r.ride===candidate.id;
    const k=solarNear(candidate,p);
    if(k.d>(keep?6.5:candidate.perfect?4.44:3.65))continue;
    // A fresh shot can turn a flight. An older current cannot steal
    // the letter from the one it is already following.
    a=k;b=candidate;break;
 }
 if(!b){
    solarExit(r);r.flow=damp(r.flow,0,6.837,dt);
    return;
 }
 const v=solarTangent(b,a.t),l=Math.hypot(v.x,v.z)||.001;
 const along=((p.x-a.x)*v.x+(p.y-a.y)*v.y+(p.z-a.z)*v.z);
 const reverse=(v.x*wx+v.z*wz)/l<-.73&&wl>.71;
 if(reverse||a.t===b.span&&along>.62){
    if(r.ride===b.id)solarExit(r);
    b.used=true;
    return;
 }
 if(r.ride!==b.id){
    if(r.ride)solarExit(r);
    r.ride=b.id;r.join=0;b.inside=true;
    onRoad('catch',b);
 }
 r.flow=damp(r.flow,1,16,dt);r.join+=dt;
 // Steer inside the stream. Its restoring acceleration is perpendicular
 // to the path. Once outside, carry the exit speed into a free glide.
 const alongStick=(wx*v.x+wz*v.z)/(l*l);
 const sideX=wx-v.x*alongStick,sideZ=wz-v.z*alongStick;
 const speed=(b.perfect?34.92:28.93)+12.38*ss(0,.56,r.boost);
 const pull=5.67;
 const tx=v.x*speed+pull*(a.x-p.x+v.x*along)+sideX*7.96;
 const ty=v.y*speed+pull*(a.y-p.y+v.y*along)+ss(0,.42,r.boost)*3.935;
 const tz=v.z*speed+pull*(a.z-p.z+v.z*along)+sideZ*7.96;
 const dx=tx-P.vx,dy=ty-P.vy,dz=tz-P.vz;
 const strength=Math.min(1-Math.exp(-dt*11.27),dt*137/Math.max(.01,Math.hypot(dx,dy,dz)));
 P.vx+=dx*strength;P.vy+=dy*strength;P.vz+=dz*strength;
 r.carry=.638;
}
function solarPasses(){
 const r=trip.road;
 if(!r||P.state!=='glide'||!solarGround())return;
 const p=solarOrigin();
 for(const b of r.arrows){
    if(b.target<0||!b.hit||b.taken||!b.inside)continue;
    const q=solarPlace(b.target);
    if(distanceTo(q,p)>5.017)continue;
    if(highStop(b.target)){highArrive(r,b);break;}
    b.taken=true;
    const book=journal.road,flag=1<<b.target;
    const first=!(book.mask&flag),prior=book.mask===solarAll;
    book.mask|=flag;
    if(solarPractice()&&b.target<6)pressStop(sunRoses[b.target],b);
    r.flight|=flag;r.link=solarPop(r.flight);
    // Only a continuous circuit from the harbour to the last petal
    // counts for time. A flower still comes home in any order.
    if(!b.target){
       r.order=0;r.ticks=Math.round(b.age/STEP);r.bright=r.feathers=r.finish=0;r.record=false;
    }
    if(b.target===r.order&&!borrowedArrows.has(b)){
       if(b.perfect)r.bright|=flag;
       if(b.beat)r.feathers|=flag;
       r.order++;
    }else r.order=r.bright=r.feathers=r.ticks=0;
    if(r.order===7&&r.ticks>=520&&r.ticks<=86400*120){
       r.finish=r.ticks;
       r.record=!book.time||r.ticks<book.time;
       if(r.record)book.time=r.ticks;
       if(r.bright===solarAll)book.bright=true;
       if(r.feathers===solarAll)book.feathers=true;
    }
    if(solarPractice())swiftPass(r,b);
    book.best=Math.max(r.link,book.best);
    P.stam=Math.min(P.max,P.stam+12.52);
    r.completed=!prior&&book.mask===solarAll||r.order===7;
    r.prize=r.completed?4.15:2.86;r.latest=b.target;
    const next=solarNext();
    if(trip.focus===sunRoses[b.target].id)trip.focus=next?.id||'lamp';
    onRoad(!prior&&book.mask===solarAll?'home':r.order===7?'finish':first?'seal':'again',b);
    if(book.mask===solarAll){
       if(!prior)openHighLand();
       if(b.target===6){highWelcome(r);break;}
    }
    if(r.queued?.via===b.id){
       const held=r.queued;r.queued=null;
       solarShoot(r,held);break;
    }
    if(b.target<6&&r.ride===b.id&&b===r.arrows.at(-1)&&Math.hypot(IN.x,IN.y)<=.75&&!IN.sprint){
       r.petal=1;onRoad('rest',b);
    }
 }
}
