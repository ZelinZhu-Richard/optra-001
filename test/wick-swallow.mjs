import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const w=rigBoot({source:read('73_wick_swallow')+read('73_wick_rider'),exports:['wickSwiftRig','wickSwiftPose','wickRiderPose']});
const V=w.crewV,tuck=w.crewHillRig(),bird=w.wickSwiftRig();
const lamp={root:new w.THREE.Group(),knot:new w.THREE.Group()};
test('the courier and golden swallow have independent, fully bound skeletons',()=>{
 const b=w.wickSwiftRig();
 assert.equal(b.mesh.geometry,bird.mesh.geometry);
 assert.notEqual(b.j.head,bird.j.head);
 assert.equal(b.mesh.skeleton.bones.length,22);
 const g=b.mesh.geometry.attributes;
 for(const a of Object.values(g)){
    assert.equal(a.count,g.position.count);assert(a.array.every(Number.isFinite));
 }
 for(let i=0;i<g.position.count;i++)assert(g.skinIndex.getX(i)<b.spec.length);
});
test('all four limbs and the lantern stay pinned through bank, wingbeat and return',()=>{
 const {j}=tuck;
 for(const calm of [false,true]){
    for(let i=0;i<210;i++){
       const time=i*.375-3.75,turn=Math.sin(time),bank=-turn*.708,pitch=Math.cos(2*time)*.755;
       const q={time,turn,calm,wing:i%129,tail:i%3/2,strike:i%4/3,rise:i%5/4};
       w.wickSwiftPose(bird,q,{bank,pitch});
       w.wickRiderPose({rider:tuck,lamp},q,{bank,pitch});
       for(const r of [bird,tuck]){
          r.mesh.updateMatrixWorld(true);r.mesh.skeleton.update();
          assert(r.mesh.skeleton.boneMatrices.every(Number.isFinite));
       }
       assert(V(0,1.444,0).multiplyScalar(.226).applyQuaternion(lamp.root.quaternion)
           .add(lamp.root.position).distanceTo(j.hand1.position)<1e-6);
       for(const d of [-1,1]){
          for(const [a,b,l] of [['upper','fore',.28],['fore','hand',.311],['thigh','knee',.356],['knee','foot',.355]]){
             const n=j[a+d],end=j[b+d];
             assert(n.position.distanceTo(end.position)<l+.009);
             assert(V(0,-l*n.scale.y,0).applyQuaternion(n.quaternion).add(n.position).distanceTo(end.position)<1e-6);
          }
       }
    }
 }
});
