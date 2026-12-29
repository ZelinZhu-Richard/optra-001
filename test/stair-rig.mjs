import {test} from 'node:test';
import assert from 'node:assert/strict';
import {kit,island as w,V,climb} from './stair-riglib.mjs';

const clearTrack=w.lineCourse.dots.filter((p,j)=>p.z<-43&&j%5===0);
const clear=(p,r)=>{
 assert.ok(p.y>w.groundAt(p.x,p.z)+r);
 assert.ok(!w.nearSurface(p.x,p.y,p.z,.86));
 for(const u of clearTrack)if(Math.abs(u.x-p.x)<16)
    assert.ok((u.x-p.x)**2+(u.y-p.y)**2+(u.z-p.z)**2>144);
};

test('A shoulders-wide frame holds the courier on both hairpins, jumps and rescues',()=>{
 for(const style of ['win','left','right','late']){
    const k=kit.courtTest(style==='right');
    let last,bridges=0,planted=0,flight=0;
    if(style==='left')k.journal.wick.fall.side=-1;
    const q=climb(k,style,style==='win'?1.83:.421,(k,q)=>{
       const {camera,P}=k,a=camera.position;
       const pivot=V(P.x,P.y+1.05,P.z);
       const p=pivot.clone().project(camera);
       assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.71&&p.z>0&&p.z<1);
       if(last)assert.ok(camera.quaternion.angleTo(last)<.093);
       last=camera.quaternion.clone();
       if(style==='right'){
          const r=Math.min(q.tick/w.stairMount,1);
          assert.ok(Math.abs(camera.fov-(48+13*r*r*(3-2*r)))<1e-8);
          assert.equal(k.CAM.cant,0);
       }
       clear(a,1.09);
       if(q.tick<151)return;
       k.stairPlay(true);
       const stage=k.stage(),b=stage.dragon,g=w.stairCrack(q);
       if(q.slip>63&&q.slip<145){
          assert.ok(stage.helper.mesh.visible);
          assert.equal(stage.helper.side,k.journal.wick.fall.side);
       }
       if(stage.shell.bins[3].mesh.geometry.instanceCount)bridges|=1<<q.next;
       for(const bin of stage.shell.bins){
          assert.ok(bin.mesh.geometry.instanceCount<=bin.n);
          if(style==='right')assert.equal(bin.mesh.material.uniforms.stamp.value,0);
       }
       if(q.slip||q.lift||q.tick<w.stairMount){
          assert.ok(!k.feet());flight++;
       }else{
          const stance=k.feet();
          assert.equal(stance.feet.length,2);
          assert.ok(Math.abs(stance.center-P.y)<.071);
          for(const f of stance.feet){
             if(f.planted)planted++;
             assert.ok(f.normal.y>=.607&&Math.abs(f.y-P.y)<.86);
          }
       }
       const cap=g&&w.stairFoot(w.stairAxis(g.b.at,q.tick/120),g.b.x,4.21);
       const toward=cap&&V(cap.x,cap.y,cap.z).sub(a);
       clear(b.skull.getWorldPosition(V()),4.7);
       assert.equal(b.spine.length,24);
       for(const link of b.spine){
          const v=link.getWorldPosition(V());
          clear(v,2.36);
          assert.ok(pivot.distanceTo(v)>3.1);
          if(g&&g.left>0&&g.left<18){
             const from=v.clone().sub(a);
             const reach=from.dot(toward)/toward.lengthSq();
             if(reach>0&&reach<1.03)assert.ok(from.addScaledVector(toward,-reach).length()>4.73);
          }
       }
       assert.ok(stage.lines.used()<891);
    },5);
    assert.equal(q.s,335);assert.ok(planted>96&&flight>40);
    if(style==='left'||style==='right'){
       assert.equal(q.falls,12);assert.equal(bridges,63);
    }else if(style==='win')assert.equal(q.gold,63);
 }
});

