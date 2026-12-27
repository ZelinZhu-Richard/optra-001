import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const W=boot(),{P,IN,STAT,trip,skiff}=W;
const steps=n=>{for(let k=0;k<n;k++)W.step();};
const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b);
function voyage(lit=true){
 W.resetRun();W.freshJournal();W.setT(12);
 if(lit){STAT.done=12;W.freezePostcard();}
 P.safe=[[0,W.groundAt(0,187),187]];
 Object.assign(P,{x:229,y:-.91,z:220,state:'swim',yaw:-1.351,stun:0});
 IN.cam=P.yaw;
 return W.journal.sea;
}
function launch(){
 IN.grab=1;W.step();assert.equal(P.state,'sail');assert.equal(IN.grab,0);
}
function wetFoot(q){
 const site=W.postSite(q,0,q.r+19);
 Object.assign(P,{...site,state:'swim',yaw:q.yaw,y:-.9,vy:0,vx:0,vz:0});IN.cam=q.yaw;
}
function roundTrip(){
 const text=W.packJourney(W.snapshot());assert.ok(text&&text.length<W.MAX_ARCHIVE_BYTES);
 const freeze=W.unpackJourney(text);
 assert.ok(freeze&&W.validRecord(freeze));
 assert.ok(W.loadRecord(freeze));
 return freeze;
}

