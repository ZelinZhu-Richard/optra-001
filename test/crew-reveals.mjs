import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY;
function start(index,level=1){
 const b=index===4?C.CREW_BINDING:C.crewJobPlace(index);
 const mark={x:b.x,y:b.y,z:b.z+(index===4?14:8),yaw:0};
 const book=C.crewReadRecord({level,port:{visited:true,sent:index===4?15:0,mark}});
 const q=C.crewPortBegin(book),a=C.crewLead(q);
 C.crewSeriesStep(q,{});
 const o=q.port.boss,d={book,carry:0,view:{eye:C.crewLens(a)}};
 return {q,o,d,a};
}
test('the first quiet approach stops the clock. A dodge on any frame starts on the exact next tick',()=>{
 for(let i=0;i<5;i++){
    const {d,q,a,o}=start(i);
    const snapshot=[q.t,q.real,q.clock,o.x,o.y,o.z,a.hp,q.seed];
    assert.equal(o.boss,i+2);
    for(let n=0;n<67;n++){
       assert(C.crewEntrance(d,q,1/60,{}));
       assert.equal(d.carry,0);
    }
    assert.deepEqual([q.t,q.real,q.clock,o.x,o.y,o.z,a.hp,q.seed],snapshot);
    const src={tap:K.evade};
    assert(!C.crewEntrance(d,q,1/60,src));
    C.crewSeriesStep(q,src);
    assert.equal(a.action.key,'dodge');assert.equal(q.t,snapshot[0]+1);
    C.crewPortSave(q);
    assert(C.crewBit(C.crewReadRecord(JSON.parse(JSON.stringify(q.book))).port.faced,i));
    assert(!C.crewEntrance(d,q,1/60,{}));
 }
});
test('no camera takeover when disabled, in reduced motion, in a crowd, in a move or under fire',()=>{
 for(const reason of ['disabled','reduced','threat','winding','busy','used','flight','tap']){
    const {q,d,a,o}=start(0);
    if(reason==='disabled')d.book.cinema=false;
    if(reason==='threat')q.port.threat=2;
    if(reason==='winding')o.plan={};
    if(reason==='busy')a.action={key:'one'};
    if(reason==='used')q.port.log.faced=1;
    if(reason==='flight')q.shots.push({foe:true});
    assert(!C.crewEntrance(d,q,1/60,{tap:reason==='tap'?K.skill:0},reason==='reduced'),reason);
 }
});
test('all five animated reveals stay in focus on tall and broad screens with finite geometry and no dropped triangles',()=>{
 const v=C.crewStage(C.crewBellwater(),1);
 try{
    for(let i=0;i<5;i++){
       const {q,d,o}=start(i);
       assert(C.crewEntrance(d,q,.016,{}));v.eye=d.view.eye;
       for(const aspect of [.464,2.121]){
          v.cam.aspect=aspect;
          for(const k of [.02,.146,.347,.476,.721,.988]){
             const cut=d.entrance;cut.age=k*cut.span;
             C.crewShowActors(v,q);
             C.crewOpenWarden(v,q,cut,aspect);
             assert.equal(v.eye.cut,1);assert(v.eye.converge>3);
             const head=C.crewV(o.x,o.y+o.height*.61,o.z).project(v.cam);
             assert(Math.abs(head.x)<.1&&Math.abs(head.y)<(i===4?.356:.201));
             const fx=C.crewFX(v,q);
             for(const b of [fx.paint,fx.add]){
                assert.equal(b.dropped,0);
                for(const a of Object.values(b.g.attributes))
                   assert(a.array.subarray(0,a.itemSize*b.at).every(Number.isFinite));
             }
             assert(v.heroes.every(r=>!r?.mesh.visible));
             const r=v.foes.get(o);r.mesh.updateMatrixWorld(true);
             assert(r.mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
             if(i===4)for(const sign of [-1,1]){
                const eye=r.j.face.localToWorld(C.crewV(sign*.431,.123,-1.456)).project(v.cam);
                assert(Math.abs(eye.x)<.6&&eye.y>0&&eye.y<.59);
             }
          }
       }
       C.crewShowActors(v,q);assert(!v.naming&&v.heroes[q.front].mesh.visible);
    }
 }finally{C.crewCloseStage(v);}
});
test('the giant press fight fits the hero and target inside the frame at five ranges on both axes',()=>{
 const {q,o,a}=start(4);
 q.focus=o.id;
 const v={blocks:[],heroes:[],foes:[],cam:new C.THREE.PerspectiveCamera(52,1,.07,562)};
 for(const aspect of [1.56,.47])for(const dist of [o.r+.362,3.38,6,12,19]){
    o.z=a.z-dist;v.eye=null;
    for(let j=0;j<20;j++)C.crewFollow(v,q,.05,aspect);
    const get=(unit,ratio,r=0)=>C.crewV(unit.x+r,unit.y+unit.height*ratio,unit.z).project(v.cam);
    assert(get(a,0).y>-.726);
    assert(get(o,1.061).y<.769);
    for(const d of [-1,1])assert(Math.abs(get(o,.751,d*o.r*1.679).x)<.969);
 }
});
