import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot(undefined,C),S=W.quirePaper();
function invite(b,n){
 b.hart.rows[n-1][1]={clears:1,flags:1,best:3542,chain:0,damage:431};
}
function ride(rank=1,island=false,won=16383){
 const b=C.crewReadRecord();
 if(rank)invite(b,rank);
 if(island){
    const p=W.readCarbonLedger({visited:true,won,slots:[45,45,45,45],charge:100,lead:0});
    return C.crewCarbonBegin(S,b,p,{x:0,z:187,y:S.bed(0,187),yaw:0},{quiet:true});
 }
 const q=C.crewPortBegin(b);q.port.dialog=null;return q;
}
const h=C.crewLead;
function go(q,n,input={}){
 for(let i=0;i<n;i++)C.crewSeriesStep(q,typeof input==='function'?input(i):input);
 return h(q);
}
function target(q,r=7){
 const a=h(q),o=C.crewFoe(q,'dummy',a.x,a.z-r,{hp:12345,ceiling:a.y+.3,wait:999});
 return o;
}
function role(q,n){
 const i=n%4;
 if(n>=4)C.crewFlipHand(q,i);
 q.front=i;
 for(const a of q.roster)a.fade=a===h(q)?1:0;
 return h(q);
}
function tap(q,key,ticks=1){
 return go(q,ticks,i=>({tap:i?0:key}));
}
test('Follow both ferry paths, answer the same bell and return with the exact world and party',()=>{
 for(const island of [false,true]){
    const q=ride(0,island,0),c=q.carbon||q.port;
    assert.ok(!q.stag);
    go(q,107,i=>({x:1,y:1,tap:i===90?K.use:0}));
    assert.equal(c.dialog?.kind,'antlers');
    assert.equal(c.focus?.kind,'antlers');
    assert.equal(C.crewHartPause(q),null);
    c.dialog=null;
    c.threat=3;assert.equal(C.crewHartPause(q),null);
    c.threat=0;
    h(q).hp-=257;q.team=76;q.vigor=63;q.ward=19;
    const fields=()=>[q.t,q.clock,h(q).x,h(q).y,h(q).z,h(q).hp,q.ward,q.team,q.vigor,q.hand,c.ledger?.path,c.log.path];
    const before=fields(),trip=C.crewHartPause(q);
    assert.equal(trip.q,q);assert.equal(trip.rank,0);
    assert.equal(C.crewHartWake(trip),q);assert.ok(!q.stag);
    invite(q.book,1);
    assert.equal(C.crewHartWake(C.crewHartPause(q),true),q);
    assert.deepEqual(fields(),before);
    assert.equal(c.dialog,null);assert.equal(c.focus,null);
    assert.ok(q.stag.on);
    const riding=q.stag;
    invite(q.book,2);
    C.crewHartWake(C.crewHartPause(q),true);
    assert.equal(q.stag,riding);assert.equal(q.stag.rank,2);
    assert.deepEqual(fields(),before);
    assert.equal(q.book.hart.riding,island?2:1);
 }
});
test('Riding and waiting persist independently of island save progression',()=>{
 const q=ride(2);
 tap(q,K.mount,47);
 q.book.hart.stay=true;
 C.crewPortSave(q);
 const snapshot=()=>C.crewReadRecord(JSON.parse(JSON.stringify(q.book)));
 const fresh=C.crewPortBegin(snapshot());
 assert.ok(fresh.stag.on&&fresh.stag.rank===2);
 assert.ok(fresh.book.hart.stay);
 tap(q,K.mount,126);
 assert.equal(q.stag.on,false);
 assert.equal(q.stag.show,0);
 assert.equal(snapshot().hart.riding,0);
 q.book.hart.stay=false;
 go(q,140);
 assert.equal(q.stag.show,1);
 assert.ok(C.crewGap(q.stag.o,h(q))>1.77);
});
test('The brass saddle buys one extra midair bound, never free infinite jumps',()=>{
 for(const rank of [1,2]){
    const q=ride(rank);
    tap(q,K.mount,48);tap(q,K.jump,49);
    assert.ok(!h(q).ground);
    for(let i=0;i<rank;i++){
       assert.equal(q.stag.leaps,rank-i);
       assert.ok(tap(q,K.jump).vy>11.1);
       assert.equal(q.vigor,100-17*(i+1));
       go(q,48);
    }
    const vy=h(q).vy;
    assert.equal(q.stag.leaps,0);
    assert.ok(tap(q,K.jump).vy<vy);
    go(q,217);
    assert.ok(h(q).ground);assert.equal(q.stag.leaps,rank);
 }
});
test('Water costs stamina, exhaustion leads into swimming and the player can reach land',()=>{
 const q=ride(2,true);
 const a=go(q,710,i=>({y:1,yaw:Math.PI,tap:!i?K.mount:0}));
 assert.ok(q.stag.water>100&&q.stag.on&&q.vigor>0&&q.vigor<53);
 go(q,270,{y:1,yaw:Math.PI});
 assert.ok(!q.stag.on&&a.swim&&q.vigor===0);
 tap(q,K.mount,59);
 assert.ok(!q.stag.on);
 go(q,766,{y:1,yaw:0});
 assert.ok(!a.swim&&a.ground&&a.y>0);
});
test('An empty burst, unavailable travel or a blocked action leaves the rider in the saddle',()=>{
 const q=ride(),a=tap(q,K.mount,56);
 a.rushWait=182;a.skill=123;a.energy=0;
 for(const key of [K.chorus,K.burst,K.ride,K.skill]){
    tap(q,key);assert.ok(q.stag.on);assert.ok(!a.action&&!a.travel);
 }
 a.skill=0;tap(q,K.skill);
 assert.ok(!q.stag.on);assert.equal(a.action.key,'skill');
 const p=ride();tap(p,K.mount,60);
 assert.ok(tap(p,K.ride).travel);assert.ok(!p.stag.on);
});
test('A charge cannot hit the same opponent twice. Damage that breaks a shield can throw a rider',()=>{
 const q=ride(),o=target(q,3.482);
 const a=go(q,90,i=>({y:1,tap:i===0?K.mount:i===15?K.evade:0}));
 assert.equal(q.events.filter(e=>e.type==='strike'&&e.kind==='antler').length,1);
 assert.ok(q.stag.wait>0&&q.stag.on);
 q.ward=200;q.wardLeft=90;a.safety=0;
 C.crewHurt(q,a,o,{power:91});assert.ok(q.stag.on);
 a.safety=0;C.crewHurt(q,a,o,{power:310});
 assert.ok(!q.stag.on);assert.ok(q.stag.rest>150);
 tap(q,K.mount);assert.ok(!q.stag.on);
});
test('All eight riders can loose a coloured volley and finish with one landing shockwave',()=>{
 for(let i=0;i<8;i++){
    const q=ride(),a=role(q,i),o=target(q,3.2);
    tap(q,K.mount,38);tap(q,K.cut,56);
    assert.ok(q.stats.hits&&q.stats.shots&&q.stats.damage);
    assert.equal(o.coat,i%4);
    assert.equal(h(q),a);assert.ok(q.stag.on);
    tap(q,K.heavy,145);
    assert.equal(q.events.filter(e=>e.type==='bellDrop').length,1);
    assert.equal(q.events.filter(e=>e.type==='strike'&&e.kind==='chime').length,1);
    assert.ok(!q.stag.on&&!q.stag.drop);
 }
});
test('A midair handoff keeps the one mount, the leap stock, the trail and the active courier',()=>{
 const q=ride(2);
 tap(q,K.mount,62);
 const s=q.stag;
 tap(q,K.jump,39);
 tap(q,K.jump,7);
 const rise=h(q).vy;
 tap(q,K.handoff);
 assert.equal(C.crewRole(h(q)),4);
 assert.equal(q.stag,s);assert.ok(s.on);
 assert.equal(s.leaps,1);
 assert.ok(h(q).vy>rise-.31);
 assert.equal(q.roster.filter(a=>a.fade>0).length,1);
 go(q,38);tap(q,C.CREW_TAGS[1]);
 assert.equal(C.crewRole(h(q)),1);
 assert.equal(q.stag,s);assert.ok(s.on);
});


