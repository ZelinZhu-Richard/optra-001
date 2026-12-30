import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const w=boot('2026-12-29'),{IN,P,STAT,trip,unsent,paperBird,sableBells:bells}=w;
const archive=()=>w.packJourney(structuredClone(w.snapshot()));
const reload=a=>assert.ok(w.loadRecord(w.unpackJourney(a)));
const wake=()=>w.journal.wick.wake;
const stay=n=>{IN.x=IN.y=0;for(let i=0;i<n;i++)w.step();};
function ready(){
 w.resetRun();w.freshJournal();w.onSable(()=>{});w.onFerry(()=>{});
 trip.kind='adventure';
 Object.assign(IN,{x:0,y:0,gust:0,drop:0,grab:0,jump:0});
 w.journal.duels.kite={wins:1,best:[4381,null,null],clean:true,perfect:2};
 w.wakeSave({finish:1554,knots:3,hp:2,marks:3,level:0},w.journal);
 wake().lamps=7;
}
function visit(calm=false){
 ready();assert.ok(w.sableVisit(calm));return unsent.crossing.isle;
}
function ring(s,i,{jump=45,speed=1,wait=24,early=0}={}){
 const b=bells[i],at=s.lit;
 let near=0,saw=0;
 const frames=[];
 for(let j=0;j<560&&!s.reel&&s.lit===at;j++){
    IN.x=b.u*speed;IN.y=-b.v*speed;
    IN.jump=+(j===jump);
    if(s.near===i)near++;
    IN.grab=+(early?j===early:near===wait+1);
    w.step();
    frames.push([P.x,P.y,P.z,P.yaw,P.state]);
    if(s.sparks&b.bit)saw++;
 }
 IN.x=IN.y=0;
 assert.equal(s.lit,at|b.bit,JSON.stringify({i,jump,speed,wait,early,near,reel:s.reel}));
 if(jump<0)assert.equal(saw,0);else assert.ok(saw>0);
 if(s.lit!==7){
    const a=s.traces.at(-1);
    if(a.count===frames.length+1)for(let k=0;k<frames.length;k++){
       const p=w.sableAt(a,k+1);
       assert.deepEqual([p.x,p.y,p.z,p.yaw,p.state],frames[k]);
    }
    while(s.reel)w.step();
    assert.equal(s.take,0);assert.equal(P.x,-112);assert.equal(P.z,324);
 }
}
test('only a full set of posted lamps admits a visit from solid ground in Adventure',()=>{
 ready();
 assert.ok(w.sableAccess());
 for(const lamps of [0,1,2,3,4,5,6,9,null]){
    wake().lamps=lamps;assert.equal(w.sableVisit(),false);
 }
 wake().lamps=7;
 for(const [obj,key,val] of [[trip,'trial',0],[trip,'kind','wingbeat'],[P,'state','air'],[P,'match',1],
    [P,'stun',1],[P,'tired',true],[trip,'queueCut',2],[trip,'classRun',{}],
    [trip,'sling',{}],[trip,'barrel',{}],[paperBird,'borrowed',true],[P,'carry',{}]]){
    const prev=obj[key];obj[key]=val;
    assert.equal(w.sableVisit(),false,key);obj[key]=prev;
 }
 assert.ok(!paperBird.borrowed&&!unsent.crossing&&w.sableVisit());
 assert.equal(w.sableVisit(),false);
});
test('the bell on Blackfin never books the island by itself. A new press over Sable takes the detour',()=>{
 for(const at of [0,276,283,284,392,621,837,838,992]){
    ready();
    Object.assign(P,w.guardiansHome[0],{state:'ground',ny:1});
    IN.gust=1;assert.ok(w.ferryJoin());
    const q=unsent.crossing;
    while(q.phase==='arrival')w.step();
    q.s=w.ferryLength;q.lit=7;IN.grab=1;w.step();
    assert.equal(q.phase,'sky');assert.ok(!q.ring);
    stay(at);assert.ok(!q.isle);
    IN.grab=1;w.step();
    if(at<284||at>=838){
       stay(4);assert.ok(!q.isle&&!q.ring);
    }else{
       const s=q.isle;
       assert.ok(s.drop&&!s.direct);
       while(s.drop)w.step();
       assert.equal(s.take,0);assert.equal(s.lit,0);
       assert.ok(Math.abs(P.y-w.groundAt(P.x,P.z))<.001);
    }
    IN.drop=1;w.step();assert.ok(w.closeFinch());
 }
});
test('all six bell orders replay both tracks at 120 Hz. Late and early couriers can finish together',t=>{
 const rows=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 let samples=0;
 for(const order of rows)for(const calm of [true,false])for(const silver of [true,false]){
    const s=visit(calm),log=[];
    const original=STAT.t;
    w.onSable((e,a,i)=>{log.push([e,a.take,i]);});
    for(let i=0;i<3;i++){
       stay(76+i*33);assert.equal(s.take,0);
       ring(s,order[i],{jump:silver?45:-1,wait:i===1?130:16});
       samples+=s.track.count;
       if(i!==2)assert.equal(wake().reply,undefined);
    }
    assert.ok(!s.finish&&s.lit===7&&s.take<s.join);
    while(!s.finish)w.step();
    assert.equal(s.echo,7^(1<<order[2]));
    assert.equal(s.score,silver?7:0);
    assert.equal(wake().reply,silver?4:1);
    assert.deepEqual(log.filter(a=>a[0]==='chord'),[['chord',s.join,undefined]]);
    assert.equal(log.filter(a=>a[0]==='answer').length,3);
    stay(calm?1:520);IN.grab=1;w.step();
    assert.equal(!!unsent.crossing,!calm);
    for(let j=1;j<w.sableSky&&!calm;j++){IN.x=j%2?-1:1;IN.jump=+(j%92===0);w.step();}
    assert.equal(STAT.t,original);assert.equal(unsent.mask,0);
    assert.ok(!unsent.crossing&&paperBird.borrowed&&w.closeFinch());
 }
 t.diagnostic(samples+' samples in final runs');
});
test('manual jumps, analog movement, a buffered ring and holding the rope work on the existing slopes',()=>{
 for(const speed of [.52,.79,1])for(const jump of [-1,42,57]){
    const s=visit();
    for(let i=0;i<3;i++)ring(s,i,{speed,jump:jump===-1?jump:Math.floor(88/speed)-88+jump,wait:128});
    stay(150);assert.equal(s.score,jump<0?0:7);assert.ok(s.finish);
 }
 const s=visit();
 ring(s,0,{early:128});ring(s,1,{early:152});ring(s,2,{early:128});
 stay(136);assert.ok(s.finish);
});
test('a return from the cliff costs no lives. Ten seconds of memory wrap without moving the older echo',()=>{
 const s=visit();
 ring(s,0);
 const frozen=structuredClone(s.traces[0]);
 for(let j=0;j<451&&!s.reel;j++){IN.y=-1;w.step();}
 assert.ok(s.misstep&&s.reel>0);
 stay(139);assert.equal(s.take,0);assert.equal(STAT.falls,0);
 assert.deepEqual(s.traces[0],frozen);
 IN.y=1;w.step();stay(2*w.sableSpan);
 assert.equal(s.track.frames.length,w.sableSpan+1);
 assert.equal(s.track.count,2*w.sableSpan+2);
 ring(s,1);
 const track=s.traces.at(-1);
 assert.notStrictEqual(s.track,track);
 assert.equal(w.sableAt(track,0).state,'ground');
 assert.equal(w.sableAt(track,Infinity).z,track.frames[(track.count-1)%(w.sableSpan+1)].z);
 ring(s,2);stay(w.sableSpan);
 assert.equal(s.finish>0,true);assert.equal(s.echo,3);
});
test('mid-echo, rewind, chord and flight saves reopen at Pale Finch with the exact home berth and no recordings',()=>{
 for(const stop of ['run','rewind','held','end','sky'])for(const mask of [0,3,7]){
    ready();unsent.mask=mask;unsent.solved=mask===7;
    Object.assign(P,{stam:48,matches:2,wet:.418,yaw:.781});
    const home=w.snapshot().P;
    assert.ok(w.sableVisit());const q=unsent.crossing,s=q.isle;
    ring(s,2,{wait:90});
    if(stop==='run'){IN.y=1;w.step();stay(55);}
    else if(stop==='rewind'){
       for(let j=0;j<280&&!s.reel;j++){IN.x=-1;IN.grab=+(s.near===0);w.step();}
       assert.ok(s.reel);stay(36);
    }else{
       ring(s,0);ring(s,1);
       if(stop!=='held')stay(672);
       if(stop==='sky'){IN.grab=1;w.step();stay(237);assert.ok(s.sail);}
    }
    const file=archive(),r=w.snapshot();
    assert.equal(r.heron.recall,'shore');assert.ok(!r.heron.foot);
    assert.equal(r.P.x,home.x);assert.equal(r.P.z,home.z);
    assert.doesNotMatch(JSON.stringify(r),/"(?:traces|isle|sail|reel|frames|crossing)":/);
    reload(file);
    assert.equal(wake().reply,stop==='end'||stop==='sky'?4:undefined);
    assert.ok(!unsent.crossing&&paperBird.borrowed);
    assert.equal(unsent.mask,mask);assert.equal(unsent.solved,mask===7);
    assert.equal(unsent.recall,'shore');
    assert.ok(w.closeFinch());
    for(const k of ['x','y','z','max','stam','matches','wet','yaw'])assert.equal(P[k],home[k],k+' at '+stop);
 }
});
test('a reply is sparse, cannot be earned by leaving, and keeps the best star count across retries',()=>{
 const s=visit();
 ring(s,2);IN.drop=IN.jump=IN.grab=1;w.step();
 assert.ok(!IN.drop&&!IN.jump&&!IN.grab&&!w.journal.wick.wake.reply&&w.closeFinch());
 for(const gold of [1,3,2,0]){
    assert.ok(w.sableVisit(true));const t=unsent.crossing.isle;
    for(let i=0;i<3;i++)ring(t,i,{jump:i<gold?42:-1});
    stay(168);assert.equal(wake().reply,gold===1?2:4);
    IN.grab=1;w.step();w.closeFinch();
 }
 const read=(reply,lamps=7)=>w.wickRecord({wake:{...wake(),reply,lamps}},false,w.journal.duels.kite).wake;
 for(const bad of [0,-1,'4',3.1,null,5,true,NaN,{},[3]])assert.ok(!('reply' in read(bad)));
 assert.ok(!('reply' in read(4,6)));
 assert.deepEqual(read(4),wake());
});

test('all 64 headings reach a rope or the rescue thread. Holding back cannot snag the folded cliff',()=>{
 const s=visit();
 for(let i=0;i<64;i++){
    const q=unsent.crossing;
    w.sableStart(q,true);
    const a=q.isle,theta=i*Math.PI/32;
    for(let j=0;j<472&&!a.reel;j++){
       IN.x=Math.sin(theta);IN.y=Math.cos(theta);w.step();
       assert.ok(Number.isFinite(P.wet)&&P.y>=w.groundAt(P.x,P.z)-.04);
    }
    assert.ok(a.reel>0||a.near>=0,'direction '+i);
    assert.equal(a.lit,0);assert.equal(STAT.falls,0);
 }
 assert.equal(s.take,0);assert.equal(wake().reply,undefined);
});
