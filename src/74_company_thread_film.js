/* The thread has one continuous run from the morning invitation to
   the last ferry. A story take poses the cast without spending an
   attack tick or overwriting the positions used by the controllers. */
function crewThreadTake(v,q,age){
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 fx.level=v.level;fx.levelY=1.27;fx.time=age;
 fx.paint.begin(v.cam);fx.add.begin(v.cam);
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 return fx;
}
function crewThreadCord(fx,from,to,t,sag=.36,w=.024){
 let p=from;
 const u=t*2.437;
 for(let i=1;i<=21;i++){
    const k=i/21,f=Math.sin(Math.PI*k);
    const b=from.clone().lerp(to,k);
    b.y-=f*(sag+.028*Math.cos(k*7.194+u));
    b.x+=f*.146*Math.cos(k*3.931+u);
    b.z+=f*.177*Math.sin(k*4.817+u);
    fx.paint.dash(p,b,w*1.59,0x640721,1,1,0);
    fx.paint.dash(p,b,w,0xf41b16,1,1,0);
    fx.add.dash(p,b,w*.43,0xff5136,.613);
    const star=Math.sin((k*2-t*.443)*TAU);
    if(star>.848)fx.add.card(b,w*5,w*5,crewGold,.764*ss(.8,1,star),5);
    p=b;
 }
}
function crewThreadLobby(d,v,q,aspect){
 const time=CALM?1.96:d.age,small=aspect<=.9;
 const k=CALM?0:.09*Math.cos(time*.613);
 const a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 const shot=small?Math.max(6.074,3.093/aspect):Math.max(4.187,5.971/aspect);
 const eye=crewV(.183+k,1.051-.513*k,shot);
 const at=crewV(0,1.157,0),level=ss(.9,.43,aspect);
 const tilt=small?-.264:.021;
 const offset=small?0:.207;
 crewViewSet(v,at,eye,aspect,40.346+7.52*level,offset,tilt);
 v.eye.cut=.148;
 q.clock=time*120;
 const sky={...q.climate,night:.447,rain:.168,sun:.28};
 crewTone(v,a,time,sky);
 v.floodClock=q.clock;crewLoomLife(v,q);
 for(const r of v.foes.values())r.mesh.visible=false;
 crewHideParty(v);
 const fx=crewThreadTake(v,q,time),ends=[];
 for(let i=0;i<2;i++){
    const face=i?b:a,sign=i?1:-1;
    const stride=face.slot===3?.91:.762;
    const {r,p}=crewHartActor(v,q,crewRole(face),sign*stride,i?-.102:.144,
       Math.PI-sign*.279+.028*Math.cos(time+i*3.746),time,0,-.023);
    r.aperture.w=0;
    crewFootInk(fx,q,p);
    const hand=r.j['hand'+sign];
    ends.push(hand.getWorldPosition(crewV()));
 }
 crewThreadCord(fx,ends[0],ends[1],time,.319,.024);
 const wind=time*.92;
 for(let i=0;i<4;i++){
    const pt=crewV((i<2?1:-1)*((i%2?4.73:2.037)+.336*Math.sin(i*7+wind)),
       (i%2?4.309:3.67)+.273*Math.sin(wind*1.27+i),-7.17-i*2.4);
    const nose=crewWindKite(fx,{kite:pt,wind:wind+i*3.027,flutter:k,i:i===0?19:i*2,u:240});
    const pin=crewV(pt.x*1.157,0,-13);
    crewThreadCord(fx,pin,nose,time+3*i,.168,.016);
 }
 crewBreeze(fx,v,{...q,climate:sky});
 fx.paint.end();fx.add.end();
 crewExpose(v,q,{blur:.537,bloom:.26,focus:v.eye.converge});
}
function crewThreadChild(v,q,aspect,time){
 const b=v.riders[19].child;
 const r=ss(.171,4.011,time);
 const zoom=lerp(6.314,2.437,r)*Math.max(1,.661/aspect);
 const look=b.clone().add(crewV(-.024,lerp(1.392,1.039,r),0));
 const direction=lerp(-.394,.207,r);
 const eye=look.clone().add(crewV(Math.sin(direction)*zoom,.737-1.006*r,Math.cos(direction)*zoom));
 crewViewSet(v,look,eye,aspect,38.34,0,-.128);
 const hand=v.flood.j.hand1_19;
 hand.rotation.set(-.319,0,1.941+.147*Math.cos(time*2.831));
 const grip=crewV(.143,-.404,-.04).applyMatrix4((hand.updateWorldMatrix(true,false),hand.matrixWorld));
 return fx=>{
    const top=crewV(-4.576+.837*Math.cos(time),6.744+.182*Math.sin(time*3),-44.857);
    const nose=crewWindKite(fx,{kite:top,wind:time*2,flutter:0,i:19,u:373},true);
    crewBalconyShade(fx,v,v.riders,true);
    const loop=crewV(-1.377,-.213,-46.988);
    crewThreadCord(fx,nose,grip,time,.572,.015);
    crewThreadCord(fx,grip,loop,time,.386,.013);
 };
}


