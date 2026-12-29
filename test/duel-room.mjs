import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {run} from './duel_bench.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const {THREE}=rigBoot();
const frameRig=new Function('THREE','CALM',
    ['00_util','42_bestiary','44_duel','74_edge','74_duel_edge'].map(read).join('\n')+
    '\n'+read('74_duel_camera').split('const escapeArrow=')[0]+`
 const camera=new THREE.PerspectiveCamera(58,1,.15,1400),court={root:new THREE.Group()},mode='duel',duel={};
 function start(){
   duel.cut=true;
   duel.shot={eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54};
 }
 return {duel,start,camera,pointCourtCamera};
 `);

test('the shoulder shot keeps both fighters in frame across a rush, a roll and a turnaround',()=>{
 let checks=0;
 const foot=new THREE.Vector3(),head=new THREE.Vector3(),prev=new THREE.Quaternion();
 for(const calm of [false,true]){
    const {start,duel,camera,pointCourtCamera}=frameRig(THREE,calm);
    for(const i of [0,1,2])for(const lv of [0,1,2])for(const aspect of [16/9,390/844,.394]){
       const dt=(lv===0?8:lv===2?2:4)/120;
       for(const kind of ['trained','pace','still']){
          camera.aspect=aspect;start();
          let next=0;
          run(i,lv,kind,1,0,d=>{
             if(next>d.real+.00001)return;
             const {p,b}=d;
             pointCourtCamera(d,dt);
             const f=foot.set(p.x,1.03,p.z).project(camera);
             const g=head.set(b.x,[2.1,1.71,2.45][i],b.z).project(camera);
             assert.ok(Math.abs(f.x)<.82&&Math.abs(f.y)<.66&&Math.abs(f.z)<1);
             assert.ok(Math.abs(g.x)<.82&&Math.abs(g.y)<.68&&Math.abs(g.z)<1);
             assert.ok(camera.fov<84&&Math.abs(duel.shot.spin)<(calm?3:4.3));
             if(next>0)assert.ok(prev.angleTo(camera.quaternion)<(calm?6.2:9.1)*dt,'tracking '+d.real);
             prev.copy(camera.quaternion);
             checks++;next+=dt;
          });
       }
    }
 }
 assert.ok(checks>95000);
});
