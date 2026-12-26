import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {standAtPost} from './sea_calls.mjs';

function visit(day='2026-12-25',t=0){
 const b=standAtPost('glass',day,t);
 b.grab();
 assert.equal(b.W.passage.id,'glass');
 assert.ok(b.W.beginCall());
 return b;
}
const perfect=[[0,1],[0,4,5,3],[0,4,8,6,7,3]];
const short=[[0,1],[1,2],[0,4,8,7,3]];
function course(b,moves=perfect){
 const {W}=b,p=W.passage;
 for(let i=0;i<3;i++){
    assert.equal(p.stamp,i);
    for(const k of moves[i])assert.ok(W.touchGlass(k));
    for(let t=0;t<120*10&&p.stamp===i;t++)b.tick();
    assert.equal(p.stamp,i+1);
 }
 assert.equal(p.stage,'won');assert.equal(W.callCount(),1);
 assert.ok(!W.weaving()&&!W.touchGlass(0));
 return p;
}
function copy(b){
 const n=new Bot('2027-03-16');
 const enc=b.W.packJourney(b.W.snapshot());
 assert.ok(enc&&enc.length<b.W.MAX_ARCHIVE_BYTES);
 const data=n.W.unpackJourney(enc);
 assert.ok(n.W.loadRecord(data));
 return n;
}
test('Each configuration keeps a path to the moon and the hint follows the actual incident light',()=>{
 const {W}=new Bot();
 let searched=0;
 for(const a of W.prisms){
    for(let start=0;start<(1<<a.mirrors.length);start++){
       searched++;
       let at=start,steps=0,trace=W.tracePrism(a,at);
       const seen=new Set();
       while(!trace.win){
          const k=W.prismHint(a,at);assert.ok(k>=0&&trace.trace.includes(k));
          assert.ok(!seen.has(at));seen.add(at);
          assert.ok(trace.path.length<=20);
          at^=W.flipPlate(a,k);trace=W.tracePrism(a,at);
          assert.ok(++steps<=12);
       }
       assert.equal(trace.path.at(-1),a.moon);
       assert.equal(W.prismHint(a,at),-1);
    }
 }
 assert.equal(searched,580);
});
test('Both lanes of the loom, first run, best turns, best seals, retry and an uninterrupted island',()=>{
 const b=visit(),{W,P}=b,p=W.passage;
 const post=JSON.stringify(W.journal.summit);
 const initial=W.clock,anchor={...p.anchor};
 b.idle(.66);assert.equal(p.elapsed,0);
 assert.ok(!W.touchGlass(-4)&&!W.touchGlass(2)&&!W.touchGlass(1.1));
 course(b);assert.equal(p.marks,7);assert.equal(p.turns,12);
 assert.ok(W.clock>initial+9);assert.equal(W.bestCall('glass').stars,3);
 assert.equal(W.bestCall('glass').turns,12);
 const n=copy(b);assert.ok(!n.W.passage&&n.W.ringing('glass'));assert.equal(n.W.bestCall('glass').turns,12);
 assert.ok(W.beginCall());
 assert.equal(p.stamp,0);assert.equal(p.reach.length,0);
 course(b,short);assert.equal(p.turns,9);assert.equal(p.marks,1);
 assert.equal(W.bestCall('glass').turns,9);assert.equal(W.bestCall('glass').stars,3);
 assert.ok(W.leaveCall());assert.equal(W.bestCall('glass').wins,2);
 assert.ok(W.knowsSkip());
 for(const k of ['x','y','z','matches','wet','stam'])assert.equal(P[k],anchor[k]);
 assert.equal(post,JSON.stringify(W.journal.summit));
});
test('Turn mirrors on foot, cancel a walk, obey the brass edges and save at the entrance when interrupted',()=>{
 const b=visit('2027-06-21',646),{W,IN,P}=b,p=W.passage;
 const stamp=p.mask;
 b.use();assert.equal(p.highlight,0);assert.ok(p.helpT>1);
 b.grab();assert.equal(p.mask,stamp);
 W.touchGlass(1);b.tick(6);assert.equal(p.reach.length,1);
 IN.x=-1;b.tick(65);assert.equal(p.reach.length,0);IN.x=0;
 b.grab();assert.equal(p.mask,stamp^1);
 b.grab();assert.equal(p.mask,stamp^1);
 IN.y=1;b.tick(146);IN.y=0;b.jump();b.idle(2.09);
 assert.equal(p.stamp,1);assert.equal(p.marks,1);
 for(const [x,y] of [[1,1],[-1,1],[-1,-1],[1,-1],[1,0]]){
    IN.x=x;IN.y=y;IN.sprint=true;b.tick(399);
    assert.equal(P.state,'ground');
    const [u,v]=W.seaFrame(W.glassPost,P.x,P.z);
    assert.ok(Math.abs(u-1.7)<=8.181&&Math.abs(v)<=8.181);
 }
 const n=copy(b);assert.ok(!n.W.ringing('glass')&&!n.W.passage);
 assert.ok(n.dist(p.anchor.x,p.anchor.z)<.1);assert.ok(!n.W.knowsSkip());
});
test('A linked mirror can be turned from either end and the red pins stay coupled',()=>{
 const b=visit('2027-02-02',187),w=b.W,p=w.passage;
 for(let i=0;i<2;i++){
    for(const k of perfect[i])w.touchGlass(k);
    b.idle(6);
 }
 assert.equal(p.stamp,2);
 const start=p.mask;w.touchGlass(1);b.idle(3);
 assert.equal(p.mask,start^p.loom.link);
 w.touchGlass(3);b.idle(3);assert.equal(p.mask,start);
});
function ready(h=1.01){
 const b=standAtPost('glass'),{W,P,IN}=b;
 W.journal.sea.chimes.glass={wins:1,stars:2,seals:3,turns:11,time:32.2};
 Object.assign(P,{x:226,z:219,y:W.seaLevel(226,219)+h,vz:-5.5,vy:-3,vx:1.2,stam:100,wet:.31,yaw:0,dive:0,state:'glide',airT:2});
 IN.cam=0;IN.y=1;W.skiff.catching=true;
 return b;
}
test('Skip is earned and water-bound, cannot affect climb, daily ascent, or ordinary sail controls',()=>{
 const b=ready(),{W,P}=b;
 assert.ok(W.canSkip());
 for(const kind of ['trial','daily']){W.trip.kind=kind;assert.ok(!W.canSkip());}
 W.trip.kind='adventure';
 for(const at of [{x:0,z:184},{stam:9},{state:'sail'},{state:'climb'},{state:'air'},{state:'swim'},{vy:5},{y:9},{fade:.1},{carry:{}}]){
    const restore={...P};Object.assign(P,at);assert.ok(!W.canSkip(),JSON.stringify(at));Object.assign(P,restore);
 }
 const matches=P.matches;delete W.journal.sea.chimes.glass;
 assert.ok(!W.canSkip());b.use();assert.equal(W.trip.reflection,0);assert.equal(P.matches,matches);
 for(let i=0;i<240&&!W.isSailing();i++)b.tick();
 assert.ok(W.isSailing());
});
test('A well-timed skip spends less stamina, keeps the boat and resumes the lift after a save',()=>{
 const fly=h=>{
   const b=ready(h),{W,P}=b,start=P.y;
   assert.ok(W.canSkip());b.use();b.tick(18);
   const cost=100-P.stam,w=W.trip.wake;
   assert.ok(P.vy>9&&!W.canSkip());
   const after=copy(b);
   assert.ok(after.W.skiff.catching&&after.W.trip.mirrorWait>1.8&&!after.W.canSkip());
   assert.equal(after.W.trip.reflection,W.trip.reflection);assert.equal(after.W.trip.skimming,w.perfect);
   let height=0;
   for(let i=0;i<500;i++){after.tick();height=Math.max(height,after.P.y-start);}
   assert.equal(after.W.trip.mirrorWait,0);assert.equal(after.W.trip.reflection,0);
   return {cost,height,perfect:w.perfect};
 };
 const a=fly(4.2),b=fly(1.71);
 assert.ok(a.height>7&&b.height>a.height+4);
 assert.ok(b.perfect&&!a.perfect&&b.cost<a.cost-5);
});
