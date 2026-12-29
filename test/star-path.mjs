import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {Bot} from './bot.mjs';
import {duelKit} from './duel-riglib.mjs';
import {starBridge} from './star-route.mjs';

const day='2026-12-29';
const world=new Bot(day).W;
const at=world.currents.find(c=>c.unlock==='parcel').site;
const door=world.MAIL.find(m=>m.id==='parcel');
const s=key=>readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');

test('the Dog-Ear pin bends around a solid jamb and releases the bend as soon as the gap is clear',()=>{
 const w=world,a=w.DOGEAR,s=Math.sin(a.yaw),c=Math.cos(a.yaw);
 const p=(x,z)=>({x:a.x+x*c+z*s,z:a.z-x*s+z*c});
 for(const side of [-1,1]){
    const foot=p(7.06*side,6),free=p(7.06*side,-7);
    assert.equal(w.starArchBend(foot,free),true);
    assert.equal(w.starArchBend(free,foot),true);
    assert.equal(w.starArchBend(p(.31,.31),free),false);
    assert.equal(w.starArchBend(p(4.05*side,4),p(4.99*side,-1)),false);
    assert.equal(w.starArchBend(p(8.6,4),p(-13,5)),false);
    assert.equal(w.starArchBend(foot,foot),false);
 }
});

test('a trip to the third kite retires its post pin on boarding and leaves other pins alone',()=>{
 const b=new Bot(day),{W:w,IN:h}=b;
 starBridge(b);
 const record=w.packJourney(w.snapshot());
 for(const focus of ['court0','parcel','court2','none','lamp']){
    assert.ok(w.loadRecord(w.unpackJourney(record)));
    w.trip.focus=focus;
    assert.ok(w.starCatch());
    h.grab=1;b.tick();
    assert.ok(w.trip.star);
    assert.equal(w.trip.focus,focus==='court0'?'lamp':focus);
 }
});

