import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
const read=unit=>readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
const fn=(unit,name)=>read(unit).match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const kit=duelKit([
 ...['45_review','45_foresight','45_silver','45_rally','45_star_dive','45_parry','45_partner',
    '74_edge','74_duel_edge','74_storm_ink','74_duel_partner','74_partner_ink'].map(read),
 fn('72_court','flatModel'),fn('74_wick_comet','wickStitch'),fn('74_red_ink','redBurst'),
 read('74_duel_camera').split('const escapeArrow=')[0],
 `const mode='duel',duel={};
 const party=()=>partnerParty;
 function setup(aspect){
    duel.cut=true;camera.aspect=aspect;
    duel.shot={eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54};
 }`
].join('\n'),['party','setup','partnerDraw','partnerJoint','partnerCloseup','partnerPortrait','partnerPath',
 'partnerCall','partnerSign','pointCourtCamera','duelPicture','duelContact','courtRecoil']);
const quiet=kit.courtTest(true);
const {THREE}=kit;
const where=(bone,x=0,y=0,z=0)=>bone.localToWorld(new THREE.Vector3(x,y,z));
function stage(k,role,i=0,range=5.13,a=1.47,aspect=16/9,old=false){
 const d=k.newDuel(i);
 d.p.ink=100;d.p.x=Math.sin(a)*range;d.p.z=Math.cos(a)*range;d.p.yaw=a;
 Object.assign(d.b,{x:0,z:0,yaw:a+Math.PI,duration:4});
 k.court.root.position.set(...d.card.sky);
 k.testCoat(old);k.setup(aspect);
 assert.ok(k.partnerCall(d,role));
 return d;
}
function pose(k,d){
 const close=!!k.partnerCloseup(d);
 k.pointCourtCamera(d,1/60);
 k.ready(close?k.partnerPortrait(d):d);
 k.partnerDraw(d,d.time,true,close);
 k.scene.updateMatrixWorld(true);
 return k.party();
}
function step(k,d,age){
 while(d.partner&&d.p.age<age)k.duelStep(d);
}
test('a real posed weapon stays on each hand, the reverse frames both faces and the signature costs no simulation ticks',t=>{
 let frames=0,both=0,hand=0,nib=0,slip=0,lines=0,crop=0,gap=10;
 for(const old of [false,true])for(const role of [1,2,3])for(const aspect of [.401,.464,.75,1,1.778,2.33]){
    for(const i of [0,1,2]){
       const k=kit,d=stage(k,role,i,[3.54,8.29,16.36][i],i*1.371-2,aspect,old);
       for(const age of [0,.046,.091,.188,.23,.27,.313,.347,.357,.37,.403,.423,.451,.479,.487,.519,.585,.619,.698,.723,.753]){
          step(k,d,age);
          if(age===.27)assert.ok(k.partnerSign(d));
          const before=k.duelPicture(d);
          const v=pose(k,d),actor=v.actors[role],blade=k.fightingTuck.blade.root;
          assert.deepEqual(d,before);
          assert.ok(v.root.visible&&actor.mesh.visible);
          assert.ok(v.actors.every(r=>r===actor||!r.mesh.visible));
          const close=k.partnerCloseup(d);
          assert.equal(!!actor.fan?.root.visible,close);
          assert.ok(v.root.children.every(n=>n.matrixWorld.elements.every(Number.isFinite)));
          const j=actor.j;
          for(const side of role===2?[-1,1]:[role===1?-1:1]){
             const tool=where(j['weapon'+side]);
             slip=Math.max(slip,tool.distanceTo(where(j['hand'+side])));
          }
          if(role===3){
             const shaft=j.weapon1.worldToLocal(where(j['hand-1']));
             nib=Math.max(nib,Math.hypot(shaft.x,shaft.z));
             assert.ok(shaft.y<-.21&&shaft.y>-.433);
          }
          frames++;
          if(close){
             const hero=old?k.fightingTuck.j:k.fightingTuck.coat.j;
             const whereHand=old?where(hero.eR,0,-.258):where(hero.hand1);
             hand=Math.max(hand,whereHand.distanceTo(where(blade)));
             const x=where(hero.head).project(k.camera),y=where(j.head).project(k.camera);
             for(const pt of [x,y]){
                assert.ok(pt.z>-1&&pt.z<1);
                crop=Math.max(crop,Math.abs(pt.x),Math.abs(pt.y));
             }
             gap=Math.min(gap,x.x-y.x);
             both++;
          }
          lines=Math.max(lines,v.lines.used());
       }
       k.partnerDraw(d,d.time,false,false);
       assert.equal(k.party().root.visible,false);
    }
 }
 t.diagnostic(JSON.stringify({frames,both,slip,nib,hand,lines,crop,gap}));
 assert.ok(frames>2150&&both>950);
 assert.ok(slip<1e-6&&nib<1e-6&&hand<.032);
 assert.ok(lines<928&&lines>220);
 assert.ok(crop<.851&&gap>.294);
});

