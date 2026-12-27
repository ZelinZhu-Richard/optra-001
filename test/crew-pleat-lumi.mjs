import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {harbour,meetLumi,rescue} from './crew-pleat-visit.mjs';

const C=crewBoot(),K=C.CREW_KEY,point=C.CREW_PLEAT;

test('the two swept contact tests find crossing, skew, cap, moving, parallel and degenerate cases',()=>{
 const p={},dist=(...v)=>C.crewCordDistance(...v,p);
 assert.equal(dist(-2,3,4,2,3,4,0,1,4,0,6,4),0);
 assert.equal(dist(-2,3,3,2,3,3,0,1,4,0,6,4),1);
 assert.equal(dist(0,2,0,1,2,0,3,1,0,4,1,0),5);
 assert.equal(dist(0,2,0,2,2,0,3,1,0,1,1,0),1);
 assert.equal(dist(1,2,4,1,2,4,1,2,0,1,2,8),0);
 assert.equal(dist(1,2,4,1,2,4,1,3,5,1,3,5),2);
 assert.equal(dist(1,2,0,1,2,8,1,3,4,1,3,4),1);
 const line={cut:-1,nodes:Array.from({length:C.CREW_CORD+1},(_,i)=>({x:3,y:22-i,z:0,ox:-3,oy:22-i,oz:0}))};
 const old={x:.09,y:13.61,z:0},edge={x:.09,y:13.61,z:1};
 const hit=C.crewCordSweep(line,old,edge,old,edge,.26);
 assert.equal(hit.cell,8);
 assert.ok(hit.time>.37&&hit.time<.56);
 const far={x:.09,y:13.61,z:1.41};
 assert.ok(!C.crewCordSweep(line,far,far,far,far,.26));
 line.cut=12;
 assert.ok(!C.crewCordSweep(line,old,edge,old,edge,.26));
});

test('Lumi is unlocked by all four lamps. Her moorings stay attached while the city folds',()=>{
 const r=harbour(C,{raw:{pleat:{lit:14,shape:0}}});
 const {q,book,wait,ward}=r;
 assert.ok(!C.crewLumiMeet(q));
 wait(27,K.use);
 assert.ok(ward(0).move||ward(2).move);
 book.pleat.lit=15;
 wait(1,K.use);
 const m=q.pleat.active;
 assert.equal(m.mode,'call');
 assert.ok(q.field.pleat.wards.every(b=>!b.move));
 const shape=book.pleat.shape;
 let sweeps=0;
 for(let i=0;i<2271;i++){
    r.tick();
    if(i%9)continue;
    for(const line of m.lines){
       const a=line.nodes[0],b=line.nodes.at(-1);
       assert.ok(Math.hypot(a.x-m.pose.x,a.z-m.pose.z)>5.631);
       assert.equal(C.crewGap(b,C.crewLumiFoot(line.i)),0);
       for(const v of line.nodes){
          assert.ok(Number.isFinite(v.x+v.y+v.z)&&Math.hypot(v.x-v.ox,v.y-v.oy,v.z-v.oz)<1.1);
          if(v.y<point.y+2.301||v.oy<point.y+2.301)continue;
          const h=C.crewLumiBolt(q,{bridle:line.i+1},{x:v.x+1,y:v.y,z:v.z,ox:v.ox-1,oy:v.oy,oz:v.oz,r:.111});
          assert.ok(h);sweeps++;
       }
    }
 }
 assert.ok(sweeps>22629);
 assert.equal(m.mode,'letter');
 r.tick({tap:K.evade});
 assert.ok(!q.pleat.active&&!book.pleat.clear&&!q.foes.length&&book.pleat.shape===shape);
 assert.equal(C.crewPleatStatus(q)?.key,'move');
});

test('all eight weapons can strike high above the clasps without the automatic cut',()=>{
 const kinds=new Set();
 for(let role=0;role<8;role++){
    const run=meetLumi(C,{actor:role,level:1});
    let highest=0;
    const m=rescue(C,run,'air',(m,j)=>{
       if(j%27)return;
       for(const e of run.q.events)if(e.cable){
          assert.notEqual(e.kind,'sever');
          assert.ok(e.contact&&e.contact.y===e.y&&e.y>point.y+2);
          if(e.role===role)highest=Math.max(highest,e.y);
          kinds.add(e.kind);
       }
    });
    assert.ok(highest>point.y+5,[role,highest].join(' @ '));
    assert.ok(m.broken>=6&&m.gold===0);
 }
 assert.ok(kinds.has('edge')&&kinds.has('flock')&&kinds.has('giant'));
});

