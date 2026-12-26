import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {atKite,cross,glideCurrent} from './silk-route.mjs';
const w=boot();
const advance=(w,n)=>{for(let i=0;i<n;i++)w.step();};
const point=p=>[p.x,p.y,p.z,p.vx,p.vy,p.vz];
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<=e,a+' differs from '+b);

test('Kites respect the camera cone, hands, stamina, visibility and the adventure boundary',()=>{
 const {P:p,IN:h}=atKite(w,0);
 assert.equal(w.silkTarget().key,0);
 assert.equal(w.silkTarget(h.cam+Math.PI),null);
 const f=w.skyfish[0],e=w.eyeAt(f);
 assert.equal(w.silkClear(p,e),true);
 assert.equal(w.silkClear({x:p.x,y:p.y-2.3,z:p.z},e),false);
 for(const [k,v] of Object.entries({carry:{},burning:1,tumble:1,stam:5,tired:true,on:{},match:1,stun:1,fade:1,state:'swim'})){
    const old=p[k];p[k]=v;assert.equal(w.silkTarget(),null,k);p[k]=old;
 }
 for(const kind of ['trial','daily','postcard']){
    w.trip.kind=kind;assert.ok(!w.canUseSilk());assert.equal(w.silkTarget(),null);
    assert.equal(w.mapGoal('silk0'),null);h.cast=1;w.step();assert.equal(h.cast,0);assert.ok(!w.onSilkLine());
 }
 w.trip.kind='adventure';assert.equal(w.mapGoal('silk0').run,0);
});
test('Slack admits inbound momentum while a hard reel preserves the length and speed limit',()=>{
 const {silkHeight}=w,dt=1/120,e={x:0,y:0,z:0},air={x:0,y:0,z:0};
 for(const [vx,vz,qx] of [[-20,0,12.56],[13,0,12.6],[26,32,18],[29,-18,31]]){
    const p={x:qx,y:-silkHeight,z:0,vx,vy:0,vz},q={radius:Math.max(12.6,qx),age:.51};
    w.silkVelocity(p,q,e,dt,0,0,air,vz!==0);
    assert.ok(Math.hypot(p.vx,p.vy,p.vz)<=38.00001);
    if(vx<0){assert.equal(q.tension,0);assert.ok(p.vx< -19.8);}
    else assert.ok(q.tension>0);
    assert.ok(Math.hypot(p.x+p.vx*dt,p.vy*dt,p.vz*dt)<=q.radius+1e-7);
 }
});
test('A transfer keeps both hands occupied. Jump folds the line straight into a fast glide',()=>{
 const {P:p,IN:h,lineRide:q}=atKite(w,0);
 h.cast=1;advance(w,85);
 h.use=h.grab=1;w.step();assert.equal(p.match,0);assert.ok(!p.carry);
 assert.equal(q.id,0);assert.equal(p.matches,3);assert.ok(!w.silkTarget());
 for(let i=0;i<480&&!w.sweetArc();i++)w.step();
 assert.ok(w.sweetArc());
 const prev=[p.vx,p.vy,p.vz];h.jump=1;w.step();
 assert.ok(!w.onSilkLine());assert.ok(q.perfect>1);assert.equal(p.state,'glide');
 assert.ok(Math.hypot(p.vx-prev[0],p.vy-prev[1],p.vz-prev[2])<.41);
 assert.equal(w.silkTarget()?.key,1);
 assert.ok(!w.silkTarget()||w.silkTarget().key!==q.last);
});
test('An early transfer is buffered once. Let go is a drop and stays separate from opening the letter',()=>{
 const {P:p,IN:h,lineRide:q}=atKite(w,0);
 h.cast=1;
 for(let i=0;i<400;i++){w.step();if(q.radius<16.2)break;}
 assert.equal(q.mask,0);h.cast=1;advance(w,33);
 assert.equal(q.id,1);assert.equal(q.mask,1);assert.equal(q.queue,0);
 const s=p.stam;h.drop=1;w.step();
 assert.equal(p.state,'air');assert.ok(!w.onSilkLine());assert.equal(p.stam,s);assert.equal(h.drop,0);
 assert.ok(q.carry>0);h.jump=1;w.step();assert.equal(p.state,'glide');
});
test('Tuck can run straight off Flyleaf Beach, chain a complete school and preserve a real route',()=>{
 w.resetRun();w.journal.silk=0;
 const {P:p,IN:h,lineRide:q,STAT:s}=w;
 h.y=1;advance(w,339);h.y=0;
 assert.equal(w.silkTarget()?.key,0);
 h.cast=1;
 let due=-1;
 for(let i=0;i<990&&q.mask!==7;i++){
    if(w.silkTarget()&&q.id>=0&&due<i)due=i+45;
    if(due===i)h.cast=1;
    w.step();
 }
 assert.equal(q.mask,7);assert.equal(w.journal.silk,1);assert.ok(s.up.silk>35);
 assert.ok(s.track.filter(a=>a[3]==='k').length>5);
 assert.ok(p.stam>0&&p.stam<90);
 s.done=s.t;w.freezePostcard();assert.match(w.journal.summit.summary,/by kite/);
 const route=structuredClone(s.track),record=w.packJourney(w.snapshot());assert.ok(record);
 assert.ok(w.loadRecord(w.unpackJourney(record)));
 assert.equal(q.mask,7);assert.equal(w.journal.silk,1);
 advance(w,50);assert.deepEqual(s.track,route);
});
test('A save midway through a transfer reconstructs the physical eye and resumes the same trajectory',()=>{
 const a=boot(),b=boot();
 const {IN:h}=atKite(a,1);
 h.cast=1;advance(a,122);
 assert.ok(a.onSilkLine());
 const data=a.packJourney(a.snapshot());assert.ok(b.loadRecord(b.unpackJourney(data)));
 assert.equal(a.lineRide.id,b.lineRide.id);near(a.lineRide.radius,b.lineRide.radius);
 assert.deepEqual(point(b.P),point(a.P));
 b.IN.cam=h.cam;
 for(let i=0;i<142;i++){
    if(i===65)b.IN.cast=h.cast=1;
    a.step();b.step();
    const p=point(a.P),q=point(b.P);
    for(let j=0;j<6;j++)near(p[j],q[j]);
 }
 assert.equal(b.lineRide.id,4);
 const bad=structuredClone(b.snapshot());
 for(const patch of [{group:420},{id:6},{radius:999},{id:1.25},{id:'0'},{group:'__proto__'}]){
    const file=structuredClone(bad);
    Object.assign(file.flight.silk,patch);file.book.silk='bad';
    assert.ok(b.loadRecord(file));assert.ok(!b.onSilkLine());assert.equal(b.journal.silk,0);
 }
 bad.flight.silk.radius=7.4;assert.ok(b.loadRecord(bad));assert.ok(!b.onSilkLine());
});
test('All three permanent currents remain flyable with no directional input after a new day',()=>{
 const a=boot('2026-12-26'),b=boot('2027-09-07');
 for(let r=0;r<3;r++)cross(a,r,{delay:38+r*25,fast:r===1});
 assert.equal(a.journal.silk,7);
 assert.ok(b.loadRecord(b.unpackJourney(a.packJourney(a.snapshot()))));
 assert.equal(b.journal.silk,7);
 for(let r=0;r<3;r++){
    assert.ok(glideCurrent(b,r).nearest<4);
    const slot=b.silkPaths[r].at(1.51),air={};
    b.airAt(...slot,air);assert.ok(air.silk>.97);assert.equal(air.run,r);
    b.trip.kind='daily';b.airAt(...slot,air);
    assert.equal(air.silk,0);assert.equal(air.run,-1);
 }
});
test('Time off the line clears the gesture on landing, never the restored wind',()=>{
 cross(w,0);const {IN:h,lineRide:q}=w;
 h.drop=1;advance(w,750);
 assert.ok(!w.onSilkLine());assert.equal(q.mask,0);assert.equal(q.group,-1);assert.ok(w.journal.silk&1);
 w.resetRun();assert.equal(q.id,-1);assert.equal(q.carry,0);assert.equal(h.cast,0);
});
