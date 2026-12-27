import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),V=C.crewV,K=C.CREW_KEY;
const stage=q=>{
 const v=C.crewStage(q.field,2);
 v.eye=C.crewLens(C.crewLead(q));C.crewBindFX(v,q);
 return v;
};
function show(v,q,ratio=1.43){
 C.crewShowActors(v,q);C.crewFollow(v,q,1/60,ratio);C.crewFX(v,q);
 for(const m of [v.cam.matrixWorld,v.cam.projectionMatrix])assert.ok(m.elements.every(Number.isFinite));
 v.sc.updateMatrixWorld(true);
 v.sc.traverseVisible(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))assert.fail(o.name);});
 for(const b of [v.fx.paint,v.fx.add]){
    assert.equal(b.dropped,0);
    for(const n of ['position','dye','printUV']){
       const a=b.g.attributes[n];
       for(let i=0;i<a.itemSize*b.at;i++)if(!Number.isFinite(a.array[i]))assert.fail(n+' '+i);
    }
 }
}
test('all twenty partner outfits fit in one mesh per actor, with independently hinged gear and faces',()=>{
 for(const a of C.crewNew().reserve){
    const set=new Set();
    for(let k=0;k<5;k++){
       const r=C.crewRig(a.role,k),g=r.mesh.geometry;
       set.add(g);assert.ok(r.mesh.isSkinnedMesh&&r.j.weapon1&&r.j.head&&r.j.mouth);
       assert.ok(g.attributes.position.count<66000);
       assert.equal(g.groups.length,0);
       for(const attr of Object.values(g.attributes)){
          assert.equal(attr.count,g.attributes.position.count);
          assert.ok(attr.array.every(Number.isFinite));
       }
       assert.ok(g.attributes.skinIndex.array.every(i=>i<r.spec.length));
       const ghost=C.crewRig(a.role,k,true);assert.equal(ghost.mesh.geometry,g);
       assert.notEqual(r.mesh.skeleton,ghost.mesh.skeleton);
       C.crewDropRig(ghost);C.crewDropRig(r);
    }
    assert.equal(set.size,5);
 }
});
test('every tick of both gauntlets, lance, orrery, gong and mallet stays within joint limits and agrees with combat',()=>{
 const q=C.crewNew({pos:{x:8.31,y:0,z:11.02,yaw:1.711}});
 let samples=0;
 for(const a of q.reserve){
    const r=C.crewRig(a.role),j=r.j,s=C.crewCuttings[a.role];a.fade=1;
    const tools=C.crewTwoHands(a)?[-1,1]:[1];
    for(const [key,m] of Object.entries({...C.crewMoveTable(a),...C.CREW_STANCE})){
       for(let age=0;age<m.total;age++){
          a.action={key,age,heading:a.yaw};
          C.crewPose(r,a,age/120);r.mesh.updateMatrixWorld(true);
          for(const d of [-1,1]){
             assert.ok(j['upper'+d].scale.y*.28<s.upper*1.052);
             assert.ok(j['thigh'+d].scale.y*.356<s.thigh*1.074);
             assert.ok(j['upper'+d].position.distanceTo(j['hand'+d].position)>.128);
          }
          for(const d of tools){
             const b=C.crewBladeWorld(a,d),weapon=j['weapon'+d];
             const length=a.role===7&&d<0?.49:C.crewBio(a).reach;
             assert.ok(C.crewVec(b.tip).distanceTo(V(0,length,0).applyMatrix4(weapon.matrixWorld))<1e-6);
             assert.ok(C.crewVec(b.grip).distanceTo(weapon.getWorldPosition(V()))<1e-6);
             assert.ok(weapon.getWorldPosition(V()).distanceTo(j['hand'+d].getWorldPosition(V()))<1e-6);
             samples++;
          }
       }
    }
    C.crewDropRig(r);
 }
 assert.ok(samples>4600);
});
test('two rigs share the stage during a handoff and subsequent rotations reuse their bindings',()=>{
 const q=C.crewNew({pos:{z:2.2},foes:[['dummy',0,0]]}),v=stage(q);
 for(let i=0;i<4;i++){
    q.front=i;
    for(const a of q.roster){a.action=null;a.stay=0;a.fade=+(a===C.crewLead(q));}
    show(v,q);const before=v.heroes[i],start=q.stats.handoffs;
    let witnessed=false;
    for(let n=0;n<250;n++){
       C.crewStep(q,{tap:n===0?K.cut:n===26||n===156?K.handoff:0});
       // A contact may freeze the clock the instant the button is
       // pressed. The first simulation tick after hit stop owns it.
       if(!witnessed&&q.stats.handoffs>start){
          witnessed=true;show(v,q);
          assert.equal(before===v.reserve[i],true,`departing ${i} at ${n}, ${q.t}`);assert.equal(v.heroes[i].role,i+4);
          assert.ok(before.mesh.visible&&v.heroes[i].mesh.visible);
       }else if(n%7===0)show(v,q);
    }
    assert.equal(witnessed,true);assert.equal(q.stats.handoffs-start,2);
    show(v,q);
    assert.equal(before===v.heroes[i],true,`lead ${i} after ${q.t}`);assert.equal(v.reserve[i].mesh.visible,false);
 }
 C.crewCloseStage(v);
});
test('the 3D paint buffers and both camera orientations survive the partners’ attacks, fields, bursts and seal',()=>{
 for(let i=0;i<4;i++){
    const q=C.crewNew({front:i,hand:15,pos:{z:2.24},foes:[['dummy',0,0],['dummy',1.942,-2]]});
    const a=C.crewLead(q),v=stage(q);
    const keys={0:K.skill,159:K.heavy,373:K.burst,616:K.chorus};
    for(let n=0;n<966;n++){
       if(n===373)a.energy=100;
       if(n===616){q.signs=15;q.team=100;}
       C.crewStep(q,{tap:keys[n]||0,held:n>=159&&n<231?K.heavy:0});
       if(n%9===0)show(v,q,n%2?1.6:.53);
    }
    assert.equal(q.stats.bursts[i],1);
    assert.equal(q.stats.chorus,1);
    C.crewCloseStage(v);
 }
});