test('Salt water and a lit lamp are required. Launch input does not carry over to the first leap',()=>{
 voyage(false);
 assert.equal(W.canSetSail(),false);assert.equal(W.editMark({x:21,z:346}),false);
 assert.equal(W.mapGoal('tide-rook'),null);
 STAT.done=12;W.freezePostcard();
 for(const mode of ['trial','daily']){
    trip.kind=mode;assert.ok(!W.canSetSail());assert.ok(!W.mapGoal('tide-bell'));
 }
 trip.kind='adventure';
 for(const prop of [{on:{}},{carry:{}},{fade:.1},{stun:.02},{x:1,z:13},{x:67,z:-51},{state:'air'}]){
   const before={...P};Object.assign(P,prop);assert.equal(W.canSetSail(),false);Object.assign(P,before);
 }
 assert.ok(W.canSetSail());IN.jump=1;launch();W.step();
 assert.equal(P.state,'sail');assert.ok(!IN.jump);
 assert.equal(W.journal.sea.launches,1);
 IN.grab=1;W.step();assert.equal(P.state,'air');steps(106);
 assert.ok(W.canSetSail());launch();assert.equal(W.journal.sea.launches,2);
 IN.drop=1;W.step();assert.equal(P.state,'air');
});
test('Swell derivatives and the shared wave period remain continuous over long sailings',()=>{
 for(let k=0;k<97;k++){
    const x=297+k,z=-20+3*k,t=k*100,u=9.2,rain=.46,w={};
    const a=W.waveAt(x,z,t,u,rain,7,w),h=.0001;
    close(W.waveAt(x,z,t+W.swellCycle*3800,u,rain,7),a,1e-7);
    for(const [i,j,s,diff] of [[h,0,0,w.dx],[0,h,0,w.dz],[0,0,h,w.vy]]){
      const v=W.waveAt(x+i,z+j,t+s,u,rain,7),b=W.waveAt(x-i,z-j,t-s,u,rain,7);
      close((v-b)/(2*h),diff,1e-5);
    }
    assert.ok(Math.abs(a)<.74);
    assert.equal(W.waveAt(0,0,t,u,rain,10),0);
    assert.equal(W.waveAt(x,z,t,u,rain,0),0);
 }
});
test('Trim trades stamina for speed. Releasing the tiller and braking brings the hull to rest',()=>{
 const log=voyage();
 launch();IN.y=1;steps(120);const initial=P.speed;
 assert.ok(initial>9&&log.distance>6&&log.trail.length>1);
 IN.sprint=true;steps(155);
 assert.ok(P.stam<P.max-12&&P.speed>initial&&skiff.boost>4);
 IN.y=-1;IN.sprint=false;steps(159);
 assert.ok(P.speed<.05&&P.stam>P.max-4);
 const x=P.x,z=P.z,angle=P.yaw;
 IN.x=.7;IN.y=0;steps(83);assert.ok(Math.sin(angle-P.yaw)>.8);
 assert.ok(Math.hypot(P.x-x,P.z-z)<.05);
 IN.x=0;IN.y=1;IN.cam=P.yaw-.53;IN.lookAtSail=true;
 steps(80);assert.ok(Math.cos(IN.cam-P.yaw)>.99);
 IN.lookAtSail=false;IN.y=-1;steps(205);
 assert.equal(P.stam,P.max);
});
test('Jumping off a crest catches the glider and refolds the skiff, including an interrupted jump and glide',()=>{
 voyage();W.setT(175);launch();IN.y=1;
 for(let t=0;t<590&&!skiff.crest;t++)W.step();
 assert.ok(skiff.crest>0);
 IN.jump=1;W.step();
 assert.equal(P.state,'air');assert.ok(P.vy>14);
 assert.equal(W.journal.sea.crests,1);
 steps(35);assert.ok(P.y>2.7);
 const midair=P.y;roundTrip();
 assert.equal(P.state,'air');close(P.y,midair);assert.ok(skiff.catching&&W.loftedSkiff());
 IN.jump=1;W.step();assert.equal(P.state,'glide');assert.ok(!W.loftedSkiff());
 steps(9);assert.ok(skiff.folding>0&&skiff.folding<1);
 steps(19);assert.equal(skiff.folding,0);
 const over=P.x;roundTrip();assert.ok(skiff.catching);assert.equal(P.state,'glide');close(P.x,over);
 IN.drop=1;W.step();assert.equal(P.state,'air');assert.ok(!W.loftedSkiff());
 for(let i=0;i<640&&!W.isSailing();i++)W.step();
 assert.ok(W.isSailing());assert.equal(W.journal.sea.launches,1);
 assert.equal(W.journal.sea.crests,1);assert.ok(P.speed>=9);
 assert.ok(Math.abs(P.y-W.seaLevel(P.x,P.z)-.369)<.02);
});
test('A skiff can disembark on all four beaches. Walking to the three low posts activates their flight routes',()=>{
 for(const q of W.SEA_STOPS){
   const log=voyage();wetFoot(q);launch();IN.y=1;
   for(let t=0;t<120*22;t++){
     if(!W.isSailing())IN.cam=Math.atan2(P.x-q.entry.x,P.z-q.entry.z);
     W.step();
     if(q.id==='rook'?log.charted.includes(q.name):log.stations.includes(q.id))break;
   }
   assert.ok(!W.isSailing());assert.ok(!P.fade);
   assert.deepEqual(log.charted,[q.name],q.id);assert.ok(log.distance>4);
   const addressed=W.flightStops().find(m=>m.station===q.id);
   if(q.id==='rook'){
      assert.equal(addressed,undefined);assert.ok(!log.stations.length);continue;
   }
   assert.ok(addressed,q.name);assert.equal(P.state,'ground');
   const x=P.x,z=P.z;
   roundTrip();steps(25);
   assert.ok(W.journal.sea.stations.includes(q.id));assert.ok(Math.hypot(P.x-x,P.z-z)<.6);
   assert.ok(W.flightStops().includes(addressed));
 }
});
test('Saving and exporting offshore preserves the ink, speed and ocean map without changing Tuck’s first route',()=>{
 const log=voyage(),card=structuredClone(W.journal.summit),track=structuredClone(STAT.track);
 const q=W.seaLegs[1];assert.ok(W.editMark(q));launch();IN.y=1;steps(228);
 const pos=[P.x,P.z],speed=P.speed,metres=log.distance;
 assert.ok(speed>9&&metres>10&&log.trail.at(0)[2]===1);
 roundTrip();assert.ok(W.isSailing());
 assert.equal(trip.focus,'mark');close(trip.pin.y,q.y);close(trip.pin.z,q.z);
 close(P.x,pos[0]);close(P.z,pos[1]);close(P.speed,speed);
 assert.deepEqual(W.journal.sea,log);
 assert.deepEqual(W.journal.summit,card);assert.deepEqual(STAT.track,track);
 trip.focus=q.id;roundTrip();assert.equal(W.mapGoal(),q);
 for(const bad of [null,{x:1,z:600},{x:NaN,z:0},{x:560,z:150}])assert.ok(!W.editMark(bad));
 assert.equal(W.mapGoal(),q);
 const old=W.snapshot();delete old.book.sea;old.P.state='ground';old.P.x=0;old.P.z=187;old.P.y=W.groundAt(0,187);
 assert.ok(W.loadRecord(old));assert.deepEqual(W.journal.sea,W.copySeaLog(null,true));
 assert.deepEqual(W.journal.summit,card);
});
test('Ocean chart coordinates agree at every zoom, including the outermost legal bearings',()=>{
 for(const zoom of [1,1.83,3.5])for(let j=0;j<72;j++){
    const a=j*Math.PI/36;
    const x=Math.cos(a)*W.TIDE_LIMIT,z=Math.sin(a)*W.TIDE_LIMIT;
    const map=W.mapWindow(zoom,x,z,W.CHARTX);
    const p=map.toPaper(x,z);assert.ok(p.every(u=>u>0&&u<1));
    const back=map.toGround(...p);close(x,back.x);close(z,back.z);
    for(const q of [[0,0],[.04,.96],[1,1]]){
       const {x,y,z}=map.toGround(...q);assert.ok(Math.abs(x)<W.CHARTX+.01&&Math.abs(z)<W.CHARTX+.01);
       assert.equal(y,undefined);
       const [u,v]=map.toPaper(x,z);close(q[0],u);close(q[1],v);
    }
 }
});
test('Trail decimation preserves separate journeys, caps archive size and does not import imaginary islands',()=>{
 const log=voyage();launch();
 for(let i=0;i<W.SEA_INK*5;i++){
    const a=i*.0221;
    P.x=392*Math.cos(a);P.z=392*Math.sin(a);
    if(i%137===0)P.z=0;
    P.px=P.x;P.pz=P.z;W.seaJournalStep(.3);
 }
 assert.ok(log.trail.length>W.SEA_INK*.5&&log.trail.length<=W.SEA_INK);
 assert.ok(log.trail.filter(p=>p[2]).length>31);
 const copy=W.copySeaLog({...log,charted:['Sable','Sable',4,'Hushlight','fake'],stations:['hush','bell','bell'],crests:-7,launches:1.7},true);
 assert.deepEqual(copy.charted,['Hushlight','Sable']);assert.deepEqual(copy.stations,['hush']);assert.equal(copy.crests,0);
 assert.equal(W.copySeaLog(copy,false).trail.length,0);
 assert.ok(W.packJourney(W.snapshot()).length<115000);
});

