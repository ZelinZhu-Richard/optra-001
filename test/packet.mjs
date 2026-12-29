import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const source=[
 `const {MAIL}=terrain,LETTERS=MAIL,mailFor=id=>MAIL.find(m=>m.id===id);
  const camera=new THREE.PerspectiveCamera(58,1.7,.068,1000),scene=new THREE.Scene();
  const LAMP=crewV(1,103,-4),finchCut={},Q4=new THREE.Quaternion(),E3=new THREE.Euler(),AC=null;
  let filmT,mode='firstLight',sparkFlight={rehearsal:true,q:{t:0}};
  const mat=new THREE.SpriteMaterial(),swallow={root:new THREE.Group()};
  swallow.root.add(new THREE.Group(),new THREE.Group(),new THREE.Sprite(mat));
  const letterMeshes=MAIL.map(()=>new THREE.Mesh()),flock=()=>({instanceMatrix:{},material:LAMB({})});
  function draw(){scene.updateMatrixWorld(true);}
  function setInst(){}function hillDownbeat(){}function finShore(){}
  function setText(){}const $=()=>({style:{}});
  function place(v,aspect=1.7,first=true){
    filmT=dispatchCut*v;camera.aspect=aspect;sparkFlight.q.t=(v-1)*2.27;
    dispatchFrame(0,first);
    return firstPacket;
  }
  const probe=()=>crescentInk;
  function tap(v){sparkFlight.stamp=(v-1)*2.27;}
  `,
 ...['61_seals','61_postage','68_afterflight','69_dispatch','73_first_packet','74_storm_ink','74_first_crescent','74_first_packet'].map(read)
].join('\n');
const Q=rigBoot({source,terrain:{MAIL:boot().MAIL},exports:[
 'camera','scene','place','probe','tap','packetStow','roundFilm','packetFace','dispatchCut','closeEnvelope'
]});
const {place,camera,crewV:V,roundFilm,packetFace,dispatchCut}=Q;
const cover=roundFilm.letters[5];
const finger=(r,d,k,i)=>r.j['part'+d+'/'+k+'/'+i];
const aspects=[.35,.413,.58,.71,1,1.22,1.78,2.57];
test('the grip follows both creases, then all ten fingers clear the envelope',()=>{
 const r=place(0);
 const a=r.mesh.geometry.attributes;
 const cuts=new Map();
 assert.equal(r.spec.length,37);
 for(let i=0;i<a.position.count;i++){
    const b=r.mesh.skeleton.bones[a.skinIndex.getX(i)];
    assert.equal(a.skinWeight.getX(i),1);
    const p=V().fromBufferAttribute(a.position,i);
    if(!cuts.has(b))cuts.set(b,new Map());
    cuts.get(b).set(p.toArray().join(),p);
 }
 // Transform the real glove corners to letter space, including the
 // three fingertips that leave last in portrait. The ink is above the
 // paper, so check a shell slightly thicker than the sheet itself.
 const m=V(),inverse=new Q.THREE.Matrix4(),matrix=inverse.clone();
 for(const ar of aspects)for(let i=0;i<=100;i++){
    const v=i/300,t=dispatchCut*v;
    place(v,ar);
    inverse.copy(cover.matrixWorld).invert();
    let nearest=[Infinity,Infinity];
    for(const [b,points] of cuts){
       matrix.multiplyMatrices(inverse,b.matrixWorld);
       assert.ok(matrix.elements.every(Number.isFinite));
       for(const p of points.values()){
          m.copy(p).applyMatrix4(matrix);
          if(Math.abs(m.x)>.4||Math.abs(m.y)>.251)continue;
          const dz=m.z-packetFace(m.x,m.y,t).z;
          if(Math.abs(dz)<.014)assert.fail(b.name+' pierces the packet at '+v+' on '+ar);
          if(v<=.11&&b.name.endsWith('/4/2')){
             const hand=+(m.x>0);nearest[hand]=Math.min(nearest[hand],dz);
          }
       }
    }
    if(v<=.11)for(const dist of nearest)assert.ok(dist>.014&&dist<.029);
 }
});
test('Tuck reaches back for the crescent at every width before both hands drop out of shot',()=>{
 for(const aspect of aspects){
    const tip=(v,d)=>{
       const r=place(v,aspect);
       return finger(r,d,0,2).localToWorld(V(0,-.108,0)).project(camera);
    };
    const gap=v=>{
       const u=tip(v,1),p=cover.localToWorld(V(0,-.027,.05)).project(camera);
       return Math.hypot((u.x-p.x)*aspect,u.y-p.y);
    };
    const near=gap(.459);
    assert.ok(near>.101&&near<.198&&near<gap(.333)*.53&&near<gap(.564)*.53);
    assert.ok(tip(.48,-1).y<-1);
    const r=place(.749,aspect);
    const p=r.mesh.geometry.attributes.position,v=V();
    for(let k=0;k<p.count;k++){
       r.mesh.applyBoneTransform(k,v.fromBufferAttribute(p,k)).applyMatrix4(r.mesh.matrixWorld);
       v.applyMatrix4(camera.matrixWorldInverse);
       assert.ok(v.toArray().every(Number.isFinite));
       if(v.z<-camera.near&&v.applyMatrix4(camera.projectionMatrix).y>=-1)assert.fail('hand left on screen');
    }
 }
});
test('seeking, retrying and skipping cannot leave a hand or a thumbprint on another letter',()=>{
 const art=Q.closeEnvelope(5);
 const pose=v=>Object.values(place(v).j).flatMap(b=>b.matrixWorld.toArray());
 const stills=[0,.11,.14,.195,.22,.31,.42,.584,.667];
 const frames=stills.map(pose);
 assert.deepEqual(art.grip.toArray(),[0,0]);
 assert.equal(place(.753).mesh.visible,false);
 for(let i=stills.length-1;i>=0;i--)assert.deepEqual(pose(stills[i]),frames[i]);
 assert.deepEqual(art.grip.toArray(),[1,1]);
 Q.packetStow();
 assert.deepEqual(art.grip.toArray(),[0,0]);
 assert.equal(place(.14,1.47,false).mesh.visible,false);
 assert.deepEqual(art.grip.toArray(),[0,0]);
 assert.equal(place(0).mesh.visible,true);
 for(let i=0;i<5;i++)assert.deepEqual(Q.closeEnvelope(i).grip.toArray(),[0,0]);
});

test('the thread can run from glove to seal to bird in either direction, even across an early tap',()=>{
 const art=Q.closeEnvelope(5);
 for(const aspect of [.421,1.72]){
    const frames=[];
    for(const tap of [.02,.388,.833]){
       Q.tap(tap);
       for(let i=0;i<119;i++){
          const v=tap+i/610;
          if(v>=1)break;
          place(v,aspect);
          const {root,ink}=Q.probe(),g=ink.mesh.geometry;
          assert.ok(root.visible&&g.drawRange.count>0&&g.drawRange.count<g.index.count);
          const data=g.attributes.position.array.slice(0,ink.used()*12);
          assert.ok(data.every(Number.isFinite));
          if(v>.78)assert.ok(roundFilm.bird.visible);
          if(i===0)assert.ok(art.fire.value>1);
          if(i===9)frames.push({tap,v,data});
       }
    }
    Q.packetStow();assert.equal(art.fire.value,0);assert.equal(Q.probe().root.visible,false);
    for(const {v,tap,data} of frames.reverse()){
       Q.tap(tap);place(v,aspect);
       const {ink}=Q.probe();
       assert.deepEqual(ink.mesh.geometry.attributes.position.array.slice(0,ink.used()*12),data);
    }
 }
});
