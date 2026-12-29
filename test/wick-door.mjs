import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const files=['73_wick_clerk','73_wick_rider','73_wick_passing','74_wick_threshold','74_wick_return'];
const w=rigBoot({source:files.map(read).join('\n')+
 '\nlet innerWidth,innerHeight;const resize=(x,y)=>{innerWidth=x;innerHeight=y};',
 exports:['wickClerkRig','wickPassing','wickShareLight','wickCloseLens','wickWindow','resize']});
const V=w.crewV;
function actors(){
 return {tuck:w.crewHillRig(),clerk:w.wickClerkRig(),cam:new w.THREE.PerspectiveCamera(32,1,.035,153),
    lamp:{root:new w.THREE.Group(),knot:new w.THREE.Group()}};
}
test('the same handle stays in a hand at every instant including the change of grip',()=>{
 const v=actors();
 for(const calm of [false,true]){
    let last;
    for(let i=0;i<=1200;i++){
       const t=i/90,g=t<3?-1:t-3;
       const o=w.wickPassing(t,g,calm);
       w.wickShareLight(v,o);
       const handle=v.lamp.root.localToWorld(V(0,1.444,0));
       assert(handle.distanceTo(o.light)<1e-7);
       if(last)assert(handle.distanceTo(last)<.011);
       last=handle;
       for(const [r,d] of [[v.tuck,1],[v.clerk,-1]]){
          const j=r.j;
          r.mesh.updateMatrixWorld(true);r.mesh.skeleton.update();
          assert(r.mesh.skeleton.boneMatrices.every(Number.isFinite));
          assert(j.head.getWorldPosition(V()).distanceTo(v.lamp.root.position)>.51);
          const hand=j['hand'+d].getWorldPosition(V());
          if(d<0?g>=1.281:g<=1.618)assert(hand.distanceTo(handle)<.042);
          for(const s of [-1,1]){
             assert(j['upper'+s].position.distanceTo(j['hand'+s].position)<.52);
             assert(j['upper'+s].position.distanceTo(j['fore'+s].position)<.29);
             assert(j['fore'+s].position.distanceTo(j['hand'+s].position)<.32);
          }
       }
    }
 }
});
test('all the bones on the clerk carry valid geometry, including eyelids and bobble',()=>{
 const r=w.wickClerkRig(),a=r.mesh.geometry.attributes;
 assert(r.j.cap&&r.j.bob&&r.j.mouth);
 for(const b of Object.values(a)){
    assert.equal(b.count,a.position.count);assert(b.array.every(Number.isFinite));
 }
 const live=new Set(a.skinIndex.array);
 for(const i of live)assert(i<r.spec.length);
 for(const k of ['bob','mouth','hand-1','cap'])assert(live.has(r.mesh.skeleton.bones.indexOf(r.j[k])));
});
test('the lens holds the exchange and follows the clerk across portrait, desktop and landscape',()=>{
 const v=actors();
 const inView=p=>{
    const a=p.clone().project(v.cam);
    assert(Math.max(Math.abs(a.x),Math.abs(a.y))<.937&&a.z<1&&a.z>-1,JSON.stringify(a));
 };
 for(const [x,y] of [[320,882],[390,844],[688,600],[1280,720],[1124,311]]){
    w.resize(x,y);
    for(const calm of [false,true]){
       let still;
       for(let i=0;i<=335;i++){
          const t=i/24,g=t<3?-1:t-3;
          const o=w.wickPassing(t,g,calm);
          w.wickShareLight(v,o);w.wickCloseLens(v,o,{q:{calm}});
          inView(v.clerk.j.head.getWorldPosition(V()));
          if(calm||g<2.834||g>=6.132){
             inView(v.tuck.j.head.getWorldPosition(V()));
             inView(v.lamp.root.position);
          }else inView(w.wickWindow(g));
          if(calm){
             if(!still)still=v.cam.matrixWorld.clone();
             assert(v.cam.matrixWorld.equals(still),'reduced motion holds a steady lens');
          }
       }
    }
 }
});
