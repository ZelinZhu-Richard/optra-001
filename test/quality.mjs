import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=['00_util','88_quality'].map(file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n');
const {qualityState,qualityTick,outputRatio}=new Function(source+';return {qualityState,qualityTick,outputRatio}')();
function frames(q,n,sample){
 let changes=0,min=q.ratio;
 for(let i=0;i<n;i++){
    changes+=+(qualityTick(q,typeof sample==='function'?sample(i):sample));
    min=Math.min(min,q.ratio);
 }
 return {changes,min};
}
for(const rate of [30,60,120,144]){
 test('A regular '+rate+' Hz display stays sharp',()=>{
    const q=qualityState(false,2);
    const a=frames(q,4000,i=>i%300===0?141:1000/rate+Math.sin(i*2.313)*1.65);
    assert.equal(q.ratio,1.75);
    assert.equal(q.far,1);
    assert.ok(a.min>=1.249);
    assert.ok(a.changes<5);
 });
}
test('On an overloaded GPU, reducing the resolution can escape a 30 Hz plateau',()=>{
 const q=qualityState(false,2);
 frames(q,2830,()=>q.ratio>1.4?33.3:16.7);
 assert.ok(q.ratio>=1.23&&q.ratio<=1.4);
 assert.ok(q.lastMedian<20);
});
test('Bad frame spacing costs little detail until it persists. Good spacing restores it.',()=>{
 const q=qualityState(false,2);
 frames(q,40,16.67);frames(q,11,32.5);frames(q,86,16.67);
 assert.equal(q.ratio,1.5);
 frames(q,1120,i=>27.7+Math.cos(i*.62)*8);
 assert.ok(q.ratio<1&&q.ratio>=.72);
 assert.ok(q.far>=.55&&q.far<.9);
 frames(q,5000,16.67);
 assert.equal(q.far,1);assert.equal(q.ratio,q.cap);
});
test('Explicit graphics modes and megapixel budgets survive rotation and very large canvases',()=>{
 for(const setting of ['speed','detail']){
   const q=qualityState(false,3,setting);const a=frames(q,800,51.7);
   assert.equal(a.changes,0);assert.equal(q.ratio,setting==='detail'?1.75:1);
   assert.equal(outputRatio(q,956,834),q.ratio);
   assert.ok(outputRatio(q,3840,2160)<.85);
   const phone=qualityState(true,3,setting);
   assert.equal(outputRatio(phone,390,844),outputRatio(phone,844,390));
   assert.ok(outputRatio(phone,390,844)<=1.5);
 }
 const q=qualityState(true,1,'unknown');assert.equal(q.preferred,'auto');
 assert.equal(frames(q,120,1000).changes,0);assert.equal(q.ratio,1);
});

test('a sequence below twelve fps escapes the sample cutoff and recovers without affecting one-off stalls',()=>{
 const q=qualityState(false,2);
 frames(q,7,231);assert.equal(q.ratio,1.5);assert.equal(q.far,1);
 frames(q,9,17);frames(q,5,119);frames(q,3,16.7);
 assert.equal(q.ratio,1.5);
 assert.equal(frames(q,8,251).changes,1);
 assert(q.ratio<1&&q.far<.847&&q.far>.66);
 assert.equal(frames(q,8,119).changes,1);
 assert(q.ratio<=.73&&q.far<.66);
 frames(q,4000,16.67);assert.equal(q.ratio,q.cap);assert.equal(q.far,1);
 for(const preset of ['speed','detail']){
    const b=qualityState(false,2,preset);
    assert.equal(frames(b,63,317).changes,0);
 }
});
