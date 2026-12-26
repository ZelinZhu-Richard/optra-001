import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=['00_util','89_runtime'].map(file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n');
const samplePaint=new Function(src+';return samplePaint')();
for(const rate of [24,30,60,90,120,144,165]){
 test('An idle menu does not draw more than 30 frames per second at '+rate+' Hz',()=>{
  for(const mode of ['duelReady','duelResult','title','callCard'])for(const calm of [true,false]){
    const state={};let count=0;
    for(let i=0;i<rate*6;i++){
       if(samplePaint(state,1000*i/rate,mode,calm,false))count++;
    }
    const goal=Math.min(rate,calm?15:30);
    assert.ok(Math.abs(count-goal*6)<=1,'Count '+count+' at '+rate);
  }
 });
}
test('Gameplay and cutscenes run at full refresh, with no catch-up after an interruption',()=>{
 const state={};let now=0;
 for(const mode of ['play','ignite','ferry','photo','festival','route','duel','duelReel','tideCut']){
   let count=0;
   for(let i=0;i<720;i++)if(samplePaint(state,now+=1000/144,mode,false,false))count++;
   assert.equal(count,720);
 }
 assert.equal(samplePaint(state,now+=480000,state.mode,false,false).dt,.1);
 assert.equal(samplePaint(state,now+=60000,'play',false,false).dt,.001);
 for(let i=0;i<30;i++)assert.equal(samplePaint(state,now+=21,'title',false,true),null);
 assert.ok(samplePaint(state,now+=10,'title',false,false).dt<.011);
});