const kit=duelKit([
 s('73_guardians'),s('74_storm_ink'),s('74_wick_comet'),
 s('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 s('17_post').match(/const horiz=.*\nconst distanceTo=.*/)[0],
 s('74_duel_gift').match(/function giftFold\([\s\S]*?\n\}/)[0],
 s('74_star_lanterns'),s('54_star_path'),s('74_star_warden'),s('74_star_home'),
 s('74_star_thread'),s('71_star_flight'),
 `const guardiansHome=${JSON.stringify(world.guardiansHome)},DOGEAR=${JSON.stringify(world.DOGEAR)};
  const lanternLaunch=${JSON.stringify(at)},place=${JSON.stringify(door)};
  const exchangeLength=1.67,quillImpact=.288,trip={},P={},CAM={},STAT={found:[]};
  const ROPES=[],duelPosts=[{}, {p:guardiansHome[1],base:{visible:true},top:{visible:true}}];
  const notes=[],paperVoice=(...p)=>notes.push(p);
  const mailFor=()=>place,starAtArch=()=>true,canUseGifts=()=>true,canSnip=()=>true,wantsAim=()=>false;
  const hasGift=id=>!!journal.duels[id];
  let mode='play',groundAt,clock=0,filmT=0,waking=null,delivered=false;
  function completed(){return delivered;}
  function terrain(f){groundAt=f;}
  function run(t,done=false){
     mode='play';clock=t;waking=null;delivered=done;
     duelPosts[1].top.visible=true;starWardDraw(true);
     return duelPosts[1].warden;
  }
  function shot(t){
     mode='delivery';waking=place;filmT=t+exchangeLength;
     starWardDraw(false);
     return duelPosts[1].warden;
  }`
].join('\n'),['P','CAM','trip','STAT','ROPES','duelPosts','shot','run','starReframe','starWardLens','terrain',
 'starCrown','starHomeSound','starRiseLens','starLook','notes','starWickSpot']);
const makeKit=calm=>{
 const k=kit.courtTest(calm);
 k.terrain(world.groundAt);
 k.journal.wick={coast:{flights:1,lit:15,gold:15,best:4}};
 const p=world.guardiansHome[1];
 Object.assign(k.P,{x:p.x,y:p.y,z:p.z-1.96,state:'ground',speed:0});
 const r=world.ROPES[0];
 k.ROPES.push({x:r.x,y:r.y,z:r.z,cut:0,t:{x:r.t.x,y:r.t.y,z:r.t.z}});
 k.camera.position.set(p.x,p.y+3.4,p.z-8);
 k.camera.lookAt(p.x,p.y+1.45,p.z);
 return k;
};
const near=(a,b,e=1e-5)=>assert.ok(Math.abs(a-b)<=e,a+' ≠ '+b);

test('a single grounded Carmine shrinks, scuttles ahead and clears the old seal from the camera',()=>{
 const k=makeKit(false),v=k.run(0);
 const post=k.duelPosts[1],body=v.crab.root;
 assert.ok(v.root.visible&&body.visible);
 const before=body.scale.x;
 assert.ok(before>.45&&!post.top.visible);
 const at=body.position.clone();
 k.journal.duels.seal={wins:1};
 k.run(.01);assert.ok(body.scale.x>.6);
 for(let i=1;i<=142;i++){
    const p=k.P,t=i/60;
    const prior=body.position.clone();
    p.speed=4.17;p.z+=.0627;p.x-=.0174;p.y=world.groundAt(p.x,p.z);
    const point=JSON.stringify(p);
    assert.equal(k.run(.01+t),v);
    assert.equal(post.top.visible,false);
    assert.equal(point,JSON.stringify(p));
    near(world.groundAt(body.position.x,body.position.z),body.position.y);
    assert.ok(body.position.distanceTo(prior)<.34);
    if(i<32)assert.ok(k.starWardLens(new kit.THREE.Vector4()));
 }
 assert.ok(body.position.distanceTo(at)>4);
 near(body.scale.x,.202);
 assert.equal(v.lamps.length,4);
 const used=k.scene.children.length;
 for(let j=0;j<13;j++)assert.equal(k.run(3+j),v);
 assert.equal(k.scene.children.length,used);
});

test('the fifth point is Carmine’s real seal, above the new current at every screen size',()=>{
 const k=makeKit(false);
 for(const ratio of [.365,.461,.715,1,1.53,1.7778,2.164]){
    k.camera.aspect=ratio;
    const book=k.journal.wick.coast;
    const v=k.shot(-.36);
    assert.ok(!v.seal.visible&&!v.crab.root.visible);
    for(const t of [1.913,2.143,2.451,2.762]){
       k.starRiseLens(t,.016,book);k.camera.updateMatrixWorld();
       k.shot(t);
       const points=[v.seal,...[1,3,2,0].map(i=>v.lamps[i].root)];
       for(let j=0;j<5;j++){
          const r=points[j];
          assert.ok(r.visible);
          near(k.starCrown(j).distanceTo(r.position),0);
          const projected=r.position.clone().project(k.camera);
          assert.ok(Math.abs(projected.x)<.842&&Math.abs(projected.y)<.798&&projected.z<1,
             JSON.stringify([ratio,t,j,projected]));
       }
    }
    k.run(1,true);assert.equal(v.seal.visible,false);
 }
});

test('each surviving lamp has one glass answer and one place at the handoff, even after switching books',()=>{
 const k=makeKit(false);
 k.run(0);
 let count;
 for(let mask=15;mask>=0;mask--){
    const book=k.journal.wick.coast={flights:1,lit:mask,gold:mask&10};
    const before=JSON.stringify(k.journal);
    k.notes.length=0;
    for(let i=0;i<244;i++)k.starHomeSound(book,(i-1)/66,i/66);
    const replies=k.notes.filter(n=>n[0]===1&&n[1]!==13).map(n=>n[1]);
    assert.deepEqual(replies,[6,8,9,10].filter((_,i)=>mask&1<<i));
    assert.equal(k.notes.some(n=>n[0]===1&&n[1]===13),mask===15);
    for(const t of [-1.67,-1,-.07,.06,1,1.99,2.373,3.03,3.713]){
       const v=k.shot(t);
       assert.equal(v.root.visible,!!mask);
       if(!mask)continue;
       for(const [j,l] of v.lamps.entries()){
          assert.equal(l.root.visible,!!(mask&1<<j));
          if(l.root.visible)assert.ok(Number.isFinite(l.root.position.length()));
       }
       assert.equal(v.seal.visible,t>=0);
       if(!count)count=v.root.children.length;
       assert.equal(v.root.children.length,count);
    }
    assert.equal(JSON.stringify(k.journal),before);
 }
});

test('the thread breaks at impact, follows the real parcel and settles without touching the simulation',()=>{
 for(const calm of [false,true]){
    const k=makeKit(calm),r=k.ROPES[0];
    k.journal.duels.seal={wins:1};
    Object.assign(k.P,{x:133.42,z:71.237,y:13.741});
    const v=k.run(3.9);
    assert.ok(!v.snip);
    const to={x:r.t.x,y:r.t.y+.64,z:r.t.z};
    k.trip.cut={x:k.P.x,y:k.P.y,z:k.P.z,to,age:.25};
    k.run(4);assert.ok(!v.snip);
    r.cut=1;k.trip.cut.age=.297;
    k.run(4.047);
    if(calm)assert.ok(!v.snip);
    else{
       near(v.snip.at,4.038);
       assert.equal(v.snip.cut,k.trip.cut);
    }
    k.trip.cut=null;
    for(let j=1;j<=130;j++){
       r.t.y=Math.max(14.4,r.t.y-j*.0017);
       const before=JSON.stringify(r);
       k.run(4.047+j/90);
       assert.equal(JSON.stringify(r),before);
    }
    r.cut=0;k.run(.2);
    assert.equal(k.trip.cut,null);assert.equal(r.cut,0);
 }
});

test('the village frame leaves look controls, yaw, the game body and Calm mode alone',()=>{
 for(const calm of [false,true]){
    const k=makeKit(calm),{P,CAM,camera}=k;
    k.journal.duels.seal={wins:1};
    Object.assign(P,{x:133.42,z:71.237,y:13.741});
    Object.assign(CAM,{pitch:-.157,idle:2,dist:6.5,yaw:2.811});
    const snap=JSON.stringify([P,CAM]);
    const render=()=>{
       camera.position.set(135.441,16.226,65.078);
       camera.lookAt(P.x,P.y+1.45,P.z);
       const prior=camera.quaternion.clone();
       k.starReframe(1/60);
       return prior.angleTo(camera.quaternion);
    };
    let angle=0;
    for(let j=0;j<40;j++)angle=render();
    if(calm)near(angle,0);
    else assert.ok(angle>.065&&angle<.218);
    assert.equal(JSON.stringify([P,CAM]),snap);
    CAM.idle=0;for(let j=0;j<38;j++)angle=render();
    assert.ok(angle<.0004);
 }
});

test('snatching the Star before the duel never pulls a bound Carmine away from his seal',()=>{
 const post=world.guardiansHome[1];
 for(const calm of [false,true]){
    const k=makeKit(calm);
    Object.assign(k.P,{x:128.2,z:86.9,y:18.6,state:'glide'});
    k.STAT.found=['parcel'];
    for(let i=0;i<249;i++){
       const v=k.run(i/30,i>120),p=v.crab.root.position;
       assert.ok(Math.hypot(p.x-post.x,p.z-post.z)<3);
       assert.ok(Math.hypot(p.x-k.P.x,p.z-k.P.z)>20);
    }
    k.journal.duels.seal={wins:1};
    const p=k.run(13,true).crab.root.position;
    assert.ok(Math.hypot(p.x-post.x,p.z-post.z)>20);
 }
});
