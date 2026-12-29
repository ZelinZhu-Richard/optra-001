import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {boot} from './core.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const world=boot('2026-12-29');
const lib=duelKit([
 read('73_guardians'),read('74_storm_ink'),read('74_wick_comet'),read('74_first_bonds'),read('74_beach_hawk'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('17_post').match(/const horiz=.*\nconst distanceTo=.*/)[0],
 read('52_sling'),read('74_sling'),read('74_sling_wing'),
 `const guardiansHome=${JSON.stringify(world.guardiansHome)},P={},sparkLand=34.6,sparkFlight={q:{}};
 const trip={},STEP=1/120,CAM={want:6.6},mode='play';
 const flyleafSlip=()=>{},wakeBell=()=>{},ravelVisitor=()=>{},canChallenge=i=>!i;
 const sparkAshore=()=>false;
 let hillRig=null,groundAt=()=>0;
 function fit(f,classic){
    groundAt=f;
    if(!hillRig){hillRig=crewHillRig();TK.body.add(hillRig.mesh);}
    hillRig.worn=!classic;
 }
 function coat(){
    if(hillRig.worn)crewHillPose(hillRig,TK.j,2,.351,.11);
    return hillRig.worn?hillRig.j.hand1:TK.j.eR;
 }
 function stage(){return slingStage;}
 function shade(t){slingCross(t);return slingCurtain?.root;}
 function quiet(){return courtTest(true);}`,
 read('74_gifts').split('const featherGear=')[0]
].join('\n'),['P','trip','CAM','fit','coat','quiet','stage','shade','slingPlace','slingBody','slingSomersault','slingLens',
 'slingOff','slingReturnLens','slingWindup','slingPose','slingDraw','duelPosts','drawGuardianPosts']);
const start=k=>k.trip.sling={x:0,y:world.groundAt(0,187),z:187,tick:0,roll:0};
function beach(k,ratio,classic){
 k.fit(world.groundAt,classic);
 const cam=k.camera,side=Math.max(.63,Math.min(1,ratio*1.42)),q=start(k);
 cam.fov=58;cam.aspect=ratio;
 cam.position.set(-side*2.74,q.y+1.45-6.6*Math.sin(.125),q.z+6.6*Math.cos(.125));
 cam.lookAt(-side*1.02,q.y+1.45,q.z-.2);
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 k.slingWindup(q);k.journal.wick={fall:{side:1}};
 return q;
}
function pose(k,q,tick,roll){
 const {TK,camera,P}=k;
 q.tick=tick;q.roll=tick>=roll?roll:0;
 Object.assign(P,k.slingPlace(q));
 TK.root.position.copy(P);
 k.slingLens(q);
 camera.updateMatrixWorld(true);
 k.slingPose(q);
 k.drawGuardianPosts(q.tick/120,true,q);
 const hand=k.coat();
 k.slingDraw();
 return hand;
}
test('the swing holds Tuck in frame to the sand for a miss, either edge of a roll and a silver roll',()=>{
 for(const k of [lib,lib.quiet()])for(const ratio of [320/682,1,2.17]){
    for(const roll of [0,151,231,259]){
       const q=beach(k,ratio,false);
       const prev=k.camera.quaternion.clone();
       for(let n=1;n<384;n+=4){
          pose(k,q,n,roll);
          const {P,camera:c}=k;
          const center=new lib.THREE.Vector3(P.x,P.y+.847,P.z).project(c);
          assert.ok(Math.abs(center.x)<.767&&Math.abs(center.y)<.673,JSON.stringify({ratio,roll,n,center}));
          assert.ok(prev.angleTo(c.quaternion)<.097,'cut at '+n);
          assert.ok(c.position.y>world.groundAt(c.position.x,c.position.z)+.55);
          assert.ok(k.duelPosts[0].hawk.root.visible);
          prev.copy(c.quaternion);
       }
       k.slingOff();
       assert.equal(k.stage().root.visible,false);
       assert.ok(Math.abs(k.CAM.yaw+Math.PI/4)<.002);
    }
 }
});
test('both gloves hold the moving thread all the way to the same right wing knot',()=>{
 const k=lib;
 for(const classic of [false,true]){
    const q=beach(k,16/9,classic);
    for(let n=35;n<333;n+=2){
       const hand=pose(k,q,n,217),v=k.stage();
       const glove=hand.localToWorld(classic?new k.THREE.Vector3(0,-.255,0):new k.THREE.Vector3(.012,0,-.034));
       const g=v.lines.mesh.geometry;
       const at=i=>new k.THREE.Vector3().fromBufferAttribute(g.attributes.position,i);
       assert.ok(glove.distanceTo(at(0).lerp(at(1),.5))<.00003);
       const wing=k.duelPosts[0].hawk.bird.feathers.find(o=>o.d>0).wing;
       const tip=wing.localToWorld(new k.THREE.Vector3(.686,0,1.186));
       const end=(33*3+7*4)*4;
       if(n>=42)assert.ok(tip.distanceTo(at(end+2).lerp(at(end+3),.5))<.00003);
       assert.ok(g.drawRange.count<g.index.count);
       assert.ok(g.attributes.position.array.slice(0,g.drawRange.count/6*12).every(Number.isFinite));
    }
 }
});
test('the shielding feathers appear on a miss, then disappear before landing and stay away on a roll',()=>{
 const k=lib,q=beach(k,1.62,false);
 for(const [n,roll,count] of [[216,0,0],[275,0,7],[309,0,7],[351,0,0],[275,234,0]]){
    pose(k,q,n,roll);
    const fan=k.stage().fan.filter(r=>r.mesh.visible);
    assert.equal(fan.length,count);
    for(const r of fan)assert.ok(r.j.vane8.getWorldPosition(new k.THREE.Vector3()).distanceTo(k.P)<4.2);
 }
});

test('the two lenses see a continuous feather at the cut, even with court overscan',()=>{
 const k=lib,{camera:c,THREE}=k;
 const ray=new THREE.Raycaster();
 for(const ratio of [.391,.577,1,1.78,2.512,3.18])for(const house of [false,true]){
    beach(k,ratio,false);
    if(house)c.setViewOffset(700*ratio,700,0,.083*700,700*ratio,700);
    else c.clearViewOffset();
    c.fov=house?39.7:63;
    c.updateProjectionMatrix();c.updateMatrixWorld(true);
    const shade=k.shade(0);shade.updateMatrixWorld(true);
    assert.ok(shade.visible);
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
       ray.setFromCamera({x:i/4,y:j/4},c);
       const hits=ray.intersectObject(shade,true);
       assert.ok(hits.length,JSON.stringify({ratio,house,i,j}));
       assert.ok(hits[0].distance>c.near&&hits[0].distance<5.9);
    }
    k.slingOff();
    assert.equal(shade.visible,false);
    assert.equal(k.shade(.34).visible,false);
 }
 const calm=k.quiet();beach(calm,1,false);
 assert.equal(calm.shade(0),undefined);
});

