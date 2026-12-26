import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const w=boot(),{P,IN,STAT,paperBird:bird,returnPost:r,lostFlocks:flocks}=w;
const step=n=>{for(let i=0;i<n;i++)w.step();};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function near(a,b=0,tol=1e-6){
 assert(Math.abs(a-b)<tol,`Expected ${a} within ${tol} of ${b}`);
}
function launch(){
 w.resetRun();w.onReturnPost(()=>{});step(12);assert(w.borrowFlight());
 w.shiftHeron({tail:1,port:1,starboard:1,neck:1});
 w.standAtFinch('heart');Object.assign(w.unsent,{mask:7,solved:true});
 assert(w.leavePerch());assert(w.skipWingRise());return bird.flight;
}
function reload(){
 const file=w.packJourney(w.snapshot());assert(file);
 assert(w.loadRecord(w.unpackJourney(file)));return bird.flight;
}

test('Against a swept and tapered wing, interior, diagonal edge and corner distances stay exact in a bank',()=>{
 launch();IN.x=-1;IN.y=.46;step(89);
 for(const p of bird.pages.filter(p=>p.side)){
    const inside=w.midSheet(p,.31,3.5);
    near(w.swiftDistance(p,inside,{}),12.25);
    const hit=w.closestPage(inside,{},true);
    assert.equal(hit.page,p);near(hit.dist,3.5);
    const u=p.span,a=p.sweep+p.b1-p.b0,d=Math.hypot(a,u);
    // A point six metres outside the long edge and eight metres above it.
    const edge=w.sheetSpot(p,u*.5-6*a/d,8,p.b0+a*.5+6*u/d);
    near(w.swiftDistance(p,edge,{}),100);
    // Move outside the far corner along the bisector of both normals.
    const x=1-a/d,z=u/d;
    const corner=w.sheetSpot(p,u+3*x,-4,p.sweep+p.b1+3*z);
    near(w.swiftDistance(p,corner,{}),16+9*(x*x+z*z));
 }
});
test('Lead velocity agrees with independent samples of each moving flight path',()=>{
 for(const q of flocks)for(const t of [0,.125,19.317,166.71,3099.4]){
    const p=w.swiftPath(q,t),a=w.swiftPath(q,t-.0001),b=w.swiftPath(q,t+.0001);
    for(const k of ['x','y','z'])near((b[k]-a[k])/.0002,p['v'+k],.0001);
 }
});
test('A manual turn or walking releases the pilot. Quiet mode disables the call, a pin resumes it',()=>{
 const b=launch();step(36);
 assert(!w.setSwiftPin(12));assert(!w.setSwiftPin('0'));
 assert(w.setSwiftPin(2));assert(w.followSwifts());
 assert.equal(w.swiftTarget(b).flock,flocks[2]);
 const before=w.migrationRecord(),inputs={...IN};
 const autopilot=w.interceptSwift(b);
 assert(Math.abs(autopilot.x)<=1&&Math.abs(autopilot.y)<=1);
 assert.deepEqual(w.migrationRecord(),before);assert.deepEqual(IN,inputs);
 IN.x=.2;step(1);assert(!b.pursuit);
 IN.x=0;IN.use=1;step(1);assert(b.pursuit);
 IN.grab=1;step(1);assert(!b.pursuit&&b.walk);assert(!w.followSwifts());
 assert(w.seizeHelm());r.quiet=true;
 assert(!w.followSwifts());assert(!w.swiftTarget(b));
 assert(w.setSwiftPin(0));assert(!r.quiet);
 assert(w.followSwifts());step(100);
 const next=reload();assert(next.pursuit);
 assert.equal(w.swiftTarget(next).flock,flocks[0]);
});
test('A right wingtip catch uses the actual nearest surface before the wingbeat changes its shape',()=>{
 for(const quiet of [false,true]){
    const b=launch(),events=[];r.quiet=quiet;
    w.onReturnPost((kind,k,tip)=>events.push([kind,k.page.name,tip]));
    let time=0;
    for(let i=0;i<1320;i++){
       IN.x=i<24?-1:0;IN.y=i<636?1:0;
       const k=b.leads[0];
       if(!time&&k.dist<=w.wingCall-2&&k.page?.name==='starboard3'){IN.jump=1;time=i;}
       w.step();
    }
    assert(time>0&&b.beats===1&&!b.pursuit);
    assert.deepEqual(events,quiet?[]:[['collect','starboard3',true]]);
    assert.equal(r.mask,quiet?0:1);
    assert.equal(r.tips,r.mask);
    const before=w.replyRecord();reload();assert.deepEqual(w.replyRecord(),before);
    if(!quiet)assert(!w.setSwiftPin(0));
 }
});
test('Old or damaged records cannot award an unearned answer, companion or wingtip',()=>{
 const empty=w.readReply(null,true);
 const bogus={mask:7,read:true,quiet:true,companion:true,tips:7};
 assert.deepEqual(w.readReply(bogus,false),empty);
 assert.deepEqual(w.readReply({mask:8,read:true,tips:-2,pin:'a'},true),empty);
 const partial=w.readReply({...bogus,mask:5,pin:0},true);
 assert.deepEqual(partial,{mask:5,read:false,quiet:true,companion:true,tips:5,pin:1});
 launch();
 const f=w.heronRecord();
 f.reply=partial;Object.assign(f.fly,{walk:true,answer:3.5,pursuit:true});
 const cleaned=w.readHeronRecord(f,false);
 assert.equal(cleaned.fly.answer,0);assert.equal(cleaned.fly.pursuit,false);
 f.mask=5;const lost=w.readHeronRecord(f,false);
 assert(!lost.solved&&!lost.fly);assert.deepEqual(lost.reply,empty);
});
test('The reply can be resumed, skipped and seen again. Its gift persists after docking and returning home',()=>{
 const b=launch();step(72);
 assert(!w.canReply()&&!w.sendReply()&&!w.sendReply(true));
 Object.assign(r,{mask:7,tips:2,pin:-1});
 assert(!w.sendReply()&&!w.sendReply(true));
 assert(w.openWingWalk());step(60);
 for(let i=0;i<1600&&!w.canReply();i++){
    const goal=w.tailSign();
    IN.cam=Math.atan2(P.x-goal.x,P.z-goal.z);IN.y=1;IN.sprint=true;w.step();
 }
 IN.y=0;IN.sprint=false;assert(w.canReply());assert(w.sendReply());
 assert(b.walk&&b.answer>0&&!r.read);
 const events=[];w.onReturnPost((type,replay)=>events.push([type,replay]));
 step(825);
 const next=reload();near(next.answer,b.answer);near(next.signed.u,b.signed.u);
 assert(!w.sendReply(true));IN.drop=1;step(1);assert(r.read&&w.atHelm());
 assert(w.sendReply(true));step(400);IN.jump=1;step(1);
 assert(!w.finishReply());
 assert.deepEqual(events,[['answered',false],['sign',undefined],['answered',true]]);
 assert(w.moorHeron());assert(!reload()&&r.read&&r.tips===2);
 assert(!w.pipLetter());assert(w.closeFinch());assert(w.canBringPip());
 r.companion=false;reload();assert(!w.canBringPip()&&r.read);
 r.companion=true;reload();assert(w.canBringPip());
});


