import assert from 'node:assert/strict';
import test from 'node:test';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),T=C.THREE;
const makeCity=()=>C.crewPortBegin(C.crewReadRecord({port:{sent:15,inked:true,fifth:true,visited:true,mark:{...C.CREW_RECEIVER,yaw:0}}}));
test('Two hands follow both paper leaves through the opening and glance for all four readers',()=>{
 const q=makeCity(),v={sc:new T.Scene(),stone:new T.MeshBasicMaterial()};
 for(const h of q.heroes){
    const r=C.crewRig(h.slot,h.arm);
    for(let n=0;n<=96;n++){
       const t=n/18,page={t,look:h.slot%2===1};
       const actor={...h,x:1.322,y:32,z:-277,yaw:t*2-3.33,hp:1,ground:true,fade:1};
       C.crewPose(r,actor,t+.37,{read:page,relax:.727});
       C.crewHoldPage(v,actor,page);v.sc.updateMatrixWorld(true);
       for(const d of [-1,1]){
          const corner=C.crewV(d*.245,-.037,0).applyMatrix4(v.script.leaves[+(d>0)].matrixWorld);
          const hand=C.crewHandPoint(actor,r,'hand'+d);
          assert.ok(corner.distanceTo(hand)<1e-6);
       }
    }
    C.crewDropRig(r);
 }
 assert.equal(v.script.leaves.length,2);assert.equal(v.sc.children.length,1);
});
test('Each restored name lights only its district until the last answer crosses the entire city',()=>{
 const q=makeCity(),v={sc:new T.Scene(),field:q.field,level:2},p=q.port.log;
 p.sent=0;
 assert.equal(C.crewProcession(v,q),0);assert.ok(!v.parade);
 const counts=[];
 for(const mask of [1,2,4,8,15]){
    p.sent=mask;counts.push(C.crewProcession(v,q));
    const a=v.parade;
    assert.equal(a.paper.geometry.instanceCount,a.air.geometry.instanceCount);
    assert.equal(a.paper.geometry.attributes.rise,a.air.geometry.attributes.rise);
    assert.equal(a.air.geometry.attributes.shape,a.paper.geometry.attributes.shape);
    assert.equal(v.sc.children.length,2);
    assert.ok(a.paper.geometry.attributes.position.count<600);
    assert.ok(counts.at(-1)>9);
 }
 assert.equal(counts.pop(),counts.reduce((a,b)=>a+b,0));
 assert.equal(C.crewProcession(v,q,-100,8),0);
 const early=C.crewProcession(v,q,50,2);
 const middle=C.crewProcession(v,q,396,3);
 const full=C.crewProcession(v,q,730,4);
 assert.ok(early>0&&early<middle&&middle<full);
 assert.equal(v.parade.seeds.length,299);assert.ok(full>260);
 C.crewProcession(v,q,730,0,true);
 const fixed=v.parade.rise.array.slice();
 q.clock+=7215;q.climate.windX=7.22;q.climate.windZ=-6.364;
 C.crewProcession(v,q,730,19.7,true);
 assert.deepEqual(v.parade.rise.array,fixed);
 C.crewProcession(v,q,730,19.7,false);
 assert.notDeepEqual(v.parade.rise.array,fixed);
 for(const a of [v.parade.rise,v.parade.shape])assert.ok(a.array.every(Number.isFinite));
});
test('Finale relights the same world, keeps four faces inside the frame and restores the normal sky',()=>{
 const q=makeCity(),v=C.crewStage(q.field,2);
 v.eye=C.crewLens(C.crewLead(q));
 q.port.log.read=true;q.port.dialog={kind:'read',id:0};
 const before=JSON.stringify(q.book);
 for(const [n,shot] of ['self','lamp','self','return','together','friends'].entries()){
    C.crewShowActors(v,q);C.crewEveningView(v,q,shot,n,3.468);
    const power=v.stone.userData.u.reply.value.x;
    assert.ok(Number.isFinite(power));
    assert.ok(n<4||power===730);
    C.crewNightLights(v,q,shot,3.468);
    assert.equal(v.fx.add.dropped,0);assert.equal(v.fx.paint.dropped,0);
    for(const b of [v.fx.add,v.fx.paint]){
       assert.ok(b.P.subarray(0,b.at*3).every(Number.isFinite));
    }
 }
 assert.ok(v.key.intensity>=2);
 for(const aspect of [.463,.64,.927,1.36,1.86,2.3]){
    for(const t of [0,1.91,3.106,5.91,8.221]){
       const [at,eye,fov]=C.crewAllHome(v,q,t,aspect);
       const portrait=aspect<.813;
       C.crewViewSet(v,at,eye,aspect,portrait?fov+12:fov,0,portrait?-.072:-.028);
       for(const [i,r] of v.heroes.entries()){
          const face=r.mesh.position.clone().add(C.crewV(0,q.heroes[i].height*.87,0)).project(v.cam);
          assert.ok(Math.abs(face.x)<.942&&Math.abs(face.y)<.583&&face.z>0&&face.z<1);
       }
    }
 }
 for(const aspect of [.43,.58,.812,.84,1.173,1.783,2.412]){
    for(const t of [0,.701,1.903,2.327,2.852,3.75,4.91,7.281,21.62]){
       const [at,eye,fov]=C.crewAllHome(v,q,t,aspect,true);
       const portrait=aspect<.813;
       C.crewViewSet(v,at,eye,aspect,portrait?fov+12:fov,0,portrait?-.126:-.104);
       for(const [i,r] of v.heroes.entries()){
          const head=r.mesh.position.clone().add(C.crewV(0,q.heroes[i].height*.87,0));
          const direction=C.crewV(0,0,-1).applyQuaternion(r.j.neck.quaternion).applyQuaternion(r.root.quaternion);
          const forward=eye.clone().sub(head).normalize().dot(direction);
          assert.ok(forward>.29,'Facing '+forward+' at '+t);
          const point=head.project(v.cam);
          assert.ok(Math.abs(point.x)<.945&&point.y<.697&&point.y>-.381,'Face '+i+' at '+aspect+' projects to '+point.toArray());
       }
       const hand=(i,d)=>C.crewHandPoint(v.heroes[i].mesh.position,v.heroes[i],'hand'+d);
       const gap=hand(0,-1).distanceTo(hand(3,1));
       if(!t)assert.ok(gap>.46);
       if(t>=2.32)assert.ok(gap>.102&&gap<.139);
    }
 }
 q.port.dialog=null;C.crewShowActors(v,q);
 assert.equal(v.stone.userData.u.reply.value.y,0);
 assert.ok(v.key.intensity<1.381);
 assert.equal(JSON.stringify(q.book),before);
 C.crewCloseStage(v);assert.equal(v.sc.children.length,0);
});
