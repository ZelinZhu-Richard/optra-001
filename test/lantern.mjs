import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const w=boot(),{P,IN,STEP}=w,r=w.caravan;
const delta=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
const maxErr=(a,b)=>Math.max(Math.abs(a.u-b.u),Math.abs(a.v-b.v));
function comeAboard(w,s=0,u=11,v=0){
 w.resetRun();w.freshJournal();
 const {P,IN,caravan:r}=w;
 r.offset=s+74;
 w.lineDeck(r.now,w.lineDistance());
 const foot=w.lineSpot(r.now,u,v,.002);
 IN.cam=w.lineHeading(r.now,u);
 Object.assign(P,{x:foot.x,y:foot.y,z:foot.z,vx:0,vy:-10.5,vz:0,state:'air',yaw:IN.cam});
 w.step();assert(r.rider,'missed approach '+[s,u,v]);
 return r.rider;
}
test('the procession closes with the same pose and preserves all nine link lengths',()=>{
 const {length}=w.lineCourse;
 assert.equal(w.lanternPeriod,120);
 assert(length>1800&&length<1900);
 const a=w.lineSkeleton(),b=w.lineSkeleton();
 for(let s=-150;s<=length;s+=.91){
    w.linePose(a,s);w.linePose(b,s+length);
    for(const [i,p] of a.joints.entries()){
       const q=b.joints[i];
       assert(delta(p,q)<1e-8&&Math.abs(p.bank-q.bank)<1e-8);
       if(i>0)assert(Math.abs(delta(p,a.joints[i-1])-w.lineLength)<1e-9);
       assert(Math.abs(p.bank)<.218&&Math.abs(p.ay)<.44&&p.ny>.87);
       const mark=w.lineOffset(p,3.5,2.3,-.8);
       const z=w.lineAxes(p,mark.x,mark.y,mark.z);
       assert(maxErr(z,{u:3.5,v:2.3})<1e-10&&Math.abs(z.h+.8)<1e-10);
    }
 }
});
test('each collision triangle has the displayed orientation and inverts back to its printed coordinates',()=>{
 const f=w.lineBed(),a={},b={};
 assert.equal(f.verts.length,184);assert.equal(f.faces.length,810);
 for(let s=0;s<w.lineCourse.length;s+=9.5){
    w.lineDeck(f,s);
    for(let k=0;k<f.faces.length;k+=3){
       const p=f.verts[f.faces[k]],q=f.verts[f.faces[k+1]],j=f.verts[f.faces[k+2]];
       const u=.25*p.u+.31*q.u+.44*j.u,v=.25*p.v+.31*q.v+.44*j.v;
       w.lineSpot(f,u,v,0,a);
       for(const key of ['x','y','z'])assert(Math.abs(a[key]-.25*p[key]-.31*q[key]-.44*j[key])<1e-9);
       assert(w.lineFloor(f,a.x,a.y+.1,a.z,1,b));
       assert(a.ny>.62&&Math.abs(a.ny-b.ny)<1e-9);
       assert(delta(a,b)<1e-9&&maxErr(a,b)<1e-9);
       assert(w.lineNear(s,a.x,a.y,a.z));
    }
 }
});
test('an idle courier holds the same material point through a whole circuit',()=>{
 const first=comeAboard(w,1578,55);
 for(let i=0;i<120;i++)w.step();
 const start={...first},initial={...P};
 let drift=0;
 for(let i=0;i<120*w.lanternPeriod;i++){
    w.step();assert.equal(P.state,'ground');assert(r.rider);
    drift=Math.max(drift,maxErr(start,r.rider));
 }
 assert(drift<.01,'drift '+drift);
 assert(delta(initial,P)<.02);assert.equal(P.safe.length,0);
});
test('cross all eight flexible connections on a single forward input',()=>{
 for(const s of [376,868,1239,1672]){
    comeAboard(w,s,4);IN.y=1;
    const walked=new Set();
    for(let i=0;i<3300&&r.rider?.u<140;i++){
       walked.add(r.rider.car);
       w.step();
    }
    assert(r.rider&&r.rider.u>=140);assert.equal(walked.size,9);
    assert(Math.abs(r.rider.v)<1.34);
    assert.equal(w.STAT.falls,0);
 }
});
test('the launch inherits a moving point and the wing is free to leave',()=>{
 for(const s of [0,216,614,935,1589]){
    comeAboard(w,s,33,0);
    for(let j=0;j<112;j++)w.step();
    const old={...P},mat={...r.rider};
    IN.jump=1;w.step();assert(!r.rider);assert.equal(P.state,'air');
    const p=w.lineSpot(r.now,mat.u,mat.v);
    const tx=(p.x-old.x)/STEP,tz=(p.z-old.z)/STEP;
    const h=Math.hypot(tx,tz);
    assert(h>=11&&h<18);
    assert(Math.abs((P.vx*tx+P.vz*tz)/h-h)<.41);
    for(let j=0;j<22;j++)w.step();
    IN.jump=1;w.step();assert.equal(P.state,'glide');
    IN.x=1;
    for(let j=0;j<166;j++)w.step();
    assert(!r.rider);assert(P.y>15);
 }
});
test('the underside is permeable and all non-adventure clocks stay clear',()=>{
 const s=237,p=w.lineSpot(w.lineDeck(w.lineBed(),s),82,.54);
 for(const kind of ['adventure','daily','minute','postcard','trial']){
    w.resetRun();w.freshJournal();r.offset=s+74;
    w.trip.kind=kind==='trial'?'adventure':kind;if(kind==='trial')w.trip.trial=0;
    Object.assign(P,{x:p.x,z:p.z,y:p.y-.46,state:'air',vy:15});
    for(let j=0;j<19;j++){w.step();assert(!r.rider);}
    assert(P.y>p.y+.82);
    if(kind==='adventure')continue;
    assert(!w.lineAllowed());
    for(let j=0;j<219;j++){w.step();assert(!r.rider);}
 }
 w.resetRun();w.freshJournal();
});

