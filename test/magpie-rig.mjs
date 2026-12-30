import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const g=boot('2026-12-29');
const rig=rigBoot({
 terrain:g,
 source:[
    `const {STEP,sparkLaunch,sparkLand,sparkMarks,sparkStrike,sparkPoint,sparkSplice,sparkBasis,sparkHeight,
       sparkParting,sparkLiftStart,sparkLiftEnd,sparkWindow}=terrain;
     const camera=new THREE.PerspectiveCamera(52,1,.1,1241),TK={root:{visible:true}},mode='firstLight';
     const roundFilm={bird:new THREE.Group()},sparkFlight={};
     const geometry=new THREE.PlaneGeometry(3.3,2.35,12,8).rotateX(-Math.PI/2).toNonIndexed();`,
    read('52_first_reply'),read('52_magpie'),read('59_canopy'),read('72_court').split('function paintDie')[0],
    read('74_wick_comet').match(/function wickStitch\([\s\S]*?\n\}/)[0],
    read('74_storm_ink'),read('74_red_gulls'),read('74_red_ink'),read('74_first_fall'),
    read('74_first_light'),read('74_first_catch'),read('74_first_ink'),read('74_first_stars'),
    read('74_blackfin'),read('74_magpie'),
    `const letter={open:1,grp:new THREE.Group(),mesh:{geometry},table:leafTable(geometry.attributes.position.array)};
     const leaf=makeCanopy(); resetCanopy(leaf);
     function runPose(q,r,stage){
       const p=terrain.sparkPlace(q);
       sparkCamera(q,p);
       Object.assign(sparkFlight,{q,thief:r});
       const at=letter.grp;
       at.position.set(p.x,p.y+2.025,p.z);
       at.rotation.set(-.31,p.yaw,q.bank+q.t,'YXZ');
       pressLeaf(leaf,letter.table,geometry.attributes.position.array,1,q.flow,q.bank);
       sparkStars(letter);
       const tip=roundFilm.bird.position;
       tip.copy(at.position).addScaledVector(camera.getWorldDirection(crewV()),7.3);
       stage.eel.j.crown.position.copy(tip).add(crewV(8,3,-6).applyQuaternion(camera.quaternion));
       magpieDraw(stage,sparkFlight,camera);
       return sparkTrim;
     }`
 ].join('\n'),
 exports:['runPose','magpieDraw','magpiePress','magpieFrame','magpieStart','camera','magpieAnchor','letter']
});
const {THREE,camera,runPose,magpiePress,magpieFrame,magpieStart,magpieDraw}=rig;
const rigStage=()=>({root:new THREE.Group(),eel:{j:{crown:new THREE.Group()}}});
test('the two locks peel away from live hinge pins and both lights reach their moving foil stamps',()=>{
 for(const aspect of [320/736,688/600,16/9,844/390]){
    const stage=rigStage();
    camera.aspect=aspect;
    for(const side of [-1,1]){
       const q=g.sparkNew(),r=magpieStart({});
       const strokes=[14.17,19.74,27.61];
       let used=0,flown=0,doors=0;
       while(q.t<30.7){
          const tap=q.tick===5||q.t>=strokes[0]&&strokes.shift()>0;
          const steer=q.next===1?side*.025:0;
          g.sparkStep(q,{tap,steer},(e,p)=>magpiePress(q,r,e,p));
          if(q.t<11||q.tick%5)continue;
          const h=magpieFrame(q,r),before=JSON.stringify([q,r]);
          const pins=runPose(q,r,stage),v=stage.thief;
          assert.equal(JSON.stringify([q,r]),before);
          assert.equal(pins.pins.count,q.caught+r.count);
          assert.equal(!!v?.root.visible,!!h&&(h.slot!==2||h.age<=.318));
          if(!v?.root.visible)continue;
          const count=v.lines.used();
          assert.ok(count<513);
          assert.ok(v.lines.mesh.geometry.attributes.position.array.subarray(0,count*12).every(Number.isFinite));
          for(const {coin,lock,ice} of v.coins)if(coin.visible){
             const p=coin.position.clone().project(camera);
             assert.ok(p.toArray().every(Number.isFinite));
             if(!h.win&&h.slot!==2&&h.a.ask<=q.t&&q.t<h.a.close&&q.t-h.first>.692){
                assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,'lock '+[aspect,q.t,p.x,p.y]);
                assert.ok(lock.visible);doors++;
             }
             if(ice.visible)flown++;
          }
          if(h.win){
             const matrix=new THREE.Matrix4();
             pins.pins.getMatrixAt(h.win.socket,matrix);
             const pos=rig.letter.grp.localToWorld(new THREE.Vector3().setFromMatrixPosition(matrix));
             assert.ok(pos.distanceTo(rig.magpieAnchor(h.win.socket))<1e-6);
          }
          used=Math.max(used,count);
       }
       assert.equal(q.side,side);
       assert.equal(r.count+q.caught,6);
       assert.ok(flown>24&&doors>54&&used>107);
       assert.ok(!stage.thief.root.visible);
    }
 }
});
test('no additional geometry on a clean line or a rehearsal, and a restart hides the old bird',()=>{
 const stage=rigStage(),q={t:14.16,marks:[1,2,2],side:1};
 const thief=magpieStart({});
 magpieDraw(stage,{q,thief},camera);
 magpieDraw(stage,{q:{...q,marks:[0,0,0]},thief:null},camera);
 assert.equal(stage.thief,undefined);
 q.marks[1]=0;
 magpieDraw(stage,{q,thief},camera);
 assert.ok(stage.thief.root.visible);
 assert.equal(stage.thief.coins[1].coin.visible,false);
 magpieDraw(stage,{q:g.sparkNew(),thief:magpieStart({})},camera);
 assert.equal(stage.thief.root.visible,false);
});
