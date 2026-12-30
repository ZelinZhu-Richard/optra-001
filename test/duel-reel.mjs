import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {duelKit} from './duel-riglib.mjs';

const read=unit=>fs.readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
const reel=duelKit([
 read('53_morrow_rescue'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],read('74_duel_gift'),
 read('73_guardians'),read('74_edge'),read('74_duel_edge'),read('74_duel_talons'),read('74_duel_ground'),read('74_storm_ink'),read('74_duel_wax'),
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
    mode=u==null?'duel':'duelReel';duel.reel='arrival';
    const t=duel.sceneT=u==null?0:u*3.24;
    duel.cut=true;
    const oath=mode==='duelReel'&&!CALM?courtOath(u):null;
    poseGuardian(d,t,mode==='duel'?0:1-ss(.03,.48,u));
    if(oath)courtReply(d,u);
    poseFencer(d,t,fightingTuck,oath);
    pointCourtCamera(d,0,u||0);
    scene.updateMatrixWorld(true);
 }
 const ink={lines:chaseInk(court.root,18,1248),shine:chaseGlows(court.root,19,28)};
 function mark(d,t=d.time,live=true,seal){
    const {lines,shine}=ink;
    lines.clear();shine.clear();courtWaxPrint(ink,d,t,live,seal);
    lines.finish();shine.finish();scene.updateMatrixWorld(true);
    return courtWax[d.index];
 }
 function receipt(u,first=true){
    const d=duel.d;
    mode='duelReel';duel.reel='free';duel.sceneT=d.time+3.73*u;
    poseGuardian(d,duel.sceneT,0,ss(.161,.584,u));
    pointCourtCamera(d,0,u);
    if(!CALM&&u>=giftCut){
       poseFencer(courtThanksPlayer(d),duel.sceneT,fightingTuck,courtThanksPose(d.index,u,first));
    }
    const eye=court.root.worldToLocal(camera.position.clone());
    const finite=(...a)=>{if(a.some(n=>!Number.isFinite(n)))throw Error('ink');};
    courtGift({lines:{eye,line:finite,star:finite},shine:{dot:finite}},d,u);
    scene.updateMatrixWorld(true);
    return prizeFolds[d.index];
 }
 `
].join('\n'),['prizeFolds','guardians','courtRecoil','settleGuardian','vesperHunt','groundInk','stage','arrive','courtOath','courtOathLens','poseGuardian','receipt','giftCut','courtSealTarget','quillSeat','courtWaxMoment','mark','ink']);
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

function win(q,i){
 const d=q.newDuel(i);
 d.outcome='won';d.time=79.4021;d.b.hp=0;d.b.state='free';d.b.x=16.63;d.b.yaw=4.294;
 Object.assign(d.p,{x:12.6,z:-7.64,action:'finish',age:.402,yaw:3.71});
 q.journal.duels={kite:{wins:1},seal:{wins:1},wyrm:{wins:4}};
 q.journal.wick={fall:{side:1,save:1,caught:6,perfect:4}};
 return d;
}
test('the air cut carries the seal across the frame and it goes into the corresponding stud',()=>{
 const q=reel,a=q.fightingTuck;
 for(const [w,h] of screens)for(let i=0;i<3;i++){
    const d=win(q,i),state=structuredClone(d),data=structuredClone(q.journal);
    q.stage(d,w,h);
    const pose=u=>{
       const m=q.receipt(u);
       assert.ok(m.visible);
       return point(m).project(q.camera);
    };
    const end=pose(q.giftCut-1e-6),start=pose(q.giftCut);
    assert.ok(Math.hypot(start.x-end.x,start.y-end.y)<1e-6);
    const at=pose(.784);
    const seat=q.courtSealTarget(i);
    assert.ok(Math.hypot(at.x,at.y)<1.05,[w,h,i,at.x,at.y].join(' '));
    assert.ok(seat.distanceTo(q.court.root.worldToLocal(point(q.receipt(.784))))<1e-6);
    const medal=a.blade.enamel[i];
    assert.ok(medal.visible);
    const mount=a.blade.root.worldToLocal(point(medal));
    assert.ok(mount.distanceTo(q.quillSeat(i))<1e-6);
    assert.deepEqual(q.journal,data);
    assert.deepEqual(d,state);
 }
});
test('first win, rematch, Calm and a new save have independent enamel and feather state',()=>{
 for(const q of [reel,reel.courtTest(true)])for(const old of [true,false]){
    const a=q.fightingTuck;
    q.testCoat(old);
    for(let i=0;i<3;i++){
       const d=win(q,i);
       q.stage(d,923,711);
       q.ready(d);
       assert.ok(a.blade.enamel.every(m=>m.visible));
       const gift=q.receipt(.674);
       if(q===reel){
          assert.ok(gift.visible);
          for(let j=0;j<3;j++)assert.equal(a.blade.enamel[j].visible,j!==i);
          assert.equal(a.pin,i===0?a.bound:a.blue);
          assert.equal(q.receipt(.868).visible,false);
          assert.equal(a.pin,i===0?a.bound:a.blue);
          q.receipt(.912);assert.equal(a.pin,a.blue);
          q.receipt(.674,false);
       }else assert.ok(!gift?.visible);
       assert.ok(a.blade.enamel.every(m=>m.visible));assert.equal(a.pin,a.blue);
       q.journal.duels={};delete q.journal.wick;
       q.ready(q.newDuel(0));
       assert.ok(a.blade.enamel.every(m=>!m.visible)&&!a.pin.mesh.visible);
    }
    q.testCoat(false);
 }
});

test('the quill never crosses the eyes and the seal stays inside the picture through the stamp',()=>{
 const q=reel,c=q.camera,a=q.fightingTuck;
 for(const [w,h] of screens)for(let i=0;i<3;i++){
    const d=win(q,i),state=structuredClone(d);
    q.stage(d,w,h);q.ready(d);
    for(let step=0;step<=119;step++){
       q.receipt(q.giftCut+step*.004);
       const seat=q.court.root.localToWorld(q.courtSealTarget(i)).project(c);
       assert.ok(Math.abs(seat.x)<.75&&Math.abs(seat.y)<.574,
          `${w}x${h} seal ${i}/${step} ${seat.toArray()}`);
       for(const hand of [-1,1]){
          const p=point(a.coat.j['eye'+hand]);
          const ray=new q.THREE.Raycaster(c.position,p.clone().sub(c.position).normalize(),0,c.position.distanceTo(p));
          const pieces=[a.blade.blade,...a.blade.enamel.filter(m=>m.visible)];
          assert.equal(ray.intersectObjects(pieces,false).length,0);
          const r=a.blade.root.localToWorld(V(0,0,hand>0?0:.137));
          assert.ok(r.distanceTo(point(a.coat.j['hand'+hand]))<1e-6);
       }
    }
    assert.deepEqual(d,state);
 }
});

test('a gold thread joins the moving quill to the actual die and winds back into a frozen take',()=>{
 for(const calm of [false,true])for(const classic of [false,true]){
    const rig=calm?reel.courtTest(true):reel;
    rig.testCoat(classic);
    for(let i=0;i<3;i++){
       const d=rig.newDuel(i),{p,b}=d;
       b.z=p.z-d.card.radius-1.731;
       b.state='stagger';b.duration=2.64;b.age=.458;
       rig.stage(d,classic?331:1248,710);rig.arrive(null);
       const record=structuredClone(d);
       const paper=rig.mark(d,d.time,true,'wait'),{lines}=rig.ink;
       const n=lines.used();
       const read=id=>{
          const a=lines.mesh.geometry.attributes.position;
          return V().fromBufferAttribute(a,id).lerp(V().fromBufferAttribute(a,id+1),.5);
       };
       for(const seal of ['cut','held','cut']){
          rig.mark(d,d.time,true,seal);
          if(calm){assert.equal(lines.used(),n);continue;}
          const seam=rig.court.root.worldToLocal(paper.root.localToWorld(V(0,-.82,.21)));
          const nib=rig.court.root.worldToLocal(rig.fightingTuck.blade.root.localToWorld(V(.16,.013,-1.91)));
          assert.equal(lines.used(),n+46);
          assert.ok(seam.distanceTo(read(0))<1e-5);
          assert.ok(nib.distanceTo(read(46*4-2))<1e-5);
          rig.mark(d,d.time,true,'wait');
          assert.equal(lines.used(),n);
       }
       rig.mark(d,d.time,false,'cut');
       assert.equal(lines.used(),0);
       assert.deepEqual(d,record);
    }
    rig.testCoat(false);
 }
});

test('the two halves use the real die, the last hittable point and the frozen clock',()=>{
 for(const rig of [reel,reel.courtTest(true)])for(let i=0;i<3;i++){
    const d=rig.newDuel(i),{b,p}=d;
    b.state='stagger';b.age=.476;b.duration=2.64;
    b.z=p.z-d.card.radius-1.91;
    const twin=structuredClone(d);
    rig.stage(d,420,840);rig.arrive(null);
    for(const state of [d,twin])rig.orderDuel(state,'cut');
    let closed=false,held=false,split=false;
    for(let j=0;j<225;j++){
       rig.duelStep(d);rig.duelStep(twin);
       const wax=rig.mark(d),cue=rig.courtWaxMoment(d,d.time);
       assert.deepEqual(d,twin);
       if(!wax?.root.visible)continue;
       const eye=point(wax.root).project(rig.camera);
       const aim=rig.court.root.localToWorld(V(cue.x,cue.y,cue.z)).project(rig.camera);
       assert.ok(Math.hypot(eye.x-aim.x,eye.y-aim.y)<1e-6);
       assert.ok(rig.ink.lines.used()<=96);
       assert.equal(wax.bits.length,2);
       for(const {m,side} of wax.bits){
          const pos=m.geometry.attributes.position;
          assert.ok(m.position.x*side>0);
          for(let k=0;!closed&&k<pos.count;k++)assert.ok(pos.getX(k)*side>-.00001);
       }
       if(d.stop>0){
          const e=d.events.findLast(e=>e.type==='sealbreak');
          assert.equal(e.x,cue.x);assert.equal(e.z,cue.z);
          assert.equal(cue.split,0);held=true;
       }
       if(cue.split>.1)split=true;
       closed=true;
    }
    assert.equal(split,rig===reel);assert.ok(held);
    assert.ok(!rig.mark(d).root.visible);
    const proof=rig.courtWaxMoment(twin,twin.time);
    assert.equal(proof,undefined);
 }
});

test('a seal can close without a finisher, disappear on exit and reopen during a review',()=>{
 const q=reel,d=q.newDuel();
 Object.assign(d.b,{state:'stagger',age:.761,duration:2.447});
 q.stage(d,941,653);q.arrive(null);
 const v=q.mark(d),copy=structuredClone(d);
 assert.ok(v.root.visible);
 const m=v.root.matrixWorld.toArray();
 const ring=q.ink.lines.used();
 d.b.age=2.21;
 assert.ok(q.mark(d).root.visible&&q.ink.lines.used()<ring);
 q.mark(d,d.time,false);assert.ok(!v.root.visible);
 for(let j=0;j<42;j++)q.duelStep(d);
 assert.equal(q.courtWaxMoment(d,d.time),undefined);
 assert.ok(!q.mark(d).root.visible);
 assert.ok(q.mark(copy).root.visible);
 assert.deepEqual(m,v.root.matrixWorld.toArray());
});

test('Carmine opens both arms clear of Tuck and the stamp even for a last-instant cut',()=>{
 const q=reel,c=q.camera;
 const claws=q.guardians[1].arms.map(a=>a.arm);
 for(const [w,h] of screens)for(const left of [1.24,.01]){
    const d=q.newDuel(1),{p,b}=d;
    b.z=p.z-d.card.radius-.641;
    Object.assign(b,{state:'stagger',move:'pincer',duration:2.64,age:2.64-left});
    q.stage(d,w,h);
    q.orderDuel(d,'cut');
    for(let j=0;j<=118;j++){
       q.duelStep(d);q.arrive(null);
       const wax=q.mark(d);
       if(j<25)continue;
       const points=[point(q.fightingTuck.coat.j.head),point(wax.root)];
       for(const v of points){
          const ray=new q.THREE.Raycaster(c.position,v.clone().sub(c.position).normalize(),0,c.position.distanceTo(v));
          assert.equal(ray.intersectObjects(claws,true).length,0,`${w}x${h} ${left}s + ${j}`);
       }
    }
 }
});

test('the shoulder follows the hand, a new wrist cannot erase the last blow on the tail',()=>{
 const d=reel.newDuel(2);
 const add=(id,t,key)=>{
    d.events.push({id,type:'swing',text:key,t:t-.1});
    d.events.push({id:id+1,type:'hit',k:1,t,yaw:0});
 };
 add(1,.45,'first');
 const from=reel.courtRecoil(d,.522);
 assert.ok(from.side<-.32&&from.drop>0);
 d.events[1].id=7;
 assert.deepEqual(from.wave(0),reel.courtRecoil(d,.522).wave(0));
 const travel=reel.courtRecoil(d,.887).wave(.365);
 add(8,.815,'second');
 const q=reel.courtRecoil(d,.887);
 assert.ok(q.side>.32&&q.drop<0);
 assert.deepEqual(q.wave(.365),travel);
 assert.ok(q.wave(.365).side<-.32);
 assert.deepEqual(reel.courtRecoil(d,.522).wave(0),from.wave(0));
 d.events.push({id:10,type:'swing',text:'heavy',t:.821});
 assert.ok(reel.courtRecoil(d,.887).side>.32);
 d.events.push({id:11,type:'block',k:1,t:1.45,yaw:0});
 const guard=reel.courtRecoil(d,1.522);
 assert.ok(guard.k>0&&guard.k<.2);
 d.events[5].type='sealbreak';
 assert.ok(reel.courtRecoil(d,1.522).drop>1);
 assert.equal(reel.courtRecoil(d,2.47),null);
 assert.equal(reel.courtTest(true).courtRecoil(d,1.522),null);
});

test('wing joints, claws and vertebrae settle on their own timing in either direction of a review',t=>{
 const rig=reel;
 const cuts=['first','second','wheel','heavy','finish','gale','dive','wing'];
 let frames=0;
 for(let index=0;index<3;index++)for(const hand of cuts){
    const d=rig.newDuel(index);
    rig.stage(d,812,375);
    d.b.state='recover';d.b.move=['wing','stamp','tail'][index];
    const type=hand==='finish'?'sealbreak':'hit';
    const e={type,t:1.13,id:2,k:hand==='first'||hand==='second'?1:1.47,yaw:.22};
    if(hand==='dive'||hand==='wing'){
       e[hand]=1;
       e.stroke='heavy';
       d.events.push({id:1,t:.555,type:hand==='dive'?'soar':'rally',side:-1});
    }else d.events.push({id:1,t:.713,type:'swing',text:hand});
    d.events.push(e);
    const h=rig.guardians[index];
    const bones=index===0?[h.body,h.head,h.tail,...h.feathers.flatMap(f=>[f.arm,f.wing,f.foot])]:
       index===1?[h.body,h.bolt,...h.arms.flatMap(f=>[f.elbow,f.claw,f.thumb])]:
       [h.skull,h.mane,...h.whiskers.map(w=>w.whisker),...h.spine];
    const frozen=structuredClone(d);
    const frame=i=>{
       const time=e.t+i/120;
       const beat=rig.poseGuardian(d,time);
       if(!index)rig.vesperHunt(d,time,beat);
       rig.settleGuardian(d);
       h.root.updateWorldMatrix(true,true);
       const floor=h.root.matrixWorld.elements[13];
       assert.ok(rig.groundInk({},h.body,floor)>.03099,[hand,index,i]);
       const poses=bones.flatMap(o=>o.matrix.elements);
       assert.ok(poses.every(Number.isFinite));
       frames++;
       return poses;
    };
    const at=[];
    for(let i=-2;i<=118;i+=2)at.push([i,frame(i)]);
    for(const [i,m] of at.reverse())assert.deepEqual(frame(i),m);
    assert.deepEqual(d,frozen);
 }
 t.diagnostic(frames+' poses including the inked floor, with no retained motion');
});

test('the Silver Feather follows the same lens and seat, then stays out of the next real fight',()=>{
 const q=reel,a=q.fightingTuck;
 for(const classic of [false,true]){
    q.testCoat(classic);
    for(const [w,h] of screens){
       const d=win(q,0);
       d.dawn={side:-1,save:2,roll:2};
       q.journal.duels={};delete q.journal.wick;
       const journal=structuredClone(q.journal),pure=structuredClone(d);
       q.stage(d,w,h);
       q.receipt(q.giftCut-1e-6);
       const silver=q.prizeFolds[3],start=point(silver).project(q.camera);
       assert.ok(silver.visible);
       q.receipt(q.giftCut);
       const end=point(silver).project(q.camera);
       assert.ok(Math.hypot(start.x-end.x,start.y-end.y)<1e-6);
       q.receipt(.784);
       assert.ok(q.courtSealTarget(0).distanceTo(q.court.root.worldToLocal(point(silver)))<1e-6);
       assert.equal(a.pin,a.bound);
       q.receipt(.912);
       assert.equal(a.pin,a.silverPin);assert.ok(a.pin.mesh.visible);
       assert.ok(a.blade.enamel?.every(m=>!m.visible)??true);
       assert.deepEqual(d,pure);
       d.record.damage=1;
       const plain=q.receipt(.643);
       assert.ok(!silver.visible&&plain.visible&&plain!==silver);
       q.receipt(.931);
       assert.equal(a.pin,a.blue);
       assert.ok(!a.silverPin.mesh.visible);
       q.ready(q.newDuel(0));
       assert.ok(!a.pin.mesh.visible);
       assert.deepEqual(q.journal,journal);
    }
 }
 q.testCoat(false);
});
