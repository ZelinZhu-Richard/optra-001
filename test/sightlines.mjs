import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';

const T=rigBoot().THREE;
const source=['00_util','10_terrain','59_sightlines'].map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {sightSun,sightSphere,sightSelect,sightSheet,sightCasters,T_A,T_B,T_C,VX,VY,VZ}=new Function('THREE',
 source+';return {sightSun,sightSphere,sightSelect,sightSheet,sightCasters,T_A,T_B,T_C,VX,VY,VZ}')(T);
function ground(){
 const coords=new Float32Array(T_A.length*9);
 let at=0;
 for(let i=0;i<T_A.length;i++)for(const vertex of [T_A[i],T_B[i],T_C[i]]){
    coords[at++]=VX[vertex];coords[at++]=VY[vertex];coords[at++]=VZ[vertex];
 }
 const mesh=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(coords,3)));
 return {mesh,s:sightSheet(mesh,38.5),coords};
}
function light(angle,at){
 const sun=new T.DirectionalLight();
 Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:20,far:420});
 sun.target.position.set(...at);
 sun.position.copy(sun.target.position).add(new T.Vector3(Math.sin(angle),.5,Math.cos(angle)).normalize().multiplyScalar(200));
 return sightSun(sun);
}
function lens(from,to,aspect=1.62,offset=false){
 const camera=new T.PerspectiveCamera(59,aspect,.1,1400);
 camera.position.set(...from);camera.lookAt(...to);camera.updateMatrixWorld();
 if(offset)camera.setViewOffset(2400,1200,1600,0,800,600);
 return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
}
// An independent per-triangle plane test. If a triangle might touch
// the frustum it must appear in the draw, including huge edge folds.
function verify(mesh,volume){
 const {drawRange:{start,count},index,attributes:{position}}=mesh.geometry;
 const c=position.array,ids=index.array,end=start+count;
 assert.equal(count%3,0);
 let cursor=start;
 for(let i=0;i<c.length;i+=9){
    if(cursor<end&&ids[cursor]===i/3){
       assert.equal(ids[cursor+1],i/3+1);assert.equal(ids[cursor+2],i/3+2);cursor+=3;continue;
    }
    let culled=false;
    for(const {normal:{x,y,z},constant:d} of volume.planes){
       if(x*c[i]+y*c[i+1]+z*c[i+2]+d<0&&x*c[i+3]+y*c[i+4]+z*c[i+5]+d<0&&
          x*c[i+6]+y*c[i+7]+z*c[i+8]+d<0){culled=true;break;}
    }
    if(!culled)assert.fail('Missing triangle '+i/9);
 }
 assert.equal(cursor,end);
}
test('the original 45,000 island faces stay in order at ground level, above the lamp and through off-axis cameras',()=>{
 const {mesh,s,coords}=ground(),snapshot=coords.slice();
 assert.equal(s.capacity,135000);assert.ok(s.index.array instanceof Uint32Array);
 const views=[
    [[0,6,193],[0,3,180]],[[0,121,-45],[0,10,180]],[[95,17,-24],[70,58,-45]],
    [[-206,24,30],[-187,31,31]],[[6,1,-380],[0,94,-45]],[[0,257,0],[0,0,2]],
    [[183,9,22],[440,14,100]],[[0,6,193],[0,3,180]]
 ];
 let eye=0,shadow=0;
 for(const [j,[from,to]] of views.entries()){
    const view=lens(from,to,[.52,1.5,2.43][j%3],j===4||j===5),sun=light(1.51+j*.73,from);
    sightSelect(s,view,sun);
    verify(mesh,view);eye+=s.eye;
    mesh.onBeforeShadow();verify(mesh,sun);shadow+=s.sun;
    mesh.onAfterShadow();
    assert.deepEqual(s.g.drawRange,{start:0,count:s.eye});
    const version=s.index.version;
    assert.equal(sightSelect(s,view,sun),false);
    assert.equal(s.index.version,version);
    assert.ok(s.index.updateRanges.length<=2);
 }
 assert.ok(eye<views.length*s.capacity*.61);
 assert.ok(shadow<views.length*s.capacity*.45);
 assert.deepEqual(coords,snapshot);
});
test('an empty first pass, a moving light and a full screen can use independent ranges',()=>{
 const mesh=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
    1,2,3,4,5,6,6,0,1, 200,10,2,170,8,3,190,4,2
 ],3)));
 const s=sightSheet(mesh,18),none={intersectsBox:()=>false},all={intersectsBox:()=>true};
 assert.ok(s.index.array instanceof Uint16Array);
 for(const [x,y] of [[0,0],[1,0],[1,1],[0,1],[0,0],[1,1]]){
    sightSelect(s,x?all:none,y?all:none);
    assert.equal(s.eye,x*6);assert.equal(s.sun,y*6);
    mesh.onBeforeShadow();assert.equal(mesh.geometry.drawRange.count,y*6);
    mesh.onAfterShadow();assert.equal(mesh.geometry.drawRange.count,x*6);
 }
});
test('a tree behind you can shadow the trail, and a distant crown has no local shadow draw',()=>{
 const eye=lens([0,6,0],[0,6,-10]),sun=light(.01,[0,0,0]);
 const near={x:0,y:3,z:6,r:2},far={x:0,y:6,z:-290,r:2};
 assert.equal(sightSphere(eye,near),false);assert.equal(sightSphere(sun,near),true);
 assert.equal(sightSphere(eye,far),true);assert.equal(sightSphere(sun,far),false);
 const trees=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),2);
 const shadow=sightCasters(trees,2);
 assert.equal(shadow.geometry,trees.geometry);
 assert.notEqual(shadow.instanceMatrix,trees.instanceMatrix);
 shadow.shown=1;assert.equal(shadow.count,0);
 shadow.onBeforeShadow();assert.equal(shadow.count,1);
 shadow.onAfterShadow();assert.equal(shadow.count,0);
});
