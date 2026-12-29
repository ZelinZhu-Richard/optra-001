import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {starLand,starDoor} from './star-route.mjs';

const b=new Bot('2026-12-29'),{W:w,P:p,IN:h}=b;
const copy=obj=>JSON.parse(JSON.stringify(obj)),record=()=>copy(w.snapshot());
const flight=()=>[p.x,p.y,p.z,p.vx,p.vy,p.vz,p.stam,p.yaw,p.state,w.clock];
starLand(b);starDoor(b);
b.idle(2.04);
const v=w.currents[2].site;
assert.ok(b.go(v.x,v.z,{tol:1.378}));b.idle(.48);
assert.ok(w.northReady());
const pad=record();
const reset=(side=0)=>{
 const a=copy(pad);
 if(side)a.book.wick.fall={side,save:2,caught:5,perfect:3};
 assert.ok(w.loadRecord(a));h.x=h.y=0;b.idle(.452);
 assert.ok(w.northReady());
};
const take=(side=0)=>{
 reset(side);
 h.grab=1;b.tick();
 assert.equal(w.trip.north.tick,1);
 assert.ok(w.trip.north.cut<0);
 assert.equal(w.trip.north.side,side||1);
};
function steer(q,timing=18,echo=111){
 const g=w.northGate(q),m=q.marks.at(-1);
 const axis=x=>Math.max(-1,Math.min(1,x*.81));
 h.x=g?axis(g.dx):0;h.y=g?axis(g.dy):0;
 h.grab=+(g?.left===timing+1);
 h.slash=+(m&&m.grade&&m.at+echo===q.tick+1||false);
}
test('the original updraft and other errands retain priority beside the lanterns',()=>{
 for(const [name,change] of [
    ['an unfinished delivery',()=>{w.STAT.delivered.length=0;}],
    ['a folded lantern',()=>{w.MAIL[1].openness=.98;}],
    ['hawk',()=>{delete w.journal.duels.kite;}],['warden',()=>{delete w.journal.duels.seal;}],
    ['a match',()=>{p.match=1;}],['stun',()=>{p.stun=1;}],['landing',()=>{p.tumble=.61;}],
    ['the high road',()=>{w.trip.noon={};}],['daily',()=>{w.trip.kind='daily';}],
    ['postcard',()=>{w.trip.kind='postcard';}],['race',()=>{w.trip.trial=2;}],
    ['a letter over the head',()=>{p.state='glide';}],['a different column',()=>{p.z-=14;}]
 ]){
    reset();change();assert.ok(!w.northReady(),name);
 }
 reset();h.grab=h.jump=1;b.tick();assert.ok(!w.trip.north);assert.equal(p.state,'air');
 b.tick(29);h.jump=1;b.tick();assert.equal(p.state,'glide');assert.ok(p.air.lift>7);
 reset();take();assert.ok(!w.canUseSilk()&&!w.facingTransit()&&!w.solarSafe()&&!w.canFan());
});
test('parry a word on either edge of the window or let it fly past',()=>{
 for(const side of [-1,1]){
    for(const early of [-14,-13,0,29,30,79,80]){
       const q=w.northNew(v,side),at=w.northInk[0].at;
       for(let i=1;i<at+18;i++){
          w.northStick(q,0,0,i===at-early);
          if(i===at-early)assert.equal(w.northWindow({left:early}),early>79||early< -13?0:early>29?1:2);
       }
       assert.equal(q.marks[0].grade,early>79||early< -13?0:early>29?1:2);
       assert.equal(q.marks[0].wide,false);
    }
    const q=w.northNew(v,side);
    while(q.tick<w.northInk[0].at+18)w.northStick(q,-1,1,q.tick===650);
    assert.ok(q.marks[0].wide);assert.equal(q.lit,0);
    assert.equal(Math.sign(w.northGate(q).x),side);
 }
});
test('a second stroke rings once on the return, only for a real hit',()=>{
 for(const age of [54,75,76,98,99,129,130,144,145]){
    const q=w.northNew(v,-1),at=w.northInk[0].at;
    for(let i=1;i<=at+162;i++)w.northStick(q,0,0,i===at||i===at+age);
    const result=age<76||age>144?0:age<99||age>129?1:2;
    assert.equal(q.echo,+!!result);assert.equal(q.marks[0].echo,result);
 }
 const q=w.northNew(v,1);
 for(let j=0;j<817;j++)w.northStick(q,0,0,j>=704);
 assert.equal(q.lit|q.echo,0);
});
test('both companions recover all six words and their echoes in the same world',()=>{
 for(const side of [-1,1,0]){
    take(side);
    const q=w.trip.north,seen=[],t=w.clock;
    w.onNorth((kind,r)=>seen.push(kind));
    while(w.trip.north){steer(q);b.tick();}
    assert.ok(Math.abs(w.clock-t-(w.northEnd-1)/120)<1e-8);
    assert.equal(q.next,6);
    assert.deepEqual([q.lit,q.gold,q.echo],[63,63,63]);
    assert.deepEqual(seen,[...Array(6).fill(['cut','ink','echo']).flat(),'land']);
    assert.equal(h.grab|h.slash,0);
    b.idle(.79);assert.equal(w.nearestGuardian(),2);
    assert.ok(w.journal.duels.seal&&!w.journal.duels.wyrm);
    assert.equal(w.journal.wick.coast.best,4);assert.equal(w.journal.wick.north.best,6);
    const after=w.unpackJourney(w.packJourney(record()));
    assert.deepEqual(after.book.wick.north,w.journal.wick.north);
    assert.ok(w.loadRecord(after));assert.deepEqual(w.journal.wick.north,after.book.wick.north);
 }
 w.onNorth(()=>{});
});
test('reload at the launch, in a parry, in its return and on final approach',()=>{
 for(const side of [-1,1]){
    take(side);
    for(const n of [1,18,294,619,652,661,769,778,1333,1781,2236,2614,2777,2976]){
       while(w.trip.north.tick<n){steer(w.trip.north);b.tick();}
       const q=w.trip.north,a=flight();
       const s=w.unpackJourney(w.packJourney(w.snapshot()));
       assert.ok(s.flight.north);assert.ok(w.loadRecord(s));
       assert.deepEqual(flight(),a);assert.deepEqual(w.trip.north,q);
    }
    b.idle(1.2);assert.equal(w.nearestGuardian(),2);
    assert.equal(w.journal.wick.north.echo,63);
 }
});
test('bad strips cannot award a word or place a rider in a different flight',()=>{
 take(-1);b.tick(721);const run=record();
 for(const tamper of [
    s=>s.flight.north.from.push(0),s=>s.flight.north.from[0]-=12,s=>s.flight.north.from[1]+=3,
    s=>s.flight.north.tape+='.',s=>s.flight.north.tape='xK',s=>s.flight.north.tape='p'.repeat(2*w.northEnd),
    s=>s.flight.north.tape='pz',s=>s.flight.north.tape='pZ'+s.flight.north.tape.slice(2),
    s=>s.P.x+=.18,s=>s.P.state='ground',s=>s.P.free=false,s=>delete s.book.duels.seal,
    s=>s.S.delivered=[],s=>s.flight.north.tape='pp'.repeat(413)
 ]){
    const s=copy(run);tamper(s);
    assert.ok(w.loadRecord(s));assert.ok(!w.trip.north);
    assert.ok(!w.journal.wick.north);
 }
 for(const v of [{rides:0},{gold:2},{echo:2},{lit:64},{lit:1.8},{best:6}]){
    const r=copy(run);r.book.wick.north={rides:1,best:1,lit:1,gold:1,echo:1,...v};
    const a=w.unpackJourney(w.packJourney(r));
    assert.ok(!a.book.wick.north);assert.equal(a.book.wick.coast.best,4);
 }
});
test('no input still reaches the shrine, and an early exit yields the real letter',()=>{
 for(const j of [1,49,330,1148,1740,2340,2701]){
    take();b.tick(j-1);const start=flight();
    h[j%2?'drop':'jump']=1;b.tick();assert.ok(!w.trip.north);
    assert.deepEqual(flight().slice(0,3),start.slice(0,3));assert.equal(p.state,'glide');
    assert.equal(w.snapshot().flight.north,undefined);assert.ok(!w.journal.wick.north);
 }
 take();b.idle(w.northEnd/120+1);
 assert.equal(w.nearestGuardian(),2);
 assert.deepEqual(w.journal.wick.north,{rides:1,lit:0,gold:0,echo:0,best:0});
});
test('the full width of both wings clears the cliffs and stays inside Quire',()=>{
 const q=w.northNew(v,-1);
 for(let n=1;n<=w.northEnd;n++){
    for(const x of [-6.23,-3,0,3,6.23])for(const y of [-4.842,0,4.842]){
       const a=w.northSpot(q,n,x,y);
       assert.ok(Math.hypot(a.x,a.z)<194);
       assert.ok(a.y>w.groundAt(a.x,a.z));
       assert.ok(!w.nearSurface(a.x,a.y+1.1,a.z,.339));
    }
 }
 // Allow for the widest wing at full tilt near the waterfall. Check
 // the space between the ceiling and the lowest tip as well as the tips.
 for(let n=834;n<1455;n+=2){
    for(let j=-18;j<=18;j++){
       const a=w.northSpot(q,n,j*.5663,0);
       for(let i=-16;i<=16;i++){
          assert.ok(!w.nearSurface(a.x,a.y+1.1+i*.485,a.z,.67));
       }
    }
 }
});