test('On a full-speed banked ride the boots meet both irons, legs stay in reach and each gallop has a flight phase',()=>{
 const q0=ride(2),v=C.crewStage(q0.field,1);
 try{
    for(let roleID=0;roleID<8;roleID++){
       const q=roleID?ride(2):q0,a=role(q,roleID),s=q.stag,g=C.crewCuttings[roleID];
       C.crewReadyPortrait({q,view:v});
       let flight=0,contact=0;
       for(let i=0;i<325;i++){
          const turn=Math.max(0,i-198)*.031;
          go(q,1,{x:Math.sin(turn),y:Math.cos(turn),tap:i===0?K.mount:i%139===60?K.evade:0});
          assert.ok(s.on);
          if(i<35)continue;
          C.crewShowActors(v,q);
          const r=v.heroes[q.front].j,j=v.stag.j,m=s.o.track;
          for(const d of [-1,1]){
             const boot=r['foot'+d].getWorldPosition(C.crewV());
             const iron=j['iron'+d].localToWorld(C.crewV(0,.032,.064));
             assert.ok(Math.abs(boot.distanceTo(iron)-g.sole)<.013);
          }
          if(m.fast&&m.blend>.91&&m.legs.every(b=>!b.plant))flight++;
          for(let k=0;k<4;k++){
             const leg=m.legs[k],shoe=j['shoe'+k].getWorldPosition(C.crewV());
             if(m.fast&&m.blend>.91&&leg.plant){
                contact++;
                assert.ok(Math.hypot(shoe.x-leg.x,shoe.z-leg.z)<.135);
             }
             assert.ok(j['thigh'+k].scale.y<1.04&&j['shin'+k].scale.y<1.157&&j['pastern'+k].scale.y<1.456);
          }
       }
       assert.ok(flight>12&&contact>24);
       assert.equal(C.crewRole(a),roleID);
    }
 }finally{C.crewCloseStage(v);}
});


