import {boot} from './core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {chaseFlight,judgeForecast} from './storm-route.mjs';
const w=boot();
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' differs from '+b);

test('The flight plane remains clear of the crests on ten minutes of the storm route',()=>{
 for(let i=0;i<6000;i++){
    const t=i*.1,o=w.stormOrbit(t),b=w.ravelPose(t,i%3);
    for(const p of [{x:0,y:0,z:0},{x:13.2,y:-7.16,z:0},{x:-13.2,y:7.16,z:0},b,w.cordAt(b,i%3)]){
       const f=w.carrierPoint(o,p.x,p.y,p.z);
       near(Math.hypot(f.x-o.x,f.y-o.y,f.z-o.z),Math.hypot(p.x,p.y,p.z));
       assert(f.y-w.groundAt(f.x,f.z)>27);
       assert(f.y>w.waterAt(f.x,f.z)+27);
    }
 }
});
test('Each arrival marker is exactly where the incoming cut reaches the player',()=>{
 for(const [i,key] of Object.keys(w.squallCalls).entries()){
    const q=w.beginSquall(i%3);q.p.x=4;q.p.y=-3;
    w.stormSet(q,key);
    assert(q.incoming.length);
    for(const a of [...q.incoming,...q.stars]){
       const from=w.frontPoint(a,a.begin),to=w.frontPoint(a,a.at);
       near(from.z,a.from.z);near(from.x,a.from.x);near(from.y,a.from.y);
       near(to.x,a.x);near(to.y,a.y);near(to.z,0);near(to.r,a.r);
       for(const t of [-.046,.046]){
          const b=w.frontPoint(a,a.at+t);
          near(b.x,a.x);near(b.y,a.y);
       }
       assert(a.begin>=q.t-1e-8&&a.at-a.begin>.86&&a.at<q.next);
    }
 }
});
test('All ten warnings leave a route. Wind Sight replays exactly in the live collision solver',()=>{
 for(let i=0;i<6;i++)for(const key of Object.keys(w.squallCalls))judgeForecast(w,i,key);
});
test('A last-moment roll earns light and time. An early roll costs the charge',()=>{
 const fly=delta=>{
    const q=w.beginSquall(1);w.stormSet(q,'barbs');q.next=Infinity;
    const a=q.incoming[0];
    q.p.x=w.STORM_X;a.x=q.p.x;
    let roll=true;
    while(q.t<a.at+.17){
       const pressed=roll&&q.t>=a.at-delta;
       w.squallStep(q,{x:1,roll:pressed});
       if(pressed)roll=false;
    }
    return q;
 };
 const late=fly(.142);assert.equal(late.score.perfect,1);assert.equal(late.p.charge,1);
 assert.equal(late.score.harm,0);assert(late.real>late.t+.15);
 const clean=fly(.36);assert.equal(clean.score.harm,0);assert.equal(clean.score.perfect,0);
 const early=fly(.91);assert.equal(early.score.harm,1);assert.equal(early.score.perfect,0);
});
test('A star arrow clears committed attacks on impact. Regular arrows keep flying',()=>{
 const q=w.beginSquall(1);w.stormSet(q,'wheel');w.chargeWind(q);
 w.squallStep(q,{fire:true,star:true});assert.equal(q.p.charge,0);assert.equal(q.bolts.length,1);
 const shot=q.bolts[0],knot=w.cordAt(w.currentRay(q),0);
 const a=w.threadPosition(shot,knot,shot.start),b=w.threadPosition(shot,knot,shot.start+shot.life);
 near(a.x,shot.x);near(a.y,shot.y);near(a.z,shot.z);
 near(b.x,knot.x);near(b.y,knot.y);near(b.z,knot.z);
 assert.equal(q.incoming.length,3);
 for(let i=0;i<52;i++)w.squallStep(q,{fire:true,star:true});
 assert.equal(q.score.cleared,3);assert.equal(q.incoming.length,0);
 assert.equal(q.score.specials,1);assert(q.bolts.some(a=>!a.heavy));
 assert.equal(q.life,q.rules.hp[0]-18);
});
test('Each difficulty frees Ravel and saves one time without advancing the journey',()=>{
 w.resetRun();w.freshJournal();w.openVillages();
 const baseline=structuredClone(w.snapshot());
 for(let level=0;level<3;level++){
    const q=w.beginSquall(level,55);
    const b=chaseFlight(w,q);
    assert.equal(q.outcome,'won');assert.equal(q.score.cords.length,3);assert.equal(q.life,0);
    assert(q.score.specials>0&&q.score.cleared>0);
    assert.deepEqual(w.seekChase(b,b.end),q);
    assert.equal(w.recordSquall(q).first,level===0);
    assert.equal(w.recordSquall(q),null);
    const s=structuredClone(w.snapshot());
    s.book.ray=null;assert.deepEqual(s,baseline);
 }
 const stats=structuredClone(w.journal.ray);
 assert.equal(stats.wins,3);assert(stats.best.every(t=>t>20&&t<120));
 const packed=w.packJourney(w.snapshot());
 assert(w.loadRecord(w.unpackJourney(packed)));
 assert.deepEqual(w.journal.ray,stats);
 const old=w.recordCopy(w.snapshot());delete old.book.ray;
 assert(w.loadRecord(old));assert.equal(w.journal.ray,null);
 assert.equal(w.savedRay({wins:'1',best:[5,1,2]}),null);
 assert.deepEqual(w.savedRay({wins:1,clean:1,best:[.2,-3,'10']}),{wins:1,clean:false,best:[null,null,null],perfect:0});
});
test('A flight can be replayed in either direction and branched before a loss',()=>{
 const q=w.beginSquall(1),b=w.ringArchive(q),frames=[];
 for(let i=0;i<7200&&!q.outcome;i++){
    if(i%77===0)frames.push(w.copyChase(q));
    w.writeChase(b,q,{fire:true});
 }
 assert.equal(q.outcome,'lost');assert.equal(w.recordSquall(q),null);
 assert.deepEqual(w.seekChase(b,Infinity),q);
 const end=b.end;
 for(const f of frames.reverse()){
   const here=w.seekChase(b,f.tick);
   assert.deepEqual(here,f);
   here.p.x=13;here.incoming.length=0;
   assert.deepEqual(w.seekChase(b,f.tick),f);
 }
 const take=w.recutChase(b,end-480);
 assert.equal(b.cuts,1);assert(take.p.life>0);assert.equal(b.end,end-480);
 const rescue=chaseFlight(w,take);
 assert.equal(take.outcome,'won');assert.equal(w.seekChase(rescue,rescue.end).p.life,take.p.life);
 assert(w.recordSquall(take,b.cuts));assert.equal(w.journal.ray.wins,1);
 assert.equal(w.journal.ray.best[1],null);assert.equal(w.journal.ray.clean,false);
});
test('A long flight evicts full seconds without changing the replay at the seam',()=>{
 const q=w.beginSquall(0),b=w.ringArchive(q);
 q.next=1e6;b.entries[0].anchor.next=q.next;
 let seam;
 for(let i=0;i<120*186+93;i++){
    if(i===840)seam=w.copyChase(q);
    w.writeChase(b,q,{x:Math.sin(i*.06),y:Math.cos(i*.24),roll:i%124===0});
 }
 assert.equal(b.start,840);assert.equal(b.entries.length,180);
 assert.deepEqual(w.seekChase(b,0),seam);assert.deepEqual(w.seekChase(b,q.tick),q);
 assert.equal(w.recutChase(b,q.tick+500),null);
 const r=w.recutChase(b,b.end-625);
 for(let i=0;i<800;i++)w.writeChase(b,r,{x:-.29,y:.73,fire:true});
 assert.deepEqual(w.seekChase(b,b.end),r);
});

