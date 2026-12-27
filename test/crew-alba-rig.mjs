import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),T=C.CREW_ALBA_LAP;
const r=C.crewAlbaRig(),mesh=r.mesh,g=mesh.geometry;
const p=C.crewAlbaFrame();
const at=(t,bank=1)=>{
 C.crewAlbaPose(p,t,bank);
 C.crewAlbaPoseRig(r,p,t/120,Math.sin(t*.004),.5+.5*Math.cos(t*.01));
 mesh.updateMatrixWorld(true);
 mesh.skeleton.update();
};
const m=C.crewV();

test('all forty hinge ends on the rendered crane coincide with the running surface at every step',()=>{
 assert.ok(mesh.isSkinnedMesh&&!g.groups.length);
 assert.ok(g.attributes.position.count<55000);
 let worst=0;
 const c=C.CREW_ALBA_CUT;
 for(let t=0;t<T;t++){
    at(t,Math.sin(t*.00217));
    for(let i=0;i<c.length-1;i++){
       const bone=r.j['skin'+i];
       for(let k=i;k<=i+1;k++){
          const w=c[k][0]-c[i][0],u=p.row[k];
          m.set(w,0,c[k][1]).applyMatrix4(bone.matrixWorld);
          worst=Math.max(worst,Math.hypot(m.x-u.fx,m.y-u.fy,m.z-u.fz));
          m.set(w,0,c[k][2]).applyMatrix4(bone.matrixWorld);
          worst=Math.max(worst,Math.hypot(m.x-u.bx,m.y-u.by,m.z-u.bz));
       }
    }
 }
 assert.ok(worst<1e-9,'largest hinge gap '+worst);
});

test('the keel never rises through the painted runner, even in the strongest bank',()=>{
 const {position,skinIndex,aRice}=g.attributes;
 const keel=r.spec.findIndex(o=>o.name==='keel');
 assert.ok(aRice.array.every(Number.isFinite));
 const core=[];
 for(let i=0;i<position.count;i++){
    if(skinIndex.getX(i)!==keel)continue;
    if(position.getY(i)>-2&&Math.abs(position.getZ(i))<=9.4)core.push(i);
 }
 assert.ok(core.length>30);
 let gap=-Infinity;
 const mark={};
 for(const side of [-1,1])for(let t=0;t<T;t+=32){
    at(t,side);
    for(const i of core){
       m.fromBufferAttribute(position,i);
       // The tiny red cord on the spine hides the cut edge of the runner.
       if(Math.abs(m.x)<.077&&m.y>-.108)continue;
       m.applyMatrix4(r.j.keel.matrixWorld);
       const o=C.crewAlbaUnder(p,m.x,m.z,mark);
       if(o.edge>.02)gap=Math.max(gap,m.y-o.y);
    }
 }
 assert.ok(gap<0,'body clip '+gap);
});

test('the two eyes blink, the head leads the chest and its throat stays joined when calling',()=>{
 let blink=1;
 for(let t=0;t<T;t+=13){
    at(t,-.81);
    for(const b of mesh.skeleton.bones)assert.ok(b.matrixWorld.elements.every(Number.isFinite));
    const head=r.j.crown.getWorldPosition(m);
    const span=Math.hypot(p.x-head.x,p.y-head.y,p.z-head.z);
    assert.ok(span>15&&span<28);
    for(const [i,len] of C.CREW_ALBA_NECK.entries()){
       const a=r.j['throat'+i],b=r.j['throat'+(i+1)]||r.j.crown;
       const actual=a.getWorldPosition(C.crewV()).distanceTo(b.getWorldPosition(C.crewV()));
       assert.ok(Math.abs(actual-len)<1e-7);
    }
    blink=Math.min(blink,r.j.glance1.scale.y);
    assert.equal(r.j.glance1.scale.y,r.j['glance-1'].scale.y);
 }
 assert.ok(blink<.13);
});

test('each lamp carries inextensible silk clear of the underside over one storm orbit',()=>{
 const silk=C.crewAlbaRibbons(r);
 assert.equal(silk.strips.length,8);
 let stretch=0,speed=0,free=1,clear=0;
 const u={};
 for(let t=0;t<T;t+=4){
    C.crewAlbaPose(p,t,1);C.crewAlbaPoseRig(r,p,t/120);
    C.crewAlbaWakes(silk,{pose:p,storm:1},t);
    for(const a of silk.strips){
       const row=a.points;
       free=Math.min(free,a.tip.distanceTo(row.at(-1).p)/a.length);
       for(let i=1;i<row.length;i++){
          const z=row[i];
          stretch=Math.max(stretch,Math.abs(z.p.distanceTo(row[i-1].p)-a.lengthPer));
          speed=Math.max(speed,z.p.distanceTo(z.old)*120);
          C.crewAlbaUnder(p,z.p.x,z.p.z,u);
          if(u.edge>=-9)clear=Math.max(clear,z.p.y-u.y+.461*Math.max(0,-u.edge)+.25);
       }
    }
 }
 assert.equal(clear,0);
 assert.ok(stretch<1e-9&&speed<58&&free>.69,'stretch '+stretch+' speed '+speed+' free length '+free);
});

test('999 companions steer in a single instanced flock, replay in order and recover after a seek',()=>{
 const v={sc:new C.THREE.Group()},r=C.crewAlbaKin(v),b=r.cloud,g=b.birds;
 assert.equal(g.length,999);
 assert.ok(r.mesh.geometry.isInstancedBufferGeometry);
 assert.equal(r.mesh.geometry.instanceCount,999);
 assert.equal(v.sc.children.length,1);
 const target=C.crewAlbaCloud();
 C.crewAlbaPose(p,0);
 const sample=x=>x.birds.filter((o,i)=>!(i%97)).map(o=>[o.x,o.y,o.z,o.vx,o.vy,o.vz]);
 let span=0,close=Infinity,near=0,fastest=0;
 for(let k=0;k<=240;k++){
    C.crewAlbaCloudStep(b,k,k===0);
    if(k%3===0)C.crewAlbaCloudSeek(target,k*4+2);
    near+=b.near;
    for(const o of g){
       const radius=Math.hypot(o.x,o.y,o.z);
       close=Math.min(close,radius);span=Math.max(span,radius);
       fastest=Math.max(fastest,Math.hypot(o.vx,o.vy,o.vz));
    }
 }
 assert.deepEqual(sample(b),sample(target));
 assert.ok(span<150&&close>32&&fastest<70&&near>g.length*500);
 assert.ok(b.bins.every(x=>x===0));
 for(const t of [2531,99,101,10006]){
    C.crewAlbaKinStep(r,{t,pose:p});
    assert.equal(b.t,Math.floor(t/4));
    for(const a of [r.where,r.head,r.trim])assert.ok(a.array.every(Number.isFinite));
 }
});
