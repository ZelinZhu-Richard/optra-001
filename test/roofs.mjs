import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {circleBell} from './sea_calls.mjs';
import {climbKites} from './choir_flight.mjs';
import {raiseStars} from './library_voyage.mjs';
import {firstBook,ports,ride} from './roof_course.mjs';

test('Walk from Flyleaf, light the lamp, take fifteen gold pages through all four instruments and return to Quire',()=>{
 const b=firstBook(),g=b.W,log=g.journal.sea;
 const letter=JSON.stringify(g.journal.summit);
 const trail=JSON.stringify(g.STAT.track);
 const events=[];
 g.onChime((e,p)=>{if(p.id==='roofs')events.push(e);});
 b.grab();
 for(const to of ports){
    assert.equal(g.passage.to,to);
    const before=JSON.stringify(log.chimes);
    const p=ride(g,{silver:true});
    assert.equal(JSON.stringify(log.chimes),before,'a ride cannot award a chime');
    assert.ok(g.validRecord(g.snapshot()));
    assert.equal(g.P.state,'ground');
    assert.equal(g.P.y,g.groundAt(g.P.x,g.P.z));
    assert.deepEqual(g.P.safe,[[g.P.x,g.P.y,g.P.z]]);
    b.idle(.1);
    if(to==='lamp')break;
    assert.ok(log.stations.includes(to));
    assert.equal(g.callAtPost()?.post.id,p.to);
    b.grab();
    assert.equal(g.passage.id,to);
    assert.ok(!g.roofBoard()&&g.beginCall());
    assert.ok(!g.roofBoard());
    const q=g.passage;
    if(to==='bell')circleBell(b);
    if(to==='glass'){
       const notes=[[0,1],[0,4,5,3],[0,4,8,6,7,3]];
       for(const [n,seq] of notes.entries()){
          for(const j of seq)assert.ok(g.touchGlass(j));
          for(let k=0;k<1200&&q.stamp===n;k++)b.tick();
          assert.equal(q.stamp,n+1);
       }
    }
    if(to==='rook')assert.ok(climbKites(b).won);
    if(to==='hush')assert.equal(raiseStars(b).caught,15);
    assert.equal(q.stage,'won');
    assert.ok(g.ringing(to)&&g.roofFromPost(q));
    assert.ok(g.validRecord(g.snapshot()));
    assert.ok(g.roofBoard());
 }
 assert.ok(g.roofFromLamp()&&log.aurora);
 assert.equal(g.roofNext('lamp'),'bell');
 assert.equal(events.filter(v=>v==='read').length,15);
 assert.equal(events.filter(v=>v==='shore').length,5);
 assert.ok(events.includes('answer')&&!events.includes('hook'));
 assert.equal(JSON.stringify(g.journal.summit),letter);
 assert.equal(JSON.stringify(g.STAT.track),trail);
});

test('The gold bookmark belongs only to an available, on-foot adventure after ignition',()=>{
 const b=firstBook(),{W:g,P,IN}=b;
 for(const [o,key,value] of [
    [g.STAT,'done',0],[g.trip,'kind','daily'],[g.trip,'kind','postcard'],[g.trip,'trial',2],
    [P,'state','air'],[P,'on',{}],[P,'carry',{}],[P,'fade',.1],[P,'stun',.1],[P,'stam',0],
    [P,'tumble',.1],[P,'match',1],[P,'burning',.1],[P,'tired',true],[P,'y',P.y+1.1],[P,'x',P.x+7]
 ]){
    const old=o[key];o[key]=value;
    assert.ok(!g.roofFromLamp()&&!g.roofBoard(),key);
    o[key]=old;
 }
 for(const k of ['jump','use','drop','cast']){
    IN[k]=1;assert.ok(!g.roofBoard());IN[k]=0;
 }
 assert.equal(g.passage,null);
 assert.ok(g.roofBoard());
 assert.ok(!g.roofBoard());
});

test('Falling, riding, restarting and leaving all use the same shore. A saved crossing opens there on another date',()=>{
 const b=firstBook(),g=b.W;
 const a=g.snapshot(),loaded=boot('2027-01-11');
 b.grab();
 const p=g.passage,w=p.runner;
 const reopen=now=>{
    const file=g.packJourney(now);
    assert.ok(loaded.loadRecord(loaded.unpackJourney(file)));
    assert.equal(loaded.passage,null);
    assert.ok(Math.hypot(loaded.P.x-now.P.x,loaded.P.z-now.P.z)<.001);
    // Existing saves reopen a few centimetres above a safe foothold.
    assert.ok(Math.abs(loaded.P.y-now.P.y)<.12);
    for(let i=0;i<24;i++)loaded.step();
    assert.equal(loaded.P.state,'ground');
 };
 const check=()=>{
    const now=g.snapshot();
    for(const k of ['x','y','z','yaw','stam','max','matches'])assert.equal(now.P[k],a.P[k],k);
    assert.equal(now.flight.roofs,undefined);
    reopen(now);assert.ok(loaded.roofFromLamp());
    assert.deepEqual(loaded.journal.sea.chimes,{});
 };
 check();
 b.tick(g.roofMount-p.tick);assert.equal(w.on,g.roofFirst);
 b.use();assert.ok(p.far);
 b.IN.y=-1;
 for(let i=0;i<480&&!w.catch;i++)b.tick();
 assert.ok(w.catch&&p.falls===1);
 const initialFall=p.tick;
 check();b.idle(g.roofCatchTicks*g.STEP);
 assert.equal(p.tick-initialFall,g.roofCatchTicks);
 assert.equal(w.on,g.roofFirst);assert.ok(!w.catch);
 assert.ok(g.beginCall());
 assert.equal(p.tick,0);assert.equal(p.falls,0);assert.ok(!p.far);
 let mid=false,end=false;
 ride(g,{ribbon:true,sample:q=>{
    if(!mid&&q.stamp===1){mid=true;check();}
    if(!end&&q.launch>113){end=true;check();}
 }});
 assert.ok(mid&&end);
 assert.equal(g.callAtPost().post.id,'bell');
 const shore=g.snapshot();
 reopen(shore);
 assert.equal(loaded.callAtPost()?.post.id,'bell');
 b.grab();assert.ok(!g.roofFromPost(g.passage));
 g.journal.sea.chimes.bell={time:61,wins:1,stars:2,seals:3};
 assert.ok(g.roofBoard());
 const transfer=g.passage;
 b.tick(g.roofMount+1);b.grab();b.tick(16);
 assert.ok(transfer.runner.hop);
 const midVoyage=g.snapshot();
 assert.equal(midVoyage.P.x,shore.P.x);
 reopen(midVoyage);
 assert.equal(loaded.callAtPost()?.post.id,'bell');
 assert.ok(g.leaveCall());
 assert.equal(g.P.x,shore.P.x);assert.equal(g.P.z,shore.P.z);
 assert.ok(g.ringing('bell')&&!g.ringing('glass'));
});

