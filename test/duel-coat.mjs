import assert from 'node:assert/strict';
import test from 'node:test';
import {duelKit} from './duel-riglib.mjs';

const kit=duelKit();
const {newDuel,SWORD_MOVES:moves,ready,scene,court,fightingTuck:actor,journal,crewV:V,camera}=kit;
const point=n=>n.getWorldPosition(V());
const close=(p,q,e=1e-7)=>assert.ok(p.distanceTo(q)<e,`${p.toArray()} != ${q.toArray()}`);
function* swings(){
 for(const [action,s] of Object.entries(moves)){
    const d=newDuel(0);
    for(let i=0;i<=38;i++){
       const u=i/38;
       d.p.action=action;d.time=d.p.age=u*s.span;
       d.p.spent=+(d.time>=s.wind);
       d.p.yaw=5*u-.6;
       yield d;
    }
 }
}
test('a separate coat follows the duelling body and the glove stays on the grip',()=>{
 scene.updateMatrixWorld(true);
 const skeleton=()=>Object.values(kit.TK.j).map(j=>j.matrixWorld.toArray());
 const saved=skeleton();
 const fall=journal.wick={fall:{side:-1,save:2,caught:5,perfect:3}};
 const before=structuredClone(fall);
 court.root.position.set(66,102,-163);
 for(const d of swings()){
    const prior=structuredClone(d),a=ready(d);
    assert.ok(!a.body.visible&&a.coat.mesh.visible&&a.pin.mesh.visible);
    close(point(a.body),point(a.coat.mesh));
    close(point(a.pin.mesh),kit.plumeBand(a.coat.j.hat,false));
    if(a.blade.root.visible){
       const hand=a.coat.j.hand1,grip=a.blade.root;
       close(point(hand),point(grip));
       const axis=hand.localToWorld(V(0,.1*grip.scale.x,0));
       close(axis,grip.localToWorld(V(0,0,-.1)));
    }
    assert.deepEqual(d,prior);
 }
 assert.deepEqual(fall,before);
 assert.deepEqual(skeleton(),saved);
 delete journal.wick;
});
test('both patterns keep their own copy of the feather and leave it behind on a new journey',()=>{
 journal.wick={fall:{side:1,save:-1,caught:0,perfect:0}};
 const d=newDuel(2);
 try{
    for(let i=0;i<8;i++){
       const old=!!(i&1),won=!!(i&2);
       kit.testCoat(old);
       if(won)journal.duels.kite={wins:1};else delete journal.duels.kite;
       const a=ready(d);
       assert.equal(a.body.visible,old);assert.equal(a.coat.mesh.visible,!old);
       assert.equal(a.pin,won?a.blue:a.bound);
       assert.ok(a.pin.mesh.visible&&(!a.blue||a.blue.mesh.visible!==a.bound.mesh.visible));
       close(point(a.pin.mesh),kit.plumeBand(old?a.j.hat:a.coat.j.hat,old));
    }
    delete journal.wick;kit.testCoat(false);
    const a=ready(d);
    assert.ok(!a.pin.mesh.visible);
    const other=kit.courtCourier(scene,a);
    assert.ok(other.body.visible);
    assert.equal(kit.courtPrintRig(other).parts.length,12);
    let rig=false;
    other.body.traverse(o=>{if(o.isSkinnedMesh)rig=true;});
    assert.ok(!rig);
 }finally{kit.testCoat(false);delete journal.wick;delete journal.duels.kite;}
});
test('the depth stamp uses the coat’s exact joint transforms and follows changes of outfit',()=>{
 const u=kit.makeCourtTrace(actor,court.root);
 let coat=null,n=0;
 for(const d of swings()){
    const old=n++%3===2;
    kit.testCoat(old);ready(d);
    const center=point(actor.body);
    camera.position.copy(center).add(V(2,1.62,4));
    camera.lookAt(center);camera.updateMatrixWorld();
    kit.courtTraceWindow(u,actor,camera);
    assert.equal(u.stamp.children.filter(m=>m.visible).length,1);
    assert.equal(u.plain.visible,old);
    assert.equal(u.coat.visible,!old);
    if(old)continue;
    if(!coat)coat=u.coat;
    assert.equal(coat,u.coat);
    const {position,part,ink}=coat.geometry.attributes;
    const joints=coat.material.uniforms.uParts.value;
    const hero=actor.coat.mesh;
    for(let i=n%137;i<position.count;i+=347){
       const c=V().fromBufferAttribute(position,i);
       const heroPos=hero.localToWorld(hero.applyBoneTransform(i,c.clone()));
       const proof=c.applyMatrix4(joints[part.getX(i)]);
       close(proof,heroPos);
       assert.ok(Number.isFinite(ink.getX(i)));
    }
 }
 kit.testCoat(false);
 assert.equal(u.stamp.children.length,2);
});