test('the camera separates hero from target until the hit reads, without steering the player',()=>{
 for(const aspect of [1.61,.534])for(const front of [0,1,2,3]){
    const q=C.crewNew({hand:15,front,pos:{z:front===2?6.2:2.4},foes:[['dummy',0,0]]});
    const a=C.crewLead(q),o=q.foes[0],v={heroes:[],foes:[],cam:new C.THREE.PerspectiveCamera(53,aspect,.07,520)};
    a.energy=100;a.pips=C.CREW_PIP_MAX[front];
    const end=Math.round(C.crewMoveTable(a).burst.cinema*2.31);
    for(let j=0;q.t<end&&j<3000;j++){
       C.crewStep(q,{tap:j?0:K.burst});
       if(j%2===0)C.crewFollow(v,q,1/60,aspect);
    }
    const aim=(b,p=.68)=>V(b.x,b.y+b.height*p,b.z).project(v.cam);
    assert.ok(aim(o).x-aim(a).x>(aspect<1?.25:.149));
    assert.ok(aim(a,0).y>-.73&&aim(o,1).y<.79);
    assert.equal(v.eye.yaw,0);
    v.eye=null;
    C.crewFollow(v,q,1/60,aspect,{calm:true});
    assert.equal(v.eye.shoulder,0);
 }
});

test('all eight living weapons and paper companions remain finite at rest, on a relay and in reverse',()=>{
 const instances=new Set();
 for(let role=0;role<8;role++){
    const hero=C.crewRig(role,4),rig=C.crewBeastRig(role);
    for(const r of [hero,rig]){
       const g=r.mesh.geometry;
       assert.ok(r.mesh.isSkinnedMesh);
       assert.equal(g.groups.length,0);
       assert.ok(g.attributes.position.count<(r===rig?7400:66000));
       for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
       assert.ok(g.attributes.skinIndex.array.every(i=>i<r.spec.length));
       instances.add(g);
    }
    const poses=[0,22,61,304,708,319,22,0];
    let visit=null;
    for(const t of poses){
       C.crewBeastPose(rig,{age:t,x:0,y:1,z:0,yaw:0,dive:t===319?{age:34,at:27}:null},t/120);
       rig.mesh.updateMatrixWorld(true);
       const frame=Object.values(rig.j).flatMap(b=>b.matrixWorld.elements);
       assert.ok(frame.every(Number.isFinite));
       if(t===22){
          if(visit)assert.deepEqual(frame,visit);
          visit=frame;
       }
    }
    C.crewDropRig(rig);C.crewDropRig(hero);
 }
 assert.equal(instances.size,16);
});
test('the four-fold relay obeys both camera settings and the battle paint pool',()=>{
 const q=C.crewNew({book:{arms:[4,4,4,4]},pos:{z:1.58},foes:[['dummy',0,0]]});
 const v=stage(q),keys={0:K.skill,78:K.sen,142:K.skill,220:K.miri,284:K.skill,362:K.orris,426:K.skill,504:K.heavy};
 for(let j=0;j<802;j++){
    C.crewStep(q,{tap:keys[j]||0,held:j>=504&&j<549?K.heavy:0});
    if(j%13===0)show(v,q,j%2?.62:1.79);
    if(j===657){
       assert.ok(C.crewBeastArc(q,C.crewLead(q),v.eye,false)>0);
       assert.equal(C.crewBeastArc(q,C.crewLead(q),v.eye,true),0);
    }
 }
 assert.equal(q.bestParade,4);
 assert.equal(v.beasts.size,4);
 for(const r of v.beasts.values())assert.equal(r.mesh.visible,false);
 C.crewCloseStage(v);
 for(const r of v.beasts.values())assert.ok(!r.mesh.parent);
});
