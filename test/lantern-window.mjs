import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
const {THREE}=rigBoot();
const source=fs.readFileSync(new URL('../src/73_lantern_print.js',import.meta.url),'utf8');
function lens(){
 const camera=new THREE.PerspectiveCamera(65,16/9,.15,1400);
 const point=Object.freeze({x:23.72,y:32.4,z:118.77,state:'glide'});
 const check=new Function('THREE','camera','mode','P','caravan',source+'\nvermWindow();return vermEyeLine.value;');
 camera.position.set(23.51,37.08,128.09);camera.lookAt(point.x,point.y+1.47,point.z);
 return {camera,point,view:(mode='play',p=point,train={})=>check(THREE,camera,mode,p,train)};
}
test('under the flying train, the clearing follows the courier across an orbit in camera space',()=>{
 const {camera,point,view}=lens();
 const head=new THREE.Vector3(point.x,point.y+1.47,point.z);
 const centre=view();
 assert.ok(Math.hypot(centre.x,centre.y)<1e-5&&centre.w>2);
 assert.ok(Math.abs(centre.z-head.distanceTo(camera.position))<1e-5);
 for(const angle of [-.6,.2,.7]){
    camera.rotateY(angle);const v=view();
    const world=new THREE.Vector3(v.x,v.y,-v.z).applyMatrix4(camera.matrixWorld);
    assert.ok(world.distanceTo(head)<1e-5);
 }
});
test('boarding closes the sightline treatment and retains the intact scene for photos and tickets',()=>{
 const {view,point}=lens();
 for(const mode of ['postcard','ticket','photo','firstLight','duel','pause'])assert.equal(view(mode).w,0);
 for(const key of ['duty','rider','call'])assert.equal(view('play',point,{[key]:{}}).w,0);
 for(const state of ['ground','hang','swim','climb'])assert.equal(view('play',{...point,state}).w,0);
 assert.ok(view('play',{...point,state:'air'}).w>0);
});

test('on a First Class crossing both approaching seals line up in the carriage window',()=>{
 const {camera,point}=lens();
 const mail=new Function('THREE','camera','P','mode','caravan',source+`
    return course=>{vermWindow(course);return vermMail.value.map(w=>w.clone());};`);
 const window=mail(THREE,camera,point,'play',{});
 const gate=(x,y,z)=>Object.freeze({x:point.x+x,y:point.y+y,z:point.z-z,nx:0,ny:0,nz:-1,r:4.47});
 const near=gate(-3,-1,6),next=gate(9,-3,17);
 const course=Object.freeze({next:0,gates:Object.freeze([near,next])});
 for(const angle of [-.31,.73,-.44]){
    camera.rotateY(angle);
    const pairs=window(course);
    for(const [i,g] of course.gates.entries()){
       const c=pairs[i];
       assert(c.w>g.r);
       const target=new THREE.Vector3(g.x,g.y+1.234,g.z);
       const p=new THREE.Vector3(c.x,c.y,-c.z).applyMatrix4(camera.matrixWorld);
       assert.ok(p.distanceTo(target)<1e-6);
    }
    const [newAim,spare]=window({...course,next:1});
    assert(newAim.equals(pairs[1]));
    assert.equal(spare.w,0);
 }
 const closed=pairs=>assert(pairs.every(w=>!w.w));
 for(const variant of [null,{},{...course,end:1},{gates:[gate(0,0,-9),gate(1,0,27)],next:0}])
    closed(window(variant));
 for(const mode of ['photo','pause','ticket','postcard'])closed(mail(THREE,camera,point,mode,{})(course));
 for(const key of ['call','duty','rider'])closed(mail(THREE,camera,point,'play',{[key]:{}})(course));
 closed(mail(THREE,camera,{...point,state:'air'},'play',{})(course));
 camera.rotateY(Math.PI);closed(window(course));
});
