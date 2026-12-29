import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=key=>fs.readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const kit=rigBoot({
 terrain:game,source:[
    'const {sparkPlace,sparkPoint}=terrain,scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
    read('12_solids').split('const SX =')[0],read('66_courier').split('/* A narrow silk')[0],
    read('73_first_packet'),read('73_first_dive'),read('74_first_light'),
    `const roundFilm={bird:new THREE.Group(),wings:[new THREE.Group(),new THREE.Group()],halo:{material:{}}};
     const camera=new THREE.PerspectiveCamera(58,1,.08,1000);
     const a={thread:{root:{}},flare:{},ribbons:[]};
     const r=crewHillRig(),J=TK.j;
     TK.body.add(r.mesh);
     function pose(q,aspect){
        const p=sparkPlace(q),w={};
        camera.aspect=aspect;
        sparkCamera(q,p);sparkSongbird(q,a,p);sparkDivePose(w,q.t);
        if(r.plunge)plungeStow(r);
        TK.root.position.copy(p);
        TK.root.rotation.set(0,p.yaw,0);TK.body.rotation.set(w.bx,0,w.bz);
        J.torso.rotation.set(w.tx,w.ty,0);J.head.rotation.set(w.hx,w.hy-w.ty,0);
        for(const arm of ['L','R']){
           J['a'+arm].rotation.set(w['a'+arm+'x'],0,w['a'+arm+'z']);
           J['e'+arm].rotation.set(w['e'+arm],0,0);
        }
        crewHillPose(r,J,q.t,1,.24);
        plungeChase(r,q,roundFilm.bird.position,camera);
        scene.updateMatrixWorld(true);
        return r;
     }`
 ].join('\n'),
 exports:['pose','plungeStow','plungeSilk','roundFilm','camera']
});
const {THREE,crewV:V,pose,camera}=kit;
const at=node=>node.getWorldPosition(V());
test('the wrist stays inside the cuff and the reaching elbow never crosses the eyes',()=>{
 const q=game.sparkNew();
 const saved=[];
 while(!q.open){
    game.sparkStep(q,{});
    if(q.t<0||q.open)continue;
    for(const aspect of [.42,.687,1,1.833,2.543]){
       const before=structuredClone(q);
       const r=pose(q,aspect),{j}=r.plunge;
       assert.deepEqual(q,before);
       const elbow=at(r.j.fore1),axis=at(r.j.hand1).sub(elbow).normalize();
       const wrist=j.palm1.localToWorld(V(.078,-.122,.012));
       const anchor=at(r.j.hand1).addScaledVector(axis,-.056);
       assert.ok(wrist.distanceTo(anchor)<1e-7);
       assert.ok(elbow.project(camera).x<at(r.j.eye1).project(camera).x);
       assert.ok(at(j.breath).distanceTo(at(r.j.mouth))<1e-7);
       assert.ok(at(j['part1/1/2']).project(camera).toArray().every(Number.isFinite));
       if(aspect===1&&q.tick%46===0)saved.push([before,at(j['part1/1/2'])]);
    }
 }
 for(const [q,p] of saved.reverse()){
    const r=pose(q,1);
    assert.ok(at(r.plunge.j['part1/1/2']).distanceTo(p)<1e-7);
    kit.plungeStow(r);assert.equal(r.plunge.mesh.visible,false);
    for(const k of ['hand1','hand-1','mouth'])assert.deepEqual(r.j[k].scale.toArray(),[1,1,1]);
 }
});
test('the crosswind never overstretches a seam or moves the scarf pin',()=>{
 const n=20,p=new THREE.BufferAttribute(new Float64Array((n+1)*6),3);
 const H=V(7.13,86.34,-129);
 for(let i=0;i<390;i++){
    kit.plungeSilk(p,n,H,{open:false,t:i/120},.77+i*.12);
    let prior;
    for(let j=0;j<=n;j++){
       const u=V().fromBufferAttribute(p,j),v=V().fromBufferAttribute(p,j+n+1);
       const width=u.distanceTo(v),centre=u.lerp(v,.5);
       assert.ok(width>.146&&width<.181);
       if(j)assert.ok(Math.abs(centre.distanceTo(prior)-1.95/n)<1e-8);
       else assert.ok(centre.distanceTo(H)<1e-8);
       prior=centre;
    }
 }
 const old=p.array.slice();
 kit.plungeSilk(p,n,H,{t:1.3,open:true,opened:.48},0);
 assert.deepEqual(p.array,old);
});
