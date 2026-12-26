import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot();
test('eight bell keepers have distinct skeletons, profiles and correctly named delivery addresses',()=>{
 const f=C.crewBellwater(),patterns=new Set(),people=new Set();
 for(const [i,o] of f.keepers.entries()){
    const v=C.crewCivilRig(o),h=C.CREW_WARD_AT[i];
    if(h>=0)assert.equal(C.CREW_ADDRESSES[h].person,o.name);
    assert.equal(o.town,i);
    assert.equal(C.crewGap(o,f.stops[i]),0);
    patterns.add(v.mesh.geometry);people.add(o.name);
    for(let n=0;n<=32;n++){
       C.crewCivilPose(v,.151*n,n*.307,Math.sin(.283*n),n/32,1-n/32);
       v.mesh.updateMatrixWorld(true);
       assert(v.mesh.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
       assert(v.j['hand-1'].position.z<-.243);
       assert(v.j['shoe1'].position.y<.2);
    }
    assert(v.mesh.geometry.attributes.position.count<16000);
    C.crewDropRig(v);
 }
 assert.equal(patterns.size,8);assert.equal(people.size,8);
});
test('a city arrival fits the courier and keeper on screen and both directions of each conversation clear the walls',()=>{
 const v=C.crewStage(C.crewBellwater(),2);
 const p=[];
 try{
    for(const [i,o] of v.field.keepers.entries()){
       const q=C.crewPortBegin(C.crewReadRecord({port:{visited:true,home:i,bells:255}}));
       C.crewSeriesStep(q,{tap:0});
       const a=C.crewLead(q);
       C.crewShowActors(v,q);
       const r=v.folk[i];
       assert(r.mesh.visible);p.push(r.mesh);
       for(const aspect of [2.21,1.48,.463]){
          v.eye=null;C.crewFollow(v,q,.014,aspect);
          const cam=v.cam.position;
          const eye=C.crewV(o.x,o.y+o.scale*1.4,o.z);
          const courier=C.crewV(a.x,a.y+1.29,a.z);
          assert(cam.distanceTo(courier)>5.76,o.name+' needs room for the lens');
          assert.equal(q.field.clip(eye,cam,.076),1);
          const heroX=courier.project(v.cam).x,keeperX=eye.project(v.cam).x;
          assert(Math.abs(heroX)<.23);
          if(i){
             assert(Math.abs(keeperX)<.817);
             assert(Math.abs(heroX-keeperX)>.083);
             assert.equal(q.port.focus?.id,i);
          }
       }
       for(const side of [-1,1]){
          a.z=o.z+2*side;
          for(const t of [0,.5,1,2,4,6,20]){
             const [at,from]=C.crewSpeaking(v,q,o,t,Math.min(1,t/6));
             assert.equal(q.field.clip(at,from,.311),1,o.name);
             assert(from.distanceTo(at)>1.671);
          }
       }
    }
 }finally{C.crewCloseStage(v);}
 assert(p.every(m=>!m.parent));
});
test('a traveller leaves the keeper room and can still answer on the way past',()=>{
 for(const [i,ad] of C.CREW_ADDRESSES.entries()){
    const id=ad.ward;
    const q=C.crewPortBegin(C.crewReadRecord({port:{visited:true,home:id,bells:255}}));
    const a=C.crewLead(q),o=q.field.keepers[id];
    a.x=o.x;a.z=o.z;a.y=o.y-.089;
    C.crewSeriesStep(q,{tap:C.CREW_KEY.use});
    assert.equal(q.port.dialog?.kind,'request');
    assert.equal(q.port.dialog?.id,i);
    assert(C.crewGap(a,o)>=a.r+o.r);
 }
});