test('Every new direct flight clears the ground, with an unblocked takeoff and a steady ending at the correct stop',()=>{
 voyage();STAT.found=W.MAIL.map(q=>q.id);STAT.delivered=STAT.found.slice();W.restorePaths();
 W.journal.sea.charted=W.SEA_STOPS.map(q=>q.name);
 W.journal.sea.stations=W.SEA_STOPS.map(q=>q.id);
 const ports=W.flightStops();
 assert.equal(ports.length,12);
 let n=0;
 for(const a of ports)for(const b of ports){
    if(a===b||!a.station&&!b.station)continue;
    n++;
    Object.assign(P,{x:a.x,y:a.y+.035,z:a.z,state:'ground',ny:1,on:null,stun:0,burning:0,fade:0,match:0});
    const label=a.title+' → '+b.title;
    assert.ok(W.skyIsClear(a)&&W.skyIsClear(b),label);
    const route=W.planFlight(b);assert.ok(route,label+' '+W.flightIssue(b));
    assert.ok(route.wide);assert.ok(route.span>4&&route.span<20);
    for(let i=0;i<=172;i++){
       const u=i/172,p=W.birdPosition(route,u);
       assert.ok(Math.hypot(p.x,p.z)<W.TIDE_LIMIT&&p.y<212,label);
       assert.ok(p.y>=W.groundAt(p.x,p.z)-.04,label);
       if(i>=7&&i<=165)assert.ok(!W.nearSurface(p.x,p.y+.16,p.z,p.s*6.1),label+' wing '+i);
       if(i>=14&&i<=158)assert.ok(!W.nearSurface(p.x,p.y+.21,p.z,1.66),label+' '+i);
       if(i===0||i===172){
          const yaw=p.yaw+(i===0?route.takeoff:route.touchdown);
          const d=W.rayHit(p.x,p.y+1.36,p.z,Math.sin(yaw)*.947,.3212,Math.cos(yaw)*.947,7);
          assert.ok(d>4.8,label+' camera '+d.toFixed(1)+' '+i);
       }
    }
    assert.ok(W.endFlight(route));steps(88);
    assert.ok(P.state==='ground'&&Math.hypot(P.x-b.x,P.z-b.z)<.6,label);
 }
 assert.equal(n,76);assert.equal(W.journal.rides,n);
});
test('A stopped skiff can call the Nightjar and fly home, including a disconnect during pickup',()=>{
 voyage();launch();const home=W.airStops[0];
 assert.ok(!W.planFlight(home));assert.match(W.flightIssue(home),/Stop the skiff/);
 IN.y=-1;steps(130);
 const p=W.planFlight(home);assert.ok(p&&p.hull);
 const x=P.x,z=P.z;roundTrip();close(P.x,x);close(P.z,z);assert.ok(W.isSailing());
 assert.ok(W.endFlight(W.planFlight(home)));steps(130);assert.ok(!W.isSailing()&&!skiff.catching);
 assert.equal(P.state,'ground');close(P.x,home.x,.31);close(P.z,home.z,.31);
 assert.deepEqual(W.journal.sea.stations,[]);
});
test('Tacking outward never loses the boat to the outer current',()=>{
 for(let i=0;i<12;i++){
    voyage();const a=Math.PI*i/6;
    P.x=491*Math.sin(a);P.z=491*Math.cos(a);
    P.yaw=IN.cam=a+Math.PI;IN.y=1;IN.sprint=true;
    launch();let far=0,turned=false;
    for(let j=0;j<120*10;j++){
      W.step();const d=Math.hypot(P.x,P.z);
      assert.ok(d<W.TIDE_LIMIT&&Number.isFinite(P.speed)&&Math.abs(P.y)<1.64);
      if(d<far-8)turned=true;far=Math.max(d,far);
      if(turned)break;
    }
    assert.ok(turned&&far>W.TIDE_LIMIT-42);assert.equal(P.state,'sail');
 }
});

