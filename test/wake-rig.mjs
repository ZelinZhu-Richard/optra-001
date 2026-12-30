import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const W=boot();
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const ink=['53_blackwater','53_wake_line','53_wake_echo','73_wick_swallow','74_wake_echo','73_blackfin','73_wake_rider','73_wick_rider',
 '74_storm_ink','74_wick_comet','74_wake_sea','74_blackfin','74_edge','74_wake_knots','74_wake_bell','74_wake_gates','74_wake_wave'].map(read);
const lib=rigBoot({
 source:[
  read('72_court').split('function flatModel')[0],
  read('72_quill').split('const gripPoint')[0].split('function inHand')[0],
  read('73_guardians').split('/* Carmine wears')[0],
  read('74_first_light').split('function sparkBuild')[0],
  `const scene=new THREE.Scene(),court={root:scene},STEP=1/120;
   const camera=new THREE.PerspectiveCamera(58,1,.12,1400);
   const model=(s,o,p)=>{const a=new THREE.Mesh(sheetGeo(s),LAMB());p.add(a);return a;};
   const gleam=(h,w,a,p)=>contact(p),contact=p=>{const x=branch(p);x.material={};return x;};
   const stampWax=()=>{},wickBorrowCamera=()=>({}),waveAt=()=>0;`,
  ...ink
 ].join('\n'),exports:['camera','wakeStage','wakeLine','wakeBird','wakeMonster','wakeMask','wakeBonds',
 'wakePilot','wakeLens','wakeNew','wakeAim','wakeStep','wakeStrike','wakeLength','finBreakers',
 'wakeNeed','wakeHit','wakeCutWindow','wakePaths','wakeSafe','wakeBarrier','wakeNeedle','wakeRebound','wakeCutCue','wakeSongs','wakeEchoBird','wakeEcho','wakeSecondBird']
});
const v=lib.wakeStage(),{camera}=lib;
function frame(q,aspect,calm){
 camera.aspect=aspect;
 const k=lib.wakeLine(q,aspect,calm),p=lib.wakeBird(q,k),m=lib.wakeMonster(q,k);
 v.sea.position.set(k.x,0,k.z);v.sea.rotation.y=k.yaw;v.sea.updateMatrixWorld(true);
 lib.wakeMask(v,q,k,m);lib.wakePilot(v,q,k,p);lib.wakeLens(v,q,k,p,m);
 const screen=x=>v.sea.localToWorld(x.clone()).project(camera);
 return {k,p,m,target:screen(v.target),actor:screen(v.mount.position)};
}
test('all three real quill tips land flush with the moving seal, on either bearing and in Calm',()=>{
 for(const side of [-1,1])for(const phase of [0,1,2])for(const calm of [false,true])
 for(const aspect of [.382,.75,1,1.777,2.4]){
    const q=Object.assign(lib.wakeNew(2,side),{phase,state:'dive',knots:phase});
    for(const at of [1001,2187,4764,7328,10355]){
       Object.assign(q,{t:lib.wakeStrike,at,impact:1});
       const {target,actor}=frame(q,aspect,calm);
       assert.ok(v.target.distanceTo(v.nib)<1e-10);
       assert.ok(Math.abs(target.x)<.988&&Math.abs(target.y)<.922,'contact '+[side,phase,aspect,calm,target.x,target.y]);
       assert.ok(Math.abs(actor.x)<1&&Math.abs(actor.y)<1,'mount '+[side,phase,aspect,calm,actor.x,actor.y]);
    }
 }
});
test('the track stays in open water around the whole circumference, including the outside wing',()=>{
 for(const side of [-1,1])for(let at=0;at<10000;at+=10){
    const q=Object.assign(lib.wakeNew(1,side),{at});
    const k=lib.wakeLine(q,2.14,false);
    for(const across of [-15,0,15]){
       const x=k.x+Math.cos(k.yaw)*across,z=k.z-Math.sin(k.yaw)*across;
       assert.ok(W.groundAt(x,z)<0);
    }
 }
});
test('each dive, bank and recovery clears the sea and keeps the camera off the hawk',()=>{
 for(const side of [-1,1])for(const phase of [0,1,2])for(const aspect of [.433,1.91]){
    const q=Object.assign(lib.wakeNew(1,side),{phase,state:'dive',knots:phase,x:side});
    for(let t=0;t<lib.wakeLength;t+=6){
       Object.assign(q,{t,at:2001+t});
       frame(q,aspect,false);
       assert.ok(camera.position.y>1&&v.mount.position.y>1);
       assert.ok(camera.position.distanceTo(v.mount.getWorldPosition(lib.crewV()))>1.7);
       assert.ok(camera.projectionMatrix.elements.every(Number.isFinite));
       for(const f of v.silk)assert.ok(f.p.array.every(Number.isFinite));
    }
 }
});
test('washing the ink off never repaints the prologue or changes the chain of joints',()=>{
 const q=lib.wakeNew();const source=v.eel.mesh.geometry.attributes.color;
 const before=source.array.slice();
 Object.assign(q,{state:'dawn',t:541,at:5838,phase:2,knots:3});
 frame(q,1.8,false);
 assert.deepEqual(Object.keys(v.white.j),Object.keys(v.eel.j));
 assert.notEqual(source,v.white.mesh.geometry.attributes.color);
 assert.equal(v.fin,v.white);assert.equal(v.eel.mesh.visible,false);
 q.state='ride';frame(q,1.8,false);
 assert.equal(v.fin,v.eel);assert.equal(v.white.mesh.visible,false);
 assert.deepEqual(before,source.array);
});

