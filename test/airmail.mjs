import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';

const json=v=>JSON.parse(JSON.stringify(v));
function openStops(W,lit=false){
 W.STAT.found=W.MAIL.map(m=>m.id);W.STAT.delivered=W.STAT.found.slice();
 W.P.stam=W.P.max=175;
 W.restorePaths();
 if(lit){W.STAT.done=W.STAT.t=214.125;W.setT(214.125);W.freezePostcard();}
}
function onGround(b,q){
 Object.assign(b.P,{x:q.x,y:q.y+.03,z:q.z,vx:0,vy:0,vz:0,state:'ground',on:null,ny:1,stun:0,fade:0,burning:0});
 b.idle(.29);
}
test('The atlas uses the real surface. Sea, steep ledges and the Inkwell survive a save',()=>{
 const b=new Bot(),{W}=b;
 for(const [x,z] of [[1.7,185],[-198,28],[70,-45],[212,0],[-34,-65.5]]){
    const t=W.inkMark(x,z);assert.ok(t);
    assert.equal(t.y,Math.max(W.waterAt(x,z),W.groundAt(x,z)));
    assert.ok(W.editMark({x,z,y:-9}));
    const other=new Bot('2027-04-12').W;assert.ok(other.loadRecord(json(W.snapshot())));
    assert.deepEqual(other.mapGoal(),t);assert.equal(other.trip.focus,'mark');
 }
 const last=W.trip.pin;
 for(const q of [null,{x:NaN,z:4},{x:'0',z:2},{x:240,z:26},{x:0,z:Infinity}])assert.ok(!W.editMark(q));
 assert.deepEqual(last,W.trip.pin);W.removeMark();assert.equal(W.trip.pin,null);assert.equal(W.mapGoal(),W.LAMP);
});
test('Panning, centre and zoom have reversible coordinates all along the map edge',()=>{
 const W=new Bot().W;
 for(const z of [1,1.83,3.5])for(let k=0;k<90;k++){
   const view=W.mapWindow(z,290*Math.sin(k*3),450*Math.cos(k));
   for(const [x,y] of [[0,1],[.7,.31],[1,1],[.5,.5],[0,0]]){
     const g=view.toGround(x,y);assert.ok(Math.abs(g.x)<=250.00001&&Math.abs(g.z)<=250.00001);
     const p=view.toPaper(g.x,g.z);assert.ok(Math.hypot(p[0]-x,p[1]-y)<1e-8);
   }
 }
});
test('The journal remembers a landmark. Duels and saved pins are absent from a fresh race',()=>{
 const b=new Bot(),{W}=b;W.editMark({x:0,z:-82});W.trip.focus='court1';
 const next=new Bot().W;
 assert.ok(next.loadRecord(json(W.snapshot())));
 assert.equal(next.mapGoal().title,'Carmine');
 next.resetRun();next.trip.kind='daily';
 assert.equal(next.mapGoal('court1'),null);assert.equal(next.trip.pin,null);
 assert.equal(next.mapGoal('match0').x,W.MATCHBOOKS[0][0]);
});
test('Only lit stops accept flights. Striking a match, falling, travelling under cover or racing disables them',()=>{
 const b=new Bot(),{W,P,S}=b;
 b.idle(.4);
 assert.equal(W.flightStops().length,1);
 const r=W.airStops[1];assert.ok(!W.planFlight(r));
 S.found=['thicket'];assert.ok(!W.planFlight(r));
 S.delivered=['thicket'];W.restorePaths();assert.ok(W.planFlight(r));
 for(const prop of [{state:'glide'},{fade:1},{state:'climb'},{burning:.12},{stun:.01},{on:{}},{ny:.5},{match:1},{carry:{kind:'tube'}}]){
   const orig={...P};Object.assign(P,prop);assert.ok(!W.planFlight(r));Object.assign(P,orig);
 }
 assert.ok(!W.planFlight(W.airStops.at(-1)));assert.ok(!W.planFlight({...r,x:1}));assert.ok(!W.planFlight(W.airStops[0]));
 const q=W.POST;onGround(b,{x:q.x+3.8,y:q.y,z:q.z+3.9});
 onGround(b,{x:0,y:W.groundAt(0,-45),z:-45});assert.ok(!W.planFlight(r));
 for(const mode of ['daily','trial']){W.trip.kind=mode;assert.ok(!W.planFlight(r));assert.equal(W.flightStops().length,0);}
});
test('All 56 direct flights have safe takeoffs and landings and keep the original summit card',()=>{
 const b=new Bot(),{W,P,S}=b;openStops(W,true);const card=json(W.journal.summit),tr=json(S.track);
 let count=0;
 for(const a of W.airStops)for(const to of W.airStops){
   if(a===to)continue;
   onGround(b,a);const r=W.planFlight(to);
   assert.ok(r,a.title+' to '+to.title+' · '+W.flightIssue(to));
   assert.ok(r.span>4&&r.span<15);
   const p0=W.birdPosition(r,0),p1=W.birdPosition(r,1);
   assert.equal(p0.y,r.a.y);assert.ok(Math.hypot(p1.x-to.x,p1.z-to.z,p1.y-to.y)<.0001);
   for(let j=1;j<151;j++){
      const p=W.birdPosition(r,j/151);
      assert.ok(p.y>W.groundAt(p.x,p.z)-.02,to.title+' flight below ground');
      assert.ok(p.y<190&&Math.hypot(p.x,p.z)<221);
      if(j>28&&j<126){
        assert.ok(!W.nearSurface(p.x,p.y+.08,p.z,1.55),a.title+' flight obstruction on the way to '+to.title);
      }
   }
   assert.ok(W.endFlight(r));assert.ok(!W.endFlight(r));b.idle(1.45);
   assert.equal(P.state,'ground',a.title+' to '+to.title);assert.ok(b.dist(to.x,to.z)<.5);
   assert.equal(P.fade,0);assert.equal(P.burning,0);assert.equal(P.stam,P.max);
   assert.deepEqual(W.journal.summit,card);assert.deepEqual(S.track,tr);count++;
 }
 assert.equal(count,56);assert.equal(W.journal.rides,56);
});
test('A flight draws its own continuous ink with no free climbing credit. An interrupted ride restores the departure',()=>{
 const b=new Bot(),{W,S}=b;b.idle(2);openStops(W);
 const tr=structuredClone(S.track),before=json(W.snapshot()),r=W.planFlight(W.airStops[4]);assert.ok(r);
 assert.ok(!W.endFlight(r,.51));assert.deepEqual(S.track,tr);assert.deepEqual(json(W.snapshot()),before);
 const alt=new Bot('2027-05-03');assert.ok(alt.W.loadRecord(before));alt.idle(.5);
 assert.ok(alt.dist(0,187)<.2);
 const gains=json(S.up);
 assert.ok(W.endFlight(r));assert.ok(S.airmail>300);assert.deepEqual(S.up,gains);
 assert.equal(S.track.at(-2)[3],'a');assert.equal(S.track.at(-1)[3],'a');
 let prev=S.track[0];for(const q of S.track){
    assert.ok(Math.hypot(q[0]-prev[0],q[1]-prev[1],q[2]-prev[2])<25);prev=q;
 }
 const next=new Bot('2027-07-28');assert.ok(next.W.loadRecord(json(W.snapshot())));next.idle(2);
 assert.ok(next.dist(r.b.x,r.b.z)<1);assert.deepEqual(next.S.delivered,S.delivered);
 assert.equal(next.W.journal.rides,1);assert.ok(next.S.airmail>300);
});
test('After ignition the courier can leave the Nightjar mid-flight under an open letter',()=>{
 const b=new Bot(),{W,P}=b;b.idle(.4);openStops(W,true);
 const r=W.planFlight(W.airStops[6]);assert.ok(!W.endFlight(r,.093));
 assert.ok(W.endFlight(r,.51));b.tick(20);
 assert.equal(P.state,'glide');assert.ok(P.y>W.groundAt(P.x,P.z)+23);
 const c=new Bot();assert.ok(c.W.loadRecord(json(W.snapshot())));c.tick(10);
 assert.equal(c.P.state,'glide');assert.equal(c.S.done,b.S.done);
});
