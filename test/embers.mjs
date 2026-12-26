import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {R} from './routes.mjs';

function aboveClouds(){
 const b=new Bot('2027-05-20');
 Object.assign(b.P,{x:1,y:135,z:-122,bank:b.W.bankSeconds,state:'glide',stam:100});
 b.face(0,-45);b.P.yaw=b.IN.cam;b.IN.y=1;
 return b;
}
test('Ordinary lift, the launch grate and challenges cannot charge a hot letter',()=>{
 const {P,W,IN}=aboveClouds();
 P.bank=0;
 const fill=(fire,lift)=>W.rideEmbers(1/120,{x:0,y:13,z:0,hot:13,fire,lift},0);
 for(let i=0;i<600;i++)fill(0,0);
 assert.equal(P.bank,0);
 for(let i=0;i<600;i++)fill(0,8);
 assert.equal(P.bank,0);
 for(let i=0;i<600;i++)fill(11,0);
 assert.equal(P.bank,W.bankSeconds);assert.ok(W.hasEmbers());
 IN.sprint=true;fill(0,0);
 assert.equal(P.bank,W.bankSeconds,'there must be a direction to boost');
 W.prepareTrial(0);fill(11,0);
 assert.equal(P.bank,0);assert.equal(P.flare,0);
});
test('Burn stored heat into a headwind, let up to coast and resume on the same wing',()=>{
 const b=aboveClouds(),{P,IN,W}=b,slow=aboveClouds();
 slow.tick(155);IN.sprint=true;b.tick(155);
 assert.ok(P.z>slow.P.z+8);
 assert.ok(P.bank>2&&P.bank<2.8);
 assert.ok(P.flare>.95);assert.ok(P.vy>0);
 const record=JSON.parse(JSON.stringify(W.snapshot()));
 const same=new Bot();same.W.loadRecord(record);
 assert.equal(same.P.state,'glide');
 assert.equal(same.P.flare,P.flare);
 assert.equal(same.P.bank,P.bank);
 IN.sprint=false;
 const retained=P.bank;
 b.tick(180);assert.equal(P.bank,retained);assert.equal(P.flare,0);
 IN.sprint=true;b.tick(460);assert.equal(P.bank,0);
 assert.equal(P.dive,0,'holding through exhaustion should not dive');
 IN.sprint=false;b.tick(10);IN.sprint=true;b.tick(45);
 assert.ok(P.dive>.7,'release, then press to dive');
});
test('Folding and landing discard any stored heat',()=>{
 const {P,IN,W}=aboveClouds();
 IN.sprint=true;W.step();assert.ok(P.flare>0);IN.drop=1;W.step();
 assert.equal(P.state,'air');assert.equal(P.bank,0);
 assert.equal(P.flare,0);assert.ok(!P.feathered);
 const b=aboveClouds();const z=175;
 Object.assign(b.P,{x:0,y:b.W.groundAt(0,z)+.08,z,vy:-3});
 b.IN.y=0;b.idle(.22);assert.equal(b.P.state,'ground');assert.equal(b.P.bank,0);
});
test('Every cottage has a safe door if a previous edition saved inside the building',()=>{
 const b=new Bot(),{W}=b;
 for(const h of W.HOMES){
   const r=JSON.parse(JSON.stringify(W.snapshot()));
   Object.assign(r.P,{x:h.x,y:W.groundAt(h.x,h.z),z:h.z,free:true,state:'ground',safe:[[h.x,h.y,h.z]]});
   assert.ok(W.enclosedByHome(h.x,r.P.y,h.z));
   const door=W.nearbyDoor(h);assert.ok(door);
   W.loadRecord(r);
   b.idle(.18);
   assert.ok(!W.enclosedByHome(b.P.x,b.P.y,b.P.z));
   assert.ok(b.dist(door[0],door[2])<.5);
   assert.equal(b.P.state,'ground');
 }
});
test('Two historically difficult fire routes reach the wick by controls in opposite winds',()=>{
 for(const day of ['2027-05-20','2027-08-28']){
   const b=R.flue(day);
   assert.ok(b.ok);assert.ok(b.S.done);assert.ok(b.S.up.hot>43);
 }
});

