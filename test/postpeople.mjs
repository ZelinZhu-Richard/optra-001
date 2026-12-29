import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const W=boot(),read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const files=['73_wick_clerk','73_post_faces','73_post_hats','73_post_coats','74_postpeople'];
const R=rigBoot({terrain:W,source:files.map(read).join('\n')+`
 const {MAIL,LETTERS}=terrain;
 const paper={fire:{}},closeEnvelope=()=>paper;
 const showEnvelope=(m,i,t,near)=>{m.idOnLetter=LETTERS[i].id;m.raised=near;};
 const classic=b=>hillClassic=b;
 let hillClassic=false;
`,exports:['postPerson','postStand','postPaper','postGrip','classic','wickClerkRig']});
const {THREE,crewV:V}=R;
const hostFace=Math.atan2(-1.87,1.45);
const boxes=W.MAIL.map((m,k)=>{
 const post=new THREE.Group(),person=new THREE.Group();post.add(person);
 post.position.set(m.x,m.y,m.z);
 person.position.set(1.62,W.groundAt(m.x+1.62,m.z)-m.y,0);
 person.scale.setScalar([.94,.87,1,1.08,1.14,.91][k]);
 const host={m,post,person};
 host.actor=R.postPerson(host);
 host.actor.mesh.rotation.y=hostFace+Math.PI;
 return host;
});
test('the six workers keep their old footing and their own faces and tools',()=>{
 const names=new Set();
 for(const host of boxes){
    const r=host.actor,mesh=r.mesh;
    names.add(mesh.name);
    assert.ok(mesh.position.equals(host.person.position));
    assert.equal(mesh.scale.y,host.person.scale.y);
    assert.equal(r.k,boxes.indexOf(host));
    assert.ok(mesh.isSkinnedMesh&&mesh.skeleton.bones.length<32);
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    const p=mesh.geometry.attributes.position;
    for(const hello of [0,.33,.91,1]){
       R.postStand(r,1.75,1,1,hello,.1,0,0,true);
       host.post.updateMatrixWorld(true);
       for(let i=0;i<p.count;i+=29){
          const v=V().fromBufferAttribute(p,i);mesh.applyBoneTransform(i,v);
          assert.ok(Number.isFinite(v.length())&&v.length()<3.12);
       }
       for(const d of [-1,1]){
          const j=r.j;
          assert.ok(Math.abs(j['foot'+d].position.y-.093)<1e-6);
          assert.ok(j['hand'+d].position.distanceTo(j['fore'+d].position)<.33);
       }
    }
 }
 assert.equal(names.size,6);
 const clerk=boxes.at(-1).actor,door=R.wickClerkRig();
 assert.notEqual(clerk.mesh.geometry,door.mesh.geometry);
 assert.deepEqual(Object.keys(clerk.j),Object.keys(door.j));
});
test('each post receives the same letter Tuck picked up, right on the unfolded middle panel',()=>{
 for(const host of boxes){
    const {m,actor:r}=host;
    const x=m.x-.25,z=m.z+1.45,y=W.groundAt(x,z);
    const page=new THREE.Group();
    let prior=null;
    for(let frame=0;frame<=199;frame++){
       const t=frame/120;
       R.postStand(r,t,1,1,0,-.15,.1,1,false);
       R.postPaper(host,page,t,x,y,z);
       assert.equal(page.idOnLetter,m.id);assert.ok(page.raised);
       if(prior)assert.ok(prior.distanceTo(page.position)<.072);
       prior=page.position.clone();
       if(t<1.163)continue;
       R.postGrip(r,page,true,1);
       for(const d of [-1,1]){
          const wrist=r.j['hand'+d].getWorldPosition(V());
          const target=page.localToWorld(V(-d*.118,-.258,-d*.048));
          assert.ok(target.distanceTo(wrist)<1e-7);
          const span=Math.max(r.j['upper'+d].scale.y,r.j['fore'+d].scale.y);
          assert.ok(span<1.15,m.id+' '+span);
       }
    }
    R.classic(true);R.postPaper(host,page,.32,x,y,z);
    assert.equal(page.raised,false);
    assert.ok(page.scale.equals(V(1,1,1)));
    R.classic(false);
 }
});
