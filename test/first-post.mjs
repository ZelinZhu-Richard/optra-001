import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const w=boot('2026-12-29');
const build=new Function('journal','canChallenge','freeMora',[
 read('00_util'),read('83_first_post'),
 'return {row:firstPostRow,invite:firstPostInvite};'
].join('\n'));

test('The flight leaves one invitation and keeps the chosen compass',()=>{
 const j=w.journal;
 const nav=build(j,w.canChallenge,()=>w.trip.high?.roam);
 assert.equal(nav.row(),'');
 const prior=w.trip.focus;
 j.wick={fall:{side:-1,caught:4,perfect:2,save:-1}};
 const stamp=structuredClone(j.wick);
 assert.match(nav.row(),/data-contest="0"/);
 const view=nav.invite(j.wick.fall);
 assert.match(view,/caught your spark/);
 assert.match(nav.invite({...j.wick.fall,save:1}),/shielded your letter/);
 assert.doesNotMatch(view,/NaN|undefined|Infinity/);
 assert.deepEqual(j.wick,stamp);
 assert.equal(w.trip.focus,prior);
 assert.deepEqual(w.mapGoal('court0'),w.watchPoints[0]);
 assert.equal(w.mapGoal('court0').x,w.guardiansHome[0].x);
 assert.equal(w.mapGoal('court0').z,w.guardiansHome[0].z);
 w.trip.trial=1;assert.equal(nav.row(),'');w.trip.trial=-1;
 w.trip.kind='daily';assert.equal(nav.row(),'');w.trip.kind='adventure';
 assert.equal(build(j,w.canChallenge,()=>({})).row(),'');
});
test('A freed hawk makes room for Blackfin even on pre-flight saves. Rescuing both retires the shortcut.',()=>{
 const j={duels:{kite:{wins:4}}};
 const nav=build(j,()=>true,()=>null);
 assert.match(nav.row(),/data-blackfin/);
 assert.doesNotMatch(nav.row(),/data-contest/);
 j.wick={wake:{wins:1}};assert.equal(nav.row(),'');
});

test('the red threads keep one cue from the beach, give way to a detour and end at the actual duel prompt',()=>{
 const w=boot('2026-12-29'),nearby=[],CAM={yaw:0};
 const near=new Function('w','CAM','sfx',[
   'const {P,trip,lineRide,guardiansHome,journal,GRATE,currents,activeDelivery,atCarbonSignal,atLineStop,pickupTarget}=w;',
   read('17_post').match(/const distanceTo=.*/)[0],read('54_journey').match(/function readyGrate\([\s\S]*?\n\}/)[0],
   read('52_powers').match(/const canUseGifts=.*/)[0],
   "const isAdventure=()=>trip.kind==='adventure';",read('83_first_post'),
   'return ()=>{if(!firstPostNear())return false;firstPostVoice();return true;};'
 ].join('\n'))(w,CAM,(...args)=>nearby.push(args));
 const {P,IN,journal,trip}=w,post=w.guardiansHome[0];
 const fall={side:1,save:2,caught:5,perfect:5};
 journal.wick={fall};assert.ok(!near());
 IN.cam=CAM.yaw=Math.atan2(P.x-post.x,P.z-post.z);IN.y=1;
 let first=0,both=0;
 for(let i=1;i<500&&w.nearestGuardian()<0;i++){
    w.step();
    if(!near()){assert.equal(first,0);continue;}
    if(w.silkTarget()?.i===0)both++;
    if(!first){
       first=i;
       assert.equal(w.silkTarget(),null);
       for(const id of ['silk0','spindle','road','mark','court1']){
          trip.focus=id;assert.ok(!near());
       }
       trip.focus='court0';assert.ok(near());
       CAM.yaw+=Math.PI;assert.ok(!near());CAM.yaw=IN.cam;
       trip.focus='lamp';
       journal.wick=null;assert.ok(!near());journal.wick={fall};
    }
 }
 assert.equal(w.nearestGuardian(),0);
 assert.ok(first&&near());assert.ok(both>67,'the first kite is in reach while approaching the post');assert.equal(nearby.length,1);assert.equal(nearby[0][0],'hawkCry');
 assert.equal(trip.focus,'lamp');
 journal.duels.kite={wins:1};assert.ok(!near());
});
