import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot('2026-12-25',C),S=W.quirePaper(),step=C.crewSeriesStep;
function init(i=13,won=i===13?31:0){
 const [,x,z]=C.CREW_CARBON[i];
 return C.crewCarbonBegin(S,C.crewReadRecord(),W.readCarbonLedger({visited:true,won,charge:100}),
    {x,z:z+9,yaw:0},{quiet:true});
}
function make(q){
 const v=C.crewStage(q.field,2);
 v.eye=C.crewLens(C.crewLead(q));C.crewBindFX(v,q);
 return v;
}
function finite(v){
 assert(v.cam.matrixWorld.elements.every(Number.isFinite));
 assert(v.cam.projectionMatrix.elements.every(Number.isFinite));
 v.sc.updateMatrixWorld(true);
 v.sc.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),o.name));
 for(const b of [v.fx.paint,v.fx.add]){
    assert.equal(b.dropped,0);
    for(const n of ['position','dye','printUV']){
       const a=b.g.attributes[n];for(let i=0;i<a.itemSize*b.at;i++)if(!Number.isFinite(a.array[i]))assert.fail(n+' '+i);
    }
 }
}
test('All six muzzle coordinates agree with the rotated hull at 48 points of its orbit',()=>{
 const q=init(),v=make(q);
 for(let i=0;i<48;i++){
    q.clock=i*257;
    C.crewMorningTick(v,q);
    const b=v.morning.body;
    b.updateMatrixWorld(true);
    const a=C.crewMorningAt(q);
    for(const d of [-1,1])for(let j=-1;j<=1;j++){
       const p=C.crewMuzzle(a,d,j),end=b.localToWorld(new C.THREE.Vector3(4.98*d,-1.64,-5.16*j));
       assert(end.distanceTo(p)<1e-10);
    }
 }
 C.crewCloseStage(v);
});
test('Ghost limbs stay finite through a change of courier, with simultaneous friendly and hostile marks',()=>{
 const q=init(),v=make(q);
 let poses=0;
 for(let i=0;i<1200;i++){
    step(q,{held:K.cut,y:i<149?1:0,tap:i===290?K.copy:i===512?K.miri:i===700?K.skill:i===935?K.orris:0});
    if(i%8)continue;
    C.crewShowActors(v,q);C.crewFollow(v,q,1/60,1);C.crewFX(v,q);finite(v);
    if(v.proofs.ally?.mesh.visible&&v.proofs.enemy?.mesh.visible)poses++;
 }
 assert(poses>2);
 C.crewCloseStage(v);
});
test('The island owns its camera and scenery through every film, a handoff and teardown',()=>{
 const q=init(0),v=make(q),original=new C.THREE.Scene(),rock=new C.THREE.Group();
 original.add(rock,v.sc);
 q.carbon.dialog={kind:'call',id:0};
 for(const shot of ['fleet','miri','tuck','rusk','group','lead','mark','peak','rescue','sinking','street','return','sunrise']){
    for(const aspect of [.46,1,1.79,2.54])for(const t of [.04,1.86,4.78]){
       C.crewCarbonShot(v,q,shot,t,aspect);C.crewCarbonLights(v,q);finite(v);
    }
 }
 C.crewCarbonCloseFilm(v);
 assert(!v.captain.mesh.visible&&!v.script.root.visible&&!v.windowStreet.root.visible);
 q.carbon.dialog=null;C.crewShowActors(v,q);C.crewFollow(v,q,1/60,1.39);C.crewFX(v,q);finite(v);
 C.crewCloseStage(v);
 assert.equal(original.children.length,1);assert.equal(original.children[0],rock);
 assert.equal(v.sc.children.length,0);assert.equal(q.onSample,null);
});

test('Rusk, her rigging and four couriers stay separated throughout the moving shot',()=>{
 const q=init(0),v=make(q),near=v.cam.near,T=C.THREE;
 Object.assign(C.crewLead(q),{x:0,z:187,y:S.floor(0,187),yaw:0});q.controls.yaw=0;
 for(const aspect of [.44,.76,1,1.78,2.54])for(const shot of ['rusk','home','group']){
    for(let i=0;i<=18;i++){
       C.crewCarbonShot(v,q,shot,i*.38,aspect);
       v.sc.updateMatrixWorld(true);
       const heads=[],cam=v.cam;
       for(const r of shot==='group'?v.heroes:[v.captain]){
          const joint=r.j.visor||r.j.head;
          const center=joint.getWorldPosition(new T.Vector3());
          const face=center.clone().project(cam);
          assert(r.mesh.visible);
          for(const x of heads)assert(Math.abs(x-face.x)*aspect>.098);
          heads.push(face.x);
          for(const dx of [-.233,0,.233])for(const dy of [-.19,.35]){
             const a=center.clone().add(new T.Vector3(dx,dy,0).applyQuaternion(cam.quaternion));
             const p=a.clone().project(cam);
             assert(Math.abs(p.x)<.908&&Math.abs(p.y)<.787&&Math.abs(p.z)<1);
             if(aspect!==1)continue;
             if(shot==='group'){
                assert(S.clip(a,cam.position,.087)>.997);
                continue;
             }
             const dir=a.clone().sub(cam.position);
             const beam=new T.Raycaster(cam.position,dir.clone().normalize(),cam.near,dir.length());
             assert.equal(beam.intersectObject(v.morning.body,true).length,0,'A sail covered the captain');
          }
       }
    }
 }
 C.crewCarbonCloseFilm(v);
 assert.equal(v.cam.near,near);
 C.crewCloseStage(v);
});

test('The last ember stays in Tuck’s glove, clear of the lamp, even if the player approaches through a column',()=>{
 const q=init(0,16383),v=make(q),p=q.field.post,h=C.crewLead(q);
 q.carbon.dialog={kind:'dawn',id:14};
 for(const [u,w] of [[0,.444],[2.2,1.136],[4.06,1.777],[5.907,2.354]]){
    Object.assign(h,{x:p.x+4*Math.cos(u),z:p.z+4*Math.sin(u),y:p.y,yaw:u});
    const start=[h.x,h.y,h.z,h.yaw];
    for(let i=0;i<=15;i++){
       C.crewCarbonShot(v,q,'tuck',i*.43,w);C.crewCarbonLights(v,q);
       const r=v.heroes[0],cam=v.cam,V=C.THREE.Vector3;
       v.sc.updateMatrixWorld(true);
       assert(v.spentMatch.visible);
       const grip=r.j.hand1.getWorldPosition(new V());
       assert(grip.distanceTo(v.spentMatch.position)<1e-6);
       const head=r.j.head.getWorldPosition(new V());
       assert(S.clip(head,cam.position,.136)>.999);
       for(const a of [v.emberTip,head]){
          const z=a.clone().project(cam);
          assert(Math.abs(z.x)<.719&&Math.abs(z.y)<.714&&Math.abs(z.z)<1);
       }
       assert.deepEqual([h.x,h.y,h.z,h.yaw],start);
    }
 }
 C.crewCarbonCloseFilm(v);assert(!v.spentMatch.visible);C.crewCloseStage(v);
});