test('The antlers, bell and every moving section of the neck clear the island and the pilot',()=>{
 const k=kit.courtTest(false);
 const cache=new Map(),p=V();
 function points(mesh){
    if(!cache.has(mesh)){
       const pos=mesh.geometry.attributes.position,unique=new Map();
       for(let i=0;i<pos.count;i++){
          const a=V().fromBufferAttribute(pos,i);
          unique.set(a.toArray().join('/'),a);
       }
       cache.set(mesh,[...unique.values()]);
    }
    return cache.get(mesh);
 }
 let count=0;
 function watch(obj){
    if(!obj.isMesh)return;
    const a=k.P;
    for(const v of points(obj)){
       p.copy(v).applyMatrix4(obj.matrixWorld);
       const d=p.y-w.groundAt(p.x,p.z);
       assert.ok(d>.296);
       if(d<1.29)assert.ok(!w.nearSurface(p.x,p.y,p.z,.075));
       if(Math.abs(p.x-a.x)<8&&Math.abs(p.z-a.z)<8){
          const rise=Math.max(0,Math.abs(p.y-a.y-.91)-.91);
          assert.ok(Math.hypot(p.x-a.x,p.z-a.z,rise)>.8);
       }
       count++;
    }
 }
 for(const style of ['win','left','right'])climb(k,style,.53,(k,q)=>{
    if(q.tick<130||style!=='win'&&q.s<276)return;
    k.stairPlay(true);
    const b=k.stage().dragon;
    b.skull.traverse(watch);b.spine.forEach(watch);
 },11);
 assert.ok(count>1e6);
});

test('Prompts follow the catch window on keyboard, touch and gamepad, with the classic coat',()=>{
 const k=kit.courtTest(false);
 k.testCoat(true);
 let jump=0,cut=0,gold=0;
 const q=climb(k,'win',.81,(k,q)=>{
    const h=k.stairHint(q,false,false),pad=k.stairHint(q,true,false),tap=k.stairHint(q,false,true);
    assert.equal(h.mode,pad.mode);assert.equal(h.mode,tap.mode);
    if(h.mode==='jump'){
       assert.ok(w.stairSpringAt(q));jump|=1<<q.next;
       assert.match(h.text,/Space/);assert.match(pad.text,/^A /);assert.equal(tap.text,'Jump');
    }
    if(h.mode==='cut'){
       assert.equal(w.stairWindow(q),1);cut|=1<<q.next;
       assert.match(h.text,/^E /);assert.match(pad.text,/^Y /);assert.equal(tap.text,'Catch the light');
    }
    if(h.mode==='gold'){assert.equal(w.stairWindow(q),2);gold|=1<<q.next;}
    if(q.tick%19)return;
    k.stairPlay(true);assert.equal(k.feet(),null);
    assert.ok(k.TK.root.matrixWorld.elements.every(Number.isFinite));
 },1);
 assert.deepEqual([jump,cut,gold,q.lit],[63,63,63,63]);
});

test('Footsteps, catches and the maker’s tune do not double on pauses, rewinds or loads',()=>{
 const k=kit.courtTest(false),heard=k.heard;
 const q=w.stairNew(w.stairTail);
 for(const stage of ['rise','jump','land','silver','fall','back'])k.stairSound(stage,q);
 assert.equal(heard.filter(p=>p[0]==='voice').length,2);
 heard.length=0;k.stairScore(q);
 Object.assign(q,{tick:466,run:48,speed:8.21,lit:63});
 k.stairScore(q);k.stairScore(q);
 assert.equal(heard.length,0);
 q.run=51;q.tick+=6;k.stairScore(q);
 assert.ok(heard.some(p=>p[0]==='voice'));
 assert.ok(heard.some(p=>p[0]==='noise'));
 heard.length=0;
 q.run=0;q.tick=12;k.stairScore(q);k.stairScore({...q,tick:21,run:78});
 assert.equal(heard.length,0);
 k.stairSound('crest',q);assert.deepEqual(heard[0],['quiet']);
});

