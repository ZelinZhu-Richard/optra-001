import assert from 'node:assert/strict';
import test from 'node:test';
import {rigBoot} from './crew-riglib.mjs';
const c=rigBoot();
const V=c.crewV;
const rigs=c.CREW_CAST.map((_,i)=>[0,1,2,3].map(k=>c.crewRig(i,k)));
test('all sixteen equipment sets bind once, preserve folds and draw in one mesh per character',()=>{
 for(const row of rigs)for(const r of row){
    const {mesh,spec}=r;
    const g=mesh.geometry,A=g.attributes;
    assert.ok(mesh.isSkinnedMesh);
    assert.equal(g.groups.length,0);
    assert.equal(A.position.count%3,0);
    assert.equal(A.position.count/3<22000,true);
    for(const a of Object.values(A)){
       assert.equal(a.count,A.position.count);assert(a.array.every(Number.isFinite));
    }
    const arm=r.j['weapon'+(r.i===1?-1:1)],hands=r.j['hand'+(r.i===1?-1:1)];
    assert(arm&&hands);
    let end=0;
    for(let k=0;k<A.position.count;k++){
       const j=A.skinIndex.getX(k);
       assert(j>=0&&j<spec.length);
       assert.equal(A.skinWeight.getX(k),1);
       assert.ok(Math.abs(V().fromBufferAttribute(A.normal,k).length()-1)<1e-4);
       if(r.i!==1&&spec[j].name==='weapon1'&&Math.abs(A.position.getX(k))+Math.abs(A.position.getZ(k))<1e-5)end=Math.max(end,A.position.getY(k));
    }
    if(r.i!==1)assert.ok(Math.abs(end-c.CREW_CAST[r.i].reach)<1e-5);
    const clone=c.crewRig(r.i,r.arm,true);
    assert.equal(clone.mesh.geometry,g);assert.notEqual(clone.root,r.root);
    assert.notEqual(clone.mesh.skeleton,mesh.skeleton);
    c.crewDropRig(clone);
 }
});
test('every melee stroke places both rendered grips and tips on the moving collision segments',()=>{
 const q=c.crewNew({pos:{x:18.5,z:37.2,yaw:1.715}});
 let n=0;
 for(const a of q.heroes){
    if(a.slot===1)continue;
    const h=c.CREW_CAST[a.slot],r=rigs[a.slot][0];a.fade=1;
    for(const [key,m] of Object.entries({...c.CREW_MOVES[a.slot],...c.CREW_STANCE})){
       for(let age=0;age<m.total;age++){
          a.action={key,age,heading:a.yaw};
          c.crewPose(r,a,age/120);
          r.mesh.updateMatrixWorld(true);
          for(const d of a.slot===2?[-1,1]:[1]){
             const w=r.j['weapon'+d],v=c.crewBladeWorld(a,d);
             assert(V().copy(v.tip).distanceTo(V(0,h.reach,0).applyMatrix4(w.matrixWorld))<1e-6);
             assert(V().copy(v.grip).distanceTo(w.getWorldPosition(V()))<1e-6);
             assert(w.getWorldPosition(V()).distanceTo(r.j['hand'+d].getWorldPosition(V()))<1e-6);
             if(a.slot===3){
                const lower=r.j['hand-1'].getWorldPosition(V());
                const rel=w.worldToLocal(lower);assert(Math.hypot(rel.x,rel.z)<1e-6&&rel.y<-.26);
             }
             n++;
          }
       }
    }
 }
 assert(n>3700);
});
test('pose library keeps limbs within their articular reach, even during simultaneous opposite cuts',()=>{
 const q=c.crewNew();
 for(const a of q.heroes){
    const i=a.slot,r=rigs[i][1],j=r.j,h=c.crewCuttings[i];a.fade=1;
    for(const [key,m] of Object.entries({...c.CREW_MOVES[i],...c.CREW_STANCE})){
       for(let age=0;age<m.total;age++){
          a.action={key,age,heading:a.yaw};
          c.crewPose(r,a,age/120);
          for(const d of [-1,1]){
             const arm=j['upper'+d].scale.y*.28/h.upper;
             assert(j['upper'+d].position.distanceTo(j['hand'+d].position)>.128);
             const leg=j['thigh'+d].scale.y*.356/h.thigh;
             assert(arm>0&&arm<1.052,'arm '+i+' '+key+' '+age+' '+arm);
             assert(leg>0&&leg<1.074,'leg '+i+' '+key+' '+age+' '+leg);
          }
       }
    }
 }
});
test('the bowstring remains pinned to the nock and both bending limbs through the full draw',()=>{
 const a=c.crewNew({pos:{x:10,yaw:3.87}}).heroes[1],r=rigs[1][0];
 a.fade=1;
 for(let age=0;age<120;age++){
    a.action={key:'draw',age};
    c.crewPose(r,a,1.2);r.mesh.updateMatrixWorld(true);
    for(const d of [-1,1]){
       const j=r.j,nock=j.nock.getWorldPosition(V());
       const tip=V(0,.76*d,.199).applyMatrix4(j['limb'+d].matrixWorld);
       const string=j['string'+d];
       assert(string.getWorldPosition(V()).distanceTo(nock)<1e-6);
       assert(V(0,-1,0).applyMatrix4(string.matrixWorld).distanceTo(tip)<1e-6);
       if(age>13)assert(j.hand1.getWorldPosition(V()).distanceTo(nock)<1e-6);
    }
 }
});
test('one strip of courier portraits is unpacked upright without cross-talk',()=>{
 for(const w of [1,2,3,156]){
   const n=c.CREW_CAST.length,source=new Uint8Array(w*w*n*4),dest=new Uint8ClampedArray(w*w*4);
   for(let y=0;y<w;y++)for(let i=0;i<w*n;i++){
      const a=(y*w*n+i)*4;
      source[a]=i%w;source[a+1]=y;source[a+2]=Math.floor(i/w);source[a+3]=255;
   }
   for(let i=0;i<n;i++){
      c.crewReadFace(source,dest,w,n,i);
      for(let y=0;y<w;y++)for(let x=0;x<w;x++){
         const a=(y*w+x)*4;
         assert.ok(dest[a]===x&&dest[a+1]===w-1-y&&dest[a+2]===i&&dest[a+3]===255);
      }
   }
 }
});
