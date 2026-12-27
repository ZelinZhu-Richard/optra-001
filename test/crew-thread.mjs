import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';

const C=crewBoot(),K=C.CREW_KEY;
function court(person=true,foes=[['dummy',0,0]],front=0,hand=0){
 const q=C.crewNew({field:C.crewCourt(23.7),foes,front,hand});
 const p=i=>C.crewThreadPlayer(q,i),t=C.crewThreadJoin(q,front^1,person);
 const step=(a={},partner={})=>C.crewStep(q,{...a,partner});
 const run=(n,...input)=>{while(n--)step(...input);};
 const place=(a,x,z,y=0)=>Object.assign(a,{x,y,z,ox:x,oy:y,oz:z});
 return {q,t,p,step,run,place,a:p(0),b:p(1),o:q.foes[0]};
}
test('Two independent sticks, two dodge costs and simultaneous handoffs. One hit-stop clock.',()=>{
 const {q,t,step,run,a,b,p}=court();
 run(24,{y:1},{y:-1});
 assert.ok(a.z<5&&b.z>7);
 step({tap:K.evade},{tap:K.skill});
 assert.equal(q.vigor,78);assert.equal(t.other.vigor,100);
 assert.equal(a.action.key,'dodge');assert.equal(b.action.key,'skill');
 assert.ok(b.skill>0&&a.skill===0&&t.side===0);
 run(163);C.crewFreeze(q,9);
 const old=q.t;
 step({tap:K.handoff},{tap:K.handoff});run(8);
 assert.equal(q.t,old);assert.equal(q.hand,0);
 step();
 assert.equal(q.stats.handoffs,2);assert.equal(q.hand,3);
 assert.equal(C.crewRole(p(0)),4);assert.equal(C.crewRole(p(1)),5);
 assert.equal(t.side,0);
 assert.throws(()=>C.crewThreadSide(q,1,()=>{throw Error('interrupt');}));
 assert.equal(t.side,0);assert.equal(C.crewLead(q),p(0));
});
test('A courier cannot take a partner’s colour, even on a tag or a rescue',()=>{
 for(let i=0;i<4;i++)for(const hand of [0,15]){
   const {q,t,p,step,run}=court(true,[],i,hand);
   assert.equal(C.crewThreadJoin(q,2),false);
   step({tap:C.CREW_TAGS[i^1]},{tap:C.CREW_TAGS[i]});
   assert.equal(p(0).slot,i);assert.equal(p(1).slot,i^1);
   assert.equal(C.crewTag(q,i^1),false);
   step({tap:K.next},{tap:K.prev});
   assert.equal(p(0).slot,i^2);assert.equal(p(1).slot,i^3);
   run(91);
   const o={x:1,y:0,z:0,id:94,hp:300};
   C.crewHurt(q,p(1),o,{power:99999});
   assert.equal(p(1).slot,i^1);
   assert.equal(p(0).slot,i^2);assert.equal(t.side,0);
 }
});
test('One shared enemy arc can hit both capsules once and neither twice',()=>{
 const {q,o,a,b,place}=court(true,[['snip',0,0]]);
 place(a,-.91,1.433);place(b,.95,1.64);
 const plan=C.crewPlan(q,o,'cross');o.phase='attack';plan.age=plan.wind;
 C.crewFoeFire(q,o);
 assert.ok(a.hp<a.max&&b.hp<b.max);
 const pre=[a.hp,b.hp];a.safety=b.safety=0;
 C.crewFoeFire(q,o);assert.deepEqual([a.hp,b.hp],pre);
 assert.equal(plan.both,3);assert.equal(plan.spent,true);
});
test('A shot led at one seat can be intercepted by the other, once',()=>{
 const {q,o,a,b,place}=court(true,[['quill',0,0]]);
 place(a,0,9);place(b,0,5);
 const shot=C.crewShot(q,o,a,{power:123},{speed:38,r:.21});
 assert.equal(shot.bait,0);
 for(let i=0;i<44;i++)C.crewArrows(q);
 assert.equal(a.hp,a.max);assert.ok(b.hp<b.max);
 assert.equal(q.shots.length,0);
});
test('A lone survivor can lift the other courier by staying close. Both down ends a run.',()=>{
 const {q,t,o,p,place,run}=court(true);
 q.heroes[2].hp=q.heroes[3].hp=0;
 C.crewHurt(q,p(0),o,{power:10099});
 assert.ok(t.down[0]);assert.equal(q.outcome,null);run(141);assert.equal(p(0).hp,0);
 place(p(1),p(0).x,p(0).z+1.04);run(125);
 assert.equal(q.stats.rescues,1);assert.ok(p(0).hp>0);assert.equal(t.down[0],0);
 for(let i=0;i<2;i++){
    const h=p(i);h.safety=0;C.crewHurt(q,h,o,{power:10099});
 }
 assert.equal(q.outcome,'lost');
});

