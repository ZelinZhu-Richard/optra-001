import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const w=boot('2026-12-29'),{P,IN,unsent,sableBells}=w;
const read=k=>fs.readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const source=[
 'const {P,STEP,unsent,sableAt,sableBells,sableHem,sableHere,sableDrop,sableSky,otherLine,ferrySpot,ferryStart,ferryStep,ferryLength,ferryAxis,groundAt}=terrain;',
 read('60_look').match(/^const M4 = .+\nconst setInst = .+/m)[0],
 read('12_solids').match(/const INK = \{[\s\S]*?\};/)[0],
 'const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.09,1137),paper=()=>new THREE.MeshBasicMaterial();',
 "const mode='play',wingGlass={active:false},art=()=>sableArt,hillClassic=false;",
 read('66_courier').split('/* A narrow silk')[0],
 read('72_court').split('function paintDie')[0],
 'const hillRig=crewHillRig();TK.body.add(hillRig.mesh);',
 ...['74_night_lens','74_storm_ink','74_first_kindred','74_other_wing','74_sable','74_sable_watch','74_sable_lens','74_sable_lamps'].map(read)
].join('\n');
const r=rigBoot({terrain:w,source,exports:['sableShot','camera','art','scene','sableDraw','ferryShot']});
const {camera,crewV:V}=r;
function start(){
 w.resetRun();w.freshJournal();w.trip.kind='adventure';w.journal.duels.kite={wins:1};
 w.journal.wick={wake:{lamps:7,show:true}};assert.ok(w.sableVisit());
 return unsent.crossing;
}
function frame(q,aspect,from){
 const a=r.sableShot(q,P,aspect,from);
 camera.position.set(a.x,Math.max(a.y,w.groundAt(a.x,a.z)+1.274,1.92),a.z);
 camera.lookAt(a.tx,a.ty,a.tz);camera.rotateZ(a.roll);
 camera.aspect=aspect;camera.fov=a.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return V(P.x,P.y+1.137,P.z).project(camera);
}
const aspects=[320/818,390/844,688/600,16/9,844/390];
function play(q,order,stick,jump,sample){
 const s=q.isle;
 for(let k=0;k<3096&&unsent.crossing;k++){
    IN.x=IN.y=0;
    if(s.sail){
       IN.x=stick;IN.jump=+(jump&&s.sail%89===47);
    }else if(s.finish>536)q.ring=true;
    else if(!s.reel&&!s.finish&&s.lit!==7){
       const b=sableBells[order[s.traces.length]];
       IN.x=b.u;IN.y=-b.v;
       IN.jump=+(jump&&s.take===42);
       if(s.near!==-1&&s.take>203)q.ring=true;
    }
    w.sableStep(q);
    if(unsent.crossing)sample(q,k);
 }
 assert.equal(s.sail,w.sableSky);
 assert.ok(!unsent.crossing&&w.closeFinch());
}
test('a late diversion turns back over the ridge, never through it. Tuck remains framed even on a narrow phone',t=>{
 let frames=0,rays=0;
 for(const at of [284,311,398,477,588,640,719,777,837])for(const dir of [-1,0,1])for(const jump of [true,false]){
    w.resetRun();w.freshJournal();w.trip.kind='adventure';w.journal.duels.kite={wins:1};
    w.journal.wick={wake:{lamps:7,show:true}};Object.assign(P,w.guardiansHome[0],{state:'ground',ny:1});
    IN.gust=1;assert.ok(w.ferryJoin());
    const q=unsent.crossing;
    while(q.phase==='arrival')w.ferryTick(q);
    q.s=w.ferryLength;q.lit=7;q.ring=true;w.ferryTick(q);
    while(q.helm<at){IN.x=dir;IN.jump=+jump;w.ferryTick(q);}
    const starts=aspects.map(aspect=>{
       const z=r.ferryShot(q,P,aspect);
       for(const k of ['x','y','z']){z[k]-=P[k];z['t'+k]-=P[k];}
       return z;
    });
    q.ring=true;w.ferryTick(q);const s=q.isle;
    assert.ok(s.drop);
    while(s.drop){
       w.ferryTick(q);
       assert.ok(P.y>=w.groundAt(P.x,P.z)-.001);
       if(s.drop%3)continue;
       for(let i=0;i<aspects.length;i++){
          const p=frame(q,aspects[i],starts[i]);
          assert.ok(Math.abs(p.x)<.77&&Math.abs(p.y)<.73&&p.z>0&&p.z<1,JSON.stringify([at,dir,jump,s.drop,p]));
          frames++;
          if(s.drop%12)continue;
          const d=V(P.x,P.y+1.137,P.z).sub(camera.position),gap=d.length();d.normalize();
          assert.ok(w.rayHit(...camera.position,...d,gap)>gap-.02);
          rays++;
       }
    }
 }
 t.diagnostic([frames+' projected positions',rays+' sight lines'].join(', '));
});
test('two independent little couriers, the hands of the watch and the flying clockwork all stay on their own skeletons',t=>{
 const q=start();let held=0,both=0,flight=0,rise=0,joints=0;
 play(q,[0,1,2],0,true,(q,k)=>{
    if(k%4)return;
    const s=q.isle;
    frame(q,16/9);r.sableDraw();r.scene.updateMatrixWorld(true);
    const v=r.art();
    assert.ok(v.root.visible);
    assert.notEqual(v.doubles[0].r.j.head,v.doubles[1].r.j.head);
    assert.equal(v.doubles[0].r.mesh.geometry,v.doubles[1].r.mesh.geometry);
    assert.ok(v.lines.used()<2398);
    if(v.doubles.every(d=>d.actor.visible))both++;
    for(const [i,g] of v.doubles.entries()){
       if(!g.actor.visible)continue;
       const a=s.traces[i],p=w.sableAt(a,s.reel&&s.track===a?Infinity:s.take);
       assert.deepEqual(g.actor.position.toArray(),[p.x,p.y,p.z]);
       for(const joint of g.r.mesh.skeleton.bones){
          assert.ok(joint.matrixWorld.elements.every(Number.isFinite));joints++;
       }
       if(s.take>=a.frames.length-1){
          assert.ok(v.hands[a.i].distanceTo(g.r.j.hand1.getWorldPosition(V()))<1e-7);
          held++;
       }
    }
    if(s.finish>401&&!s.sail){
       const m=v.watch;
       assert.ok(m.dial.visible);
       assert.equal(m.flocks.reduce((a,b)=>a+b.flock.count,0),342);
       for(const d of m.flocks){
          assert.ok(d.flock.instanceMatrix.array.every(Number.isFinite));
          assert.ok(d.flap.array.every(Number.isFinite));
       }
       rise++;
    }
    if(s.sail>315&&s.sail<710){
       assert.equal(v.watch.dial.visible,false);
       assert.ok(v.watch.flocks.every(d=>d.flock.visible));flight++;
    }
 });
 r.sableDraw();assert.equal(r.art().root.visible,false);
 assert.ok(held>156&&both>91&&flight>86&&rise>24&&joints>13000);
 t.diagnostic([joints+' echo bone matrices',both+' frames with both echoes'].join(', '));
});
test('the clock tilts into view after the last note. The courier stays framed on foot and on all three launch arcs',t=>{
 let frames=0;
 for(const order of [[0,1,2],[0,2,1],[2,1,0]])for(const dir of [-1,0,1])for(const jump of [true,false]){
    play(start(),order,dir,jump,(q,k)=>{
       const s=q.isle;
       assert.ok(P.y+.001>=w.groundAt(P.x,P.z));
       if(k%3)return;
       for(const aspect of aspects){
          const p=frame(q,aspect);
          if(!s.finish||s.sail>=114){
             assert.ok(Math.abs(p.x)<.76&&Math.abs(p.y)<.69&&p.z>0&&p.z<1);
             frames++;
          }
          if(!s.sail&&s.finish>406){
             const target=V(-112,28,278).project(camera);
             assert.ok(Math.abs(target.x)<.08&&Math.abs(target.y)<.192&&target.z>0&&target.z<1);
          }
       }
    });
 }
 t.diagnostic(frames+' player positions, 5 aspect ratios');
});
