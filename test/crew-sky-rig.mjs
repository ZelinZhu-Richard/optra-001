import test from 'node:test';
import assert from 'node:assert/strict';
import {flight} from './crew-sky-flight.mjs';
import {rigBoot} from './crew-riglib.mjs';

const C=rigBoot();
const view=(q,aspect)=>({aspect,cam:new C.THREE.PerspectiveCamera(53,aspect,.063,1700),
 eye:C.crewLens(C.crewLead(q)),foes:new Map(),heroes:[]});
const frame=(v,q,lens,calm=false)=>{
 C.crewSkyCamera(v,q,lens,v.aspect,calm);
 const cam=v.cam;
 const m=[...cam.matrixWorld.elements,...cam.projectionMatrix.elements];
 assert.ok(m.every(Number.isFinite));
 return m;
};
test('Director holds the courier and Iro against the folding wing on phone, tablet and ultrawide shots',()=>{
 const {q,run}=flight({C,level:2,home:true});
 run({skip:true});
 const b=q.watchTape,path=C.crewSkyPlan(b);
 const views=[.46,.82,1.45,2.31].map(a=>view(q,a));
 const seen=new Set();
 let v,subjects=0;
 assert.ok(path.length>28);
 for(let tick=0;tick<b.end;tick+=8){
    v=C.crewWatchSeek(q,v,tick);
    const w=v.alba,shot=C.crewSkyPose(path,tick);
    assert.equal(!!shot.story,w.mode!=='duel');
    seen.add(shot.story?w.mode:shot.lens);
    for(const s of views){
       frame(s,v,shot);
       if(w.mode!=='duel')continue;
       const cam=s.cam,eye=cam.position,edge=C.crewAlbaUnder(w.pose,eye.x,eye.z);
       if(edge.edge>=0)assert.ok(eye.y>edge.y+.46);
       for(const a of [C.crewLead(v),w.keeper]){
          subjects++;
          for(const rise of [0,a.height]){
             const p=C.crewV(a.x,a.y+rise,a.z).project(cam);
             assert.ok(p.z>0&&p.z<1&&Math.abs(p.x)<.88&&Math.abs(p.y)<.88,
                'outside safe frame '+[tick,s.aspect,p.x,p.y,p.z]);
          }
          for(let i=1;i<=24;i++){
             const p=C.crewV(a.x,a.y+a.height*.58,a.z).lerp(eye,i/24);
             const floor=C.crewAlbaUnder(w.pose,p.x,p.z);
             assert.ok(floor.edge<0||floor.y<p.y,'occluded by a panel at '+tick);
          }
       }
    }
 }
 assert.ok(subjects>14000);
 for(const x of ['arrive','quiet','home','change',0,1,2])assert.ok(seen.has(x));
});
test('cuts are stable in reverse, after a manual orbit and with camera motion disabled',()=>{
 const {q,run}=flight({C});
 run();
 const plan=C.crewSkyPlan(q.watchTape);
 assert.deepEqual(C.crewSkyPlan(q.watchTape),plan);
 assert.equal(plan[0].at,0);
 assert.equal(plan.at(-1).end,q.real);
 const v=view(q,1.81),positions=[];
 for(const cut of plan){
    if(positions.length)assert.equal(positions.at(-1).end,cut.at);
    assert.ok(cut.end>cut.at);
    const t=Math.floor((cut.at+cut.end)/2),cursor=C.crewWatchSeek(q,null,t);
    const pose=C.crewSkyPose(plan,t);
    positions.push({t,end:cut.end,matrix:frame(v,cursor,pose)});
 }
 for(const {t,matrix} of positions.reverse()){
    const cursor=C.crewWatchSeek(q,null,t);
    for(const lens of [0,1,2])frame(v,cursor,{lens,angle:1.211,tilt:1.133,zoom:1.14},true);
    frame(v,cursor,C.crewSkyPose(plan,t,true),true);
    assert.deepEqual(frame(v,cursor,C.crewSkyPose(plan,t)),matrix);
 }
});