test('The ribbon catches a fast moving needle between poses and clears a jump and a same-side miss',()=>{
 const {q,t,o,a,b,place}=court(true);
 place(a,-4,0);place(b,4,0);
 C.crewThreadString(q,true);
 const needle={...o,z:3.7,oz:-3.7,r:.094};
 assert.equal(C.crewThreadTouch(t,needle),true);
 assert.equal(C.crewThreadTouch(t,{...needle,oz:3.7}),false);
 assert.equal(C.crewThreadTouch(t,{...needle,y:3,oy:3}),false);
 assert.equal(C.crewThreadTouch(t,{...needle,x:4.14,ox:4.14}),false);
 place(a,.5,-2.01);place(b,.7,2.02);C.crewThreadString(q,true);
 assert.equal(C.crewThreadTouch(t,{...o,x:-.85,ox:-.85,r:.34}),false);
});
test('Two live charges make one cut. Passive ink cannot charge the string again',()=>{
 const {q,t,a,b,o,place}=court(true,[['stamp',0,0,{hp:9001,shield:103}]]);
 place(a,-3.2,0);place(b,3.2,0);
 C.crewThreadString(q,true);
 C.crewThreadLight(q,a,o,{},61);C.crewThreadBeat(q);assert.equal(t.cuts,0);
 C.crewThreadLight(q,b,o,{passive:true},41);C.crewThreadBeat(q);assert.equal(t.cuts,0);
 C.crewThreadLight(q,b,o,{},91);C.crewThreadBeat(q);
 assert.equal(t.cuts,1);assert.equal(t.perfect,1);assert.equal(o.shield,0);
 assert.ok(o.hp<o.max&&o.open>0);
 assert.deepEqual(t.spark,[0,0]);assert.equal(q.stats.breaks,1);
 for(let j=0;j<315;j++)C.crewThreadBeat(q);
 assert.equal(t.cuts,1);
});
test('A local Cross-stitch requires two requests, lands on opposite sides and cannot chain itself',()=>{
 const {q,t,a,b,o,step,run}=court(true);
 step({tap:K.use});run(39);assert.equal(t.cross,null);assert.equal(t.pass,0);
 t.spark=[220,220];step({},{tap:K.use});assert.ok(t.cross);
 run(119);assert.equal(t.cross,null);assert.equal(t.cuts,1);
 assert.ok((a.x-o.x)*(b.x-o.x)+(a.z-o.z)*(b.z-o.z)<0);
 assert.equal(a.y,0);assert.equal(b.y,0);
 step({tap:K.use},{tap:K.use});assert.equal(t.cross,null);
 assert.equal(t.crosses,1);assert.ok(t.pass>200);
 run(707);assert.equal(t.crosses,1);assert.equal(q.thread.side,0);
});
test('A solo partner can find a flank, trigger a cut, finish a duet and recover the leader',()=>{
 const {q,t,run,a,b,o}=court(false);
 run(1100,{held:K.cut});
 assert.ok(t.cuts>=1);assert.ok(q.stats.duets>=1);
 assert.ok(t.split[0]>0&&t.split[1]>0);
 assert.ok(q.t>100&&q.t<q.real);
 b.safety=0;a.safety=0;q.heroes[2].hp=0;
 C.crewHurt(q,a,o,{power:50000});
 assert.equal(a.hp,0);
 run(855);assert.ok(a.hp>0);assert.equal(t.rescues,1);
});
test('Wrist anchors stay fixed during reversals, coincident knots, jumps and gusts',()=>{
 const {q,t,a,b,place}=court();
 let slack=0;
 for(let n=0;n<=1188;n++){
    q.clock=n;q.climate.windX=21.5*Math.sin(n*.071);q.climate.windZ=-16.7;
    const z=Math.sin(n*.042);
    place(a,9*z,2*z,3.71*Math.abs(z));place(b,-9*z,-1.128*z);
    if(n%161===0){t.spark[0]=t.spark[1]=511;}
    if(n%161===71)t.spark[1]=0;
    C.crewThreadString(q);
    const lo=C.crewThreadClasp(a,1),hi=C.crewThreadClasp(b,-1);
    assert.equal(t.silk.length,C.CREW_THREAD_STEPS+1);
    for(const key of ['x','y','z']){
       assert.equal(t.silk[0][key],lo[key]);
       assert.equal(t.silk.at(-1)[key],hi[key]);
    }
    slack=Math.max(slack,t.length-t.gap);
    assert.ok(t.silk.every(o=>o.y>=.1&&Number.isFinite(o.x+o.y+o.z)));
 }
 assert.ok(slack<1.757,slack);
});
test('all 48 leading duos retain disjoint colours through a double switch and handoff',()=>{
 let tried=0;
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    if(i%4===j%4)continue;
    const hand=(i>=4?1<<(i%4):0)|(j>=4?1<<(j%4):0);
    const q=C.crewNew({front:i%4,hand});
    assert.equal(C.crewThreadJoin(q,i%4,true),false);
    const t=C.crewThreadJoin(q,j%4,true);
    assert.ok(t);
    const lead=seat=>C.crewThreadPlayer(q,seat);
    assert.deepEqual([C.crewRole(lead(0)),C.crewRole(lead(1))],[i,j]);
    C.crewStep(q,{tap:K.next,partner:{tap:K.next}});
    const a=C.crewThreadMate(q,i%4),b=C.crewThreadMate(q,j%4);
    assert.equal(new Set([i%4,j%4,a,b]).size,4);
    assert.deepEqual([lead(0).slot,lead(1).slot],[a,b]);
    for(let f=0;f<99;f++)C.crewStep(q);
    C.crewStep(q,{tap:K.handoff,partner:{tap:K.handoff}});
    assert.deepEqual([C.crewRole(lead(0)),C.crewRole(lead(1))],[a+4,b+4]);
    tried++;
 }
 assert.equal(tried,48);
});

