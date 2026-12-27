import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';

const C=rigBoot(),K=C.CREW_KEY,W=boot('2026-12-27',C),paper=W.quirePaper();
const h=C.crewLead;
function ride(opts={},spec={}){
 const b=C.crewReadRecord(spec);
 const ledger=W.readCarbonLedger({visited:true,lead:b.front});
 const q=C.crewCarbonBegin(paper,b,ledger,{x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
 const a=h(q),w=C.crewAlbaBegin(q,opts),o=w.keeper;
 const go=(n=1,key={})=>{
    for(let i=0;i<n;i++)C.crewSeriesStep(q,typeof key==='function'?key(i):key);
 };
 return {q,a,o,w,go};
}

const vec=C.crewV;
const r=C.crewIroRig(),j=r.j;
const angle=Math.PI*2/C.CREW_IRO_RAYS;
function spoke(i){
 return vec(Math.sin(angle*i),0,-Math.cos(angle*i)).applyQuaternion(j['seam'+i].quaternion);
}

test('every gore conserves its edge length and the twelve stays touch their ribs throughout a full turn',()=>{
 assert.ok(r.mesh.isSkinnedMesh);
 assert.ok(r.mesh.geometry.attributes.position.count<43000);
 const end=vec();
 for(let k=0;k<=240;k++){
    C.crewIroOpen(r,k/240,k*.042);
    r.mesh.updateMatrixWorld(true);
    for(let i=0;i<C.CREW_IRO_RAYS;i++){
       const gap=spoke(i).dot(spoke((i+1)%C.CREW_IRO_RAYS));
       assert.ok(Math.abs(gap-Math.cos(angle))<1e-10);
       if(i%4)continue;
       const tip=spoke(i).multiplyScalar(.422).applyMatrix4(j.sunshade.matrixWorld);
       end.set(0,-.472,0).applyMatrix4(j['stay'+(i/4)].matrixWorld);
       assert.ok(tip.distanceTo(end)<1e-9);
    }
 }
});

test('all ten attack animations keep the shaft out of her head, with bounded joint extension',()=>{
 const {q,o,w,a}=ride({bank:.91});
 for(const [key,m] of Object.entries(C.CREW_IRO_MOVES)){
    const line=new C.THREE.Line3(),target=vec();
    for(let t=1;t<m.wind+m.hit;t++){
       C.crewAlbaPose(w.pose,2341+t,.91);
       C.crewAlbaBoard(q,o,0,-2,w.pose.yaw+Math.PI);
       C.crewAlbaBoard(q,a,0,3);
       o.iro.height=0;o.iro.side=1;o.iro.after=null;
       const p=C.crewIroOrder(q,o,key);
       p.age=t-1;C.crewIroStep(q,o);
       C.crewIroPose(r,o,(2341+t)/120,q.field.floor);
       r.mesh.updateMatrixWorld(true);
       line.set(j.haft.getWorldPosition(vec()),j.sunshade.getWorldPosition(vec()));
       const head=j.head.getWorldPosition(vec());
       assert.ok(line.closestPointToPoint(head,true,target).distanceTo(head)>.33,key+' '+t);
       for(const d of [-1,1]){
          const arm=Math.max(j['upper'+d].scale.y/1.171,j['fore'+d].scale.y/1.161);
          const leg=Math.max(j['thigh'+d].scale.y/1.25,j['knee'+d].scale.y/1.23);
          assert.ok(arm<1.02&&leg<1.08,key+' '+t);
       }
    }
 }
});

const view=(q,aspect)=>({aspect,cam:new C.THREE.PerspectiveCamera(53,aspect,.063,1700),
 eye:C.crewLens(h(q)),foes:new Map(),heroes:[]});
test('the lock follows both bodies over a whole orbit on a phone, tablet and wide screen',()=>{
 const {q,w,o,go}=ride({},{front:2,hand:15});
 o.second=true;w.round=2;
 const views=[.456,.72,1.46,2.36].map(s=>view(q,s));
 let frames=0;
 for(let t=0;t<12000;t+=4){
    const a=h(q);
    a.hp=a.max;
    const gap=C.crewGap(a,o);
    go(4,i=>({x:Math.sin(t*.002),y:gap>8?.971:gap<2?-.733:0,
       yaw:views[0].eye.yaw,tap:i===0&&t%852===0?K.jump:0}));
    if(w.mode!=='duel'){for(const v of views)v.eye.start=true;continue;}
    for(const v of views){
       C.crewFollow(v,q,1/30,v.aspect,{cinema:false});
       for(const b of [h(q),o])for(const height of [0,b.height]){
          const p=vec(b.x,b.y+height,b.z).project(v.cam);
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,
             v.aspect+' at '+t+' '+[p.x,p.y,p.z]);
       }
    }
    frames++;
 }
 assert.ok(frames>2100);
});

test('scene cameras retain finite transforms in both steady and moving modes across every cut',()=>{
 const {q,w,o,go}=ride({arrive:true,home:true});
 for(const part of ['arrive','change','quiet','home']){
    if(part==='change'){o.hp=o.iro.half;go();}
    if(part==='quiet'){o.hp=0;go();}
    assert.equal(w.mode,part);
    const views=[.458,1.78,2.39].map(s=>view(q,s));
    while(w.mode===part){
       C.crewIroPose(r,o,w.t/120,q.field.floor);
       r.mesh.updateMatrixWorld(true);
       for(const v of views){
          v.foes.set(o,r);
          for(const motion of [true,false]){
             assert.ok(C.crewAlbaFilm(v,q,v.aspect,motion));
             assert.ok(v.cam.matrixWorldInverse.elements.every(Number.isFinite));
             assert.ok(v.cam.position.distanceTo(v.eye.at)>.16);
             assert.ok(v.cam.projectionMatrix.elements.every(Number.isFinite));
          }
       }
       go(Math.min(C.CREW_ALBA_SCENES[part]-w.moment,9));
    }
 }
 assert.equal(w.mode,'won');
});
