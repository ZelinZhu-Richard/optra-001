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