function crewThreadSen(v,q,aspect,time){
 const u=ss(0,5.237,time),turn=Math.cos(.411*time)*.04;
 const reach={side:1,amount:.96,point:crewV(-.461,1.327+turn,.221)};
 const {r,p}=crewHartActor(v,q,1,0,0,Math.PI-.224,time,crewArchiveSpeaking(time),.211,reach);
 const hand=r.j.hand1.getWorldPosition(crewV());
 const camera=crewV(lerp(1.136,.369,u),1.166+.064*u,lerp(2.762,2.181,u)*Math.max(1,.737/aspect));
 const at=crewV(-.071,1.29,.041);
 crewViewSet(v,at,camera,aspect,36.195,0,-.113);
 return fx=>{
    const end=crewV(-3.128,5.012,1.416),other=r.j['hand-1'].getWorldPosition(crewV());
    crewThreadCord(fx,hand,end,time,.319,.014);
    crewThreadCord(fx,hand,other,time,.167,.011);
    const k=hand.clone();k.y+=.081;
    fx.paint.card(k,.073,.069,0xd80d22,1,1);
    fx.add.card(k,.327,.178,0xffbb79,.767,5);
    crewFootInk(fx,q,p);
 };
}
function crewThreadBird(v,q,aspect,time){
 if(!v.cameo){
    const o=crewFoe({...q,foes:[]},'tailor',0,-4.721,{yaw:3.066,wait:0});
    const r=v.pool.get('tailor')?.pop()||crewEnemyRig('tailor');
    v.cameo={o,r};v.sc.add(r.mesh);
 }
 const {o,r}=v.cameo;
 const u=ss(0,3.213,time);
 o.y=2.941*(1-u)+.044;
 o.sail={bank:lerp(.317,0,u),pitch:-.233*(1-u)};
 o.yaw=lerp(2.81,3.141,u);
 crewEnemyPose(r,o,time*.784);
 const a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 const ends=[],cast=[];
 for(let i=0;i<2;i++){
    const h=i?b:a,d=i?1:-1;
    const {r,p}=crewHartActor(v,q,crewRole(h),d*1.337,4.94+.046*d,-d*.221,time,0,.213);
    ends.push(r.j['hand'+(-d)].getWorldPosition(crewV()));cast.push(p);
 }
 const move=ss(0,5.29,time),tight=ss(1.486,.623,aspect);
 const at=crewV(0,2.137+o.y*.341,-1.17);
 const eye=crewV(lerp(1.681,-1.106,move),lerp(.821,1.51,move),9.713+3.887*tight);
 crewViewSet(v,at,eye,aspect,42.15+5.93*tight,0,-.114);
 return fx=>{
    crewThreadCord(fx,ends[0],ends[1],time,.172,.017);
    for(const h of [...cast,o])crewFootInk(fx,q,h);
    for(const side of [-1,1])for(let i=0;i<3;i++){
       const id=i+(side===1?3:0);
       const line=r.j['eyelet'+side+'_'+i].getWorldPosition(crewV());
       const high=crewV(-side*(3.6+i*4.831),8.649+1.733*Math.sin(i+time),-12.74+i*2.076);
       const top=crewWindKite(fx,{kite:high,i:id,wind:id+time,flutter:.243,u:620});
       crewThreadCord(fx,line,top,time+i,1.589,.024);
    }
 };
}
// The returning kite slows into the last few metres. The child can
// reach the little red clasp before the string floats away. The two
// actors follow the same moving wrists as the fight.
// The first arrivals turn away from the mill as the last two land.
// Keep a path open for Sen. The nearest children watch the reunion,
// the back row flags down the rescue boat.
function crewWelcome(v,time,at){
 const j=v.flood.j;
 for(const m of v.riders){
    if(m.i===19||m.lift<1)continue;
    const p=j['c'+m.i],who=m.i,dx=m.home.x-at.x;
    const near=ss(5.856,.71,Math.abs(dx));
    const delay=.313*hash2(who,718)+.049*Math.abs(dx);
    const step=ss(4.481+delay*.44,5.28+delay,time);
    if(!step)continue;
    const sway=Math.sin(step*Math.PI);
    const foot=step*2*Math.PI;
    p.position.x+=m.lane*near*(.369*step+.038*Math.sin(foot));
    p.position.z-=near*(.453*step+.063*sway);
    // Face the red coat using the short arc through the last gesture.
    const want=Math.atan2(p.position.x-at.x+.261,p.position.z-at.z-.682);
    const delta=want-p.rotation.y;
    const turn=ss(4.693+delay,5.766+delay,time);
    p.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*turn;
    const cheer=ss(5.456+delay,6.272+delay,time)*ss(8.426+delay,6.996+delay,time);
    const reach=hash2(who,871)<.43?-1:1;
    for(const d of [-1,1]){
       const boot=j['boot'+d+'_'+who],wave=j['hand'+d+'_'+who];
       boot.rotation.x+=sway*d*.512*Math.cos(foot);
       wave.rotation.x+=sway*d*.264*Math.cos(foot);
       const half=1.933+.274*Math.sin(time*7.261+who);
       const call=d===reach?lerp(half,.796,near):.25;
       wave.rotation.z=lerp(wave.rotation.z,call*d,cheer);
       wave.rotation.x-=cheer*near*.636;
    }
    p.updateWorldMatrix(true,true);
 }
}
function crewThreadHome(v,q,aspect,time){
 const m=v.riders[19],j=v.flood.j,child=j.c19;
 const at=m.home,run=ss(3.657,5.909,time),hug=ss(5.023,6.557,time);
 crewWelcome(v,time,at);
 const talk=ss(6.012,6.241,time)*ss(8.61,7.991,time);
 const yaw=lerp(-1.328,-1.846,run);
 const turn=ss(4.697,5.686,time);
 const ask=ss(5.792,5.414,time)*crewArchiveSpeaking(time-2.709);
 j.letterSmile.scale.set(1-.374*ask,1+2.359*ask,1);
 j.letterEyes.scale.y=1-.923*Math.max(ss(.102,.018,Math.abs(time-1.257)),ss(6.246,6.562,time));
 if(turn>0){
    child.rotation.y=lerp(child.rotation.y,1.747,turn);
    child.rotation.z=lerp(child.rotation.z,-.047,turn);
    child.rotation.x=lerp(child.rotation.x,.096,turn);
    child.position.x-=hug*.033;
    for(const sign of [-1,1]){
       const hand=j['hand'+sign+'_19'];
       const spread=ss(4.811,5.737,time);
       // The hand model includes the elbow and cuff. Turn the actual
       // shoulder-to-palm axis into Sen’s waist as she kneels.
       const start=crewV(sign*.143,-.403,-.041);
       const target=crewV(sign*lerp(.212,.03,hug),-.094,-.521);
       const rotation=new THREE.Quaternion().setFromUnitVectors(start.normalize(),target.normalize());
       hand.quaternion.slerp(rotation,spread);hand.scale.y=lerp(hand.scale.y,1,turn);
       hand.scale.setScalar(lerp(hand.scale.y,1.251,spread));
    }
 }
 child.updateWorldMatrix(true,true);
 const crew=q.roster[1];
 const r=crewSeat(v,crew,crew.arm,crew!==q.heroes[1]);
 const speed=2.143*4*run*(1-run);
 const person={...crew,x:at.x-3.674+3.114*run+.03*hug,y:.201,z:at.z+.433-.35*run,
    yaw,ground:true,action:null,stun:0,hp:crew.max,flash:0,entry:0,fade:1,
    sail:0,swim:false,fall:0,glide:false,aim:false,vx:speed,vy:0,vz:0,stride:run*8.312};
 const wrap=[];
 for(const sign of [-1,1]){
    // The children face the other way. Track the opposite seam of
    // the little red coat as it turns, then close both palms.
    const seam=crewV(-sign*lerp(.457,.234,hug),.924-.027*sign,.002);
    wrap.push(seam.applyMatrix4(child.matrixWorld));
 }
 r.mesh.visible=true;r.aperture.w=0;
 crewPose(r,person,time,{relax:.931,wind:1.209,talk:talk*crewArchiveSpeaking(time-5.916),
    hold:{strength:ss(4.737,5.709,time),points:wrap,bend:hug}});
 r.j.neck.rotation.x+=.107-.486*run;
 r.j.neck.rotation.y-=.212*hug;
 r.j.neck.rotation.z-=.164*hug;
 const blink=ss(7.916,8.296,time);
 for(const d of [-1,1])r.j['eye'+d].scale.y*=1-.928*blink;
 const narrow=ss(1.163,.417,aspect);
 if(time<1.694){
    const s=ss(.071,1.612,time);
    const at=m.child.clone().add(crewV(-.217*s,.841+.569*s,0));
    const range=lerp(3.978,2.671,s)*(1+narrow*.621);
    const eye=at.clone().add(crewV(.32-.91*s,.286-.96*s,range));
    crewViewSet(v,at,eye,aspect,41.327,0,-.109);
 }else if(time<4.513){
    // Track both ends of the tether against the skyline. Keeping the
    // horizon below the kite makes clear that the thread lifts him.
    const s=ss(1.661,4.614,time);
    // The second kite climbs higher than the red one. Frame the two
    // children together even when the screen is taller than it is wide.
    const other=v.riders[18],pair=.249+.257*narrow;
    const center=m.child.clone().lerp(other.child,pair);
    center.lerp(m.kite.clone().lerp(other.kite,pair),.637);
    center.y+=.268;
    const pan=-.932+s*.835,range=19.821+2.146*narrow+Math.max(0,.578/aspect-1)*13.421;
    const eye=center.clone().add(crewV(Math.sin(pan)*range,1.671-5.711*s,Math.cos(pan)*range));
    crewViewSet(v,center,eye,aspect,44.719,0,-.025);
 }else{
    const move=ss(4.447,6.227,time),settle=ss(5.537,8.491,time);
    const track=ss(4.56,5.166,time);
    const center=m.child.clone().lerp(m.home,track);
    center.add(crewV(lerp(-.468,-.243,run),lerp(.834,1.103,move),.031));
    const pan=lerp(-.18,-.076,move)+.026*settle;
    const dist=lerp(6.027+Math.max(0,.578/aspect-1)*3.646,3.491,move)*(1+.627*narrow)-settle*.717;
    const eye=center.clone().add(crewV(dist*Math.sin(pan),lerp(.246,-.059,move),dist*Math.cos(pan)));
    crewViewSet(v,center,eye,aspect,lerp(41.773,34.109,settle),0,-.078);
 }
 return fx=>{
    crewKitesInk(fx,v,q);
    const base=crewV(person.x,person.y+.011,person.z);
    fx.paint.card(base,1.147+run*.36,.806,0x100e22,.794,7,.115,crewAside,crewBack);
 };
}
function crewThreadFilm(d,v,q,aspect){
 const end=q.outcome==='won';
 const still=CALM||d.book.cinema===false;
 const tick=still?end?8.314:3.673:end?d.finished:d.introTime;
 const seconds=end?tick:q.clock/120;
 v.floodClock=tick*120;
 crewLoomLife(v,q);
 crewHideParty(v);
 for(const r of v.foes.values())r.mesh.visible=false;
 if(v.cameo)v.cameo.r.mesh.visible=false;
 const stage=end?crewThreadHome:[crewThreadChild,crewThreadSen,crewThreadBird][d.reading];
 const draw=stage(v,q,aspect,tick);
 const weather={...q.climate,sun:end?.79:.36,night:end?.024:d.reading===0?.662:.53,rain:end?0:.329};
 const light=end?v.riders[19].child:!d.reading?v.riders[19].source:crewLead(q);
 crewTone(v,light,seconds,weather);
 v.eye.cut=.704;
 const fx=crewThreadTake(v,q,seconds);
 draw(fx);crewBreeze(fx,v,{...q,climate:weather});
 fx.paint.end();fx.add.end();
 crewExpose(v,q,{fade:still?0:ss(.428,0,tick)*.267,blur:end?.562:!d.reading?.291:.539,bloom:end?.294:.266});
}
