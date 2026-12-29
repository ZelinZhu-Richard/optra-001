import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {boot} from './core.mjs';

const world=boot('2026-12-29');
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=duelKit([
 ...['45_review','45_foresight','45_silver','45_rally','45_star_dive','74_edge','74_duel_edge','74_storm_ink'].map(read),
 read('73_bath_light').match(/const pearlPaint=.+/)[0],
 read('73_bath_render').split('function saltPaint')[0],
 read('27_waterway').split('function marbleHead')[0],
 read('75_turn_fish').split('function marbleLive')[0],
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 ...['73_first_reply','73_guardians','74_duel_ground','74_wick_comet'].map(read),
 read('74_duel_camera').split('const escapeArrow=')[0],
 `let mode='play',innerHeight=720;
 const duel={},isAdventure=()=>true;
 function school(world,height){
    const {groundAt}=world;
    innerHeight=height;
    const P={x:114.16,y:groundAt(114.16,91.04),z:91.04},STEP=1/120,clock=4;
    const CAM={want:6.6},trip={},hillRig=null,duelPosts=[{},{}];
    const lanternLaunch={x:111,y:groundAt(111,89),z:89};
    const hear=[],tuneLine=()=>[1,4,6,2,5,null,3,4];
    const hillVoices=fn=>fn(),paperVoice=(...a)=>hear.push(a);
    const tone=()=>{},sfx=()=>{},noise=()=>{},setLoop=()=>{},hillQuiet=()=>{};`,
 read('17_post').match(/const distanceTo=.+/)[0],
 ...['52_star_flight','52_wish','74_star_lanterns','74_wish_lamp','74_wish','74_wish_wicks',
    '74_wish_lens','74_wish_sky','71_star_flight','71_wish'].map(read),
 `function take(wing){
    mode='play';
    const q=trip.wish=wishNew(P,wing);
    const v=wishRig();
    return {q,v};
 }
 function frame(q,v){
    wishLens(q);camera.updateMatrixWorld(true);
    TK.root.position.set(P.x,P.y,P.z);wishPose(q);
    v.lines.clear();v.shine.clear();
    wishCarry(v,q,-1);wishRail(v,q);wishLights(v,q);
    v.lines.finish();v.shine.finish();
    scene.updateMatrixWorld(true);
 }
 function reset(d,mask){
    mode='duel';
    journal.wick={wish:mask};
    duel.cut=true;duel.study=null;
    duel.shot={eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54};
    court.root.position.set(424,83,-108);
 }
 function warn(d,now){
    const beat=poseGuardian(d,d.time),h=guardians[1];
    settleGuardian(d);
    pointCourtCamera(d,1/60,0,null,h.arms);
    wishCourt(d,d.time,beat,0,{now});
    scene.updateMatrixWorld(true);
    return h;
 }
 return {take,frame,P,wishEnd,wishSide,wishMove,wishParade,starBody,wishSound,wishScore,hear,
    wishLamp,wishLens,wishTimes,
    reset,warn,duel,pause(){wishEar=null;}};
 }`
].join('\n'),['school']);
const V=(...args)=>new kit.THREE.Vector3(...args);

function advance(k,q,x){
 const {p,signal}=k.wishMove(q,x);
 k.starBody(q,k.P,p);
 if(signal)k.wishSound(signal,q);
}
test('the lamp and courier stay in shot with the wick on the indicated side of the swing',()=>{
 for(const calm of [false,true])for(const [w,h] of [[1280,720],[320,740],[844,390],[688,600]]){
    const r=kit.courtTest(calm),c=r.camera;
    c.aspect=w/h;
    const k=r.school(world,h),{q,v}=k.take(w===320||w===688?-1:1);
    let grip=0,arc=0;
    while(q.tick<k.wishEnd){
       advance(k,q,k.wishSide(q));
       if(q.tick%7)continue;
       k.frame(q,v);
       for(const limb of v.crab.arms){
          const pos=limb.eye.getWorldPosition(V()).project(c);
          assert.ok(Math.max(Math.abs(pos.x),Math.abs(pos.y))<1&&pos.z<1,'eye '+[q.tick,w,pos.x,pos.y]);
       }
       const foot=V(k.P.x,k.P.y,k.P.z).project(c);
       assert.ok(Math.max(Math.abs(foot.x),Math.abs(foot.y))<1&&foot.z<1,'foot '+[q.tick,w,foot.y]);
       if(v.bar.visible){
          const a=r.TK.j.eL.localToWorld(V(0,-.263,-.018)),b=r.TK.j.eR.localToWorld(V(0,-.263,-.018));
          assert.ok(v.bar.position.distanceTo(a.lerp(b,.5))<1e-8);
          grip++;
       }
       let count=0;
       k.wishParade(q,(...args)=>{
          assert.ok(args.every(Number.isFinite));count++;
       });
       arc=Math.max(arc,count);
       if(q.next<3&&q.tick>260&&q.tick<k.wishTimes[q.next]-43&&v.stars[q.next]?.root.visible){
          const lamp=v.stars[q.next].root.position.clone().project(c);
          assert.ok((lamp.x-foot.x)*k.wishSide(q)>-.456,'wick '+[w,q.tick,q.next,lamp.x,foot.x,q.angle,k.wishSide(q)]);
       }
    }
    assert.equal(q.lit,7);assert.ok(grip>140);assert.ok(arc>=300&&arc<920);
 }
});