function restoreTicket(){
 const archive=w.packJourney(w.snapshot());
 assert(archive);
 const file=w.unpackJourney(archive);
 const before={...P},seat=r.rider&&{...r.rider},t=r.call?.tick,stats=w.STAT.trackT;
 assert(w.loadRecord(file));
 assert(delta(P,before)<1e-5);assert.equal(P.state,before.state);
 assert(Math.hypot(P.vx-before.vx,P.vy-before.vy,P.vz-before.vz)<.0001);
 assert.equal(r.call?.tick,t);assert.equal(w.STAT.trackT,stats);
 if(seat){assert(maxErr(r.rider,seat)<1e-6);}
}
test('ring on the sand, swing past the eaves and board the last carriage on a live clock',()=>{
 w.resetRun();w.freshJournal();
 assert(!w.callLine());assert(!w.atLineStop());
 for(let i=0;i<14100;i++)w.step();
 Object.assign(P,w.lanternStop);P.state='ground';
 assert(w.atLineStop());IN.grab=1;w.step();
 assert.equal(r.call.tick,0);
 const start=w.clock;
 for(let i=0;i<w.lineLiftTicks;i++){
    if(i%98===0)restoreTicket();
    w.step();
    if(i>157)assert(!w.nearSurface(P.x,P.y+.5,P.z,.48));
    if(r.call){
       const f=w.lineFloor(r.now,P.x,P.y,P.z,11);
       if(f)assert(P.y>f.y);
    }
 }
 assert(Math.abs(w.clock-start-w.lineLiftTicks*STEP)<1e-9);
 assert.equal(r.rider.u,w.lineLiftSeat);
 assert.equal(w.journal.line.rides,1);
 assert.equal(w.journal.line.visited,1);
 assert.equal(w.STAT.falls,0);
 assert(w.STAT.lantern>80);
 assert(w.STAT.track.slice(-4).every(p=>p[3]==='l'));
 assert(P.safe.length&&P.safe.every(q=>q[1]<5));
 assert(delta(w.lineSpot(r.now,w.lineLiftSeat),P)<.0001);
 restoreTicket();
});
test('skip and quick board converge to the same seat on the same trajectory',()=>{
 w.resetRun();w.freshJournal();
 assert(w.callLine(true,true));const one={...P};
 assert(r.rider);assert(!w.callLine(true));
 w.resetRun();w.freshJournal();
 assert(w.callLine(true));for(let i=0;i<260;i++)w.step();
 IN.jump=1;w.step();
 assert(r.rider);assert(delta(P,one)<.00001);
 assert(!IN.jump);
 w.step();assert(r.rider);
 assert.equal(w.journal.line.rides,1);
});
test('a saved moving seat and a midair hop resume at the same world position',()=>{
 for(const u of [2,16,36,80,111.91,133]){
    comeAboard(w,550,u,.42);
    for(let i=0;i<40;i++)w.step();
    restoreTicket();w.step();
    IN.jump=1;w.step();
    for(let j=0;j<51;j++)w.step();
    assert(P.state==='air');restoreTicket();
    assert(r.grace>0);
    for(let j=0;j<112;j++)w.step();
    assert(r.rider);assert.equal(w.journal.line.rides,1);
    restoreTicket();assert.equal(w.journal.line.rides,1);
 }
});
test('a false ticket never leaves a courier standing in space',()=>{
 for(const change of [{offset:9},{u:75},{u:-4},{v:-197},{v:1.5},{offset:1e9}]){
    w.resetRun();w.freshJournal();assert(w.callLine(true,true));
    const s=w.snapshot();
    Object.assign(s.line,change);s.book.line={visited:-1,rides:2.78,laps:'5',travel:-99};
    assert(w.loadRecord(s));assert(!r.call);assert(!r.rider);
    assert(Math.abs(P.y-w.lanternStop.y)<.5);
    assert.deepEqual(w.journal.line,w.readLineBook());
 }
});

