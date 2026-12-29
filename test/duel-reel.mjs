import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {duelKit} from './duel-riglib.mjs';

const read=unit=>fs.readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
const reel=duelKit([
 read('61_seals'),read('73_guardians'),read('74_edge'),read('74_duel_edge'),
 read('74_duel_camera').split('const escapeArrow=')[0],
 `let mode='duel',duel={};
 const canvas={clientWidth:1008,clientHeight:590};
 function stage(d,w,h){
    canvas.clientWidth=w;canvas.clientHeight=h;
    camera.clearViewOffset();camera.aspect=w/h;
    court.root.position.set(38,131,179);
    duel={d,reel:'arrival',shot:{eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54}};
 }
 function arrive(u){
    const d=duel.d;
    mode=u==null?'duel':'duelReel';
    const t=duel.sceneT=u==null?0:u*3.24;
    duel.cut=true;
    const oath=mode==='duelReel'&&!CALM?courtOath(u):null;
    poseGuardian(d,t,mode==='duel'?0:1-ss(.03,.48,u));
    if(oath)courtReply(d,u);
    poseFencer(d,t,fightingTuck,oath);
    pointCourtCamera(d,0,u||0);
    scene.updateMatrixWorld(true);
 }
 `
].join('\n'),['guardians','stage','arrive','courtOath','courtOathLens','poseGuardian']);
const {crewV:V}=reel;
const point=o=>o.getWorldPosition(V());
function lens(c){
 return [c.position.toArray(),c.quaternion.toArray(),c.fov,c.projectionMatrix.toArray()];
}
function snapshot(q,index){
 const a=[];
 for(const root of [q.guardians[index].root,q.fightingTuck.root])root.traverseVisible(o=>{
    a.push([o.matrixWorld.toArray(),o.material?.emissive?.toArray(),o.material?.opacity]);
 });
 return [lens(q.camera),a];
}
test('skipping each guardian’s salute clears the gesture, camera, expression and binds no inputs',()=>{
 for(const q of [reel,reel.courtTest(true)])for(const classic of [false,true]){
    q.testCoat(classic);
    q.journal.wick={fall:{side:1,save:2,caught:6,perfect:4}};
    for(let i=0;i<3;i++){
       const d=q.newDuel(i),fresh=structuredClone(d);
       q.stage(d,1360,800);q.arrive(null);
       const clean=snapshot(q,i);
       for(const t of [0,.186,.31,.427,.522,.621,.75,.811,.964]){
          q.arrive(t);q.arrive(null);
          assert.deepEqual(d,fresh);
          assert.deepEqual(snapshot(q,i),clean,'recovered '+i+' at '+t);
          assert.equal(q.fightingTuck.arc.mesh.visible,false);
       }
    }
    q.testCoat(false);
 }
});

const screens=[[1440,810],[912,413],[688,600],[844,932],[393,853],[320,850]];
test('the salute frames the face first and arrives at the real playing lens on every screen',()=>{
 const q=reel;
 for(const [w,h] of screens)for(let i=0;i<3;i++){
    const d=q.newDuel(i);
    q.stage(d,w,h);
    for(let j=0;j<=100;j++){
       const u=j/100;
       q.arrive(u);
       const {camera:c,fightingTuck:a}=q;
       const face=point(a.coat.j.eye1);
       const glove=point(a.coat.j.hand1);
       const subject=point(q.guardians[i].eyes[0]);
       assert.ok(glove.distanceTo(point(a.blade.root))<1e-6);
       function inside(v,x,y){
          v.project(c);
          assert.ok(Math.abs(v.x)<x&&Math.abs(v.y)<y&&v.z<1&&v.z>0,
             `${w}x${h} #${i} at ${j} ${v.toArray()}`);
       }
       if(u<.304)inside(face,.78,.63);
       else if(u<.632)inside(subject,1.21,.766);
       else if(u<.751)inside(point(a.coat.j.head),.94,.94);
    }
    const goal=lens(q.camera);
    q.arrive(null);
    for(const [j,k] of lens(q.camera).entries()){
       const prev=[goal[j]].flat();
       for(const [idx,n] of [k].flat().entries())assert.ok(Math.abs(n-prev[idx])<1e-5,
          `${w}x${h} #${i} ${j}/${idx} ${n} → ${prev[idx]}`);
    }
 }
});