test('Release the stick and open a soaked letter to ride the rook’s organ to the brass landing',()=>{
 const q=W.rookGap,p=W.pipeMouth;
 for(const [time,offset,wet] of [[65,0,1],[698,2.7,1],[1013,-3,1],[481,1.8,0],[92,-2.5,.47]]){
    const log=voyage();
    W.setT(time);
    const location=W.postSite(q,offset,44.68),h=location.y;
    close(h,.9888,.062);
    Object.assign(P,{...location,y:h+.035,yaw:q.yaw,wet,state:'ground'});
    assert.ok(W.atReed());IN.cam=q.yaw;
    steps(26);IN.jump=1;steps(33);IN.jump=1;
    let highest=P.y;
    for(let t=0;t<120*19&&!log.stations.length;t++){
       W.step();highest=Math.max(highest,P.y);
       assert.ok(!P.fade);
    }
    assert.ok(highest>65&&highest<73);
    assert.equal(P.state,'ground');assert.deepEqual(log.stations,['rook']);
    assert.ok(Math.hypot(P.x-q.entry.x,P.z-q.entry.z)<2.81);
    assert.ok(W.skyIsClear(P)&&W.planFlight(W.airStops[0]));
 }
 // No wind leaks back into timed attempts on Mount Quire.
 W.resetRun();
 const first={},other={};
 W.airAt(p.x,p.y+14,p.z,first);STAT.done=1;trip.kind='daily';
 W.airAt(p.x,p.y+14,p.z,other);assert.deepEqual(first,other);
});

test('A direct leap carries the hull and tacks the mast under the same sail on touchdown',()=>{
 voyage();launch();IN.y=1;steps(127);
 IN.jump=1;W.step();assert.ok(W.loftedSkiff());
 IN.x=.7;IN.use=IN.grab=1;
 for(let i=0;i<31;i++){
    W.step();
    assert.ok(W.loftedSkiff());assert.equal(skiff.show,1);
    assert.equal(P.matches,3);
 }
 assert.ok(skiff.pitch>0&&skiff.heel>0);
 assert.equal(roundTrip().flight.airHull,true);
 assert.ok(W.loftedSkiff());assert.equal(skiff.show,1);
 IN.x=-.65;
 for(let i=0;i<500&&!W.isSailing();i++)W.step();
 assert.ok(W.isSailing()&&!W.loftedSkiff());
 assert.equal(skiff.show,1);
 assert.ok(skiff.pitch<0&&skiff.heel<0&&skiff.impact>.77);
 assert.equal(W.journal.sea.launches,1);
});

test('the foam washes up the beach and recedes without affecting the underlying water',()=>{
 const beach=[0,212],at=W.waterAt(...beach);
 assert.equal(at,0);
 let high=0,low=10;
 for(let i=0;i<1200;i++){
    const t=i/60;
    assert.equal(W.beachWash(0,4,t,1),0);
    const h=W.beachWash(...beach,t,.9);
    close(h,W.beachWash(...beach,t+W.swellCycle,.9));
    high=Math.max(h,high);low=Math.min(h,low);
    assert.equal(W.waterAt(...beach),at);
 }
 assert.ok(high>.265&&high<.37&&low<.011);
});