test('every position of the moving Lantern Line clears the entire steering plane',t=>{
 // A weather/launch delay can put any carriage on either crossing.
 // Project the railway into the local axes of each live cross-section,
 // including the full climb, dive and diagonal range, not just its centre.
 const q=w.northNew(v,1);
 let min=1e6,where=0,step=0;
 const rail=w.lineCourse.dots;
 for(let i=1;i<rail.length;i++)step=Math.max(step,rail[i].s-rail[i-1].s);
 assert.ok(step<1);
 for(let n=1;n<=w.northEnd;n++){
    const p=w.northRoute(q,n),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const e=w.northSpot(q,n,6.23,4.842);
    const w1=Math.hypot(e.x-p.x,e.z-p.z),w2=e.y-p.y;
    for(const a of rail){
       const x=a.x-p.x,z=a.z-p.z;
       if(Math.abs(x)>42||Math.abs(z)>42)continue;
       const across=Math.max(0,Math.abs(x*c-z*s)-w1);
       const along=x*s+z*c;
       const high=Math.max(0,Math.abs(a.y-p.y)-w2);
       const r=across*across+along*along+high*high;
       if(r<min){min=r;where=n;}
    }
 }
 t.diagnostic('Closest sample '+Math.sqrt(min).toFixed(2)+' m at tick '+where);
 assert.ok(Math.sqrt(min)-step>18);
});
