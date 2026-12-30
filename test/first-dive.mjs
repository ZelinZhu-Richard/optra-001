import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=key=>fs.readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const kit=rigBoot({
 terrain:game,source:[
    'const {guardiansHome,sparkPlace,sparkPoint,sparkStrike,sparkMarks,sparkBasis,sparkLiftStart,sparkWindow,sparkHeight,sparkParting,sparkLand,sparkSplice}=terrain,scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
    read('12_solids').split('const SX =')[0],read('66_courier').split('/* A narrow silk')[0],
    read('65_flex_paper'),read('73_first_packet'),read('73_first_dive'),read('74_first_light'),
    read('74_storm_ink'),read('74_first_crescent'),read('74_first_catch'),read('74_first_gaze'),read('74_first_signet'),read('74_first_vesper'),
    read('73_guardians').split('/* Carmine')[0],read('61_seals'),read('72_court').split('function paintDie')[0],
    read('61_horizon').match(/function model\([\s\S]*?\n\}/)[0],
    read('61_horizon').match(/function gleam\([\s\S]*?function contact\([\s\S]*?\n\}/)[0],
    read('74_wick_comet'),read('74_first_bonds'),read('73_blackfin'),read('74_blackfin'),read('74_first_ink'),
    `const court={root:scene},beamTex=null,spotTex=null;
     const roundFilm={bird:new THREE.Group(),wings:[new THREE.Group(),new THREE.Group()],halo:{material:{}}};
     const camera=new THREE.PerspectiveCamera(58,1,.08,1000);
     const P={},hawk=makeHawk(),waveAt=()=>0,clock=0,SKY={u:0,rain:0};
     const stock=canopyPaper(null).userData.u;
     const a={root:scene,hawk,stock,thread:sparkSeal(scene),flare:new THREE.Sprite(),
        ribbons:Array.from({length:3},()=>({tip:crewV(),ribbon:{}}))};
     function escort(q,aspect){
        camera.aspect=aspect;
        const p=sparkPlace(q);
        sparkCamera(q,p);sparkVesper(q,a,p);
        for(const d of [-1,1]){
           const tip=sparkPoint(p,d*1.65,2.2+.21*q.h,-1);
           a.ribbons[+(d>0)].tip.copy(tip);
        }
        if(a.gift)a.gift.root.visible=false;
        clearPageLight(stock);
        sparkOffering(a,q,camera,stock);
        return a;
     }
     function strike(q,aspect){
        const p=sparkPlace(q);
        camera.aspect=aspect;
        sparkCamera(q,p);sparkVesper(q,a,p);
        sparkSongbird(q,a,p);sparkBlackfin(q,a,p);
        sparkSnatch(q,a,p,roundFilm,camera);
        return a;
     }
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
     gazeLamp(r);
     TK.body.add(r.mesh);
     function pose(q,aspect){
        const p=sparkPlace(q),w={};
        camera.aspect=aspect;
        const close=sparkClose(q);
        const angle=clamp(Math.max(.14,-p.slope*.61)+q.angle*.33,0,.87);
        P.yaw=p.yaw-q.vx*.023;
        sparkCamera(q,p);crescentHide();
        if(close){
           sparkVesper(q,a,p);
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
        gazeFall(r,q,roundFilm,camera);
        scene.updateMatrixWorld(true);
        return r;
     }
     const flash=()=>crescentInk?.root.visible?crescentInk:null;`
 ].join('\n'),
 exports:['pose','sparkCamera','sparkSongbird','a','gazeDress','gazeFall','plungeStow','plungeSilk','roundFilm','camera','flash','hawk','sparkCupAge','sparkSleeve','spray','J','sparkPass','escort','sparkBeak','strike','finCurl','finHook','finBarb','finAperture']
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

test('the swallow keeps its hinges, ink and the tip of both wings inside the opening shot',()=>{
 const {gazeDress,sparkCamera,sparkSongbird,roundFilm:s,a}=kit;
 const bird=new THREE.Group(),body=new THREE.Mesh(),wings=[new THREE.Mesh(),new THREE.Mesh()];
 bird.add(...wings,body);
 const model={bird,wings};
 const original=bird.children.map(o=>[o.geometry,o.material]);
 const joints=bird.children.slice();
 gazeDress(model,true);
 const pin=model.signet;
 const points=pin.map(({node,cut},i)=>{
    assert.equal(node,joints[i]);
    const {position,normal}=cut.attributes;
    assert.ok(position.count>=84&&normal.array.every(Number.isFinite));
    const seen=new Map();
    for(let n=0;n<position.count;n++){
       const pos=V().fromBufferAttribute(position,n);
       assert.ok(pos.toArray().every(Number.isFinite));
       assert.ok(V().fromBufferAttribute(normal,n).length()>.99);
       seen.set(pos.toArray().join(),pos);
    }
    if(i<2)assert.ok([...seen.values()].some(p=>p.distanceTo(V(i?.77:-.77,.015,.395))<.00001));
    return [...seen.values()];
 });
 gazeDress(model,false);
 for(let i=0;i<3;i++){
    assert.equal(joints[i].geometry,original[i][0]);assert.equal(joints[i].material,original[i][1]);
 }
 gazeDress(model,true);
 assert.equal(pin,model.signet);
 const v=V(),view=new THREE.Matrix4();
 const mounts=[...s.wings,s.bird];
 // The rig kit keeps these hinges separate to exercise the individual
 // beats. Place them at their physical attachment points for this shot.
 const saved=s.wings.map(m=>m.position.clone());
 for(const [i,m] of s.wings.entries()){s.bird.add(m);m.position.set((i*2-1)*.066,.039,-.038);}
 try{
    for(const aspect of [.38,.507,1.154,1.239,16/9,2.5])for(const open of [.42,1,2.037,3.12])for(const steer of [-1,0,1]){
       const q=game.sparkNew();
       camera.aspect=aspect;
       while(!q.open||q.t-q.opened<1.46){
          game.sparkStep(q,{steer,dive:.8*steer,tap:!q.open&&q.t>=open});
          if(q.t<0||q.tick%3)continue;
          const position=game.sparkPlace(q);
          sparkCamera(q,position);sparkSongbird(q,a,position);
          s.bird.updateMatrixWorld(true);
          for(const [i,m] of mounts.entries()){
             view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(m.matrixWorld);
             for(const vertex of points[i]){
                v.copy(vertex).applyMatrix4(view);
                if(!(v.z<1&&v.z>0&&Math.abs(v.x)<1&&Math.abs(v.y)<1))
                   assert.fail([aspect,open,q.t,steer,i,v.toArray()].join(' '));
             }
          }
       }
    }
 }finally{
    s.bird.remove(...s.wings);
    for(const [i,m] of s.wings.entries())m.position.copy(saved[i]);
 }
});

test('the folded brim, pupil highlights and open glove see the same bird on a catch and a rescue',()=>{
 const {roundFilm:{bird},gazeFall}=kit,replay=[];
 for(const side of [-1,1])for(const save of [2,-1,1]){
    let lit=0,clear=0;
    for(const q of rescue(side,save)){
       const aspect=q.tick%2?.452:2.08,before=structuredClone(q);
       const r=pose(q,aspect),h=r.lamp,b=h.uNearBird.value,shade=h.uNearBrim.value;
       const {uNearLens}=r.mesh.material.userData.u;
       assert.equal(r.spec[uNearLens.value.x].name,'pupil-1');
       assert.equal(r.spec[uNearLens.value.y].name,'pupil1');
       assert.deepEqual(q,before);
       if(b.w===0){clear++;continue;}
       assert.ok(V(b.x,b.y,b.z).distanceTo(bird.position)<1e-7);
       const origin=at(r.j.hat),up=at(r.j.hat).sub(r.j.hat.localToWorld(V(0,-1,0))).normalize();
       assert.ok(V(shade.x,shade.y,shade.z).distanceTo(origin)<1e-7);
       const axis=h.uNearUp.value;
       assert.ok(V(axis.x,axis.y,axis.z).distanceTo(up)<1e-7);
       assert.ok(axis.w>=0&&axis.w<=1&&shade.w>=0&&shade.w<=1);
       const eyes=h.uNearEyes.value.toArray();
       for(let i=0;i<4;i+=2){
          assert.ok(Math.abs(eyes[i]+(i-1)*.004)<=.0131);
          assert.ok(Math.abs(eyes[i+1]+.004)<=.0191);
       }
       if(shade.w>.5){
          const {u}=r.plunge.mesh.material.userData;
          assert.equal(u.uNearBird,h.uNearBird);
          assert.equal(u.uNearLens.value.x,-1);
          assert.equal(u.uNearLens.value.y,-1);
          lit++;
       }
       if(q.tick%16===1)replay.push([before,aspect,eyes,b.toArray()]);
       gazeFall(r,null);
       assert.equal(h.uNearBird.value.w,0);
    }
    assert.ok(lit>12&&clear>3,side+' '+save+' '+lit+' '+clear);
 }
 for(const [q,aspect,eyes,lamp] of replay.reverse()){
    const r=pose(q,aspect);
    for(const [p,k] of [[eyes,'uNearEyes'],[lamp,'uNearBird']]){
       const next=r.lamp[k].value.toArray();
       assert.ok(next.every((v,i)=>Math.abs(v-p[i])<1e-7));
    }
 }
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
             const start=hawk.head.localToWorld(V(0,-.269,-1.267));
             assert.ok(start.distanceTo(bird.position)<1e-7);
          }
          if(reach){
             const palm=r.plunge.j['palm'+side];
             const light=kit.a.flare.position.clone().project(camera);
             assert.ok(Math.hypot(light.x-pos.x,light.y-pos.y)<1e-7,reason);
             const axes=r.lamp;
             const horizontal=axes.uNearAcross.value;
             assert.ok(Math.abs(horizontal.length()-1)<1e-7,reason);
             assert.ok(Math.abs(horizontal.dot(axes.uNearUp.value))<1e-7,reason);
             if(sparkCupAge(q).touch>.99){
                assert.ok(kit.a.flare.position.distanceTo(bird.position)>.228,reason);
                assert.ok(light.z>pos.z,reason);
             }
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
test('the eye and beak clear both routes around the glove and the wings stay behind the courier',()=>{
 const {hawk,roundFilm:{bird}}=kit;
 const ray=new THREE.Raycaster(),panels=[];
 hawk.body.traverse(m=>{if(m.isMesh)panels.push(m);});
 const gloves=[];
 for(const side of [-1,1])for(const save of [-1,1,2])for(const bank of [-1,1]){
    for(const q of rescue(side,save,bank)){
       if(q.tick%11)continue;
       const before=structuredClone(q);
       for(const aspect of [.32,.461,.746,1,1.375,1.778,2.42]){
          const r=pose(q,aspect);
          const id=[side,save,bank,q.saveAge,aspect].join('/');
          const sight=hawk.head.localToWorld(V(side*.384,.161,-.747)).project(camera);
          const light=bird.position.clone().project(camera);
          const beak=kit.sparkBeak(hawk).project(camera);
          const distance=p=>Math.hypot((light.x-p.x)*aspect,light.y-p.y)/Math.min(1,aspect);
          assert.ok(Math.abs(sight.x)<.921&&Math.abs(sight.y)<.76,id);
          assert.ok(Math.abs(beak.x)<.799&&Math.abs(beak.y)<.748,id);
          assert.ok(distance(sight)>.145,id);
          if(q.saveAge>1.04)assert.ok(distance(sight)>.19,id);
          if(q.saveAge>.932)assert.ok(distance(beak)>.046,id);
          for(const d of [-1,1]){
             const eye=at(r.j['eye'+d]);
             ray.far=eye.distanceTo(camera.position);
             ray.set(camera.position,eye.sub(camera.position).normalize());
             assert.equal(ray.intersectObjects(panels,false).length,0,id);
          }
          const spot=hawk.head.material.userData.u.uNest.value;
          assert.ok(V(spot.x,spot.y,spot.z).distanceTo(bird.position)<1e-6,id);
          if(q.saveAge<.841)assert.ok(spot.w>.44,id);
          if(q.saveAge>=1.542)assert.equal(spot.w,0,id);
          if(aspect===.461&&q.tick%33===0)gloves.push([before,aspect,spot.toArray(),sight]);
       }
       assert.deepEqual(q,before);
    }
 }
 for(const [q,aspect,spot,sight] of gloves.reverse()){
    pose(q,aspect);
    const now=hawk.head.localToWorld(V(q.side*.384,.161,-.747)).project(camera);
    assert.ok(sight.distanceTo(now)<1e-7);
    assert.deepEqual(hawk.head.material.userData.u.uNest.value.toArray(),spot);
 }
});
test('leaving the rescue clears the extra light and tilt, including a backward seek',()=>{
 const {hawk}=kit;
 for(const side of [-1,1]){
    const q=game.sparkNew();
    for(const sample of rescue(side,-1))if(sample.saveAge>.427){
       pose(sample,1.28);
       assert.ok(Math.abs(hawk.head.rotation.z)>.01);
       assert.ok(hawk.head.material.userData.u.uNest.value.w>.46);
       break;
    }
    while(q.t<18.462)game.sparkStep(q,{steer:q.t<12?side:0});
    kit.escort(q,1.28);
    assert.equal(hawk.head.rotation.z,0);
    assert.deepEqual(hawk.head.material.userData.u.uNest.value.toArray(),[0,0,0,0]);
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

test('Vesper looks back on cue and the fifth star’s light lands on the correct corner',()=>{
 const frames=[];
 let links=0,answers=0;
 for(const side of [-1,1])for(const beat of [true,false]){
    const q=game.sparkNew();
    let first=true;
    while(q.t<21.7){
       const tap=beat&&first&&q.t>=game.sparkLiftStart;
       if(tap)first=false;
       game.sparkStep(q,{tap,steer:q.t<8.6?side:side*Math.sin(q.t*3.177),dive:Math.sin(4*q.t)});
       if(q.t<15.99)continue;
       const before=structuredClone(q);
       for(const aspect of [.363,.44,.6,.838,1.073,1.417,1.81,2.531]){
          const a=kit.escort(q,aspect),{hawk,gift}=a;
          const pos=kit.sparkBeak(hawk).project(camera);
          const note=[q.t,side,aspect,pos.x,pos.y].join(' / ');
          assert.ok(Math.abs(pos.x)<.99&&Math.abs(pos.y)<.841,note);
          if(q.t>=16.775&&q.t<=18.31){
             const look=V(0,0,-1).transformDirection(hawk.head.matrixWorld);
             const eye=camera.position.clone().sub(at(hawk.head)).normalize();
             assert.ok(look.dot(eye)>.475,note+' / '+look.dot(eye));
             assert.ok(pos.x*side>.235,note);
          }
          const on=q.t>18.19&&q.t<20.93;
          assert.equal(!!gift?.root.visible,on);
          if(!on)continue;
          assert.ok(gift.lines.used()<296);
          const geo=gift.root.children[1].geometry;
          if(q.t>game.sparkLiftStart&&q.t<game.sparkLiftStart+.11){
             const jewel=V().fromBufferAttribute(geo.attributes.anchor,0);
             assert.ok(jewel.distanceTo(a.ribbons[+(side>0)].tip)<.0001);
             links++;
          }
          if(q.t>20.287&&q.t<20.41){
             assert.equal(geo.instanceCount,beat?2:0);
             for(let i=0;beat&&i<2;i++){
                const glow=V().fromBufferAttribute(geo.attributes.anchor,i);
                assert.ok(glow.distanceTo(a.ribbons[i].tip)<.0001);answers++;
             }
          }
          if(q.tick%32===0)frames.push([before,aspect,pos,geo.instanceCount,gift.lines.used()]);
       }
       assert.deepEqual(q,before);
    }
 }
 assert.ok(links>100&&answers>100);
 for(const [q,aspect,pos,n,m] of frames.reverse()){
    const {hawk,gift}=kit.escort(q,aspect);
    assert.ok(kit.sparkBeak(hawk).project(camera).distanceTo(pos)<1e-7);
    assert.equal(gift.root.children[1].geometry.instanceCount,n);
    assert.equal(gift.lines.used(),m);
 }
});

test('Blackfin reaches around the catch ring, the barbs strike both wings and the swallow escapes',()=>{
 const {sparkStrike,sparkNew,sparkStep}=game;
 const {bird}=kit.roundFilm;
 const seen=[];
 let arms=0,closed=0;
 for(const side of [-1,1])for(const grade of [-1,1,2])for(const bank of [-1,0,1]){
    const q=sparkNew();
    const at=sparkStrike-(grade===2?.181:1.32);
    while(q.saveAge<.255&&!q.ended){
       sparkStep(q,{steer:q.t<9?side:q.t>22?bank:0,dive:-bank,tap:grade>0&&q.t>=at&&!q.save});
       if(q.t<23.88||q.tick%11!==0&&!q.save||q.hold>0)continue;
       const before=structuredClone(q);
       for(const aspect of [.348,.44,.86,1.177,1.71,2.52]){
          const a=kit.strike(q,aspect);
          const note=[q.t,q.saveAge,grade,side,aspect,bank].join(' / ');
          const pos=bird.position.clone().project(camera);
          const beak=kit.sparkBeak(a.hawk).project(camera);
          assert.ok(Math.abs(pos.x)<.844&&Math.abs(pos.y)<.791,note+' bird '+pos.toArray());
          assert.ok(Math.abs(beak.x)<.821&&Math.abs(beak.y)<.855,note+' beak '+beak.toArray());
          const {blots:v,eel}=a;
          if(q.saveAge>=.237||q.t<24.054){
             assert.ok(!v?.root.visible);continue;
          }
          assert.ok(v.root.visible&&v.lines.used()<387);
          const sparks=v.root.children[1].geometry;
          assert.ok(sparks.instanceCount<56);
          if(!q.save&&q.t>=24.372&&q.t<26.518){
             const eye=eel.j.crown.localToWorld(V(0,.56,1.51)).project(camera);
             assert.ok(Math.abs(eye.x)<.74&&Math.abs(eye.y)<.74,note);
             assert.ok(eye.distanceTo(pos)>.312,note);
          }
          if(!q.save&&q.t>25.76){
             const z=-bird.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
             const scale=z*Math.tan(camera.fov*Math.PI/360);
             for(const d of [-1,1]){
                const start=kit.finBarb(a,d);
                const curve=kit.finCurl(q,start,bird.position,d,camera);
                assert.ok(curve(0).distanceTo(start)<1e-8);
                for(let j=0;j<=24;j++){
                   const b=curve(j/24).project(camera);
                   const r=Math.hypot((b.x-pos.x)*aspect,b.y-pos.y)*scale;
                   assert.ok(r>4.86*kit.finAperture(q.t),note+' radius '+r);
                }
                arms++;
             }
          }
          if(q.saveAge>=.229){
             if(grade<0)assert.ok(beak.distanceTo(pos)<1e-6);
             for(const d of [-1,1]){
                const hook=kit.finHook(a.hawk,d);
                let near=1e6;
                for(let i=0;i<sparks.instanceCount;i++){
                   const p=V().fromBufferAttribute(sparks.attributes.anchor,i);
                   near=Math.min(near,p.distanceTo(hook));
                }
                assert.ok(near<.0001,note+' hook '+near);
             }
             closed++;
          }
          if(q.tick%44===0||q.saveAge>=.229)seen.push([before,aspect,pos,v.lines.used()]);
       }
       assert.deepEqual(q,before);
    }
    assert.equal(q.save,grade);
 }
 assert.ok(arms>5000&&closed===108);
 for(const [q,aspect,pos,n] of seen.reverse()){
    const a=kit.strike(q,aspect);
    assert.ok(bird.position.clone().project(camera).distanceTo(pos)<1e-7);
    assert.equal(a.blots.lines.used(),n);
 }
});

test('the pinion light follows the offered star and both hooked wrists through the cut',()=>{
 const tape=[];
 let offered=0,bound=0;
 function draw(q,aspect,grip){
    const before=structuredClone(q);
    const a=(grip?kit.strike:kit.escort)(q,aspect);
    const {hawk,gift}=a;
    const {uPinionL:left,uPinionR:right,uPinionSize:size}=hawk.head.material.userData.u;
    for(const side of [-1,1]){
       const light=(side<0?left:right).value;
       const pos=V(light.x,light.y,light.z);
       if(!grip&&q.t>18.36&&q.t<19.748&&side===-q.side){
          assert.ok(Math.abs(light.w)>.04);
          const point=V().fromBufferAttribute(gift.root.children[1].geometry.attributes.anchor,0);
          assert.ok(pos.distanceTo(point)<.0001);offered++;
       }else if(grip&&q.saveAge>=.229){
          assert.ok(light.w>.2);
          assert.ok(pos.distanceTo(kit.finHook(hawk,side))<.0001);bound++;
       }else if(!grip&&(side===q.side||q.t<18.19||q.t>20.93))assert.equal(light.w,0);
       if(light.w)assert.equal(size.value,hawk.root.matrixWorld.getMaxScaleOnAxis());
    }
    assert.deepEqual(q,before);
    return [left.value.toArray(),right.value.toArray(),size.value];
 }
 for(const side of [-1,1])for(const catchIt of [false,true]){
    const q=game.sparkNew();
    while(q.t<30.33){
       game.sparkStep(q,{tap:catchIt&&!q.save&&q.t>27.653,steer:q.t<9?side:0});
       if(q.tick%6||q.t<17.69||q.t>21.25&&q.t<26.92)continue;
       for(const aspect of [.432,16/9,2.38]){
          const args=[structuredClone(q),aspect,q.t>24];
          tape.push([args,draw(...args)]);
       }
    }
    assert.equal(q.save>0,catchIt);
 }
 assert.ok(offered>260&&bound>800);
 for(const [args,want] of tape.reverse())assert.deepEqual(draw(...args),want);
});

test('Vesper’s light reaches the corresponding corner. Only a beat sends it back across the letter',()=>{
 let landings=0,waves=0;
 const frames=[];
 function draw(q,aspect){
    const {stock,ribbons}=kit.escort(q,aspect);
    const {uPageSpark:{value:light},uPageWing:{value:across}}=stock;
    if(q.t<=18.19||q.t>=20.93){
       assert.deepEqual(light.toArray(),[0,0,0,0]);
       assert.deepEqual(across.toArray(),[0,0]);
    }else{
       const point=V(light.x,light.y,light.z);
       if(q.t>=game.sparkLiftStart&&q.t<game.sparkLiftStart+.14){
          assert.ok(light.w>.63);
          assert.ok(ribbons[+(q.side>0)].tip.distanceTo(point)<1e-7);
          assert.ok(ribbons[+(q.side<0)].tip.distanceTo(point)>2.81);
          landings++;
       }
       if(!q.beats)assert.equal(across.y,0);
       if(across.y>.582){
          assert.ok(q.beats&&q.beat>0);
          assert.equal(across.x,q.beat);
          waves++;
       }
    }
    return [light.toArray(),across.toArray()];
 }
 for(const side of [-1,1])for(const press of [false,true]){
    const q=game.sparkNew();
    while(q.t<21.28){
       game.sparkStep(q,{steer:q.t<9.2?side:0,tap:press&&q.t>game.sparkLiftStart&&!q.beats});
       if(q.t<17.9||q.tick%3)continue;
       for(const aspect of [.39,1,16/9])frames.push([structuredClone(q),aspect,draw(q,aspect)]);
    }
 }
 assert.ok(landings>45&&waves>60);
 for(const [q,aspect,state] of frames.reverse())assert.deepEqual(draw(q,aspect),state);
});