test('Eight different releases can earn all four mounted duets in either order',()=>{
 const kinds=new Set();
 for(let i=0;i<8;i++){
    const q=ride(),a=role(q,i);
    target(q);
    go(q,189,j=>({tap:j===0?K.mount:j===41?K.cut:C.crewStagLink(q,h(q))?K.handoff:0}));
    assert.equal(C.crewRole(h(q)),i^4);
    assert.equal(q.stats.duets,1);
    assert.equal(q.duetMask,1<<a.slot);
    assert.ok(q.stag.on&&q.stats.ranged>=2);
    const shot=q.events.find(e=>e.type==='shot');
    kinds.add(shot.kind);
    assert.equal(shot.role,i);
    assert.ok(q.events.find(e=>e.type==='saddleShot'&&e.relay&&e.role===(i^4)));
 }
 assert.equal(kinds.size,8);
});
test('No assist from a miss, late handoff, interrupted follow-up or unrelated colour',()=>{
 for(const result of ['miss','late','lost','switch']){
    const q=ride(),o=target(q);
    tap(q,K.mount,36);tap(q,K.cut);
    if(result==='miss')o.gone=true;
    go(q,result==='late'?98:31);
    if(result==='lost')o.gone=true;
    tap(q,result==='switch'?C.CREW_TAGS[2]:K.handoff,112);
    assert.equal(q.stats.duets,0);
 }
});
test('A travelling lance stays in line, a blade skips, and only confirmed contact powers up a character',()=>{
 for(const i of [0,2,4,5,6,7]){
    const q=ride(),a=role(q,i);
    const foes=[5.6,9.26,12.95,16.1].map(v=>target(q,v));
    go(q,163,j=>({tap:!j?K.mount:j===45?K.cut:i===5&&j===14?K.jump:0}));
    const inked=foes.filter(o=>o.coat===a.slot);
    assert.equal(inked.length,i===0?2:i===2?3:i===5?4:1);
    if(i>=4)assert.equal(a.pips,1);
    if(i===7)assert.ok(q.ward>0);
    if(i===6){
       go(q,154,{held:K.cut});
       assert.ok(q.stars&&q.stars.nodes.length===3);
    }
 }
});
test('The eight mounted projectiles fit the existing world-space effect batches',()=>{
 const q0=ride(2),v=C.crewStage(q0.field,1);
 try{
    for(let i=0;i<8;i++){
       const q=i?ride(2):q0;
       role(q,i);target(q,6.41);
       C.crewReadyPortrait({q,view:v});
       tap(q,K.mount,56);go(q,9,{held:K.cut});
       C.crewShowActors(v,q);C.crewFollow(v,q,1/60,1.574);
       const fx=C.crewFX(v,q);
       assert.ok([...fx.shots.values()].some(b=>b.rider===i));
       for(const batch of [fx.add,fx.paint]){
          assert.equal(batch.dropped,0);
          assert.ok(batch.P.subarray(0,batch.at*3).every(Number.isFinite));
          assert.ok(batch.C.subarray(0,batch.at*4).every(Number.isFinite));
       }
    }
 }finally{C.crewCloseStage(v);}
});


