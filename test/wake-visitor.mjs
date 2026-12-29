import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const W=boot();
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const {THREE,finRig,wakeCoast,wickOverture,wickFellow,wakeInTheSky}=rigBoot({
 terrain:W,
 source:['const {wickBasis,sparkPoint}=terrain;',
    read('74_first_light').split('\n').find(s=>s.startsWith('function sparkFloat(')),
    read('73_blackfin'),read('74_wick_company'),read('74_wake_friend')].join('\n'),
 exports:['finRig','wakeCoast','wickOverture','wickFellow','wakeInTheSky']
});
test('the night boat follows open water, freezes in photos and dives away from a skiff',()=>{
 const beach={x:0,z:187};
 for(const calm of [false,true]){
    let prior,visible=0;
    for(let tick=0;tick<=48*120;tick++){
       const t=tick/120,p=wakeCoast(t,beach,calm);
       if(prior)assert.ok(Math.hypot(p.x-prior.x,p.y-prior.y,p.z-prior.z)<.21);
       assert.ok(W.groundAt(p.x,p.z)<-1.9);
       const hidden=wakeCoast(t,p,calm);
       assert.ok(hidden.depth===1&&hidden.y< -8);
       if(p.y>1)visible++;
       if(!tick)assert.ok(p.y>5&&p.y<(calm?7:12));
       if(tick%221===0)assert.deepEqual(p,wakeCoast(t,beach,calm));
       prior=p;
    }
    assert.ok(visible>120*6);
 }
});
test('Blackfin and her tail clear the rider, lens and the north ridge in all three verses',()=>{
 const r=finRig(true),b=new THREE.Vector3();
 for(const i of [0,1,2]){
    const ids=['surf','hawk','train'];ids.unshift(...ids.splice(3-i));
    const q=W.wickNew(ids,null,true),a={d:i===1?-1:1,i,verse:0,fin:r};
    for(const slim of [0,.5,1])for(let j=-24;j<439;j++){
       const u=j/20,t=q.time=u+20.5*i;q.tick=Math.round(t*120);
       a.t=wickOverture(u);
       const f=wickFellow(a,q,u,0,slim);
       if(f.size<.001)continue;
       wakeInTheSky(a,f,t,a.t.salute);r.mesh.updateMatrixWorld(true);
       for(const x of [-9.6,-3,0,3,9.6]){
          q.x=x;
          const p=W.wickHorizon(q),l=W.wickLens(q,p,1.51-1.07*slim);
          for(let k=0;k<=18;k++){
             b.setFromMatrixPosition(r.j['rib'+k].matrixWorld);
             assert.ok(b.distanceTo(p)>6&&b.distanceTo(l.eye)>12);
             assert.ok(b.y-W.groundAt(b.x,b.z)>9);
          }
       }
    }
 }
});