test('Every articulated spar preserves its cut length and carries the impact point with it',()=>{
 let low=50,high=-50;
 for(let i=0;i<3600;i++){
    const b=w.ravelPose(i/120, i%3);
    for(const side of [-1,1]){
       const h=w.rayHinges(b.beat,side);
       let a={x:side*6.4,y:0};
       for(const [j,n] of h.entries()){
          const k=j+w.mantaRoot+1;
          near(Math.hypot(a.x-n.x,a.y-n.y),w.mantaRibs[k][0]-w.mantaRibs[k-1][0]);
          a=n;
       }
       const slot=side<0?0:1;
       const pin=w.rayPin(h[2],1.54,.935),k=w.ravelPoint(b,pin.x,pin.y,pin.z);
       assert.deepEqual(k,w.cordAt(b,slot));
       low=Math.min(low,k.y);high=Math.max(high,k.y);
    }
 }
 // There are shots crossing the horizon in both directions.
 assert(low<-w.STORM_Y*.5&&high>w.STORM_Y*.5);
});

test('Chase framing keeps the clasp in view and maps direct touch back onto the seal',()=>{
 const q=w.beginSquall();
 const ratios=[.4,.56,.735,1,1.32,1.61,1.78,2.3,3.55];
 for(const aspect of ratios)for(let j=0;j<3960;j++){
    q.t=j/8;q.section=j%3;
    q.p.x=j%2?-13.2:13.2;q.p.y=j%4<2?-7.16:7.16;
    q.p.vx=13.32*Math.sin(.33*j);
    const pose=w.currentRay(q),take=w.chaseFraming(q,pose,aspect,j%13===0);
    const camera=w.squallBasis(take,aspect);
    const p=camera.project({...q.p,z:0}),target=camera.project(w.cordAt(pose,q.section));
    const half=Math.tan(take.fov*Math.PI/360);
    assert(Math.abs(p.x)+2.61/(p.depth*aspect*half)<.93&&Math.abs(p.y)<.8);
    assert(Math.abs(target.x)+2.76/(target.depth*aspect*half)<.96&&Math.abs(target.y)<.836);
    const at=camera.ray(p.x,p.y);
    near(at.x,q.p.x);near(at.y,q.p.y);
 }
});
test('The flying lesson protects the full glider and both eyes throughout the roll',()=>{
 for(const aspect of [.431,.563,.775,1,1.333,1.75,2.36]){
    for(let j=0;j<301;j++){
       const r=w.ravelPose(20+j/60,2),shot=w.flyingLesson(r,j/60,aspect);
       const camera=w.squallBasis(shot,aspect),p=camera.project(shot.pilot);
       const pad=2.845/(Math.tan(shot.fov*Math.PI/360)*p.depth);
       assert(Math.abs(p.x)+pad/aspect<.79&&Math.abs(p.y)+pad<.86);
       for(const side of [-1,1]){
          const eye=camera.project(w.ravelPoint(r,2.77*side,.574,9.954));
          assert(Math.abs(eye.x)<.65&&Math.abs(eye.y)<.58);
       }
    }
 }
});

