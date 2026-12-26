import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {runFoldCourse} from './fold-route.mjs';

const w=boot(),{P,IN,STAT,trip}=w;
const close=(a,b,t=1e-9)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<t,a+' vs '+b);
function reset(){w.resetRun();w.freshJournal();w.onFacing(()=>{});}
function stand(x,z,yaw=0,h=0){
 Object.assign(P,{x,y:w.groundAt(x,z)+h,z,vx:0,vy:0,vz:0,yaw,state:h?'glide':'ground',stam:100,airT:h?.21:0});
 Object.assign(IN,{x:0,y:0,cam:yaw,pitch:.22,sprint:false});
}
function pair(){
 reset();stand(0,187);
 assert(w.stampPage());
 stand(48,40,Math.PI/2);assert(w.stampPage());
 return w.journal.pages;
}
test('The page turn is a proper rotation with a reversible translation on points, vectors and headings',()=>{
 for(let i=0;i<2500;i++){
    const a=w.facingFrame(i%50,1+i%17,-200,i*.618);
    const b=w.facingFrame(133,42,-18,i*.193+Math.PI);
    const u=Math.sin(i)*3,h=(i%30)*.2,d=Math.cos(i*.373)*8;
    const p=w.facingWorld(a,u,h,d),q=w.throughPage(a,b,p);
    const far=w.facingLocal(b,q.x,q.y,q.z),back=w.throughPage(b,a,q);
    close(far.u,-u);close(far.d,-d);close(far.h,h);
    for(const k of ['x','y','z'])close(p[k],back[k]);
    const v=w.pageVector(a,b,u,d),reverse=w.pageVector(b,a,v.x,v.z);
    const angle=w.facingTurn(a,b);
    close(v.x,u*Math.cos(angle)+d*Math.sin(angle));close(v.z,d*Math.cos(angle)-u*Math.sin(angle));
    close(Math.hypot(v.x,v.z),Math.hypot(u,d));close(reverse.x,u);close(reverse.z,d);
 }
});
test('A swept crossing counts one edge in either direction, missing the bevel and any path under the sill',()=>{
 const f=w.facingFrame(0,0,0,0);
 for(const side of [-1,1]){
    const hit=w.facingSweep(f,3.1,3,side,2.4,1,-side,.42,1.45);
    assert.equal(hit.side,side);close(hit.t,.5);close(hit.u,2.75);
    assert(w.facingSweep(f,0,0,side,0,0,0,.42,1.47));
    assert(!w.facingSweep(f,0,0,0,0,0,-side,.42,1.47));
    assert(!w.facingSweep(f,0,1,side,0,1,side+.01,.42,1.47));
    for(const [x,y]of [[0,-2],[0,5.34],[3,0],[2.6,4.67],[8,2]]){
       assert(!w.facingSweep(f,x,y,side,x,y,-side,.42,1.47));
    }
 }
});
test('Real running steps turn with the camera and cut the chart, then lead back onto the same beach',()=>{
 const q=pair(),events=[];
 w.onFacing((...a)=>events.push(a));IN.y=1;
 for(let i=0;i<191;i++)w.step();
 assert.equal(events.length,1);assert.equal(events[0][0],'step');
 assert.equal(q.walk,1);assert.equal(q.longest,150);assert.equal(q.fly,0);
 close(IN.cam,Math.PI);assert(P.z>185&&Math.abs(P.x)<.2);
 assert(STAT.foot>6&&STAT.foot<13);assert.equal(STAT.track.filter(p=>p[4]).length,1);
 const path=w.readTrace(STAT.track);
 assert(path.total<12);assert.equal(path.legs.at(-1).part,1);
 IN.cam=0;
 for(let i=0;i<200;i++)w.step();
 assert.equal(events.length,2);assert.equal(q.walk,2);
 assert(P.x>39&&Math.abs(P.z-40)<.3);close(Math.cos(IN.cam),0);
 assert.equal(STAT.track.filter(p=>p[4]).length,2);
});
test('A fast, low glide retains pitch and speed across two suspended pages without claiming altitude',()=>{
 reset();
 stand(-6,136,1.6,54);assert(w.stampPage());
 stand(40,165,0,19);
 P.vy=-3.3;P.vz=-25;IN.y=1;assert(w.stampPage());
 const q=w.journal.pages;assert(q.home.sky&&q.far.sky);
 const from={...q.far},to={...q.home};
 for(let i=0;i<120&&!q.fly;i++)w.step();
 assert.equal(q.fly,1);assert.equal(P.state,'glide');
 assert(w.facingDepth(to,P.x,P.z)>0);assert(P.vx>13);assert(P.vy<0);
 assert(Math.hypot(P.x-to.x,P.z-to.z)<2);assert.equal(STAT.falls,0);
 assert(STAT.glide<20);assert(STAT.up.hot+STAT.up.wind<3);
 assert(w.facingSpan(to,from)>46);
 for(let i=0;i<60;i++)w.step();
 assert.equal(q.fly,1);assert(P.x>to.x+3);
});
test('An aiming preview crosses the gap silently and the live spark lands at the predicted spot',()=>{
 const q=pair();P.match=4;
 const events=[];w.onFacing(k=>events.push(k));
 const a=w.matchFlight(),[x,y,z]=a.points.at(-1);
 assert.equal(a.contact,'land');assert(z>185);
 assert.deepEqual(events,[]);assert.equal(q.sparks,0);
 IN.use=1;
 for(let j=0;j<a.steps*2;j++)w.step();
 const m=w.THINGS.find(t=>t.kind==='match');
 assert(m);assert(m.burning>.5);assert.equal(q.sparks,1);assert.deepEqual(events,['spark']);
 assert(w.facingSpan(m,{x,y,z})<.22);
});
test('Folds survive serialization. Invalid or overlapping frames cannot endanger the rest of a saved trip',()=>{
 const q=pair();
 q.fly=3;q.sparks=5;q.longest=149;
 const raw=JSON.parse(JSON.stringify(w.snapshot()));
 const ref=structuredClone(q);assert(w.loadRecord(raw));assert.deepEqual(w.journal.pages,ref);
 assert.notEqual(w.journal.pages.home,raw.book.pages.home);
 for(const home of [null,{},'a',[],{...q.home,yaw:Infinity},{...q.home,y:177},{...q.home,x:300},{...q.home,x:NaN}]){
    const r=structuredClone(raw);r.book.pages.home=home;
    assert(w.loadRecord(r));assert.equal(w.journal.pages.home,null);assert.equal(w.journal.pages.far,null);
 }
 const bad=structuredClone(raw);bad.book.pages.far={...q.home};bad.book.pages.longest=Number.MAX_VALUE;
 bad.book.pages.home.s=391;bad.book.pages.home.c=-82;
 assert(w.loadRecord(bad));assert.equal(w.journal.pages.far,null);assert.equal(w.journal.pages.longest,0);
 assert.equal(w.journal.pages.home.c,1);
 delete raw.book.pages;assert(w.loadRecord(raw));assert.deepEqual(w.journal.pages,w.readFacingPages());
});
test('Blocked hands, nearby locations and other game modes leave the saved pair alone',()=>{
 const q=pair(),before=structuredClone(q);
 for(const k of ['daily','postcard']){
    trip.kind=k;
    assert(!w.stampPage(true));assert(!w.stampPage());assert.deepEqual(q,before);
 }
 trip.kind='adventure';trip.trial=0;
 assert(!w.stampPage());assert(!w.facingBook());trip.trial=-1;
 P.carry={};assert(!w.stampPage());P.carry=null;
 stand(0,187);assert(!w.stampPage());assert.deepEqual(q,before);
 assert(w.stampPage(true));assert(!q.home&&!q.far);
});
test('Even an adversarial route consisting entirely of crossings stays small and never joins separate visits',()=>{
 reset();
 STAT.track=Array.from({length:12000},(_,i)=>[i%3,3,187,'r',1]);STAT.trackT=.4;
 w.step();assert(STAT.track.length<=6001);assert.equal(w.readTrace(STAT.track),null);
});