test('First impression stays out of the shore invitation, but answers an attack even from the bell',()=>{
 for(const rank of [0,2]){
    const q=ride(rank,true,0),a=h(q),p=C.crewAntlers(q),c=q.carbon;
    if(rank)tap(q,K.mount,63);
    for(let j=0;j<310&&C.crewGap(a,p)>2.6;j++)go(q,1,{y:1,yaw:C.crewYaw(a,p)});
    go(q,1080);
    assert.equal(c.threat,0);
    assert.equal(c.ledger.won,0);
    assert.equal(c.focus?.kind,'antlers');
    tap(q,K.use);assert.equal(c.dialog?.kind,'antlers');
    c.dialog=null;
    const o=q.foes[0];
    C.crewDeal(q,a,o,{kind:'quill',key:'quill',power:3,guard:0});
    go(q,4);
    assert.ok(c.threat>0);
    assert.ok(!c.focus);
 }
});

test('both red kites are reachable from new shores on foot and in the saddle. Return freezes the exact home position',()=>{
 for(const island of [true,false])for(const rank of [0,2]){
    const q=ride(rank,island,0),p=C.crewThreadPost(q),c=q.carbon||q.port;
    assert.ok(C.crewGap(C.crewAntlers(q),p)>p.r+3.175);
    if(!island){
       for(const bell of q.field.stops)assert.ok(C.crewGap(bell,p)>bell.r+p.r);
       assert.equal(C.crewFloor(q,p.x,p.z),32);
    }
    if(rank)tap(q,K.mount,68);
    for(let j=0;j<384&&C.crewGap(h(q),p)>2.48;j++)go(q,1,{y:1,yaw:C.crewYaw(h(q),p)});
    go(q,720);
    assert.equal(c.focus?.kind,'thread');assert.equal(c.threat,0);
    assert.equal(!!q.stag?.on,!!rank);
    go(q,1,{tap:K.use});assert.equal(c.dialog?.kind,'thread');
    c.dialog=null;
    const spot=()=>[h(q).x,h(q).y,h(q).z,h(q).yaw,q.clock,q.front,q.hand,...q.roster.map(a=>a.hp)];
    const before=spot(),pause=C.crewHartPause(q);
    assert.ok(pause);
    const side=C.crewSeries(q.book,C.crewThreadInfo(),{front:3,hand:15,person:true});
    assert.notEqual(q.field,side.field);assert.notEqual(h(q),h(side));
    go(side,40,{y:.8,held:K.cut,partner:{tap:K.handoff}});
    assert.equal(C.crewHartWake(pause),q);
    assert.deepEqual(spot(),before);assert.equal(!!q.stag?.on,!!rank);
    assert.equal(c.dialog,null);assert.equal(c.focus,null);
    c.threat=10;
    assert.equal(C.crewThreadVisit(q),false);
 }
});
test('Kite Relay only follows a winning save, adds real height and lands exactly one time',()=>{
 for(const island of [false,true]){
    const height=[];
    for(const won of [false,true]){
       const q=ride(0,island),book=q.book;
       if(won)Object.assign(book.thread.rows[1][1],{flags:1,clears:1});
       role(q,1);
       const start=h(q).y;
       let top=start,launch=0,fall=0;
       let cursor=q.serial;
       for(let i=0;i<670;i++){
          go(q,1,{tap:i===0||i===36||i===191?K.jump:i===57||i===105?K.handoff:0});
          top=Math.max(top,h(q).y);
          for(const e of q.events){
             if(e.id<=cursor)continue;
             if(e.type==='tow')launch++;
             if(e.type==='kitefall'){
                assert.ok(e.r>4.25&&e.r<6.49);fall++;
             }
          }
          cursor=q.serial;
       }
       assert.equal(launch,+won);assert.equal(fall,+won);
       assert.ok(!q.relay);assert.ok(h(q).ground);
       height.push(top-start);
    }
    assert.ok(height[1]>height[0]+3.5);
 }
});
