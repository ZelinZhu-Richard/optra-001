import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const {morrowGuide,morrowSeek,sparkTarget,sparkPlace,sparkMarks}=game;
const branch=read('72_court').match(/function branch\([\s\S]*?\n\}/)[0];
const Q=rigBoot({source:[branch,
 'const {sparkPlace,sparkTarget,morrowSeek,sparkMarks}=terrain,camera=new THREE.PerspectiveCamera(60,1.6,.01,2000),compassPoint=new THREE.Vector3();',
 read('74_storm_ink'),read('74_morrow')].join('\n'),
 exports:['morrowGlass','morrowPose','morrowEdges','morrowDraw','morrowTrail','morrowLight','morrowClear','camera'],terrain:game});
const {THREE,camera}=Q;
test('the second pair of wings follows its own tape on both routes, including after rewinds',()=>{
 for(const side of [-1,1]){
    const a={root:new THREE.Group()},other=morrowGuide(side,true);
    const race={run:other},you=morrowGuide(side,false),he=morrowGuide(-side,false);
    Q.morrowDraw(a,other.last,sparkPlace(other.last));
    assert.equal(a.rival,undefined);
    let read=0,bright=0;
    for(const run of [you,he]){
       for(let tick=215;tick<run.tape.ticks;tick+=31){
          const q=morrowSeek(run,tick).q,p=sparkPlace(q);
          camera.position.set(p.x-8*p.fx,p.y+4,p.z-8*p.fz);
          camera.lookAt(p.x,p.y,p.z);camera.updateMatrixWorld();
          Q.morrowDraw(a,q,p,race);
          if(!a.rival?.root.visible)continue;
          const v=a.rival;
          assert.ok(v.ink.used()<176);
          assert.ok(v.root.children[3].geometry.instanceCount<36);
          const pos=v.ink.mesh.geometry.getAttribute('position').array;
          assert.ok(pos.subarray(0,12*v.ink.used()).every(Number.isFinite));
          const b=sparkPlace(morrowSeek(other,tick).q);
          assert.equal(v.sail.mesh.position.x,b.x);assert.equal(v.pilot.mesh.position.z,b.z);
          read++;bright+=v.ink.used();
       }
    }
    assert.ok(read>40&&bright>2400);
    const v=a.rival;
    assert.equal(v.root.visible,false);
    Q.morrowDraw(a,other.last,sparkPlace(other.last),null);
    assert.equal(v.root.visible,false);
    const fresh=Q.morrowGlass(new THREE.Group());
    let tips=0;
    for(let i=race.trail.length-1;i>=0;i-=7){
       if(!race.trail[i])continue;
       const q=morrowSeek(other,i*5).q;
       Q.morrowPose(fresh,q,sparkPlace(q),1);
       Q.morrowEdges(fresh.sail).forEach((tip,k)=>{
          assert.ok(tip.distanceTo(race.trail[i][k])<1e-7);
          tips++;
       });
    }
    assert.ok(tips>120);
 }
});
test('both fork apertures part the trail in front of the stars, without moving the other pilot',()=>{
 const v=Q.morrowGlass(new THREE.Group()),run=morrowGuide(-1,true);
 const q=morrowSeek(run,run.splits[1].tick-137).q,p=sparkPlace(q);
 assert.equal(q.next,1);
 camera.position.set(p.x,p.y+4,p.z-11);camera.lookAt(p.x,p.y+1,p.z);
 camera.updateMatrixWorld();
 Q.morrowClear(v,p,q);
 for(const side of [-1,1]){
    const dot=new THREE.Vector3().copy(sparkTarget(q.next,side));
    const point=dot.clone().lerp(camera.position,.35);
    assert.equal(Q.morrowLight(v,point),0);
    assert.equal(Q.morrowLight(v,point.clone().add(new THREE.Vector3(0,9,0))),1);
    assert.equal(Q.morrowLight(v,dot.lerp(camera.position,-.1)),1);
 }
 assert.equal(Q.morrowLight(v,camera.position),0);
 assert.equal(sparkMarks.length,6);
});