test('Pip searches all six letters without collecting them or changing the map. A cliff deflects the lead',()=>{
 w.resetRun();step(12);const first=w.LETTERS[0];
 Object.assign(P,{x:first.x,y:first.y,z:first.z});assert(!w.pipLetter());
 Object.assign(r,{mask:7,pin:-1,read:true});
 for(const q of w.LETTERS){
    Object.assign(P,{x:q.x-5,y:q.y+2,z:q.z+8});w.trip.focus=q.id;
    const before=JSON.stringify(w.snapshot());
    assert.equal(w.pipLetter(),q);
    const k=w.pipLead(q);assert(k.open>0&&k.open<=1);
    const x=k.x-P.x,y=k.y-P.y-1.36,z=k.z-P.z,d=Math.hypot(x,y,z);
    assert(d>0&&d<7.6);
    const hit=w.rayHit(P.x,P.y+1.36,P.z,x/d,y/d,z/d,d+1);
    assert(hit>d+.44);assert.equal(JSON.stringify(w.snapshot()),before);
    STAT.found.push(q.id);assert.notEqual(w.pipLetter(),q);STAT.found.pop();
    P.x=q.x-48;assert.equal(w.pipLetter(),q);w.trip.focus='';assert.notEqual(w.pipLetter(),q);
 }
 Object.assign(P,{x:-56,y:w.groundAt(-56,98),z:98});
 const k=w.pipLead(first);
 assert(k.open<1||Math.abs((k.z-P.z)*(first.x-P.x)-(k.x-P.x)*(first.z-P.z))>1||k.y>P.y+4.9);
 r.companion=false;assert(!w.pipLetter());r.companion=true;
 w.trip.kind='daily';assert(!w.pipLetter());w.trip.kind='adventure';
});
test('The swift hash visits each close pair once, and the matching forces balance',()=>{
 const b=launch();step(37);const birds=w.makeSwarm(),v=birds.list;
 birds.update(b);
 let close=0;
 for(let i=0;i<v.length;i++)for(let j=0;j<i;j++)if(distance(v[i],v[j])<5.9)close++;
 step(3);birds.update(b);
 assert(close>0);assert.equal(birds.pairs,close);
 assert(birds.checks<(v.length*(v.length-1)/2)*.1);
 for(const a of ['ax','ay','az'])near(v.reduce((sum,s)=>sum+s[a],0));
});
test('At 15 and 60 frames per second all 432 birds converge on 14 moving folds without affecting the ride',()=>{
 const results=[];
 for(const stride of [8,2]){
   const b=launch(),birds=w.makeSwarm(),v=birds.list;
   assert.equal(v.length,432);assert.equal(new Set(v.map(a=>a.slot.page)).size,14);
   assert.equal(new Set(v.map(a=>[a.slot.page.name,a.slot.u,a.slot.v].join(','))).size,432);
   Object.assign(r,{mask:7,read:true,pin:-1});
   assert(w.sendReply(true));
   let total=0,num=0,peak=0,maxPairs=0;
   for(let i=0;i<18*120;i+=stride){
      step(stride);birds.update(b);
      if(b.answer>9.85&&b.answer<14){
         near(birds.twin,1);
         maxPairs=Math.max(maxPairs,birds.checks);
         for(const s of v){
            const d=Math.hypot(s.tx-s.x,s.ty-s.y,s.tz-s.z);
            assert(Number.isFinite(d));peak=Math.max(peak,d);total+=d;num++;
         }
      }
   }
   assert(num>0&&total/num<1&&peak<4,JSON.stringify({stride,mean:total/num,peak}));
   assert(maxPairs>0&&maxPairs<10000);
   results.push(w.migrationRecord());
 }
 assert.deepEqual(...results);
});