test('A step into thin air opens a healthy wing and trims the map marker without draining or granting speed',()=>{
 for(const energy of [82,1]){
    reset();const t=w.TRIALS[3],q=w.journal.pages;
    const [x,z,yaw]=t.entry,f=w.facingFrame(x,w.groundAt(x,z),z,yaw),b=w.facingFrame(...t.exit,true);
    q.home=f;q.far=b;
    const p=w.facingWorld(f,.02,0,-.037),o=w.facingWorld(f,.02,0,.037);
    stand(p.x,p.z,yaw);P.y=p.y;P.stam=energy;
    trip.focus='blue-page';assert.equal(w.mapGoal().y,46);
    assert(w.pageAddress().sky);assert.equal(w.pageAddress('red-page').icon,'I');
    P.vx=-6*f.s;P.vz=-6*f.c;P.vy=.03;
    w.stepFacing(o.x,o.y,o.z);
    assert.equal(trip.focus,'lamp');
    assert.equal(P.state,energy===82?'glide':'air');close(P.stam,energy);
    close(Math.hypot(P.vx,P.vz),6);close(P.vy,.03);
    close(P.y,46);assert.equal(q.walk,1);
    assert.equal(w.mapGoal('blue-page').title,'Blue page');
    const raw=structuredClone(w.snapshot());raw.focus='blue-page';
    assert(w.loadRecord(raw));assert.equal(trip.focus,'blue-page');assert.equal(w.mapGoal().y,46);
    assert(w.stampPage(true));assert.equal(trip.focus,'lamp');assert.equal(w.mapGoal('blue-page'),null);
    assert.equal(w.journal.pages.walk,1);
 }
});
test('Training alone borrows a link. The three courses have real solutions and distinct ways to miss',()=>{
 for(const index of [3,4,5]){
    const fail=runFoldCourse(w,index,index===3?{dive:true}:index===4?{cross:true}:{left:0,right:0});
    assert.equal(fail.ok,false);assert(fail.reason.length>11);
    const r=runFoldCourse(w,index);
    assert.equal(r.ok,true);assert.equal(r.gates,index===4?1:3);assert(r.clock<11);
    assert.equal(r.passes,[1,0,3][index-3]);
    assert(w.facingTrial());assert(!w.stampPage(true));assert(!w.stampPage());assert(!w.facingBook());
    assert(w.facingRoom(w.journal.pages.home)&&w.facingRoom(w.journal.pages.far));
    if(index===4){
       assert.equal(r.sparks,1);assert.equal(r.arc.via.length,1);assert.equal(r.arc.contact,'wick');
       assert.equal(Math.round(w.facingSpan(w.journal.pages.home,w.journal.pages.far)),250);
       assert(r.lit>.5);assert(w.facingSpan(r.where,P)<.12);assert(!STAT.done);
    }
    assert.deepEqual(STAT.found,[]);
 }
 reset();assert(!w.facingTrial());assert(!trip.slip);
});
test('The lamp course allows a second, higher throw without moving the player or restarting the scene',()=>{
 w.setWX(w.makeWeather('2027-01-27'));
 try{
    const r=runFoldCourse(w,4);
    assert(r.ok&&r.lit);assert.equal(r.sparks,2);
    assert(w.facingSpan(P,r.where)<.1);assert.equal(w.journal.pages.walk,0);assert.equal(w.journal.pages.fly,0);
 }finally{w.setWX(w.makeWeather(w.DAY.key));}
});
test('Newly earned trial stamps and a marked airborne gate both survive a portable archive',()=>{
 reset();stand(0,187);assert(w.stampPage());stand(59,-98,-2,43);assert(w.stampPage());
 for(let k=0;k<6;k++){
    assert(w.markTrial(k,w.journal));assert(!w.markTrial(k,w.journal));assert(w.ownsTrial(k));
 }
 const q=w.journal.pages;assert.equal(q.seals,7);trip.focus='blue-page';
 const raw=w.snapshot(),record=w.unpackJourney(w.packJourney(raw));
 assert(record);assert.deepEqual(record.book.pages,q);assert.deepEqual(record.book.stamps,[0,1,2]);
 assert(w.loadRecord(record));assert.equal(w.pageAddress().y,q.far.y);
});


