import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {boot} from './core.mjs';
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const g=boot('2026-12-29');
const kit=duelKit([
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('74_duel_cross').match(/function crossBird\([\s\S]*?\n\}/)[0],
 read('74_wick_comet').match(/function wickStitch\([\s\S]*?\n\}/)[0],
 read('74_storm_ink'),read('74_red_gulls'),read('74_red_ink'),read('74_first_fall'),
 read('74_first_light'),read('74_first_swoop'),read('52_sling'),read('74_sling'),
 `const P={},CAM={want:6},STEP=1/120;
 let sparkMarks,sparkBasis,sparkHeight,sparkSplice,sparkPoint,sparkLand,sparkParting,groundAt,guardiansHome;
 function terrainForFlight(g){
    ({sparkMarks,sparkBasis,sparkHeight,sparkSplice,sparkPoint,sparkLand,sparkParting,groundAt,guardiansHome}=g);
 }`
].join('\n'),['P','terrainForFlight','firstFall','firstFallSpot','sparkCamera','diveLift','diveAim',
    'slingWindup','slingLift','slingPlace','slingLens']);
const V=(...a)=>new kit.THREE.Vector3(...a);
const limits=[[320,740],[390,844],[688,600],[1280,720],[844,390]];
test('shears arrive with either fold, and the little bird can only emerge after a manual unfold',()=>{
 for(const [w,h] of limits)for(const open of [.06,2.477,9]){
    const r=kit.courtTest(false),c=r.camera,stage={root:r.scene};
    r.terrainForFlight(g);c.aspect=w/h;
    const q=g.sparkNew(),f={q};
    let freed=0,clasp=0;
    while(q.t<5.3){
       g.sparkStep(q,{tap:q.t>=open&&!q.open});
       if(q.t<0||q.tick%3)continue;
       const before=JSON.stringify(q);
       r.sparkCamera(q,g.sparkPlace(q));
       r.firstFall(stage,f,c);
       assert.equal(JSON.stringify(q),before);
       const {root,bird,foe}=stage.fall;
       if(!root.visible)continue;
       if(foe.root.visible&&q.t>.223){
          const at=foe.root.position.clone().project(c);
          assert.ok(at.x>.16&&at.x<1.02&&Math.abs(at.y)<.871,'shears '+[q.t,w,at.x,at.y]);
          clasp++;
       }
       if(bird.visible){
          const at=bird.position.clone().project(c);
          assert.ok(Math.max(Math.abs(at.x),Math.abs(at.y))<1,'release '+[q.t,w,at.x,at.y]);
          freed++;
       }
    }
    assert.ok(!stage.fall.root.visible);
    assert.ok(clasp>13);assert.equal(freed>29,open<3.12);
 }
 const r=kit.courtTest(true),stage={root:r.scene};
 r.firstFall(stage,{q:{t:.442}},r.camera);
 assert.ok(!stage.fall);
});

test('first and last calls carry the camera into a real swing with no cut or frame behind the ground',()=>{
 for(const [w,h] of limits)for(const at of [31.207,33.829]){
    const r=kit.courtTest(false),c=r.camera,p=r.P;
    r.terrainForFlight(g);c.aspect=w/h;
    const q=g.sparkNew();while(q.t<31.1)g.sparkStep(q,{tap:!q.open});
    const shot={at,offset:V(),turn:new kit.THREE.Quaternion()};
    let prev;
    while(q.t<g.sparkLand){
       g.sparkStep(q,{});
       q.t=Math.min(q.t,g.sparkLand);
       const b=g.sparkPlace(q);
       b.y+=r.diveLift(shot,q.t);
       r.sparkCamera(q,b);
       if(q.t>=at)r.diveAim(shot,b,q.t);
       if(prev)assert.ok(prev.angleTo(c.quaternion)<.043,'hook '+[at,w,q.t]);
       prev=c.quaternion.clone();
    }
    const entry=c.position.clone(),pose=c.quaternion.clone();
    const swing={dive:1,x:0,y:g.groundAt(0,187),z:187,tick:0,roll:0};
    Object.assign(p,r.slingPlace(swing));
    assert.ok(c.position.distanceTo(V(p.x,p.y,p.z).add(shot.offset))<1e-7);
    r.slingWindup(swing);
    for(let i=0;i<=224;i++){
       swing.tick=i;
       Object.assign(p,r.slingPlace(swing));
       r.slingLens(swing);c.updateMatrixWorld();
       if(!i){
          assert.ok(c.position.distanceTo(entry)<1e-7);
          assert.ok(c.quaternion.angleTo(pose)<1e-6);
       }
       assert.ok(prev.angleTo(c.quaternion)<.044,'turn '+[w,i,prev.angleTo(c.quaternion)]);
       assert.ok(c.position.y>g.groundAt(c.position.x,c.position.z)+.48);
       const center=V(p.x,p.y+.92,p.z).project(c);
       assert.ok(Math.max(Math.abs(center.x),Math.abs(center.y))<.794,'framing '+[w,i,center.x,center.y]);
       prev.copy(c.quaternion);
    }
 }
});
