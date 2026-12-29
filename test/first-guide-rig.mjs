import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const g=boot('2026-12-29');
const rig=rigBoot({
 terrain:g,
 source:[
   'const {STEP,sparkBasis,sparkSplice,sparkPoint,sparkMarks,sparkParting,sparkLand,sparkHeight}=terrain;',
   'const camera=new THREE.PerspectiveCamera(58,1,.081,999),scene=new THREE.Scene();',
   read('60_look').match(/const M4 =.+\nconst setInst =.+/)[0],
   read('72_court').split('function flatModel')[0],
   read('74_storm_ink'),read('74_first_light'),read('74_first_kindred')
 ].join('\n'),
 exports:['camera','scene','sparkCamera','kindredBird','kindredPost','kindredDraw','kindredSize']
});
const {THREE,camera,kindredPost,kindredSize}=rig;
const V=p=>new THREE.Vector3(p.x,p.y,p.z);
function pose(q){
 const p=g.sparkPlace(q);
 rig.sparkCamera(q,p);
 return p;
}
function snap(stage,q){
 pose(q);
 rig.kindredDraw(q,stage);
 const {wings,lines}=stage.kindred;
 return [wings.map(v=>[v.flock.instanceMatrix.array.slice(),v.flap.array.slice()]),
         lines.mesh.geometry.getAttribute('position').array.slice(0,lines.used()*12)];
}
test('the two flocks are independent of the render history, including a seek across the split',()=>{
 const stage={root:new THREE.Group()},q=g.sparkNew();
 const views=[];
 while(q.t<12.334){
    g.sparkStep(q,{steer:Math.sin(q.t*1.437),tap:q.t>1.1&&!q.open});
    if(q.t>2&&q.t<11.934&&q.tick%47===0){
       const a=structuredClone(q);
       views.push({q:a,frame:snap(stage,q)});
       assert.deepEqual(a,q);
       assert.equal(stage.kindred.root.visible,true);
       assert.ok(stage.kindred.lines.used()<=150);
    }
 }
 rig.kindredDraw(q,stage);assert.equal(stage.kindred.root.visible,false);
 for(const v of views.reverse())assert.deepEqual(snap(stage,v.q),v.frame);
 const first=g.sparkNew();
 rig.kindredDraw(first,stage);assert.equal(stage.kindred.root.visible,false);
 for(const blue of [true,false])assert.equal(rig.kindredBird(blue).solid,false);
});
test('there is no position jump when the side locks, even for the birds past the fork',()=>{
 for(const x of [-10.1,-6,0,6,10.1])for(let i=0;i<kindredSize;i++)for(const d of [-1,1]){
    const q={...g.sparkNew(),t:g.sparkParting,open:true,opened:.91,x,vx:5};
    const a=kindredPost(q,d,i);
    for(const side of [-1,1])assert.deepEqual(kindredPost({...q,side},d,i),a);
 }
});
test('on a dive, reversal, late unfold and missed turn, keep the lens and the moving letter clear',t=>{
 let near=1e3,body=1e3,checks=0;
 const sight=new THREE.Vector3();
 for(const aspect of [.395,.72,1.32,2.4])for(const side of [-1,1])for(const time of [.431,1.39,4]){
    camera.aspect=aspect;
    const q=g.sparkNew();
    while(q.t<11.935){
       const steer=q.t<3?0:q.t<5.786?-side:q.t<8.38?side:-side;
       const dive=time>2?-1:1;
       g.sparkStep(q,{steer,dive,tap:!q.open&&q.t>=time||q.t>4&&q.tick%246===0});
       if(!q.open||q.t-q.opened<.41||q.tick%7)continue;
       const p=pose(q);
       for(const d of [-1,1])for(let i=0;i<kindredSize;i++){
          const b=kindredPost(q,d,i);
          if(b.size<.01)continue;
          near=Math.min(near,V(b).distanceTo(camera.position)-b.size*1.48);
          body=Math.min(body,Math.hypot(b.x-p.x,b.y-p.y-1.6,b.z-p.z)-b.size*1.48);
          sight.copy(b).project(camera);
          assert.ok(Number.isFinite(sight.x+sight.y+sight.z));checks++;
       }
    }
 }
 t.diagnostic(JSON.stringify({checks,near,body}));
 assert.ok(near>1.25);assert.ok(body>1.75);
});

test('a perfect bank sends a roll down the chosen line and leaves the other alone',()=>{
 for(const side of [-1,1]){
    const q={...g.sparkNew(),t:9.4,side,x:side*5.8,open:true,opened:1,marks:[2,2]};
    const plain={...q,marks:[2,1]};
    for(const d of [-1,1])for(let i=0;i<kindredSize;i++){
       const a=kindredPost(q,d,i),b=kindredPost(plain,d,i);
       if(side!==d)assert.deepEqual(a,b);
       else {
          assert.ok(side*(a.bank-b.bank)>0);
          assert.ok(i?a.y>b.y:a.y===b.y);
          assert.equal(a.size,b.size);
       }
    }
    const pre={...q,t:g.sparkParting+.054};
    for(const d of [-1,1])for(let i=0;i<kindredSize;i++)
       assert.deepEqual(kindredPost(pre,d,i),kindredPost({...pre,side:0,marks:[2]},d,i));
 }
});