test('The route points at the next missing note or resumes the circuit once every post is lit',()=>{
 const g=boot(),posts=ports.slice(0,4);
 for(let mask=0;mask<16;mask++){
    const chimes=Object.fromEntries(posts.filter((_,i)=>mask&(1<<i)).map(id=>[id,true]));
    for(const from of ['lamp',...posts]){
       const to=g.roofNext(from,{chimes});
       assert.notEqual(from,to);
       if(from==='hush'){assert.equal(to,'lamp');continue;}
       const missing=posts.find(id=>id!==from&&!chimes[id]);
       assert.equal(to,missing||(chimes.hush?posts[posts.indexOf(from)+1]:'hush'));
    }
 }
});

test('Every ribbon path clears the intervening buildings and finishes on the printed book',()=>{
 const g=boot(),B=g.roofBooks,seen=new Set();
 let probes=0,starts=0;
 for(const letters of Object.values(g.roofLetters))for(let stamp=0;stamp<=3;stamp++)for(const a of B){
    for(const dx of [-1,-.5,0,.5,1])for(const dz of [-1,-.5,0,.5,1]){
       const x=a.x+dx*(a.r+.1),z=a.z+dz*(a.d+.1);
       if(!g.roofInside(a,x,z,.112)||B.some(b=>b.y>a.y+.024&&g.roofInside(b,x,z,.22)))continue;
       const w={...g.roofRunner(),on:a.id,last:a.id,x,z,y:a.y};
       const p={letters,stamp,runner:w,lit:0,marks:0};
       const goal=g.roofTarget(p);
       starts++;
       for(let k=0;k<6&&w.on!==goal;k++){
          const target=g.roofLink(p);
          assert.ok(target);
          const key=[w.x,w.y,w.z,target.id].join('/');
          g.roofStepLocal(p,0,0,false,true);
          const h=w.hop;
          assert.equal(h.id,target.id);
          if(seen.has(key))h.tick=h.span-1;
          seen.add(key);
          while(w.hop){
             const at=g.roofSwingAt(h,(h.tick+1)/h.span);
             g.roofStepLocal(p,1,-1,true,true);
             assert.ok(Math.hypot(at.x-w.x,at.y-w.y,at.z-w.z)<1e-10);
             for(const wall of B){
                if(w.y+.025<wall.y)assert.ok(!g.roofInside(wall,w.x,w.z,.173));
             }
             probes++;
          }
          assert.equal(w.on,target.id);
          assert.equal(w.y,target.y);
       }
       assert.equal(w.on,goal);
       assert.equal(p.marks,0);
       if(goal!==a.id&&stamp<3)assert.equal(p.stamp,stamp+1);
    }
 }
 assert.ok(starts>=6800&&seen.size>=2000&&probes>250000);
});

test('Silver includes both edges of the window and gives only one answer per breath',()=>{
 const g=boot();
 const p={leaving:true,launch:0,stanza:true,depart:367,answer:-1};
 for(let n=0;n<4;n++){
    for(let i=0;i<g.roofPulse;i++){
       p.tick=p.depart+n*g.roofPulse+i;
       assert.equal(!!g.roofCall(p)?.open,i>=g.roofSilver&&i<=g.roofClose);
       p.answer=n;
       assert.ok(!g.roofCall(p)?.open);
       p.answer=n-1;
    }
 }
 p.launch=1;assert.equal(g.roofCall(p),null);
});

test('Answering on silver speeds the real crossing. The same shore and first instrument wait for either rider',()=>{
 const results=[false,true].map(silver=>{
    const b=firstBook(),g=b.W;
    b.grab();
    const p=ride(g,{ribbon:true,silver});
    assert.equal(p.strokes,+silver);
    assert.equal(g.callCount(),0);
    assert.equal(g.callAtPost().post.id,'bell');
    assert.deepEqual(g.journal.sea.stations,['bell']);
    return {tick:p.tick,x:g.P.x,y:g.P.y,z:g.P.z};
 });
 const [{tick:slow,...a},{tick:fast,...b}]=results;
 assert.ok(fast+50<slow);assert.deepEqual(a,b);
});