test('slack settles to a gentle arc with no folded or reverse segments',()=>{
 const {q,t,a,b,place}=court();
 place(a,-1.6,2);place(b,1.6,2);
 C.crewThreadString(q,true);
 for(let i=0;i<500;i++){q.clock++;C.crewThreadString(q);}
 const silk=t.silk;
 const m=silk[12],l=silk[0],r=silk[24];
 assert.ok(m.y<(l.y+r.y)*.5-.151);
 for(let k=1;k<silk.length;k++)assert.ok(silk[k].x>silk[k-1].x);
 assert.ok(t.length<t.gap+.31);
});
test('two players can answer one blow together, refresh their vault and bank its charge exactly once',()=>{
 const {q,t,a,b,run}=court();
 run(1,{tap:K.evade},{tap:K.evade});
 t.pass=439;t.rung=132;
 const o=q.foes[0],hit={power:221,kind:'sword'};
 for(const p of [a,b,a,b])C.crewHurt(q,p,o,hit);
 assert.equal(q.stats.perfect,2);assert.equal(t.paired,1);
 assert.equal(q.events.filter(e=>e.type==='inStep').length,1);
 assert.ok(C.crewThreadReady(t));
 assert.equal(t.pass,0);assert.equal(t.rung,0);
 assert.equal(t.split[0]+t.split[1],0);
});
test('the Tailorbird can knock out only the struck end on Tempest, through an unguarded hit',()=>{
 for(const [level,ward,loss] of [[0,0,false],[1,0,false],[2,510,false],[2,0,true]]){
    const {q,t,b}=court();q.level=level;q.ward=ward;
    const o=C.crewFoe(q,'tailor',0,-8,{aware:true});
    t.spark=[255,269];
    C.crewHurt(q,b,o,{power:92,kind:'wave'});
    assert.equal(t.spark[0],255);
    assert.equal(t.spark[1],loss?0:269);
    assert.equal(q.events.some(e=>e.type==='doused'),loss);
 }
});
test('a returning wave crosses the outside player first and can pass below a jump',()=>{
 const {q,t,a,b,place}=court();place(a,0,3);place(b,0,18,1.6);
 q.t=91;t.bird=C.crewFoe(q,'tailor',-2,-2,{aware:true});
 const w={kind:'wave',x:0,y:0,z:0,reach:23,back:true,hit:0,at:17,hitAt:q.t,span:118};
 t.waves=[w];
 const close=C.crewStormETA(q,w,a),far=C.crewStormETA(q,w,b);
 assert.ok(close>far&&far>0);assert.equal(C.crewStormRadius(w,0),23);
 const stamp=q.t;
 while(q.t<stamp+121){C.crewTailorStorm(q);q.t++;}
 assert.equal(a.hp<a.max,true);assert.equal(b.hp,b.max);
 assert.equal(w.hit,3);assert.equal(t.waves.length,0);
 assert.equal(q.events.filter(e=>e.kind==='wakeRing'&&e.type==='clear').length,1);
});
