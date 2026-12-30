import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const W=boot('2026-12-29'),{P,STEP,IN,unsent}=W;
const read=k=>fs.readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const source=[
 'const {P,STEP,unsent,ferrySize,ferryStep,ferryAxis,ferryLength,ferryStart,ferryHalf,ferryGaps,ferrySpot,ferryNear,ferryReach,groundAt,canUseGifts}=terrain;',
 read('60_look').match(/^const M4 = .+\nconst setInst = .+/m)[0],
 read('72_court').split('function paintDie')[0],
 ...['73_blackfin','74_blackfin','74_storm_ink','74_first_kindred','74_night_lens','74_night_boat','74_sable_lamps'].map(read),
 `const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.09,998);
 const passage=null,clock=0,SKY={u:6,rain:.1},waveAt=()=>0,mode='play',wingGlass={active:false};
 const journal={get wick(){return terrain.journal.wick}};const art=()=>ferryArt,sky=()=>ferrySky;`
].join('\n');
const F=rigBoot({terrain:W,source,exports:['camera','scene','finWidth','finRibs','finPitch','ferryDraw','ferryShot','art','sky','ferryPorts']});
const {camera,crewV:V}=F;
function run(wait,side,beat,visit){
 W.resetRun();W.freshJournal();W.trip.kind='adventure';
 W.journal.duels.kite={wins:1};W.journal.wick={wake:{show:true}};
 Object.assign(P,W.guardiansHome[0],{state:'ground',ny:1,yaw:1.6});
 IN.gust=1;assert.ok(W.ferryJoin());
 const q=unsent.crossing;
 let j=0;
 for(let i=0;i<2700&&unsent.crossing;i++){
    if(i===W.ferryStart){
       q.tick+=wait;W.ferryShape(q);q.h=W.ferrySpot(q,0).y;
    }
    if(q.phase==='deck'){
       IN.y=1;
       if(j<3&&q.s>W.ferryGaps[j]-2.793){IN.jump=1;j++;}
       if(W.ferryNear(q)&&q.s>W.ferryLength-1.671)q.ring=true;
    }else if(q.phase==='sky'){
       IN.x=side;IN.jump=+beat;
    }
    W.ferryTick(q);
    if(unsent.crossing)visit(q,i);
 }
 assert.ok(!unsent.crossing);assert.equal(q.helm,W.ferrySpan);
}
function frame(q,aspect){
 const a=F.ferryShot(q,P,aspect);
 camera.position.set(a.x,Math.max(a.y,W.groundAt(a.x,a.z)+1.274,1.92),a.z);
 camera.lookAt(a.tx,a.ty,a.tz);camera.rotateZ(a.roll);
 camera.aspect=aspect;camera.fov=a.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return V(P.x,P.y+1.437,P.z).project(camera);
}
test('the planks, feet and 19 animated joints follow one keel, with no stretching on the leap',t=>{
 let contacts=0,joints=0,spray=0;
 assert.equal(F.finRibs,18);assert.equal(F.finPitch*W.ferrySize,W.ferryStep);
 for(let k=0;k<=18;k++)assert.equal(F.finWidth(k),W.ferryWidth(k));
 run(0,1,true,(q,i)=>{
    if(i%4)return;
    frame(q,16/9);F.ferryDraw();
    const {root,fin,gate,deck,lines,birds}=F.art();
    assert.ok(root.visible);
    if(lines.used()>200)spray++;
    assert.ok(lines.used()<1560);
    assert.ok(birds.flock.instanceMatrix.array.every(Number.isFinite));
    if(!fin.mesh.visible)return;
    const tip=V(),tail=V();
    for(let k=0;k<=18;k++){
       const joint=fin.j['rib'+k],b=q.bones[k];
       tip.setFromMatrixPosition(joint.matrixWorld);
       assert.ok(tip.distanceTo(b)<1e-8);
       if(k)assert.ok(tail.distanceTo(tip)<1e-8);
       tail.set(0,0,-F.finPitch).applyMatrix4(joint.matrixWorld);
       joints++;
    }
    if(q.phase==='sky'&&q.helm>81)assert.ok(!gate.visible&&!deck.mesh.visible);
    if(q.phase!=='deck'||q.air)return;
    const rows=deck.u.row.value,rails=deck.u.rail.value;
    for(const side of [-2.526,0,2.526]){
       const r=16-q.s/W.ferryStep,k=Math.max(0,Math.floor(r)),u=r-k;
       const base=rows[k].clone().lerp(rows[k+1],u);
       const rail=rails[k].clone().lerp(rails[k+1],u);
       base.x-=side*rail.x;base.z-=side*rail.y;
       assert.ok(base.distanceTo(W.ferrySpot(q,q.s,side))<1e-9);
       if(!side)assert.ok(base.distanceTo(P)<1e-9);
       contacts++;
    }
 });
 assert.ok(joints>7000&&contacts>203&&spray>100);
 F.ferryDraw();assert.ok(!F.art().root.visible);
 assert.equal(F.sky().homes.filter(h=>h.visible).length,3);
 W.journal.wick.wake.lamps=5;F.ferryDraw();
 assert.deepEqual(F.sky().homes.map(h=>h.visible),[true,false,true]);
 delete W.journal.wick.wake;F.ferryDraw();assert.equal(F.sky().root.visible,false);
 t.diagnostic([joints+' joints',contacts+' plank samples'].join(', '));
});
test('the camera keeps the courier in frame across the breach, a long wait at sea, hard banks and repeated beats',t=>{
 let total=0,shared=0,mx=0,my=0;
 for(const delay of [0,270,773,1944,5303])for(const side of [-1,0,1])for(const flap of [true,false]){
    run(delay,side,flap,(q,i)=>{
       if(i%3)return;
       for(const aspect of [320/818,390/844,688/600,844/390]){
          const me=frame(q,aspect);
          mx=Math.max(mx,Math.abs(me.x));my=Math.max(my,Math.abs(me.y));
          assert.ok(Math.abs(me.x)<.84&&Math.abs(me.y)<.8&&me.z>0&&me.z<1,
             JSON.stringify([me,i,delay,side,flap,aspect]));
          if(q.helm>200&&q.helm<357){
             const eye=V().copy(q.bones[0]).project(camera);
             if(Math.abs(eye.x)<.935&&Math.abs(eye.y)<.83)shared++;
          }
          total++;
       }
    });
 }
 t.diagnostic(JSON.stringify({total,shared,mx,my}));
 assert.ok(total>88000&&shared>4500);
});
