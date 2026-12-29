import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {boot} from './core.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const world=boot('2026-12-29'),shore={x:0,z:187,y:world.groundAt(0,187)};
const kit=duelKit([
 read('73_guardians'),read('74_storm_ink'),read('74_wick_comet'),read('74_first_bonds'),read('74_beach_hawk'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('17_post').match(/const horiz=.*\nconst distanceTo=.*/)[0],
 `const guardiansHome=${JSON.stringify(world.guardiansHome)},P={},sparkLand=34.6,sparkFlight={q:{}};
  const flyleafSlip=()=>{},wakeBell=()=>{},ravelVisitor=()=>{},canChallenge=i=>!i;
  const sparkAshore=()=>sparkFlight.q.t>0;`,
 read('74_gifts').split('const featherGear=')[0]
].join('\n'),['P','sparkFlight','duelPosts','drawGuardianPosts','sparkBonds']);
const {THREE}=kit;
function stand(k,ratio){
 Object.assign(k.P,shore);
 const cam=k.camera,side=Math.max(.63,Math.min(1,ratio*1.42));
 cam.fov=58;cam.aspect=ratio;
 cam.position.set(-side*2.74,shore.y+1.45-6.6*Math.sin(.125),shore.z+6.6*Math.cos(.125));
 cam.lookAt(-side*1.02,shore.y+1.45,shore.z-.2);
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
}
test('the actual opening hawk hands off to one captive at the post, never an extra guardian in a duel or a trial',()=>{
 const {duelPosts:[post],journal,drawGuardianPosts,sparkFlight,court}=kit;
 stand(kit,1.5);
 const n=court.root.children.length;
 drawGuardianPosts(0,true);
 assert.ok(!post.hawk&&post.top.visible);
 for(const r of [32,33.1,33.6,34.4,35,37]){
    sparkFlight.q.t=r;drawGuardianPosts(r,false);
    if(r<33.257)assert.equal(post.base.visible,false);
    else assert.ok(post.base.visible&&post.hawk.root.visible&&!post.top.visible);
 }
 sparkFlight.q.t=0;
 const hawk=post.hawk;
 journal.wick={fall:{side:1,caught:1,save:-1,perfect:0}};
 drawGuardianPosts(37,true);
 assert.ok(hawk.root.visible&&!post.top.visible);
 assert.equal(hawk.bird.root.parent,hawk.root);
 assert.equal(court.root.children.length,n);
 for(let i=0;i<4;i++){
    drawGuardianPosts(40+i,false);
    assert.equal(post.base.visible,false);
    drawGuardianPosts(40+i,true);
    assert.equal(hawk,post.hawk);
 }
 journal.duels.kite={wins:1};
 drawGuardianPosts(48,true);
 assert.ok(!hawk.root.visible&&post.top.visible);
 delete journal.duels.kite;
});
test('the beak stays in the beach frame at rest and each strand meets a different moving wing at every upstroke',()=>{
 const {camera,drawGuardianPosts,duelPosts:[post],journal}=kit;
 journal.wick={fall:{side:-1,caught:6,save:2,perfect:6}};
 const before=structuredClone(journal);
 const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
 for(const aspect of [320/812,390/844,.75,1,688/600,16/9,21/9]){
    stand(kit,aspect);
    for(let i=0;i<=170;i++){
       drawGuardianPosts(51+i/30,true);
       const v=post.hawk,b=v.bird;
       const face=b.head.localToWorld(vec(0,0,-.876)).project(camera);
       assert.ok(Math.abs(face.x)<.91&&Math.abs(face.y)<.891,aspect+' • '+face.toArray());
       const pos=v.lines.mesh.geometry.attributes.position;
       const centre=(n,j)=>vec().fromBufferAttribute(pos,4*n+j).lerp(vec().fromBufferAttribute(pos,4*n+j+1),.5);
       const count=v.lines.used();
       assert.equal(count,144);
       for(const [j,{wing,d}] of b.feathers.entries()){
          const pin=centre(j*count/2,0),tip=centre((j+1)*count/2-1,2);
          assert.ok(pin.distanceTo(vec(-.551*d,.172,-.551*d))<1e-5);
          const actual=v.root.worldToLocal(wing.localToWorld(vec(d*.686,0,1.186)));
          assert.ok(tip.distanceTo(actual)<1e-5);
          assert.ok(kit.sparkBonds.get(wing).lines.used()>140);
       }
    }
 }
 assert.deepEqual(journal,before);
});
test('calm holds the captive still, a close pass clears the lens, a distant player sees the old seal',()=>{
 const k=kit.courtTest(true),post=k.duelPosts[0];
 stand(k,1.32);k.journal.wick={fall:{}};
 k.drawGuardianPosts(1,true);
 const pos=()=>post.hawk.bird.head.getWorldPosition(new THREE.Vector3());
 const a=pos();
 k.drawGuardianPosts(4,true);assert.ok(a.distanceTo(pos())<1e-6);
 k.camera.position.copy(post.hawk.bird.root.getWorldPosition(new THREE.Vector3()));
 k.drawGuardianPosts(5,true);assert.ok(!post.hawk.root.visible);
 k.P.z=234;k.drawGuardianPosts(6,true);
 assert.ok(!post.hawk.root.visible&&post.top.visible&&post.twine.every(m=>m.visible));
});