test('live rushes, the edge of court, both crossed blades and the anchor all meet the recorded seal',t=>{
 let meets=0,tips=0,dist=0,stable=0,flights=0;
 for(const k of [kit,quiet])for(const role of [1,2,3])for(const i of [0,1,2]){
    for(const gap of [3.78,9.96,16.62])for(const a of [0,1.443,-2.731]){
       const d=stage(k,role,i,gap,a,i===2?.451:1.761);
       const move=['stoop','scuttle','stars'][i];
       Object.assign(d.b,{state:'wind',move,duration:.241,angle:a+Math.PI,fromX:0,fromZ:0,
          cycle:1,mark:{x:d.p.x,z:d.p.z}});
       step(k,d,.244);k.partnerSign(d);
       step(k,d,.387);
       const v=pose(k,d),r=v.actors[role];
       if(role===1){
          assert.ok(r.ready);
          assert.ok(r.j.nock.scale.x>.86);
          flights++;
       }
       const backup=k.duelPicture(d);
       const snap=()=>Array.from(v.lines.mesh.geometry.getAttribute('position').array.subarray(0,v.lines.used()*12));
       const ink=snap(),pos=r.mesh.position.clone();
       assert.ok(ink.every(Number.isFinite));
       if(k===quiet){
          assert.equal(v.lines.used(),0);
          assert.equal(!!r.fan?.root.visible,false);
       }
       step(k,d,.487);
       const frozen=structuredClone(d);
       pose(k,d);
       const seal=d.events.find(e=>e.courier);
       assert.ok(seal&&seal.t===d.time);
       const stamp=new THREE.Vector3(seal.x,1.39,seal.z);
       assert.ok(r.mesh.position.y>=0);
       assert.ok(r.mesh.position.toArray().every(Number.isFinite));
       if(role===1){
          assert.equal(r.ready,false);assert.ok(r.j.nock.scale.x<.001);
       }else for(const hand of role===2?[1,-1]:[1]){
          const tip=k.partnerJoint(r.j['weapon'+hand],0,role===2?1.04:2.09,0);
          dist=Math.max(dist,tip.distanceTo(stamp));tips++;
       }
       assert.ok(v.lines.used()<928&&snap().every(Number.isFinite));
       assert.deepEqual(d,frozen);
       if(k===quiet)assert.equal(v.lines.used(),0);
       meets++;
       // Reset the lens and put the earlier moment back on the reel.
       k.setup(k.camera.aspect);
       pose(k,backup);
       assert.ok(pos.distanceTo(r.mesh.position)<1e-7);
       if(k===kit){
          assert.equal(snap().length,ink.length);
          const again=snap();
          for(let j=0;j<ink.length;j++)stable=Math.max(stable,Math.abs(ink[j]-again[j]));
       }
       k.partnerDraw(d,d.time+.637,true,false);
       assert.ok(!v.root.visible);
    }
 }
 t.diagnostic(JSON.stringify({meets,tips,flights,dist,stable}));
 assert.equal(meets,162);assert.equal(tips,162);assert.equal(flights,54);
 assert.ok(dist<1e-6&&stable<1e-5);
});
test('the shared courier rig drops every old fan and effect when a second cast or replay takes the floor',()=>{
 for(const role of [3,1,2,3,2,1]){
    const d=stage(kit,role);
    step(kit,d,.211);
    const v=pose(kit,d);
    assert.equal(v.actors.filter(r=>r.fan?.root.visible).length,1);
    kit.partnerDraw(d,d.time,true,false);
    assert.equal(v.actors.filter(r=>r.fan?.root.visible).length,0);
    assert.equal(v.actors.filter(r=>r.mesh.visible).length,1);
    kit.partnerDraw(kit.newDuel(),d.time,true,false);
    assert.equal(v.root.visible,false);
 }
});