test('on a narrow phone even holding the wrong side keeps the next light in view',()=>{
 for(const calm of [false,true])for(const side of [-1,1])for(const lean of [-1,0,1]){
    const r=kit.courtTest(calm),c=r.camera;
    c.aspect=320/740;
    const k=r.school(world,740),{q}=k.take(side);
    const last=new kit.THREE.Quaternion();
    let checks=0;
    while(q.tick<k.wishEnd){
       advance(k,q,k.wishSide(q)*lean);
       k.wishLens(q);c.updateMatrixWorld(true);
       if(q.tick>1)assert.ok(last.angleTo(c.quaternion)<2.81/120);
       last.copy(c.quaternion);
       const left=k.wishTimes[q.next]-q.tick;
       if(!(left>12&&left<190))continue;
       const p=k.wishLamp(q),lamp=V(p.x,p.y+.933,p.z).project(c);
       const chest=V(k.P.x,k.P.y+1.15,k.P.z).project(c);
       assert.ok(Math.abs(lamp.x)<.91&&Math.abs(lamp.y)<.81&&lamp.z<1,'lost wick '+q.tick);
       // On the correct swing there is parallax once the courier
       // is leaned over. At rest it must always be on the right side.
       const delta=(lamp.x-chest.x)*k.wishSide(q);
       assert.ok(delta>(lean===1?-.365:0),'wrong side '+[q.tick,side,lean,delta]);
       checks++;
    }
    assert.ok(checks>450);
 }
});

test('a wake-up sound on the approaching side and one bell per catch, even after a pause',()=>{
 for(const side of [-1,1])for(const step of [1,3,8,12]){
    const r=kit.courtTest(false),k=r.school(world,720),{q}=k.take(side);
    const calls=[],chimes=[];
    k.wishSound('rise',q);
    while(q.tick<k.wishEnd){
       advance(k,q,k.wishSide(q));
       if(q.tick%step)continue;
       k.wishScore(q);
       if(q.tick===step*Math.ceil(213/step)){k.pause();k.wishScore(q);}
       for(const a of k.hear.splice(0)){
          assert.ok(a.every(Number.isFinite));assert.ok(Math.abs(a[5])<=1);
          if(a[0]===0&&a[1]===5&&a[3]===.449)calls.push(a[5]);
          if(a[0]===5&&a[3]===1.561)chimes.push([a[1],q.tick]);
       }
    }
    k.wishSound('land',q);
    assert.deepEqual(calls,[.84*side,-.84*side,.84*side]);
    assert.deepEqual(chimes.map(c=>c[0]),[11,13,15]);
    chimes.forEach(([,n],i)=>assert.ok(n>=q.marks[i]+49&&n<q.marks[i]+49+step));
 }
});

test('Carmine keeps the silver stamps below the life bar and the courier in frame on a raised press',()=>{
 for(const calm of [false,true])for(const [w,h] of [[1280,720],[390,844],[844,390],[688,600]]){
    const r=kit.courtTest(calm),camera=r.camera,k=r.school(world,h);
    camera.aspect=w/h;
    for(const move of ['press','double','stamp'])for(const distance of [1.8,3.7,7.2]){
       const d=r.newDuel(1);
       d.p.z=d.b.z+distance;
       Object.assign(d.b,{state:'wind',move,duration:1.39});
       k.reset(d,7);
       for(let i=0;i<=80;i++){
          d.time=d.b.age=i/60;
          const silver=i>=65&&i<80,crab=k.warn(d,silver);
          const pos=V(d.p.x,1.016,d.p.z).add(r.court.root.position).project(camera);
          assert.ok(Math.abs(pos.x)<.8&&Math.abs(pos.y)<.68&&pos.z<1);
          for(const arm of crab.arms){
             assert.equal(!!arm.light?.warning.visible,silver);
             assert.equal(!!arm.light?.sparkle.visible,silver&&!calm);
             if(!silver)continue;
             const p=arm.claw.localToWorld(V(.075*arm.s,.098,-1.162)).project(camera);
             const limit=(w/h<.93?.642:h<400?.401:.538);
             assert.ok(Math.abs(p.x)<.96&&p.y<limit&&p.y>-.88&&p.z<1,
                [move,distance,calm,w,i,p.x,p.y].join(' '));
          }
       }
       k.reset(d,5);
       const crab=k.warn(d,true);
       assert.equal(crab.lamp.marks.map(m=>+m.visible).join(''),'101');
       assert.ok(crab.arms.every(arm=>!arm.light.warning.visible));
       k.duel.study={timed:true};
       assert.equal(k.warn(d,true).lamp.root.visible,false);
    }
 }
});