test('Leaving a moving spine releases the blade, scales, helpers and lamp markers',()=>{
 for(const [event,calm] of [['glide',false],['crest',false],['glide',true]]){
    const k=kit.courtTest(calm);
    let done=0;
    climb(k,event==='crest'?'win':'left',1.44,(k,q)=>{
       if(done||!(event==='glide'?q.slip===103:q.s>334.93))return;
       k.stairPlay(true);
       const view=k.stage();
       k.onStair(event,q);k.trip.stair=null;k.elapse(.12);k.stairPlay(true);
       assert.equal(view.root.visible,!calm);
       assert.equal(k.featherGear.blade.glow.material.opacity,.38);
       if(!calm){
          assert.ok(view.lamps.every(m=>!m.visible));
          if(view.helper)assert.ok(!view.helper.mesh.visible);
       }
       k.elapse(2.271);k.stairPlay(true);
       assert.ok(!view.root.visible&&!view.exit);
       done++;
    },1);
    assert.equal(done,1);
 }
});

test('An answered letter needs a completed climb and leaves the original watch alone otherwise',()=>{
 const k=kit.courtTest(false);
 const completed={runs:1,lit:0,gold:0,best:0,clean:0};
 const v={root:new kit.THREE.Group(),lines:{line(){},star(){}},shine:{dot(){}}};
 const f=k.summitLens(10,k.P,k.LAMP,1,1.42);
 assert.equal(k.summitReturn({wick:{north:{lit:63}}}),null);
 assert.equal(k.summitReturn({wick:{stair:{runs:0}}}),null);
 assert.equal(k.summitReturn({wick:{stair:completed}}),completed);
 k.summitClapper(v,10,f,1,null);assert.ok(!v.reply);
 k.summitClapper(v,7,f,1,completed);assert.ok(!v.reply);
 k.summitClapper(v,10,f,1,completed);assert.ok(v.reply.root.visible);
 k.summitClapper(v,10,f,1,null);assert.ok(!v.reply.root.visible);
 for(const calm of [true,false]){
    const [a,b]=k.summitPromise(calm);
    assert.ok(a[0]>8.9&&a[1]<b[0]&&b[1]<k.summitLast);
    assert.match(b[2],/left one on for me/);
 }
});

test('Both bells stay in shot on tablet, phone and wide screens while the lights arrive',()=>{
 const k=kit.courtTest(false),camera=k.camera;
 let count=0,stars=0;
 const check=(...coords)=>{
    assert.ok(coords.every(Number.isFinite));count++;
 };
 const v={root:new kit.THREE.Group(),lines:{line:check,star(...a){stars++;check(...a);}},shine:{dot:check}};
 const book={runs:1,lit:63,gold:42,clean:1,best:6};
 for(const aspect of [.4,.465,.72,1.76,2.32])for(const d of [-1,1]){
    for(let j=0;j<103;j++){
       const t=9.84+j/24;
       const f=k.summitLens(t,{x:d*3,z:-44},k.LAMP,d,aspect);
       camera.aspect=aspect;camera.fov=f.fov;camera.updateProjectionMatrix();
       camera.position.copy(f.eye);camera.lookAt(V().copy(f.look));camera.updateMatrixWorld(true);
       k.summitClapper(v,t,f,d,book);
       const b=v.reply,p=b.bell.localToWorld(V(0,-1.53,0)).project(camera);
       const a=b.skull.localToWorld(V(0,0,-1.63)).project(camera);
       for(const point of [p,a]){
          assert.ok(Math.abs(point.x)<.967&&Math.abs(point.y)<.81&&point.z<1,
            JSON.stringify({t,d,aspect,point}));
       }
       assert.equal(Math.sign(a.x),d);
    }
 }
 assert.ok(count>36000&&stars>1200);
});

test('Only lights recovered on the spine return to the antler, in their original order',()=>{
 const k=kit.courtTest(false);
 for(const hz of [18,30,60,144]){
    for(const mask of [0,1,42,63]){
       k.heard.length=0;
       for(let j=0;j<hz*k.summitLast;j++)k.stairChime(j/hz,(j+1)/hz,-1,{lit:mask,gold:mask&18});
       const notes=k.heard.filter(o=>o[0]==='voice');
       assert.deepEqual(notes.map(p=>p[2]),[...[4,5,8,7,9,11].filter((n,i)=>mask&1<<i),0,10]);
       for(const p of notes.slice(0,-2))assert.ok(p[6]<0);
    }
 }
});