import {flyTheLine} from './lantern-pilot.mjs';
function shift(paid=false){
 w.resetRun();w.freshJournal();
 if(paid)Object.assign(w.journal.line,{wins:1,lights:7,best:[5352,0]});
 assert(w.callLine(true,true));assert(w.lineWaiting());
}
function stepUntil(n,ok,each=()=>{}){
 for(let i=0;i<n;i++){
    each(i);w.step();
    if(ok(i))return;
 }
 assert.fail('nothing after '+n+' steps at '+[r.duty?.phase,r.duty?.tick,P.state]);
}
test('the invitation is voluntary and ordinary, expert and touch inputs are distinct',()=>{
 shift();
 assert(!w.nightShift(true));
 IN.grab=1;IN.sprint=true;w.step();
 assert.equal(r.duty.expert,0);
 assert.equal(r.duty.phase,'approach');assert(!w.lineWaiting());
 IN.drop=1;w.step();
 assert(!r.duty);assert(w.lineWaiting());
 for(const [sprint,grab,expert] of [[0,1,0],[1,1,1],[1,3,0],[0,2,1]]){
    shift(true);IN.sprint=!!sprint;IN.grab=grab;w.step();
    assert.equal(r.duty.expert,expert);
    assert(!w.nightShift());
    IN.drop=1;w.step();assert(!r.duty);assert(r.rider);
    assert.equal(w.journal.line.wins,1);
 }
});
test('the red sash stops forward motion but leaves the courier free to move sideways',()=>{
 shift();w.nightShift();IN.y=1;IN.sprint=true;
 stepUntil(500,()=>r.duty.u>=w.lineLimit(r.duty)-.001);
 const v=r.duty.v,u=r.duty.u;
 IN.x=1;
 for(let n=0;n<37;n++){
    w.step();assert(r.rider&&r.rider.u<=u+.002);
 }
 assert(r.duty.v-v>1);
 assert.equal(P.state,'ground');
});
test('a three-hit rescue rewinds to the last coach and standard play slows the attacks',()=>{
 for(const expert of [false,true]){
    shift(expert);assert(w.nightShift(expert));
    const lives=[];
    stepUntil(2000,()=>r.duty.phase==='rescue',()=>{
       IN.y=1;
       if(lives.at(-1)!==r.duty.health)lives.push(r.duty.health);
    });
    assert.deepEqual(lives,[3,2,1]);
    assert.equal(r.duty.damage,3);
    assert.equal(r.duty.health,0);assert(!r.rider);
    const falls=w.STAT.falls;
    for(let i=0;i<198;i++){
       if(i%17===0){
          const expected={...r.duty};restoreTicket();assert.deepEqual(r.duty,expected);
       }
       w.step();
    }
    assert.equal(w.STAT.falls,falls);
    assert.equal(r.duty.rescues,1);assert.equal(r.duty.health,3);
    assert.equal(r.duty.assist,expert?0:1);
    assert(r.rider&&Math.abs(r.rider.u-w.lineGates[0].seat)<1e-6);
    assert.equal(w.journal.line.clean,0);
 }
});
test('lost footing calls the rescue line while opening the letter is a clean voluntary exit',()=>{
 shift();w.nightShift();IN.x=-1;
 stepUntil(208,()=>r.duty.phase==='rescue');
 assert.equal(r.duty.damage,0);assert(!r.rider);
 stepUntil(211,()=>!!r.rider,()=>{IN.x=0;});
 assert.equal(r.duty.rescues,1);
 IN.jump=1;w.step();assert.equal(P.state,'air');
 for(let j=0;j<24;j++)w.step();
 IN.jump=1;w.step();
 assert.equal(P.state,'glide');assert(!r.duty);
 assert.equal(w.journal.line.wins,0);
});
test('a late fan misses the wick and cannot cancel the current swing',()=>{
 shift();assert(w.nightShift());
 IN.y=1;
 stepUntil(367,()=>r.duty.phase==='cast');
 const d=r.duty;
 IN.use=1;w.step();
 assert(w.lineCooling(d)&&!w.lineGuard(d));assert(!w.strikeFan(d));
 for(let i=0;i<3;i++)w.step();
 assert(w.lineGuard(d));
 stepUntil(170,()=>!!d.thud);
 assert.equal(d.hits,0);assert.equal(d.damage,1);assert(!w.strikeFan(d));
 assert.equal(P.matches,3);assert.equal(w.STAT.struck,0);
});
test('three banks of lights, a perfect return, two best times and a persistent fan',()=>{
 for(const expert of [0,1]){
    const seen=new Set();
    const out=flyTheLine(w,expert,null,{fan:.216,run:true,hand(d,i){
       if(!seen.has(d.phase)){
          seen.add(d.phase);const before={...d};restoreTicket();assert.deepEqual(r.duty,before);
       }
    }});
    assert(out.won);assert.equal(out.damage,0);assert.equal(out.rescues,0);
    assert.deepEqual([...seen].sort(),['approach','cast','charge','gather','quiet','return','rise']);
    const count=expert?10:7;
    assert.equal(w.journal.line.lights,7);assert.equal(w.journal.line.clean,1<<expert);
    assert.equal(w.journal.line.best[expert],out.time);
    assert(w.journal.line.perfect>0&&w.journal.line.perfect<=count);
    assert.equal(w.journal.line.wins,expert+1);
    assert(!w.canFan());
    const result={...r.duty};restoreTicket();assert.deepEqual(r.duty,result);
    IN.y=IN.x=0;
    for(let i=0;i<60;i++)w.step();
    IN.grab=1;w.step();
    assert(!r.duty);assert(r.rider);assert(w.hasFan());assert(w.canFan());
    restoreTicket();assert(w.canFan());assert.equal(w.journal.line.best[expert],out.time);
    assert.equal(w.journal.line.wins,expert+1);
 }
});
test('bad challenge state never bypasses an unlock or writes an invalid pose',()=>{
 shift();w.nightShift();
 IN.y=1;stepUntil(500,()=>r.duty.phase==='cast');
 const file=w.packJourney(w.snapshot());
 for(const change of [{stage:9},{u:-2},{health:-1},{cue:720},{speed:1},{move:'drop'},
    {phase:'future'},{phase:'charge',start:0,cue:0},{phase:'rise',start:201,cue:9},
    {phase:'charge',start:19,cue:3},{phase:'return',start:69,cue:0},{start:100,cue:15},
    {phase:'gather',stage:2,hits:1},{hits:2},{at:99},{index:0},{hue:7,walk:Infinity},{shine:145},{at:1e7},{expert:1},{fan:700}]){
    const save=w.unpackJourney(file);
    Object.assign(save.line.duty,change);
    assert(w.loadRecord(save));assert(r.rider);assert(!r.duty);assert(!w.hasFan());
 }
});

