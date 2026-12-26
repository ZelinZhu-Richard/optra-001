import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';

function atFoot(i){
 const b=new Bot(),{P,W,IN}=b;
 const {foot,sx,sz}=W.spools[i];
 const x=foot.x+sx*1.74,z=foot.z+sz*1.74;
 Object.assign(P,{x,z,y:W.groundAt(x,z)+.04});
 b.idle(.5);b.face(W.SPINDLE.x,W.SPINDLE.z);
 assert.equal(P.state,'ground');
 assert.equal(W.threadAbove(),W.spools[i]);
 return b;
}
for(const i of [0,1,2]){
 test('Resting tab '+(i+1)+' catches a held climb, then lets the player continue',()=>{
   const b=atFoot(i),{W,P,IN}=b;
   const tab=W.spools[i].tab;
   IN.y=1;
   let touched=false;
   for(let k=0;k<120*14;k++){
      b.tick();
      if(W.restingOnTab()){
        touched=true;
        assert.equal(W.restingOnTab(),tab);
        break;
      }
   }
   assert.ok(touched,'missed tab '+i);
   const stamina=P.stam;
   b.tick(48);
   assert.equal(P.state,'ground');assert.equal(W.restingOnTab(),tab);
   b.idle(2.6);assert.ok(P.stam>stamina);assert.equal(P.stam,P.max);
   assert.ok(b.climb(W.spools[i].top-.43,{x:W.SPINDLE.x,z:W.SPINDLE.z,time:16}));
   assert.ok(P.y>W.spools[i].top-.43);assert.equal(b.S.falls,0);
 });
}
test('The stitched route warns about wet rock even on the shelf between two cliffs',()=>{
 const b=atFoot(1),{W}=b;
 const spool=W.threadAbove();
 assert.equal(W.wetThread(spool),false);
 W.setWX({key:'storm',wind:[{t:0,a:2,u:5}],rain:[{t0:0,t1:42,k:.92}],salt:3,tune:[]});
 b.idle(12);
 assert.ok(W.wetThread(spool));
 b.idle(118);assert.equal(W.wetThread(spool),false);
});