test('letting go blends from the last frame, responds to look at once and leaves a normal island lens',()=>{
 for(const ratio of [.41,1.68])for(const n of [1,26,58,147,225,249,287,324,373]){
    const k=lib,q=beach(k,ratio,true),{THREE,camera:c,CAM,P}=k;
    pose(k,q,n,222);
    const pos=c.position.clone(),rot=c.quaternion.clone();
    P.state='glide';k.slingOff(true);
    const normal=()=>{
       c.position.set(P.x-5.18,P.y+4.56,P.z+5.18);
       c.lookAt(P.x,P.y+1.73,P.z);
    };
    normal();
    k.slingReturnLens(0);
    assert.ok(c.position.distanceTo(pos)<1e-5);
    assert.ok(c.quaternion.angleTo(rot)<1e-6);
    P.x+=.22;
    CAM.yaw+=.129;
    normal();k.slingReturnLens(0);
    const turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),.129);
    assert.ok(c.quaternion.angleTo(turn.multiply(rot))<1e-6);
    for(let i=0;i<15;i++){
       normal();
       const end=c.position.clone(),goal=c.quaternion.clone();
       k.slingReturnLens(1/30);
       assert.ok(c.position.y>world.groundAt(c.position.x,c.position.z)+.25);
       if(i>=12){
          assert.ok(c.position.distanceTo(end)<1e-5);
          assert.ok(c.quaternion.angleTo(goal)<1e-6);
       }
    }
 }
});
