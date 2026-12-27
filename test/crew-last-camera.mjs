/* Use the stage, rig, lenses and painted triangles from the actual
   screening. Headless math tests never need an external browser. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const C=rigBoot(),W=boot('2026-12-25',C),paper=W.quirePaper();
const terrain=()=>({paper,ledger:W.readCarbonLedger({visited:true})});
function visible(v,p){
 const {x,y,z}=p.project(v.cam);
 return Math.abs(x)<=1&&Math.abs(y)<=1&&z>0&&z<1;
}
function checkSubject(v,q,i,t,why){
 const a=C.crewLead(q);
 if(i===1&&t>=1003){
    // This is a subjective shot. The pilot is behind the lens.
    assert.equal(v.eye.soundCut?.kind,'cabin',why);
    assert.ok(v.cam.position.distanceTo(C.crewVec(a))<1.1,why);
    assert.ok(!v.heroes[a.slot].mesh.visible,why);
    return;
 }
 const subjects=[C.crewV(a.x,a.y+(q.plane?0:a.height*.6)+(q.stag?.on?1.947:0),a.z)];
 if(i===1)subjects.push(C.crewVec(q.pod.rays[1]));
 if(i===2&&q.foes[0])subjects.push(C.crewLastFocus(q.foes[0],0,3.712,1.788));
 if(i===6)subjects.push(C.crewVec(q.plane.sky.mission.index.body));
 assert.ok(subjects.some(p=>visible(v,p)),why);
}
for(const [i,shot] of C.CREW_LAST_REEL.entries()){
 test(shot.place+' · retain the subject on the phone, square and widescreen prints',()=>{
    const run=C.crewLastRoll(i,terrain),q=run.q;
    const v=run.view=C.crewStage(q.field,0);
    C.crewReadyPortrait(run);
    const span=C.CREW_LAST_TIMES[i+1]-C.CREW_LAST_TIMES[i];
    const points=new Set(shot.track.map(k=>k[0]));
    for(let t=0;t<span;t+=17)points.add(t);
    let peak=0;
    for(const t of [...points].sort((a,b)=>a-b)){
       const input=C.crewLastTime(i,t);
       C.crewLastWind(run,input);
       if(q.pod)q.pod.view=1;
       const a=C.crewLead(q),at=[a.x,a.y,a.z,a.vx,a.vy,a.vz,a.hp,q.clock,q.serial];
       for(const aspect of [16/9,.46,1]){
          const why=shot.title+' / '+t+' / '+aspect;
          C.crewShowActors(v,q);
          C.crewLastCamera(v,run,{i,t,input},aspect);
          assert.ok(v.cam.projectionMatrix.elements.every(Number.isFinite),why);
          assert.ok(v.cam.matrixWorld.elements.every(Number.isFinite),why);
          assert.ok(Math.abs(v.cam.aspect-aspect)<1e-8&&v.cam.position.length()<650,why);
          checkSubject(v,q,i,t,why);
          if(aspect===.46){
             C.crewFX(v,q);
             for(const batch of [v.fx.paint,v.fx.add]){
                assert.ok(!batch.dropped,why);
                assert.equal(batch.g.drawRange.count,batch.at,why);
                peak=Math.max(peak,batch.at);
                if(t%119===0)assert.ok(batch.P.subarray(0,batch.at*3).every(Number.isFinite),why);
             }
          }
       }
       assert.deepEqual([a.x,a.y,a.z,a.vx,a.vy,a.vz,a.hp,q.clock,q.serial],at);
    }
    assert.ok(peak>100);
    if(i===7)assert.equal(v.postmark,span-821);
    C.crewCloseStage(v);
    assert.equal(v.sc.children.length,0);
    assert.equal(q.onSample,null);
 });
}
