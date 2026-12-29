import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {control} from './duel_bench.mjs';
import {rngOf} from './rng.mjs';

const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=duelKit([
   read('45_review'),read('45_foresight'),read('45_rally'),read('45_silver'),
   read('74_edge'),read('74_duel_edge'),read('74_storm_ink'),
   read('73_bath_light').match(/const pearlPaint=.+/)[0],
   read('73_bath_render').split('function saltPaint')[0],
   read('27_waterway').split('function marbleHead')[0],
   read('75_turn_fish').split('function marbleLive')[0],
   read('73_first_reply'),read('74_duel_rally'),
   read('74_duel_camera').split('const escapeArrow=')[0],
   `const mode='duel',duel={cut:true,shot:{eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54}};
    const northSide=()=>journal.wick.fall.side,rig=()=>rallyWings;
    const restart=()=>duel.cut=true;`
].join('\n'),['rig','rallyGate','rallyClear','rallyCall','rallyArc','rallyPerch','rallyDive','courtRally',
   'pointCourtCamera','restart','silverRead','counterCue','threadLesson','duelPicture']);
const {THREE}=kit;
function free(k,i=0,phase=1){
 const d=k.newDuel(i,1);
 d.b.duration=60;d.p.z=2+d.card.radius;d.b.z=0;d.b.phase=phase;
 k.orderDuel(d,'heavy');
 for(let j=0;j<140;j++)k.duelStep(d);
 return d;
}
test('the ring yields to a roll or a windup and never offers a disappearing gold window',()=>{
 for(const i of [0,1,2]){
    const d=free(kit,i),g=kit.rallyGate(d);
    const allows=(read,coach,answer,open=false)=>kit.rallyClear(d,g,read,coach,answer,open);
    assert.equal(allows(),true);
    for(const coach of ['wait','release','forward','mend'])assert.equal(allows(null,coach),false);
    assert.equal(allows(null,'','gale'),false);
    for(const read of [{now:true},{left:.41},{queued:true}])assert.equal(allows(read),false);
    d.b.duration=d.b.age+.28;assert.equal(allows(),false);
    d.b.state='wind';d.b.duration+=1.5;
    assert.equal(allows(null,'','',true),false);
    d.b.state='recover';
    assert.equal(allows(),true);g.age=.719;assert.equal(allows(),false);
 }
});
test('both schools leave the shoulder without a jump, hit the recorded point and clear the lens',()=>{
 for(const k of [kit,kit.courtTest(true)])for(const side of [-1,1])for(const i of [0,1,2]){
    k.journal.wick={fall:{side}};
    const d=free(k,i);k.restart();k.camera.aspect=i===1?.51:1.63;
    k.pointCourtCamera(d,0);
    const g=k.rallyGate(d),wait=k.rallyPerch(d,g,side);
    k.courtRally(d,d.time,true,true);
    assert.equal(k.rig().root.visible,true);
    assert.ok(k.rallyCall(d,side));
    const e=d.rally;
    assert.ok(k.rallyArc(d,d.time).at.distanceTo(wait.at)<1e-9);
    const at=k.rallyDive(e,d.b,d.card.radius,.5);
    d.shots.push({...at,move:'stars',dx:0,dz:0});
    let prev,hit,most=0;
    for(let j=0;j<160;j++){
       k.duelStep(d);k.pointCourtCamera(d,1/120);
       const frozen=structuredClone(d);
       const q=k.rallyArc(d,d.time);
       k.courtRally(d,d.time,true,false);
       assert.deepEqual(d,frozen);
       if(!q)continue;
       const v=k.rig(),wing=v.pair[+(side<0)],m=wing.mesh;
       assert.ok(!v.pair[+(side>0)]?.mesh.visible);
       assert.ok(q.at.y>1);
       if(m.visible){
          if(prev)assert.ok(prev.distanceTo(m.position)<.404);
          prev=m.position.clone();
          assert.ok(m.position.distanceTo(q.at)<1e-9);
       }
       if(!hit&&q.hit){
          hit=q.hit;assert.ok(Math.hypot(q.at.x-hit.x,q.at.z-hit.z)<1e-8);
       }
       const lines=v.lines,n=lines.used();
       most=Math.max(most,n);
       for(const name of ['position','color']){
          const a=lines.mesh.geometry.getAttribute(name);
          assert.ok(a.array.subarray(0,n*4*a.itemSize).every(Number.isFinite));
       }
    }
    assert.ok(hit&&d.events.some(e=>e.type==='scatter'));
    assert.ok(most<512);
    assert.equal(k.rig().root.visible,false);
    const back=k.rallyArc(d,hit.t).at;
    assert.ok(Math.hypot(back.x-hit.x,back.z-hit.z)<1e-8);
    d.b.x+=5;d.b.z-=2;
    assert.ok(k.rallyArc(d,hit.t).at.distanceTo(back)<1e-9);
 }
});
test('a moving gold pass keeps both fighters on screen at all three courts and on a phone',t=>{
 let count=0,calls=0,greatestX=0,greatestY=0;
 const a=new THREE.Vector3(),b=new THREE.Vector3();
 for(const k of [kit,kit.courtTest(true)])for(const i of [0,1,2])for(const side of [-1,1]){
    const cam=k.camera;
    k.journal.wick={fall:{side}};
    const rand=rngOf(1);
    let pending;
    for(const aspect of [16/9,320/740]){
       const state=k.newDuel(i,1);
       k.restart();cam.aspect=aspect;pending=null;
       for(let n=0;n<4800&&!state.outcome;n++){
          if(n%3===0)control(state,'trained',rand,.1);
          const g=k.rallyGate(state);
          if(g&&g.grade===2&&pending===g.source&&k.rallyCall(state,side))calls++;
          for(let j=0;j<4;j++)k.duelStep(state);
          const gate=k.rallyGate(state),read=gate&&k.silverRead(state);
          pending=gate&&k.rallyClear(state,gate,read,'',k.counterCue(state,read),pending===gate.source)?gate.source:null;
          k.pointCourtCamera(state,1/30);
          if(!k.rallyArc(state,state.time))continue;
          a.set(state.p.x,1.03,state.p.z).project(cam);
          b.set(state.b.x,[2.1,1.71,2.45][i],state.b.z).project(cam);
          greatestX=Math.max(greatestX,Math.abs(a.x),Math.abs(b.x));
          greatestY=Math.max(greatestY,Math.abs(a.y),Math.abs(b.y));
          assert.ok(Math.max(Math.abs(a.z),Math.abs(b.z))<1);
          count++;
       }
       assert.equal(state.outcome,'won');
    }
 }
 t.diagnostic(JSON.stringify({calls,count,greatestX,greatestY}));
 assert.ok(calls>=64&&count>2000&&greatestX<.82&&greatestY<.68);
});
