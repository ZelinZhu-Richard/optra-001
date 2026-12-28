import test from 'node:test';
import assert from 'node:assert/strict';
import {judge} from './load.mjs';
import {progress} from './pairs.mjs';
import {interval,verdict} from './stats.mjs';

test('one heavy process or many small ones spoil a pair, our own do not',()=>{
 const row=(name,cores,own=false)=>({name,pid:1,cores,own});
 assert.equal(judge([row('Claude Helper',3,true),row('codex',.2)]).heavy,'');
 assert.match(judge([row('codex',.2),row('node',.9)]).heavy,/^node 0\.90/);
 assert.match(judge(Array.from({length:8},()=>row('mdworker',.2))).heavy,/^combined/);
});
test('a discarded pair starts again from its first version',()=>{
 const row=(key,i)=>({kind:'load',key,i});
 const log=[{status:'device'},row('A',0),row('B',0),{status:'pair'},row('A',1),
    {status:'discarded',rows:1},row('A',1),row('B',1),{status:'discarded',rows:2}];
 assert.deepEqual(progress(log).map(r=>r.key+r.i),['A0','B0']);
 log.push(row('A',1),{status:'discarded',rows:0},row('B',1));
 assert.deepEqual(progress(log).map(r=>r.key+r.i),['A0','B0','A1','B1']);
});
test('the interval is reproducible and calls a change only when zero is outside',()=>{
 const gain=[3,2,4,3,2,5,3,4,3,2],flat=[1,-1,2,-2,.5,-.5,1,-1,0,0];
 assert.deepEqual(interval(gain),interval(gain));
 assert.equal(verdict(interval(gain)),'lower');
 assert.equal(verdict(interval(gain.map(v=>-v))),'HIGHER');
 assert.equal(verdict(interval(flat)),'within noise');
});
