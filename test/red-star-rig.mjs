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
    const P={x:138.847,y:groundAt(138.847,60.717),z:60.717},STEP=1/120,SKY={u:12,rain:1};
    let clock=7;
    const CAM={want:6.6},trip={},hillRig=null,duelPosts=[{},{}];
    const canUseGifts=()=>true,guardiansHome=world.guardiansHome;
    const saveRun=()=>{};
    const hear=[],tuneLine=()=>[1,4,6,2,5,null,3,4];
    const hillVoices=fn=>fn(),paperVoice=(...a)=>hear.push(a);
    const tone=()=>{},sfx=()=>{},noise=()=>{},setLoop=()=>{},hillQuiet=()=>{};`,
 read('17_post').match(/const distanceTo=.+/)[0],
 read('74_duel_cross').match(/function crossBird\([\s\S]*?\n\}/)[0],
 ...['22_tide','52_star_flight','52_red_star','74_red_board','74_red_gulls','74_red_ink',
    '74_red_lens','74_red_star','71_star_flight','71_red_star'].map(read),
 `function take(side){
    mode='play';
    const q=trip.redStar=redBoat(P,side);
    return q;
 }
 function frame(q){
    redLens(q);camera.updateMatrixWorld(true);
    redPose(q);
    redDraw();
    scene.updateMatrixWorld(true);
    return redStage;
 }
 function next(q,cut=true,send=true){
    const m=q.marks[q.next],a=m?.at-q.tick;
    const signal=redMove(q,Math.cos(.018*q.tick),cut&&a===29,send&&m?.hit&&q.tick-m.hit===93);
    clock+=STEP;
    starBody(q,P,redSpot(q));
    if(signal)redSound(signal,q);
    redMusic(q);
 }
 return {take,frame,next,P,redEnd,redSurf,redSound,redMusic,hear,seaLevel};
 }`
].join('\n'),['school']);
const V=(...args)=>new kit.THREE.Vector3(...args);
function onScreen(p,camera,why){
 const point=p.clone().project(camera);
 assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<1&&point.z<1,JSON.stringify([why,point]));
}
test('the star rides the local swells with a planted foot and the quill stays in the courier’s grip',()=>{
 const r=kit.courtTest(false),k=r.school(world,720),{TK}=r;
 r.camera.aspect=16/9;
 const q=k.take(1);
 let wake=0,wing=0,beat=0;
 while(q.tick<k.redEnd){
    k.next(q);
    if(q.tick%5)continue;
    const v=k.frame(q),b=v.board;
    if(q.tick<40||q.tick>1650)continue;
    const hand=TK.j.eR.localToWorld(V(0,-.263,-.018));
    assert.ok(hand.distanceTo(v.blade.root.position)<1e-7);
    const sole=foot=>b.worldToLocal(foot.localToWorld(V(0,-.386,-.045))).y;
    assert.ok(Math.abs(Math.min(sole(TK.j.kR),sole(TK.j.kL))-.055)<1e-6);
    if(k.redSurf(q).ride>.995){
       const delta=b.position.y-k.seaLevel(b.position.x,b.position.z);
       assert.ok(delta>.38&&delta<.57,'deck '+[q.tick,delta]);wake++;
    }
    if(v.allies[1]?.mesh.visible)wing++;
    if(v.sweep.mesh.visible)beat++;
 }
 assert.ok(wake>22&&wing>38&&beat>12,JSON.stringify([wake,wing,beat]));
 assert.ok(k.hear.length>64&&k.hear.flat().every(Number.isFinite));
});
test('the scissors, incoming letter and board stay on screen in portrait, landscape and reduced motion',()=>{
 for(const calm of [false,true])for(const [w,h] of [[1280,720],[320,740],[844,390],[688,600]]){
    const r=kit.courtTest(calm),c=r.camera;
    c.aspect=w/h;
    const k=r.school(world,h),q=k.take(w===320||w===688?-1:1);
    let letters=0,foes=0,freed=0,frame;
    while(q.tick<k.redEnd){
       k.next(q);
       if(q.tick%7)continue;
       frame=k.frame(q);
       if(calm){
          assert.ok(!frame.sweep.mesh.visible);
          assert.ok(Math.abs(c.matrixWorld.elements[1])<1e-6);
       }
       for(const item of [frame.board,frame.foe.root,frame.letter]){
          if(!item.visible||item.scale.x<.3)continue;
          onScreen(item.position,c,[q.tick,w,calm,item===frame.board?'board':item===frame.letter?'letter':'foe']);
       }
       if(frame.letter.visible)letters++;
       if(frame.foe.root.visible)foes++;
       freed=Math.max(freed,frame.birds.filter(b=>b?.visible).length);
    }
    assert.ok(letters>60&&foes>111);
    assert.equal(freed,3);
    assert.equal(q.gold,7);
    assert.ok(Object.values(frame.allies).every(r=>!r.mesh.visible));
 }
});
test('a missed parry or an unanswered letter leaves the flock and wake empty',()=>{
 for(const cut of [false,true]){
    const r=kit.courtTest(false),k=r.school(world,720),q=k.take(1);
    let calls=0;
    while(q.tick<k.redEnd){
       k.next(q,cut,false);
       if(q.tick%11)continue;
       const v=k.frame(q);
       if(v.allies[1]?.mesh.visible)calls++;
       assert.equal(v.birds.length,0);
    }
    assert.equal(q.lit,0);
    assert.equal(calls>0,cut);
 }
});
