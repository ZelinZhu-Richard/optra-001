import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const W=boot();
const {ISLES,SEA_STOPS,groundAt,slopeAt,homeward,seaFrame,rayHit}=W;
test('The full seafloor is seamless and matches its drawing, including every tide shelf',()=>{
 let triangles=0;
 assert.equal(SEA_STOPS.length,4);assert.equal(ISLES.length,26);
 for(const q of ISLES){
   const {p,c}=q.sheet;
   assert.equal(p.length,c.length*9);
   assert.ok(q.outline.every(v=>v[1]===0));
   for(let j=0;j<p.length;j+=9){
     triangles++;
     for(let i=0;i<=3;i++){
       const avg=k=>(p[j+k]+p[j+k+3]+p[j+k+6])/3;
       const [x,y,z]=i===3?[avg(0),avg(1),avg(2)]:p.slice(j+3*i,j+3*i+3);
       assert.ok(Math.max(Math.abs(x),Math.abs(z))>W.HALF+12);
       assert.ok(Math.hypot(x,z)<W.TIDE_LIMIT-20);
       assert.ok(Math.abs(y-groundAt(x,z))<.000001,'broken fold at '+q.name+' '+j/9+' '+i);
       assert.ok(slopeAt(x,z)>0);
       if(i===3){
         const hit=rayHit(x,y+.1,z,0,-1,0,.22);
         assert.ok(Math.abs(hit-.1)<1e-5,'lost surface '+q.name+' '+j/9);
       }
     }
   }
 }
 assert.ok(triangles>16000&&triangles<30000);
 const shelf=[...W.reefCells.values()];
 assert.ok(shelf.length<14000);
 assert.ok(Math.max(...shelf.map(c=>c.floor.length))<200);
});
test('Each station has a level building site with a route down to the surf',()=>{
 for(const q of SEA_STOPS){
   assert.equal(W.seaStop(q.id),q);
   assert.deepEqual(homeward(q,0,0),[q.x,q.z]);
   for(let i=0;i<80;i++){
      const v=i/80*2*Math.PI,x=q.x+Math.cos(v)*9,z=q.z+Math.sin(v)*9;
      const [x1,z1]=homeward(q,...seaFrame(q,x,z));
      assert.ok(Math.hypot(x-x1,z-z1)<1e-6&&Math.abs(q.h-groundAt(x,z))<1e-6);
      assert.equal(W.acrossWater(x,z).at,q);
   }
   let last=q.h,dry=true;
   for(let d=0;d<q.r*1.45;d+=.14){
      const [x,z]=homeward(q,d,0),y=groundAt(x,z);
      assert.ok(y<=last+.35);
      if(y<-.06)dry=false;
      if(!dry)assert.ok(y<0);
      if(y<.73&&y>-1)assert.ok(slopeAt(x,z)>.87);
      last=y;
   }
   assert.ok(!dry);
 }
});
test('Sea trees have roots on their own island and leave the main approaches clear',()=>{
 assert.ok(W.seaTrees.length>150&&W.seaTrees.length<500);
 for(const [x,y,z,h,p,k] of W.seaTrees){
   assert.ok(h<14&&p>=0&&k<W.treePalette.length);
   const q=W.acrossWater(x,z).at;
   const [u,v]=seaFrame(q,x,z);
   assert.ok(slopeAt(x,z)>.83&&y>1);
   assert.ok(Math.abs(groundAt(x,z)-y-.25)<.001);
   if(q.id)assert.ok(u<=0||Math.abs(v)>8.3);
 }
});
