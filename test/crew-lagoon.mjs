import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),T=C.THREE;
test('a rolled, pitched lens clips against the moving water and has the right reflection',()=>{
 for(const h of [-1.31,.719,3.512])for(const roll of [0,.31,-.68])for(const w of [.44,1.597,2.28]){
    const a=new T.PerspectiveCamera(62,w,.067,626),b=new T.PerspectiveCamera();
    a.position.set(18,12+h,27);
    a.lookAt(2,h+1,-4);a.rotateZ(roll);
    assert(C.crewTideLens(a,b,h));
    assert(Math.abs(b.position.y-(h-12))<1e-8);
    for(const x of [0,2,9])for(const y of [.187,1,4.2]){
       const p=new T.Vector3(x,y+h,-9),below=new T.Vector3(x,h-y,-9);
       const v=p.clone().project(b),d=below.clone().project(a);
       assert(v.z>=-1&&v.z<1);
       assert(below.clone().project(b).z< -1);
       assert(Math.abs(v.x+d.x)<1e-9);
       assert(Math.abs(v.y-d.y)<1e-9);
       assert(v.unproject(b).distanceTo(p)<1e-7);
    }
    a.position.y=h+.022;
    assert.equal(C.crewTideLens(a,b,h),false);
 }
});
test('the shoreline is independent of texture size on the display and overhead bridges leave open water',()=>{
 const f=C.crewLayers(),centre=352;
 C.crewBlock(f,5,.98,5,18,11,{kind:'dock'});
 C.crewBlock(f,37,7.182,5,18,11,{kind:'breakwater'});
 C.crewBlock(f,-35,8.12,5,18,11,{kind:'bridge',deep:.48});
 const t=C.crewFoamAtlas(f);
 assert.equal(t.image.width,centre*2);
 const texel=(x,z,i=0)=>t.image.data[(x+centre+(z+centre)*2*centre)*4+i];
 assert(texel(5,5)>245&&texel(16,5)>100);
 assert.equal(texel(5,5,2),0);assert.equal(texel(5,5,1),88);
 assert.equal(texel(37,5,2),255);
 assert.equal(texel(-35,5),0);
 t.dispose();
});
