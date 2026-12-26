import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
function launch(w,kind='adventure',x=17,z=177){
 w.resetRun();w.freshJournal();w.trip.kind=kind;
 Object.assign(w.P,{x,y:w.groundAt(x,z)+17,z,yaw:0,vx:0,vy:-1.6,vz:-9,state:'glide',stam:100,airT:1});
 Object.assign(w.IN,{cam:0,y:1,sprint:true});
}
function flight(w,height,reload=false){
 const {P,IN,trip}=w;
 const path=[];let lo=0,copies=0;
 for(let i=0;i<855;i++){
    const a=trip.swoop;
    if(a?.armed&&a.depth<=height)IN.sprint=false;
    if(a?.tick===w.swoopTicks&&a.chain>0&&!a.fall)IN.sprint=true;
    w.step();
    if(P.state!=='glide')break;
    const q=trip.swoop;
    if(q?.tick===1){
       path.push({i,x:P.x,y:P.y,z:P.z,rise:0,power:q.power,low:q.low});
       lo=P.y;
    }
    if(q?.tick>1&&q.tick<w.swoopTicks&&path.length)path.at(-1).rise=Math.max(path.at(-1).rise,P.y-lo);
    if(q?.tick===37&&reload){
       const save=JSON.parse(JSON.stringify(w.snapshot()));
       const before=[P.x,P.y,P.z,P.vx,P.vy,P.vz,q.tick,q.power,q.chain];
       assert.ok(w.loadRecord(save));
       const b=trip.swoop;
       assert.deepEqual([P.x,P.y,P.z,P.vx,P.vy,P.vz,b.tick,b.power,b.chain],before);
       IN.cam=0;IN.y=1;IN.sprint=false;copies++;
    }
 }
 return {path,copies};
}
test('Release after a real dive chains three arcs up the valley and restores each one mid-lift',()=>{
 const w=boot();launch(w);
 const a=flight(w,3.3);
 assert.equal(a.path.length,3);assert.ok(a.path[0].rise>9);
 assert.deepEqual(w.journal.swoops,{best:3,total:3,gold:0});
 launch(w);
 const b=flight(w,3.3,true);
 assert.equal(b.copies,3);
 assert.deepEqual(w.journal.swoops,{best:3,total:3,gold:0});
 for(const [j,s] of b.path.entries()){
    const t=a.path[j];
    assert.equal(t.i,s.i);assert.ok(Math.abs(s.rise-t.rise)<.01);
    assert.ok(Math.hypot(s.x-t.x,s.y-t.y,s.z-t.z)<.005);
 }
});
test('A last-second release gains more height, costs less and earns the gold line',()=>{
 const w=boot();launch(w);
 const low=flight(w,1.84).path[0];
 assert.deepEqual(w.journal.swoops,{best:3,total:3,gold:3});
 const first=w.P.stam;
 launch(w);const high=flight(w,5.93).path[0];
 assert.ok(low.low&&!high.low&&low.rise>high.rise+3&&low.power>high.power);
 assert.ok(w.P.stam<first);
});
test('A normal landing, a high release and a dry sprint do not create lift',()=>{
 const w=boot();launch(w);const {P,IN,trip}=w;
 for(let i=0;i<98;i++)w.step();
 assert.ok(trip.swoop.fall>2.26&&w.swoopHeight()>w.swoopTop);
 IN.sprint=false;w.step();assert.equal(P.state,'glide');assert.ok(P.vy<0);
 for(let i=0;i<430;i++)w.step();
 assert.equal(w.journal.swoops.best,0);
 launch(w);flight(w,-1);
 assert.equal(w.journal.swoops.total,0);
 launch(w);Object.assign(P,{y:w.groundAt(P.x,P.z)+2.1,vy:-4,dive:.79});
 w.step();IN.sprint=false;w.step();assert.ok(P.vy<0);assert.equal(w.journal.swoops.total,0);
});
test('Swoop cannot stack with a heat boost or replace a roll, skiff or racing line',()=>{
 const w=boot();
 for(const kind of ['daily','postcard','trial','water','hot','roll','fold','empty','upstroke']){
    launch(w);
    for(let i=0;i<200&&!w.trip.swoop?.armed;i++)w.step();
    assert.ok(w.trip.swoop.armed);
    if(kind==='daily'||kind==='postcard')w.trip.kind=kind;
    if(kind==='trial')w.trip.trial=1;
    if(kind==='water'){w.P.x=-110;w.P.z=195;w.P.y=1.24;}
    if(kind==='hot'){w.P.feathered=true;w.P.bank=1;}
    if(kind==='roll')w.trip.barrel={tick:16,yaw:0,side:1};
    if(kind==='fold')w.IN.drop=1;
    if(kind==='empty')w.P.stam=6.6;
    if(kind==='upstroke')w.trip.beat=.31;
    w.IN.sprint=false;w.swoopHands(1/120,w.P.air);
    assert.equal(w.journal.swoops.total,0,kind);
 }
});

test('An older envelope or an invalid margin does not create a chain or a launch',()=>{
 const w=boot();launch(w);
 for(let i=0;i<195;i++)w.step();
 const old=JSON.parse(JSON.stringify(w.snapshot()));
 delete old.flight.swoop;delete old.book.swoops;
 assert(w.loadRecord(old));
 assert.equal(w.trip.swoop,null);
 assert.deepEqual(w.journal.swoops,{total:0,best:0,gold:0});
 const clean={tick:19,chain:1,power:.9,fall:0,low:true};
 const book=w.readSwoopBook({best:50,total:3,gold:41});
 assert.deepEqual(book,{best:3,total:3,gold:3});
 for(const q of [{chain:4},{chain:0},{chain:1.5},{tick:-1},{tick:133},{tick:4.5},
    {fall:1},{fall:NaN},{power:2},{power:null},{power:-Infinity}]){
    assert.equal(w.readSwoop({...clean,...q},book),null);
 }
 const revived=w.readSwoop({...clean,armed:true,depth:1},book);
 assert(revived&&!revived.armed&&revived.depth>10);
 for(const n of [NaN,-1,1.5,'30',Infinity,{},undefined,null]){
    assert.deepEqual(w.readSwoopBook({best:n,total:n,gold:n}),{total:0,best:0,gold:0});
 }
});
test('A late green or gold light refers to the current ledge, including the rear of the paper',async()=>{
 const w=boot(),{lowPass}=await import('./swoop-run.mjs');
 const step=w.step;
 let frames=0;
 w.step=()=>{
    step();
    if(w.trip.swoop?.armed){
       assert.equal(w.swoopHeight(),w.trip.swoop.depth);
       frames++;
    }
 };
 const r=lowPass(w,'2027-04-19',-.86,2.12);
 assert.equal(r.flips.length,6);assert.equal(r.book.gold,3);
 assert(frames>65);assert(r.climb>8);
});