test('a lunge carries through the next warning and the dive, with no jump in any phase',()=>{
 for(const side of [-1,1])for(const level of [0,1,2])for(const aspect of [.406,1.86]){
    const q=lib.wakeNew(level,side);
    let prev=null;
    for(let i=0;i<120*95;i++){
       const h=lib.wakeHit(q),leap=h?.beat&&h.d<=21&&h.ready;
       const steer=h&&!h.beat?(h.a.which*.948-q.x)*4.1:0;
       lib.wakeStep(q,{steer,beat:leap||lib.wakeCutWindow(q)===2,dive:q.state==='ride'&&q.charge===lib.wakeNeed(q)});
       const k=lib.wakeLine(q,aspect),p=lib.wakeMonster(q,k);
       if(prev){
          const length=Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z);
          assert.ok(length<.61,'head travelled '+length+' in '+q.state+' on '+q.t);
          assert.ok(Math.abs(p.size-prev.size)<.09);
          assert.ok(Math.abs(p.roll-prev.roll)<.06);
       }
       prev=p;
       if(q.state==='won')break;
    }
    assert.equal(q.state,'won');
 }
});
test('the two sheets of ink, safe openings and timing cues agree with the live hit tests',()=>{
 for(const [phase,song] of lib.wakeSongs.entries())for(let bar=0;bar<song.length;bar++){
    for(const level of [0,2]){
       const q=Object.assign(lib.wakeNew(level),{state:'ride',at:4024,phase,bar,x:-.677,knots:phase});
       lib.wakeStep(q);
       const a=q.lane,{shut,gold}=lib.wakePaths(a);
       if(a.kind!=='quill'&&a.kind!=='wave'){
          for(const target of gold)assert.ok(lib.wakeSafe(a,target));
          for(let i=-100;i<=100;i++){
             const x=i/100;
             assert.equal(lib.wakeSafe(a,x),!shut.some(([l,r])=>l<=x&&x<=r));
          }
       }
       for(const d of [117,73,13,1]){
          q.at=a.end-d;
          const {k}=frame(q,.424,false),h=lib.wakeHit(q);
          v.lines.clear();v.shine.clear();v.cues.clear();
          lib.wakeBonds(v,q,k);
          if(h.a.kind!=='quill')lib.wakeBarrier(v,q,k,h);
          if(h.beat)lib.wakeNeedle(v,q,k,h);
          v.lines.finish();v.shine.finish();v.cues.finish();
          assert.ok(v.lines.used()<4432&&v.cues.used()<828);
          if(d===1)assert.equal(v.cues.used()>0,!!h.beat);
          for(const layer of [v.lines,v.cues]){
             const pos=layer.mesh.geometry.attributes.position;
             assert.ok(pos.array.subarray(0,layer.used()*12).every(Number.isFinite));
          }
       }
    }
 }
});

test('the night bell stays on the jaw and in the frame through the entire reveal',()=>{
 const point=new lib.THREE.Vector3();
 for(const side of [-1,1])for(const aspect of [.373,.75,1,1.778,2.5]){
    const q=Object.assign(lib.wakeNew(1,side),{state:'dawn',phase:2,knots:3});
    for(let t=291;t<527;t+=3){
       q.t=t;q.at=4761+t;frame(q,aspect,false);
       const pin=v.fin.j.throat;
       assert.equal(pin.parent,v.fin.j.chin);
       point.copy(v.clapper);v.sea.localToWorld(point);point.project(camera);
       assert.ok(Math.abs(point.x)<.79&&Math.abs(point.y)<.83&&point.z<1,'bell '+[side,aspect,t,point.x,point.y]);
    }
 }
});

test('the passenger banks independently, flies to the seal and brings a second rig out of the bell',()=>{
 const rig=v;
 const screen=p=>rig.sea.localToWorld(p.clone()).project(camera);
 for(const side of [-1,1])for(const aspect of [.373,.79,1.777,2.7]){
    const q=Object.assign(lib.wakeNew(0,side),{echo:lib.wakeEcho(true)});
    for(let t=0;t<137;t+=6){
       q.t=q.at=t;
       const {k}=frame(q,aspect,false);
       lib.wakeEchoBird(rig,q,k);
       const s=screen(v.star.mesh.position);
       assert.ok(Math.abs(s.x)<1&&Math.abs(s.y)<1&&s.z<1,'launch '+[side,aspect,t,s.x,s.y]);
    }
    q.state='ride';q.t=452;q.at=952;q.last={when:907,grade:2,kind:'quill'};
    for(const calm of [false,true]){
       const {k}=frame(q,aspect,calm);
       v.cues.clear();v.lines.clear();v.shine.clear();
       lib.wakeEchoBird(rig,q,k);
       const p=rig.star.mesh.position;
       if(calm)assert.ok(p.distanceTo(v.mount.position)<5);
       else assert.ok(p.distanceTo(v.target)<1.15);
    }
    Object.assign(q,{phase:2,state:'dawn',knots:3,marks:3});
    for(let t=368;t<1100;t+=23){
       q.t=t;q.at=3729+t;
       const {k}=frame(q,aspect,false);
       v.shine.clear();
       lib.wakeEchoBird(rig,q,k);lib.wakeSecondBird(rig,q,k);
       assert.notEqual(rig.star.mesh.skeleton,rig.twin.mesh.skeleton);
       for(const bird of [rig.star,rig.twin]){
          for(const j of bird.mesh.skeleton.bones)assert.ok(j.matrixWorld.elements.every(Number.isFinite));
       }
       if(t===368)assert.ok(rig.twin.mesh.position.distanceTo(rig.clapper)<1e-8);
    }
 }
});