test('The three-seal reward calls the Sky Post from the real island, with normal air and a reversible saved link',()=>{
 reset();stand(0,187);
 for(const k of [0,1,2,3,5])assert(w.markTrial(k,w.journal));
 assert(!w.facingPrize());assert(!w.postInSky());
 w.markTrial(4,w.journal);assert(w.facingPrize());assert(w.postInSky());
 const q=w.journal.pages;
 assert.equal(q.far.sky,true);assert.equal(trip.focus,'red-page');
 const before=structuredClone(w.snapshot());assert.equal(w.mapGoal().title,'Red page');
 IN.y=1;for(let i=0;i<270&&!q.walk;i++)w.step();
 assert.equal(q.walk,1);assert.equal(P.state,'glide');assert.equal(trip.focus,'lamp');
 assert.equal(q.far.y,46);assert(P.x>129&&P.x<131);assert.equal(w.journal.stamps.length,3);assert.equal(w.journal.pages.seals,7);
 assert(w.loadRecord(before));assert(w.facingPrize());assert.equal(w.mapGoal().title,'Red page');
 assert(w.stampPage(true));stand(130,57,0,35);
 assert(w.stampPage());const copy=structuredClone(w.journal.pages);
 assert(!w.postInSky());assert.deepEqual(copy,w.journal.pages);
 trip.kind='daily';assert(!w.postInSky());assert.deepEqual(copy,w.journal.pages);
});
