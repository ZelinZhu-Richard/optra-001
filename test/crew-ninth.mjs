import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const C=rigBoot(),K=C.CREW_KEY,H=C.crewLead,T=C.crewNinthClock;
const W=boot(undefined,C),S=W.quirePaper();
const book=()=>C.crewReadRecord({folds:255,foldBest:[1,2,3,4,5,6,7,8],port:{visited:true},
   arms:[4,4,4,4],otherArms:[4,4,4,4]});
const space=q=>{
 const v=C.crewStage(q.field,1);
 v.eye=C.crewLens(H(q));C.crewBindFX(v,q);
 return v;
};
function shore(city){
 const b=book();
 if(city){const q=C.crewPortBegin(b);q.port.dialog=null;return q;}
 return C.crewCarbonBegin(S,b,W.readCarbonLedger({visited:true,lead:b.front}),
    {x:0,z:187,y:S.bed(0,187),yaw:0},{quiet:true});
}
function buffers(v){
 for(const batch of [v.fx.add,v.fx.paint]){
    assert.equal(batch.dropped,0);
    for(const name of ['position','dye','printUV']){
       const b=batch.g.attributes[name];
       if(!b.array.subarray(0,b.itemSize*batch.at).every(Number.isFinite))assert.fail(name);
    }
 }
}

test('the five stills cover the same letter with stable, independently timed poses',()=>{
 let time=0;
 for(const [i,s] of C.CREW_NINTH_SHOTS.entries()){
    assert.ok(Math.abs(s.start-time)<1e-8);
    const a=T(s.start,true),b=T(s.start+s.duration-.001,true);
    assert.equal(a.index,i);assert.equal(b.index,i);
    assert.equal(a.time,b.time);
    assert.equal(a.line,b.line);
    assert.equal(a.text,1);assert.equal(a.fade,0);
    assert.ok(T(s.start+s.duration*.63).time>s.start);
    time+=s.duration;
 }
 assert.equal(C.CREW_NINTH_SHOTS.length,5);
 assert.ok(Math.abs(time-C.CREW_NINTH_LENGTH)<1e-8);
});

test('one skinned envelope becomes a crane and can be folded backwards in either finish',()=>{
 const poses=r=>{
    r.mesh.updateMatrixWorld(true);
    const p=Object.values(r.j).flatMap(j=>j.matrixWorld.elements);
    assert.ok(p.every(Number.isFinite));return p;
 };
 for(const gold of [false,true]){
    const r=C.crewLetterwingRig(gold),g=r.mesh.geometry;
    assert.equal(r.spec.length,23);
    assert.equal(g.groups.length,0);
    assert.ok(g.attributes.position.count<9200);
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    const n={x:14,y:51,z:32,yaw:.512,bank:.517,pitch:.21,open:0};
    C.crewLetterwingPose(r,n,.631);
    const closed=poses(r);
    for(let i=0;i<=52;i++){
       C.crewLetterwingPose(r,{...n,open:i/52},i*.103);
       poses(r);
    }
    const dist=(a,b)=>r.j[a].getWorldPosition(C.crewV()).distanceTo(r.j[b].getWorldPosition(C.crewV()));
    assert.ok(dist('end-1','end1')>2.5);
    C.crewLetterwingPose(r,n,.631);
    assert.deepEqual(poses(r),closed);
    C.crewDropRig(r);
 }
});

test('10,400 shots over eight benches clear the real scenery, with space for the captions and primary wings',()=>{
 let frames=0;
 for(const city of [false,true]){
    const q=shore(city),v=space(q);
    const snapshot=()=>JSON.stringify([q.clock,q.real,q.t,q.stats,q.book,q.heroes,q.foes]);
    for(const p of C.crewBenches(q)){
       const a=H(q);
       Object.assign(a,{x:p.x,y:p.y,z:p.z,yaw:p.turn,ground:true});C.crewRemember(a);
       const before=snapshot();
       for(const aspect of [.436,1,1.777,2.15])for(const [i,c] of C.CREW_NINTH_SHOTS.entries()){
          for(let j=0;j<=64;j++){
             const t=c.start+(c.duration-.001)*j/64;
             const s=C.crewNinthPicture(v,q,p,T(t),aspect);
             frames++;
             assert.ok(q.field.clip(s.at,s.eye,.18)>.999,'blocked at '+[p.id,t,aspect]);
             const inside=point=>{
                const pos=C.crewVec(point).project(v.cam);
                assert.ok(Math.abs(pos.x)<.938&&Math.abs(pos.y-.11)<.785&&pos.z<1&&pos.z>-1,
                   [p.id,t,aspect,pos.x,pos.y].join(' / '));
             };
             if(i===0)inside(s.casts[0].p);
             if(i===1&&s.u>.64){
                assert.equal(s.casts.length,8);
                for(const pet of s.casts)inside(pet.p);
             }
             if(i>=2){
                for(const joint of ['end1','end-1','crown','silk1-3','silk-1-3','flap'])
                   inside(v.letterwing.j[joint].getWorldPosition(C.crewV()));
             }
             if(j%17===0){C.crewNinthLight(v,q,s);buffers(v);}
          }
       }
       assert.ok(before===snapshot());
    }
    C.crewHideParty(v);
    assert.equal(v.letterwing.mesh.visible,false);
    const all=[v.letterwing,...v.beasts.values(),...[...v.benches.values()].flatMap(x=>[x.pet,x.lamp])];
    C.crewCloseStage(v);
    for(const r of all)assert.ok(!r.mesh.parent);
 }
 assert.equal(frames,10400);
});

test('both real-time choices fit the battle paint pool, including the final strike and the healing seal',()=>{
 for(const send of [true,false]){
    const q=C.crewNew({book:book(),pos:{z:1.58},foes:[['dummy',0,0]]}),v=space(q);
    const keys={0:K.skill,78:K.sen,142:K.skill,220:K.miri,284:K.skill,362:K.orris,426:K.skill,504:K.heavy};
    if(send)keys[814]=K.heavy;
    for(let i=0;i<1347;i++){
       const heavy=i>=504&&i<549||send&&i>=814&&i<846;
       C.crewStep(q,{tap:keys[i]||0,held:heavy?K.heavy:0});
       if(i%5===0){
          C.crewShowActors(v,q);
          C.crewFollow(v,q,1/24,i%2?.457:1.82);
          C.crewFX(v,q);
          buffers(v);
       }
    }
    assert.ok(q.events.some(e=>e.type===(send?'ninthSeal':'ninthMend')));
    assert.ok(!v.letterwing.mesh.visible);
    C.crewCloseStage(v);
 }
});