function wing(free=true){
 w.resetRun();w.freshJournal();
 if(free)w.journal.ray={wins:1,perfect:0,best:[null,null,null],clean:false};
 Object.assign(w.P,{x:0,y:85,z:187,state:'glide',vz:-8.6});
 w.IN.y=1;w.IN.roll=1;
}
test('A barrel roll crosses an extra gap at a cost, with exact mid-turn restoration',()=>{
 const {P,IN}=w;
 function cross(reward,at){
    wing(reward);
    for(let j=0;j<180;j++){
       w.step();
       if(at===j){
          const s=JSON.parse(JSON.stringify(w.snapshot()));
          assert.equal(s.flight.barrel.tick,j);
          assert(w.loadRecord(s));
          assert.equal(w.trip.barrel.tick,j);
          assert(w.canBarrel());IN.y=1;
       }
    }
    return [P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam,P.yaw];
 }
 const regular=cross(false),spin=cross(true);
 near(regular[6]-spin[6],w.turnCost);
 assert(regular[2]-spin[2]>6);
 for(const at of [0,1,21,32,41,72,73,74,106]){
    const restored=cross(true,at);
    spin.forEach((v,i)=>near(v,restored[i]));
 }
});
test('Roll direction follows the input, with no vertical impulse or velocity clamp on a fast dive',()=>{
 for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    wing();Object.assign(w.IN,{x:-1,y:0,cam:a});w.step();
    const b=w.trip.barrel;assert.equal(b.side,-1);
    const unit={vx:0,vy:-.26,vz:0};
    for(b.tick=0;b.tick<w.turnTicks;b.tick++)w.barrelPush(unit,b,1/120);
    const h=Math.hypot(unit.vx,unit.vz);
    assert(h>15&&h<17);
    near(unit.vy,-.26);near(unit.vx/h,-Math.cos(a));near(unit.vz/h,Math.sin(a));
    const p={vx:31,vy:-12,vz:-18};
    w.barrelPush(p,{tick:37,yaw:-Math.PI/2},1/120);
    assert.deepEqual(p,{vx:31,vy:-12,vz:-18});
 }
});
test('The wing needs an earned stamp, an open glider, stamina and time between turns',()=>{
 const {P,IN,trip}=w;
 for(const block of [()=>{w.journal.ray=null;},()=>{trip.kind='daily';},()=>{trip.trial=0;},
   ()=>{trip.kind='postcard';},()=>{P.state='air';},()=>{P.stam=7.5;},()=>{P.burning=.6;},()=>{IN.jump=1;}]){
    wing();block();w.step();assert.equal(IN.roll,0);assert.equal(trip.barrel,null);
 }
 wing();w.step();
 for(let i=1;i<w.turnWait;i++){
    IN.roll=1;w.step();assert.equal(trip.barrel.tick,i);
 }
 IN.roll=1;w.step();assert.equal(trip.barrel.tick,0);
 assert(P.stam>100-2*w.turnCost-6);
 const ok={tick:6,side:-1,yaw:1.4};
 for(const bad of [{tick:-1},{tick:1.3},{tick:w.turnWait},{side:3},{yaw:Infinity},{yaw:-12}]){
    assert.equal(w.readBarrel({...ok,...bad}),null);
 }
 const broken=JSON.parse(JSON.stringify(w.snapshot()));broken.book.ray=null;
 assert(w.loadRecord(broken));assert.equal(trip.barrel,null);
});

