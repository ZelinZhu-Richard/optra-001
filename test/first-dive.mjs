import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=key=>fs.readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const kit=rigBoot({
 terrain:game,source:[
    'const {sparkPlace,sparkPoint,sparkStrike,sparkMarks,sparkBasis}=terrain,scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
    read('12_solids').split('const SX =')[0],read('66_courier').split('/* A narrow silk')[0],
    read('73_first_packet'),read('73_first_dive'),read('74_first_light'),
    read('74_storm_ink'),read('74_first_crescent'),read('74_first_catch'),
    `const roundFilm={bird:new THREE.Group(),wings:[new THREE.Group(),new THREE.Group()],halo:{material:{}}};
     const camera=new THREE.PerspectiveCamera(58,1,.08,1000);
     const P={},hawk={root:new THREE.Group(),body:new THREE.Group()};
     hawk.root.add(hawk.body);hawk.body.position.y=-.5;
     const a={hawk,thread:{root:{}},flare:new THREE.Sprite(),ribbons:Array.from({length:6},()=>({ribbon:{}}))};
     const closeEnvelope=()=>({fire:{}});
     const E3=new THREE.Euler(),Q4=new THREE.Quaternion();
     function spray(q){
       const spots=[];
       a.glints={instanceMatrix:{},spots};a.sparkQ=new THREE.Quaternion();
       sparkStreams(q,a,sparkPlace(q));
       return spots;
     }
     function setInst(art,n,x,y,z,rotation,s,h){
       art.spots.push({p:crewV(x,y,z),s,h});
     }
     const r=crewHillRig(),J=TK.j;
     TK.body.add(r.mesh);
     function pose(q,aspect){
        const p=sparkPlace(q),w={};
        camera.aspect=aspect;
        const close=sparkClose(q);
        const angle=clamp(Math.max(.14,-p.slope*.61)+q.angle*.33,0,.87);
        P.yaw=p.yaw-q.vx*.023;
        sparkCamera(q,p);crescentHide();
        if(close){
           sparkShield(q,hawk,p,1-ss(.53,1.24,aspect));
           Object.assign(w,{tx:0,ty:0,hx:.35,hy:0,bx:-.66-angle*.5-.136*q.flow,bz:0,
              aRx:3.094,aLx:3.094,aRz:.451,aLz:-.451,eL:.26,eR:.26,lRx:0,lLx:0,kL:0,kR:0});
           sparkCupPose(w,q);
        }else sparkDivePose(w,q.t);
        sparkSongbird(q,a,p);
        if(r.plunge)plungeStow(r);
        TK.root.position.copy(p);
        TK.root.rotation.set(0,P.yaw,0);TK.body.rotation.set(w.bx,0,w.bz);
        J.torso.rotation.set(w.tx,w.ty,0);J.head.rotation.set(w.hx,w.hy-w.ty,0);
        for(const arm of ['L','R']){
           J['a'+arm].rotation.set(w['a'+arm+'x'],0,w['a'+arm+'z']);
           J['e'+arm].rotation.set(w['e'+arm],0,0);
        }
        crewHillPose(r,J,q.t,1,.24);
        if(close)sparkCup(r,q,roundFilm,a);
        else plungeChase(r,q,roundFilm.bird.position,camera);
        scene.updateMatrixWorld(true);
        return r;
     }
     const flash=()=>crescentInk?.root.visible?crescentInk:null;`
 ].join('\n'),
 exports:['pose','plungeStow','plungeSilk','roundFilm','camera','flash','hawk','sparkCupAge','sparkSleeve','spray','J','sparkPass']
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

function* rescue(side,save,bank=0){
 const q=game.sparkNew();
 const stamp=game.sparkStrike-(save===2?.054:1.32);
 while(q.saveAge<2.184&&!q.ended){
    game.sparkStep(q,{steer:q.t<12?side:q.t>26?bank:0,dive:-bank,
       tap:q.t>=stamp&&save>0&&!q.save});
    if(q.saveAge>=.237&&q.saveAge<2.184)yield q;
 }
 assert.equal(q.side,side);assert.equal(q.save,save);
}
test('both sleeves keep the line attached through the elbow as the catch hand turns palm up',()=>{
 const {J,sparkSleeve}=kit;
 for(const d of [-1,1]){
    const joint=d>0?J.eR:J.eL;
    joint.rotation.set(1.243,.149*d,.31*d);
    for(let i=0;i<=180;i++){
       const u=i/180,p=sparkSleeve(V(),joint,u);
       const elbow=at(joint),root=at(joint.parent),grip=joint.localToWorld(V(0,-.255,0));
       const apart=(a,b)=>p.distanceTo(a)+p.distanceTo(b)-a.distanceTo(b);
       assert.ok(Math.min(apart(elbow,grip),apart(root,elbow))<1e-8);
    }
 }
});
test('depth cannot turn an even hand-off into a jump at the glove',()=>{
 const lens=new THREE.PerspectiveCamera(63,1.192,.099,200);
 lens.position.set(-2,4.277,8);
 lens.lookAt(.39,-1,-18);lens.updateMatrixWorld();
 for(const a of [.283,1,15,48])for(const b of [.477,5.439,47]){
    const A=V(-a*.34,a*.23,-a).applyMatrix4(lens.matrixWorld);
    const B=V(b*.25,-b*.41,-b).applyMatrix4(lens.matrixWorld);
    for(let j=0;j<=19;j++){
       const t=j/19,aim=A.clone().project(lens).lerp(B.clone().project(lens),t);
       const f=kit.sparkPass(A,B,t,lens),p=A.clone().lerp(B,f).project(lens);
       assert.ok(Math.abs(p.x-aim.x)<1e-8&&Math.abs(p.y-aim.y)<1e-8);
    }
 }
});
test('Vesper starts with the swallow on an assist, then the real glove brings it home in either direction',()=>{
 const {hawk,roundFilm:{bird},sparkCupAge,flash}=kit;
 const check=[];
 for(const side of [-1,1])for(const save of [-1,1,2])for(const bank of [-1,0,1]){
    for(const q of rescue(side,save,bank)){
       const before=structuredClone(q),{reach,t}=sparkCupAge(q);
       for(const aspect of [.39,.585,1,1.84,2.49]){
          const r=pose(q,aspect);
          const pos=bird.position.clone().project(camera);
          const face=at(r.j.eye1).project(camera);
          const reason=[aspect,side,bank,save,q.saveAge,pos.x,pos.y,face.x,face.y].join(' / ');
          assert.ok(Math.abs(pos.x)<.934&&Math.abs(pos.y)<.894,reason);
          assert.ok(Math.abs(face.x)<.858&&Math.abs(face.y)<.79,reason);
          if(save<0&&q.saveAge<=.572){
             const start=hawk.body.localToWorld(V(0,.42,-1.982));
             assert.ok(start.distanceTo(bird.position)<1e-7);
          }
          if(reach){
             const palm=r.plunge.j['palm'+side];
             const wrist=palm.localToWorld(V(.078*side,-.122,.012));
             const e=at(r.j['fore'+side]),hand=at(r.j['hand'+side]);
             e.sub(hand).normalize().multiplyScalar(.059).add(hand);
             assert.ok(wrist.distanceTo(e)<1e-7);
             if(t>.498&&t<.819){
                const perch=palm.localToWorld(V(.067*side,.128,-.197));
                assert.ok(perch.distanceTo(bird.position)<.00401);
                const normal=V(0,0,-1).transformDirection(palm.matrixWorld);
                assert.ok(normal.y>.678,reason);
                assert.ok(Math.abs(pos.x-face.x)>.113,reason);
             }
          }else assert.ok(!r.plunge?.mesh.visible);
          assert.equal(!!flash(),t>.346&&t<.926);
          if(flash())assert.ok(flash().root.position.distanceTo(bird.position)<1e-7);
          if(q.tick%59===0)check.push([before,aspect,bird.position.clone(),bird.scale.x,!!flash()]);
       }
       assert.deepEqual(q,before);
    }
 }
 for(const [q,aspect,p,s,shown] of check.reverse()){
    pose(q,aspect);
    assert.ok(p.distanceTo(bird.position)<1e-7);
    assert.equal(bird.scale.x,s);assert.equal(!!flash(),shown);
 }
});
test('the burst crossing the rescue lens never throws a large diamond over the face',()=>{
 let n=0;
 for(const q of rescue(-1,2,1))for(const aspect of [.4,.876,1.623]){
    pose(q,aspect);
    const focal=Math.tan(camera.fov*Math.PI/360);
    for(const {p,s,h} of kit.spray(q)){
       const depth=-p.applyMatrix4(camera.matrixWorldInverse).z;
       assert.ok(depth>.76&&s>0&&s<=h);
       assert.ok(h<=.027001*focal*depth*Math.min(1,aspect*1.42));
       n++;
    }
 }
 assert.ok(n>500);
});
