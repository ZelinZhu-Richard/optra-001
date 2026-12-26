import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
const close=(n,w,d=1e-6)=>assert(Math.abs(n-w)<d,'found '+n+' wanted '+w);
function aqueduct(){
 const f=C.crewLayers(90,-2);
 C.crewBlock(f,0,0,0,38,38);
 C.crewBlock(f,0,3.5,0,10,8,{deep:.6});
 C.crewBlock(f,2.78,5.86,-1.31,3,3,{deep:.74,yaw:.39});
 return f;
}
test('the street and aqueduct coexist and a jump cannot pass through the vault',()=>{
 for(const front of [0,1,2,3])for(const top of [false,true]){
    const f=aqueduct(),q=C.crewNew({front,field:f,pos:{x:0,z:top?3.54:7,y:top?3.5:0}}),a=C.crewLead(q);
    close(a.y,top?3.5:0);
    let apex=0;
    for(let n=0;n<249;n++){
       C.crewStep(q,{y:top&&n>75?0:1,tap:n===(top?4:93)?K.jump:0});
       apex=Math.max(apex,a.y+a.height);
       if(!top)assert(a.y+a.height<=2.9);
    }
    if(top){assert(apex>6.6);close(a.y,3.5);assert.equal(a.deck,1);}
    else{assert(apex>2.862&&a.z< -4);close(a.y,0);assert.equal(a.deck,0);}
 }
});
test('a falling courier lands on a thin bridge even with a high downward velocity',()=>{
 const f=C.crewLayers(),m=C.crewBlock(f,-18.61,4.36,17.87,5,5,{deep:.093,bevel:.5});
 const q=C.crewNew({field:f,pos:{x:m.x,z:m.z,y:m.y+.127}});
 const a=C.crewLead(q);
 a.vy=-41.37;
 C.crewStep(q);
 close(a.y,m.y);
 assert.equal(a.deck,m.id);
});
test('a moving gangway carries the lead and a mid-stride switch keeps the same footing',()=>{
 const f=C.crewLayers(),s=C.crewBlock(f,-17.441,4,0,6,3,{moving:true,deep:.6});
 const q=C.crewNew({field:f,pos:{x:s.x,z:s.z}}),dx=.061;
 f.before=q=>{
    C.crewShiftDeck(f,s,s.x+dx,4+Math.sin(q.t*.014),s.z);
    for(const h of q.heroes)C.crewCarryDeck(q,h);
 };
 for(let i=0;i<850;i++){
    C.crewStep(q,{tap:i===140?K.miri:i===422?K.orris:0});
    const a=C.crewLead(q);
    assert.equal(a.deck,s.id);
    close(a.x,s.x);close(a.y,s.y);
    close(f.floor(s.x,s.z),s.y);
    assert.equal(f.floor(s.x+4,s.z),C.CREW_BED);
    assert.equal(f.floor(s.x-4,s.z),C.CREW_BED);
 }
 assert.equal(q.front,3);
 for(const cell of f.grid.values())assert(cell.length<=1);
});
test('arrows, pools and blade traces respect the address of each floor',()=>{
 const f=aqueduct(),q=C.crewNew({field:f,pos:{x:0,y:0,z:1}});
 const bottom=C.crewLead(q),top=C.crewFoe(q,'binder',0,-1.2);
 close(top.y,3.5);
 assert(!C.crewSight(q,bottom,top));
 assert(!C.crewChoose(q));
 const peer=C.crewFoe(q,'snip',0,-3,{ceiling:2.1});
 assert(C.crewSight(q,bottom,peer));
 assert.equal(C.crewChoose(q).id,peer.id);
 assert(C.crewBoltWall(q,{x:0,y:2.69,z:0,ox:0,oy:3.8,oz:0,r:.08}));
 assert(!C.crewBoltWall(q,{x:0,y:1,z:0,ox:-8,oy:1.86,oz:1,r:.08}));
 const p=C.crewPlan(q,top,'flood');p.mark={x:0,y:3.5,z:1};p.locked=true;p.age=p.wind;
 top.phase='attack';
 C.crewFoeFire(q,top);
 assert.equal(bottom.hp,bottom.max);
 Object.assign(bottom,{y:3.5,oy:3.5,deck:1});
 C.crewFoeFire(q,top);
 assert(bottom.hp<bottom.max);
});
test('the continuous clipping query finds a thin inclined slab from either side',()=>{
 const f=C.crewLayers();
 C.crewSpan(f,{x:-20,y:2,z:-20},{x:20,y:12,z:20},5,{deep:.08});
 const over={x:0,y:19,z:0},under={x:0,y:1,z:0};
 close(f.clip(over,under),(19-7)/18);
 close(f.clip(under,over),(7-.08-1)/18);
 close(f.clip({x:-33,y:7,z:-33},{x:33,y:7,z:33}),.5);
 close(f.floor(8,8),9);
 close(f.clip({x:-33,y:17,z:-33},{x:33,y:17,z:33}),1);
 assert.equal(f.counters.polys,4);
});
test('walk a long ramp in both directions and slide along the wall instead of entering it',()=>{
 const f=C.crewLayers();
 C.crewSpan(f,{x:0,y:1,z:25},{x:0,y:14,z:-25},6);
 C.crewBlock(f,1.9,20,0,2,50);
 const q=C.crewNew({field:f,pos:{x:0,z:22}}),a=C.crewLead(q);
 for(const dir of [1,-1]){
    for(let i=0;i<840;i++){
       C.crewStep(q,{x:.55,y:dir});
       assert(a.x<.9-a.r+.0001);
       close(a.y,7.5-.26*a.z);
       assert.equal(a.deck,0);
    }
    if(dir===1)assert(a.z< -18);
    else assert(a.z>17);
 }
});