test('all ranks accept clasp attacks or aerial cuts, retain the harbour and save a unique record',()=>{
 const moves=new Set(),crew=new Set();
 let clean=0;
 for(let actor=0;actor<8;actor++)for(let level=0;level<3;level++){
    const shape=(actor+level*7)%16,pearls=actor%2?15:7;
    const run=meetLumi(C,{actor,level,shape,pearls});
    const {q,a,book}=run,style=actor%3===0?'club':actor%3===1?'all':'mix';
    const m=rescue(C,run,style,(m,j)=>{
       const h=a();
       crew.add(C.crewRole(h));
       if(j%7)return;
       assert.ok(!h.swim&&C.crewGap(h,point)<19.311&&h.y>4.194);
       assert.ok(Number.isFinite(h.x+h.y+h.z));
       for(const o of q.foes){
          if(o.plan)moves.add(o.plan.key);
          if(o.hp)assert.ok(C.crewGap(o,C.crewLumiFoot(o.bridle-1))<1e-6);
       }
       assert.ok(!q.outcome&&!q.transfer);
    });
    assert.equal(m.mode,'won');
    assert.equal(m.broken,8);
    if(m.flags===7)clean++;
    for(const line of m.lines)assert.ok(line.cut>=0&&line.cut<C.CREW_CORD);
    assert.equal(book.pleat.clear,true);
    assert.equal(book.pleat.reply,pearls===15);
    assert.equal(book.pleat.shape,shape);
    const row=book.pleat.rounds[level];
    assert.ok(row.best===m.time&&row.clears===1&&row.damage>10081&&row.chain>0&&row.flags&1);
    assert.ok(book.pleat.rounds.every((r,i)=>i===level||!r.clears));
    assert.ok(!q.foes.length&&!q.shots.length&&q.heroes.every(h=>h.max===h.hp));
    assert.ok(!C.crewPleatLaunch(q));
    run.wait(37);run.tick({tap:K.use});
    assert.ok(!q.pleat.active);
    assert.ok(C.crewPleatLaunch(q));
    assert.ok(q.pod&&q.plane);
    const read=C.crewReadRecord(JSON.parse(JSON.stringify(book)));
    assert.deepEqual(read.pleat,book.pleat);
    const write=C.crewJoinBooks(read,read);
    assert.deepEqual(write.pleat,book.pleat);
 }
 assert.equal(crew.size,8);
 assert.equal(moves.size,7);
 assert.ok(clean>=10);
});

test('knocked out, skipped, retried, left and replayed encounters only grant the epilogue after four real pearls',()=>{
 const run=meetLumi(C,{cinema:true,pearls:7,call:1}),{q,book,wait,tick}=run;
 wait(73);
 tick({tap:K.jump});
 assert.equal(q.pleat.active.mode,'letter');
 wait(34,K.cut);tick({tap:K.use});
 assert.equal(q.pleat.active.mode,'play');
 const defeat=rescue(C,run,'still');
 assert.equal(defeat.mode,'miss');
 assert.ok(!q.outcome&&!book.pleat.clear&&!q.foes.length);
 wait(41);tick({tap:K.jump});
 assert.equal(q.pleat.active.attempt,2);
 tick({tap:K.use});wait(42);tick({tap:K.use});
 assert.ok(q.pleat.active.spring?.dash);
 C.crewPleatRelease(q);
 assert.ok(!q.pleat.active&&!q.foes.length&&!book.pleat.clear);
 assert.ok(C.crewLumiMeet(q));
 wait(18);tick({tap:K.use});wait(31);tick({tap:K.cut});
 const first=rescue(C,run,'mix');
 assert.equal(first.mode,'out');assert.ok(!first.secret);
 assert.ok(book.pleat.clear&&!book.pleat.reply);
 const best=book.pleat.rounds[1].best;
 wait(22);tick({tap:K.jump});
 assert.equal(first.mode,'won');
 wait(26);tick({tap:K.use});
 const apparent=C.crewJoinBooks(book,C.crewReadRecord({pleat:{pearls:8}}));
 assert.equal(apparent.pleat.pearls,15);assert.equal(apparent.pleat.reply,false);
 q.book.pleat=apparent.pleat;
 C.crewLumiMeet(q);wait(25);tick({tap:K.cut});wait(30);tick({tap:K.jump});
 const ending=rescue(C,run,'mix');
 assert.ok(ending.mode==='out'&&ending.firstReply&&q.book.pleat.reply);
 assert.equal(q.book.pleat.rounds[1].clears,2);
 assert.equal(q.book.pleat.rounds[1].best,Math.min(ending.time,best));
 wait(C.CREW_LUMI_SHOW.out+1);
 assert.equal(ending.mode,'out');
 assert.ok(q.events.some(e=>e.type==='lampsReply')||q.t-ending.since<1220);
 wait(C.CREW_LUMI_SHOW.reply-C.CREW_LUMI_SHOW.out);
 assert.equal(ending.mode,'won');
 assert.ok(q.events.some(e=>e.type==='lampsReply'));
 assert.ok(C.crewReadRecord(q.book).pleat.reply);
 assert.ok(!C.crewReadRecord({pleat:{clear:true,lit:15,pearls:15,reply:true}}).pleat.reply);
});
