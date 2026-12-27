import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {plan} from './crew-vigil-controls.mjs';
const C=rigBoot(),h=C.crewLead,K=C.CREW_KEY;

test('every filmed canopy tip follows the combat shaft at every tick through both equipment sets',()=>{
 for(const arm of [0,1]){
    const q=C.crewVigilBegin(C.crewReadRecord(),1,arm);
    const a=h(q),r=C.crewRig(8,arm);
    assert.ok(r.mesh.geometry.attributes.position.count>24000);
    for(const key of [...Object.keys(C.crewMoveTable(a)),'draw','dodge','chorus']){
       a.action=null;
       C.crewBegin(q,a,key);
       for(let i=0;i<C.crewFormOf(a).total;i++){
          a.action.age=i;a.yaw=i*.152+.6;
          C.crewPose(r,a,i/120,{floor:q.field.floor});
          r.mesh.updateMatrixWorld();
          const edge=C.crewBladeWorld(a),tip=r.j.sunshade.getWorldPosition(C.crewV());
          assert.ok(tip.distanceTo(edge.tip)<1e-8,'tip drift '+key+' at '+i);
          const hand=r.j.hand1.getWorldPosition(C.crewV());
          assert.ok(hand.distanceTo(edge.grip)<1e-8);
       }
    }
    a.action=null;a.glide=true;a.sail=25;a.ground=false;
    C.crewPose(r,a,1.21);r.mesh.updateMatrixWorld();
    assert.ok(r.enamel.x>.99&&r.enamel.z===arm*2);
    assert.ok(r.j.sunshade.getWorldPosition(C.crewV()).y>a.y+3);
    C.crewDropRig(r);
 }
});
test('all nine have distinct stage seats and the guest survives a gliding handoff without an extra canopy',()=>{
 const q=C.crewVigilBegin(C.crewReadRecord(),1);
 const v=C.crewStage(q.field,0);
 C.crewShowActors(v,q);
 for(let i=0;i<8;i++){
    const a=q.roster[i];
    C.crewSeat(v,a,a.arm,i>=4);
 }
 assert.equal(new Set([...v.heroes,...v.reserve,v.keeper]).size,9);
 const r=v.keeper;
 const a=h(q);
 a.y=6;a.ground=false;a.glide=true;a.sail=25;
 C.crewShowActors(v,q);
 assert.ok(r.mesh.visible);assert.equal(v.sails.filter(b=>b?.mesh.visible).length,0);
 C.crewStep(q,{tap:K.sen});
 C.crewShowActors(v,q);
 assert.equal(h(q).role,1);
 assert.equal(v.sails.filter(b=>b?.mesh.visible).length,1);
 for(let i=0;i<22;i++)C.crewStep(q);
 C.crewShowActors(v,q);
 assert.ok(!r.mesh.visible);assert.equal(r,v.keeper);
 C.crewCloseStage(v);
 assert.ok(!r.mesh.parent);
});
test('the trial, reversals, crown and replay cameras share geometry on portrait, desktop and ultrawide',()=>{
 const q=C.crewVigilBegin(C.crewReadRecord(),2,1),v=C.crewStage(q.field,1);
 let max=0,peals=0,reversed=0,crowns=0;
 for(let i=0;i<18000&&!q.outcome;i++){
    C.crewSeriesStep(q,plan(C,q,true));
    if(i%31)continue;
    C.crewShowActors(v,q);C.crewFollow(v,q,1/30,1.68);C.crewFX(v,q);
    assert.equal(v.vigil.hand.rotation.y,q.vigil.clock);
    if(q.vigil.back)reversed++;
    if(q.vigil.crown){
       crowns++;
       assert.equal(v.vigil.gear.jewels.length,3);
       const gear=v.vigil.gear;
       for(const part of [gear.outer,gear.inner,...gear.jewels]){
          assert.equal(part.material.userData.u.uGuard.value,gear.aperture);
       }
       if(q.vigil.crown.peals.some(b=>!!b.p))peals++;
    }
    for(const r of [...v.foes.values(),v.keeper,...v.heroes,...v.reserve])if(r?.mesh.visible){
       r.mesh.updateMatrixWorld();
       for(const joint of r.mesh.skeleton.bones)assert.ok(joint.matrixWorld.elements.every(Number.isFinite),joint.name);
    }
    for(const aspect of [.423,1,1.786,2.387])for(const lens of [0,1,2]){
       const a=C.crewWatchFrameView(v,q,{lens,angle:i*.037,tilt:.331},aspect);
       if(q.vigil.crown&&v.vigil.gear.root.visible){
          C.crewSightline(v,q,a);
          const g=v.vigil.gear;
          assert.ok(g.aperture.w>1&&g.aperture.toArray().every(Number.isFinite));
          assert.ok(g.show.x>=0&&g.show.x<=1);
       }
       const mid=C.crewV(a.x,a.y+1.219,a.z).project(v.cam);
       assert.ok(Math.abs(mid.x)<.94&&Math.abs(mid.y)<.91,'lost actor '+i+' '+aspect+' '+lens);
       max=Math.max(max,Math.abs(mid.x));
    }
 }
 assert.ok(peals>2&&crowns>19&&reversed>2&&max>.2);
 assert.equal(q.outcome,'won');
 C.crewCloseStage(v);
});

test('the replay projects sharp stills in every lens and only adds motion blur to a moving shot',()=>{
 const view=rigBoot({source:'crewExpose=(v,q,shot)=>{v.last=shot;};'});
 const q=view.crewVigilBegin(view.crewReadRecord(),1,0),v=view.crewStage(q.field,1);
 v.eye=view.crewLens(view.crewLead(q));
 for(const lens of [0,1,2]){
    const w={lens,angle:0,tilt:.331,play:true};
    view.crewWatchCamera(v,q,w,1.6);
    assert.equal(v.last.blur,[.12,0,.34][lens]);
    w.drag={id:0};view.crewWatchCamera(v,q,w,1.6);
    assert.equal(v.last.blur,0);
    w.play=false;w.drag=null;view.crewWatchCamera(v,q,w,1.6);
    assert.equal(v.last.blur,0);
 }
 view.crewCloseStage(v);
});
