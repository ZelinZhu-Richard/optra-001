// No browser timing. Exercise the actual sight bounds using Three's
// matrices, the two grid sizes and the island's seeded blade positions.
import {sources,three} from './sources.mjs';
import assert from 'node:assert/strict';
const THREE=three();
function build(touch){
 const {files,art,code,stub}=sources('work',/^(59_sightlines|60_)/);
 const body=[stub,...files.concat(art).map(f=>code[f]),
   'const mode="play",Q={far:1},distantIsles={visible:true};',
   'return {tufts,grassChunks,drawMeadow,sea:tideSheet,Q,camera,scene}'].join('\n');
 const dom={createElement:()=>({}),getElementById:()=>({appendChild(){}})};
 return new Function('THREE','document','matchMedia',"'use strict';\n"+body)(THREE,dom,q=>({matches:q==='(pointer: coarse)'&&touch}));
}
for(const touch of [false,true]){
 const {tufts,grassChunks,drawMeadow,sea,Q,camera,scene}=build(touch);
 const g=sea.geometry,count=g.index.count,half=count/2;
 const row=g.userData.rowIndices;
 assert(Number.isInteger(row)&&row>0);
 // The grid is wound in increasing Z. Prove that every omitted index
 // lies strictly behind the seam separating the two halves.
 for(let k=0;k<half-row;k++){
    assert(g.attributes.position.getZ(g.index.getX(k))<0);
    assert(g.attributes.position.getZ(g.index.getX(count-1-k))>0);
 }
 const corners=[[-1,-1],[1,-1],[-1,1],[1,1]];
 const lens=new THREE.PerspectiveCamera();
 const before=(mesh,lens,material=mesh.material)=>mesh.onBeforeRender(null,scene,lens,mesh.geometry,material);
 let north=0,south=0,full=0,checks=0,collapsed=0;
 for(let i=0;i<3600;i++){
    lens.aspect=.45+(i%27)*.1;lens.fov=26+i%70;lens.updateProjectionMatrix();
    lens.position.set(380*Math.sin(i*.125),5,380*Math.cos(i*.073));
    lens.rotation.set((i%43-21)*.041,i*.822,i*.123,'YXZ');
    lens.updateMatrixWorld();
    before(sea,lens);
    const range=g.drawRange;
    if(range.count===count){full++;continue;}
    const first=range.start===0;
    if(first)north++;else south++;
    assert.equal(range.start,first?0:half-row);assert.equal(range.count,half+row);
    for(const [x,y] of corners){
       const z=new THREE.Vector3(x,y,.5).unproject(lens).sub(lens.position).z;
       assert(first?z<0:z>0,'view ray points into omitted water');
    }
 }
 assert(north>100&&south>100&&full>100);
 before(sea,new THREE.OrthographicCamera());assert.equal(g.drawRange.count,count);
 lens.position.set(0,7,90);lens.rotation.set(0,0,0);lens.updateMatrixWorld();
 before(sea,lens,{});assert.equal(g.drawRange.count,count);
 lens.setViewOffset(1280,720,80,90,640,360);before(sea,lens);
 assert.equal(g.drawRange.count,count);
 for(let i=0;i<270;i++){
    Q.far=.56+(i%10)*.07;
    camera.position.set(197*Math.sin(i*.431),6,189*Math.cos(i*.68));
    camera.updateMatrixWorld();drawMeadow();
    for(const [j,m] of tufts.entries()){
       if(!m.visible)continue;
       const geo=m.geometry;
       before(m,camera);
       const all=grassChunks[j].geometry.instanceCount;
       if(geo.instanceCount){assert.equal(geo.instanceCount,all);continue;}
       collapsed++;
       for(const nx of Array.from(geo.attributes.normal.array).filter((_,k)=>!(k%3)))
          assert(Math.abs(Math.abs(nx)-.5)>.05);
       const p=geo.attributes.iPos;
       const threshold=m.material.userData.u.uTuft.value;
       for(let k=0;k<all;k++){
          const dx=p.getX(k)-camera.position.x,dz=p.getZ(k)-camera.position.z;
          assert(dx*dx+dz*dz>threshold*threshold,'potentially visible side leaf');
          checks++;
       }
       // Another pass, another camera. No stale visibility decisions.
       lens.position.set(p.getX(0),p.getY(0),p.getZ(0));lens.updateMatrixWorld();
       before(m,lens);assert.equal(geo.instanceCount,all);
       before(m,camera,{});assert.equal(geo.instanceCount,all);
    }
 }
 assert(checks>1000&&collapsed>10);
 console.log({touch,north,south,full,checks,collapsed});
}
