import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const W=boot();
const {P,IN,STAT,paperBird:bird,crease,step}=W;
const page=bird.byName;
const near=(a,b,e=.00001)=>assert.ok(Math.abs(a-b)<e,`${a} differs from ${b}`);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const repeat=n=>{for(let i=0;i<n;i++)step();};
const start=()=>{
 W.resetRun();STAT.done=2;
 Object.assign(P,W.onFinch(-1,8.0004),{coy:.1,yaw:W.finchYaw});IN.cam=W.finchYaw;
};
const put=(p,f=.86)=>{
 const a=W.midSheet(p,f,P.r+.0004);
 Object.assign(P,a,{y:a.y-P.r,coy:.1,nx:-p.s*p.f,ny:p.c,nz:-p.s*p.r});
 repeat(9);assert.equal(P.state,'ground');
};
test('Every crease hinges without stretching. Painted corners and ray contacts agree throughout a stroke',()=>{
 start();assert.equal(bird.pages.length,14);
 for(let j=0;j<=120;j++){
   const t=j/120;
   W.shiftHeron({tail:1-t,port:(Math.sin(t*9)+1)/2,starboard:t,neck:1-t*t});
   for(const p of bird.pages){
     const [a,b,c,d]=p.corners;
     if(p.parent){
       const root=p.parent;
       const edge=p.origin?[root.corners[p.name==='port1'?0:2],root.corners[p.name==='port1'?3:1]]:[root.corners[3],root.corners[2]];
       near(distance(a,edge[0]),0);near(distance(b,edge[1]),0);
     }
     near(distance(a,b),p.b0*2);near(distance(c,d),p.b1*2);
     near(distance(a,d),Math.hypot(p.span,p.sweep+p.b0-p.b1));
     for(const corner of p.corners){
       assert(Math.hypot(corner.x,corner.z)<W.TIDE_LIMIT-29);
       const local=W.fromSheet(p,corner.x,corner.y,corner.z);
       near(local.h,0);near(distance(W.sheetSpot(p,local.u,local.h,local.v),corner),0);
     }
     const a1=W.midSheet(p,.33,.15);
     const ray=W.rayHit(a1.x,a1.y,a1.z,p.f*p.s,-p.c,p.r*p.s,.3);
     near(ray,.15);assert.equal(W.RAY.solid,p.group);
     assert(W.nearSurface(a1.x,a1.y,a1.z,.17));
     near(W.NEAR.d,.15);near(W.NEAR.ny,p.c);
   }
 }
});
test('A player can walk from Pale Finch across an open tail or climb the shut one',()=>{
 for(const tail of [0,1]){
   start();W.shiftHeron({tail});IN.y=1;
   let climbed=0,walked=false;
   for(let i=0;i<3200;i++){
     step();
     if(P.state==='climb')climbed++;
     if(W.stoodOnSheet()?.p===page.breast){walked=true;break;}
   }
   assert(walked);assert.equal(P.fade,0);assert.equal(P.slick,0);
   assert(tail?climbed===0:climbed>1150);
 }
});
test('A page carries its rider and an object, brakes on reversal and returns with no drift',()=>{
 start();W.shiftHeron({tail:1});
 const p=page.starboard3;put(p);
 const boot0={...P},seal=W.midSheet(p,.24,.4);
 const weight=W.spawn('weight',seal.x,seal.z,{y:seal.y,asleep:true});
 const v0=W.fromSheet(p,weight.x,weight.y,weight.z);
 IN.grab=1;repeat(26);
 const v1=W.fromSheet(p,weight.x,weight.y,weight.z);
 near(v0.h,v1.h,.01);near(v0.u,v1.u,.01);
 weight.gone=1;
 repeat(68);
 const u=crease.starboard.t;
 IN.grab=1;step();
 assert.equal(crease.starboard.target,0);
 assert(crease.starboard.t>u);
 repeat(256);
 near(crease.starboard.t,0);
 for(let i=0;i<6;i++){
   IN.grab=1;repeat(289);
   assert(!bird.turning);assert.equal(P.state,'ground');
   assert.equal(crease.starboard.t,1-i%2);
   if(i%2===0)assert(P.y>53);
 }
 near(distance(boot0,P),0,.001);assert(!bird.launch);
});
test('Jump velocity includes the measured speed of the wing and timing changes the apex',()=>{
 const leap=t=>{
   start();W.shiftHeron({tail:1});put(page.starboard3);
   IN.grab=1;let high=-Infinity;
   for(let i=0;i<t+245;i++){
     if(i===t)IN.jump=1;
     step();
     if(i===t){assert.equal(P.state,'air');near(P.vy,7.1+(bird.launch?.y||0),.01);}
     high=Math.max(high,P.y);
   }
   return high;
 };
 const stopped=leap(300),timed=leap(149);
 assert(stopped<56&&stopped>54);
 assert(timed>stopped+10);
});
test('A rising wing drives wind and loose paper while leaving the skiff route underneath open',()=>{
 start();W.shiftHeron({tail:1});put(page.starboard3);
 const below=W.midSheet(page.starboard2);
 assert(W.groundAt(below.x,below.z)<-4);
 assert.equal(W.rayHit(below.x,.1,below.z,0,1,0,6),6);
 assert(W.skyHeight(below.x,below.z)>=below.y);
 IN.grab=1;repeat(131);
 const a=W.midSheet(page.starboard3,.74,1.52);
 const up=W.airAt(a.x,a.y,a.z,{});
 assert(up.lift>18&&up.y>18);
 const letter=W.spawn('crumple',a.x,a.z,{y:a.y,asleep:false});
 repeat(4);assert(letter.vy>4);
 repeat(200);
 const b=W.midSheet(page.starboard3,.74,1.52);
 assert(W.airAt(b.x,b.y,b.z,{}).y<5.5);
});
test('Folding while traversing an inclined sheet retains a grip and stops at a safe angle',()=>{
 start();IN.y=1;repeat(889);assert.equal(P.state,'climb');
 const before=W.stoodOnSheet();assert.equal(before.p,page.heel);
 IN.grab=1;repeat(97);
 assert.equal(crease.tail.target,1);
 assert.equal(P.fade,0);assert(P.stam>50);
 repeat(200);
 assert.equal(P.state,'ground');assert(!bird.turning);
 assert(W.stoodOnSheet());assert.equal(P.fade,0);
});
test('A fresh run clears residual hinge speed, riders and any borrowed flight',()=>{
 start();W.shiftHeron({tail:1});put(page.port3);
 IN.grab=1;repeat(100);bird.borrowed=true;
 W.resetRun();
 assert(!bird.turning&&!bird.borrowed);assert.equal(bird.passengers.length,0);
 for(const b of bird.joints)assert.equal(b.target+b.t+Math.abs(b.rate),0);
 for(const p of bird.pages)assert.equal(p.dx**2+p.dy**2+p.dz**2+p.ds**2+p.dc**2,0);
});
