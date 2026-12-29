import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const w=boot('2026-12-29');
const {sparkNew,sparkStep,sparkMarks,sparkLand,sparkStrike,sparkAward,sparkWindow,sparkPlace,sparkTarget,STEP}=w;
const viewCode=['00_util','74_first_light'].map(file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n');
const {THREE}=rigBoot();
const camera=new THREE.PerspectiveCamera(58,1,.15,1400);
const frame=new Function('w','THREE','camera',`
 const {sparkBasis,sparkPoint,sparkParting,sparkLand,sparkHeight,sparkSplice,sparkMarks,sparkLean}=w,CALM=false;
 const E3=new THREE.Euler(),Q4=new THREE.Quaternion();
 function setInst(m,j,x,y,z,r,k){
    m.setMatrixAt(j,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),r,new THREE.Vector3(k,k,k)));
 }
 ${viewCode}
 return {place:sparkCamera,reverse:sparkClose,correction:sparkCorrection,steer:sparkSteer,convoy:sparkConvoy};`)(w,THREE,camera);

function pilot(side,beat=true){
 return q=>{
    const i=q.next,aim=(sparkMarks[i]?.[1]||0)*(i===1?side:1);
    const steer=Math.max(-1,Math.min(1,(aim-q.x)*.81));
    const tap=!q.open&&q.t>1.2||beat&&q.t>20&&q.t<20.08||sparkWindow(q)===2;
    return {steer,tap};
 };
}
function fly(aim=()=>({}),watch=()=>{}){
 const q=sparkNew(),events=[];
 while(!q.ended&&q.tick<6000){
    sparkStep(q,aim(q),(id,grade)=>events.push({id,grade,at:q.tick}));
    watch(q);
 }
 assert.equal(q.ended,true);
 assert.ok(q.tick*STEP>35&&q.tick*STEP<49);
 return {q,events};
}
test('an early unfold is buffered, the last spark waits for the player and an idle flight still lands',()=>{
 const {q,events}=fly();
 assert.deepEqual([q.open,q.manual,q.save,q.beats],[true,false,-1,0]);
 assert.equal(q.caught,1);assert.equal(q.perfect,0);
 assert.deepEqual(events.filter(e=>['fall','unfold','perch','assist','home'].includes(e.id)).map(e=>e.id),
   ['fall','unfold','assist','perch','home']);
 const early=fly(q=>({tap:q.tick===4})).q;
 assert.equal(early.manual,true);assert.ok(early.opened<.45);
 assert.equal(early.beats,0);assert.equal(early.save,-1);
 assert.equal(early.perfect,1,'the same line can be flown manually');
});
test('both flocks can be flown perfectly and the high star rewards a well-timed beat',()=>{
 for(const side of [-1,1]){
    const {q,events}=fly(pilot(side));
    assert.equal(q.side,side);assert.equal(q.perfect,6);
    assert.equal(q.beats,1);assert.equal(q.best,6);
    assert.deepEqual(q.marks,[2,2,2,2,2,2]);
    assert.equal(q.save,2);assert.equal(sparkAward(q),'A perfect dawn');
    assert.equal(events.filter(e=>e.id==='rescue').length,1);
    const plain=fly(pilot(side,false)).q;
    assert.equal(plain.caught,6);
    assert.deepEqual(plain.marks,[2,2,2,2,1,2]);
    assert.equal(sparkAward(plain),'Keeper of the light');
 }
});
test('the first visible rescue prompt accepts a press and the silver edge rewards a later press',()=>{
 // Sample either side directly, then press at the next live tick.
 assert.equal(sparkWindow({t:sparkStrike-.221}),1);
 assert.equal(sparkWindow({t:sparkStrike-.219}),2);
 for(const [delta,save] of [[-1.97,1],[-1.1,1],[-.23,1],[-.21,2],[.089,2],[.14,1],[.23,-1]]){
    let spent=false,pause=0;
    const {q,events}=fly(q=>{
       const tap=!spent&&q.t>=sparkStrike+delta;
       if(tap)spent=true;
       return {tap};
    },q=>{if(q.hold>0)pause++;});
    assert.equal(q.save,save,'offset '+delta);
    assert.equal(events.filter(e=>e.id==='rescue'||e.id==='assist').length,1);
    if(save>0)assert.ok(pause*STEP>.09&&pause*STEP<.16);
 }
});
test('the flight clock is independent of the island and frame batches, including a dropped frame',()=>{
 const before=JSON.stringify([w.P,w.journal,w.STAT,w.trip,w.clock]);
 const input=pilot(1),acts=[];
 const normal=fly(q=>{const a=input(q);acts.push(a);return a;});
 const q=sparkNew(),events=[];let i=0,remaining=0;
 while(!q.ended&&i<5000){
    remaining+=[.1,1/60,1/48,1/144,1/24][i++%5];
    while(remaining>=STEP&&!q.ended){
       sparkStep(q,acts[q.tick],(id,grade)=>events.push({id,grade,at:q.tick}));remaining-=STEP;
    }
 }
 assert.deepEqual({q,events},normal);
 assert.equal(before,JSON.stringify([w.P,w.journal,w.STAT,w.trip,w.clock]));
});
test('even full deflection, dive or repeated lifts clear the real terrain on both routes',()=>{
 for(const steer of [-1,1])for(const dive of [-1,0,1])for(const beat of [false,true]){
    const {q}=fly(q=>({steer,dive,tap:beat&&q.tick%24===0}),q=>{
       if(q.t<=0||q.t>=sparkLand)return;
       const p=sparkPlace(q),sea=Math.max(0,w.groundAt(p.x,p.z));
       assert.ok(p.y>sea-.001,'terrain '+q.t);
       if(q.t<33)assert.ok(p.y-sea>3.6,'safe in the turn at '+q.t);
    });
    assert.equal(q.side,steer);
 }
 const p=sparkPlace({...sparkNew(),t:sparkLand});
 assert.equal(p.x,0);assert.equal(p.z,w.P.z);assert.equal(p.y,w.P.y);
});
test('the tracking camera clears both branches and keeps the early stars above the folded canopy',()=>{
 const project=p=>new THREE.Vector3(p.x,p.y,p.z).project(camera);
 for(const side of [-1,1])for(const ratio of [16/9,688/600,390/844]){
    const clear=sparkMarks.map(()=>0);
    let last=null,previous=false;
    camera.aspect=ratio;
    fly(pilot(side),q=>{
       if(q.t<.018||q.t>=sparkLand)return;
       const p=sparkPlace(q);
       frame.place(q,p);
       const c=camera.position;
       assert.ok(c.y>Math.max(0,w.groundAt(c.x,c.z))+.5,'camera above horizon '+q.t);
       const reverse=!!frame.reverse(q),cut=reverse!==previous;
       previous=reverse;
       if(!q.open)return;
       if(last&&!cut)assert.ok(last.angleTo(camera.quaternion)<.05,'no single frame snap in the turn '+q.t);
       last=camera.quaternion.clone();
       const body=project({...p,y:p.y+1.3});
       assert.ok(Math.abs(body.x)<.84&&Math.abs(body.y)<.92&&Math.abs(body.z)<1,'on screen '+q.t);
       const i=q.next;if(i>=6)return;
       const secs=sparkMarks[i][0]-q.t;
       if(secs>3.1||secs<.24||i===1&&q.t<5.53)return;
       const roof=project({...p,y:p.y+2.82}),target=project(sparkTarget(i,side));
       if(Math.max(Math.abs(target.x),Math.abs(target.y))<.9&&
         (Math.abs(target.x)*ratio>.3||target.y-roof.y>.06))clear[i]+=STEP;
    });
    for(const [i,n] of clear.entries())assert.ok(n>=1.52,'star '+i+' at '+ratio+' visible for '+n);
 }
});

const bonds=rigBoot({
 source:['74_storm_ink','74_wick_comet','74_first_bonds'].map(file=>
    fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n')+
    '\nconst camera=new THREE.PerspectiveCamera(58,1,.15,1400),guardiansHome=[];',
 exports:['camera','guardiansHome','sparkBind','sparkDragged','sparkBonds']
});
test('Vesper returns to her exact guardian post from both branches, even after an assisted catch',()=>{
 const hawk={root:new THREE.Group()};
 const post=w.guardiansHome[0];
 bonds.guardiansHome.push(post);
 for(const side of [-1,1])for(const ratio of [16/9,688/600,390/844])for(const assist of [true,false]){
    let last,frames=0;
    camera.aspect=ratio;
    const controls=pilot(side);
    fly(q=>{
       const input=controls(q);
       if(assist&&q.t>24)input.tap=false;
       return input;
    },q=>{
       if(q.saveAge<2.184||q.t>=33.653)return;
       const p=sparkPlace(q);
       frame.place(q,p);bonds.camera.copy(camera);
       bonds.sparkDragged(q,hawk,p);
       const b=hawk.root.position;
       if(last)assert.ok(b.distanceTo(last)<1.365,'flight is continuous');
       assert.ok(b.y>w.groundAt(b.x,b.z)+.251);
       frames++;last=b.clone();
    });
    assert(frames>=350);
    assert(last.distanceTo(new THREE.Vector3(post.x,post.y+3.39,post.z))<.21);
 }
});
test('the ink wraps moving wing joints and clears on release without accumulating on a rematch',()=>{
 const feathers=[-1,1].map(d=>({wing:new THREE.Group(),d}));
 const hawk={feathers};bonds.camera.position.set(0,2,8);
 for(let fight=0;fight<3;fight++){
    for(let j=0;j<=80;j++){
       const u=j/80;
       const before=feathers.map(({wing,d})=>{
          wing.rotation.set(.51*u,.28*d,1.42*Math.sin(6.28*u)*d);
          wing.updateMatrixWorld(true);return wing.matrix.clone();
       });
       bonds.sparkBind(hawk,9*u,1,u,fight>0);
       for(const [i,{wing}] of feathers.entries()){
          assert.equal(wing.children.length,2);assert(wing.matrix.equals(before[i]));
          const {lines}=bonds.sparkBonds.get(wing);
          if(!j)assert(lines.used()>60&&lines.mesh.visible);
          assert(lines.used()<366);
          for(const m of wing.children){
             if(j===80)assert(!m.visible);
             for(const attr of Object.values(m.geometry.attributes))assert(attr.array.every(Number.isFinite));
          }
       }
    }
 }
});

test('the first press stays in the same shot through the safety unfold, including early taps and hard turns',()=>{
 const body=new THREE.Vector3();
 for(const ratio of [21/9,16/9,1,390/844,320/812])for(const at of [-1,1.17,2.47,9]){
    const q=sparkNew();
    camera.aspect=ratio;
    let last,eye,fov;
    while(q.t<5.3){
       sparkStep(q,{tap:q.t>=at&&!q.open,steer:q.t>1?1:-1,dive:q.t<.95?1:-1});
       if(q.t<=0)continue;
       const p=sparkPlace(q);
       frame.place(q,p);
       if(last){
          assert.ok(last.angleTo(camera.quaternion)<.05,'lens angle at '+q.t);
          assert.ok(eye.distanceTo(camera.position)<.7,'boom position at '+q.t);
          assert.ok(Math.abs(fov-camera.fov)<.81,'field of view at '+q.t);
       }
       body.set(p.x,p.y+1.21,p.z).project(camera);
       assert.ok(Math.abs(body.x)<.87&&Math.abs(body.y)<.92&&Math.abs(body.z)<1,'courier at '+q.t);
       last=camera.quaternion.clone();eye=camera.position.clone();fov=camera.fov;
    }
 }
});
test('the glove opens the real paper with no split seams and hands it back unchanged',()=>{
 const canopy=fs.readFileSync(new URL('../src/59_canopy.js',import.meta.url),'utf8');
 const TK={j:{eR:new THREE.Group()}};
 const {makeCanopy,leafTable,resetCanopy,pressLeaf,sparkUnseal}=new Function('THREE','TK',
    canopy+'\n'+viewCode+'\nreturn {makeCanopy,leafTable,resetCanopy,pressLeaf,sparkUnseal};')(THREE,TK);
 const sheet=makeCanopy(),g=new THREE.PlaneGeometry(3.3,2.35,12,8).rotateX(-Math.PI/2).toNonIndexed();
 const verts=g.attributes.position.array,L={table:leafTable(verts),grp:new THREE.Group()};
 TK.j.eR.position.set(42.53,153.1,82.71);TK.j.eR.rotation.set(.17,-.1,.78);
 L.grp.position.set(42,153.42,82);L.grp.rotation.set(.32,2,.21);
 resetCanopy(sheet);pressLeaf(sheet,L.table,verts,1,.146,0);
 const original=verts.slice(),before=sheet.q.slice();
 const glove=L.grp.worldToLocal(TK.j.eR.localToWorld(new THREE.Vector3(0,-.286,0)));
 for(let j=0;j<=78;j++){
    verts.set(original);sparkUnseal(j/120,L,verts);
    const seams=new Map();
    for(let k=0;k<L.table.length;k++){
       const pt=new THREE.Vector3().fromArray(verts,k*3);
       assert.ok(Number.isFinite(pt.length()));
       if(!j)assert.ok(pt.distanceTo(glove)<.44);
       if(seams.has(L.table[k]))assert.ok(seams.get(L.table[k]).equals(pt));
       seams.set(L.table[k],pt);
    }
    assert.equal(seams.size,117);
 }
 assert.deepEqual(verts,original);
 assert.deepEqual(sheet.q,before);
});

test('the heralds predict a released stick and the pilot can still change lanes',()=>{
 for(const side of [-1,1]){
    const q=sparkNew();
    while(q.t<5.87)sparkStep(q,{});
    assert.equal(w.sparkLean(q),0);
    while(q.t<8.44){
       sparkStep(q,{steer:q.t<6.69?side:-side});
       const hint=w.sparkLean(q);
       if(!hint)continue;
       const coast={...q,marks:[...q.marks]};
       while(!coast.side)sparkStep(coast,{});
       assert.equal(hint,coast.side,'prediction at '+q.t);
    }
    assert.equal(q.side,-side);
 }
});
test('throughout the silver cue a level beat can take the high star cleanly',()=>{
 for(const side of [-1,1]){
    const p=pilot(side,false),q=sparkNew(),events=[];
    while(q.t<w.sparkLiftStart)sparkStep(q,p(q),e=>events.push(e));
    assert.equal(events.filter(e=>e==='up').length,1);
    let count=0;
    while(q.t<w.sparkLiftEnd){
       const trial={...q,marks:[...q.marks]};
       sparkStep(trial,{...p(q),tap:true});
       while(trial.next!==5)sparkStep(trial,p(trial));
       assert.equal(trial.marks[4],2,'silver at '+q.t);
       count++;
       sparkStep(q,p(q));
    }
    assert.ok(count>=75);
 }
});

test('Tuck is already in the play camera on every frame that accepts an early match',()=>{
 const source=fs.readFileSync(new URL('../src/68_afterflight.js',import.meta.url),'utf8');
 const utils=fs.readFileSync(new URL('../src/00_util.js',import.meta.url),'utf8');
 const orbit=new Function(utils+'\n'+source+'\nreturn dispatchOrbit;')();
 const p=new THREE.Vector3(0,2.67,187);
 for(const aspect of [16/9,688/600,390/844]){
    const c=new THREE.PerspectiveCamera(58,aspect,.15,1400);
    c.position.set(0,4.5,193.61);c.lookAt(0,4,187);
    const shot={home:c.position.clone(),back:c.quaternion.clone()};
    let last;
    for(let i=0;i<417;i++){
       const t=sparkLand+i/120;
       orbit(w.sparkBeachLens(t),shot,c,p);
       if(last)assert.ok(last.angleTo(c.quaternion)<.041,'no hard cut at '+t);
       last=c.quaternion.clone();
       if(t<w.sparkLight)continue;
       assert(c.position.distanceTo(shot.home)<1e-6);
       assert(c.quaternion.angleTo(shot.back)<1e-6);
       assert.equal(c.fov,58);
    }
 }
});

test('a wind fold points toward the star in the picture, even on the two hairpins',()=>{
 const a={folds:[new THREE.Group(),new THREE.Group()]};
 const vec=p=>new THREE.Vector3(p.x,p.y,p.z);
 for(const aspect of [.408,.5,1,1.78]){
    camera.aspect=aspect;
    for(const side of [-1,1]){
       const signals=[0,0,0,0,0,0];
       for(const x of [-10,-6,0,6,10])for(let i=2;i<6;i++){
          const last=sparkMarks[i-1][0],at=sparkMarks[i][0],target=sparkTarget(i,side);
          for(let t=last;t<at;t+=.039){
             const q={...sparkNew(),x,side,t,last,next:i,open:true,opened:2};
             const p=sparkPlace(q);
             frame.place(q,p);
             frame.steer(q,a,p);
             const urge=frame.correction(q);
             if(!urge){assert.ok(a.folds.every(m=>!m.visible));continue;}
             for(const m of a.folds){
                const tip=m.localToWorld(new THREE.Vector3(.643,0,0)).project(camera);
                assert.ok(m.visible&&tip.x*urge>0&&Math.abs(tip.x)<.99&&Math.abs(tip.y)<.94);
             }
             if(Math.abs(urge)<.4)continue;
             signals[i]++;
             const goal=vec(target).project(camera);
             assert.ok(goal.x*urge>0,'turn '+side+' at '+t+' x '+x+' projected '+goal.x);
          }
       }
       assert.ok(signals.slice(2).every(n=>n>95));
    }
 }
 for(const x of [-10,0,10])assert.equal(frame.correction({...sparkNew(),t:7,x,open:true,opened:1,next:1}),0);
});
test('the Sun Fleet stays airborne and frames the two stars in the first bank',()=>{
 const a={sails:new THREE.InstancedMesh(new THREE.BufferGeometry(),undefined,14),herald:{mesh:{}},rays:[]};
 const m=new THREE.Matrix4(),p=new THREE.Vector3(),goal=new THREE.Vector3();
 camera.aspect=16/9;
 for(let t=9.75;t<22.36;t+=.04){
    const i=t<12.9?2:t<16.7?3:4;
    const q={...sparkNew(),t,side:1,next:i,open:true,opened:1};
    frame.place(q,sparkPlace(q));frame.convoy(q,a);
    assert.equal(a.sails.count,13);
    goal.copy(sparkTarget(i,1)).applyMatrix4(camera.matrixWorldInverse);
    for(let k=0;k<a.sails.count;k++){
       a.sails.getMatrixAt(k,m);
       p.setFromMatrixPosition(m);
       assert.ok(p.y>Math.max(0,w.groundAt(p.x,p.z))+3.5,'boat '+k+' at '+t);
       if(i===4||sparkMarks[i][0]-t<.78)continue;
       m.premultiply(camera.matrixWorldInverse);
       for(const h of [0,3,6,9]){
          p.set(0,h,-1).applyMatrix4(m);
          if(p.z>0)continue;
          const d=goal.z/p.z;
          const dist=Math.hypot(p.x*d-goal.x,p.y*d-goal.y);
          assert.ok(dist>4.68,'mast '+k+' at '+t+' separated by '+dist);
       }
    }
 }
});
