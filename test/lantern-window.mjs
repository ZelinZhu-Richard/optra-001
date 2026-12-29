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
