import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';

const C=rigBoot(),A=C.CREW_ARCHIVE;
test('the seaward shot clears the actual quay and clockwork then hands off to a view of Octavo',()=>{
 const q=C.crewPortBegin(C.crewReadRecord({port:{visited:true}})),w=q.archive,a=C.crewLead(q);
 const v=C.crewStage(q.field,1),rig=C.crewArchiveModel(v,true),cam=v.cam;
 const ray=new C.THREE.Raycaster(),pier=v.sc.children.filter(o=>o.name.startsWith('First Ferry'));
 assert.ok(pier.length>1);
 const mesh=[...pier,rig.root];
 v.sc.updateMatrixWorld(true);
 C.crewArchiveAtDesk(q);C.crewArchiveStart(q);
 let n=0;
 for(const aspect of [.462,1.148,1.91])for(let start of [0,310,379,730,1193,1946,2698,3320,3720,3988,4320,4781,5138,5612]){
    w.t=start;w.line=null;w.mode='hunt';C.crewArchivePose(start,q.field.sea,0,1,w.pose);
    Object.assign(a,C.CREW_ARCHIVE_DESK,{ground:true,swim:false});
    assert.ok(C.crewArchiveLine(q,'launch'));
    v.eye=C.crewLens(a);
    const l=w.line;
    for(let i=1;i<l.span;i++){
       C.crewRemember(a);w.t=start+i;C.crewArchivePose(w.t,q.field.sea,0,1,w.pose);
       for(const deck of w.decks)C.crewArchiveStamp(q.field,w,deck);
       C.crewArchivePass(q,a);
       if(i%4&&i!==1&&i!==l.span-1)continue;
       const eye=C.crewFollow(v,q,1/30,aspect);
       if(i/l.span<.63)assert.equal(eye.cut,1,'clean frame during launch');
       if(i/l.span>.953)assert.equal(eye.cut,0,'controls ready before landing');
       const at=C.crewV(a.x,a.y+2.082,a.z);
       const gap=at.distanceTo(cam.position);
       assert.ok(gap>6,'the camera stays out of the saddle');
       const p=at.clone().project(cam);
       assert.ok(Math.abs(p.x)<.64&&Math.abs(p.y)<.64,'rider inside the safe area');
       if(i===l.span-1){
          const m=C.crewV(w.pose.x,q.field.sea+2,w.pose.z).project(cam);
          assert.ok(Math.abs(m.x)<.4&&m.z<1,'Octavo ahead on landing');
       }
       if(i%20&&i!==1&&i!==l.span-1)continue;
       for(let k=0;k<8;k++)C.crewArchiveStride(w.pose,w.t,k,q.field.sea,w.legs[k]);
       C.crewArchiveDraw(v,q,rig,98,{y:-10},cam.position);
       rig.root.updateMatrixWorld(true);
       for(const o of [rig.arm,rig.nib,rig.well,rig.foot])o.computeBoundingSphere();
       ray.set(cam.position,at.sub(cam.position).normalize());
       ray.near=.111;ray.far=gap-1.04;
       assert.equal(ray.intersectObjects(mesh,true).length,0,'clear view at '+start+' + '+i);
       n++;
    }
 }
 assert.ok(n>515);C.crewCloseStage(v);
});
test('golden paper fades between the lens and the saddle and stays lit beyond them',()=>{
 const eye=C.crewV(0,8,0),a=C.crewV(0,0,12),f=p=>C.crewArchiveTrailOpacity(eye,a,p,true);
 assert.equal(f(C.crewV(0,5.035,6)),0);
 assert.equal(f(C.crewV(0,8,.5)),0);
 assert.equal(f(C.crewV(0,-1,18)),1);
 assert.equal(f(C.crewV(5,5.035,6)),1);
 assert.equal(f(C.crewV(1.3,2.07,12)),0);
 assert.ok(f(C.crewV(2.3,2.07,12))<.6);
});