test('Every replay lens protects the pilot and the face above the transport at the arena corners',()=>{
 const q=w.beginSquall();
 for(const angle of [1,2])for(const [width,height] of [[320,712],[392,681],[641,320],[708,762],[1092,608],[1310,654],[1920,1080]]){
    const a=width/height,bar=Math.min(136/height,.456);
    for(let i=0;i<480;i++){
       q.p.x=i%2?-13.2:13.2;q.p.y=i%7<4?-7.16:7.16;q.t=i/5;q.between=i%3?0:(i%101)*.0316;
       const r=w.currentRay(q),s=w.reviewPair(q,r,angle,a,bar,i%5===0);
       const b=w.squallBasis(s,a),p=b.project({...q.p,z:0});
       const k=2.845/(p.depth*Math.tan(s.fov*Math.PI/360));
       assert(p.depth>3&&Math.abs(p.x)+k/a<.96&&Math.abs(p.y)+k<.96*(1-bar));
       for(const side of [1,-1]){
          const e=b.project(w.ravelPoint(r,side*2.77,.574,9.954));
          assert(e.depth>3&&Math.abs(e.x)<.94&&Math.abs(e.y)<.94*(1-bar));
       }
    }
 }
});

test('The storm bell is a short walk from Flyleaf and leaves both hands free for other actions',()=>{
 w.resetRun();w.freshJournal();
 const {P,IN,trip,stormBell:m}=w;
 assert.equal(w.mapGoal('ravel'),m);
 assert(!w.atStormBell());
 Object.assign(IN,{cam:Math.atan2(-m.x,187-m.z),y:1});
 let n=0;
 while(!w.atStormBell()&&++n<510)w.step();
 assert(w.atStormBell()&&n<444);
 assert.equal(w.streetTalker(),null);
 for(const [k,v] of Object.entries({match:1,carry:{kind:'parcel'},fade:.4,stun:1,burning:.22,state:'air'})){
    const old=P[k];P[k]=v;assert(!w.atStormBell());P[k]=old;
 }
 trip.kind='daily';
 assert(!w.atStormBell());assert.equal(w.mapGoal('ravel'),null);
 trip.kind='adventure';trip.focus='ravel';
 const s=JSON.parse(JSON.stringify(w.snapshot()));
 w.resetRun();assert(w.loadRecord(s));assert.equal(w.mapGoal(),m);
});
test('The flight over Flyleaf has continuous heading and speed across every spline knot and lap',()=>{
 const {homeFlight,rayPeriod}=w;
 let p=homeFlight(-.02);
 for(let i=0;i<=Math.ceil(rayPeriod/.02);i++){
    const r=homeFlight(i*.02),v=Math.hypot(r.x-p.x,r.y-p.y,r.z-p.z)/.02;
    assert(Math.abs(v-w.raySpeed)<.13);
    assert(Math.cos(r.yaw-p.yaw)>.9986);
    assert(Math.abs(r.pitch-p.pitch)<.021);
    assert(Math.abs(r.roll-p.roll)<.026);
    p=r;
 }
 for(const u of [0,.321,14,40,53]){
    const a=homeFlight(u),b=homeFlight(u+rayPeriod);
    for(const k of ['x','y','z','pitch','yaw','roll'])near(a[k],b[k]);
 }
});