test('a ticket back to Orra changes seats without restarting a lap or bypassing a challenge',()=>{
 for(const u of [18,45,118,143]){
    comeAboard(w,1036,u,-1.1);
    for(let i=0;i<26;i++)w.step();
    const b=w.journal.line,rides=b.rides,travel=b.travel,age=r.aboard,start=w.lineDistance();
    assert(w.mayReturnLine());assert(w.returnToOrra());assert(!w.mayReturnLine());
    assert.equal(r.rider.car,0);assert.equal(w.lineDistance(),start);
    assert.equal(b.rides,rides);assert.equal(b.travel,travel);assert.equal(age,r.aboard);
    assert.equal(r.rider.u,w.lineLiftSeat);assert(w.lineWaiting());
    assert.equal(w.STAT.breakLine,true);restoreTicket();assert(w.lineWaiting());
    assert(w.nightShift());IN.y=1;stepUntil(388,()=>r.duty.u>=21);
    assert(!w.mayReturnLine());assert(!w.returnToOrra());assert(r.duty);
    IN.drop=1;w.step();assert(w.mayReturnLine());assert(w.returnToOrra());
 }
});
test('the first step clears the sand, the hanging bell and its arm on either side of the stop',()=>{
 w.resetRun();w.freshJournal();
 const a=w.lanternStop,m=w.haltPost,destinations=[];
 assert(w.callLine(true));
 for(let j=0;j<242;j++){
    w.step();destinations.push(w.lineSpot(r.now,w.lineLiftSeat));
 }
 w.resetRun();w.freshJournal();let starts=0;
 for(let i=-15;i<=15;i++)for(let k=-15;k<=15;k++){
    const x=a.x+i*.25,z=a.z+k*.25;
    if(Math.hypot(x-a.x,z-a.z)>3.83)continue;
    Object.assign(P,{x,z,y:w.groundAt(x,z)});
    w.passHaltPost();P.y=w.groundAt(P.x,P.z);
    if(!w.atLineStop())continue;
    starts++;
    const from={...P},q={};
    for(let j=0;j<destinations.length;j++){
       w.lineLiftPosition(from,(j+1)/w.lineLiftTicks,destinations[j],q);
       const h=q.y-a.y;
       assert(q.y>=w.groundAt(q.x,q.z)-.001);
       if(h<4.7)assert(Math.hypot(q.x-m.x,q.z-m.z)>.959);
       if(h+1.8>3.97&&h<4.71&&q.x>a.x-.68&&q.x<a.x+2.92)
          assert(Math.abs(q.z-m.z)>1.21);
       if(h+1.77>2.44&&h<3.56)assert(Math.hypot(q.x-a.x-.832,q.z-m.z)>1.41);
    }
 }
 assert.equal(starts,749);
});
